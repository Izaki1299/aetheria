# Héberger Aetheria pour jouer entre amis

## Essayer sur ton ordinateur
1. Installe Node.js (version LTS) depuis https://nodejs.org
2. Décompresse le dossier, puis ouvre un terminal dedans.
3. Tape `npm install`, puis `npm start`.
4. Ouvre http://localhost:3000 dans le navigateur.

Les amis connectés au même Wi-Fi peuvent ouvrir `http://ADRESSE-DE-TON-PC:3000`
(l'adresse est du type 192.168.x.x ; autorise Node.js dans le pare-feu si demandé).

## Mettre le jeu en ligne avec Render (offre gratuite)
1. Crée un compte sur https://github.com puis un dépôt (New repository).
2. Envoie dans ce dépôt le contenu du dossier `aetheria` : `server.js`, `package.json`
   et le dossier `public` (bouton "uploading an existing file", glisser-déposer).
3. Crée un compte sur https://render.com, puis New > Web Service, et choisis le dépôt.
4. Réglages : Language `Node`, Build Command `npm install`, Start Command `npm start`,
   Instance Type `Free`.
5. Render donne une adresse en `https://....onrender.com`. Envoie-la à tes amis.

À savoir sur l'offre gratuite (https://render.com/docs/free) : le site s'endort après
15 minutes sans activité et met environ une minute à se réveiller, et le nombre
d'heures et la bande passante sont limités chaque mois.

## Jouer ensemble
- Ajoute un nom de salon à la fin de l'adresse : `https://ton-site/?salon=mesamis`.
  Seuls ceux qui ouvrent le même salon se voient (16 joueurs maximum par salon).
  Ce n'est pas un mot de passe : toute personne qui a l'adresse et le nom peut entrer.
- Choisis "Monde libre et multijoueur". Les duels s'activent dans le menu.
- Le mode histoire se joue en solo. Les monstres et les boss ne sont pas partagés :
  chacun a les siens.

## Limites
- La sauvegarde reste dans le navigateur de chaque joueur.
- Le serveur relaie ce que chaque joueur envoie, sans vérifier la triche :
  à réserver à des amis.
- Le jeu a besoin d'Internet pour charger la bibliothèque 3D (three.js).

## Mettre à jour le jeu en ligne
1. Décompresse le nouveau dossier.
2. Sur GitHub, ouvre ton dépôt, puis **Add file** > **Upload files**.
3. Glisse `public`, `server.js` et `package.json` : les anciens fichiers sont remplacés.
4. Clique sur **Commit changes**. Render republie tout seul en quelques minutes
   (sinon : bouton **Manual Deploy** > **Deploy latest commit**).
5. Recharge la page du jeu avec Ctrl + F5 (Mac : Cmd + Maj + R).
