// Recalculs de styles pendant une partie (téléphone simulé) : combien d'éléments à chaque fois, et pourquoi.
//   node tools/build.mjs --dev && node tools/style-trace.mjs        (TURNS=4 CPU=4 WIDTH=412)
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const TURNS = Number(process.env.TURNS || 4), CPU = Number(process.env.CPU || 4), WIDTH = Number(process.env.WIDTH || 412);
const server = await startStaticServer({ root: ROOT, fallback: path.join(ROOT, "pwa") });
const b = await launch();
const p = b.page;
await p.send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: WIDTH < 800 ? 915 : 900, deviceScaleFactor: WIDTH < 800 ? 2 : 1, mobile: WIDTH < 800 });
await p.goto(server.url + "dev.html");
await p.eval("(()=>{try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){};return 1})()");
// EXPERIENCE=larges : supprime en mémoire les règles dont le sélecteur final n'a ni classe ni id (borne haute du gain)
if (process.env.EXPERIENCE === "larges") console.log("règles larges supprimées :", await p.eval(`(()=>{let n=0;for(const s of document.styleSheets){let rs;try{rs=s.cssRules}catch(e){continue;}
  const del=list=>{for(let i=list.length-1;i>=0;i--){const r=list[i];if(r.cssRules&&!r.selectorText){del(r.cssRules);continue;}
    if(r.selectorText&&r.selectorText.split(",").some(x=>!/[.#]/.test((x.trim().split(/[\\s>+~]+/).pop()||"").replace(/:not\\([^)]*\\)/g,"")))){list===rs?s.deleteRule(i):r.parentRule.deleteRule(i);n++;}}};del(rs);}return n;})()`));
await p.send("Emulation.setCPUThrottlingRate", { rate: CPU });
const events = [];
p.on("Tracing.dataCollected", d => events.push(...d.value));
const done = p.waitFor("Tracing.tracingComplete", 120000);
await p.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.invalidationTracking"] }, transferMode: "ReportEvents" });
await p.eval(`(async()=>{window.confirm=()=>true;Math.random=(()=>{let s=12345;return()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;})();
  newGame('m_kaisa','m_viktor');await new Promise(r=>setTimeout(r,400));const ok=document.getElementById('mok');if(ok)ok.click();
  for(let i=0;i<2400&&G.turnNo<${TURNS}&&!G.over;i++){await new Promise(r=>setTimeout(r,50));
    if(G.combat&&!G.busy)try{onResolveClick()}catch(e){}
    if(!G.busy&&G.active==='P'&&G.phase==='action'&&!G.choose&&!G.pay){const b=document.getElementById('endturn');if(b)b.click();}}return 1;})()`, { timeout: 600000 });
await p.send("Tracing.end");
await done;
const tid = (events.find(e => e.name === "thread_name" && e.args && e.args.name === "CrRendererMain") || {}).tid;
const recalcs = events.filter(e => e.tid === tid && e.ph === "X" && (e.name === "UpdateLayoutTree" || e.name === "RecalculateStyles"));
const total = await p.eval("document.getElementsByTagName('*').length");
const counts = recalcs.map(e => (e.args && (e.args.elementCount ?? (e.args.endData && e.args.endData.elementCount))) || 0);
const big = recalcs.filter((e, i) => counts[i] > total * 0.5);
console.log(`${recalcs.length} recalculs de styles, ${Math.round(recalcs.reduce((a, e) => a + (e.dur || 0), 0) / 1000)} ms au total (page : ${total} éléments).`);
console.log(`Éléments recalculés : médiane ${counts.slice().sort((a, b) => a - b)[Math.floor(counts.length / 2)]}, max ${Math.max(...counts)} ; ${big.length} recalculs touchent plus de la moitié de la page (${Math.round(big.reduce((a, e) => a + (e.dur || 0), 0) / 1000)} ms).`);
// causes : invalidations « style » enregistrées (sélecteur, attribut, classe…) regroupées
const inv = events.filter(e => e.tid === tid && /StyleInvalidatorInvalidationTracking|StyleRecalcInvalidationTracking|ScheduleStyleInvalidationTracking/.test(e.name));
const reasons = new Map();
for (const e of inv) {
  const d = (e.args && e.args.data) || {};
  const k = [e.name.replace(/InvalidationTracking/, ""), d.reason || "", d.changedClass ? "classe " + d.changedClass : "", d.changedAttribute ? "attribut " + d.changedAttribute : "", d.changedId ? "id " + d.changedId : "", d.changedPseudo ? "pseudo " + d.changedPseudo : "", d.nodeName ? "sur " + d.nodeName : ""].filter(Boolean).join(" · ");
  reasons.set(k, (reasons.get(k) || 0) + 1);
}
console.log("\nPrincipales causes d'invalidation :");
for (const [k, n] of [...reasons].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(String(n).padStart(6), " ", k.slice(0, 150));
await b.close(); await server.close();
