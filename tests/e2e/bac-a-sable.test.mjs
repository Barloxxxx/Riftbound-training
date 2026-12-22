// Bac à sable : les decks choisis sont respectés, la partie ne compte jamais dans l'historique,
// le panneau disparaît après abandon, la fin de tour passe la main à l'autre camp.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

const W = "const W=ms=>new Promise(r=>setTimeout(r,ms));";

test("decks respectés et premier tour au camp du bas", async () => {
  const r = await page.eval(`(async()=>{${W}try{closeModal()}catch(e){}
    startSandbox(); await W(300);
    document.querySelector('[data-sbp="m_lillia"]').click(); await W(100);
    document.querySelector('[data-sbo="m_jinx"]').click(); await W(100);
    document.getElementById("sbgo").click(); await W(1500);
    for(let i=0;i<4;i++){ await W(600); const vis=document.getElementById("mbox").offsetParent; const b=vis&&[...document.querySelectorAll("#mbox button")].find(b=>/Garder cette main/.test(b.textContent)); if(b)b.click(); }
    return {P:G.P.deckKey,O:G.O.deckKey,on:SANDBOX.on,panel:!!document.getElementById("sbx"),active:G.active,replayed:!!G.replayed};})()`);
  assert.equal(r.P, "m_lillia");
  assert.equal(r.O, "m_jinx");
  assert.equal(r.on, true);
  assert.equal(r.panel, true);
  assert.equal(r.active, "P");
  assert.equal(r.replayed, true, "la partie ne doit jamais compter dans les statistiques");
});

test("fin de tour : l'autre camp passe en bas", async () => {
  const r = await page.eval(`(async()=>{${W}const before=G.P.deckKey; document.getElementById("endturn").click(); await W(2500);
    return {before,after:G.P.deckKey,active:G.active,phase:G.phase};})()`);
  assert.equal(r.before, "m_lillia");
  assert.equal(r.after, "m_jinx");
  assert.equal(r.active, "P");
  assert.equal(r.phase, "action");
});

test("en pleine partie : « Modifier la scène » ajoute une carte, « Recommencer » remet la scène", async () => {
  const r = await page.eval(`(async()=>{${W}const h=G.P.hand.length,out={}; document.querySelector('#sbx [data-la="mod"]').click(); await W(300);
    document.querySelector('#labo [data-lbz="main:P"]').click(); await W(200); const q=document.getElementById("lbq"); q.value="poro"; q.dispatchEvent(new Event("input",{bubbles:true})); await W(200);
    document.querySelector('#labo [data-lbk]').click(); await W(200); document.querySelector('#labo [data-lb="ferme"]').click(); await W(100); document.querySelector('#labo [data-lb="jouer"]').click(); await W(400);
    out.plus=G.P.hand.length-h; out.ferme=!document.getElementById("labo"); G.P.hand.pop(); G.P.score=5; render(); await W(100); document.querySelector('#sbx [data-la="rec"]').click(); await W(300);
    out.main=G.P.hand.length-h; out.score=G.P.score; return out;})()`);
  assert.deepEqual(r, { plus: 1, ferme: true, main: 1, score: 0 });
});

test("table vide : poser, régler, annuler, enregistrer, puis relire la scène à l'identique", async () => {
  const r = await page.eval(`(async()=>{${W}const o={};window.confirm=()=>true;window.prompt=()=>"Ma scène <test>";const L=q=>document.querySelector("#labo "+q),clic=async q=>{L(q).click();await W(60);};
    laboTable();await W(300);const pose=async(z,n)=>{await clic('[data-lbz="'+z+'"]');const q=document.getElementById("lbq");q.value=n;q.dispatchEvent(new Event("input",{bubbles:true}));await W(60);await clic("[data-lbk]");await clic('header [data-lb="ferme"], .lb-feuille [data-lb="ferme"]');};
    await pose("bf:0:P","fiora");await pose("bf:1:O","lucian");await pose("base:P","b.f. sword");await pose("main:P","discipline");await clic('[data-lb="r+:P:Ca"]');await clic('[data-lb="r+:P:Ca"]');await clic('[data-lb="pt:P:1"]');
    const u=G.bfs[0].units[0];await clic('[data-lbc="u:'+u.uid+'"]');await clic('[data-lb="etat:0"]');await clic('[data-lb="dg:1"]');await clic('[data-lb="buff"]');await clic('[data-lb="ferme"]');
    o.u=[G.bfs[0].units.length,G.bfs[1].units.length,G.bfs[0].ctrl,G.bfs[1].ctrl,G.bfs[0].units[0].ready,G.bfs[0].units[0].dmg,G.bfs[0].units[0].buff,G.P.gearFree.length,G.P.hand.length,G.P.runes.length,G.P.score];
    await clic('[data-lb="vider"]');o.vide=allUnits().length;await clic('[data-lb="undo"]');o.annule=allUnits().length;await clic('[data-lb="garder"]');
    const s=JSON.parse(RiftboundStorage.getItem("rb_labo"))[0];o.nom=s.n;const d1=JSON.stringify(rbLabo.decrire());rbLabo.lancer(rbLabo.dec(rbLabo.enc(rbLabo.decrire())));o.pareil=JSON.stringify({...rbLabo.decrire(),n:""})===JSON.stringify({...JSON.parse(d1),n:""});return o;})()`);
  assert.deepEqual(r.u, [1, 1, "P", "O", false, 1, 1, 1, 1, 2, 1]);
  assert.deepEqual([r.vide, r.annule, r.pareil], [0, 2, true]); assert.equal(r.nom, "Ma scène <test>");
});

