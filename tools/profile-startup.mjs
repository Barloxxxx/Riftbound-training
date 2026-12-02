// Profil du démarrage par fichier source (dev.html : un fichier = un script).
//   node tools/build.mjs --dev && node tools/profile-startup.mjs
// Affiche le temps CPU (ms, CPU ralenti ×4 comme un téléphone) passé dans chaque fichier pendant le chargement.
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const server = await startStaticServer({ root: ROOT, fallback: path.join(ROOT, "pwa") });
const b = await launch();
const p = b.page;
await p.send("Profiler.enable");
await p.send("Profiler.setSamplingInterval", { interval: 200 });
await p.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU || 4) });
await p.send("Profiler.start");
await p.goto(server.url + "dev.html", { settle: 2500 });
const { profile } = await p.send("Profiler.stop");

// temps propre de chaque nœud = nombre d'échantillons × intervalle moyen
const byId = new Map(profile.nodes.map(n => [n.id, n]));
const counts = new Map();
for (const id of profile.samples) counts.set(id, (counts.get(id) || 0) + 1);
const totalMs = (profile.endTime - profile.startTime) / 1000;
const perSample = totalMs / profile.samples.length;
const perFile = new Map();
for (const [id, c] of counts) {
  const n = byId.get(id); const url = n.callFrame.url;
  const key = url ? url.replace(server.url, "").replace(/\?.*$/, "") : `(${n.callFrame.functionName || "natif"})`;
  perFile.set(key, (perFile.get(key) || 0) + c * perSample);
}
const rows = [...perFile].sort((a, b) => b[1] - a[1]);
const js = rows.filter(([k]) => k.startsWith("src/")).reduce((a, [, v]) => a + v, 0);
console.log(`Total profilé ${Math.round(totalMs)} ms, dont ${Math.round(js)} ms dans les fichiers du jeu :`);
for (const [k, v] of rows.slice(0, 30)) console.log(`${String(Math.round(v)).padStart(6)} ms  ${k}`);
await b.close(); await server.close();
