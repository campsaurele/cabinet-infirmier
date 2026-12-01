<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\CarePublicRepository;

final class CarePublicController extends AbstractController
{
    #[Route('/api/public/care', name: 'app_care_public', methods: ['GET'])]
    public function index(CarePublicRepository $careRepository): JsonResponse
    {
        $care = $careRepository->findBy(['isVisible' => true], ['display_order' => 'ASC']);
        $data = [];

        foreach($care as $item)
            {
                $data[] = [
                    'id' => $item->getId(),
                    'title' => $item->getTitle(),
                    'icon' => $item->getIcon(),
                    'subtitle' => $item->getSubtitle(),
                    'summary' => $item->getSummary(),
                    'description' => $item->getDescription(),
                    'practical_information' => $item->getPracticalInformation()
                ];
            }
        return $this->json($data);
    }
}
