// Équipements Deploy, cartes cachées et Black Market en mini-cartes au bord du champ (equipements_caches.js) :
// dans le champ, sans toucher les unités, atteignables au clic, à trois tailles d'écran.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, p, url;
before(async () => { game = await openGame(); p = game.page; url = await p.eval("location.href"); });
after(async () => { await game?.close(); });

for (const [nom, width, height, mobile] of [["ordinateur", 1440, 900, false], ["petit portable", 1280, 720, false], ["téléphone", 390, 844, true]]) test(`${nom} : mini-cartes rangées, unités libres, tout est atteignable`, async () => {
  await p.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }); await p.goto(url); await p.sleep(900);
  await p.eval(`(()=>{setAnim("off");startPuzzle(9);closeModal();window.scene=x=>{const u=(w,k)=>mkUnit(k,w,true),g=(k,s,bf)=>G[s].gear.push({k,gid:"g"+Math.random(),ready:true,bf});
    for(const s of ["P","O"])Object.assign(G[s],{gear:[],gearFree:[],base:[],hand:[]});Object.assign(G,{active:"P",phase:"action",busy:false,combat:null});G.P.bmktT=-1;
    G.P.runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));
    G.bfs.forEach(f=>Object.assign(f,{key:"plain",ctrl:"P",hidden:null,hidden2:null,units:[u("O","o175"),u("O","o219"),u("P","o175"),u("P","o219"),u("P","o049")]}));
    if(x){G.bfs[0].key="market";G.bfs[0].hidden={k:"switch",owner:"P",turn:G.turnNo-1};G.bfs[0].hidden2={k:"switch",owner:"P",turn:G.turnNo};g("r108","P",1);}
    else{g("bomb","P",0);g("r106","O",0);g("r108","P",1);g("r116","P",1);G.bfs[1].hidden={k:"switch",owner:"P",turn:G.turnNo-1};}render();}})()`);
  for (const [x, attendu] of [[0, [2, 3]], [1, [3, 1]]]) {
    await p.eval(`scene(${x})`); await p.sleep(500);
    const r = await p.eval(`(()=>{const R=e=>e.getBoundingClientRect(),hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
      return [...document.querySelectorAll("#bfs .bf")].map(f=>{const F=R(f),U=[...f.querySelectorAll(".unit")].map(R),X=[...f.querySelectorAll(".cbx")];
        return {n:X.length,u:Math.round(U[0].width),deborde:X.filter(e=>{const r=R(e);return r.left<F.left-1||r.right>F.right+1||r.top<F.top-1||r.bottom>F.bottom+1}).length,touche:X.filter(e=>U.some(v=>hit(v,R(e)))).length,
          sansNom:X.filter(e=>!e.title).length,cache:X.filter(e=>{const r=R(e);for(const a of [.05,.2,.5,.9])for(const b of [.1,.5,.9]){const q=document.elementFromPoint(r.left+r.width*a,r.top+r.height*b);if(q&&(q===e||e.contains(q)))return false}return true}).length,double:[...f.querySelectorAll(".facedown2")].filter(e=>e.getClientRects().length).length}})})()`);
    r.forEach((c, i) => assert.deepEqual({ ...c, u: c.u >= (mobile ? 30 : 40) }, { n: attendu[i], u: true, deborde: 0, touche: 0, sansNom: 0, cache: 0, double: 0 }, `${nom}, scène ${x}, champ ${i} : ${JSON.stringify(c)}`));
  }
  const m = await p.eval(`(()=>{const r=document.querySelector("[data-bmkt]").getBoundingClientRect();return [r.right-5,r.top+r.height/2]})()`);
  for (const type of ["mousePressed", "mouseReleased"]) await p.send("Input.dispatchMouseEvent", { type, x: m[0], y: m[1], button: "left", clickCount: 1 });
  await p.sleep(500); assert.match(await p.eval(`document.getElementById("mbox").innerText`), /Black Market/i, "le bouton Black Market ouvre son paiement");
});
