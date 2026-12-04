// Capture image par image d'un sort joué par le bot (carte au centre, flèche, effet).
//   node tools/capture-sorts.mjs [dossier] [pc|tel] [effet : stun|dmg|buff]
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = process.argv[2] || path.join(ROOT, "captures");
const DEV = process.argv[3] || "pc", FX = process.argv[4] || "dmg";
fs.mkdirSync(OUT, { recursive: true });
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const browser = await launch({ blockNetwork: false });
const { page } = browser;
const [w, h, mob] = DEV === "tel" ? [390, 844, true] : [1366, 800, false];
await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: mob });
await page.goto(server.url + "index.html");
const info = await page.eval(`(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){}
  try{closeModal()}catch(e){};newGame('m_ornn','m_evelynn');
  for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,600));const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Je commence|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();}
  const bf=G.bfs[0];bf.units=[];const t=mkUnit('o052','P',true);const t2=mkUnit('o210','P',true);const e1=mkUnit('o210','O',true);bf.units.push(t,t2,e1);render();
  const want=${JSON.stringify(FX)};
  const txt=k=>(C[k].text||"").toLowerCase();
  const pick=Object.keys(C).filter(k=>C[k].type==="spell"&&C[k].set&&!C[k].token&&FX[k]&&FX[k].tg&&FX[k].tg.length===1&&(FX[k].tg[0].who==="any"||FX[k].tg[0].who===(want==="buff"?"friendly":"enemy")));
  const k=({dmg:"hextech",stun:"backoff",buff:"disc",debuff:"smoke"})[want];
  if(!k)return {err:"pas de carte",n:pick.length};
  G.P.hand=G.P.hand.filter(x=>C[x].speed!=='counter');G.active='O';G.O.hand.push(k);G.O.runes=Array.from({length:6},()=>({dom:C[k].dom,ready:true}));G.O.pool={e:0,p:{}};const T=[want==="buff"?e1:t];
  window.__p=playCard('O',k,{from:'hand',T});return {k,name:nm(k),text:C[k].text};})()`);
console.log(info);
const t0 = Date.now();
for (const ms of (process.env.FRAMES || "150,380,700,1100,1500,1750,2000,2400").split(",").map(Number)) {
  const wait = ms - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  const s = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
  fs.writeFileSync(path.join(OUT, `sort-${FX}-${DEV}-${String(ms).padStart(4, "0")}.jpg`), Buffer.from(s.data, "base64"));
}
console.log("erreurs :", page.errors);
await browser.close(); await server.close();
