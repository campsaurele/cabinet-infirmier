<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\HomeRepository;

final class HomeController extends AbstractController
{
    #[Route('/api/public/home', name: 'app_home', methods: ['GET'])]
    public function index(HomeRepository $homeRepository): JsonResponse
    {
        $data = [];

        foreach ($homeRepository->findAll() as $item) {
            $data[] = [
            'title' => $item->getTitle(),
            'subtitle' => $item->getSubtitle(),
            'careTitle' => $item->getCareTitle(),
            'careSubtitle' => $item->getCareSubtitle(),
            'teamTitle' => $item->getTeamTitle(),
            'teamSubtitle' => $item->getTeamSubtitle(),
    ];
        }

        return $this->json($data);

    }
}
