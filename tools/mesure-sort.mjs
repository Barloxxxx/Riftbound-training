// Mesure la fluidité d'un sort du bot (images ratées, tâches longues) sur un processeur ralenti.
//   node tools/mesure-sort.mjs [ralentissement CPU, ex. 4] [pc|tel] [effet : dmg|stun|buff]
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";
const ROOT = path.resolve(import.meta.dirname, "..");
const CPU = +(process.argv[2] || 4), DEV = process.argv[3] || "tel", FX = process.argv[4] || "dmg";
const server = await startStaticServer({ root: path.join(ROOT, "dist"), fallback: path.join(ROOT, "pwa") });
const b = await launch({ blockNetwork: false }); const { page } = b;
const [w, h, mob] = DEV === "tel" ? [412, 915, true] : [1366, 800, false];
await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: DEV === "tel" ? 2.6 : 1, mobile: mob });
await page.goto(server.url + "index.html");
await page.eval(`(async()=>{try{localStorage.setItem('rb_toss','0');localStorage.setItem('rb_tuto_seen','1')}catch(e){}
  try{closeModal()}catch(e){};setAnim("full");newGame('m_ornn','m_evelynn');
  for(let i=0;i<12;i++){await new Promise(r=>setTimeout(r,500));const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Je commence|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();}
  return 1})()`, { timeout: 30000 });
await page.send("Emulation.setCPUThrottlingRate", { rate: CPU });
if(process.env.PROF){await page.send("Profiler.enable",{});await page.send("Profiler.setSamplingInterval",{interval:200});await page.send("Profiler.start",{});}
const r = await page.eval(`(async()=>{
  const bf=G.bfs[0];bf.units=[];const t=mkUnit('o052','P',true);const t2=mkUnit('o210','P',true);const e1=mkUnit('o210','O',true);bf.units.push(t,t2,e1);render();
  await new Promise(r=>setTimeout(r,800));
  const k=({dmg:"hextech",stun:"backoff",buff:"disc"})[${JSON.stringify(FX)}];
  G.P.hand=G.P.hand.filter(x=>C[x].speed!=='counter');
  G.active='O';G.O.hand.push(k);G.O.runes=Array.from({length:6},()=>({dom:C[k].dom,ready:true}));G.O.pool={e:0,p:{}};
  const long=[];const po=new PerformanceObserver(l=>l.getEntries().forEach(e=>long.push(Math.round(e.duration))));po.observe({entryTypes:["longtask"]});
  const t0s=performance.now();const gaps=[];let last=performance.now(),run=true;const at=[];const loop=t=>{gaps.push(t-last);if(t-last>60)at.push(Math.round(last-t0s)+"+"+Math.round(t-last)+":"+[...document.querySelectorAll(".rbc-stage,.rbc-svg,.rbc-burn,.rbc-pl,.fxghost,.cfx-shard")].map(e=>e.className.split(" ")[0]).join("/"));last=t;if(run)requestAnimationFrame(loop);};requestAnimationFrame(loop);
  const t0=performance.now();await playCard('O',k,{from:'hand',T:[${JSON.stringify(FX)}==="buff"?e1:t]});const dur=performance.now()-t0;
  await new Promise(r=>setTimeout(r,500));run=false;po.disconnect();
  const sorted=gaps.slice().sort((a,b)=>b-a);
  return {dur:Math.round(dur),frames:gaps.length,missed:gaps.filter(g=>g>34).length,worst:sorted.slice(0,6).map(Math.round),at,long};})()`, { timeout: 60000 });
if(process.env.PROF){const {profile}=await page.send("Profiler.stop",{});const self=new Map();const byId=new Map(profile.nodes.map(n=>[n.id,n]));const dt=profile.timeDeltas;profile.samples.forEach((id,i)=>{const n=byId.get(id);const f=n.callFrame;const k=(f.functionName||"(anon)")+" "+(f.url||"").split("/").pop().split("?")[0]+":"+f.lineNumber;self.set(k,(self.get(k)||0)+(dt[i]||0));});console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>(v/1000).toFixed(0)+" ms  "+k).join(String.fromCharCode(10)));}
console.log(`CPU x${CPU} ${DEV} ${FX} :`, JSON.stringify(r));
await b.close(); await server.close();
