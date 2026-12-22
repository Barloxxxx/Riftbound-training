// En ligne : l'ami qui rejoint voit les animations de sorts (net_fx.js). Deux joueurs simulés dans la même page.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
const pause = ms => new Promise(r => setTimeout(r, ms));
const ev = js => page.eval(js, { timeout: 40000 });
before(async () => {
  game = await openGame(); page = game.page; const url = await page.eval("location.href.split('?')[0]");
  await ev(`(()=>{document.open();document.write('<!doctype html><body style="margin:0;display:flex"><iframe id="h" src="${url}?mock=host" style="width:1200px;height:900px;border:0"></iframe><iframe id="g" src="${url}?mock=guest" style="width:390px;height:844px;border:0"></iframe></body>');document.close();window.MSG=[];
    window.addEventListener("message",e=>{const d=e.data;if(!d||!d.mock||d.to)return;const to=d.from==="host"?"guest":"host";if(to==="guest")MSG.push(JSON.parse(d.t).t);document.getElementById(to==="host"?"h":"g").contentWindow.postMessage({mock:1,to,t:d.t},"*");});return 1})()`);
  await pause(3500);
  await ev(`(()=>{window.H=document.getElementById("h").contentWindow;window.I=document.getElementById("g").contentWindow;window.ERR=[];for(const w of [H,I]){w.addEventListener("error",e=>ERR.push(e.message));w.localStorage.setItem("rb_toss","0");try{w.closeModal()}catch(e){}w.eval('setAnim("full")')}
    H.createGame("m_kaisa");setTimeout(()=>I.joinGame("mock1","m_viktor"),300);
    window.boutons=r=>{for(const w of [H,I]){const b=[...w.document.querySelectorAll("button")].find(b=>b.offsetParent&&!b.disabled&&r.test(b.textContent.trim()));if(b)b.click();}};return 1})()`);
  for (let i = 0; i < 60; i++) { await pause(300); if (await ev(`(()=>{boutons(/^(Je commence|Continuer|Passer l.animation|Garder)/i);return H.eval("G&&G.phase")==="action"&&![H,I].some(w=>w.document.getElementById("modal").classList.contains("show"))})()`)) break; }
  // jouer un sort : qui, sur quelle unité, et noter ce que voit l'invité
  await ev(`(()=>{H.eval('window.K=n=>Object.keys(C).find(k=>C[k].name===n&&C[k].type==="spell");window.pret=(mains)=>{G.bfs.forEach(b=>{b.units=[];b.ctrl=null;b.key="plain"});for(const x of ["s113","s127"])G.bfs[0].units.push(mkUnit(x,"P",true));for(const x of ["s176","o210"])G.bfs[1].units.push(mkUnit(x,"O",true));for(const z of ["P","O"]){G[z].hand=(mains[z]||[]).map(k=>k==="x"?K("Hextech Ray"):k);G[z].runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));}G.phase="action";G.busy=false;render();syncNow();}');
    window.sort=async(nom,s,cible,mains={})=>{H.eval('G.active="'+s+'";G.prio="'+s+'";pret('+JSON.stringify(mains)+')');await new Promise(r=>setTimeout(r,900));MSG.length=0;
      const uid=H.eval('allUnits().find(u=>u.k==="'+cible+'").uid'),q=x=>I.document.querySelector(x),vu={carte:false,sceau:false,mot:"",coupe:false,suite:[]},D=I.document,son=[],_p=I.eval("SND.play");I.__son=son;I.eval('window.__p=SND.play;SND.play=function(k){__son.push(k);return __p.apply(this,arguments)}');
      const t0=performance.now();let clic=0,pay=0;const iv=setInterval(()=>{if(q(".rbc-stage"))vu.carte=true;if(q("#sceau .rond"))vu.sceau=true;const m=q("#sceau .mot");if(m)vu.mot=m.textContent;if([...D.querySelectorAll("#sceau .carte")].some(e=>/polygon/.test(e.style.clipPath)))vu.coupe=true;
        const e=q('#bfs .unit[data-u="'+uid+'"]'),x=(!e?"absente":e.style.visibility==="hidden"?"morte":e.querySelector(".dmg")?"touchée":"intacte")+"/"+(I.eval('(locate('+uid+')||{u:{dmg:"mort"}}).u.dmg'));if(vu.suite.at(-1)!==x)vu.suite.push(x);
        for(const w of [H,I])if(w.eval('G&&G.choose&&G.choose.kind==="unit"')&&performance.now()-clic>400){clic=performance.now();w.eval('(()=>{const h=G.choose,u=allUnits().find(u=>u.uid==='+uid+');G.choose=null;h.res(u)})()');}
        if(performance.now()-pay>250){pay=performance.now();for(const w of [H,I]){const b=w.document.getElementById("payAuto");if(b&&b.offsetParent&&!b.dataset.vu){b.dataset.vu=1;b.click();}}boutons(/^(Contrer avec Defy|Payer)/i);}},15);
      const ok=await Promise.race([H.eval('playCard("'+s+'",K('+JSON.stringify(nom)+'),{from:"hand",idx:0,free:true})').then(()=>1),new Promise(r=>setTimeout(()=>r(0),15000))]);
      for(let i=0;i<80&&(I.eval("rbSeq.on()")||q("#sceau *")||q(".rbc-stage"));i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,900));clearInterval(iv);I.eval("SND.play=__p");
      const f=w=>w.eval('JSON.stringify(G.bfs.map(b=>b.units.map(u=>u.uid+":"+(u.dmg||0)+":"+might(u)).sort()))'),d=w=>[...w.document.querySelectorAll("#bfs .unit[data-u]")].map(e=>+e.dataset.u).sort().join();
      return {...vu,ok,son:[...son],msg:[...MSG],pareil:f(H)===f(I)&&d(H)===d(I),reste:D.querySelectorAll("#sceau *,.rbc-stage,#rbseq *").length,on:I.eval("rbSeq.on()"),ms:Math.round(performance.now()-t0)};};return 1})()`);
});
after(async () => { await game?.close(); });
const joue = (...a) => ev(`sort(${a.map(x => JSON.stringify(x)).join(",")})`);
const propre = r => { assert.equal(r.ok, 1, "le sort se termine chez l'hôte"); assert.deepEqual([r.pareil, r.on, r.reste], [true, false, 0], JSON.stringify(r)); };

