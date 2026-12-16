# Cabinet infirmier

Projet réalisé dans le cadre de mon stage de formation **Développeur Web et Web Mobile (DWWM)**.

## Présentation

Je développe un site web pour un cabinet infirmier libéral, avec une partie publique et un espace d'administration.

Le cabinet utilise déjà **Albus** pour ses activités quotidiennes. Mon objectif n'est pas de remplacer ce logiciel, mais de proposer un site d'information et quelques outils complémentaires, notamment autour de l'organisation des tournées.

Les besoins décrits dans ce dépôt sont issus de premiers échanges avec le cabinet et restent à confirmer pour certaines fonctionnalités.

## Fonctionnalités

**Site public** : site vitrine informatif sur l'activité du cabinet, ses membres et les moyens de le contacter.

**Backoffice** : les administrateurs doivent se connecter pour accéder aux fonctionnalités suivantes :

1. **CMS - Contenus** : gestion du contenu du site public, notamment les informations du cabinet, les soins présentés, les membres de l'équipe et la FAQ.
2. **Activité du cabinet** : gestion du catalogue de soins, des patients et de leurs adresses, ainsi que des tournées. Les trajets peuvent être visualisés sur une carte et leur ordre peut être optimisé pour réduire le temps de déplacement.

## Technologies

- **Frontend** - React, TypeScript, React Router et Vite
- **Backend** - Symfony, API Platform et contrôleurs JSON Symfony
- **Base de données** - MySQL, Doctrine ORM et migrations Doctrine
- **Styles** - SCSS et CSS Modules, avec une approche mobile-first
- **Notifications** - React Toastify
- **Géocodage et itinéraires** - OpenRouteService (ORS), avec Pelias pour le géocodage
- **Optimisation des tournées** - VROOM
- **Cartographie** - Leaflet
- **Maquettes** - Figma

### API et accès aux données

Les contenus administrables sont exposés par **API Platform**. Les entités déclarent leurs opérations avec l'attribut `ApiResource`. Par exemple, la FAQ expose ses opérations de lecture et de modification sous `/api/faqs`. React lit les collections JSON-LD d'API Platform via le champ `member`. [Ressource FAQ](app/backend/src/Entity/Faq.php) - [Lecture des contenus côté React](app/frontend/src/functions/getPublicData.ts)

Les patients, les tournées et le catalogue métier passent par des **contrôleurs Symfony** sous `/api/admin`. Ils renvoient du JSON et vérifient le rôle `ROLE_ADMIN`. Ils appliquent aussi les règles métier, comme vérifier qu'une adresse appartient au patient avant d'ajouter un passage, puis calculer sa position dans la tournée. [Contrôleur des tournées](app/backend/src/Controller/CareRoundController.php)

### Styles et notifications

