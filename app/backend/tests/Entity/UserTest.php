<?php

namespace App\Tests\Entity;

use App\Entity\User;
use PHPUnit\Framework\TestCase;

final class UserTest extends TestCase
{
    public function testUserHasRole(): void {
        $user = new User();

        $roles = $user->getRoles();

        self::assertContains('ROLE_USER', $roles);
        }

    public function testUserPasswordNotEmpty() : void
    {
        $user = new User();
        $hashPass = "fakepasswordHash";
        $user->setUsername('Admin');
        $user->setPassword($hashPass);

        $emptyPassword = $user->getPassword();

        self::assertNotEmpty($emptyPassword);
    }

    public function testLogin(): void
    {
        $user = new User();
        $hashPass = "fakepasswordHash";
        $user->setUsername('Admin');
        $user->setPassword($hashPass);
    }
 }