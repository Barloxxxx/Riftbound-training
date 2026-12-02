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

const server = await startStaticServer({ root: path.dirname(target), fallback: path.join(ROOT, "pwa"), cache: "netlify", host: "localhost" });
const url = server.url + path.basename(target);
const SW = process.env.SW !== "0"; // SW=0 : visite suivante avec le seul cache HTTP (service worker non attendu)

async function visit(page) {
  const b0 = server.stats.bytes;
  const t0 = Date.now();
  await page.goto(url, { settle: 0 });
  // « prêt » = le script du jeu a fini de s'exécuter (dernière ligne de tricky.js : exportAllDecks défini)
  for (let i = 0; i < 400; i++) {
    try { if (await page.eval("typeof exportAllDecks==='function'&&typeof DECKS==='object'")) break; } catch {}
    await page.sleep(25);
  }
  const wall = Date.now() - t0;
  const nav = await page.eval(`(()=>{const n=performance.getEntriesByType('navigation')[0];
    return {dcl:Math.round(n.domContentLoadedEventEnd)};})()`);
  const m = Object.fromEntries((await page.send("Performance.getMetrics")).metrics.map(x => [x.name, x.value]));
  return { wall, ...nav, downloadKo: Math.round((server.stats.bytes - b0) / 1024), scriptMs: Math.round(m.ScriptDuration * 1000) };
}

const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const p of PROFILES) {
  const first = [], repeat = [], third = [];
  for (let r = 0; r < RUNS; r++) {
    const b = await launch({ blockNetwork: true });
    await b.page.send("Performance.enable");
    await b.page.send("Network.enable");
    if (p.cpu > 1) await b.page.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
    if (p.net) await b.page.send("Network.emulateNetworkConditions", { offline: false, ...p.net });
    first.push(await visit(b.page));
    // attend que le service worker contrôle la page (le jeu recharge la page à sa 1re activation)
    let controlled = false;
    for (let i = 0; SW && i < 200 && !controlled; i++) {
      await b.page.sleep(100);
      try { controlled = await b.page.eval("!!(navigator.serviceWorker&&navigator.serviceWorker.controller)&&typeof exportAllDecks==='function'"); } catch {}
    }
    if (SW && !controlled) console.warn("  (service worker non actif)");
    await b.page.sleep(500);
    repeat.push({ ...(await visit(b.page)), sw: controlled ? 1 : 0 });
    await b.page.sleep(500);
    third.push(await visit(b.page)); // Chrome réutilise alors le code compilé (scripts externes seulement)
    await b.close();
  }
  const summary = runs => Object.fromEntries(Object.keys(runs[0]).map(k => [k, median(runs.map(x => x[k]))]));
  console.log(`\n${p.name} — 1re visite :`, summary(first));
  console.log(`${p.name} — visite suivante :`, summary(repeat));
  console.log(`${p.name} — 3e visite :`, summary(third));
}
console.log("\nwall = jusqu'au jeu prêt (ms) ; dcl = page analysée (ms) ; downloadKo = Ko téléchargés depuis le serveur ;");
console.log("scriptMs = temps d'exécution JS (ms) ; sw = 1 si le service worker contrôlait la visite suivante.");
await server.close();
