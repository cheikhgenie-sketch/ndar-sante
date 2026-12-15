# Ndar Santé

Application web pour trouver vite, à Saint-Louis du Sénégal :
- les pharmacies de garde de la semaine (une par zone : Île et Langue de Barbarie, Sor I, Sor II, Sor III) ;
- les hôpitaux, cliniques, cabinets, postes de santé, laboratoires et dentistes, avec une carte ;
- les numéros d'urgence (SAMU 1515, sapeurs-pompiers 18, police 17, numéro unique 112) et des gestes de premiers secours.

En ligne : https://ndar-sante-sl.pages.dev

Fonctionne hors connexion après une première ouverture, et s'installe sur l'écran d'accueil du téléphone.
Langues : français, wolof, anglais, arabe.

## Fichiers
- `index.html` : l'application (établissements, design, code).
- `garde.js` : calendrier des pharmacies de garde.
- `sw.js` : mode hors ligne.
- `manifest.webmanifest`, `icon-*.png` : installation sur le téléphone.
- `img/` : photos de Saint-Louis.

## Mettre à jour la garde
Modifier uniquement `garde.js` :
- dans `const CAL=[...]`, une ligne par semaine : dates `from` et `to` (samedi à samedi) et les 4 pharmacies dans `ids` (Île, Sor I, Sor II, Sor III) ;
- les noms doivent être identiques à ceux de la liste dans `index.html` ;
- mettre à jour la source et la date du relevé (`GARDE_SRC`, `GARDE_RELEVE`).

Calendrier actuel : du 05/12/2026 au 23/01/2027 (calendrier officiel du Syndicat des pharmaciens privés, secteur Saint-Louis, remis le 15/12/2026).

## Sources des données
Syndicat des pharmaciens privés (secteur Saint-Louis) pour les gardes, DIMO Santé, Ndarinfo, OpenStreetMap, Yelu, OpenAlfa. Données à vérifier par téléphone : appelez avant de vous déplacer.

Application conçue par Cheikh Ahmed Tidiane Ba — 70 503 34 31.
