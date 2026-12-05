<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\TeamRepository;

final class TeamController extends AbstractController
{
    #[Route('/api/public/team', name: 'app_team', methods: ['GET'])]
    public function read(TeamRepository $teamRepository): JsonResponse
    {
        $team = $teamRepository->findAll();
        $data = [];

        foreach ($team as $member) {
            $data[] = [
                'id' => $member->getId(),
                'name' => $member->getName(),
                'jobTitle' => $member->getJobTitle(),
                'description' => $member->getDescription(),
                'image' => $member->getImage(),
                'imageAlt' => $member->getImageAlt(),
            ];
        }
        return $this->json($data);
    }
}
