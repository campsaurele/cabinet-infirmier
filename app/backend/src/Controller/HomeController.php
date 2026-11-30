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
        $home = $homeRepository->findAll();

        return $this->json($home);
    }
}
