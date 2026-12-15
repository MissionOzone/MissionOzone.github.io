# MISSION OZONE

## Lancer le jeu
1. Décompresse `mission-ozone.zip`.
2. Ouvre le dossier `mission-ozone` et double-clique sur `index.html`.

Aucune installation. Sans Internet, le jeu marche aussi (seules les polices changent).

## Le publier pour ton professeur et tes camarades (Netlify, gratuit)
1. Crée un compte sur https://app.netlify.com (si tu es mineur, demande à un adulte de le faire).
2. Va sur https://app.netlify.com/drop et glisse le dossier `mission-ozone` (décompressé).
3. Netlify donne une adresse qui finit par `netlify.app`.
4. Dans les réglages du projet, vérifie que sa visibilité est **publique**
   (certains nouveaux comptes sont privés par défaut).
5. Ouvre l'adresse en navigation privée : si le jeu s'affiche sans mot de passe, envoie le lien.

Pour mettre à jour : glisse à nouveau le dossier dans la page des déploiements du projet.

## Modifier les questions
Tout est dans `js/questions.js` (le mode d'emploi est en haut du fichier).
Ouvre-le avec le Bloc-notes ou VS Code, change le texte entre guillemets, enregistre, recharge la page.
Chaque question doit garder un `id` unique et un `retry` (la seconde chance).

## Classement partagé (facultatif)
Sans cette étape, chaque appareil a son propre classement.
1. Crée un projet gratuit sur https://supabase.com (compte d'un adulte).
2. Dans **SQL Editor**, colle le contenu de `supabase.sql` et clique sur **Run**.
3. Dans les réglages du projet, copie l'adresse du projet et la clé **publishable** (ou **anon**).
4. Colle-les dans `js/config.js`. Ne mets jamais la clé secrète (`service_role` / `secret`).
5. Republie le dossier, joue sur deux appareils et vérifie que les deux pseudos apparaissent.

À savoir :
- Utilise des pseudos, jamais de vrais noms complets. Demande l'accord du professeur.
- Les points sont calculés dans le navigateur : un élève qui connaît la programmation peut tricher.
  C'est suffisant pour un jeu de classe, pas pour une note.
- Les pseudos ne sont pas modérés. Un adulte peut supprimer une ligne dans **Table Editor**.
- Un projet gratuit inutilisé peut être mis en pause : teste-le avant le jour J.

## Organisation du code
| Fichier | Rôle |
|---|---|
| `index.html` | la page |
| `css/style.css` | couleurs, animations, adaptation téléphone |
| `js/questions.js` | missions, questions, corrections, barème |
| `js/app.js` | écrans, points, corrections, classement |
| `js/games.js` | mini-jeu des UV et enquête |
| `js/art.js` | illustrations (Terre, avatars, badges) |
| `js/storage.js` | sauvegarde |
| `js/config.js` | classement en ligne |
