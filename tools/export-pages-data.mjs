// Données des pages de decks (site statique) : les decks méta de toutes les Légendes, du mieux classé au moins bien classé, extraits du jeu dans Chrome.
//   node tools/build.mjs && node tools/export-pages-data.mjs   → src/data/pages_decks.json (à commiter)
// Le build (tools/build.mjs → tools/pages.mjs) fabrique les pages à partir de ce fichier, sans navigateur.
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const server = await startStaticServer({ root: path.join(ROOT, "dist") });
const b = await launch();
await b.page.goto(server.url + "index.html");
const data = await b.page.eval(`(()=>{
  const thumb=(u,w)=>typeof imgThumb==="function"?imgThumb(u,w):u;
  const keys=Object.keys(DECKS).filter(k=>DECKS[k].meta).sort((a,b)=>deckRank(a)-deckRank(b));
  return keys.map(k=>{const D=DECKS[k];
    const card=(ck,n)=>({name:C[ck].name,n,type:C[ck].type,cost:C[ck].e,img:thumb(cardImg(ck),240)});
    const list=Object.entries(D.list||{}).map(([ck,n])=>card(ck,n)).sort((a,b)=>(a.cost??0)-(b.cost??0)||a.name.localeCompare(b.name));
    return {key:k,legend:D.legend,title:D.title,legendName:D.legendName,arch:D.arch||"",style:D.style||"",
      howTo:D.howTo||[],strong:D.strong||[],weak:D.weak||[],source:D.source||(typeof META_RAW!=="undefined"&&META_RAW[D.legend]&&META_RAW[D.legend].src)||"",
      legendImg:thumb(imgURL(LEGEND_IMG[D.legend]),400),
      champ:D.champ&&C[D.champ]?card(D.champ,1):null,
      runes:Object.entries(D.runes||{}).map(([d,n])=>({dom:DOMLABEL[d]||d,n})),
      bfs:(D.bfs||[]).map(x=>BFS[x]?{name:BFS[x].name,eff:BFS[x].effFR||BFS[x].eff}:{name:x,eff:""}),
      list};});})()`);
await b.close(); await server.close();
const out = path.join(ROOT, "src/data/pages_decks.json");
fs.writeFileSync(out, JSON.stringify(data, null, 1) + "\n");
console.log(`${data.length} decks → ${path.relative(ROOT, out)} : ${data.map(d => d.title).join(", ")}`);
