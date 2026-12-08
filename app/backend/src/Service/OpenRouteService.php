<?php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use App\Entity\Address;

class OpenRouteService
{
    public function __construct(
        private HttpClientInterface $httpClient,
        #[Autowire('%env(ORS_API_KEY)%')]
        private string $apiKey
    ) {
    }

    public function geocode(Address $address): ?array
    {
        $fullAddress = sprintf(
            '%s, %s %s, France',
            $address->getAdressLine(),
            $address->getZipCode(),
            $address->getCity()
        );

        $response = $this->httpClient->request(
            'GET',
            'https://api.heigit.org/pelias/v1/search',
            [
                'query' => [
                    'api_key' => $this->apiKey,
                    'text' => $fullAddress,
                    'boundary.country' => 'FRA',
                    'size' => 1,
                ],
            ]
        );

        $data = $response->toArray();

        if (empty($data['features'])) {
            return null;
        }

        $coordinates = $data['features'][0]['geometry']['coordinates'];



        return [
            'latitude' => $coordinates[1],
            'longitude' => $coordinates[0],
        ];
    }


    public function getDirections(array $coordinates): array
    {
        if (count($coordinates) < 2) {
            throw new \InvalidArgumentException('Au moins deux points sont nécessaires pour calculer un itinéraire.');
        }

        $response = $this->httpClient->request(
            'POST',
            'https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson',
            [
                'headers' => [
                    'Authorization' => $this->apiKey,
                ],
                'json' => [
                    'coordinates' => $coordinates,
                    // Conserver les segments et leurs durées pour calculer les heures d'arrivée.
                    'instructions' => true,
                ],
            ]
        );

        return $response->toArray();
    }

    public function optimizeJobs(array $jobs, array $vehicle): array
    {
        $response = $this->httpClient->request(
            'POST',
            'https://api.heigit.org/vroom/v0',
            [
                'headers' => ['Authorization' => $this->apiKey],
                'json' => [
                    'jobs' => $jobs,
                    'vehicles' => [$vehicle],
                ],
            ]
        );

        return $response->toArray();
    }

    public function getTravelDurations(array $locations): array
    {


        $response = $this->httpClient->request(
            'POST',
            'https://api.heigit.org/openrouteservice/v2/matrix/driving-car',
            [
                    'headers' => [
                        'Authorization' => $this->apiKey,
                    ],
                    'json' => [
                        'locations' => $locations,
                        'metrics' => ['duration'],
                    ],
                ]
        );

        $data = $response->toArray();

        return $data['durations'];
    }
}
