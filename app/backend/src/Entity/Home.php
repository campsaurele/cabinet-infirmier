<?php

namespace App\Entity;

use App\Repository\HomeRepository;
use Doctrine\ORM\Mapping as ORM;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Patch;

#[ORM\Entity(repositoryClass: HomeRepository::class)]
#[ApiResource(operations: [new GetCollection(), new Get(), new Patch(
    security: "is_granted('ROLE_ADMIN')",
    securityMessage: "Vous ne pouvez pas modifier ce contenu."
),])]
class Home
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private ?string $title = null;

    #[ORM\Column(length: 255)]
    private ?string $subtitle = null;

    #[ORM\Column(length: 255)]
    private ?string $careTitle = null;

    #[ORM\Column(length: 255)]
    private ?string $teamTitle = null;

    #[ORM\Column(length: 255)]
    private ?string $careSubtitle = null;

    #[ORM\Column(length: 255)]
    private ?string $teamSubtitle = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(string $title): static
    {
        $this->title = $title;

        return $this;
    }

    public function getSubtitle(): ?string
    {
        return $this->subtitle;
    }

    public function setSubtitle(string $subtitle): static
    {
        $this->subtitle = $subtitle;

        return $this;
    }

    public function getCareTitle(): ?string
    {
        return $this->careTitle;
    }

    public function setCareTitle(string $careTitle): static
    {
        $this->careTitle = $careTitle;

        return $this;
    }

    public function getTeamTitle(): ?string
    {
        return $this->teamTitle;
    }

    public function setTeamTitle(string $teamTitle): static
    {
        $this->teamTitle = $teamTitle;

        return $this;
    }

    public function getCareSubtitle(): ?string
    {
        return $this->careSubtitle;
    }

    public function setCareSubtitle(string $careSubtitle): static
    {
        $this->careSubtitle = $careSubtitle;

        return $this;
    }

    public function getTeamSubtitle(): ?string
    {
        return $this->teamSubtitle;
    }

    public function setTeamSubtitle(string $teamSubtitle): static
    {
        $this->teamSubtitle = $teamSubtitle;

        return $this;
    }
}
