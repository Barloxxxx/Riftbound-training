// Met à jour les decks de tournoi (META_RAW de src/legacy/meta_decks.js) à partir des listes relevées sur
// riftdecks.com (docs/riftdecks-meta.json : une entrée par Légende, voir docs/REPRISE.md pour la collecte).
// Chaque liste passe par l'importeur du jeu (importDeck) : mêmes noms de cartes, cartes absentes signalées.
//   node tools/import-meta.mjs            (après node tools/build.mjs)
//   node tools/import-meta.mjs --dry      (affiche seulement le bilan)
import fs from "node:fs";
import { openGame } from "../tests/e2e/lib/harness.mjs";

const DRY = process.argv.includes("--dry");
// docs/riftdecks-meta.txt : « clé ## place ## joueurs ## date ## filtre ## adresse ## joueur, place, tournoi ## SECTION 3x Carte / … || … »
const RAW = {};
for (const line of fs.readFileSync("docs/riftdecks-meta.txt", "utf8").split(/\r?\n/)) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [k, rank, pl, dt, tier, slug, desc, cards] = line.split(" ## ");
  const sec = {};
  for (const part of cards.split(" || ")) {
    const i = part.indexOf(" "), name = part.slice(0, i).toLowerCase();
    sec[name] = part.slice(i + 1).split(" / ").map(x => { const m = x.match(/^(\d+)x (.+)$/); return [+m[1], m[2]]; });
  }
  RAW[k] = { best: { rank: +rank, pl: +pl, dt, href: "/riftbound-metagame/deck-" + slug, row: "" }, tier, sec, desc: "decklist by " + desc };
}
const FILE = "src/legacy/meta_decks.js";
const src = fs.readFileSync(FILE, "utf8");
const start = src.indexOf("const META_RAW="), end = src.indexOf(";\n", start);
const OLD = JSON.parse(src.slice(start + "const META_RAW=".length, end));

const game = await openGame(); const page = game.page;
const res = await page.eval(`(()=>{const RAW=${JSON.stringify(RAW)};const out={};
  const lines=a=>(a||[]).map(([n,c])=>n+" "+c).join("\\n");
  for(const [k,v] of Object.entries(RAW)){if(!v.sec){out[k]={skip:true};continue;}const s=v.sec;
    const main=[...(s.unit||[]),...(s.spell||[]),...(s.gear||[])];
    const txt=["Legend:",lines(s.legend),"Champion:",lines(s.champion),"MainDeck:",lines(main),"Battlefields:",lines(s.battlefields),"Runes:",lines(s.runes),"Sideboard:",lines(s.sideboard)].join("\\n");
    let r;try{r=importDeck(txt);}catch(e){out[k]={err:String(e)};continue;}
    if(r.err||!r.deck){out[k]={err:r.err||"vide"};continue;}
    const d=r.deck, n=Object.values(d.list||{}).reduce((a,b)=>a+b,0), runes=Object.values(d.runes||{}).reduce((a,b)=>a+b,0);
    out[k]={legend:d.legend,champ:d.champ,list:d.list,runes:d.runes,bfs:d.bfs,unknown:r.unknown||[],n,runesN:runes,bfsN:(d.bfs||[]).length,problems:validateDeck(d)};}
  out.__names=Object.fromEntries([...Object.entries(C).map(([k,c])=>[k,c.name]),...Object.entries(BFS).map(([k,b])=>[k,b.name])]);
  return out;})()`);
const NAMES = res.__names; delete res.__names; const nmk = k => NAMES[k] || k;
await game.close();

const fr = r => r === 1 ? "1er" : r <= 8 && r >= 2 ? r + "e" : "top " + r;
const META = { ...OLD }; const report = [];
for (const [k, v] of Object.entries(res)) {
  const R = RAW[k];
  if (v.skip || v.err) { report.push(`${k} : inchangé (${v.err || "pas de liste trouvée"})`); continue; }
  if (v.legend !== k) { report.push(`${k} : inchangé (l'import a donné la Légende ${v.legend})`); continue; }
  const rec = (R.best.row.match(/\b(\d+-\d+-\d+)\b/) || [])[1];
  const place = +(((R.desc || "").match(/(\d+)(?:st|nd|rd|th) at /) || [])[1] || R.best.rank);
  const m = (R.desc || "").match(/decklist by (.+)\. \d+(?:st|nd|rd|th) at (.+?) on (\d{4}-\d{2}-\d{2})/);
  const player = m ? m[1] : "", event = m ? m[2].replace(/ by .*$/, "") : "", date = m ? m[3] : R.best.dt;
  const srcTxt = `${event || "Tournoi"} (${date}) — ${fr(place)}${player ? ", " + player : ""}${rec ? ", " + rec : ""}, ${R.best.pl} joueurs (riftdecks.com)`;
  const notes = [];
  // Cartes ou champs pas encore programmés : on garde un deck complet, et la fiche le signale.
  const list = { ...v.list }; let n = v.n;
  const missCards = v.unknown.filter(x => !/\(champ de bataille\)|\(champion\)/.test(x));
  const added = [];
  while (n < 39) {
    const k2 = Object.entries(list).filter(([, c]) => c < 3).sort((a, b) => b[1] - a[1])[0];
    if (!k2) break; list[k2[0]]++; n++; added.push(k2[0]);
  }
  if (missCards.length) notes.push(`absente(s) du simulateur : ${missCards.join(", ")} → +1 exemplaire de ${added.map(nmk).join(", ") || "rien"}`);
  const bfs = [...(v.bfs || [])];
  const missBf = v.unknown.filter(x => /\(champ de bataille\)/.test(x)).map(x => x.replace(/ \(champ de bataille\)/, ""));
  const repl = [];
  for (const b of (OLD[k] && OLD[k].bfs) || []) { if (bfs.length >= 3) break; if (!bfs.includes(b)) { bfs.push(b); repl.push(b); } }
  if (missBf.length) notes.push(`champ(s) absent(s) du simulateur : ${missBf.join(", ")} → ${repl.map(nmk).join(", ") || "aucun remplaçant"} (champ de l'ancienne liste)`);
  v.list = list; v.bfs = bfs; v.n = n; v.bfsN = bfs.length;
  META[k] = { src: srcTxt, notes, champ: v.champ, list: v.list, runes: v.runes, bfs: v.bfs, rank: +(place + 1 - Math.min(999, R.best.pl) / 1000).toFixed(3), url: "https://riftdecks.com" + R.best.href };
  report.push(`${k} : ${srcTxt} — ${v.n} cartes + champion, ${v.runesN} runes, ${v.bfsN} champs${v.unknown.length ? " — ABSENTES : " + v.unknown.join(", ") : ""}${v.problems.length ? " — " + v.problems.join(" ; ") : ""}`);
}
console.log(report.join("\n"));
if (!DRY) {
  fs.writeFileSync(FILE, src.slice(0, start) + "const META_RAW=" + JSON.stringify(META) + src.slice(end));
  console.log("\nmeta_decks.js mis à jour.");
}
