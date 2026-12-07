<?php

namespace App\Entity;

use App\Repository\VisitRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: VisitRepository::class)]
#[ORM\UniqueConstraint(name: 'uniq_visit_round_position', columns: ['care_round_id', 'position'])]
class Visit
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'visits')]
    #[ORM\JoinColumn(nullable: false)]
    private ?CareRound $careRound = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    private ?Patient $patient = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    private ?Address $address = null;

    #[ORM\Column]
    private ?int $position = null;

    #[ORM\Column(length: 16)]
    private ?string $positionMode = null;

    /** @var Collection<int, VisitCare> */
    #[ORM\OneToMany(targetEntity: VisitCare::class, mappedBy: 'visit', cascade: ['remove'])]
    private Collection $cares;

    public function __construct()
    {
        $this->cares = new ArrayCollection();
    }

    /** @return Collection<int, VisitCare> */
    public function getCares(): Collection
    {
        return $this->cares;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCareRound(): ?CareRound
    {
        return $this->careRound;
    }

    public function setCareRound(?CareRound $careRound): static
    {
        $this->careRound = $careRound;

        return $this;
    }

    public function getPatient(): ?Patient
    {
        return $this->patient;
    }

    public function setPatient(?Patient $patient): static
    {
        $this->patient = $patient;

        return $this;
    }

    public function getAddress(): ?Address
    {
        return $this->address;
    }

    public function setAddress(?Address $address): static
    {
        $this->address = $address;

        return $this;
    }

    public function getPosition(): ?int
    {
        return $this->position;
    }

    public function setPosition(int $position): static
    {
        $this->position = $position;

        return $this;
    }

    public function getPositionMode(): ?string
    {
        return $this->positionMode;
    }

    public function setPositionMode(string $positionMode): static
    {
        $this->positionMode = $positionMode;

        return $this;
    }
}
