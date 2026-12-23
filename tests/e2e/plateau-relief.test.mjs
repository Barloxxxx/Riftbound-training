// Vue « En relief » (plateau-relief.js) : réglage dans Options, modes où elle ne s'applique pas,
// et surtout aucun chevauchement, plateau presque vide ou rempli au maximum, ordinateur et téléphone.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page, url;
const pause = ms => new Promise(r => setTimeout(r, ms));
const jusqua = async (expr, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.eval(expr).catch(() => false)) return true; await pause(100); } return false; };
const ecran = async (w, h, mobile, vue = "relief") => {
  await page.eval(`APP_RUNTIME.storage.setItem("rb_vue",${JSON.stringify(vue)})`);
  await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile });
  await page.goto(url); await jusqua(`typeof rbRelief==="object"&&typeof startPuzzle==="function"`); await pause(300);
  await page.eval(`(()=>{window.partie=()=>{try{closeModal()}catch(e){}hideHome();setAnim("off");window.NG_FORCE={first:"P"};const m=showMulligan;showMulligan=()=>{};try{newGame("m_vi","m_viktor")}finally{showMulligan=m}
      closeModal();G.turnNo=3;G.active="P";G.prio="P";G.phase="action";G.busy=false;G.combat=null;G.choose=null;G.pay=null;render()};
    window.plein=()=>{const U=Object.keys(C).filter(k=>C[k].type==="unit"&&!C[k].token&&cardImg(k)),K=Object.keys(C).filter(k=>C[k].type==="gear"&&!C[k].token&&cardImg(k));let n=0;const u=(s,r,x)=>Object.assign(mkUnit(U[n++*7%U.length],s,r),x||{});
      G.P.base=[u("P",true),u("P",false),u("P",true,{buff:1}),u("P",true,{dmg:1}),u("P",false),u("P",true)];G.O.base=[u("O",true),u("O",false),u("O",true,{stun:true}),u("O",true),u("O",true)];
      G.bfs[0].units=[u("P",true),u("P",false,{dmg:2}),u("P",true),u("P",true),u("O",true),u("O",false),u("O",true)];G.bfs[0].ctrl="P";
      G.bfs[1].units=[u("P",true),u("O",true),u("O",true,{dmg:1}),u("O",false),u("O",true)];G.bfs[1].ctrl="O";
      G.P.base[0].gear=[{k:K[0],turn:0}];G.bfs[0].units[0].gear=[{k:K[1],turn:0},{k:K[2],turn:0}];G.bfs[0].hidden={k:"disc",owner:"P",turn:0};G.bfs[1].hidden={k:"disc",owner:"O",turn:0};
      for(let i=0;i<5;i++)addGold("P",1,"test");for(let i=0;i<3;i++)addGold("O",1,"test");G.P.gearFree.push(K[0],K[1]);G.O.gearFree.push(K[2]);
      for(const s of ["P","O"])G[s].runes=Array.from({length:12},(_,i)=>({dom:["F","Or","Ca","M"][i%4],ready:i%3>0}));
      while(G.P.hand.length<9)G.P.hand.push(U[n++*7%U.length]);while(G.O.hand.length<8)G.O.hand.push("disc");G.P.trash=[U[3],U[5]];G.O.trash=[U[7]];render()};
    // plateau au hasard, toujours le même pour une graine donnée
    window.hasard=g=>{let a=g*7919+17;const r=n=>(a=(a*48271)%2147483647)%n,U=Object.keys(C).filter(k=>C[k].type==="unit"&&!C[k].token&&cardImg(k)),K=Object.keys(C).filter(k=>C[k].type==="gear"&&!C[k].token&&cardImg(k));
      const u=s=>{const x=Object.assign(mkUnit(U[r(U.length)],s,r(2)>0),{dmg:[0,0,1,12][r(4)],stun:r(6)===0,buff:r(5)?0:1});if(r(5)===0)x.gear=[{k:K[r(K.length)],turn:0}];return x},t=(s,n)=>Array.from({length:r(n)},()=>u(s));
      for(const s of ["P","O"]){G[s].gearFree=Array.from({length:r(4)},()=>K[r(K.length)]);G[s].gear=[];G[s].runes=Array.from({length:r(13)},(_,i)=>({dom:["F","Or","Ca","M"][i%4],ready:r(3)>0}));for(let i=r(4);i>0;i--)addGold(s,1,"test");G[s].base=t(s,9);}
      G.bfs.forEach((b,i)=>{b.units=[...t("P",9),...t("O",9)];b.hidden=r(3)?null:{k:"disc",owner:r(2)?"P":"O",turn:0};});
      while(G.P.hand.length<r(10))G.P.hand.push(U[r(U.length)]);G.sel.clear();render()};
    // tout ce qui est posé sur la table, à plat (emprises exactes, avant la perspective) : rien ne se touche, rien ne sort
    window.defauts=()=>{const D=[],{tw,fixes,plan,ecran}=rbRelief,p=plan(),B=[];
      for(const o of tw.values())if(o.pos){const s=o.pos,k=o.e.classList.contains("sel")?1.04:1;B.push([o.id,s.x-s.w/k/2,s.y-s.h/k/2,s.w/k,s.h/k]);}
      for(const id in fixes)if(!/^(bf|base)/.test(id)&&(fixes[id].e.childNodes.length||/^(dk|tr)/.test(id)))B.push([id,...fixes[id].pos]);
      B.forEach((a,i)=>{if(a[1]<-2||a[2]<-2||a[1]+a[3]>p.W+2||a[2]+a[4]>p.H+2)D.push("hors table "+a[0]);
        for(const b of B.slice(i+1)){const x=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]),y=Math.min(a[2]+a[4],b[2]+b[4])-Math.max(a[2],b[2]);if(x>1&&y>1)D.push(a[0]+" / "+b[0]);}});
      const zone=(l,id)=>{const z=fixes[id].pos;for(const u of l){const o=tw.get("u"+u.uid);if(!o||!o.pos)continue;const s=o.pos,k=o.e.classList.contains("sel")?1.04:1;if(s.x-s.w/k/2<z[0]-1||s.y-s.h/k/2<z[1]-1||s.x+s.w/k/2>z[0]+z[2]+1||s.y+s.h/k/2>z[1]+z[3]+1)D.push(o.id+" sort de "+id);}};
      G.bfs.forEach((b,i)=>zone(b.units,"bf"+i));zone(G.P.base,"baseP");zone(G.O.base,"baseO");
      const R=document.getElementById("p3").getBoundingClientRect(),bas=ecran(0,p.H+p.bord)[1],haut=ecran(0,-p.bord)[1];
      document.querySelectorAll(".p3-hc").forEach((e,i)=>{const r=e.getBoundingClientRect();if(r.left<R.left-2||r.right>R.right+2)D.push("main coupée "+i);if(r.top-R.top<bas)D.push("main sur la table "+i);});
      document.querySelectorAll(".p3-mo>*").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.bottom-R.top>haut+1)D.push("main adverse sur la table");});
      return D;};return 1})()`);
};
const TAILLES = [[1440, 900], [1280, 720], [1366, 650], [390, 844, true], [360, 640, true]];
const vue = () => page.eval(`({relief:document.body.classList.contains("p3on"),arene:getComputedStyle(document.getElementById("arena")).visibility})`);
before(async () => { game = await openGame(); page = game.page; url = await page.eval("location.href"); });
after(async () => { await game?.close(); });