test("sort de l'hôte : l'invité voit la carte, le sceau, l'impact, puis la mort", async () => {
  const r = await joue("Hextech Ray", "P", "o210", { P: ["x"] }); propre(r);
  assert.equal(r.msg.filter(t => t === "fx").length, 1); assert.equal(r.carte, true); assert.equal(r.sceau, true);
  for (const s of ["slam", "beam", "burn"]) assert.ok(r.son.includes(s), "son " + s);
  const vues = r.suite.map(x => x.split("/")[0]); assert.deepEqual([...new Set(vues)], ["intacte", "touchée", "morte", "absente"], JSON.stringify(r.suite));
});

test("son propre sort : pas de grande carte adverse, le sceau part de sa main", async () => {
  const r = await joue("Hextech Ray", "O", "s127", { O: ["x"] }); propre(r);
  assert.equal(r.carte, false); assert.equal(r.sceau, true); assert.ok(r.suite.some(x => /^touchée/.test(x)));
});

test("contre : l'invité voit le sort visé se briser", async () => {
  const r = await joue("Hextech Ray", "P", "s176", { P: ["x"], O: ["defy"] }); propre(r);
  assert.ok(r.msg.includes("fxc")); assert.equal(r.msg.includes("fx"), false); assert.match(r.mot, /CONTRÉ/); assert.equal(r.coupe, true);
  assert.deepEqual(r.suite.map(x => x.split("/")[0]), ["intacte"]);
});

test("animations coupées chez l'invité : le plateau suit tout de suite", async () => {
  await ev(`I.eval('setAnim("off")')`); const r = await joue("Hextech Ray", "P", "s176", { P: ["x"] }); await ev(`I.eval('setAnim("full")')`); propre(r);
  assert.equal(r.sceau, false); assert.ok(r.suite.at(-1).startsWith("touchée"));
});

test("aucune erreur de page", async () => { assert.deepEqual(page.errors, []); assert.deepEqual(await ev("ERR"), []); });
