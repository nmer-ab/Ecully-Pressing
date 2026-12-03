// Lancer : npm test (Node ≥ 22.18 lit le TypeScript directement)
import assert from "node:assert/strict";
import { tarifs } from "../data/site.ts";
import { aplatir, totalOf } from "./reservation.ts";

assert.deepEqual(
  tarifs.map((c) => [c.id, c.articles.length]),
  [
    ["vetements", 19],
    ["robes-manteaux", 15],
    ["blanchisserie", 13],
    ["ameublement", 8],
  ],
);

const lignes = aplatir(tarifs);
assert.equal(new Set(lignes.map((l) => l.cle)).size, lignes.length, "clés d'articles uniques");

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
const total = totalOf({ "vetements:Chemise": 2, "vetements:Costume": 1 }, lignes);
assert.equal(euro.format(total).replace(/\s/g, " "), "29,40 €");

console.log("tarifs : tous les tests passent");
