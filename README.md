# Cabinet infirmier

Projet réalisé dans le cadre de mon stage de formation **Développeur Web et Web Mobile (DWWM)**.

## Présentation

Je développe un site web pour un cabinet infirmier libéral, avec une partie publique et, à terme, un espace d'administration.

Le cabinet utilise déjà **Albus** pour ses activités quotidiennes. Mon objectif n'est pas de remplacer ce logiciel, mais de proposer un site d'information et quelques outils complémentaires, notamment autour de l'organisation des tournées.

Les besoins décrits dans ce dépôt sont issus de premiers échanges avec le cabinet et restent à confirmer pour certaines fonctionnalités.

## Technologies

- **Frontend :** React, TypeScript, Vite
- **Backend :** Symfony (API REST en JSON, sans API Platform)
- **Base de données prévue :** MySQL avec Doctrine et migrations Symfony
- **Maquettes :** Figma, avec une approche mobile-first
- **Styles :** choix de l'organisation SCSS en cours

## Organisation du projet

```text
app/
├── backend/         # API Symfony
├── frontend/        # Interface React
└── docs/            # Documents du projet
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

Cette étape installe notamment Symfony et Doctrine dans le dossier `vendor`. Elle est nécessaire après la récupération du projet, avant de lancer les commandes Symfony.

### 2. Préparer la base de données

1. Démarrer MySQL dans **WampServer sous Windows** ou **MAMP sur Mac**, puis ouvrir phpMyAdmin depuis l'outil choisi.
2. Créer une base vide nommée `cabinet`, avec la collation `utf8mb4_0900_ai_ci` (MySQL 8).
3. Sélectionner cette base, puis importer le fichier [docs/cabinet.sql](docs/cabinet.sql) depuis l'onglet **Importer**, avec l'encodage UTF-8.

Le fichier SQL contient les tables, les données de développement et l'historique des deux migrations actuelles. Il ne crée pas lui-même la base de données. Après cet import, il n'est pas nécessaire de rejouer ces deux migrations.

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

### 3. Installer les dépendances du frontend

Depuis un autre terminal ouvert à la racine du dépôt :

```bash
cd app/frontend
npm install
```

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

- [Fonctionnalités](docs/FONCTIONNALITES.md)
- [Conception technique](docs/CONCEPTION.md)
- [Conventions de commit](docs/CONTRIBUTING.md)

> Ce projet est en développement. Il n'est pas destiné à accueillir des données réelles de patients dans son état actuel.
