# Fonctionnalités — guide de compréhension

État du code relu le **8 décembre 2026**. Ce document présente le fonctionnement actuel des tournées, les fichiers qui travaillent ensemble et les notions utilisées. Les anciennes notes générales sont conservées en annexe et ne décrivent pas nécessairement l'état actuel du projet.

Ce fichier est ignoré par Git : il ne sera pas transféré par un pull.

## Parcours de lecture

1. [Données métier et tournées récurrentes](#données-métier-et-tournées-récurrentes).
2. [Géocodage et formats des appels externes](#géocodage-et-formats-des-appels-externes).
3. [Visualisation : carte, pins et popups](#visualisation--carte-pins-et-popups).
4. [Réorganisation avec VROOM](#réorganisation-avec-vroom).
5. [Comparaison avant/après, annulation et validation](#comparaison-avantaprès-annulation-et-validation).
6. [Horaires, durées et composant VisitSchedule](#horaires-durées-et-composant-visitschedule).
7. [Migration et utilisation sur un autre ordinateur](#migration-et-utilisation-sur-un-autre-ordinateur).
8. [Notions de syntaxe rencontrées](#notions-de-syntaxe-rencontrées).
9. [Vérifications réalisées et limites](#vérifications-réalisées-et-limites).
10. [Documentation et provenance des choix](#documentation-et-provenance-des-choix).
11. [Historique des décisions remplacées](#historique-des-décisions-remplacées).
12. [Annexe historique](#annexe--contexte-historique-du-site-public).

Les sections de ce guide décrivent le code actuel. L'ancien algorithme par échanges a été remplacé, les horaires sont calculés sans date et Directions utilise maintenant `instructions: true`.

## Données métier et tournées récurrentes

### Utilité et règles du modèle

Une tournée est une organisation réutilisable, par exemple « Tournée du matin ». Elle n'est plus rattachée à une date. `firstVisitTime` est l'heure d'arrivée chez le premier patient, pas l'heure de départ du cabinet.

| Entité backend | Données utilisées | Rôle |
| --- | --- | --- |
| `CareRound` | `id`, `name`, `firstVisitTime` | Nommer la tournée et donner son heure initiale. |
| `Visit` | tournée, patient, adresse, `position`, `positionMode` | Représenter un arrêt précis et son rang. |
| `VisitCare` | soin et `plannedDurationMinutes` | Définir les soins du passage et leur durée prévue. |
| `Address` | adresse et coordonnées | Localiser le lieu d'intervention. |

Le passage est l'unité d'organisation : un patient peut apparaître plusieurs fois avec des soins ou adresses différents. Un identifiant de patient ne suffit donc pas à identifier un arrêt.

Modifier une tournée modifie ce modèle récurrent. Le projet ne crée pas encore une copie quotidienne ni un historique des visites effectivement réalisées.

### Remplacement de date par nom : blocs concernés

1. `app/backend/src/Entity/CareRound.php` déclare `?string $name`, `getName()` et `setName()`. Le mapping `Types::TEXT` avec longueur 65535 correspond à la colonne `TEXT` modifiée manuellement. La validation applicative limite les nouveaux noms à 255 caractères.
2. `CareRoundController::list()` trie par nom, heure et identifiant, et renvoie `name`.
3. `create()` lit le JSON ; accepte une chaîne pour le nom, retire les espaces aux extrémités avec `trim()`, vérifie de 1 à 255 caractères et valide l'heure. Il crée ensuite l'entité, appelle `persist()` puis `flush()` et renvoie `201` avec son identifiant.
4. `show()`, `route()`, `mapData()` et `roundSnapshot()` utilisent aussi le nom. Le parcours courant ne dépend plus de `getDate()`.
5. `CareRoundNew.tsx` envoie `{ name, firstVisitTime }` et affiche un champ texte « Nom de la tournée ».
6. `CareRoundList.tsx` affiche le nom et l'heure ; ses confirmations et noms accessibles utilisent le nom.
7. `CareRoundDetail.tsx` et `CareRoundMap.tsx` présentent le nom chargé.
8. `careRoundApi.ts` décrit `CareRound` avec `name: string`. L'ancienne fonction `formatCareRoundDate()` a disparu.

Les chemins frontend abrégés dans ce guide désignent `app/frontend/src/pages/admin/Activity/CareRound/`. La migration correspondante est expliquée plus bas.

## Géocodage et formats des appels externes

### Les responsabilités à distinguer

Fichier commun : `app/backend/src/Service/OpenRouteService.php`.

| Méthode | Entrée | Résultat et usage |
| --- | --- | --- |
| `geocode()` | Adresse postale | Coordonnées d'un lieu. |
| `getTravelDurations()` | Tous les points dans leur ordre initial | Matrice des durées pour comparer les ordres. |
| `getDirections()` | Points dans l'ordre choisi | GeoJSON pour dessiner la route et durées des trajets successifs. |
| `optimizeJobs()` | Tâches d'un groupe et véhicule | Ordre proposé par VROOM. |

Le constructeur reçoit le client HTTP Symfony et `ORS_API_KEY` par injection de dépendances : Symfony fournit les instances et la configuration nécessaires. Le navigateur appelle notre backend ; il ne reçoit pas la clé externe.

### `geocode()` et la création d'adresse

1. `sprintf()` assemble rue, code postal, ville et France.
2. Une requête GET contacte `https://api.heigit.org/pelias/v1/search` avec la clé, l'adresse recherchée, le pays et au maximum un résultat demandé.
3. `toArray()` décode le JSON. Si `features` est vide, la méthode renvoie `null`.
4. Sinon, le premier couple `[longitude, latitude]` est transformé en tableau associatif avec les clés `latitude` et `longitude`.

Dans `app/backend/src/Controller/PatientController.php`, `resolveAddress()` réutilise directement une adresse si `addressId` est fourni. Pour une nouvelle adresse, il valide les champs et construit l'entité, puis appelle le géocodage dans un `try`.

Si des coordonnées sont trouvées, elles sont affectées à l'adresse. Si la réponse est `null`, le `if` est ignoré. Si le client HTTP lève une exception correspondant à `ExceptionInterface`, le `catch` laisse continuer sans coordonnées. `persist()` étant après ce bloc, l'adresse peut être enregistrée dans tous ces cas ; le `flush()` est géré par l'action appelante ou sa transaction.

Le `catch` ne masque pas toutes les erreurs de programmation et ne journalise pas encore l'échec. Un logger serait une amélioration possible, pas un comportement déjà présent.

### Commande de rattrapage des anciennes adresses

Fichier : `app/backend/src/Command/GeocodeAddressesCommand.php`.

Depuis `app/backend` :

```powershell
php bin/console app:geocode-addresses
```

`execute()` sélectionne les adresses dont la latitude **ou** la longitude est `NULL`. Il tente chaque géocodage, applique les coordonnées disponibles, puis appelle un `flush()` final. Les entités chargées par Doctrine sont déjà suivies : pas besoin de `persist()`.

Un `continue` saute une adresse introuvable ; le `catch` affiche une erreur HTTP puis laisse traiter les suivantes. La commande renvoie actuellement `Command::SUCCESS` même si certaines adresses n'ont pas été complétées. Elle ne rafraîchit pas une adresse possédant déjà ses deux coordonnées et ne gère pas explicitement les quotas.

### `getTravelDurations()` et lecture d'une matrice

1. POST vers `https://api.heigit.org/openrouteservice/v2/matrix/driving-car`.
2. L'en-tête `Authorization` reçoit la clé ; l'option `json` encode `locations`, couples `[longitude, latitude]`, et `metrics: ['duration']`.
3. Les sources et destinations n'étant pas limitées, la matrice couvre les points les uns vers les autres.
4. Après `toArray()`, la méthode renvoie directement `$data['durations']`. Des crochets supplémentaires ajouteraient un niveau de tableau inutile.

Exemple fictif, points initiaux A, B et C :

```php
$durations = [
    [0,   600, 900],
    [660, 0,   300],
    [840, 360, 0],
];
$durations[0][1]; // A vers B : 600 secondes.
```

Premier index = départ ; second index = arrivée. La matrice ne change pas quand on propose un autre ordre. A → C → B utilise `[0][2] + [2][1]`. Le sens compte : A → B et B → A peuvent différer. Une case indisponible ne doit pas être interprétée comme zéro.

Source de format : [Matrix OpenRouteService](https://giscience.github.io/openrouteservice/api-reference/endpoints/matrix/).

### `getDirections()` et le format GeoJSON

1. Vérifie au moins deux points ; sinon lève `InvalidArgumentException`.
2. POST vers `https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson`.
3. Envoie `coordinates` dans l'ordre reçu : cette méthode ne réorganise rien.
4. Demande **`instructions: true`** pour conserver les informations des segments utilisées par les horaires. Ces instructions ne sont pas affichées dans l'interface.
5. Renvoie le GeoJSON complet décodé par `toArray()` ; les erreurs HTTP remontent à l'appelant.

Structure illustrative, dont les coordonnées sont omises :

```json
{
  "type": "FeatureCollection",
  "features": [{
    "type": "Feature",
    "geometry": { "type": "LineString", "coordinates": [] },
    "properties": {
      "segments": [{ "duration": 720 }, { "duration": 300 }]
    }
  }]
}
```

`geometry` décrit les routes à dessiner ; `segments[i].duration` est la durée du trajet entre les arrêts i et i+1. Les points du tracé sont bien plus nombreux que les arrêts. Le champ `bbox` définit des limites géographiques, mais notre code cadre la carte avec `getBounds()` de Leaflet.

**Correction apportée :** la première version utilisait `instructions: false`, option signalée comme pouvant supprimer les segments. Le code a été corrigé lors de l'apparition d'heures « Indisponible ». Le retour réel après cette correction reste à confirmer dans le navigateur : des tests utilisant un faux JSON avec segments ne pouvaient pas révéler ce comportement de l'API.

Sources : [Formats Directions](https://giscience.github.io/openrouteservice/v9.10.0/api-reference/endpoints/directions/requests-and-return-types), [signalement des segments absents](https://github.com/GIScience/openrouteservice/issues/2223).

L'appel `optimizeJobs()` et le format VROOM sont regroupés avec l'optimisation dans la section suivante dédiée au moteur.

## Visualisation : carte, pins et popups

### Fichiers qui fonctionnent ensemble

| Fichier | Responsabilité |
| --- | --- |
| `app/frontend/src/App.tsx` | Route frontend `/admin/activity/visit/:id/map`, dans l'espace administrateur. |
| `CareRoundDetail.tsx` et son SCSS | Lien « Visualiser » avec `Button theme="admin"`, aligné à droite du titre par Flexbox. |
| `CareRoundMap.tsx` | Chargement des données, aperçu, actions et carte. |
| `CareRoundMap.module.scss` | Carte, comparaison responsive, pins et popups. |
| `careRoundApi.ts` | Constantes d'URL et types des réponses. |
| `app/backend/src/Controller/CareRoundController.php` | Endpoints et préparation des données. |
| `app/backend/src/Repository/VisitRepository.php` | Passages ordonnés et leurs relations. |

`Button` avec `to` génère un lien React Router : « Visualiser » est une navigation. Les actions d'optimisation et d'application sont de vrais boutons.

### Backend : `route()` bloc par bloc

URL : `GET /api/admin/care-rounds/{id}/route`. La classe demande `ROLE_ADMIN` et la route exige un identifiant numérique.

1. Recherche la tournée ; renvoie `404` si elle n'existe pas.
2. `findWithCares()` charge ses passages triés par `position`, avec patients, adresses et soins.
3. Refuse moins de deux passages avec `422`.
4. Parcourt les adresses et compare strictement les coordonnées à `null`, sans rejeter une valeur zéro valide.
5. Accumule les passages incomplets avec identifiant, rang et identifiant d'adresse. Si la liste n'est pas vide, renvoie `422`, sans demander un tracé qui oublierait ces passages.
6. Appelle `getDirections()` dans un `try/catch`. Une exception du client HTTP donne un message utilisateur et un statut `502`.
7. Renvoie une enveloppe contenant `route`, `visits`, `name` et `firstVisitTime`. Chaque visite inclut ses coordonnées.

### Contrat TypeScript et séparation des composants

`CareRoundRoute` décrit cette enveloppe. Son champ `route` est un `FeatureCollection<LineString, ...>` dont les propriétés peuvent inclure des segments. `MapVisit` complète `Visit` avec des coordonnées numériques sur l'adresse. Les déclarations GeoJSON proviennent de `@types/geojson`, dépendance de Leaflet. Les types ne valident pas à eux seuls le JSON reçu à l'exécution.

- `CareRoundMap()` lit `id` avec `useParams()` et rend `CareRoundMapPage key={id}` : changer de tournée recrée l'enfant et réinitialise ses états.
- `CareRoundMapPage()` possède les données et les actions. Son effet initial charge `/route`, vérifie `response.ok`, puis remplit `current`. `AbortController` annule l'attente de fetch au démontage ; il ne garantit pas l'arrêt d'un calcul déjà lancé côté serveur.
- `RoutePanel()` regroupe un titre, éventuellement un temps de trajet, une `RouteMap` et une `VisitSchedule`. Il sert au parcours courant et aux deux propositions « Avant » et « Après ».
- `RouteMap()` reçoit les données à dessiner. Son effet dépend de `[data]`, pas de l'identifiant ; il ne fait plus lui-même de fetch.

### `RouteMap()` bloc par bloc

1. `useRef<HTMLDivElement>(null)` donne accès au conteneur après sa création dans la page.
2. L'effet s'arrête si ce conteneur manque ; sinon crée `LeafletMap`. La version actuelle active `scrollWheelZoom: true`.
3. `TileLayer` charge les images depuis `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. Leaflet remplace ces variables suivant la zone et le zoom. Le fond est indépendant du tracé OpenRouteService.
4. Affiche les attributions OpenStreetMap et OpenRouteService. `?.` appelle l'ajout d'attribution seulement si le contrôle existe.
5. `new GeoJSON(data.route, ...)` construit la couche du tracé avec une épaisseur de 5 et la couleur SCSS `$admin-primary`.
6. `getBounds()` et `isValid()` vérifient que le parcours est cadrable. Un tracé vide produit un message.
7. Ajoute la couche et les marqueurs, puis étend les limites aux arrêts.
8. `fitBounds()` cadre avec 24 pixels de marge, un zoom maximal de 16 et `animate: false`.
9. Le `catch` affiche une erreur de dessin.
10. Le nettoyage appelle `map.remove()` pour détruire la carte et ses événements, notamment lors du cycle supplémentaire d'effet de Strict Mode en développement.

Leaflet **2.0.0-beta.6** est installé avec ses types ; le code utilise ses classes et imports nommés, ainsi que `leaflet/dist/leaflet.css`. React Leaflet n'est pas installé.

La hauteur `clamp(20rem, 65dvh, 45rem)` est provisoire et non extraite de Figma. `isolation: isolate` limite l'empilement des couches dans la zone de carte. L'aperçu utilise une colonne sur mobile et deux à partir du mixin desktop existant.

### Pins numérotées : boucle des marqueurs

1. Une `Map<string, MapVisit[]>` JavaScript associe une clé `latitude,longitude` à une liste de passages. Il s'agit d'une collection clé/valeur, pas de la carte géographique.
2. Pour chaque visite, le code complète un groupe existant ou en crée un nouveau. Les passages aux coordonnées exactement identiques partagent un marqueur ; les adresses seulement proches ne sont pas regroupées.
3. `map(...).join(", ")` assemble les numéros dans un `span` avec `textContent`.
4. `DivIcon` utilise ce contenu et les styles de pin, avec une taille de 44 pixels et les points d'ancrage du marqueur et de la popup.
5. `new Marker([latitude, longitude], ...)` place la pin. Attention : les arguments du marqueur sont inversés par rapport aux coordonnées GeoJSON `[longitude, latitude]`, que la couche GeoJSON interprète elle-même.
6. `title` et `alt` identifient les passages ; `bindPopup()` associe le contenu et `addTo(map)` affiche le marqueur.

### `createVisitPopup()` bloc par bloc

1. Crée un conteneur HTML.
2. Pour chaque passage du groupe, crée une section et un titre avec numéro et nom.
3. Ajoute l'adresse à partir de `addressLabel()`.
4. Construit la liste des soins, chacun avec sa durée.
5. `reduce()` additionne les durées sur place ; sans soin, un texte précise que les soins et la durée ne sont pas renseignés.
6. Assemble les éléments avec `append()` et renvoie le conteneur à Leaflet.

La popup n'affiche pas encore l'heure d'arrivée : celle-ci apparaît dans `VisitSchedule`.

### Pourquoi du JavaScript DOM dans React ?

React utilise déjà JavaScript/TypeScript, mais son JSX décrit habituellement les éléments :

```tsx
<h2>Passage {visit.position}</h2>
```

Leaflet est utilisé directement. `bindPopup()` accepte notamment un véritable élément HTML, pas directement du JSX. Notre code fabrique donc cet élément :

```ts
const heading = document.createElement("h2");
heading.textContent = `Passage ${visit.position}`;
section.append(heading);
```

`createElement()` crée l'élément ; `textContent` affecte un texte sans l'interpréter comme du HTML ; `append()` ajoute les enfants. Les noms et adresses ne sont donc pas injectés dans une chaîne de balisage interprétée. React gère la page ; Leaflet gère la carte dans son conteneur.

Cette syntaxe DOM n'est pas à généraliser aux composants React habituels. React Leaflet est une alternative pour écrire carte et popups en JSX, mais nécessiterait une dépendance supplémentaire et une vérification de compatibilité des versions.

## Réorganisation avec VROOM

### Décision et règles retenues

L'algorithme maison qui essayait des échanges de passages est remplacé par le moteur d'optimisation VROOM, accessible via l'API publique HeiGIT/OpenRouteService. Notre code prépare les groupes et contrôle la réponse ; VROOM choisit leur ordre.

L'attribut VROOM `priority` ne verrouille pas le rang d'une visite et ne garantit pas de visiter les passages prioritaires en premier. Il intervient pour privilégier les tâches à prendre en charge lorsque toutes ne peuvent pas être réalisées. Il n'est donc pas utilisé pour remplacer notre mode `fixed`.

La règle confirmée est désormais : chaque passage fixe conserve son rang et sépare deux groupes indépendants. Un passage flexible ne peut plus traverser un passage fixe.

```text
A fixe → [B C D flexibles] → E fixe → [F G flexibles] → H fixe

VROOM organise B, C et D avec A comme départ et E comme arrivée.
VROOM organise F et G avec E comme départ et H comme arrivée.
```

Un début ou une fin flexible sans voisin fixe reste ouvert : le service ne rajoute pas de départ au cabinet ni de retour fictif. Si toute la tournée est flexible, un seul groupe est envoyé sans extrémités imposées. Les groupes d'un seul passage sont conservés sans appel VROOM, car ils n'ont pas d'autre ordre possible.

### Fichiers et méthodes concernés

| Élément | Rôle actuel |
| --- | --- |
| `OpenRouteService::optimizeJobs()` | Effectue la requête HTTP à VROOM. |
| `CareRoundOptimizer::optimize()` | Identifie les groupes, demande les propositions et compare les durées. |
| `CareRoundOptimizer::optimizeGroup()` | Construit les tâches et le véhicule d'un groupe, puis contrôle et traduit la réponse. |
| `CareRoundOptimizer::coordinates()` | Produit un couple `[longitude, latitude]` pour un passage déjà validé. |
| `CareRoundOptimizer::prepare()` | Conserve son rôle de validation et de calcul de la matrice et de la durée initiale. |
| `CareRoundOptimizer::calculateOrderDuration()` | Conserve son rôle de calcul d'une durée à partir des indices de la matrice initiale. |

Les signatures de `optimize()` et de son résultat sont conservées. Le service reste indépendant de Doctrine : il ne sauvegarde aucune position. Il est maintenant appelé par le contrôleur pour préparer une proposition ; seule la validation explicite enregistre les positions.

### `OpenRouteService::optimizeJobs()` bloc par bloc

1. **Entrées** : `$jobs` contient les passages flexibles d'un groupe ; `$vehicle` décrit une seule tournée à optimiser, avec ses éventuelles extrémités.
2. **Requête POST** : le client Symfony contacte `https://api.heigit.org/vroom/v0`. Cette URL est celle annoncée pour remplacer l'ancien endpoint `api.openrouteservice.org/optimization`.
3. **Authentification** : l'en-tête `Authorization` reçoit la clé déjà injectée dans le service. Elle reste côté backend.
4. **Corps JSON** : `jobs` reçoit la liste des tâches et `vehicles` reçoit `[$vehicle]`. VROOM attend une liste de véhicules, même lorsque notre demande n'en comporte qu'un.
5. **Retour** : `toArray()` transforme la réponse JSON en tableau PHP. Les exceptions réseau, HTTP ou de décodage remontent à l'appelant. Le contrôle métier du résultat est effectué par `optimizeGroup()`.

### `optimize()` : nouveau déroulement bloc par bloc

1. **Validation des modes** : chaque passage doit être `fixed` ou `flexible`, comme précédemment.
2. **Préparation** : `prepare()` vérifie toutes les coordonnées, demande une matrice pour la tournée entière si nécessaire et calcule la durée initiale. Cela fournit une référence commune pour comparer les propositions.
3. **Ordre initial** : `array_keys($visits)` construit les indices de matrice dans l'ordre actuel. `$bestDuration` reçoit la durée de référence.
4. **Recherche du début d'un groupe** : `$start` avance dans les passages. Lorsqu'il rencontre un passage fixe, il avance simplement d'un rang ; aucun déplacement n'est effectué.
5. **Recherche de la fin** : `$end` avance tant que les passages sont flexibles. Il désigne le premier passage fixe après le groupe, ou la fin de la liste. Le groupe occupe les indices de `$start` inclus à `$end` exclu.
6. **Groupe réorganisable** : si `$end - $start` vaut au moins deux, `optimizeGroup()` demande un nouvel ordre à VROOM. Sinon, le passage reste à sa place sans appel d'optimisation.
7. **Construction du candidat** : une copie de `$order` est créée. Seules les cases du groupe sont remplacées par les indices renvoyés. Les passages fixes et les autres groupes restent à leur place.
8. **Comparaison** : `calculateOrderDuration()` recalcule tout le parcours candidat avec la matrice initiale, y compris les trajets qui relient le groupe à ses voisins fixes. Un trajet indisponible provoque une exception.
9. **Conservation de l'amélioration** : le candidat n'est retenu que si sa durée est strictement inférieure au meilleur total courant. Une proposition plus longue ou à durée égale conserve l'ordre déjà retenu.
10. **Groupe suivant** : `$start = $end` poursuit le parcours. La boucle ne recherche plus elle-même des échanges de passages : cette recherche est confiée à VROOM.
11. **Résultat** : les indices retenus sont reconvertis en objets `Visit` avec `array_map()`. Le retour conserve `visits`, `originalTravelSeconds` et `optimizedTravelSeconds`.

La matrice reste donc utile même avec VROOM : elle fournit notre comparaison avant/après. Le service ne réutilise pas cette matrice comme entrée VROOM dans l'implémentation actuelle ; VROOM calcule ses propres coûts de déplacement. Des différences d'estimation sont possibles, d'où la comparaison finale avec notre référence.

### `optimizeGroup()` : construction de la demande

La méthode privée reçoit tous les passages ainsi que les indices de début et de fin du groupe. Elle renvoie une liste d'indices initiaux, dans l'ordre proposé.

1. **Durée des soins** : pour chaque passage du groupe, la somme des `plannedDurationMinutes` est multipliée par 60. VROOM reçoit cette durée en secondes dans `service`. Un passage sans soin reçoit zéro seconde.
2. **Identité des tâches** : chaque tâche utilise `$index + 1` comme `id`. Cet identifiant est local à la requête et représente le passage, pas le patient. Il distingue donc deux passages chez la même personne, même aux mêmes coordonnées.
3. **Position des tâches** : `location` reçoit les coordonnées `[longitude, latitude]` du passage. Les noms des patients et les descriptions de soins ne sont pas envoyés à VROOM par cette méthode.
4. **Véhicule** : la demande utilise un seul véhicule d'identifiant `1`, avec le profil `driving-car`. Ici, « véhicule » représente la ressource qui réalise le groupe ; ce n'est pas une nouvelle entité enregistrée dans le projet.
5. **Départ éventuel** : si `$start > 0`, le passage précédent est fixe et ses coordonnées deviennent `vehicle.start`.
6. **Arrivée éventuelle** : si `$end` est avant la fin de la liste, le passage à cet indice est fixe et ses coordonnées deviennent `vehicle.end`.
7. **Limites fixes comme repères** : ces passages fixes ne sont pas ajoutés aux tâches du groupe. Ils servent uniquement de points d'entrée et de sortie pour calculer les trajets. Leurs soins ne sont pas ajoutés au temps `service` de ce groupe ; ils restent attachés à leurs passages pour le calcul global des horaires.
8. **Appel externe** : `optimizeJobs($jobs, $vehicle)` envoie la demande et renvoie la réponse brute.

Exemple de structure envoyée, avec des coordonnées fictives :

```php
[
    'jobs' => [
        ['id' => 2, 'location' => [0.01, 44.01], 'service' => 600],
        ['id' => 3, 'location' => [0.02, 44.02], 'service' => 1200],
    ],
    'vehicles' => [[
        'id' => 1,
        'profile' => 'driving-car',
        'start' => [0.00, 44.00],
        'end' => [0.03, 44.03],
    ]],
]
```

### `optimizeGroup()` : contrôle de la réponse

1. **Succès VROOM** : `code` doit valoir exactement `0`. Une réponse HTTP reçue correctement ne signifie pas automatiquement que l'optimisation est exploitable.
2. **Aucune visite écartée** : `unassigned` doit être un tableau vide. Le projet exige de conserver tous les passages.
3. **Une seule tournée** : `routes` doit contenir exactement une route, associée au véhicule `1`.
4. **Lecture des étapes** : la méthode parcourt `routes[0].steps`. Seules les étapes de type `job` constituent les passages à remettre en ordre ; les étapes de départ et d'arrivée ne sont pas ajoutées une seconde fois.
5. **Contrôle de chaque identifiant** : il doit être entier, appartenir au groupe demandé et ne pas avoir déjà été ajouté. Sinon, une `RuntimeException` signale un passage inconnu ou dupliqué.
6. **Retour aux indices de matrice** : `$id - 1` transforme l'identifiant local VROOM en indice initial.
7. **Contrôle du nombre final** : le nombre de tâches récupérées doit être égal au nombre de passages du groupe. Cette vérification détecte aussi une réponse sans toutes les étapes attendues.
8. **Retour** : la liste validée est fournie à `optimize()`. Toute erreur interrompt la proposition sans modifier les entités ni sauvegarder un résultat partiel.

### `coordinates()` et conventions de coordonnées

Cette méthode privée renvoie `[$longitude, $latitude]`. Elle est appelée après `prepare()`, qui a déjà vérifié la présence des adresses et des deux coordonnées. Son commentaire PHPDoc `array{0: float, 1: float}` décrit un tableau à deux cases numériques.

Ce format est celui utilisé pour les demandes VROOM et OpenRouteService. Les marqueurs Leaflet utilisent pour leur part `[latitude, longitude]` ; la couche Leaflet GeoJSON effectue sa propre interprétation du format GeoJSON.

### `prepare()` : validation et durée de référence, bloc par bloc

1. Reçoit les passages **déjà triés par position**. `array_values()` réindexe sans effectuer de tri, pour faire correspondre chaque visite à une ligne de matrice.
2. Vérifie l'adresse et la présence de ses deux coordonnées. Une valeur manquante provoque une `InvalidArgumentException` qui identifie le rang concerné.
3. Construit les couples `[longitude, latitude]`, sans fusionner les visites ayant les mêmes coordonnées.
4. Pour zéro ou un passage, renvoie zéro seconde sans appel de matrice. Une visite seule doit malgré cela posséder ses coordonnées : leur vérification a lieu avant ce retour.
5. Appelle `getTravelDurations()` une seule fois pour une tournée d'au moins deux visites.
6. Initialise le total à `0.0` et additionne les cases successives `[0][1]`, `[1][2]`, etc., sans retour automatique au premier point.
7. Refuse une case absente, non numérique, non finie ou négative avec une `RuntimeException`. Une référence impossible à calculer interrompt toute l'optimisation.
8. Renvoie `visits`, `durations` et `totalTravelSeconds` à `optimize()`.

### `calculateOrderDuration()` : évaluer la proposition, bloc par bloc

Cette méthode privée ne contacte pas l'API. Son retour `?float` signifie « nombre décimal ou null ».

1. Reçoit une liste d'indices initiaux et la matrice initiale. Ces indices ne sont ni les identifiants de patients ni les nouveaux rangs.
2. Initialise `$total = 0.0`.
3. Parcourt les couples successifs jusqu'à l'avant-dernier point.
4. Lit `$durations[$order[$index]][$order[$index + 1]] ?? null`. Le premier indice désigne le départ, le second l'arrivée ; `?? null` traite une case absente.
5. `is_int()` et `is_float()` exigent un nombre PHP, sans accepter automatiquement une chaîne comme `"120"`. `is_finite()` exclut l'infini ou une valeur spéciale inutilisable ; `< 0` exclut les durées négatives.
6. Renvoie immédiatement `null` si une case est invalide, sinon additionne avec `$total += $duration`.
7. Renvoie la somme. Zéro ou un point donne zéro seconde, puisqu'aucun trajet n'est à additionner.

Exemple : l'ordre initial A, B, C, D correspond aux indices `[0, 1, 2, 3]`. Une proposition A, C, B, D donne `[0, 2, 1, 3]` et le calcul suivant :

```php
$durations[0][2] + $durations[2][1] + $durations[1][3];
```

Il ne faut pas réutiliser simplement `[0][1] + [1][2] + [2][3]`, qui décrirait encore le parcours initial. Dans le code VROOM actuel, un résultat `null` provoque ensuite une exception dans `optimize()` ; la proposition n'est pas appliquée.

### Garanties et limites actuelles

- Les rangs fixes sont conservés et les groupes flexibles ne se mélangent pas.
- Chaque passage demandé doit figurer exactement une fois dans la réponse validée.
- Le service conserve l'ordre courant lorsqu'une proposition n'améliore pas le total mesuré par notre matrice.
- Une requête de matrice est effectuée pour une tournée d'au moins deux passages, puis une requête VROOM par groupe d'au moins deux passages flexibles. Les limites et quotas de l'API pourront limiter la taille ou le nombre de demandes ; ils ne sont pas encore gérés spécifiquement.
- Le service reste sans écriture ; le contrôleur gère la proposition et sa sauvegarde. Le frontend affiche les horaires et le tracé proposé.
- Une optimisation par groupes n'est pas une optimisation libre de toute la tournée. Les choix sont volontairement limités par les passages fixes et les frontières entre groupes.
- Les propositions de VROOM ne sont pas présentées comme des optima mathématiques garantis.
- L'appel réel à l'endpoint VROOM reste à vérifier avec une tournée de démonstration ; les tests réalisés utilisent des réponses simulées.

### Vérifications réalisées après le remplacement

La syntaxe PHP de `OpenRouteService.php` et `CareRoundOptimizer.php` passe. Un script temporaire avec le client HTTP simulé a vérifié :

- le nouvel endpoint POST et les identifiants des tâches envoyées ;
- deux groupes séparés par un passage fixe, chacun optimisé indépendamment ;
- les extrémités ouvertes : début flexible, fin flexible et tournée entièrement flexible ;
- les groupes à un passage, les tournées entièrement fixes, vides ou à un seul passage ;
- la présence ou l'absence des champs `start` et `end` selon le groupe ;
- la conservation des rangs fixes, des passages aux mêmes coordonnées et des propriétés des entités ;
- l'absence de dégradation de durée ;
- le rejet des réponses avec tâche manquante, dupliquée, inconnue ou non affectée.

Ces vérifications de l'optimiseur étaient des scripts temporaires sans appel réel. Des tests PHPUnit permanents du contrôleur ont ensuite été ajoutés ; ils sont décrits dans la section des vérifications.

### Alerte de l'éditeur sur `optimizeJobs()`

L'éditeur a temporairement affiché « Undefined method 'optimizeJobs' ». La méthode était présente et publique ; une vérification par réflexion PHP a confirmé que l'autoload chargeait le bon fichier et reconnaissait la méthode. Le problème a ensuite disparu côté éditeur. Aucun changement de code n'était nécessaire pour cette alerte. Si elle réapparaît uniquement dans l'éditeur, enregistrer les fichiers et recharger sa fenêtre permet de relancer son analyse ; une erreur réelle du backend demanderait un diagnostic distinct.

### Sources consultées

| Source | Utilité |
| --- | --- |
| [OpenRouteService : service d'optimisation](https://giscience.github.io/openrouteservice/api-reference/endpoints/optimization/) | Confirme que l'API publique donne accès à une instance VROOM, distincte du moteur de routage. |
| [VROOM : documentation de l'API](https://github.com/VROOM-Project/vroom/blob/master/docs/API.md) | Définit `jobs`, `service`, `priority`, `vehicles`, les extrémités et les champs de réponse `code`, `unassigned`, `routes` et `steps`. |
| [VROOM : fonctionnement des étapes prédéfinies](https://github.com/VROOM-Project/vroom/blob/master/docs/API.md#vehicle-steps) | Explique pourquoi `steps` n'est pas utilisé comme un simple verrou de rang pour quelques passages pendant l'optimisation. |
| [VROOM : présentation du moteur](https://github.com/VROOM-Project/vroom) | Décrit les possibilités d'optimisation, notamment les parcours ouverts et les points de départ et d'arrivée. |
| [HeiGIT : migration des endpoints](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912/) | Fournit la correspondance entre l'ancien endpoint `/optimization` et `https://api.heigit.org/vroom/v0`. |

Le découpage en groupes et les contrôles métier sont spécifiques au projet. La recherche d'ordre à l'intérieur d'un groupe est confiée à VROOM.

## Comparaison avant/après, annulation et validation

### Utilité et parcours complet

L'infirmière peut examiner une proposition sans modifier la tournée, puis choisir de l'appliquer. `CareRoundOptimizer` calcule l'ordre ; le contrôleur prépare les cartes et gère la sauvegarde ; React présente le comparatif et les actions.

| Action | Requête interne | Écriture |
| --- | --- | --- |
| Ouvrir la carte | GET `/api/admin/care-rounds/{id}/route` | Aucune. |
| Optimiser | POST `/api/admin/care-rounds/{id}/optimization` | Proposition temporaire en session ; positions inchangées en base. |
| Annuler | Aucun appel : ferme l'aperçu React | Aucune modification des positions. |
| Appliquer | PATCH sur `/optimization` avec `{ token }` | Réécrit les positions après contrôle. |

### `proposeOptimization()` bloc par bloc

Fichier : `app/backend/src/Controller/CareRoundController.php`.

1. Recherche la tournée puis ses passages ordonnés. Renvoie `404` si elle n'existe pas, `422` si elle a moins de deux passages.
2. `roundSnapshot()` calcule une empreinte de l'état courant **avant** les appels externes.
3. Appelle `optimizer->optimize()` pour obtenir les visites proposées et les durées, sans modifier les entités.
4. `mapData()` demande le parcours « Avant ». Si le total proposé est strictement inférieur, demande aussi le tracé « Après » ; sinon réutilise les données initiales.
5. Une demande invalide ou un résultat inexploitable donne `422`. Une exception du client HTTP donne `502` avec un message destiné à l'utilisateur.
6. Génère un jeton aléatoire avec `bin2hex(random_bytes(24))`.
7. Stocke en session sous `round_optimization_{id}` le jeton, l'empreinte, les identifiants dans l'ordre proposé et le booléen `improved`.
8. Renvoie `token`, `before`, `after`, `originalTravelSeconds`, `optimizedTravelSeconds` et `improved`.

La session est un stockage côté serveur conservé entre les requêtes du même navigateur ; elle est activée dans la configuration Symfony. Le navigateur reçoit un jeton désignant une proposition, mais ne choisit pas lui-même les identifiants à sauvegarder.

Une nouvelle proposition pour la même tournée et la même session remplace la précédente. Un autre onglet peut donc rendre un ancien jeton obsolète. Ce jeton ne remplace pas l'authentification administrateur.

### `mapData()` : préparer une carte et sa numérotation

1. Parcourt les visites dans l'ordre reçu.
2. Appelle `visitData()` puis affecte `position = index + 1` dans le **tableau sérialisé**, sans changer l'entité.
3. Ajoute les coordonnées aux données du passage et prépare les points pour Directions.
4. Renvoie le tracé, les visites, `name` et `firstVisitTime`.

Les numéros de pins et des listes correspondent donc à chaque ordre comparé, même si les positions en base n'ont pas encore changé.

### `roundSnapshot()` : repérer une proposition devenue ancienne

1. Sérialise les passages dans leur ordre courant avec positions, modes, patients, adresses, coordonnées et soins.
2. Ajoute le nom et l'heure initiale de la tournée.
3. Encode l'ensemble en JSON avec `JSON_THROW_ON_ERROR`.
4. Calcule une empreinte SHA-256 avec `hash()`.

Une empreinte sert à comparer deux états. Ce n'est ni un chiffrement ni une validation de mot de passe. Elle permet de constater que les données utilisées pour préparer l'aperçu ont changé avant l'application.

### États et fonctions React dans `CareRoundMapPage()`

| État | Rôle |
| --- | --- |
| `current` | Parcours courant ou dernier parcours appliqué. |
| `proposal` | Proposition à comparer, ou `null` sans aperçu. |
| `pending` | Empêche de relancer les actions pendant la requête. |
| `message` | Résultat informatif, par exemple absence de gain. |
| `error` | Message d'échec. |

`optimize()` :

1. Refuse un second lancement si une action est déjà en cours.
2. Active `pending` et efface les anciens messages.
3. Effectue le POST, décode le JSON et vérifie `response.ok`.
4. Actualise `current` avec `before`.
5. Si un gain est trouvé, remplit `proposal` ; sinon affiche un message et conserve l'ordre courant.
6. Le `catch` présente l'échec ; le `finally` réactive les actions.

L'aperçu affiche deux `RoutePanel` avec carte, pins, liste et temps de trajet. Le gain est la différence des deux durées **de matrice**, sans les soins. `formatDuration()` arrondit les secondes pour présenter minutes et secondes.

Les cartes et les horaires utilisent les réponses Directions, alors que le gain est mesuré avec Matrix : de petites différences d'estimation entre les deux services restent possibles.

« Annuler » remet `proposal` à `null` et ferme l'aperçu sans écrire en base. La proposition n'est pas explicitement supprimée de la session ; un nouveau calcul la remplacera, ou elle disparaîtra avec la session.

`apply()` :

1. Vérifie la présence d'une proposition et l'absence d'action en cours.
2. Envoie son jeton par PATCH avec `patientJson()`, qui définit la méthode, l'en-tête JSON et le corps encodé.
3. En cas d'échec, affiche le message. Un statut `409` ferme la proposition devenue invalide pour permettre de recommencer.
4. En cas de succès, remplace `current` par `proposal.after`, ferme l'aperçu et affiche la confirmation. Le tracé déjà obtenu est réutilisé sans nouvel appel Directions.
5. Réactive les actions dans `finally`.

Après un conflit `409`, le parcours encore affiché peut être ancien jusqu'à une actualisation ; le contrôle empêche l'application de la proposition, mais ne recharge pas automatiquement toutes les données.

### `applyOptimization()` bloc par bloc

1. `readJson()` lit le corps et gère son format et sa validité.
2. Récupère la proposition de la session, vérifie le jeton avec `hash_equals()` et exige un résultat amélioré. Une proposition absente, sans gain ou dont le jeton ne correspond pas donne `409` avant la transaction.
3. `wrapInTransaction()` encadre les écritures pour qu'elles soient enregistrées ensemble ou annulées en cas d'échec.
4. Charge la tournée avec `LockMode::PESSIMISTIC_WRITE`. Ce verrou coordonne les opérations qui verrouillent cette même ligne.
5. Recharge les visites et recalcule l'empreinte. Une différence donne `409` et demande de relancer l'optimisation.
6. Prépare une correspondance identifiant → entité.
7. Affecte à tous les passages des positions temporaires au-delà du plus grand rang actuel.
8. Effectue un premier `flush()` pour libérer les rangs définitifs, sans violer l'index unique `(care_round_id, position)`.
9. Affecte les nouvelles positions 1, 2, 3… selon les identifiants conservés dans la session serveur.
10. Le wrapper Doctrine effectue le flush final et le commit après le retour de la fonction passée en argument.
11. Après succès, supprime la proposition de la session et renvoie la confirmation.

Pourquoi les positions temporaires ? Pour permuter les rangs 2 et 3, affecter directement 3 à la visite en rang 2 peut heurter l'index unique. On libère d'abord tous les rangs dans la transaction, puis on écrit le nouvel ordre.

Cette protection détecte une proposition devenue ancienne. Ce n'est pas une garantie absolue contre toutes les écritures concurrentes : les actions modifiant les soins et les modes n'utilisent pas toutes nécessairement le même verrou de tournée. Une vérification multi-utilisateur reste à réaliser.

### Nombre d'appels et limites

Un calcul de proposition utilise une matrice, un appel VROOM par groupe d'au moins deux flexibles, puis un ou deux appels Directions. Les tuiles OpenStreetMap sont chargées séparément par le navigateur. Aucun géocodage n'est relancé par l'optimisation.

L'application d'un ordre déjà calculé ne relance ni VROOM ni Directions. Il n'y a pas de cache partagé de matrice ni de gestion dédiée des quotas et des limites de taille des requêtes dans cette fonctionnalité.

## Horaires, durées et composant VisitSchedule

### Utilité et fichiers regroupés

| Fichier | Responsabilité |
| --- | --- |
| `calculateVisitSchedule.ts` | Calcule les heures et prépare les données de présentation. |
| `app/frontend/src/components/VisitSchedule/VisitSchedule.tsx` | Affiche les lignes reçues par props, sans fetch. |
| `app/frontend/src/components/VisitSchedule/VisitSchedule.module.scss` | Aspect inspiré des lignes administrateur de « Contenus du site ». |
| `RoutePanel()` dans `CareRoundMap.tsx` | Appelle le calcul et transmet ses résultats au composant. |

`VisitSchedule` reste une liste informative : les lignes ne sont pas des liens même si leur fond, rayon de 14 pixels et espacements s'inspirent de `CareItem` administrateur. Elles utilisent `$admin-secondary`, le thème existant et Flexbox pour se replier sur les petits écrans.

Chaque ligne présente numéro, nom, adresse, total des soins, durée du trajet depuis le précédent, arrivée estimée et mention fixe. Le premier arrêt affiche « Premier passage » pour le trajet. L'heure est affichée dans les listes du parcours actuel et des deux ordres comparés.

### Formule utilisée

```text
Arrivée au premier passage = firstVisitTime
Départ d'un passage = arrivée + somme de ses soins
Arrivée au suivant = départ précédent + durée de trajet vers ce suivant
```

Exemple : arrivée à 08:00, soins de 20 et 30 minutes, puis trajet de 12 minutes → deuxième arrivée à 09:02. Un rang fixe ne signifie pas une heure fixe : son heure peut changer si les passages précédents sont réorganisés.

### `calculateVisitSchedule()` bloc par bloc

1. Vérifie `firstVisitTime` avec une expression régulière acceptant `00:00` à `23:59`.
2. `split(":").map(Number)` transforme l'heure en deux nombres, récupérés dans `hours` et `minutes` par déstructuration.
3. Calcule `startSeconds = hours * 3600 + minutes * 60` : des secondes depuis minuit, sans date fictive, objet `Date` ou décalage de fuseau.
4. Initialise `elapsedSeconds = 0` et `available` selon la validité de l'heure initiale.
5. Lit `route.features[0]?.properties?.segments` avec des accès optionnels.
6. Parcourt les visites avec `map()`. Le premier passage a un trajet initial de zéro ; chaque suivant lit le segment à l'indice précédent.
7. Valide la durée de segment : nombre fini, positif ou nul. Sinon, utilise `null`.
8. Après le premier passage, additionne les soins du **précédent** avec `reduce()`, convertit les minutes en secondes et ajoute son trajet. Les soins du passage courant influencent l'arrivée au suivant, pas sa propre arrivée.
9. Si un segment manque, `available` devient faux. L'arrivée de ce passage et des suivants est indisponible, car le cumul n'est plus connu. Le code n'invente pas de trajet nul.
10. Calcule `arrivalSeconds = startSeconds + elapsedSeconds` puis l'heure de la journée avec `% 86400`, reste de la division par les secondes d'une journée.
11. `Math.floor()` récupère heures et minutes ; `padStart(2, "0")` produit un format comme `08:02`. Les fractions de seconde restent dans le cumul ; seules les heures et minutes sont affichées.
12. Calcule `dayOffset` par division entière par 86400, pour présenter par exemple `00:32 (+1 j)`.
13. Renvoie les objets `VisitScheduleItem` : identité, adresse, arrivée, décalage de jour, mode fixe, durée des soins et du trajet.

Si aucun soin n'est défini, `careDurationMinutes` vaut `null` pour l'affichage, mais la somme d'une liste de soins vide vaut zéro dans le calcul des heures. `RoutePanel()` affiche un avertissement pour rendre cette hypothèse explicite. Les heures dépendent donc de la complétude des soins prévus.

### `VisitSchedule()` bloc par bloc

1. Reçoit `items: VisitScheduleItem[]`, sans accès API.
2. Rend une liste ordonnée nommée pour les technologies d'assistance.
3. Utilise l'identifiant du passage comme `key`, même lorsque le patient est répété.
4. Affiche rang, nom, mention fixe et adresse.
5. Utilise `dl`, `dt` et `dd` pour associer les libellés de durée à leurs valeurs.
6. Affiche le total des soins en minutes ou « Non renseignée ».
7. Affiche « Premier passage », ou le trajet depuis le précédent arrondi à la minute, ou « Indisponible ». Cet arrondi d'affichage n'est pas réinjecté dans le calcul des heures.
8. Utilise `<time dateTime="HH:mm">` et ajoute le décalage de jour en texte ; si l'heure manque, affiche « Indisponible ». Il n'existe plus de champ `arrivalDateTime` ni de date fictive.

Les données de la proposition sont recalculées dans leur ordre proposé. Après application, elles deviennent le parcours courant et alimentent déjà le même composant.

## Migration et utilisation sur un autre ordinateur

### `Version20261208160000` bloc par bloc

Fichier : `app/backend/migrations/Version20261208160000.php`.

1. `up()` inspecte `care_round` dans le schéma fourni par Doctrine.
2. Si `name` existe et `date` a disparu, retourne sans SQL pour conserver les noms saisis manuellement.
3. Sinon, `abortIf()` refuse un schéma inattendu plutôt que de choisir arbitrairement.
4. Sur une ancienne base, renomme et convertit `date` en `name TEXT NOT NULL`.
5. Préfixe les anciennes dates converties en texte par « Tournée du » pour créer des noms provisoires.
6. `down()` refuse une annulation automatique : un nom libre ne permet pas de retrouver une date initiale.

Les anciennes migrations ne sont pas réécrites : elles décrivent l'historique du schéma. Les noms locaux « Tournée du matin » et « Tournée du soir » ont été lus avec Doctrine et conservés.

Pendant notre travail, la nouvelle migration a seulement été exécutée **en simulation** sur la base déjà modifiée. Aucune instruction SQL de changement n'était nécessaire. Son application réelle reste à faire pour enregistrer son passage dans l'historique si l'utilisateur ne l'a pas lancée depuis.

### Installation après pull

Après avoir committé et poussé les fichiers concernés, dans `app/frontend` sur l'autre ordinateur :

```powershell
npm.cmd ci
```

Cela installe les dépendances du `package-lock.json`, dont Leaflet. Il n'est pas nécessaire de relancer séparément son installation.

Dans `app/backend` :

```powershell
composer install
php bin/console doctrine:migrations:status
php bin/console doctrine:migrations:migrate
php bin/console doctrine:schema:validate
```

Configurer aussi la connexion à la base et `ORS_API_KEY` dans l'environnement local, par exemple `.env.local`, sans versionner la clé. Git ne copie ni les noms personnalisés ni les coordonnées de la base locale. `features.md` étant ignoré, le copier séparément si nécessaire.

## Notions de syntaxe rencontrées

| Notion | Sens dans ce projet |
| --- | --- |
| Injection de dépendances | Symfony fournit un repository, un service ou le client HTTP déclaré comme paramètre typé. |
| `?array`, `?float`, `?string` en PHP | Type indiqué ou `null`. |
| `??` | Valeur de remplacement si la valeur est absente ou nulle. |
| `===` | Comparaison de valeur et de type, utile pour distinguer zéro et absence. |
| `continue` | Passe à l'itération suivante d'une boucle. |
| `try/catch/finally` | Exécute une opération, traite certaines erreurs et effectue une fin de traitement, comme désactiver `pending`. |
| `array_map()` / `map()` | Transforme chaque élément pour produire une nouvelle liste. |
| `reduce()` | Accumule un résultat, ici la somme des durées. |
| Fonction fléchée `fn` en PHP | Petite transformation, par exemple indice vers passage ; `static` indique l'absence d'utilisation de `$this`. |
| `useState` | Donnée influençant le rendu ; son setter demande un nouveau rendu. |
| `useRef` | Référence stable au conteneur HTML, sans nouveau rendu à chaque modification. |
| `useEffect` et nettoyage | Synchronise un système extérieur avec le composant puis libère ses ressources. |
| `void load()` | Lance une fonction asynchrone sans attendre sa promesse dans l'effet ; les erreurs attendues sont gérées à l'intérieur. |
| `instanceof Error` | Vérifie qu'on peut lire `.message` sur une erreur TypeScript. |
| TypeScript `&` | Combine des types, par exemple visite et adresse enrichie. |
| `number | null` | Durée connue ou indisponible, sans masquer l'absence par zéro. |
| Transaction / `flush()` | Enregistrement coordonné ; synchronisation des changements suivis par Doctrine. |

## Vérifications réalisées et limites

### Vérifications réellement effectuées

- Compilation TypeScript/Vite avec `npm.cmd run build` et ESLint sur les fichiers frontend concernés.
- Syntaxe PHP et reconnaissance des routes GET, POST et PATCH par Symfony.
- `doctrine:schema:validate` : mapping correct et schéma synchronisé après le passage au nom.
- Simulation de la migration et lecture Doctrine des noms des deux tournées, sans modifier leurs données.
- Tests permanents dans `app/backend/tests/Controller/CareRoundOptimizationTest.php` : **3 tests et 14 assertions** lors de la dernière exécution.

Les tests permanents contrôlent l'aperçu sans changement de positions, la numérotation proposée, le stockage du jeton, les rangs temporaires avant permutation, l'ordre final en mémoire, la suppression de la proposition après succès et le refus d'une ancienne empreinte ou d'un jeton inconnu. Ils utilisent des doubles : ils ne valident pas les verrous et contraintes sur une vraie base MySQL.

Les vérifications temporaires de VROOM sont décrites dans sa section. Les calculs frontend ont aussi été exécutés avec des données simulées : sommes de soins, temps de trajet, changement d'ordre, durée absente, heure invalide et passage à minuit. Ils ont été revérifiés sans champ date.

L'utilisateur a obtenu un statut `200` et une `FeatureCollection` en testant la tournée 3, puis a indiqué que les pins semblaient fonctionner. Cela confirme ces étapes observées, pas l'intégralité des scénarios d'optimisation.

### Points restant à vérifier

- Parcours complet avec VROOM réel, aperçu puis application et rechargement.
- Présence effective des segments après `instructions: true` et affichage réel des heures.
- Responsive réel, clavier, lecteur d'écran et préférences de réduction des animations.
- Nombreuses visites superposées et lisibilité des numéros regroupés.
- Écritures concurrentes de plusieurs utilisateurs et perte réseau pendant la validation.
- Quotas, erreurs externes et délais. Une réponse HTML de proxy n'a pas de traitement spécialisé ; le code exploite des erreurs JSON.
- Les tuiles n'ont pas de message d'erreur dédié. Le cadrage initial est sans animation, mais notre code n'ajoute pas encore de gestion spécifique de `prefers-reduced-motion` pour toutes les interactions.
- La compilation Vite signale un paquet JavaScript d'un peu plus de 500 kB minifié. Elle passe ; un chargement différé de la carte pourrait être étudié ultérieurement.

Le fichier `tests/bootstrap.php` attendu par la configuration PHPUnit est absent dans l'état de travail observé. Les tests ciblés ont été lancés sans modifier ce fichier supprimé :

```powershell
php vendor/bin/phpunit --no-configuration --bootstrap vendor/autoload.php tests/Controller/CareRoundOptimizationTest.php
```

## Documentation et provenance des choix

Le code est adapté au projet. Les documents officiels donnent les contrats et mécanismes des bibliothèques, pas l'ensemble de notre fonctionnalité. Les versions des pages non figées peuvent évoluer.

| Source | Utilité pour le code |
| --- | --- |
| [Installation Leaflet](https://leafletjs.com/download) | Imports et feuille de styles. |
| [Référence Leaflet](https://leafletjs.com/reference) | Carte, couches, GeoJSON, limites, marqueurs, DivIcon, popups et suppression de l'instance. Référence consultée pour la version 2.0.0-beta.6 installée. |
| [Migration Leaflet 2](https://github.com/Leaflet/Leaflet/blob/main/MIGRATION.md) | Classes et imports nommés adaptés à cette version. |
| [React : useEffect](https://react.dev/reference/react/useEffect) | Bibliothèque extérieure, dépendances et nettoyage. |
| [React : useRef](https://react.dev/reference/react/useRef) | Accès au conteneur DOM. |
| [MDN : AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) | Annulation de fetch. |
| [Symfony 7.4 : sessions](https://symfony.com/doc/7.4/session.html) | Conservation d'une proposition entre deux requêtes. |
| [Doctrine : gestion des migrations](https://www.doctrine-project.org/projects/doctrine-migrations/en/3.9/reference/managing-migrations.html) | Simulation, application et historique. |

Les sources Matrix et Directions sont placées avec les formats concernés ; les références VROOM sont dans sa section. Les types et exports du paquet Leaflet installé ont aussi été inspectés localement. Les états, fonctions et contrôles spécifiques décrits ici ont été relus directement dans les fichiers du projet.

## Historique des décisions remplacées

- Une première recherche essayait des échanges de deux flexibles, conservait le meilleur puis répétait. Elle pouvait déplacer un flexible au-delà d'un fixe. Elle a été remplacée par VROOM et ne constitue plus le comportement actuel.
- `priority` a été écarté pour conserver les rangs : « prioritaire » ne signifie pas « visiter en premier ».
- Les flexibles sont désormais optimisés séparément entre les fixes, règle explicitement confirmée.
- Le GET `/route` renvoyait directement le GeoJSON ; il renvoie maintenant une enveloppe avec tracé, passages, nom et heure.
- Le fetch et le dessin étaient dans un même effet ; la page charge maintenant les données et `RouteMap` les dessine.
- Directions utilisait `instructions: false` ; la version actuelle utilise `true` pour les segments nécessaires aux heures.
- Les tournées avaient une date ; elles ont désormais un nom. Le calcul initial par `Date` a été remplacé par des secondes depuis minuit.
- L'alerte éditeur « Undefined method optimizeJobs » a disparu après actualisation de l'analyse : PHP reconnaissait déjà la méthode publique.

## Annexe — contexte historique du site public

Les notes suivantes sont conservées pour leur contexte. Elles ne constituent pas une vérification actuelle du site public ou du mini-CMS. Leurs affirmations « reste à réaliser » sont historiques ; elles ne remplacent pas les sections de fonctionnement actuel.
#### Notes originales du projet

### Objectif

Le projet comprend un **site vitrine** pour informer les patients et un **espace d'administration** pour permettre au cabinet de gérer certains contenus. Une aide à l'organisation des tournées est également envisagée : c'est l'un des besoins qui pourrait apporter une valeur ajoutée par rapport au logiciel Albus déjà utilisé.

Ce document liste les fonctionnalités prévues, pas les fonctionnalités déjà réalisées. Leur périmètre reste à confirmer avec les infirmières.

### Site public

| Fonctionnalité | Ce qui est prévu |
| --- | --- |
| Accueil | Présenter le cabinet, ses coordonnées et les informations pratiques |
| Soins | Afficher les six catégories de soins et leurs fiches détaillées |
| Équipe | Présenter les infirmières du cabinet |
| FAQ | Répondre aux questions courantes dans un accordéon |
| Navigation | Site responsive, pensé d'abord pour le mobile |

Les six catégories de soins prévues sont : soins courants, prises de sang, pansements complexes, maladies chroniques, soins post-opératoires et soins palliatifs. Des maquettes Figma existent déjà pour plusieurs pages et fiches.

Le site a un rôle **informatif**, sans objectif publicitaire. Les textes définitifs doivent être validés par le cabinet.

### Espace d'administration

| Module | Fonctionnalités envisagées |
| --- | --- |
| Connexion | Réserver l'accès aux personnes autorisées |
| Mini-CMS | Ajouter, consulter, modifier et supprimer des FAQ, soins et profils d'équipe ; gérer certaines informations du cabinet |
| Patients | Conserver uniquement les informations nécessaires à l'organisation des tournées |
| Tournées | Créer une tournée pour une date, y ajouter des passages et définir leur ordre |
| Organisation des passages | Distinguer positions fixes et flexibles ; proposer un nouvel ordre avec aperçu avant application |

Les tournées ne sont pas affectées à une infirmière dans le modèle de conception le plus récent. Une tournée peut être créée vide. Un patient peut être associé à plusieurs adresses, et une adresse peut être partagée entre plusieurs patients.

L'optimisation géographique reste une **piste de développement**, pas une fonctionnalité déjà implémentée. Le choix d'un service cartographique, son coût et le traitement des adresses restent à étudier.

### État d'avancement au 20 novembre 2026

L'intégration de la page d'accueil publique est terminée avec des données temporaires. La connexion des contenus à l'API Symfony reste à réaliser.

#### Éléments réalisés

- Header mobile et desktop, avec menu offcanvas pour la navigation mobile.
- Trois rendus du Footer : complet mobile, complet desktop et compact mobile.
- Page d'accueil : Hero, aperçu des soins, aperçu de l'équipe et bannière de redirection vers la FAQ.
- Composants réutilisables, notamment `Button`, `Logo`, `Nav`, `Card` et `HomePreview`.
- Données locales sous forme de tableaux d'objets dans `app/frontend/src/data/temporaryDataTest/tempData.ts`, en attendant les données de Symfony.
- Structure React/Symfony et premier test de communication API réalisés précédemment.

#### Prochaines pages publiques

1. Page générale des soins, puis ses sous-pages détaillées.
2. Page Équipe, qui comprend une seule page de présentation.
3. Page FAQ.
4. Page Contact.

Les composants de présentation continuent à recevoir les données par props. Les données temporaires seront progressivement remplacées par les réponses de l'API, sans coupler ces composants aux appels réseau.

### Suite après l'intégration du site public

L'ordre entre l'intégration de l'administration et le backend reste à décider. L'administration devra permettre le CRUD sur les contenus prévus au cahier des charges, notamment les soins, les profils d'équipe et la FAQ. Les informations pratiques sont prédéfinies et modifiables, sans ajout ni suppression.

La progression conseillée est de réaliser une première fonctionnalité complète, par exemple la FAQ :

1. Valider ses champs et son modèle de données, puis créer la persistance et la lecture publique dans Symfony.
2. Remplacer ses données temporaires sur le site public par les données de l'API.
3. Mettre en place l'authentification et les autorisations avant d'exposer les opérations d'administration.
4. Construire et connecter son interface d'administration pour créer, consulter, modifier et supprimer les entrées.
5. Reprendre cette démarche pour les autres contenus administrables.

Cette progression est une recommandation, pas une décision arrêtée. Elle permet de valider un parcours complet avant de développer tous les écrans d'administration.

L'authentification, le mini-CMS, la patientèle, les tournées et l'optimisation restent à réaliser. Le périmètre des fonctionnalités métier doit être confirmé avant leur développement.

### Points à confirmer

- Les contenus exacts que le cabinet souhaite modifier lui-même.
- Les droits des différents comptes utilisateurs.
- Les champs nécessaires pour les patients et les adresses.
- Les règles de création, modification et archivage des tournées.
- La faisabilité de l'organisation géographique des passages.

Pour le développement et les démonstrations, seules des données fictives seront utilisées. Une revue des obligations RGPD et de sécurité sera nécessaire avant tout usage réel.


### Future Update

- Transformer la tournée en "todolist" réinitialisable.
- Upgrade UI de certain champ et disposition dans activité
- Autocomplétion corrigeant les adresses rentré
- 
