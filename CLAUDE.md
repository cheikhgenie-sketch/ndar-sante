# Ndar Santé — consignes pour Claude

Application web d'urgence santé pour Saint-Louis du Sénégal : pharmacies de garde, établissements de soins, numéros d'urgence.
Site statique hébergé sur Cloudflare Pages (https://ndar-sante-sl.pages.dev). Pas de build, pas de dépendances : on édite les fichiers directement.

## Priorités (dans cet ordre)
1. **Ne jamais casser l'urgence** : les liens `tel:1515`, `tel:18`, `tel:17`, `tel:112` et les boutons « Appeler » doivent rester visibles et fonctionner, y compris hors connexion.
2. **Ne jamais afficher une fausse garde** : si le calendrier est dépassé, l'app doit dire qu'il est périmé (fonction `gardeOk()`), pas montrer l'ancienne semaine.
3. **Léger et rapide sur téléphone et réseau lent** (2G/3G, forfaits limités) : pas de bibliothèque externe, pas de grosses images.
4. Accessible (lecteur d'écran, gros boutons ≥ 44 px, contraste) et en 4 langues : français, wolof, anglais, arabe (droite à gauche).

## Fichiers
- `index.html` : toute l'application (CSS, données des établissements `E`, traductions `L`, code). Fichier long : chercher avec grep plutôt que tout lire.
- `garde.js` : calendrier des pharmacies de garde (`CAL`, `GARDE_SRC`, `GARDE_RELEVE`). **Pour mettre à jour la garde, ne modifier que ce fichier.**
  - Une ligne par semaine, du samedi au samedi ; 4 pharmacies dans l'ordre Île, Sor I, Sor II, Sor III.
  - Les noms doivent être **identiques** à ceux de la liste `E` dans `index.html` (sinon la pharmacie n'apparaît pas).
  - Mettre aussi à jour la ligne « Calendrier actuel » du `README.md` et le lien source dans `index.html` (vue `src`).
- `sw.js` : mode hors ligne. Réseau d'abord avec 3 s maximum, puis copie enregistrée. **Changer `C` (ndar-sante-vNN) à chaque modification de la liste `F`.**
- `_headers` : en-têtes Cloudflare (cache, sécurité).
- `social/index.html` : page « Aide sociale ».
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `icon-*.png`, `img/`.

## Données
- Sources : DIMO Santé, Ndarinfo, OpenStreetMap, Yelu, OpenAlfa. Les données non confirmées portent la mention « à confirmer par appel ».
- Ne jamais inventer un numéro de téléphone, une adresse ou une position : laisser vide si inconnu.

## Vérifier avant de livrer
- Servir le dossier en local (`python3 -m http.server`) et ouvrir dans Chromium (Playwright est installé) en taille téléphone.
- Vérifier : pas d'erreur console, écrans Proximité / Carte / Gardes / Autres, mode hors ligne, et la garde à une date simulée (jour de changement, après la fin du calendrier).
- Les textes visibles par l'utilisateur sont en français simple ; ajouter les traductions dans `L` pour les 4 langues.
