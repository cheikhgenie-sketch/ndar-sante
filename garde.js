// Calendrier des pharmacies de garde : seul fichier à modifier chaque semaine / chaque nouveau calendrier.
// Pour ajouter des semaines : copier une ligne, changer les dates (samedi à samedi) et les 4 pharmacies
// (île, Sor I, Sor II, Sor III). Les noms doivent être identiques à ceux de la liste dans index.html.
// Calendrier de garde publié par le Syndicat des pharmaciens privés (secteur Saint-Louis) via Ndarinfo, 05/12/2026 au 23/01/2027, relevé le 06/12/2026
const CAL=[
{from:"2026-12-05",to:"2026-12-12",ids:["Pharmacie Razack", "Pharmacie Cheikh Ousmane Mbacké", "Pharmacie Hamdou Raby", "Pharmacie Mohamed"]},
{from:"2026-12-12",to:"2026-12-19",ids:["Pharmacie Principale", "Pharmacie du Fleuve", "Pharmacie Ndiol Fouta", "Pharmacie Fa Cheikhou"]},
{from:"2026-12-19",to:"2026-12-26",ids:["Pharmacie Centrale", "Pharmacie Malang Lyss", "Pharmacie Château d'Eau", "Pharmacie Amadou"]},
{from:"2026-12-26",to:"2027-01-02",ids:["Pharmacie du Boulevard", "Pharmacie Mbathio", "Pharmacie Pikinoise", "Pharmacie Al Hassane Salam"]},
{from:"2027-01-02",to:"2027-01-09",ids:["Pharmacie Bouchra", "Pharmacie Mame Madia", "Pharmacie Papa Latsouck Faye", "Pharmacie Mohamed"]},
{from:"2027-01-09",to:"2027-01-16",ids:["Pharmacie Rokhaya Gaye", "Pharmacie Khadim Rassoul", "Pharmacie Guy Seddelé", "Pharmacie Fa Cheikhou"]},
{from:"2027-01-16",to:"2027-01-23",ids:["Pharmacie Binta Diagne", "Pharmacie Mame Yacine Bob", "Pharmacie Mame Awa", "Pharmacie Amadou"]}
];
const GARDE_SRC="Ndarinfo",GARDE_RELEVE="2026-12-06";
