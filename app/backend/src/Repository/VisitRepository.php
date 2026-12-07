<?php

namespace App\Repository;

use App\Entity\CareRound;
use App\Entity\Visit;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Visit>
 */
class VisitRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Visit::class);
    }

    public function lastPosition(CareRound $round): int
    {
        return (int) $this->createQueryBuilder('visit')
            ->select('MAX(visit.position)')
            ->where('visit.careRound = :round')
            ->setParameter('round', $round)
            ->getQuery()
            ->getSingleScalarResult();
    }

    /** @return list<Visit> */
    public function findWithCares(CareRound $round): array
    {
        return $this->createQueryBuilder('visit')
            ->addSelect('patient', 'address', 'visitCare', 'care')
            ->join('visit.patient', 'patient')
            ->join('visit.address', 'address')
            ->leftJoin('visit.cares', 'visitCare')
            ->leftJoin('visitCare.care', 'care')
            ->where('visit.careRound = :round')
            ->setParameter('round', $round)
            ->orderBy('visit.position', 'ASC')
            ->addOrderBy('care.name', 'ASC')
            ->addOrderBy('care.id', 'ASC')
            ->getQuery()
            ->getResult();
    }

//    /**
//     * @return Visit[] Returns an array of Visit objects
//     */
//    public function findByExampleField($value): array
//    {
//        return $this->createQueryBuilder('v')
//            ->andWhere('v.exampleField = :val')
//            ->setParameter('val', $value)
//            ->orderBy('v.id', 'ASC')
//            ->setMaxResults(10)
//            ->getQuery()
//            ->getResult()
//        ;
//    }

//    public function findOneBySomeField($value): ?Visit
//    {
//        return $this->createQueryBuilder('v')
//            ->andWhere('v.exampleField = :val')
//            ->setParameter('val', $value)
//            ->getQuery()
//            ->getOneOrNullResult()
//        ;
//    }
}
