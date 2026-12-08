<?php

namespace App\Service;

use App\Entity\Visit;

class CareRoundOptimizer
{
    public function __construct(private OpenRouteService $openRouteService)
    {
    }

    /**
     * Propose un ordre amélioré sans changer les positions des entités.
     *
     * @param list<Visit> $visits Passages triés par position croissante.
     * @return array{visits: list<Visit>, originalTravelSeconds: float, optimizedTravelSeconds: float}
     */
    public function optimize(array $visits): array
    {
        foreach ($visits as $visit) {
            if (!in_array($visit->getPositionMode(), ['fixed', 'flexible'], true)) {
                throw new \InvalidArgumentException('Chaque passage doit avoir un mode fixe ou flexible.');
            }
        }

        $prepared = $this->prepare($visits);
        $visits = $prepared['visits'];
        // Ces indices désignent toujours les lignes de la matrice initiale.
        $order = array_keys($visits);
        $bestDuration = $prepared['totalTravelSeconds'];

        // Chaque groupe flexible est optimisé entre ses voisins fixes.
        $start = 0;
        while ($start < count($visits)) {
            if ($visits[$start]->getPositionMode() === 'fixed') {
                $start++;
                continue;
            }

            $end = $start;
            while ($end < count($visits) && $visits[$end]->getPositionMode() === 'flexible') {
                $end++;
            }

            // Un groupe d'un seul passage n'a aucun autre ordre possible.
            if ($end - $start >= 2) {
                $groupOrder = $this->optimizeGroup($visits, $start, $end);
                $candidate = $order;
                foreach ($groupOrder as $offset => $index) {
                    $candidate[$start + $offset] = $index;
                }

                // Comparer avec la même matrice pour ne jamais proposer un parcours plus long.
                $duration = $this->calculateOrderDuration($candidate, $prepared['durations']);
                if ($duration === null) {
                    throw new \RuntimeException('Le parcours proposé par VROOM contient un trajet indisponible.');
                }
                if ($duration < $bestDuration) {
                    $order = $candidate;
                    $bestDuration = $duration;
                }
            }

            $start = $end;
        }

        return [
            'visits' => array_map(static fn (int $index): Visit => $visits[$index], $order),
            'originalTravelSeconds' => $prepared['totalTravelSeconds'],
            'optimizedTravelSeconds' => $bestDuration,
        ];
    }

    /**
     * @param list<Visit> $visits
     * @return list<int> Indices initiaux des passages du groupe, dans l'ordre proposé.
     */
    private function optimizeGroup(array $visits, int $start, int $end): array
    {
        $jobs = [];
        for ($index = $start; $index < $end; $index++) {
            $serviceSeconds = 0;
            foreach ($visits[$index]->getCares() as $care) {
                $serviceSeconds += $care->getPlannedDurationMinutes() * 60;
            }

            // L'indice + 1 identifie le passage, même si le patient est visité plusieurs fois.
            $jobs[] = [
                'id' => $index + 1,
                'location' => $this->coordinates($visits[$index]),
                'service' => $serviceSeconds,
            ];
        }

        $vehicle = ['id' => 1, 'profile' => 'driving-car'];
        if ($start > 0) {
            $vehicle['start'] = $this->coordinates($visits[$start - 1]);
        }
        if ($end < count($visits)) {
            $vehicle['end'] = $this->coordinates($visits[$end]);
        }

        $result = $this->openRouteService->optimizeJobs($jobs, $vehicle);
        if (($result['code'] ?? null) !== 0 || ($result['unassigned'] ?? null) !== []
            || !isset($result['routes']) || count($result['routes']) !== 1
            || ($result['routes'][0]['vehicle'] ?? null) !== 1) {
            throw new \RuntimeException('VROOM ne fournit pas une tournée complète pour ce groupe.');
        }

        $order = [];
        foreach ($result['routes'][0]['steps'] ?? [] as $step) {
            if (($step['type'] ?? null) !== 'job') {
                continue;
            }

            $id = $step['id'] ?? null;
            if (!is_int($id) || $id < $start + 1 || $id > $end || in_array($id - 1, $order, true)) {
                throw new \RuntimeException('VROOM a renvoyé un passage inconnu ou dupliqué.');
            }
            $order[] = $id - 1;
        }

        if (count($order) !== $end - $start) {
            throw new \RuntimeException('Un passage manque dans la proposition VROOM.');
        }

        return $order;
    }

    /** @return array{0: float, 1: float} */
    private function coordinates(Visit $visit): array
    {
        // Les coordonnées de tous les passages ont été vérifiées par prepare().
        return [$visit->getAddress()->getLongitude(), $visit->getAddress()->getLatitude()];
    }

    /**
     * @param list<int> $order Indices des passages dans la matrice initiale.
     */
    private function calculateOrderDuration(array $order, array $durations): ?float
    {
        $total = 0.0;

        for ($index = 0; $index < count($order) - 1; $index++) {
            $duration = $durations[$order[$index]][$order[$index + 1]] ?? null;
            if ((!is_int($duration) && !is_float($duration)) || !is_finite((float) $duration) || $duration < 0) {
                return null;
            }

            $total += $duration;
        }

        return $total;
    }

    /**
     * Prépare la matrice et la durée de référence sans modifier les passages.
     *
     * @param list<Visit> $visits Passages triés par position croissante.
     * @return array{visits: list<Visit>, durations: array, totalTravelSeconds: float}
     */
    public function prepare(array $visits): array
    {
        // Réindexer permet de faire correspondre chaque passage à une ligne de la matrice.
        $visits = array_values($visits);
        $coordinates = [];

        foreach ($visits as $visit) {
            $address = $visit->getAddress();
            if ($address === null || $address->getLatitude() === null || $address->getLongitude() === null) {
                throw new \InvalidArgumentException(sprintf(
                    'Coordonnées GPS manquantes pour le passage en position %s.',
                    $visit->getPosition()
                ));
            }

            $coordinates[] = [$address->getLongitude(), $address->getLatitude()];
        }

        // Aucun trajet à demander pour une tournée vide ou un seul passage.
        if (count($visits) < 2) {
            return [
                'visits' => $visits,
                'durations' => $visits === [] ? [] : [[0]],
                'totalTravelSeconds' => 0.0,
            ];
        }

        $durations = $this->openRouteService->getTravelDurations($coordinates);
        $totalTravelSeconds = 0.0;

        // Additionner uniquement les trajets successifs : 0 → 1, 1 → 2, etc.
        for ($index = 0; $index < count($visits) - 1; $index++) {
            $duration = $durations[$index][$index + 1] ?? null;
            if ((!is_int($duration) && !is_float($duration)) || !is_finite((float) $duration) || $duration < 0) {
                throw new \RuntimeException(sprintf(
                    'Durée de trajet indisponible entre les passages en positions %s et %s.',
                    $visits[$index]->getPosition(),
                    $visits[$index + 1]->getPosition()
                ));
            }

            $totalTravelSeconds += $duration;
        }

        return [
            'visits' => $visits,
            'durations' => $durations,
            'totalTravelSeconds' => $totalTravelSeconds,
        ];
    }
}