test("par défaut : vue classique, rien n'est créé ni modifié", async () => {
  await ecran(1440, 900, false, ""); await page.eval(`APP_RUNTIME.storage.removeItem("rb_vue")`);
  const r = await page.eval(`(()=>{partie();return {vue:rbVue.actuelle(),p3:!!document.getElementById("p3"),natif:/native code/.test(String(Element.prototype.getBoundingClientRect))&&/native code/.test(String(Element.prototype.animate))}})()`);
  assert.deepEqual(r, { vue: "classique", p3: false, natif: true });
});

test("Options : le réglage est dans son propre bloc, s'applique et reste après un rechargement", async () => {
  await ecran(1440, 900, false, "classique");
  const r = await page.eval(`(()=>{HOME_TAB="options";showHome();try{closeModal()}catch(e){}const b=document.querySelector("[data-rbvue=relief]"),t=b.closest(".rb-vues").previousElementSibling.textContent,apres=b.closest(".rb-vues").nextElementSibling.textContent;b.click();return {t,apres,appuye:document.querySelector("[data-rbvue=relief]").getAttribute("aria-pressed")}})()`);
  assert.deepEqual(r, { t: "Vue du plateau", apres: "Apparence (essai)", appuye: "true" });
  assert.equal(await page.eval(`APP_RUNTIME.storage.getItem("rb_vue")`), "relief");
  await ecran(1440, 900); await page.eval("partie()"); await pause(300);
  assert.deepEqual(await vue(), { relief: true, arene: "hidden" });
});

