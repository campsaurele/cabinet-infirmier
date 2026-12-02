<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\ContactInfoRepository;

final class ContactInfoController extends AbstractController
{
    #[Route('/api/public/contact', name: 'app_contact_info', methods: ['GET'])]
    public function index(ContactInfoRepository $contactInfoRepository): JsonResponse
    {
        $contactInfo = $contactInfoRepository->findAll();
        $data = [];
        foreach ($contactInfo as $contact) {
            $data [] = [
                'id' => $contact->getId(),
                'title' => $contact ->getTitle(),
                'icon' => $contact ->getIcon(),
                'description' => $contact->getDescription(),
            ];
        }
        return $this->json($data);
    }
}
