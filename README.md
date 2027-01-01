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

## Le compagnon de chacun

- `src/avatar.ts` : les pièces, les couleurs, les caractères et leurs phrases. Pour ajouter une coiffure, ajoute son nom ici puis son dessin dans `src/Perso.tsx`.
- `src/Perso.tsx` : les dessins, une couche par pièce, sur une grille de 240 x 240. C'est ici que la vraie caricature prendra place.
- `src/Atelier.tsx` : l'écran de création. Le compagnon est gardé sur le téléphone, sous `djosef-avatar-v1`.

## Les photos

- `src/donnees/photos.json` relie chaque lieu à une image de `public/photos/`, avec son auteur et sa licence. Elles viennent de Wikimedia Commons : le crédit est obligatoire, il s'affiche quand on touche la photo.
- `illu: true` signale une photo d'illustration, pas le lieu exact. Remplace-les par les vraies dès que tu en as, avec l'accord du patron ou en les prenant toi-même.

## Les restos et leurs cuisines

- `src/donnees/restos.json` est produit par `scripts/restos.mjs` à partir d'OpenStreetMap (licence ODbL : garder le lien vers OpenStreetMap sur les fiches). Ne le modifie pas à la main, il serait écrasé chaque mois.
- Une erreur sur un resto ? Corrige-la sur openstreetmap.org : elle reviendra toute seule. Ou ajoute une fiche à la main dans `fiches.json`, elle passe avant.
- **Halal** : l'étiquette n'apparaît que si une source publique l'annonce (`HALAL` dans `scripts/restos.mjs`, ou OpenStreetMap). Ne jamais la déduire du type de cuisine.
- Les sous-catégories sont dans `src/cuisines.ts`.

## Sortir à plusieurs

- `src/ensemble.ts` : profil, critères, calcul d'affinité dans les deux sens et lien d'invitation. Aucune donnée ne part sur un serveur : l'invitation tient dans l'adresse, après le `#`.
- `src/Ensemble.tsx` : les écrans Inviter, Une invitation, Mon profil et Me montrer dispo.
- Avant d'ouvrir « Me montrer dispo » au public : comptes vérifiés, signalement et blocage, accord explicite sur les données, et lieu montré seulement après un double accord.
