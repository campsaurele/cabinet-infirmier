<?php

namespace App\Controller;

use App\Entity\Address;
use App\Entity\CareRound;
use App\Entity\Patient;
use App\Entity\Visit;
use App\Entity\VisitCare;
use App\Repository\CareRoundRepository;
use App\Repository\VisitRepository;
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

#[Route('/api/admin/care-rounds')]
#[IsGranted('ROLE_ADMIN')]
final class CareRoundController extends AbstractController
{
    #[Route('', methods: ['GET'])]
    public function list(CareRoundRepository $rounds): JsonResponse
    {
        $items = $rounds->findBy([], ['date' => 'ASC', 'firstVisitTime' => 'ASC', 'id' => 'ASC']);

        return $this->json(array_map(static fn (CareRound $round) => [
            'id' => $round->getId(),
            'date' => $round->getDate()->format('Y-m-d'),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
        ], $items));
    }

    #[Route('', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = $this->readJson($request);
        if ($data instanceof JsonResponse) {
            return $data;
        }

        $date = $this->parseDateTime($data['date'] ?? null, 'Y-m-d');
        $time = $this->parseDateTime($data['firstVisitTime'] ?? null, 'H:i');

        if ($date === null || (int) $date->format('Y') < 1000 || $time === null) {
            return $this->json(
                ['message' => 'Renseignez une date et une heure de premier passage valides.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $round = (new CareRound())->setDate($date)->setFirstVisitTime($time);
        $entityManager->persist($round);
        $entityManager->flush();

        return $this->json(['id' => $round->getId()], Response::HTTP_CREATED);
    }

    #[Route('/{id}', requirements: ['id' => '\d+'], methods: ['GET'])]
    public function show(int $id, CareRoundRepository $rounds, VisitRepository $visits): JsonResponse
    {
        $round = $rounds->find($id);
        if ($round === null) {
            return $this->json(['message' => 'Tournée introuvable.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'id' => $round->getId(),
            'date' => $round->getDate()->format('Y-m-d'),
            'firstVisitTime' => $round->getFirstVisitTime()->format('H:i'),
            'visits' => array_map($this->visitData(...), $visits->findWithCares($round)),
        ]);
    }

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

        $patientId = $data['patientId'] ?? null;
        $addressId = $data['addressId'] ?? null;
        if (!is_int($patientId) || $patientId < 1 || !is_int($addressId) || $addressId < 1) {
            return $this->json(
                ['message' => 'Sélectionnez un patient et une adresse.'],
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        $result = $entityManager->wrapInTransaction(function () use ($id, $patientId, $addressId, $entityManager, $visits): Visit|JsonResponse {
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
                    ['message' => 'Cette adresse n’est pas attribuée au patient.'],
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
