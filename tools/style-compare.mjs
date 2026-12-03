// Compare les styles calculés de chaque élément entre deux versions construites (dist/) :
//   node tools/style-compare.mjs <dossier dist A> <dossier dist B>
// États comparés : accueil, partie (même tirage), fenêtre ouverte ; téléphone (412 px) et PC (1400 px).
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const [A, B] = process.argv.slice(2).map(d => path.resolve(d));
const PROPS = ["display", "visibility", "position", "top", "left", "right", "bottom", "width", "height", "margin", "padding", "color",
  "background-color", "background-image", "border", "border-radius", "font-size", "font-weight", "flex", "grid-template-columns", "z-index", "opacity", "transform", "box-shadow", "overflow"];
async function snapshot(dir, width) {
  const server = await startStaticServer({ root: dir });
  const b = await launch(); const p = b.page;
  await p.send("Emulation.setDeviceMetricsOverride", { width, height: width < 800 ? 915 : 900, deviceScaleFactor: 1, mobile: width < 800 });
  await p.goto(server.url + "index.html");
  const grab = `(()=>{const P=${JSON.stringify(PROPS)};const out={};let i=0;for(const el of document.querySelectorAll("body *")){
    if(el.closest("#fxlayer,#fxplays,.toast"))continue;const cs=getComputedStyle(el);
    const key=(el.id?"#"+el.id:el.tagName.toLowerCase()+"."+[...el.classList].sort().join("."))+"@"+(i++);out[key]=P.map(x=>cs.getPropertyValue(x)).join("|");}return out;})()`;
  const states = {};
  states.accueil = await p.eval(grab);
  await p.eval(`(async()=>{Math.random=(()=>{let s=4242;return()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0)>>>0)/4294967296;})();
    localStorage.setItem('rb_toss','0');try{closeModal()}catch(e){};newGame('m_kaisa','m_viktor');await new Promise(r=>setTimeout(r,300));return 1;})()`);
  states.mulligan = await p.eval(grab);
  await p.eval(`(async()=>{document.getElementById('mok').click();G.active='P';G.phase='action';render();await new Promise(r=>setTimeout(r,300));return 1;})()`);
  states.partie = await p.eval(grab);
  await b.close(); await server.close();
  return states;
}
let diffs = 0;
for (const w of [412, 1400]) {
  const sa = await snapshot(A, w), sb = await snapshot(B, w);
  for (const st of Object.keys(sa)) {
    const ka = Object.keys(sa[st]), kb = Object.keys(sb[st]);
    if (ka.length !== kb.length) console.log(`${w}px ${st} : ${ka.length} éléments contre ${kb.length}`);
    let n = 0;
    for (const k of ka) if (sb[st][k] !== undefined && sa[st][k] !== sb[st][k]) { if (n < 5) console.log(`${w}px ${st} ${k}\n   A ${sa[st][k].slice(0, 200)}\n   B ${sb[st][k].slice(0, 200)}`); n++; }
    diffs += n; console.log(`${w}px ${st} : ${ka.length} éléments, ${n} différence(s) de style`);
  }
}
process.exitCode = diffs ? 1 : 0;
