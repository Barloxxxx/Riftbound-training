// Mesure le temps de réflexion du bot sur un processeur ralenti (comme un téléphone).
//   node tools/mesure-bot.mjs [niveau 1-4] [ralentissement CPU, ex. 6] [tours du bot à mesurer]
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const LVL = +(process.argv[2] || 4), CPU = +(process.argv[3] || 6), TURNS = +(process.argv[4] || 2);
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const browser = await launch({ blockNetwork: false });
const { page } = browser;
await page.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.send("Emulation.setCPUThrottlingRate", { rate: CPU });
if (process.env.RM) await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await page.goto(server.url + "index.html");
await page.eval(`(async()=>{try{const P=${process.env.LSJ||"{}"};for(const k in P)localStorage.setItem(k,P[k]);}catch(e){};return 1})()`);
await page.goto(server.url + "index.html");
await page.eval(`(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){};try{closeModal()}catch(e){};AI_LEVEL=${LVL};newGame('m_kaisa','m_evelynn');return 1})()`);
const t0 = Date.now(); let botStart = null, n = 0, lastTurn = -1;
const times = [];
while (Date.now() - t0 < 600000 && n < TURNS) {
  await new Promise(r => setTimeout(r, 500));
  const st = await page.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&!b.disabled&&/Je commence|Je laisse|Continuer|Garder cette main|J'ai fini|Finir mon tour/.test(b.textContent));
    if(b&&G&&(G.active==="P"||!/Finir mon tour/.test(b.textContent)))b.click();
    return {turn:G&&G.turnNo,act:G&&G.active,phase:G&&G.phase,over:!!(G&&G.over)};})()`).catch(e => ({ err: String(e) }));
  if (st.err) { console.log("page bloquée (évaluation impossible)", st.err.slice(0, 80)); continue; }
  if (st.act === "O" && botStart === null && st.phase !== "mulligan") { botStart = Date.now(); lastTurn = st.turn; }
  if (botStart !== null && (st.act === "P" || st.turn !== lastTurn)) { const s = (Date.now() - botStart) / 1000; times.push(s); console.log(`tour du bot ${lastTurn} : ${s.toFixed(1)} s`); botStart = null; n++; }
  if (st.over) break;
}
if (botStart !== null) console.log(`tour du bot toujours en cours après ${((Date.now() - botStart) / 1000).toFixed(0)} s`);
console.log(`niveau ${LVL}, processeur ralenti x${CPU} :`, times.map(t => t.toFixed(1) + " s").join(", "), "erreurs :", page.errors.slice(0, 3));
await browser.close(); await server.close();
