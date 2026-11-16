# Fonctionnalités du projet

## Objectif

Le projet comprend un **site vitrine** pour informer les patients et un **espace d'administration** pour permettre au cabinet de gérer certains contenus. Une aide à l'organisation des tournées est également envisagée : c'est l'un des besoins qui pourrait apporter une valeur ajoutée par rapport au logiciel Albus déjà utilisé.

Ce document liste les fonctionnalités prévues, pas les fonctionnalités déjà réalisées. Leur périmètre reste à confirmer avec les infirmières.

## Site public

| Fonctionnalité | Ce qui est prévu |
| --- | --- |
| Accueil | Présenter le cabinet, ses coordonnées et les informations pratiques |
| Soins | Afficher les six catégories de soins et leurs fiches détaillées |
| Équipe | Présenter les infirmières du cabinet |
| FAQ | Répondre aux questions courantes dans un accordéon |
| Navigation | Site responsive, pensé d'abord pour le mobile |

Les six catégories de soins prévues sont : soins courants, prises de sang, pansements complexes, maladies chroniques, soins post-opératoires et soins palliatifs. Des maquettes Figma existent déjà pour plusieurs pages et fiches.

Le site a un rôle **informatif**, sans objectif publicitaire. Les textes définitifs doivent être validés par le cabinet.

## Espace d'administration

| Module | Fonctionnalités envisagées |
| --- | --- |
| Connexion | Réserver l'accès aux personnes autorisées |
| Mini-CMS | Ajouter, consulter, modifier et supprimer des FAQ, soins et profils d'équipe ; gérer certaines informations du cabinet |
| Patients | Conserver uniquement les informations nécessaires à l'organisation des tournées |
| Tournées | Créer une tournée pour une date, y ajouter des passages et définir leur ordre |
| Organisation des passages | Distinguer positions fixes et flexibles ; proposer un nouvel ordre avec aperçu avant application |

Les tournées ne sont pas affectées à une infirmière dans le modèle de conception le plus récent. Une tournée peut être créée vide. Un patient peut être associé à plusieurs adresses, et une adresse peut être partagée entre plusieurs patients.

L'optimisation géographique reste une **piste de développement**, pas une fonctionnalité déjà implémentée. Le choix d'un service cartographique, son coût et le traitement des adresses restent à étudier.

## Priorités de développement proposées

| Priorité | Travail | Pourquoi |
| --- | --- | --- |
| 1 | Afficher la FAQ depuis Symfony dans React | Réaliser un premier parcours complet avec une vraie donnée métier |
| 2 | Construire les principales pages publiques | Obtenir un site présentable à partir des maquettes |
| 3 | Mettre en place une connexion sécurisée | Préparer l'administration sans exposer de données privées |
| 4 | Ajouter un CRUD FAQ dans l'administration | Permettre au cabinet de modifier un contenu sans toucher au code |
| Plus tard | Patients, tournées et optimisation | Fonctionnalités plus complexes, nécessitant des validations métier et de sécurité |

Cet ordre est une **proposition de travail pour la fin du stage**, pas un engagement de livraison de tous les modules.

## État d'avancement

- **Réalisé :** structure React/Symfony, contrôleur de test, appel API avec `fetch()` et affichage dans React.
- **À commencer :** MySQL/Doctrine, première entité métier et page FAQ alimentée par l'API.
- **Non réalisé à ce stade :** authentification, mini-CMS, patientèle, tournées et optimisation.

## Points à confirmer

- Les contenus exacts que le cabinet souhaite modifier lui-même.
- Les droits des différents comptes utilisateurs.
- Les champs nécessaires pour les patients et les adresses.
- Les règles de création, modification et archivage des tournées.
- La faisabilité de l'organisation géographique des passages.

Pour le développement et les démonstrations, seules des données fictives seront utilisées. Une revue des obligations RGPD et de sécurité sera nécessaire avant tout usage réel.
