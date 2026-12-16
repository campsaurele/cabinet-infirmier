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

    // Utilise pelias de ORS pour récupérer lat & long en fonction de l'addresse
    public function geocode(Address $address): ?array
    {
        //assemblage de l'adresse (address line + zip + city ) + France
        $fullAddress = sprintf('%s, %s %s, France', $address->getAdressLine(), $address->getZipCode(), $address->getCity());

        // Requête api ORS
        $response = $this->httpClient->request(
            'GET',
            'https://api.heigit.org/pelias/v1/search',
            ['query' => [
                    // pas touche à ma clé api
                    'api_key' => $this->apiKey,
                    'text' => $fullAddress,
                    'boundary.country' => 'FRA',
                    'size' => 1,
                ],]
        );
        // range la valeur json convertis en tableau
        $data = $response->toArray();

        // stop si y a rien
        if (empty($data['features'])) {
            return null;
        }

        // sinon range les coordonnée
        $coordinates = $data['features'][0]['geometry']['coordinates'];

        // renvoie les geo
        return ['latitude' => $coordinates[1], 'longitude' => $coordinates[0],];
    }

    // calcule un itinéraire selon plusieurs coordonées
    public function getDirections(array $coordinates): array
    {
        // Faut 2 points mini pour un tracé
        if (count($coordinates) < 2) {
            throw new \InvalidArgumentException('Au moins deux points sont nécessaires pour calculer un itinéraire.');
        }

        // Si 2 points ou plus, alors on demande le service "direction" de ORS / driving-car pour le modèle en voiture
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

        // Retourne la réponse JSON convertis en tableau
        return $response->toArray();
    }

    // Optimise l'ordre des tâches (jobs) avec vroom vroom. Même si on utilise que 1 seul vehicule, l'api l'attends du coup on l'implémente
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

        // Toujours un retour sous forme de tableau
        return $response->toArray();
    }


    // Renvoie la matrice en seconde des différents point du trajet.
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

        // Range les données de durée en tableau
        $data = $response->toArray();

        // Renvoie les durée
        return $data['durations'];
    }
}
