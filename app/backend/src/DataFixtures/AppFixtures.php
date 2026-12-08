<?php

namespace App\DataFixtures;

use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use App\Entity\Address;
use App\Entity\Patient;

class AppFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        $addresses = [
            ['adressLine' => '1, esplanade Charles de Gaulle', 'zipCode' => '33190', 'city' => 'La Réole'],
            ['adressLine' => '11, rue des Menuts', 'zipCode' => '33190', 'city' => 'La Réole'],
            ['adressLine' => '46, avenue du Général-de-Gaulle', 'zipCode' => '33190', 'city' => 'Gironde-sur-Dropt'],
            ['adressLine' => '38, rue de la Mairie', 'zipCode' => '33190', 'city' => 'Lamothe-Landerron'],
            ['adressLine' => '263, route de l\'École', 'zipCode' => '33190', 'city' => 'Saint-Hilaire-de-la-Noaille'],
            ['adressLine' => '603, route du Pont-Doré', 'zipCode' => '33190', 'city' => 'Pondaurat'],
            ['adressLine' => '414, rue Jean Gaston Dumeste', 'zipCode' => '33190', 'city' => 'Loupiac-de-la-Réole'],
            ['adressLine' => '87, rue de la Mairie', 'zipCode' => '33190', 'city' => 'Fontet'],
            ['adressLine' => '27, route de l\'Église', 'zipCode' => '33190', 'city' => 'Floudès'],
            ['adressLine' => 'Le Bourg', 'zipCode' => '33190', 'city' => 'Fossès-et-Baleyssac'],];

        $patients = [['firstName' => 'Bob', 'lastName' => 'Ricoleur', 'indexAddress' => [1]],
        ['firstName' => 'Stéphane', 'lastName' => 'Plagiat', 'indexAddress' => [2,3]],
        ['firstName' => 'Alain', 'lastName' => 'Térieur', 'indexAddress' => [3]],
        ['firstName' => 'Alex', 'lastName' => 'Térieur', 'indexAddress' => [4]],
        ['firstName' => 'Jean', 'lastName' => 'Bon', 'indexAddress' => [5]],
        ['firstName' => 'Annie', 'lastName' => 'Versaire', 'indexAddress' => [6, 7]],
        ['firstName' => 'Sarah', 'lastName' => 'Croche', 'indexAddress' => [8]]];

        $addressObject = [];

        foreach ($addresses as $addressData) {
            $address = $manager->getRepository(Address::class)->findOneBy([
                   'adressLine' => $addressData['adressLine'],
                   'zipCode' => $addressData['zipCode'],
                   'city' => $addressData['city'],
               ]);

            if ($address === null) {
                $address = new Address();
                $address->setAdressLine($addressData['adressLine']);
                $address->setZipCode($addressData['zipCode']);
                $address->setCity($addressData['city']);

                $manager->persist($address);
            }

            $addressObject[] = $address;
        }

        foreach ($patients as $patient) {
            $newPatient = $manager->getRepository(Patient::class)->findOneBy([
                   'firstName' => $patient['firstName'],
                   'lastName' => $patient['lastName'],
               ]);

            if ($newPatient === null) {
                $newPatient = new Patient();

                $newPatient->setFirstName($patient['firstName']);
                $newPatient->setLastName($patient['lastName']);
                foreach ($patient['indexAddress'] as $index) {

                    $newPatient->addAdress($addressObject[$index]);
                }

                $manager->persist($newPatient);
            }
        }




        $manager->flush();
    }
}
