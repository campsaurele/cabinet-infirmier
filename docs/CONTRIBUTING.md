# Conventions de contribution

## Format des commits

Les messages de commit suivent la convention **Conventional Commits** :

```text
type(scope): description
```

- **type** : nature de la modification.
- **scope** : partie du projet concernée.
- **description** : résumé court de la modification, en anglais et à l'impératif.

## Commandes Git

```bash
git add .
git commit -m "type(scope): description"
git push
```

## Types de commits

| Type       | Signification                                         |
| ---------- | ----------------------------------------------------- |
| `feat`     | Ajout d'une fonctionnalité                            |
| `fix`      | Correction d'un bug                                   |
| `refactor` | Réorganisation du code sans modifier son comportement |
| `style`    | Mise en forme du code sans changement fonctionnel     |
| `docs`     | Ajout ou modification de documentation                |
| `test`     | Ajout ou modification de tests                        |
| `chore`    | Maintenance générale du projet                        |
| `build`    | Modifications des dépendances ou du système de build  |
| `ci`       | Modifications de l'intégration continue               |
| `perf`     | Amélioration des performances                         |

## Scopes du projet

| Scope      | Signification                                   |
| ---------- | ----------------------------------------------- |
| `frontend` | Application React et TypeScript                 |
| `backend`  | Application Symfony, contrôleurs et services    |
| `api`      | Endpoints REST et échanges de données           |
| `db`       | Base de données, entités Doctrine et migrations |
| `auth`     | Authentification et autorisations               |
| `ui`       | Interface utilisateur et styles visuels         |
| `config`   | Configuration du projet                         |
| `deps`     | Gestion des dépendances                         |
| `docs`     | Documentation du projet                         |
