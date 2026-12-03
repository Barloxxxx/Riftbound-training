// Audit du bot : en parties bot contre bot sur les 54 decks méta, compte pour chaque carte / capacité combien de
// fois le bot POUVAIT s'en servir (en main et payable au début de son tour, capacité utilisable) et combien de fois
// il s'en est servi. Résultat : docs/BOT-AUDIT.md (cartes jamais ou presque jamais utilisées, pondérées par leur
// présence dans les decks méta).
//   node tools/bot-audit.mjs            (RB_AUDIT_PER=3 adversaires par deck, RB_AUDIT_LVL=3 niveau du bot)
import fs from "node:fs";
import { openGame } from "../tests/e2e/lib/harness.mjs";

const PER = Number(process.env.RB_AUDIT_PER || 3), LVL = Number(process.env.RB_AUDIT_LVL || 3);
const game = await openGame(); const page = game.page;
await page.eval(`(()=>{
  const A=window.AUD={seen:{},played:{},legSeen:{},legUsed:{},actSeen:{},actUsed:{},gactSeen:{},gactUsed:{},turns:0};
  const inc=(o,k)=>{o[k]=(o[k]||0)+1;};
  const wrapRun=(obj,key,id)=>{if(!obj||typeof obj.run!=="function"||obj.__aud)return;const r=obj.run;obj.run=function(){inc(A[key],id);return r.apply(this,arguments);};obj.__aud=1;};
  for(const k of Object.keys(FX)){const f=FX[k];if(!f)continue;
    if(Array.isArray(f.acts))f.acts.forEach((a,i)=>wrapRun(a,"actUsed",k+"#"+i));
    if(f.gact)wrapRun(f.gact,"gactUsed",k);}
  for(const k of Object.keys(LEGS)){const L=LEGS[k];if(L&&L.act)wrapRun(L.act,"legUsed",k);}
  const _ap=afterPlayed;afterPlayed=function(s,k){inc(A.played,k);return _ap.apply(this,arguments);}; // toutes les cartes jouées, y compris Defy (fenêtre de contre)
  const _run=runAI;runAI=async function(){try{A.turns++;const O=G.O;
    for(const k of new Set(O.hand)){if(!C[k])continue;try{if(canPay("O",costOf(k,"O"),C[k].type==="spell"))inc(A.seen,k);}catch(e){}}
    if(O.champ&&!O.hand.includes(O.champ)){try{if(canPay("O",costOf(O.champ,"O"),false))inc(A.seen,O.champ);}catch(e){}}
    const lk=legendOf("O"),L=LEGS[lk];
    try{if(L&&L.act&&O.legendReady&&L.act.can("O")&&canPay("O",L.act.cost||{e:0,p:{}},false))inc(A.legSeen,lk);}catch(e){}
    for(const u of unitsOf("O")){const a=FX[u.k]&&FX[u.k].acts;if(Array.isArray(a))a.forEach((x,i)=>{try{if(x.can&&x.can(u,"O"))inc(A.actSeen,u.k+"#"+i);}catch(e){}});}
    for(const g of gearOf("O")){const a=FX[g.k]&&FX[g.k].gact;try{if(a&&a.can&&a.can(g,"O"))inc(A.gactSeen,g.k);}catch(e){}}
  }catch(e){}return _run.apply(this,arguments);};
  return 1;})()`);
const keys = await page.eval("Object.keys(DECKS).filter(k=>DECKS[k].meta)");
let n = 0, errs = 0; const t0 = Date.now();
for (let i = 0; i < keys.length; i++) for (let r = 1; r <= PER; r++) {
  const k = keys[i], o = keys[(i * 7 + r * 5) % keys.length];
  const res = await page.eval(`runSimulation(${JSON.stringify(k)},${JSON.stringify(o)},1,${LVL}).then(R=>R.map(x=>x.err||null))`, { timeout: 180000 });
  n++; if (res[0]) errs++;
  if (n % 20 === 0) console.log(`${n} parties (${Math.round((Date.now() - t0) / 1000)} s)`);
}
const R = await page.eval(`(()=>{const A=AUD;const meta=Object.keys(DECKS).filter(k=>DECKS[k].meta);const cnt={},decks={},legDecks={};
  for(const d of meta){const D=DECKS[d];for(const [k,v] of Object.entries(D.list||{})){cnt[k]=(cnt[k]||0)+v;(decks[k]=decks[k]||[]).push(D.title);}if(D.champ){cnt[D.champ]=(cnt[D.champ]||0)+1;(decks[D.champ]=decks[D.champ]||[]).push(D.title);}if(D.legend)(legDecks[D.legend]=legDecks[D.legend]||[]).push(D.title);}
  const nm_=k=>C[k]?C[k].name:k,ty=k=>C[k]?C[k].type:"?";
  return {A,cards:Object.keys(cnt).map(k=>({k,name:nm_(k),type:ty(k),speed:C[k]&&C[k].speed||"",aiMain:!!(FX[k]&&FX[k].aiMain),hyp:!!(FX[k]&&FX[k].hyp),copies:cnt[k],decks:[...new Set(decks[k])].slice(0,4),seen:A.seen[k]||0,played:A.played[k]||0})),
    legs:Object.keys(LEGS).map(k=>({k,name:LEGS[k].name,decks:legDecks[k]||[],seen:A.legSeen[k]||0,used:A.legUsed[k]||0,has:!!LEGS[k].act})),
    acts:Object.keys(A.actSeen).map(id=>({id,name:nm_(id.split("#")[0])+" (capacité "+(+id.split("#")[1]+1)+")",label:(FX[id.split("#")[0]].acts[+id.split("#")[1]]||{}).label||"",seen:A.actSeen[id],used:A.actUsed[id]||0})),
    gacts:Object.keys(A.gactSeen).map(k=>({k,name:nm_(k),seen:A.gactSeen[k],used:A.gactUsed[k]||0}))};})()`);
