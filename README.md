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
└── documentation/   # Documents du projet
```

## Lancer le projet en local

Prérequis : PHP, Composer, Node.js et npm. La configuration MySQL sera nécessaire lorsque les premières données seront persistées.

Dans un premier terminal :

```bash
cd app/backend
symfony server:start
```

Dans un second terminal :

```bash
cd app/frontend
npm install
npm run dev
```

Les chemins sont à adapter selon le dossier depuis lequel le terminal est ouvert. L'adresse et le port de Symfony peuvent varier. En développement, le proxy Vite transmet les appels `/api` au backend s'il est configuré.

## Avancement

- [x] Initialisation du backend Symfony
- [x] Initialisation du frontend React avec TypeScript
- [x] Premier contrôleur Symfony renvoyant du JSON
- [x] Premier appel `fetch()` depuis React et affichage de la réponse
- [ ] Première fonctionnalité métier reliée à la base de données
- [ ] Pages publiques du site
- [ ] Administration et authentification
- [ ] Gestion des tournées

## Documentation

- [Fonctionnalités](documentation/FONCTIONNALITES.md)
- [Conception technique](documentation/CONCEPTION.md)
- [Conventions de commit](documentation/CONTRIBUTING.md)

> Ce projet est en développement. Il n'est pas destiné à accueillir des données réelles de patients dans son état actuel.
