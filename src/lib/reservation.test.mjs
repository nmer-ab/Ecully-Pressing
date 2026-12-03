// Lancer : npm test (Node ≥ 22.18 lit le TypeScript directement)
import assert from "node:assert/strict";
import {
  countOf,
  isClosed,
  isEmail,
  isMobileFr,
  nextDays,
  slotsFor,
  totalOf,
} from "./reservation.ts";

const samedi = new Date(2026, 11, 5);
const dimanche = new Date(2026, 11, 6);
const lundi = new Date(2026, 11, 7);
const mardi = new Date(2026, 11, 8);
assert.deepEqual([samedi, dimanche, lundi, mardi].map((d) => d.getDay()), [6, 0, 1, 2]);

const avant = new Date(2026, 11, 1, 12, 0);
const sam = slotsFor(samedi, avant);
assert.equal(sam[0], "08:00");
assert.equal(sam.at(-1), "12:30");
assert.equal(sam.length, 10);

const mar = slotsFor(mardi, avant);
assert.equal(mar.at(-1), "18:00");
assert.equal(mar.length, 21);

assert.deepEqual(slotsFor(dimanche, avant), []);
assert.deepEqual(slotsFor(lundi, avant), []);
assert.ok(isClosed(dimanche) && isClosed(lundi) && !isClosed(mardi));

// Aujourd'hui : créneaux passés masqués
assert.deepEqual(slotsFor(mardi, new Date(2026, 11, 8, 17, 40)), ["18:00"]);
assert.deepEqual(slotsFor(mardi, new Date(2026, 11, 8, 18, 0)), []);
assert.equal(slotsFor(mardi, new Date(2026, 11, 8, 9, 0))[0], "09:30");

const jours = nextDays(new Date(2026, 11, 30), 14);
assert.equal(jours.length, 14);
assert.equal(jours[2].getFullYear(), 2027); // passage d'année

for (const ok of ["0612345678", "06 12 34 56 78", "07.12.34.56.78", "+33 6 12 34 56 78", "+33712345678"])
  assert.ok(isMobileFr(ok), ok);
for (const ko of ["", "01 23 45 67 89", "061234567", "06123456789", "+33 1 23 45 67 89", "06 12 34 56 7a"])
  assert.ok(!isMobileFr(ko), ko);

assert.ok(isEmail("nom@exemple.fr"));
for (const ko of ["", "nom", "nom@exemple", "nom @exemple.fr", "@exemple.fr"]) assert.ok(!isEmail(ko), ko);

const items = [
  { cle: "vetements:Chemise", prix: 5.3 },
  { cle: "vetements:Costume", prix: 18.8 },
];
const articles = { "vetements:Chemise": 2, "vetements:Costume": 1, Inconnu: 4 };
assert.equal(totalOf(articles, items), 29.4);
assert.equal(countOf(articles, items), 3);

console.log("reservation : tous les tests passent");
