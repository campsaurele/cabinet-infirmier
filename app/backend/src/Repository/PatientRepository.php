<?php

namespace App\Repository;

use App\Entity\Patient;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Patient>
 */
class PatientRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Patient::class);
    }

    /** @return list<array{id: int, firstName: string, lastName: string, city: ?string}> */
    public function findListWithCity(): array
    {
        $firstAddressId = $this->createQueryBuilder('owner')
            ->select('MIN(linkedAddress.id)')
            ->innerJoin('owner.adresses', 'linkedAddress')
            ->where('owner.id = patient.id')
            ->getDQL();

        return $this->createQueryBuilder('patient')
            ->select('patient.id', 'patient.firstName', 'patient.lastName', 'MAX(address.city) AS city')
            ->leftJoin('patient.adresses', 'address', 'WITH', 'address.id = (' . $firstAddressId . ')')
            ->groupBy('patient.id, patient.firstName, patient.lastName')
            ->orderBy('patient.lastName', 'ASC')
            ->addOrderBy('patient.firstName', 'ASC')
            ->addOrderBy('patient.id', 'ASC')
            ->getQuery()
            ->getArrayResult();
    }

//    /**
//     * @return Patient[] Returns an array of Patient objects
//     */
//    public function findByExampleField($value): array
//    {
//        return $this->createQueryBuilder('p')
//            ->andWhere('p.exampleField = :val')
//            ->setParameter('val', $value)
//            ->orderBy('p.id', 'ASC')
//            ->setMaxResults(10)
//            ->getQuery()
//            ->getResult()
//        ;
//    }

//    public function findOneBySomeField($value): ?Patient
//    {
//        return $this->createQueryBuilder('p')
//            ->andWhere('p.exampleField = :val')
//            ->setParameter('val', $value)
//            ->getQuery()
//            ->getOneOrNullResult()
//        ;
//    }
}
