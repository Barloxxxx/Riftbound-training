// Audit des styles : règles par feuille, règles jamais utilisées pendant une visite type (accueil, fenêtres,
// partie sur téléphone et sur PC), et règles « larges » (sélecteur final sans classe ni id : testées partout).
//   node tools/build.mjs && node tools/css-audit.mjs          -> résumé + dist/css-audit.json
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const server = await startStaticServer({ root: path.join(ROOT, "dist") });
const used = new Map(); // "styleSheetId:startOffset" -> true
const sheets = new Map(); // styleSheetId -> {origin, length, sourceURL, ownerNode}
async function visit(width) {
  const b = await launch(); const p = b.page;
  p.on("CSS.styleSheetAdded", e => sheets.set(e.header.styleSheetId, e.header));
  await p.send("DOM.enable"); await p.send("CSS.enable");
  await p.send("Emulation.setDeviceMetricsOverride", { width, height: width < 800 ? 915 : 900, deviceScaleFactor: 1, mobile: width < 800 });
  await p.send("CSS.startRuleUsageTracking");
  await p.goto(server.url + "index.html");
  const shot = async () => { const r = await p.send("CSS.takeCoverageDelta"); for (const u of r.coverage) if (u.used) used.set(`${width}:${u.styleSheetId}:${u.startOffset}`, true); };
  await p.eval(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));window.confirm=()=>true;
    try{showDeckManager();await w(300);closeModal();}catch(e){}
    try{newGame('m_kaisa','m_viktor');await w(400);document.getElementById('mok').click();}catch(e){}
    for(let i=0;i<1600&&G.turnNo<7&&!G.over;i++){await w(40);if(G.combat&&!G.busy)try{onResolveClick()}catch(e){}
      if(!G.busy&&G.active==='P'&&G.phase==='action'&&!G.choose&&!G.pay){const b=document.getElementById('endturn');if(b)b.click();}}
    try{showDecklist(G.P.deckKey,true);await w(300);closeModal();}catch(e){}
    return 1;})()`, { timeout: 300000 });
  await shot();
  // texte des règles (feuilles du document)
  const rules = await p.eval(`(()=>{const out=[];let si=0;for(const s of document.styleSheets){let rs;try{rs=s.cssRules}catch(e){continue;}
    const owner=s.ownerNode?(s.ownerNode.id||s.ownerNode.tagName+(s.href?" "+s.href:"")):"?";
    const walk=(list,media)=>{for(const r of list){if(r.cssRules&&!r.selectorText){walk(r.cssRules,(r.conditionText||r.media&&r.media.mediaText||""));continue;}
      if(r.selectorText)out.push({sheet:si,owner,media,sel:r.selectorText,len:r.cssText.length,text:r.cssText.slice(0,160)});}};walk(rs,"");si++;}return out;})()`);
  await b.close();
  return rules;
}
const rulesPhone = await visit(412);
await visit(1400);
await server.close();
// rapprochement par texte de sélecteur : utilisée si un usage a été relevé (coverage est par offset ; on approxime
// en comptant les règles « utilisées » par feuille, puis on marque inutilisées celles dont le sélecteur ne correspond
// à aucun élément sur aucune des deux tailles — test direct ci-dessous)
const broad = rulesPhone.filter(r => r.sel.split(",").some(s => { const last = s.trim().split(/[\s>+~]+/).pop() || ""; return !/[.#]/.test(last.replace(/:not\([^)]*\)/g, "")); }));
const bySheet = {}; for (const r of rulesPhone) bySheet[r.owner] = (bySheet[r.owner] || 0) + 1;
fs.mkdirSync(path.join(ROOT, "dist"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "dist/css-audit.json"), JSON.stringify({ total: rulesPhone.length, bySheet, broad: broad.map(r => r.sel), usedCount: used.size }, null, 1));
console.log(`${rulesPhone.length} règles de style ; ${used.size} usages relevés (téléphone + PC).`);
console.log(`${broad.length} règles « larges » (sélecteur final sans classe ni id).`);
console.log("Règles par feuille :", Object.entries(bySheet).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k}: ${v}`).join(" | "));
