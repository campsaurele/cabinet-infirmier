<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Care
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    public function __construct(
        #[ORM\Column(length: 255)]
        private string $name,
        #[ORM\Column]
        private int $defaultDurationMinutes,
    ) {
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getDefaultDurationMinutes(): int
    {
        return $this->defaultDurationMinutes;
    }

    public function update(string $name, int $defaultDurationMinutes): void
    {
        $this->name = $name;
        $this->defaultDurationMinutes = $defaultDurationMinutes;
    }
}
