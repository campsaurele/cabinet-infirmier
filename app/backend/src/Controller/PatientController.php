<?php

namespace App\Controller;

use App\Entity\Address;
use App\Entity\Patient;
use App\Repository\AddressRepository;
use App\Repository\PatientRepository;
use Symfony\Bridge\Doctrine\Attribute\MapEntity;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;
use App\Service\OpenRouteService;

#[Route('/api/admin')]
#[IsGranted('ROLE_ADMIN')]
final class PatientController extends AbstractController
{
    public function __construct(
        private OpenRouteService $openRouteService
    ) {
    }

    // Renvoie la liste des patients avec la ville de leur première adresse. Voir finListWithCity et le select('MIN(linkedAddress.id)')
    #[Route('/patients', methods: ['GET'])]
    public function list(PatientRepository $patients): JsonResponse
    {
        return $this->json($patients->findListWithCity());
    }

    // Get Adresses filted
    #[Route('/addresses', methods: ['GET'])]
    public function addresses(AddressRepository $addresses): JsonResponse
    {
        return $this->json(array_map(
            $this->addressData(...),
            $addresses->findBy([], ['city' => 'ASC', 'adressLine' => 'ASC', 'id' => 'ASC'])
        ));
    }

    // Get by id
    #[Route('/patients/{id}', methods: ['GET'])]
    public function show(#[MapEntity(id: 'id')] Patient $patient): JsonResponse
    {
        return $this->json($this->details($patient));
    }

    // Créer le patient de 0, nom prénom adresse + geocode
    #[Route('/patients', name: 'app_admin_patient_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = $this->readJson($request);
        $patient = new Patient();
        $this->setNames($patient, $data);
        $patient->addAdress($this->resolveAddress($data, $entityManager));
        $entityManager->persist($patient);
        $entityManager->flush();

        return $this->json(['id' => $patient->getId()], Response::HTTP_CREATED);
    }

    // UPDATE PATIENT
    #[Route('/patients/{id}', methods: ['PATCH'])]
    public function update(
        #[MapEntity(id: 'id')] Patient $patient,
        Request $request,
        EntityManagerInterface $entityManager,
    ): JsonResponse {
        $this->setNames($patient, $this->readJson($request));
        $entityManager->flush();

        return $this->json($this->patientData($patient));
    }

    // DELETE PATIENTS
    #[Route('/patients/{id}', methods: ['DELETE'])]
    public function delete(int $id, EntityManagerInterface $entityManager): Response
    {
        $entityManager->wrapInTransaction(function () use ($id, $entityManager): void {
            $entityManager->remove($this->lockPatient($id, $entityManager));
        });

        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    // Attaache une nouvelle adresse à un patient (ajoute une adresse à la liste du patient quoi)
    #[Route('/patients/{id}/addresses', methods: ['POST'])]
    public function attach(int $id, Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $data = $this->readJson($request);
        $address = $entityManager->wrapInTransaction(function () use ($id, $data, $entityManager): Address {
            $patient = $this->lockPatient($id, $entityManager);
            $address = $this->resolveAddress($data, $entityManager);
            $patient->addAdress($address);

            return $address;
        });

        return $this->json($this->addressData($address));
    }

    // Détache une addresse d'un patient tant qu'il a au moins une adresse
    #[Route('/patients/{id}/addresses/{addressId}', methods: ['DELETE'])]
    public function detach(int $id, int $addressId, EntityManagerInterface $entityManager): Response
    {
        $entityManager->wrapInTransaction(function () use ($id, $addressId, $entityManager): void {
            $patient = $this->lockPatient($id, $entityManager);
            $addresses = $patient->getAdresses();

            foreach ($addresses as $address) {
                if ($address->getId() === $addressId) {
                    if ($addresses->count() <= 1) {
                        throw new HttpException(Response::HTTP_CONFLICT, 'Le patient doit conserver au moins une adresse.');
                    }

                    $patient->removeAdress($address);
                    return;
                }
            }
        });

        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    // Evite la modification simultanée
    private function lockPatient(int $id, EntityManagerInterface $entityManager): Patient
    {
        $patient = $entityManager->find(Patient::class, $id, LockMode::PESSIMISTIC_WRITE);

        return $patient ?? throw $this->createNotFoundException('Patient introuvable.');
    }

    // Applique le geocode à l'adresse enregistrer
    private function resolveAddress(array $data, EntityManagerInterface $entityManager): Address
    {
        if (array_key_exists('addressId', $data)) {
            if (!is_int($data['addressId']) || $data['addressId'] < 1 || array_key_exists('address', $data)) {
                throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, 'Choisissez une adresse existante ou créez-en une.');
            }

            return $entityManager->find(Address::class, $data['addressId'])
                ?? throw $this->createNotFoundException('Adresse introuvable.');
        }

        $addressData = $data['address'] ?? null;
        if (!is_array($addressData)) {
            throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, 'Une adresse est requise.');
        }

        $address = (new Address())
            ->setAdressLine($this->requiredText($addressData, 'addressLine'))
            ->setZipCode($this->requiredText($addressData, 'zipCode'))
            ->setCity($this->requiredText($addressData, 'city'));

        try {
            // geocode ici vietn du service ORS (Open route service)
            $coordinates = $this->openRouteService->geocode($address);

            if ($coordinates !== null) {
                $address->setLatitude($coordinates['latitude']);
                $address->setLongitude($coordinates['longitude']);
            }
        } catch (ExceptionInterface $exception) {
            // Impossible d'avoir la latitude et longitude
        }

        $entityManager->persist($address);
        return $address;
    }



    ///// Beaucoup de fonction de contrôle
    // Set names après verif requiredText
    private function setNames(Patient $patient, array $data): void
    {
        $firstName = $this->requiredText($data, 'firstName');
        $lastName = $this->requiredText($data, 'lastName');
        $patient->setFirstName($firstName)->setLastName($lastName);
    }

    // Controle que field is not empty
    private function requiredText(array $data, string $field): string
    {
        $value = $data[$field] ?? null;
        $value = is_string($value) ? trim($value) : '';
        if ($value === '' || mb_strlen($value) > 255) {
            throw new HttpException(Response::HTTP_UNPROCESSABLE_ENTITY, "Champ invalide : $field.");
        }

        return $value;
    }

    private function readJson(Request $request): array
    {
        if ($request->getContentTypeFormat() !== 'json') {
            throw new HttpException(Response::HTTP_UNSUPPORTED_MEDIA_TYPE, 'Le corps doit être envoyé en application/json.');
        }

        try {
            return $request->toArray();
        } catch (JsonException $exception) {
            throw new HttpException(Response::HTTP_BAD_REQUEST, 'Le corps JSON est invalide.', $exception);
        }
    }

    private function details(Patient $patient): array
    {
        return $this->patientData($patient) + [
            'addresses' => array_values($patient->getAdresses()->map($this->addressData(...))->toArray()),
        ];
    }

    private function patientData(Patient $patient): array
    {
        return [
            'id' => $patient->getId(),
            'firstName' => $patient->getFirstName(),
            'lastName' => $patient->getLastName(),
        ];
    }

    private function addressData(Address $address): array
    {
        return [
            'id' => $address->getId(),
            'addressLine' => $address->getAdressLine(),
            'zipCode' => $address->getZipCode(),
            'city' => $address->getCity(),
        ];
    }
}
