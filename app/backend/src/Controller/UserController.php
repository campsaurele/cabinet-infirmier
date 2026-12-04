<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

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

    #[Route('/api/admin/login/createAdmin', name: 'app_user_create', methods: ['POST'], env: 'dev')]
    public function createAdmin(EntityManagerInterface $em, UserPasswordHasherInterface $passwordHasher, UserRepository $userRepository): Response
    {




        if ($userRepository->findOneBy(['login' => 'admin']) !== null) {
            $flash = [
                        'type' => 'error',
                        'message' => 'Cet administrateur existe déjà.',
                    ];

            return $this->json([
                'flash' => $flash,
            ], Response::HTTP_CONFLICT);

        }

        $user = new User();
        $user->setLogin('admin');
        $user->setRole('ROLE_ADMIN');
        $user->setIsActive(true);

        $hashedPassword = $passwordHasher->hashPassword($user, 'admin');
        $user->setPasswordHashed($hashedPassword);


        $em->persist($user);
        $em->flush();


        $flash = [
            'type' => 'success', 
            'message' => 'Administrateur créé.'
            ];

            return $this->json([
                'flash' => $flash,
                'redirectTo' => '/admin',
            ], Response::HTTP_CREATED);
    }


}
