<?php

namespace App\Controller;

use App\Entity\Address;
use App\Entity\CareRound;
use App\Entity\Patient;
use App\Entity\Visit;
use App\Entity\VisitCare;
use App\Repository\CareRoundRepository;
use App\Repository\VisitRepository;
use App\Service\OpenRouteService;
use App\Service\CareRoundOptimizer;
use DateTimeImmutable;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;

#[Route('/api/admin/care-rounds')]
#[IsGranted('ROLE_ADMIN')]
final class CareRoundController extends AbstractController
{
    // Get get filter by asc
    #[Route('', methods: ['GET'])]
    public function list(CareRoundRepository $rounds): JsonResponse
    {
        $items = $rounds->findBy([], ['name' => 'ASC', 'firstVisitTime' => 'ASC', 'id' => 'ASC']);

        return $this->json(array_map(static fn (CareRound $round) => [
            'id' => $round->getId(),
            'name' => $round->getName(),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
        ], $items));
    }

    // Ajouter nouvelle tournée
    #[Route('', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        $name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
        $time = $this->parseDateTime($data['firstVisitTime'] ?? null, 'H:i');

        if ($name === '' || mb_strlen($name) > 255 || $time === null) {
            return $this->json(
                ['message' => 'Renseignez un nom de 1 à 255 caractères et une heure de premier passage valide.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $round = (new CareRound())->setName($name)->setFirstVisitTime($time);
        $entityManager->persist($round);
        $entityManager->flush();

        return $this->json(['id' => $round->getId()], Response::HTTP_CREATED);
    }

    // Renvoie les données de la tournée
    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(int $id, CareRoundRepository $rounds, VisitRepository $visits): JsonResponse
    {
        $round = $rounds->find($id);
        if ($round === null) {
            return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'id' => $round->getId(),
            'name' => $round->getName(),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
            'visits' => array_map($this->visitData(...), $visits->findWithCares($round)),
        ]);
    }

    // Delete les visits de la tournée puis la tournée.
    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(int $id, EntityManagerInterface $entityManager): Response
    {
        return $entityManager->wrapInTransaction(function () use ($id, $entityManager): Response {
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            if ($round === null) {
                return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
            }

            foreach ($round->getVisits() as $visit) {
                $entityManager->remove($visit);
            }
            $entityManager->remove($round);

            return new Response(status: Response::HTTP_NO_CONTENT);
        });
    }

    // Ajout de visit à la tournée
    #[Route('/{id}/visits', requirements: ['id' => '\d+'], methods: ['POST'])]
    public function addVisit(
        int $id,
        Request $request,
        EntityManagerInterface $entityManager,
        VisitRepository $visits,
    ): JsonResponse {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }
        // Controle de null (enfin le controle est bien, je veux dire on controle si c'est pas null)
        $patientId = $data['patientId'] ?? null;
        $addressId = $data['addressId'] ?? null;
        if (!is_int($patientId) || $patientId < 1 || !is_int($addressId) || $addressId < 1) {
            return $this->json(
                ['message' => 'Sélectionnez un patient et une adresse.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $result = $entityManager->wrapInTransaction(function () use ($id, $patientId, $addressId, $entityManager, $visits): Visit|JsonResponse {

            // Verrouille la tournée pendant la transaction pour éviter les modifications simultané
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            if ($round === null) {
                return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
            }

            $patient = $entityManager->find(Patient::class, $patientId, LockMode::PESSIMISTIC_WRITE);
            $address = $entityManager->find(Address::class, $addressId);
            if ($patient === null || $address === null) {
                return $this->json(['message' => 'Patient ou adresse introuvable.'], Response::HTTP_NOT_FOUND);
            }

            if (!$patient->getAdresses()->contains($address)) {
                return $this->json(
                    ['message' => 'Cette adresse n\'est pas attribuée au patient.'],
                    Response::HTTP_UNPROCESSABLE_ENTITY
                );
            }

            $visit = (new Visit())
                ->setCareRound($round)
                ->setPatient($patient)
                ->setAddress($address)
                ->setPosition($visits->lastPosition($round) + 1)
                ->setPositionMode('flexible');
            $entityManager->persist($visit);

            return $visit;
        });

        if ($result instanceof JsonResponse) {
            return $result;
        }

        return $this->json($this->visitData($result), Response::HTTP_CREATED);
    }


    #[Route('/{id}/visits/{visitId}/position', requirements: ['id' => '\d+', 'visitId' => '\d+'], methods: ['PATCH'])]
    public function moveVisit(
        int $id,
        int $visitId,
        Request $request,
        EntityManagerInterface $entityManager,
        VisitRepository $visits,
    ): JsonResponse {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        $direction = $data['direction'] ?? null;
        if (!in_array($direction, ['up', 'down'], true)) {
            return $this->json(['message' => 'Sens de déplacement invalide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return $entityManager->wrapInTransaction(function () use ($id, $visitId, $direction, $entityManager, $visits): JsonResponse {
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            if ($round === null) {
                return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
            }

            $ordered = $visits->findBy(['careRound' => $round], ['position' => 'ASC']);
            foreach ($ordered as $index => $visit) {
                if ($visit->getId() !== $visitId) {
                    continue;
                }

                $neighbor = $ordered[$index + ($direction === 'up' ? -1 : 1)] ?? null;
                if ($neighbor === null) {
                    return $this->json(['message' => 'Le passage est déjà en bout de liste.'], Response::HTTP_CONFLICT);
                }

                $position = $visit->getPosition();
                $neighborPosition = $neighbor->getPosition();
                // Free both final slots in sequence to satisfy the unique index at each write.
                $visit->setPosition($ordered[array_key_last($ordered)]->getPosition() + 1);
                $entityManager->flush();
                $neighbor->setPosition($position);
                $entityManager->flush();
                $visit->setPosition($neighborPosition);

                return $this->json([
                    ['id' => $visitId, 'position' => $neighborPosition],
                    ['id' => $neighbor->getId(), 'position' => $position],
                ]);
            }

            return $this->json(['message' => 'Passage introuvable dans cette tournée.'], Response::HTTP_NOT_FOUND);
        });
    }

    #[Route('/{id}/visits/{visitId}/position-mode', requirements: ['id' => '\d+', 'visitId' => '\d+'], methods: ['PATCH'])]
    public function updatePositionMode(
        int $id,
        int $visitId,
        Request $request,
        EntityManagerInterface $entityManager,
        VisitRepository $visits,
    ): JsonResponse {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        $mode = $data['positionMode'] ?? null;
        if (!in_array($mode, ['fixed', 'flexible'], true)) {
            return $this->json(['message' => 'Mode de position invalide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $visit = $visits->findOneBy(['id' => $visitId, 'careRound' => $id]);
        if ($visit === null) {
            return $this->json(['message' => 'Passage introuvable dans cette tournée.'], Response::HTTP_NOT_FOUND);
        }

        $visit->setPositionMode($mode);
        $entityManager->flush();

        return $this->json(['positionMode' => $visit->getPositionMode()]);
    }

    #[Route('/{id}/visits/{visitId}', requirements: ['id' => '\d+', 'visitId' => '\d+'], methods: ['DELETE'])]
    public function removeVisit(
        int $id,
        int $visitId,
        EntityManagerInterface $entityManager,
        VisitRepository $visits,
    ): JsonResponse {
        return $entityManager->wrapInTransaction(function () use ($id, $visitId, $entityManager, $visits): JsonResponse {
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            if ($round === null) {
                return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
            }

            $visit = $visits->findOneBy(['id' => $visitId, 'careRound' => $round]);
            if ($visit === null) {
                return $this->json(['message' => 'Passage introuvable dans cette tournée.'], Response::HTTP_NOT_FOUND);
            }

            $entityManager->remove($visit);
            $entityManager->flush();

            $positions = [];
            $remaining = $visits->findBy(['careRound' => $round], ['position' => 'ASC']);
            foreach ($remaining as $index => $remainingVisit) {
                $position = $index + 1;
                if ($remainingVisit->getPosition() !== $position) {
                    // Fill each slot in ascending order before moving the next visit.
                    $remainingVisit->setPosition($position);
                    $entityManager->flush();
                }

                $positions[] = ['id' => $remainingVisit->getId(), 'position' => $position];
            }

            return $this->json($positions);
        });
    }

    #[Route('/{id}/route', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function route(
        int $id,
        CareRoundRepository $rounds,
        VisitRepository $visits,
        OpenRouteService $openRouteService,
    ): JsonResponse {
        $round = $rounds->find($id);
        if ($round === null) {
            return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
        }

        $ordered = $visits->findWithCares($round);
        if (count($ordered) < 2) {
            return $this->json(
                ['message' => 'Au moins deux passages sont nécessaires pour afficher un itinéraire.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $coordinates = [];
        $missingCoordinates = [];
        foreach ($ordered as $visit) {
            $address = $visit->getAddress();
            if ($address->getLatitude() === null || $address->getLongitude() === null) {
                $missingCoordinates[] = [
                    'visitId' => $visit->getId(),
                    'position' => $visit->getPosition(),
                    'addressId' => $address->getId(),
                ];
                continue;
            }

            $coordinates[] = [$address->getLongitude(), $address->getLatitude()];
        }

        if ($missingCoordinates !== []) {
            return $this->json([
                'message' => 'Certaines adresses ne possèdent pas de coordonnées GPS.',
                'visits' => $missingCoordinates,
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        try {
            $route = $openRouteService->getDirections($coordinates);
        } catch (ExceptionInterface $exception) {
            return $this->json(
                ['message' => 'Impossible de récupérer l\'itinéraire. Veuillez réessayer plus tard.'],
                Response::HTTP_BAD_GATEWAY
            );
        }

        return $this->json([
            'route' => $route,
            'name' => $round->getName(),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
            'visits' => array_map(function (Visit $visit): array {
                $data = $this->visitData($visit);
                $data['address']['latitude'] = $visit->getAddress()->getLatitude();
                $data['address']['longitude'] = $visit->getAddress()->getLongitude();

                return $data;
            }, $ordered),
        ]);
    }

    #[Route('/{id}/optimization', requirements: ['id' => '\d+'], methods: ['POST'])]
    public function proposeOptimization(
        int $id,
        Request $request,
        CareRoundRepository $rounds,
        VisitRepository $visits,
        CareRoundOptimizer $optimizer,
        OpenRouteService $openRouteService,
    ): JsonResponse {
        $round = $rounds->find($id);
        if ($round === null) {
            return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
        }
        $ordered = $visits->findWithCares($round);
        if (count($ordered) < 2) {
            return $this->json(['message' => 'Au moins deux passages sont nécessaires.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $snapshot = $this->roundSnapshot($round, $ordered);
        try {
            $result = $optimizer->optimize($ordered);
            $before = $this->mapData($round, $ordered, $openRouteService);
            $improved = $result['optimizedTravelSeconds'] < $result['originalTravelSeconds'];
            $after = $improved ? $this->mapData($round, $result['visits'], $openRouteService) : $before;
        } catch (\InvalidArgumentException $exception) {
            return $this->json(['message' => $exception->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (ExceptionInterface $exception) {
            return $this->json(['message' => 'Impossible de contacter le service de parcours. Réessayez plus tard.'], Response::HTTP_BAD_GATEWAY);
        } catch (\RuntimeException $exception) {
            return $this->json(['message' => $exception->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // La proposition reste côté serveur jusqu'à sa validation explicite.
        $token = bin2hex(random_bytes(24));
        $request->getSession()->set('round_optimization_'.$id, [
            'token' => $token,
            'snapshot' => $snapshot,
            'visitIds' => array_map(static fn (Visit $visit): int => $visit->getId(), $result['visits']),
            'improved' => $improved,
        ]);

        return $this->json([
            'token' => $token,
            'before' => $before,
            'after' => $after,
            'originalTravelSeconds' => $result['originalTravelSeconds'],
            'optimizedTravelSeconds' => $result['optimizedTravelSeconds'],
            'improved' => $improved,
        ]);
    }

    #[Route('/{id}/optimization', requirements: ['id' => '\d+'], methods: ['PATCH'])]
    public function applyOptimization(int $id, Request $request, EntityManagerInterface $entityManager, VisitRepository $visits): JsonResponse
    {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }
        $proposal = $request->getSession()->get('round_optimization_'.$id);
        if (!is_array($proposal) || !is_string($data['token'] ?? null)
            || !hash_equals($proposal['token'], $data['token']) || !$proposal['improved']) {
            return $this->json(['message' => 'Proposition indisponible. Relancez l\'optimisation.'], Response::HTTP_CONFLICT);
        }

        $response = $entityManager->wrapInTransaction(function () use ($id, $proposal, $entityManager, $visits): JsonResponse {
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            if ($round === null) {
                return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
            }
            $ordered = $visits->findWithCares($round);
            if (!hash_equals($proposal['snapshot'], $this->roundSnapshot($round, $ordered))) {
                return $this->json(['message' => 'La tournée a changé. Relancez l\'optimisation avant de valider.'], Response::HTTP_CONFLICT);
            }

            $byId = [];
            $temporaryPosition = max(array_map(static fn (Visit $visit): int => $visit->getPosition(), $ordered)) + 1;
            foreach ($ordered as $offset => $visit) {
                $byId[$visit->getId()] = $visit;
                $visit->setPosition($temporaryPosition + $offset);
            }
            // Libérer tous les rangs avant de réécrire l'ordre, pour respecter l'index unique.
            $entityManager->flush();
            foreach ($proposal['visitIds'] as $index => $visitId) {
                $byId[$visitId]->setPosition($index + 1);
            }

            return $this->json(['message' => 'Nouvel ordre enregistré.']);
        });
        if ($response->isSuccessful()) {
            $request->getSession()->remove('round_optimization_'.$id);
        }

        return $response;
    }

    /** @param list<Visit> $visits */
    private function mapData(CareRound $round, array $visits, OpenRouteService $openRouteService): array
    {
        $coordinates = [];
        $items = [];
        foreach ($visits as $index => $visit) {
            $data = $this->visitData($visit);
            $data['position'] = $index + 1;
            $data['address']['latitude'] = $visit->getAddress()->getLatitude();
            $data['address']['longitude'] = $visit->getAddress()->getLongitude();
            $items[] = $data;
            $coordinates[] = [$data['address']['longitude'], $data['address']['latitude']];
        }

        return [
            'route' => $openRouteService->getDirections($coordinates),
            'visits' => $items,
            'name' => $round->getName(),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
        ];
    }

    /** @param list<Visit> $visits */
    private function roundSnapshot(CareRound $round, array $visits): string
    {
        $items = [];
        foreach ($visits as $visit) {
            $data = $this->visitData($visit);
            $data['address']['latitude'] = $visit->getAddress()->getLatitude();
            $data['address']['longitude'] = $visit->getAddress()->getLongitude();
            $items[] = $data;
        }

        return hash('sha256', json_encode([
            $round->getName(),
            $round->getFirstVisitTime()->format('H:i:s'),
            $items,
        ], JSON_THROW_ON_ERROR));
    }

    private function visitData(Visit $visit): array
    {
        $patient = $visit->getPatient();
        $address = $visit->getAddress();

        return [
            'id' => $visit->getId(),
            'position' => $visit->getPosition(),
            'positionMode' => $visit->getPositionMode(),
            'cares' => array_values($visit->getCares()->map(static fn (VisitCare $item) => [
                'careId' => $item->getCare()->getId(),
                'name' => $item->getCare()->getName(),
                'plannedDurationMinutes' => $item->getPlannedDurationMinutes(),
            ])->toArray()),
            'patient' => [
                'id' => $patient->getId(),
                'firstName' => $patient->getFirstName(),
                'lastName' => $patient->getLastName(),
            ],
            'address' => [
                'id' => $address->getId(),
                'addressLine' => $address->getAdressLine(),
                'zipCode' => $address->getZipCode(),
                'city' => $address->getCity(),
            ],
        ];
    }

    private function readJson(Request $request): array|JsonResponse
    {
        if ($request->getContentTypeFormat() !== 'json') {
            return $this->json(['message' => 'Un corps JSON est requis.'], Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
        }

        try {
            return $request->toArray();
        } catch (JsonException) {
            return $this->json(['message' => 'Le corps JSON est invalide.'], Response::HTTP_BAD_REQUEST);
        }
    }

    private function parseDateTime(mixed $value, string $format): ?DateTimeImmutable
    {
        if (!is_string($value) || str_contains($value, "\0")) {
            return null;
        }

        $parsed = DateTimeImmutable::createFromFormat('!' . $format, $value, new \DateTimeZone('UTC'));

        return $parsed !== false && $parsed->format($format) === $value ? $parsed : null;
    }
}
