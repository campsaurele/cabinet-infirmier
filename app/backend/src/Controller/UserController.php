<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Entity\User;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;

final class UserController extends AbstractController
{
    #[Route('/user', name: 'app_user')]
    public function index(): JsonResponse
    {
        return $this->json([
            'message' => 'Welcome to your new controller!',
            'path' => 'src/Controller/UserController.php',
        ]);
    }

    #[Route('/api/login', name: 'app_login', methods: ['POST'])]
    public function login(): Response
    {
        return new Response(
            'Connexion réussie.',
            Response::HTTP_OK
        );
    }

    #[Route('/api/logout', name: 'app_logout', methods: ['POST'])]
    public function logout(
        Request $request,
        TokenStorageInterface $tokenStorage
    ): Response {


        $tokenStorage->setToken(null);
        $request->getSession()->invalidate();

        return new Response(null, Response::HTTP_NO_CONTENT);

    }

    #[Route('/api/name', name: 'app_current_user', methods: ['GET'])]
    public function currentUser(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json(
                ['message' => 'Vous devez vous connecter.'],
                Response::HTTP_UNAUTHORIZED
            );
        }

        return $this->json([
            'username' => $user->getUsername(),
            'roles' => $user->getRoles(),
        ]);
    }


}
