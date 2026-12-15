// Contrôle des guides de decks : chaque carte citée dans le texte affiché (style, plan de jeu, conseils, forces, faiblesses)
// doit être dans la liste du deck (ou être sa Légende / son champion / un jeton / un champ de bataille).
//   node tools/build.mjs && node tools/check-guides.mjs        (code de sortie 1 si une carte manque)
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const server = await startStaticServer({ root: path.join(ROOT, "dist") });
const b = await launch();
await b.page.goto(server.url + "index.html");
const res = await b.page.eval(`(()=>{
  const names={}; for(const k in C){ const n=(C[k].name||"").trim(); if(n.length<4||C[k].token) continue; (names[n]=names[n]||[]).push(k); }
  const legBases=new Set(Object.values(LEGS).map(L=>(L.name||"").split(",")[0]));
  for(const k in C){ const n=(C[k].name||""); if(C[k].token||C[k].type!=="unit"||!n.includes(",")) continue; const bn=n.split(",")[0].trim(); if(bn.length>=3) (names[bn]=names[bn]||[]).push(k); }
  const sorted=Object.keys(names).sort((a,b)=>b.length-a.length);
  const out=[];
  for(const dk in DECKS){ const D=DECKS[dk]; if(!D.meta) continue;
    const inDeck=new Set([...Object.keys(D.list||{}),D.champ,...(D.bfs||[])].map(k=>C[k]&&C[k].name).filter(Boolean));
    const legName=(D.legendName||"").split(",")[0];
    const CB=(typeof COMBOS!=="undefined"&&COMBOS[D.legend])||{};
    const fields={style:[D.style],howTo:D.howTo,strong:D.strong,weak:D.weak,plan:[CB.plan||""]}; // mulligan et combos pas à pas ne sont affichés nulle part : non contrôlés
    for(const f in fields) for(const t of fields[f]||[]){ let txt=" "+t+" ";
      for(const n of sorted){ const re=new RegExp("(^|[^A-Za-z'])"+n.replace(/[.*+?^\${}()|[\\]\\\\]/g,"\\\\$&")+"(?![A-Za-z])");
        if(!re.test(txt)) continue; txt=txt.replace(re,"$1#");
        if(inDeck.has(n)||[...inDeck].some(x=>x.split(",")[0]===n)) continue;
        const base=n.split(",")[0];
        if(base===legName||[...inDeck].some(x=>x.split(",")[0]===base)) continue; // la Légende ou une autre version du champion
        out.push({deck:dk,field:f,card:n}); } } }
  return out; })()`);
await b.close(); await server.close();
if (!res.length) { console.log("OK : toutes les cartes citées dans les guides sont dans les listes."); process.exit(0); }
const by = {}; for (const r of res) (by[r.deck] = by[r.deck] || new Set()).add(r.card + " (" + r.field + ")");
for (const d in by) console.log(d + " : " + [...by[d]].join(", "));
console.log(`\n${res.length} carte(s) citée(s) absente(s) des listes, dans ${Object.keys(by).length} deck(s).`);
process.exit(1);
