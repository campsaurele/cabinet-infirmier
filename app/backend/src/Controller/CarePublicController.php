<?php

namespace App\Controller;
use App\Entity\CarePublic;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\CarePublicRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\Request;


final class CarePublicController extends AbstractController
{
    #[Route('/api/public/care', name: 'app_care_public', methods: ['GET'])]
    public function read(CarePublicRepository $careRepository): JsonResponse
    {
        $care = $careRepository->findBy(['isVisible' => true], ['display_order' => 'ASC']);
        $data = [];

        foreach ($care as $item) {
            $data[] = [
                'id' => $item->getId(),
                'title' => $item->getTitle(),
                'slug' => $item->getSlug(),
                'icon' => $item->getIcon(),
                'subtitle' => $item->getSubtitle(),
                'summary' => $item->getSummary(),
                'description' => $item->getDescription(),
                'practical_information' => $item->getPracticalInformation()
            ];
        }
        return $this->json($data);
    }

    #[Route('/api/public/care/{id}', name: 'app_care_public_detail', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function readById(CarePublicRepository $careRepository, int $id)
    {
        $care = $careRepository->findOneBy([
            'id' => $id,
            'isVisible' => true,
        ]);

        if ($care === null) {
            return $this->json([
                'message' => 'Soin introuvable',
            ], 404);
        }

        return $this->json([
                        'id' => $care->getId(),
                        'title' => $care->getTitle(),
                        'slug' => $care->getSlug(),
                        'icon' => $care->getIcon(),
                        'subtitle' => $care->getSubtitle(),
                        'summary' => $care->getSummary(),
                        'description' => $care->getDescription(),
                        'practical_information' => $care->getPracticalInformation(),

        ]);
    }

    #[Route('/api/admin/care/add', name: 'app_add_care', methods: ['POST'])]
    public function addCare(CarePublicRepository $careRepository, Request $request, EntityManagerInterface $em) {
        $care = new CarePublic();
    }
}
