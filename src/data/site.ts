export const contact = {
  adresse: "16 rue Auguste Tramier",
  codePostal: "69130",
  ville: "Écully",
  telephone: "04 78 33 14 53",
  telHref: "tel:+33478331453",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=16+rue+Auguste+Tramier+69130+Ecully",
  horaires: ["Mardi – vendredi : 8h00 – 18h30", "Samedi : 8h00 – 13h00"],
  ferme: "Fermé dimanche et lundi",
  // Point de la fiche Google Maps « ECULLY PRESSING » (ftid 0xe5fa60fb0666f1a3), relevé le 03/12/2026.
  // (La Base Adresse Nationale ne connaît pas le n° 16 : seulement le centre de la rue, à ~50 m.)
  lat: 45.775044,
  lng: 4.779505,
};

// Cartes de services de l'accueil ; leur prix « Dès X € » est lu dans `tarifs` (voir app/page.tsx).
export const services = [
  { name: "Chemise", description: "Lavée, sur cintre" },
  { name: "Pantalon", description: "Nettoyage" },
  { name: "Costume", description: "Veste + pantalon" },
  { name: "Robe", description: "Simple, soirée, mariée" },
  { name: "Manteau", description: "Simple, 3/4, parka" },
  { name: "Couette", description: "Synthétique 1 place, plume, laine" },
];

export type Tarif = { nom: string; prix: number };
export type CategorieTarif = { id: string; titre: string; articles: Tarif[] };

export const tarifs: CategorieTarif[] = [
  { id: "vetements", titre: "Vêtements", articles: [
    { nom: "Pantalon", prix: 8.9 }, { nom: "Veste costume", prix: 9.9 }, { nom: "Costume", prix: 18.8 },
    { nom: "Gilet costume", prix: 7.9 }, { nom: "Vêtement lin/soie", prix: 9.5 }, { nom: "Cravate", prix: 8 },
    { nom: "Chemise", prix: 5.3 }, { nom: "Chemise pliée", prix: 5.9 }, { nom: "Chemisier", prix: 7 },
    { nom: "Chemisier soie", prix: 9.9 }, { nom: "Étole, carré de soie", prix: 9.9 }, { nom: "Foulard, écharpe", prix: 7.8 },
    { nom: "Pull simple", prix: 6.9 }, { nom: "Pull cachemire, laine", prix: 8.5 }, { nom: "Sweat", prix: 8.9 },
    { nom: "Bermuda/short", prix: 6.5 }, { nom: "Tee-shirt/polo", prix: 7 },
    { nom: "Déboulochage simple", prix: 7.9 }, { nom: "Déboulochage renforcé", prix: 5.5 },
  ]},
  { id: "robes-manteaux", titre: "Jupes, robes et manteaux", articles: [
    { nom: "Jupe", prix: 7 }, { nom: "Jupe longue plissée", prix: 9.5 }, { nom: "Robe simple", prix: 10 },
    { nom: "Robe longue, soie", prix: 16 }, { nom: "Robe soirée, cocktail", prix: 28.9 },
    { nom: "Robe mariée (à partir de)", prix: 80 }, { nom: "Manteau simple", prix: 17.5 }, { nom: "Manteau 3/4", prix: 19 },
    { nom: "Veste épaisse", prix: 12.9 }, { nom: "Veste longue", prix: 12.5 }, { nom: "Parka / imperméable", prix: 17.5 },
    { nom: "Doudoune fine", prix: 21.9 }, { nom: "Doudoune épaisse", prix: 25.9 },
    { nom: "Blouson ouaté", prix: 12 }, { nom: "Blouson simple", prix: 11 },
  ]},
  { id: "blanchisserie", titre: "Blanchisserie", articles: [
    { nom: "Couette synthétique 1 place", prix: 25 }, { nom: "Couette plume", prix: 29 },
    { nom: "Couette laine, soie", prix: 29 }, { nom: "Couette 2,40 / 2,60 / 2,80 m", prix: 34.5 },
    { nom: "Couverture simple", prix: 18 }, { nom: "Couverture laine", prix: 24 }, { nom: "Couvre-lit", prix: 25.5 },
    { nom: "Surmatelas", prix: 69 }, { nom: "Sac de couchage", prix: 20 }, { nom: "Sac de couchage plume", prix: 24 },
    { nom: "Drap plat", prix: 5.2 }, { nom: "Drap housse", prix: 4.9 }, { nom: "Housse de couette", prix: 9.9 },
  ]},
  { id: "ameublement", titre: "Ameublement", articles: [
    { nom: "Double rideaux / m²", prix: 9.9 }, { nom: "Voilage / m²", prix: 9 }, { nom: "Housse matelas", prix: 20 },
    { nom: "Housse clic-clac", prix: 72 }, { nom: "Oreiller plume", prix: 29 }, { nom: "Oreiller synthétique", prix: 13 },
    { nom: "Nappe jusqu'à 12 couverts", prix: 19 }, { nom: "Nappe plus de 12 couverts", prix: 25 },
  ]},
];

// Nombre de dépôts maximum par créneau de 30 min.
export const CAPACITE_CRENEAU = 2;

export const conditions = [
  "Aucune garantie sur les boutons et garnitures (bris, décoration, déformation, décollage).",
  "Les articles ne peuvent plus être réclamés au-delà de 6 mois après la date du dépôt, ticket remis en mains propres faisant foi.",
];

export const faq = [
  {
    question: "Quels sont vos horaires d'ouverture ?",
    answer:
      "Du mardi au vendredi de 8h00 à 18h30 non-stop, le samedi de 8h00 à 13h00. Fermé dimanche et lundi.",
  },
  {
    question: "Comment puis-je payer ?",
    answer:
      "En ligne par carte au moment de la réservation, ou en boutique au retrait.",
  },
  {
    question: "Quel est le délai pour récupérer mes articles ?",
    answer:
      "Les articles ne peuvent plus être réclamés au-delà de 6 mois après la date du dépôt, ticket remis en mains propres faisant foi.",
  },
  {
    question: "Les boutons et garnitures sont-ils garantis ?",
    answer:
      "Aucune garantie sur les boutons et garnitures (bris, décoration, déformation, décollage).",
  },
];
