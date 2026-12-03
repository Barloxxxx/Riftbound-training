// Profil d'une partie (téléphone simulé) : temps de chaque render() et fonctions les plus coûteuses.
//   node tools/build.mjs --dev && node tools/profile-game.mjs        (dev.html : un fichier = un script)
//   PAGE=dist node tools/profile-game.mjs                            (version publiée)
//   TURNS=6 CPU=4 WIDTH=412 node tools/profile-game.mjs              (WIDTH=1400 : écran large)
// Le joueur passe son tour à chaque fois ; le bot joue. Mesure tous les render() de la partie.
// Le détail (temps par fichier, par fonction, et qui force les recalculs de mise en page) est écrit
// dans profile-game.txt à la racine (ignoré par git).
import path from "node:path";
import fs from "node:fs";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const dist = process.env.PAGE === "dist";
const TURNS = Number(process.env.TURNS || 6), CPU = Number(process.env.CPU || 4), WIDTH = Number(process.env.WIDTH || 412);
const server = await startStaticServer({ root: dist ? path.join(ROOT, "dist") : ROOT, fallback: path.join(ROOT, "pwa") });
const b = await launch();
const p = b.page;
await p.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: WIDTH < 800 ? 915 : 900, deviceScaleFactor: WIDTH < 800 ? 2 : 1, mobile: WIDTH < 800 });
await p.goto(server.url + (dist ? "index.html" : "dev.html"));
await p.eval("(()=>{try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){};return 1})()");
await p.send("Emulation.setCPUThrottlingRate", { rate: CPU });
await p.send("Profiler.enable");
await p.send("Profiler.setSamplingInterval", { interval: 250 });
await p.send("Profiler.start");
const r = await p.eval(`(async()=>{
  ${process.env.PROBE ? `VIEW.measure(${JSON.stringify(process.env.PROBE.split(","))},()=>performance.now());RULES.measure(${JSON.stringify(process.env.PROBE.split(","))},()=>performance.now());` : ""}
  window.confirm=()=>true; Math.random=(()=>{let s=12345;return()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;})();
  const T=[],F=[];let burst=null;const _r=render;render=function(){const t=performance.now();
    // latence jusqu'à l'image affichée : du 1er render() d'une série jusqu'après l'affichage suivant
    if(burst==null){burst=t;requestAnimationFrame(()=>setTimeout(()=>{F.push(performance.now()-burst);burst=null;},0));}
    const x=_r.apply(this,arguments);T.push(performance.now()-t);return x;};
  let long=0,longMs=0;try{new PerformanceObserver(l=>{for(const e of l.getEntries()){long++;longMs+=e.duration;}}).observe({type:'longtask',buffered:false});}catch(e){}
  newGame('m_kaisa','m_viktor');await new Promise(r=>setTimeout(r,400));const ok=document.getElementById('mok');if(ok)ok.click();
  const t0=performance.now();
  for(let i=0;i<2400&&G.turnNo<${TURNS}&&!G.over;i++){await new Promise(r=>setTimeout(r,50));
    if(G.combat&&!G.busy)try{onResolveClick()}catch(e){}
    if(!G.busy&&G.active==='P'&&G.phase==='action'&&!G.choose&&!G.pay){const b=document.getElementById('endturn');if(b)b.click();}}
  render=_r;const s=[...T].sort((a,b)=>a-b);const q=f=>+(s[Math.floor(s.length*f)]||0).toFixed(1);
  const sf=[...F].sort((a,b)=>a-b);const qf=f=>+(sf[Math.floor(sf.length*f)]||0).toFixed(1);
  return {tours:G.turnNo,renders:T.length,medianeMs:q(.5),p90Ms:q(.9),maxMs:+(s[s.length-1]||0).toFixed(1),
    imageMedianeMs:qf(.5),imageP90Ms:qf(.9),imageMaxMs:+(sf[sf.length-1]||0).toFixed(1),
    totalRenderMs:Math.round(T.reduce((a,b)=>a+b,0)),dureeS:Math.round((performance.now()-t0)/1000),longTasks:long,longTasksMs:Math.round(longMs),
    noeudsDOM:document.getElementsByTagName('*').length,
    couches:${process.env.PROBE ? "[...VIEW.measure(null),...RULES.measure(null)].sort((a,b)=>b.ms-a.ms).slice(0,25).map(x=>Math.round(x.ms)+' ms  '+x.calls+'×  '+x.key)" : "null"}};})()`, { timeout: 600000 });
const { profile } = await p.send("Profiler.stop");
console.log("Partie :", r, "erreurs de page :", p.errors.slice(0, 3));

const byId = new Map(profile.nodes.map(n => [n.id, n]));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const counts = new Map(); for (const id of profile.samples) counts.set(id, (counts.get(id) || 0) + 1);
const per = (profile.endTime - profile.startTime) / 1000 / profile.samples.length;
const short = u => u.replace(server.url, "").replace(/\?.*$/, "");
const label = cf => `${cf.functionName || "(anonyme)"}  ${short(cf.url)}:${cf.lineNumber + 1}`;
const add = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
const selfFn = new Map(), selfFile = new Map(), incl = new Map(), layoutBy = new Map();
const LAYOUT = /^(getBoundingClientRect|getComputedStyle|offset\w+|client\w+|scroll\w+|getClientRects|innerText|focus|scrollIntoView)$/;
for (const [id, c] of counts) {
  const n = byId.get(id); const f = n.callFrame; const ms = c * per;
  add(selfFn, label(f), ms);
  add(selfFile, f.url ? short(f.url) : `(${f.functionName})`, ms);
  const seen = new Set(); let cur = id;
  while (cur != null) { const cf = byId.get(cur).callFrame; const k = label(cf);
    if (cf.url && !seen.has(k)) { seen.add(k); add(incl, k, ms); } cur = parent.get(cur); }
  // qui force la mise en page : premier appelant JS d'une fonction de mesure native
  if (!f.url && LAYOUT.test(f.functionName)) {
    let up = parent.get(id); while (up != null && !byId.get(up).callFrame.url) up = parent.get(up);
    add(layoutBy, `${f.functionName} ← ${up != null ? label(byId.get(up).callFrame) : "?"}`, ms);
  }
}
const top = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${String(Math.round(v)).padStart(7)} ms  ${k}`).join("\n");
const out = [`Partie : ${JSON.stringify(r)}`, "",
  "== Recalculs de mise en page forcés (mesure ← appelant) ==", top(layoutBy, 30), "",
  "== Temps propre par fichier ==", top(selfFile, 25), "",
  "== Temps propre par fonction ==", top(selfFn, 40), "",
  "== Temps inclusif par fonction ==", top(incl, 70)].join("\n");
const file = path.join(ROOT, "profile-game.txt");
fs.writeFileSync(file, out);
console.log(`Détail écrit dans ${path.relative(ROOT, file)}`);
await b.close(); await server.close();
