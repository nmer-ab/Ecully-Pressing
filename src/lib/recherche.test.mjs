// Lancer : npm test (Node ≥ 22.18 lit le TypeScript directement)
import assert from "node:assert/strict";
import { tarifs } from "../data/site.ts";
import { filtrerTarifs, normaliser } from "./recherche.ts";
import { aplatir, countOf, totalOf } from "./reservation.ts";

const noms = (categories) => categories.flatMap((c) => c.articles.map((a) => a.nom));

assert.equal(normaliser("  Étole, CARRÉ "), "etole, carre");

// Sans accents ni majuscules
assert.deepEqual(noms(filtrerTarifs(tarifs, "eto")), ["Étole, carré de soie"]);
assert.deepEqual(noms(filtrerTarifs(tarifs, "ÉTOLE")), ["Étole, carré de soie"]);
assert.deepEqual(noms(filtrerTarifs(tarifs, "doudoune")), ["Doudoune fine", "Doudoune épaisse"]);
assert.deepEqual(noms(filtrerTarifs(tarifs, "doudoune epaisse")), ["Doudoune épaisse"]);

// Regroupement par catégorie, catégories vides retirées
const couette = filtrerTarifs(tarifs, "couette");
assert.deepEqual(couette.map((c) => c.id), ["blanchisserie"]);
assert.equal(couette[0].articles.length, 5); // 4 couettes + housse de couette

// Requête vide : tout ; sans résultat : rien
assert.equal(noms(filtrerTarifs(tarifs, "   ")).length, 55);
assert.deepEqual(filtrerTarifs(tarifs, "zzz"), []);

// Total de l'estimation : 2 chemises + 1 costume
const lignes = aplatir(tarifs);
const panier = { "vetements:Chemise": 2, "vetements:Costume": 1 };
const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
assert.equal(euro.format(totalOf(panier, lignes)).replace(/\s/g, " "), "29,40 €");
assert.equal(countOf(panier, lignes), 3);

console.log("recherche : tous les tests passent");
