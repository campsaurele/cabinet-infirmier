<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class VisitCare
{
    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(inversedBy: 'cares')]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private Visit $visit,
        #[ORM\Id]
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false)]
        private Care $care,
        #[ORM\Column]
        private int $plannedDurationMinutes,
    ) {
    }

    public function getCare(): Care
    {
        return $this->care;
    }

    public function getPlannedDurationMinutes(): int
    {
        return $this->plannedDurationMinutes;
    }
}
