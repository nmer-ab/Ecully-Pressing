// Lancer : npm test (Node ≥ 22.18 lit le TypeScript directement)
import assert from "node:assert/strict";
import { creerStockageDemo } from "./demo.ts";

const demo = creerStockageDemo(2);
assert.deepEqual(demo.creer("2026-12-05", "12:30"), { numero: "DEMO-0001" });
assert.deepEqual(demo.complets("2026-12-05"), []);
assert.deepEqual(demo.creer("2026-12-05", "12:30"), { numero: "DEMO-0002" });
// 3e dépôt sur le même créneau : refusé, le compteur n'avance pas
assert.deepEqual(demo.creer("2026-12-05", "12:30"), { complet: true });
assert.deepEqual(demo.complets("2026-12-05"), ["12:30"]);
// autre créneau ou autre jour : libre
assert.deepEqual(demo.creer("2026-12-05", "12:00"), { numero: "DEMO-0003" });
assert.deepEqual(demo.complets("2026-12-08"), []);

console.log("demo : tous les tests passent");
