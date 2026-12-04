// Capture image par image d'un combat (contrôle visuel des animations).
//   node tools/capture-combat.mjs [dossier] [apparence classic|neon|grim] [pc|tel]
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = process.argv[2] || path.join(ROOT, "captures");
const TH = process.argv[3] || "classic", DEV = process.argv[4] || "pc";
fs.mkdirSync(OUT, { recursive: true });
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const browser = await launch({ blockNetwork: false });
const { page } = browser;
const [w, h, mob] = DEV === "tel" ? [390, 844, true] : [1366, 800, false];
await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
await page.goto(server.url + "index.html");
await page.eval(`(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){}
  setTheme(${JSON.stringify(TH)});try{closeModal()}catch(e){};newGame('m_ornn','m_evelynn');
  for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,600));const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Je commence|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();}
  const bf=G.bfs[0];bf.units=[];bf.ctrl="O";
  const a1=mkUnit('o052','P',true);a1.gear=[{gid:8001,k:'bfsword'}];const a2=mkUnit('o210','P',true);
  const d1=mkUnit('o052','O',true),d2=mkUnit('o210','O',true);bf.units.push(a1,a2,d1,d2);
  G.combat={b:0,att:'P',done:()=>{},aiActs:0};render();await new Promise(r=>setTimeout(r,800));
  window.__cfx=resolveCombat();return 1;})()`);
const t0 = Date.now();
for (const ms of [250, 520, 640, 900, 1300, 1700, 2100, 2600]) {
  const wait = ms - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const s = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
  fs.writeFileSync(path.join(OUT, `combat-${TH}-${DEV}-${String(ms).padStart(4, "0")}.jpg`), Buffer.from(s.data, "base64"));
}
await page.eval("(async()=>{await window.__cfx;return G.log.slice(0,3).map(x=>x.t)})()").then(l => console.log(l));
console.log("erreurs :", page.errors);
await browser.close(); await server.close();
