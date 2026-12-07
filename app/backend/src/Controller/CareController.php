<?php

namespace App\Controller;

use App\Entity\Care;
use App\Entity\CareRound;
use App\Entity\Visit;
use App\Entity\VisitCare;
use Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bridge\Doctrine\Attribute\MapEntity;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/admin')]
#[IsGranted('ROLE_ADMIN')]
final class CareController extends AbstractController
{
    #[Route('/cares', methods: ['GET'])]
    public function list(EntityManagerInterface $entityManager): JsonResponse
    {
        $cares = $entityManager->getRepository(Care::class)->findBy([], ['name' => 'ASC', 'id' => 'ASC']);

        return $this->json(array_map($this->careData(...), $cares));
    }

    #[Route('/cares', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = $this->readJson($request);
        $care = new Care($this->careName($data['name'] ?? null), $this->duration($data['defaultDurationMinutes'] ?? null));
        $entityManager->persist($care);
        $entityManager->flush();

        return $this->json($this->careData($care), Response::HTTP_CREATED);
    }

    #[Route('/cares/{id}', requirements: ['id' => '\d+'], methods: ['PATCH'])]
    public function update(
        #[MapEntity(id: 'id')] Care $care,
        Request $request,
        EntityManagerInterface $entityManager,
    ): JsonResponse {
        $data = $this->readJson($request);
        $care->update($this->careName($data['name'] ?? null), $this->duration($data['defaultDurationMinutes'] ?? null));
        $entityManager->flush();

        return $this->json($this->careData($care));
    }

    #[Route('/cares/{id}', requirements: ['id' => '\d+'], methods: ['DELETE'])]
    public function delete(#[MapEntity(id: 'id')] Care $care, EntityManagerInterface $entityManager): Response
    {
        $entityManager->remove($care);
        try {
            $entityManager->flush();
        } catch (ForeignKeyConstraintViolationException) {
            return $this->json(
                ['message' => 'Ce soin est déjà prévu dans un passage.'],
                Response::HTTP_CONFLICT
            );
        }

        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    #[Route('/care-rounds/{id}/visits/{visitId}/cares', requirements: ['id' => '\d+', 'visitId' => '\d+'], methods: ['POST'])]
    public function attach(
        int $id,
        int $visitId,
        Request $request,
        EntityManagerInterface $entityManager,
    ): JsonResponse {
        $data = $this->readJson($request);
        $careId = $data['careId'] ?? null;
        if (!is_int($careId) || $careId < 1) {
            throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, 'Sélectionnez un soin.');
        }

        return $entityManager->wrapInTransaction(function () use ($id, $visitId, $careId, $data, $entityManager): JsonResponse {
            $round = $entityManager->find(CareRound::class, $id, LockMode::PESSIMISTIC_WRITE);
            $visit = $round === null ? null : $entityManager->getRepository(Visit::class)->findOneBy([
                'id' => $visitId,
                'careRound' => $round,
            ]);
            $care = $entityManager->find(Care::class, $careId, LockMode::PESSIMISTIC_READ);
            if ($visit === null || $care === null) {
                throw $this->createNotFoundException('Passage ou soin introuvable.');
            }

            $existing = $entityManager->find(VisitCare::class, ['visit' => $visitId, 'care' => $careId]);
            if ($existing !== null) {
                throw new HttpException(Response::HTTP_CONFLICT, 'Ce soin est déjà prévu pour ce passage.');
            }

            $duration = array_key_exists('plannedDurationMinutes', $data)
                ? $this->duration($data['plannedDurationMinutes'])
                : $care->getDefaultDurationMinutes();
            $entityManager->persist(new VisitCare($visit, $care, $duration));

            return $this->json([
                'careId' => $care->getId(),
                'name' => $care->getName(),
                'plannedDurationMinutes' => $duration,
            ], Response::HTTP_CREATED);
        });
    }

    private function careName(mixed $name): string
    {
        $name = is_string($name) ? trim($name) : '';
        if ($name === '' || mb_strlen($name) > 255) {
            throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, 'Renseignez un nom de soin valide.');
        }

        return $name;
    }

    private function duration(mixed $duration): int
    {
        if (!is_int($duration) || $duration < 1 || $duration > 2147483647) {
            throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, 'La durée doit être un nombre entier positif en minutes.');
        }

        return $duration;
    }

    private function careData(Care $care): array
    {
        return [
            'id' => $care->getId(),
            'name' => $care->getName(),
            'defaultDurationMinutes' => $care->getDefaultDurationMinutes(),
        ];
    }

    private function readJson(Request $request): array
    {
        if ($request->getContentTypeFormat() !== 'json') {
            throw new HttpException(Response::HTTP_UNSUPPORTED_MEDIA_TYPE, 'Un corps JSON est requis.');
        }

        try {
            return $request->toArray();
        } catch (JsonException $exception) {
            throw new HttpException(Response::HTTP_BAD_REQUEST, 'Le corps JSON est invalide.', $exception);
        }
    }
}
