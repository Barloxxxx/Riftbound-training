// Parcours « Apprendre à jouer », partie guidée (étape 9), proposition aux nouveaux joueurs, journal du tirage.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import { joueur, chapitre } from "./lib/lecons.mjs";

let game, p, J, url;
before(async () => { game = await openGame(); p = game.page; J = joueur(p, false); url = await p.eval("location.href"); await J.ecran(url); });
after(async () => { await game?.close(); });

test("le parcours : 9 étapes, deck, couleurs, guide ; l'animation mène à la leçon", async () => {
  const r = await p.eval(`(()=>{showTutoHub();return {n:document.querySelectorAll(".lc-e").length,deck:!!document.getElementById("lcdeck"),coul:!!document.getElementById("tucolors"),guide:!!document.getElementById("lcg")}})()`);
  assert.deepEqual(r, { n: 9, deck: true, coul: true, guide: true });
  await p.eval(`document.getElementById("lcdeck").click()`); await p.sleep(300);
  assert.ok(await p.eval(`!!document.getElementById("tsstage")`), "l'animation « construire un deck » s'ouvre");
  await p.eval(`(()=>{closeModal();showTutoHub();document.getElementById("lcgo").click()})()`); await p.sleep(400);
  assert.equal(await p.eval("rbApprendre.etat().i"), 0);
  for (let n = 0; n < 120; n++) { const e = await p.eval("rbApprendre.etat()"); if (e.bilan && e.fini) break; await p.eval(e.jeu ? `[...document.querySelectorAll(".ap-ok")].forEach(x=>rbApprendre.etat().jeu&&x.click())` : `document.querySelector(".ap-suiv").click()`); await p.sleep(40); }
  await p.eval(`document.querySelector(".ap-suiv").click()`); await p.sleep(700);
  assert.deepEqual(await p.eval("({i:TUL.i,s:TUL.step,ap:!!document.getElementById('ap')})"), { i: 0, s: 0, ap: false });
});

test("les touches du clavier ne jouent pas la partie cachée derrière une animation", async () => {
  await p.eval(`(()=>{TUL=null;window.NG_FORCE={first:"P"};newGame("train","train");closeModal();G.phase="action";render();window.T0=G.turnNo;rbApprendre.ouvre(0)})()`); await p.sleep(300);
  for (const [key, code, vk] of [[" ", "Space", 32], ["e", "KeyE", 69], ["1", "Digit1", 49]]) for (const type of ["keyDown", "keyUp"]) await p.send("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk });
  await p.sleep(500);
  assert.deepEqual(await p.eval("({t:G.turnNo===T0,a:G.active,m:G.P.hand.length>0,ap:!!document.getElementById('ap')})"), { t: true, a: "P", m: true, ap: true });
  for (const type of ["keyDown", "keyUp"]) await p.send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  assert.equal(await p.eval("!!document.getElementById('ap')"), false);
});

test("étape 9 : bot Facile et conseils, puis le niveau choisi par le joueur revient", async () => {
  await p.eval(`(()=>{closeModal();setAILevel(4);startLesson(8)})()`); await p.sleep(400);
  assert.deepEqual(await p.eval("({l:AI_LEVEL,g:G.guide,f:G.first})"), { l: 1, g: 1, f: "P" });
  await p.eval(`(()=>{const m=document.getElementById("mok");if(m)m.click()})()`); await J.att(`G.phase==="action"&&G.active==="P"&&!G.busy`); await J.att(`document.querySelector("#lcguide p")&&document.querySelector("#lcguide p").innerText.length>10`);
  await p.eval(`document.querySelector("#lcguide button").click()`); await p.sleep(700); assert.equal(await p.eval("!!document.getElementById('lcguide')"), false);
  assert.equal(await p.eval("AI_LEVEL"), 1, "masquer les conseils garde le bot Facile");
  assert.deepEqual(await p.eval(`(()=>{newGame("train","train");return {l:AI_LEVEL,s:APP_RUNTIME.storage.getItem("rb_ai_level")}})()`), { l: 4, s: "4" });
  await p.eval("startLesson(8)"); await p.sleep(300); await p.eval("G.over=true"); await p.sleep(700); assert.equal(await p.eval("AI_LEVEL"), 4);
  await p.eval("startLesson(8)"); await p.sleep(300); await p.eval("startPuzzle(0)"); assert.equal(await p.eval("AI_LEVEL"), 3); await p.eval(`newGame("train","train")`); assert.equal(await p.eval("AI_LEVEL"), 4);
  await p.eval("setAILevel(2)");
});

test("l'accueil propose la partie guidée à un nouveau joueur seulement", async () => {
  const r = await p.eval(`(()=>{closeModal();setGameState(null);const q=profile();const h=q.history;q.history=[];saveProfile(q);showHome();const a=!!document.getElementById("hguide");q.history=[{t:1,win:true,p:"train",o:"train"}];saveProfile(q);let b=null;try{drawHome();b=!!document.getElementById("hguide")}catch(e){b=String(e)}q.history=h;saveProfile(q);drawHome();return {a,b}})()`);
  assert.deepEqual(r, { a: true, b: false });
  await p.eval(`document.getElementById("hguide").click()`); await p.sleep(300); assert.equal(await p.eval("G&&G.guide"), 1);
});

test("journal : « Tu commences » n'est écrit qu'une fois le tirage fait, et dit la vérité", async () => {
  const lire = `G.log.map(l=>l.t||l.txt||l.text||l.m||JSON.stringify(l)).filter(t=>/commence/.test(t))`;
  for (const f of ["P", "O"]) { const r = await p.eval(`(()=>{localStorage.setItem("rb_toss","0");window.NG_FORCE={first:"${f}"};newGame("m_kaisa","m_viktor");return ${lire}})()`); assert.equal(r.length, 1); assert.match(r[0], f === "P" ? /Tu commences/ : /L'adversaire commence/); }
  const r = await p.eval(`(async()=>{localStorage.setItem("rb_toss","1");newGame("m_kaisa","m_viktor");const avant=${lire}.length;document.getElementById("tossskip").click();const b=document.getElementById("tossop")||document.getElementById("tossgo");const moi=!!document.getElementById("tossop");b.click();const apres=${lire};localStorage.setItem("rb_toss","0");return {avant,n:apres.length,t:apres[0],first:G.first}})()`);
  assert.equal(r.avant, 0); assert.equal(r.n, 1); assert.equal(r.first, "O"); assert.match(r.t, /laisses commencer l'adversaire|adversaire choisit de commencer/);
});
