// Champ de bataille et base (champ_bataille.js), « +1 » qui vole vers le score (combat-fx.js), animations de sorts (sorts.js).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page, url;
const pause = ms => new Promise(r => setTimeout(r, ms));
// la présentation téléphone se choisit au chargement : on recharge la page à chaque taille
const size = async (w, h, mobile) => {
  await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile });
  await page.goto(url); for (let i = 0; i < 60 && !(await page.eval(`typeof startPuzzle==="function"&&!!document.body.classList.contains("arena")`).catch(() => false)); i++) await pause(100);
  await pause(300); await outils();
};
const outils = () => page.eval(`(()=>{
    window.plateau=()=>{setAnim("off");startPuzzle(9);closeModal();G.bfs.forEach(b=>{b.units=[];b.ctrl=null});G.P.base=[];G.O.base=[];G.P.scored=new Set();G.O.scored=new Set();G.sel.clear();G.active="P";G.busy=false;
      for(const z of ["P","O"])G[z].runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));};
    window.pose=(o,b,ks)=>ks.map(k=>{const u=mkUnit(k,o,true);(b<0?G[o].base:G.bfs[b].units).push(u);return u;});
    window.dehors=()=>{const o=[];document.querySelectorAll("#bfs .bf").forEach(b=>{const B=b.getBoundingClientRect();b.querySelectorAll(".unit[data-u]").forEach(u=>{const r=u.getBoundingClientRect();if(!r.width||r.bottom>B.bottom+1||r.top<B.top-1||r.right>B.right+1||r.left<B.left-1)o.push(u.dataset.u);});});return o;};
    window.larg=()=>Math.round(document.querySelector("#bfs .unit[data-u]").offsetWidth);
    return 1})()`);
before(async () => { game = await openGame(); page = game.page; url = await page.eval("location.href"); await size(1440, 900); });
after(async () => { await game?.close(); });

test("les unités prennent la taille du champ et n'en sortent jamais, ordinateur et téléphone", async () => {
  for (const [w, h, m] of [[1440, 900], [1280, 720], [390, 844, true]]) {
    await size(w, h, m);
    const lire = n => page.eval(`(()=>{plateau();pose("P",0,Array(${n}).fill(0).map((_,i)=>["o232","s113","s176","o210","s127","o190"][i%6]));pose("O",0,["s176","o210"]);render();return 1})()`)
      .then(() => pause(250)).then(() => page.eval(`({w:Math.round(document.querySelector('#bfs .unit[data-u="'+G.bfs[0].units[0].uid+'"]').offsetWidth),dehors:dehors(),page:document.documentElement.scrollHeight-innerHeight})`));
    const peu = await lire(2), six = await lire(6);
    assert.deepEqual([peu.dehors, six.dehors], [[], []], `${w}x${h}`);
    assert.ok(h > 800 ? peu.w > six.w : peu.w >= six.w, `moins d'unités, plus grandes (${peu.w} / ${six.w})`);
    if (h >= 844) assert.ok(six.page <= 0, "la page ne déborde pas");
  }
  await size(1440, 900);
});

test("ligne de duel : totaux, aperçu de la sélection, « Marqué ce tour »", async () => {
  const r = await page.eval(`(()=>{plateau();pose("O",1,["s176","s113"]);const [u]=pose("P",-1,["o232"]);G.bfs[0].ctrl="P";G.P.scored.add(0);G.sel.add(u.uid);render();
    const b=document.querySelectorAll("#bfs .bf"),t=(i,s)=>b[i].querySelector(s)?.textContent||"";
    return {o:t(1,".rfpow .op"),me:t(1,".rfpow .me"),m:G.bfs[1].units.reduce((n,x)=>n+might(x),0),mu:might(u,true),fait:t(0,".cb-done"),pas:t(1,".cb-done")};})()`);
  assert.equal(r.o, String(r.m)); assert.equal(r.me, `0+${r.mu}`); assert.match(r.fait, /Marqué ce tour/); assert.equal(r.pas, "");
});

