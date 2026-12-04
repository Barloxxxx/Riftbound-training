// Capture d'écran de contrôle : unités équipées sur le plateau (téléphone et ordinateur).
//   node tools/capture-equipements.mjs [dossier de sortie]
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = process.argv[2] || path.join(ROOT, "captures");
fs.mkdirSync(OUT, { recursive: true });
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const browser = await launch({ blockNetwork: false });
const { page } = browser;
const SETUP = `(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){}
  try{closeModal()}catch(e){}
  newGame('m_ornn','m_evelynn');
  for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,700));const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Je commence|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();}
  const u=mkUnit('o052','P',true);u.gear=[{gid:8001,k:'bfsword'},{gid:8002,k:'doran'}];G.bfs[0].units.push(u);
  const u2=mkUnit('o210','P',true);u2.gear=[{gid:8003,k:'boots'}];G.P.base.push(u2);
  const e=mkUnit('o052','O',true);e.gear=[{gid:8004,k:'edge'}];G.bfs[0].units.push(e);
  render();await new Promise(r=>setTimeout(r,2500));return document.querySelectorAll('.rb-geartab').length;})()`;
for (const [name, w, h, mobile] of [["telephone", 375, 812, true], ["ordinateur", 1366, 800, false]]) {
  await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile });
  await page.goto(server.url + "index.html");
  const n = await page.eval(SETUP);
  const shot = await page.send("Page.captureScreenshot", { format: "png" });
  const file = path.join(OUT, `equipements-${name}.png`);
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  console.log(name, n, "onglets d'équipement ->", file);
  if (!mobile) {
    // survol de l'unité équipée de deux objets : l'aperçu doit lister les équipements
    const g = await page.eval(`(async()=>{const b=[...document.querySelectorAll('.unit.rb-g2')][0];b.scrollIntoView({block:'center'});
      await new Promise(r=>setTimeout(r,300));b.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));await new Promise(r=>setTimeout(r,900));
      return document.querySelectorAll('#cardzoom .rb-gzi').length;})()`);
    const s2 = await page.send("Page.captureScreenshot", { format: "png" });
    const f2 = path.join(OUT, "equipements-survol.png");
    fs.writeFileSync(f2, Buffer.from(s2.data, "base64"));
    console.log("survol", g, "équipements dans l'aperçu ->", f2);
  }
}
await browser.close(); await server.close();
