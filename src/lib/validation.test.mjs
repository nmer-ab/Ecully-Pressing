// Lancer : npm test (Node ≥ 22.18 lit le TypeScript directement)
import assert from "node:assert/strict";
import { tarifs } from "../data/site.ts";
import { heureParis, validerReservation } from "./reservation.ts";

// « Maintenant » fixé au mercredi 2 décembre 2026, 10h00 à Paris.
const maintenant = new Date(2026, 11, 2, 10, 0);
const valide = {
  articles: { "vetements:Chemise": 2, "vetements:Costume": 1 },
  date: "2026-12-05", // samedi
  heure: "12:30",
  nom: "Camille Martin",
  telephone: "06 12 34 56 78",
  email: "camille@exemple.fr",
  notifSms: true,
  notifEmail: false,
};
const verifier = (modif) => validerReservation({ ...valide, ...modif }, tarifs, maintenant);
const refuse = (modif, motif) => {
  const r = verifier(modif);
  assert.equal(r.ok, false, motif);
  assert.match(r.erreur, /\S/, motif);
};

// Demande valide : total recalculé par le serveur, total du client ignoré.
const ok = verifier({ total: 1 });
assert.equal(ok.ok, true);
assert.equal(ok.reservation.total, 29.4);
assert.deepEqual(ok.reservation.articles, [
  { cle: "vetements:Chemise", nom: "Chemise", prix: 5.3, quantite: 2 },
  { cle: "vetements:Costume", nom: "Costume", prix: 18.8, quantite: 1 },
]);
const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
assert.equal(euro.format(ok.reservation.total).replace(/\s/g, " "), "29,40 €");

refuse({ articles: { "vetements:Inconnu": 1 } }, "clé inconnue");
refuse({ articles: { Chemise: 1 } }, "ancienne clé sans catégorie");
refuse({ articles: { "vetements:Chemise": 0 } }, "quantité 0");
refuse({ articles: { "vetements:Chemise": 51 } }, "quantité 51");
refuse({ articles: { "vetements:Chemise": 1.5 } }, "quantité non entière");
refuse({ articles: {} }, "aucun article");
refuse({ date: "2026-12-06", heure: "10:00" }, "dimanche");
refuse({ date: "2026-12-07", heure: "10:00" }, "lundi");
refuse({ heure: "13:00" }, "samedi 13:00");
refuse({ date: "2026-12-02", heure: "09:30" }, "créneau déjà passé aujourd'hui");
refuse({ date: "2026-12-20", heure: "10:00" }, "au-delà de 14 jours");
refuse({ telephone: "01 23 45 67 89" }, "téléphone fixe");
refuse({ email: "camille@exemple" }, "e-mail invalide");
refuse({ nom: "   " }, "nom vide");
refuse({ notifSms: "oui" }, "notification non booléenne");
assert.equal(validerReservation(null, tarifs, maintenant).ok, false);
assert.equal(verifier({ date: "2026-12-02", heure: "10:30" }).ok, true, "créneau à venir aujourd'hui");

// Heure de Paris : 10h00 UTC le 1er juillet = 12h00 à Paris (heure d'été).
const ete = heureParis(new Date("2026-07-01T10:00:00Z"));
assert.deepEqual([ete.getDate(), ete.getHours(), ete.getMinutes()], [1, 12, 0]);
const hiver = heureParis(new Date("2026-12-31T23:30:00Z"));
assert.deepEqual([hiver.getFullYear(), hiver.getMonth(), hiver.getDate(), hiver.getHours()], [2027, 0, 1, 0]);

console.log("validation : tous les tests passent");
