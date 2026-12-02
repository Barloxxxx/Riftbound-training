// Trace navigateur d'une partie (téléphone simulé) : répartit le temps du fil principal entre
// script, styles, mise en page, peinture et composition.
//   node tools/build.mjs --dev && node tools/trace-game.mjs        (TURNS=4 CPU=4 WIDTH=412)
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
await p.send("Emulation.setCPUThrottlingRate", { rate: CPU });
const events = [];
p.on("Tracing.dataCollected", d => events.push(...d.value));
const done = p.waitFor("Tracing.tracingComplete", 120000);
await p.send("Tracing.start", { traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] }, transferMode: "ReportEvents" });
await p.eval(`(async()=>{window.confirm=()=>true;Math.random=(()=>{let s=12345;return()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;})();
  newGame('m_kaisa','m_viktor');await new Promise(r=>setTimeout(r,400));const ok=document.getElementById('mok');if(ok)ok.click();
  for(let i=0;i<2400&&G.turnNo<${TURNS}&&!G.over;i++){await new Promise(r=>setTimeout(r,50));
    if(G.combat&&!G.busy)try{onResolveClick()}catch(e){}
    if(!G.busy&&G.active==='P'&&G.phase==='action'&&!G.choose&&!G.pay){const b=document.getElementById('endturn');if(b)b.click();}}return 1;})()`, { timeout: 600000 });
await p.send("Tracing.end");
await done;

// fil principal du rendu de la page : celui qui porte les événements « RunTask » du moteur de la page
const main = events.filter(e => e.name === "TracingStartedInBrowser" || e.name === "thread_name");
const tid = (events.find(e => e.name === "thread_name" && e.args && e.args.name === "CrRendererMain") || {}).tid;
const pick = { EvaluateScript: "script", FunctionCall: "script", TimerFire: "script", FireAnimationFrame: "script", EventDispatch: "script",
  UpdateLayoutTree: "styles", RecalculateStyles: "styles", ParseAuthorStyleSheet: "styles",
  Layout: "mise en page", "PrePaint": "peinture", Paint: "peinture", PaintImage: "peinture", RasterTask: "peinture",
  UpdateLayer: "composition", UpdateLayerTree: "composition", Layerize: "composition", CompositeLayers: "composition", "Commit": "composition" };
const sum = {}, count = {};
for (const e of events) {
  if (e.ph !== "X" || e.tid !== tid || !pick[e.name]) continue;
  const k = pick[e.name] + " · " + e.name; sum[k] = (sum[k] || 0) + (e.dur || 0) / 1000; count[k] = (count[k] || 0) + 1;
}
console.log(`Fil principal (CPU ÷${CPU}, largeur ${WIDTH}px, ${TURNS} tours) — temps inclusif par type d'événement :`);
for (const [k, v] of Object.entries(sum).sort((a, b) => b[1] - a[1])) console.log(`${String(Math.round(v)).padStart(7)} ms  ${String(count[k]).padStart(5)}×  ${k}`);
console.log("(les catégories s'emboîtent : un Layout peut être compté dans un FunctionCall s'il est forcé par le script)");
await b.close(); await server.close();
