<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\FaqRepository;

final class FaqController extends AbstractController
{

    #[Route('/api/public/faq', name: 'api_public_faq', methods: ['GET'])]
    public function index(FaqRepository $faqRepository): JsonResponse
    {
        $question = $faqRepository->findBy(['isVisible' => true], ['displayOrder' => 'ASC']);
        
        $data = [];

        foreach($question as $item) {
            $data[] = ['id' => $item->getId(),
            'question' => $item->getQuestion(),
            'answer' => $item->getAnswer(),]; 
        }
        
        return $this->json($data);
    }
}