test("téléphone : ⚡ montre d'abord le texte, le deuxième appui utilise la capacité", async () => {
  await size(390, 844, true);
  // o078 « Épuiser : se buffer (+1) »
  const r = await page.eval(`(async()=>{plateau();const [u]=pose("P",-1,["o078"]);render();const m=might(u);
    document.querySelector("#pbase .ubtn").click();const bulle=document.querySelector(".cb-bulle button"),a=[u.ready,might(u)-m],txt=bulle&&bulle.textContent;
    bulle.click();await new Promise(r=>setTimeout(r,600));return {a,b:[u.ready,might(u)-m],txt,reste:!!document.querySelector(".cb-bulle")};})()`);
  await size(1440, 900);
  assert.deepEqual(r.a, [true, 0], "le premier appui ne fait que montrer le texte"); assert.match(r.txt, /buffer/); assert.deepEqual(r.b, [false, 1]); assert.equal(r.reste, false);
});

test("un combat gagné : le « +1 » s'envole vers le score", async () => {
  const r = await page.eval(`(async()=>{plateau();G.P.score=2;pose("P",0,["o232"]);pose("O",0,["o210"]);G.bfs[0].ctrl="O";G.combat={b:0,att:"P",done(){}};setAnim("full");render();
    let vu="";const iv=setInterval(()=>{const e=document.querySelector(".cfx-orb");if(e)vu=e.textContent;},15);await resolveCombat();await new Promise(r=>setTimeout(r,1500));clearInterval(iv);return {vu,score:G.P.score};})()`, { timeout: 25000 });
  assert.equal(r.score, 3); assert.equal(r.vu, "+1");
});

const sort = (nom, cible, extra = "") => page.eval(`(async()=>{plateau();const [mien]=pose("P",0,["s113"]);const [xin,poro]=pose("O",1,["s176","o210"]);const k=Object.keys(C).find(k=>C[k].name===${JSON.stringify(nom)});G.P.hand=[k];setAnim("full");render();
  const vu={sceau:false,carte:"",nom:""},son=[],_p=SND.play;SND.play=function(s){son.push(s);return _p.apply(this,arguments);};
  const iv=setInterval(()=>{if(document.querySelector("#sceau .rond"))vu.sceau=true;const c=document.querySelector("#sceau .nom");if(c)vu.nom=c.textContent;if(G.choose&&G.choose.kind==="unit"){const r=G.choose.res;G.choose=null;r(${cible});}},15);
  const t0=performance.now();const p=playCard("P",k,{from:"hand",idx:0,free:true});${extra}await p;const ms=performance.now()-t0;await new Promise(r=>setTimeout(r,1500));clearInterval(iv);SND.play=_p;
  const a=[...document.querySelectorAll("#bfs .unit[data-u]")].map(e=>+e.dataset.u).sort().join(),b=G.bfs.flatMap(x=>x.units.map(u=>u.uid)).sort().join();
  return {...vu,son,ms,juste:a===b,on:rbSeq.on(),reste:document.querySelectorAll("#sceau *").length,fleche:typeof rbFx.arrow,dmg:xin.dmg,m:might(mien)-C.s113.might,main:G.P.hand.length};})()`, { timeout: 25000 });

test("sort de dégâts : la carte se montre, devient un sceau, frappe avec le son, et l'écran reste propre", async () => {
  const r = await sort("Hextech Ray", "xin");
  assert.equal(r.nom, "Hextech Ray"); assert.equal(r.sceau, true); assert.equal(r.dmg, 3);
  for (const s of ["pickup", "charge", "beam", "burn"]) assert.ok(r.son.includes(s), "son " + s);
  assert.deepEqual([r.juste, r.on, r.reste, r.fleche], [true, false, 0, "function"]);
});

test("sort de bonus, et un appui qui fait passer", async () => {
  const r = await sort("Discipline", "mien"); assert.equal(r.m, 2); assert.ok(r.son.includes("buff"));
  const v = await sort("Discipline", "mien", `while(!document.querySelector("#sceau i"))await new Promise(r=>setTimeout(r,15));document.querySelector("#bfs .bf").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));`);
  assert.equal(v.m, 2); assert.ok(v.ms < r.ms - 400, `${Math.round(v.ms)} / ${Math.round(r.ms)} ms`);
  assert.deepEqual([v.juste, v.on, v.reste], [true, false, 0]);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