await game.close();

const rate = x => x.seen ? Math.round(100 * (x.played ?? x.used) / x.seen) : 0;
const never = R.cards.filter(c => c.seen >= 3 && c.played === 0).sort((a, b) => b.copies - a.copies || b.seen - a.seen);
const rare = R.cards.filter(c => c.seen >= 6 && c.played > 0 && c.played / c.seen < 0.1).sort((a, b) => b.copies - a.copies);
const legNever = R.legs.filter(l => l.has && l.decks.length && l.used === 0).sort((a, b) => b.seen - a.seen);
const actNever = R.acts.filter(a => a.seen >= 3 && a.used === 0).sort((a, b) => b.seen - a.seen);
const gNever = R.gacts.filter(a => a.seen >= 3 && a.used === 0).sort((a, b) => b.seen - a.seen);
const how = c => c.type !== "spell" ? "" : [c.aiMain ? "tour" : "", c.hyp ? "combat" : "", c.speed === "counter" ? "contre" : ""].filter(Boolean).join("+") || "aucune";
const row = c => `| ${c.name} | ${c.type}${c.speed ? " (" + c.speed + ")" : ""} | ${how(c)} | ${c.copies} | ${c.seen} | ${c.played} | ${c.decks.join(", ")} |`;
const md = [
  "# Audit du bot", "",
  `Généré par \`node tools/bot-audit.mjs\` : ${n} parties bot contre bot (niveau ${LVL}, ${PER} adversaires par deck méta), ${errs} en erreur, ${R.A.turns} tours du bot observés.`,
  "« Règle du bot » (sorts) : tour = le bot sait la jouer pendant son tour ; combat = en réaction pendant un combat ; aucune = il ne sait pas la jouer. « Pouvait » = la carte était en main et payable au début d'un tour du bot (ou la capacité utilisable). « Copies » = nombre d'exemplaires dans les 54 decks méta.", "",
  "## Cartes jamais jouées alors qu'il pouvait", "", "| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |", "|---|---|---|---|---|---|---|", ...never.map(row), "",
  "## Cartes presque jamais jouées (moins de 10 %)", "", "| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |", "|---|---|---|---|---|---|---|", ...rare.map(row), "",
  "## Légendes dont la capacité n'est jamais utilisée", "", "| Légende | Pouvait | Utilisée | Decks |", "|---|---|---|---|", ...legNever.map(l => `| ${l.name} | ${l.seen} | ${l.used} | ${l.decks.join(", ")} |`), "",
  "## Capacités d'unités jamais utilisées", "", "| Unité | Capacité | Pouvait | Utilisée |", "|---|---|---|---|", ...actNever.map(a => `| ${a.name} | ${a.label} | ${a.seen} | 0 |`), "",
  "## Capacités d'équipements jamais utilisées", "", "| Équipement | Pouvait | Utilisée |", "|---|---|---|", ...gNever.map(a => `| ${a.name} | ${a.seen} | 0 |`), "",
];
fs.writeFileSync("docs/BOT-AUDIT.md", md.join("\n"));
fs.writeFileSync("docs/bot-audit.json", JSON.stringify(R, null, 1));
console.log(`docs/BOT-AUDIT.md : ${never.length} cartes jamais jouées, ${rare.length} rarement, ${legNever.length} légendes, ${actNever.length} capacités d'unités, ${gNever.length} d'équipements (${n} parties, ${errs} erreurs)`);
