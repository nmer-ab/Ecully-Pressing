// Recopie le worker de maplibre-gl dans public/ pour qu'il soit servi à /maplibre-gl-worker.mjs.
// Lancé par npm (postinstall, predev, prebuild) : il suit toujours la version installée.
import { copyFileSync, existsSync } from "node:fs";

const source = "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs";
const cible = "public/maplibre-gl-worker.mjs";

if (!existsSync(source)) {
  console.error(`copier-worker-carte : ${source} introuvable (maplibre-gl est-il installé ?)`);
  process.exit(1);
}
copyFileSync(source, cible);
console.log(`copier-worker-carte : ${cible} à jour`);
