// Partie automatique en taille téléphone pour repérer un blocage : le joueur passe la main / finit son tour,
// joue parfois une unité, et le bot joue normalement (animations complètes). Signale si plus rien n'avance.
//   node tools/autoplay-mobile.mjs [secondes] [deckJoueur] [deckBot]
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SECS = +(process.argv[2] || 150), PK = process.argv[3] || "m_azir", OK = process.argv[4] || "m_evelynn";
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const browser = await launch({ blockNetwork: false });
const { page } = browser;
await page.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
await page.goto(server.url + "index.html");
await page.eval(`(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){};try{closeModal()}catch(e){};newGame(${JSON.stringify(PK)},${JSON.stringify(OK)});return 1})()`);
const t0 = Date.now(); let last = "", same = 0, report = [];
while (Date.now() - t0 < SECS * 1000) {
  await new Promise(r => setTimeout(r, 1500));
  const st = await page.eval(`(()=>{try{
    const vis=b=>b&&b.offsetParent&&!b.disabled&&getComputedStyle(b).visibility!=="hidden";
    const top=b=>{const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e&&(e===b||b.contains(e))?"ok":(e?(e.id||e.className||e.tagName):"rien");};
    const btns=[...document.querySelectorAll("button")].filter(vis);
    const want=[/Je commence/,/Continuer/,/Garder cette main/,/J'ai fini/,/Passer/,/Valider/,/^OK$/,/Confirmer/,/Rejouer/];
    let clicked="";
    if(G&&G.choose&&G.choose.kind==="unit"){const u=allUnits().find(x=>{try{return G.choose.filter(x)}catch(e){return false}});const el=u&&document.querySelector('.unit[data-u="'+u.uid+'"]');if(el){clicked="cible:"+top(el);el.click();}}
    if(!clicked&&G&&G.choose&&G.choose.kind==="bf"){const el=document.querySelector("[data-bfpick],[data-dest]");if(el){clicked="champ";el.click();}}
    if(!clicked)for(const re of want){const b=btns.find(b=>re.test(b.textContent.trim()));if(b){clicked=b.textContent.trim().slice(0,25)+":"+top(b);b.click();break;}}
    // fenêtres : options de jeu, paiement automatique
    if(!clicked){const o=["#payOk","#mok","[data-opt]","#payAuto"].map(s=>[...document.querySelectorAll(s)].find(vis)).find(Boolean);if(o){clicked="fenêtre:"+(o.id||o.textContent.trim().slice(0,20))+":"+top(o);o.click();}}
    // ton tour : jouer une carte de la main, sinon envoyer une unité prête sur un champ, sinon finir
    window.__ap=window.__ap||{t:-1,n:0};
    if(!clicked&&G&&G.active==="P"&&G.phase==="action"&&!G.combat&&!G.choose&&!G.pay&&!G.busy){
      if(window.__ap.t!==G.turnNo){window.__ap={t:G.turnNo,n:0};}
      const ap=window.__ap;ap.n++;
      const hand=[...document.querySelectorAll("#hand [data-h]")];
      if(ap.n<=3&&hand.length){const c=hand[ap.n%hand.length];clicked="main:"+top(c);c.click();}
      else if(ap.n<=5){const u=[...document.querySelectorAll("#pbase .unit[data-u]")].find(e=>!e.classList.contains("ex"));
        if(u){u.click();const d=[...document.querySelectorAll("[data-dest]")].find(vis);clicked="bouge:"+top(u)+(d?"→champ":"");if(d)d.click();}}
      if(!clicked){const b=btns.find(b=>/Finir mon tour/.test(b.textContent));if(b){clicked="fin:"+top(b);b.click();}}
    }
    const blockers=[...document.querySelectorAll(".rbc-stage,.cfx-res,#mzoom.show,.modal.show,#mcb.on")].map(e=>e.className||e.id);
    return {turn:G&&G.turnNo,act:G&&G.active,phase:G&&G.phase,combat:!!(G&&G.combat),choose:G&&G.choose?G.choose.kind:null,pay:!!(G&&G.pay),busy:!!(G&&G.busy),over:!!(G&&G.over),score:G?[G.P.score,G.O.score]:null,clicked,blockers,log:G?G.log.slice(0,2).map(x=>x.t.slice(0,70)):[]};
  }catch(e){return {err:String(e)}}})()`);
  const key = JSON.stringify([st.turn, st.act, st.combat, st.choose, st.pay, st.busy, st.score, st.log]);
  if (key === last) same++; else same = 0; last = key;
  report.push(st); console.log(((Date.now()-t0)/1000).toFixed(0)+"s", st.turn, st.act, st.phase, st.combat?"COMBAT":"", st.choose||"", st.busy?"busy":"", st.clicked, (st.log||[])[0]);
  if (same >= 8) { console.log("BLOQUÉ :", JSON.stringify(st, null, 1)); break; }
  if (st.over) { console.log("partie finie", st.score); break; }
}
console.log("dernier état :", JSON.stringify(report[report.length - 1]));
console.log("erreurs :", page.errors.slice(0, 5));
const s = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
fs.writeFileSync(path.join(process.env.TEMP || ".", "autoplay-mobile.jpg"), Buffer.from(s.data, "base64"));
await browser.close(); await server.close();