Le SCSS est écrit dans le projet sans framework CSS. Les fichiers `*.module.scss` limitent les styles à leurs composants, `global.scss` contient les règles communes et `styles/abstracts` regroupe les variables et mixins, notamment les breakpoints. Dans l'administration, les listes s'affichent en cartes par défaut et passent en tableau au breakpoint desktop. [Styles globaux](app/frontend/src/styles/global.scss) - [Styles des listes d'administration](app/frontend/src/components/AdminList/AdminList.module.scss)

**React Toastify** affiche les notifications avec un `ToastContainer` monté à la racine de l'application. Les formulaires appellent notamment `toast.success()` après une opération réussie et `toast.error()` en cas d'erreur. [Point d'entrée React](app/frontend/src/main.tsx) - [Exemple de création d'un patient](app/frontend/src/pages/admin/Activity/Patient/PatientNew.tsx)

### Itinéraires, optimisation et carte

Les appels aux services externes sont effectués côté Symfony par le service [OpenRouteService](app/backend/src/Service/OpenRouteService.php). La clé d'API est lue depuis la variable d'environnement `ORS_API_KEY` et reste côté backend.

- **OpenRouteService (ORS)** fournit les itinéraires en voiture au format GeoJSON et une matrice des durées de trajet entre les coordonnées. Le géocodage utilise le service **Pelias** pour convertir une adresse en latitude et longitude.
- **VROOM** reçoit les passages à organiser, appelés `jobs`, et les informations du véhicule pour proposer un ordre de visite. Le service [CareRoundOptimizer](app/backend/src/Service/CareRoundOptimizer.php) tient compte des positions fixes, organise les passages flexibles et compare la proposition à l'ordre actuel à partir de la matrice des durées. L'utilisateur peut ensuite valider le nouvel ordre.
- **Leaflet** affiche dans React la carte, les marqueurs des passages et le tracé GeoJSON renvoyé par le backend. Il sert à la visualisation ; les calculs d'itinéraire et d'optimisation sont réalisés par les services précédents. [Carte des tournées](app/frontend/src/pages/admin/Activity/CareRound/CareRoundMap.tsx)

## Organisation du projet

```text
.
├── app/
│   ├── backend/    # API Symfony
│   └── frontend/   # Interface React
└── docs/           # Documents du projet
```

## Installation du système de développement local

### Prérequis

- **Sous Windows : WampServer** pour disposer de MySQL et de phpMyAdmin. Utiliser PowerShell pour les commandes du projet.
- **Sur Mac (macOS) : MAMP** pour disposer de MySQL et de phpMyAdmin. Utiliser l'application Terminal pour les commandes du projet.
- **PHP**, accessible dans le terminal, avec l'extension `pdo_mysql` activée. WampServer et MAMP fournissent PHP ; vérifier que la version utilisée dans le terminal est adaptée aux dépendances du projet et que son dossier est ajouté au `PATH` (la liste des dossiers où le terminal recherche les commandes).
- **Composer** pour installer les dépendances PHP du backend.
- **Symfony CLI** pour lancer le serveur de développement de l'API.
- **Node.js et npm** pour installer et lancer le frontend.

MySQL doit être démarré dans WampServer ou MAMP pour que le backend puisse accéder à la base. Choisir MySQL 8 pour importer le fichier SQL fourni.

Sur les deux systèmes, vérifier que les outils sont accessibles dans le terminal :

```bash
php -v
composer --version
symfony -V
node -v
npm -v
```

Les commandes suivantes sont identiques sur Windows et macOS et supposent que le terminal est ouvert à la racine du dépôt.

### 1. Installer les dépendances du backend

```bash
cd app/backend
composer install
```

`composer install` installe Symfony, Doctrine et **API Platform** dans `vendor`, à partir de `composer.lock`. Lance cette commande après avoir récupéré le projet, avant d'utiliser les commandes Symfony.

### 2. Préparer la base de données

1. Démarrer MySQL dans **WampServer sous Windows** ou **MAMP sur Mac**, puis ouvrir phpMyAdmin depuis l'outil choisi.
2. Créer une base vide nommée `cabinet`, avec la collation `utf8mb4_0900_ai_ci` (MySQL 8).
3. Sélectionner cette base, puis importer le fichier [docs/cabinet.sql](docs/cabinet.sql) depuis l'onglet **Importer**, avec l'encodage UTF-8.

Le fichier SQL contient les tables, des données de développement et l'historique des migrations incluses dans l'export. La base doit être créée avant l'import. Doctrine peut ensuite appliquer les migrations ajoutées depuis cet export.

Dans `app/backend/.env.local`, ajouter une seule variable `DATABASE_URL`, adaptée à son environnement.

**Sous Windows avec WampServer**, exemple correspondant à MySQL 8.4.7 sur le port 3306, avec l'utilisateur `root` sans mot de passe :

```dotenv
DATABASE_URL="mysql://root:@127.0.0.1:3306/cabinet?serverVersion=8.4.7&charset=utf8mb4"
```

**Sur Mac avec MAMP**, exemple correspondant à MySQL 8.0.46 sur le port 8889, avec l'utilisateur `root` et le mot de passe `root` :

```dotenv
DATABASE_URL="mysql://root:root@127.0.0.1:8889/cabinet?serverVersion=8.0.46&charset=utf8mb4"
```

MAMP utilise par défaut le [port MySQL 8889](https://documentation.mamp.info/en/MAMP-Mac/Reference/Settings/Ports/) et le [mot de passe `root`](https://documentation.mamp.info/en/MAMP-Mac/How-to/Change-MySQL-root-password/). Vérifier les réglages de l'installation avant de copier cet exemple.

Sur les deux systèmes, adapter le port, l'utilisateur, le mot de passe et `serverVersion` aux valeurs réelles affichées dans la configuration du serveur et dans phpMyAdmin. Ces différences dépendent de l'installation MySQL, et pas uniquement du système d'exploitation. Les identifiants restent dans `.env.local` et ne doivent pas être publiés dans Git.

Depuis `app/backend`, vérifier les migrations après l'import et appliquer celles qui sont en attente.

```bash
php bin/console doctrine:migrations:status
php bin/console doctrine:migrations:migrate
```

### 3. Installer les dépendances du frontend

Depuis un autre terminal ouvert à la racine du dépôt :

```bash
cd app/frontend
npm install
```

`npm install` installe les dépendances du frontend dans `node_modules`, dont **React Toastify** pour les notifications, **Leaflet** pour la carte et **Sass** pour compiler le SCSS. Les dépendances sont déjà déclarées dans `package.json` et leurs versions sont enregistrées dans `package-lock.json`.

### 4. Configurer les services de géocodage et de routage

Ajouter la clé d'API utilisée par les services HeiGIT dans `app/backend/.env.local`, à côté de `DATABASE_URL` :

```dotenv
ORS_API_KEY="votre_cle_api"
```

Cette clé est utilisée pour le géocodage, les itinéraires, la matrice des durées et les appels à VROOM. Elle ne doit pas être publiée dans Git ni intégrée au frontend.

## Lancer le projet en local

Garder MySQL démarré dans **WampServer sous Windows** ou **MAMP sur Mac**. Les commandes de lancement suivantes sont communes aux deux systèmes.

Dans un premier terminal, depuis la racine du dépôt :

```bash
cd app/backend
symfony server:start --no-tls --port=8000
```

Dans un second terminal, depuis la racine du dépôt :

```bash
cd app/frontend
npm run dev
```

Ouvrir l'adresse affichée par Vite dans le terminal. Le proxy défini dans `app/frontend/vite.config.ts` transmet les appels `/api` à `http://127.0.0.1:8000` : le serveur Symfony doit donc être disponible à cette adresse.

Pour vérifier l'accès aux données, ouvrir `http://127.0.0.1:8000/api/public/home`. Cette route doit renvoyer les contenus de la page d'accueil au format JSON.

## Documentation

- [Conception technique](docs/CONCEPTION.md)
- [Conventions de commit](docs/CONTRIBUTING.md)

> Ce projet est en développement. Il n'est pas destiné à accueillir des données réelles de patients dans son état actuel.