test("aucun chevauchement, début de partie et plateau rempli au maximum", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval("partie()"); await pause(500);
    assert.deepEqual(await page.eval("defauts()"), [], `${w}x${h} début`);
    await page.eval("plein()"); await pause(900);
    assert.deepEqual(await page.eval("defauts()"), [], `${w}x${h} plein`);
    const n = await page.eval(`({vu:[...document.querySelectorAll("#p3 .p3-u:not(.part)")].reduce((a,e)=>a+(+((e.querySelector(".p3-n").textContent.match(/×(\\d+)/)||[])[1]||1)),0),vrai:allUnits().length,main:document.querySelectorAll(".p3-hc").length,hand:G.P.hand.length})`);
    assert.equal(n.vu, n.vrai, `${w}x${h} : toutes les unités sont là`); assert.equal(n.main, n.hand);
  }
  await ecran(1440, 900);
});

test("aucun chevauchement sur des plateaux tirés au hasard", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval("partie()"); await pause(300);
    const r = await page.eval(`(()=>{const R=[];for(let g=1;g<=12;g++){hasard(g);const d=defauts();if(d.length)R.push("graine "+g+" : "+d.slice(0,3).join(", "))}return R})()`);
    assert.deepEqual(r, [], `${w}x${h}`);
  }
  await ecran(1440, 900);
});

test("les clics arrivent au jeu : sélectionner une unité puis l'envoyer sur un champ", async () => {
  await ecran(1440, 900);
  const r = await page.eval(`(async()=>{partie();const u=mkUnit("s113","P",true);G.P.base=[u];render();await new Promise(r=>setTimeout(r,300));
    document.querySelector('#p3 .p3-u.P').click();await new Promise(r=>setTimeout(r,200));const sel=G.sel.has(u.uid);
    document.querySelector('#p3 .p3-bf[data-bf="1"]').click();await new Promise(r=>setTimeout(r,1200));return {sel,la:G.bfs[1].units.some(x=>x.uid===u.uid)}})()`);
  assert.deepEqual(r, { sel: true, la: true });
});

test("leçon, puzzle, bac à sable et partie en ligne : vue classique, puis retour au relief", async () => {
  await ecran(1440, 900);
  for (const [nom, js] of [["leçon", "startLesson(0)"], ["puzzle", "startPuzzle(3)"], ["bac à sable", `rbLabo.experience("combat")`], ["en ligne", "partie();NET.on=true;render()"]]) {
    await page.eval(`(()=>{window.confirm=()=>true;${js};return 1})()`); await pause(500);
    const v = await vue(), c = await page.eval(`!!document.getElementById("tgtbar").closest("#p3")`); await page.eval("NET.on=false");
    assert.deepEqual([v.relief, v.arene, c], [false, "visible", false], nom);
    await ecran(1440, 900); await page.eval("partie()"); await pause(300); assert.equal((await vue()).relief, true, "retour après " + nom);
  }
});

test("retour à la vue classique en pleine partie : le plateau d'origine réapparaît", async () => {
  await ecran(1440, 900);
  await page.eval(`(()=>{partie();rbVue.choisis("classique");return 1})()`); await pause(200);
  assert.deepEqual(await vue(), { relief: false, arene: "visible" });
  assert.deepEqual(page.errors, []);
});

test("appuyer plusieurs fois sur « J'ai fini » ne résout le combat qu'une fois", async () => {
  await ecran(1440, 900, false, "classique");
  const r = await page.eval(`(async()=>{partie();setAnim("normal");G.bfs[1].units=[mkUnit("o232","P",true),mkUnit("s113","O",true)];G.bfs[1].ctrl="O";G.O.hand=[];G.O.runes=[];startCombat(1,"P");const s=G.P.score;
    for(let i=0;i<15;i++){onResolveClick();await new Promise(r=>setTimeout(r,70))}
    for(let i=0;i<80&&G.combat;i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,1500));
    return {fini:!G.combat,points:G.P.score-s,lignes:G.log.filter(x=>/attaques .*Might contre/.test(JSON.stringify(x))).length}})()`);
  assert.deepEqual(r, { fini: true, points: 1, lignes: 1 });
});
