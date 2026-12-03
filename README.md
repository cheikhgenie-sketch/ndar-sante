# Ndar Santé

Application web pour trouver vite, à Saint-Louis du Sénégal :
- les pharmacies de garde de la semaine (une par zone : Île et Langue de Barbarie, Sor I, Sor II, Sor III) ;
- les hôpitaux, cliniques, cabinets, laboratoires et dentistes, sur une carte ;
- les numéros d'urgence (SAMU 1515, sapeurs-pompiers 18, police 17, numéro unique 112) et des gestes de premiers secours.

En ligne : https://ndar-sante.pages.dev

Fonctionne hors connexion après une première ouverture, et s'installe sur l'écran d'accueil du téléphone.
Langues : français, wolof, anglais, arabe.

## Fichiers
- `index.html` : toute l'application (données, design, code).
- `sw.js` : mode hors ligne.
- `manifest.webmanifest`, `icon-*.png` : installation sur le téléphone.
- `img/` : photos de Saint-Louis.

## Mettre à jour la garde
Dans `index.html`, modifier la ligne `const GARDE={...}` : dates `from` et `to`, et les 4 noms de pharmacies dans `ids`.

## Sources des données
DIMO Santé, Ndarinfo, OpenStreetMap, Yelu, OpenAlfa. Données à vérifier par téléphone : appelez avant de vous déplacer.

Application conçue par Cheikh Ahmed Tidiane Ba — 70 503 34 31.