test("le bot retrouve le niveau du joueur en quittant une scène", async () => {
  const r = await page.eval(`(async()=>{${W}window.confirm=()=>true;setAILevel(1);rbLabo.experience("combat");await W(400);const a=AI_LEVEL;document.querySelector('#sbx [data-la="menu"]').click();await W(400);const b=AI_LEVEL;setAILevel(4);closeModal();newGame("m_kaisa","m_viktor");const c=AI_LEVEL;closeModal();setAILevel(2);return [a,b,c]})()`);
  assert.deepEqual(r, [3, 1, 4]);
});

test("une victoire dans une scène ne compte nulle part", async () => {
  const r = await page.eval(`(async()=>{${W}window.confirm=()=>true;const f=()=>["rb_profile","rb_ladder","rb_history","rb_replay"].map(k=>RiftboundStorage.getItem(k)).join("|")+JSON.stringify(profile().history);G.over=true;G.shownEnd=true;const a=f();rbLabo.experience("huit");await W(300);G.over=true;G.winner="P";render();try{recordGame()}catch(e){}await W(500);return a===f()})()`);
  assert.equal(r, true);
});

test("lien de partage : la scène s'ouvre ; un lien abîmé ou piégé ne casse rien", async () => {
  const url = (await page.eval("location.href")).split(/[?#]/)[0];
  const code = await page.eval(`rbLabo.enc({n:"Partagée",P:{b:["o232"],h:["disc"]},u:[[[],[]],[[],["s113"]]]})`);
  await page.goto(url + "?scene=" + code); await page.sleep(2200);
  assert.deepEqual(await page.eval(`[!!(G&&G.sandbox),G.sbScene,G.P.base.length,G.bfs[1].units.length,location.search,document.getElementById("modal").classList.contains("show")]`), [true, "Partagée", 1, 1, "", false]);
  const piege = await page.eval(`rbLabo.enc({n:"<img src=x onerror=window.PIEGE=1>",bf:["__proto__",7],P:{b:["__proto__",["o232",{d:"x",m:1e9,q:["constructor"]}],{a:1}],h:"abc",r:[null,"ZZ","F"],l:"constructor",c:"<b>",x:-5},O:null,u:[[["s113"],["s113"]],5],k:[[9,"P","disc"],7]})`);
  for (const c of [piege, "abime!!", "e30"]) { await page.goto(url + "?scene=" + c); await page.sleep(1800);
    const r = await page.eval(`(async()=>{await new Promise(r=>setTimeout(r,200));return [typeof PIEGE,!!document.querySelector("#sbx img[src=x]")]})()`); assert.deepEqual(r, ["undefined", false]); }
  await page.goto(url); await page.sleep(1200);
});

test("anglais : aucun mot français dans l'accueil, l'établi, les réglages et les expériences", async () => {
  const url = await page.eval("location.href"); await page.eval(`RiftboundStorage.setItem("rb_lang","en")`); await page.goto(url); await page.sleep(1500);
  const r = await page.eval(`(async()=>{${W}window.confirm=()=>true;const FR=/[éèêàùç]|\\b(tu|ton|ta|tes|cartes?|champs?|une|les|des|ou|sans|unités|couleurs?|Furie|Calme|Esprit|Ordre|Corps|Aucune?|Poser|Retirer|touche)\\b/i,out={};
    const lire=(n,q)=>{const o=document.querySelector(q),t=[];if(!o){out[n]=["absent"];return;}const w=document.createTreeWalker(o,4);let x;while(x=w.nextNode())t.push(x.nodeValue.trim());o.querySelectorAll("[aria-label],[title],[placeholder]").forEach(e=>["aria-label","title","placeholder"].forEach(a=>e.getAttribute(a)&&t.push(e.getAttribute(a))));out[n]=[...new Set(t)].filter(x=>FR.test(x)&&!/sc[eè]ne <test>/.test(x)).slice(0,6);};
    showHome("sandbox");await W(500);lire("accueil","#home .lb-acc");laboTable();await W(400);lire("etabli","#labo");document.querySelector('#labo [data-lbz="ter:0"]').click();await W(500);lire("champs","#labo .lb-feuille");
    document.querySelector('#labo [data-lb="ferme"]').click();document.querySelector('#labo [data-lbp="P"]').click();await W(300);lire("reglages","#labo .lb-feuille");document.querySelector('#labo [data-lb="ferme"]').click();document.querySelector('#labo [data-lbz="base:P"]').click();await W(200);document.querySelector("#labo [data-lbk]").click();document.querySelector('#labo [data-lb="ferme"]').click();document.querySelector('#labo [data-lbc]').click();await W(400);lire("fiche","#labo .lb-feuille");document.querySelector('#labo [data-lb="ferme"]').click();document.querySelector('#labo [data-lb="jouer"]').click();
    for(const e of rbLabo.EXP()){rbLabo.experience(e.id);await W(250);lire(e.id,"#sbx");}return out})()`);
  await page.eval(`RiftboundStorage.setItem("rb_lang","fr")`); await page.goto(url); await page.sleep(1200);
  for (const [k, v] of Object.entries(r)) assert.deepEqual(v, [], k);
});

test("abandon : pas d'historique, panneau retiré", async () => {
  const r = await page.eval(`(async()=>{${W}const h0=profile().history.length; window.confirm=()=>true; showHome(); await W(300);
    document.getElementById("habandon")?.click(); await W(500);
    return {h0,h1:profile().history.length,panel:!!document.getElementById("sbx"),on:SANDBOX.on,btn:!!document.getElementById("habandon"),g:!!G};})()`);
  assert.equal(r.h1, r.h0);
  assert.equal(r.panel, false);
  assert.equal(r.on, false);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
