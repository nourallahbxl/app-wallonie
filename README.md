# Djôsèf, sortir à Liège

## Mettre en ligne (une seule fois)
1. Créer un dépôt GitHub **public** et y envoyer ce dossier, branche `main`.
2. Settings > Pages > Source : **GitHub Actions**.
3. Settings > Actions > General > Workflow permissions : cocher **Allow GitHub Actions to create and approve pull requests**.
4. Onglet Actions > « Collecte des agendas » > **Run workflow**, pour le premier essai.

## Valider les nouveautés
Lundi et jeudi matin, la collecte ouvre une demande « Agenda : nouveautés à valider ». Lis la liste, puis **Merge** : l'app se met à jour seule. Pour retirer une ligne, modifie `src/donnees/fiches.json` dans la demande.

## Ajouter une source
Une ligne dans `scripts/sources.json`. Types : `tribe` (WordPress, The Events Calendar) et `jsonld` (données schema.org dans la page). Lire les conditions du site avant de l'activer. Le robot respecte `robots.txt`.

## Commandes
`npm run dev`, `npm test`, `npm run build`, `npm run collecter`, `npm run fichier` (un seul .html)
