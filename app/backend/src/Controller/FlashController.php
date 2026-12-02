<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Flash\FlashBagInterface;
use Symfony\Component\Routing\Attribute\Route;

final class FlashController extends AbstractController
{
    #[Route('/api/flash', name: 'app_flash', methods: ['GET'])]
    public function index(Request $request): JsonResponse
    {
        $flashBag = $request->getSession()->getBag('flashes');

        if (!$flashBag instanceof FlashBagInterface) {
            throw new \LogicException(
                'Le stockage des messages flash est indisponible.'
            );
        }

        $flashes = $flashBag->all();
        $error = $flashes['error'][0] ?? null;
        $success = $flashes['success'][0] ?? null;
        $flash = null;

        if ($error !== null) {
            $flash = ['type' => 'error', 'message' => $error];
        } elseif ($success !== null) {
            $flash = ['type' => 'success', 'message' => $success];
        }

        return $this->json(['flash' => $flash]);
    }
}
