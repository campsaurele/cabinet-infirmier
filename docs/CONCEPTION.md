# Conception technique

## Choix de départ

Pour ce projet, j'ai choisi de séparer l'interface et le backend :

- **React + TypeScript** pour les pages, les composants et les formulaires.
- **Symfony** pour les routes API, les validations, la sécurité et l'accès aux données.
- **MySQL** pour stocker les contenus et, plus tard, les informations nécessaires aux tournées.

Je n'utilise pas API Platform pour le moment : je préfère créer mes contrôleurs et mes routes moi-même afin de mieux comprendre le fonctionnement d'une API REST.

## Communication entre React et Symfony

```text
Navigateur
   |
   v
React (interface)
   |
   | fetch('/api/...')
   v
Symfony (contrôleur API)
   |
   | Doctrine, lorsque la base sera configurée
   v
MySQL
```

Symfony renvoie des réponses JSON. React récupère ces données et met à jour l'affichage. En développement, un proxy Vite peut transférer les appels `/api` vers Symfony.

**Premier test réalisé :** un `HelloController` renvoie un message JSON ; React le récupère avec `fetch()` et l'affiche grâce à `useState`.

## Organisation des dossiers

```text
app/
├── backend/
│   ├── src/
│   │   ├── Controller/    # Routes et réponses API
│   │   ├── Entity/        # Entités Doctrine
│   │   ├── Repository/    # Requêtes vers la base
│   │   └── Service/       # Logique métier si nécessaire
│   └── migrations/        # Évolutions de la base
├── frontend/
│   └── src/               # Composants, pages et styles React
└── documentation/
```

Les dossiers frontend plus détaillés seront ajoutés au fur et à mesure des besoins, plutôt que de préparer toute l'arborescence à l'avance.

## Première fonctionnalité envisagée : FAQ

Pour commencer simplement, je prévois de travailler sur la FAQ :

1. Créer une entité Doctrine avec une question, une réponse, un ordre d'affichage et un indicateur de visibilité.
2. Générer une migration et créer la table dans MySQL.
3. Créer une route publique `GET /api/public/faq`.
4. Récupérer la liste depuis React et afficher les questions dans un accordéon.
5. Plus tard, sécuriser l'administration avant d'ajouter les opérations de création, modification et suppression.

La route FAQ est **prévue**, elle n'est pas encore implémentée.

## Modèle de données envisagé

Le modèle préparé dans Looping distingue notamment :

- Les contenus publics : profils d'équipe, soins, FAQ et informations du cabinet.
- Les comptes utilisateurs pour l'accès privé.
- Les patients et leurs adresses.
- Les tournées et les passages associés.

Une tournée peut contenir plusieurs passages. Chaque passage correspond à un patient et à une adresse d'intervention associée à ce patient. La position fixe ou flexible est définie pour le passage, pas directement sur la fiche patient.

Le modèle est encore **à valider** avant la création des tables métier. Les données médicales détaillées ne font pas partie du périmètre prévu.

## Sécurité

Les routes publiques ne doivent jamais renvoyer de données de patients ou de tournées. Les opérations privées devront vérifier l'authentification et les autorisations **dans Symfony**, même si React masque déjà les écrans concernés.

Les choix précis de connexion et de gestion des rôles restent à définir. Les essais doivent utiliser des données fictives ; le projet n'est pas prêt pour traiter des données personnelles réelles.

## Interface et styles

Les maquettes Figma servent de référence pour l'interface publique. La charte prévue utilise notamment le vert `#286554`, le menthe `#E7F1ED`, le blanc et la police Inter. L'interface est pensée en mobile-first.

Pour les styles, je souhaite rester sur une solution légère, probablement **SCSS avec variables, mixins et composants**, sans Bootstrap ni Tailwind. L'organisation définitive sera choisie lors de l'intégration des premières pages.

## Ce qu'il reste à décider

- Le détail des champs et relations avant les migrations.
- Le fonctionnement de l'authentification et des rôles.
- Les règles métier des tournées et le service éventuel de cartographie.
- Les contenus éditables et les textes définitifs validés par le cabinet.
