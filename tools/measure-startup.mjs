// Mesure le démarrage du site dans Chrome (sans interface).
//   node tools/measure-startup.mjs            -> dist/ ; PC puis téléphone simulé (CPU ÷4, réseau 4G)
//   node tools/measure-startup.mjs archive/legacy-builds/index.html
// Pour chaque profil : 1re visite (rien en cache) puis visite suivante (cache du navigateur / service worker).
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const target = process.argv[2] ? path.resolve(ROOT, process.argv[2]) : path.join(ROOT, "dist", "index.html");
const RUNS = Number(process.env.RUNS || 3);
const PROFILES = [
  { name: "PC", cpu: 1, net: null },
  // 4G « correcte » : 9 Mbit/s, 60 ms de latence
  { name: "téléphone", cpu: 4, net: { latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 } },
];

const server = await startStaticServer({ root: path.dirname(target), fallback: path.join(ROOT, "pwa") });
const url = server.url + path.basename(target);

async function visit(page) {
  const t0 = Date.now();
  await page.goto(url, { settle: 0 });
  // « prêt » = le script du jeu a fini de s'exécuter (dernière ligne de tricky.js : exportAllDecks défini)
  for (let i = 0; i < 400; i++) {
    if (await page.eval("typeof exportAllDecks==='function'&&typeof DECKS==='object'")) break;
    await page.sleep(25);
  }
  const wall = Date.now() - t0;
  const nav = await page.eval(`(()=>{const n=performance.getEntriesByType('navigation')[0];
    const res=performance.getEntriesByType('resource');
    return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),
      html:Math.round(n.transferSize/1024),js:Math.round(res.filter(r=>/\\.js/.test(r.name)).reduce((a,r)=>a+r.transferSize,0)/1024)};})()`);
  const m = Object.fromEntries((await page.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
  return { wall, ...nav, scriptMs: Math.round(m.ScriptDuration * 1000), heapMB: Math.round(m.JSHeapUsedSize / 1048576) };
}

const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const p of PROFILES) {
  const first = [], repeat = [];
  for (let r = 0; r < RUNS; r++) {
    const b = await launch({ blockNetwork: true });
    await b.page.send("Performance.enable");
    await b.page.send("Network.enable");
    if (p.cpu > 1) await b.page.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
    if (p.net) await b.page.send("Network.emulateNetworkConditions", { offline: false, ...p.net });
    first.push(await visit(b.page));
    await b.page.sleep(1500); // laisse le service worker s'installer
    repeat.push(await visit(b.page));
    await b.close();
  }
  const summary = runs => Object.fromEntries(Object.keys(runs[0]).map(k => [k, median(runs.map(x => x[k]))]));
  console.log(`\n${p.name} — 1re visite :`, summary(first));
  console.log(`${p.name} — visite suivante :`, summary(repeat));
}
console.log("\nwall = jusqu'au jeu prêt (ms) ; dcl/load = événements de la page (ms) ; html/js = Ko transférés ;");
console.log("scriptMs = temps d'exécution JS cumulé (ms) ; heapMB = mémoire JS utilisée.");
await server.close();
