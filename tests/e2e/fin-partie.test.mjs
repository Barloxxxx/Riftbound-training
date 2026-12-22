// Fin de partie : retour à l'accueil sans revanche ; revanche en ligne entre deux joueurs simulés
// (deux cadres ?mock=host / ?mock=guest reliés par la page, transport de test de net.js).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });
const sleep = ms => new Promise(r => setTimeout(r, ms));

test("contre le bot : bouton « Retour à l'accueil », et la croix ramène aussi à l'accueil", async () => {
  const r = await page.eval(`(async()=>{try{closeModal()}catch(e){};newGame("m_kaisa","m_viktor");await new Promise(r=>setTimeout(r,300));
    document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    G.P.score=8;checkWin();render();await new Promise(r=>setTimeout(r,300));
    const btn=!!document.getElementById("endhome");document.querySelector("#mbox .mclose").click();await new Promise(r=>setTimeout(r,200));
    return {btn,home:document.getElementById("home").classList.contains("show"),modal:document.getElementById("modal").classList.contains("show")};})()`);
  assert.deepEqual(r, { btn: true, home: true, modal: false });
});

test("en ligne : écran de fin même si une fenêtre de la partie était restée ouverte, revanche, départ d'un joueur", async () => {
  const url = await page.eval("location.href.split('?')[0]");
  await page.eval(`(()=>{document.open();document.write('<!doctype html><body style="margin:0;display:flex"><iframe id="h" src="${url}?mock=host" style="width:50%;height:900px;border:0"></iframe><iframe id="g" src="${url}?mock=guest" style="width:50%;height:900px;border:0"></iframe></body>');document.close();
    window.addEventListener("message",e=>{const d=e.data;if(!d||!d.mock||d.to)return;const to=d.from==="host"?"guest":"host";document.getElementById(to==="host"?"h":"g").contentWindow.postMessage({mock:1,to,t:d.t},"*");});return 1;})()`);
  await sleep(4000);
  const ev = js => page.eval(js, { timeout: 20000 });
  const st = w => ev(`(()=>{const w=document.getElementById("${w}").contentWindow;return JSON.parse(w.eval("JSON.stringify({gid:G&&G.gid,on:NET.on,over:G&&G.over,home:!!document.querySelector('#home.show'),h2:document.getElementById('modal').classList.contains('show')?(document.getElementById('mbox').querySelector('h2')||{}).textContent:null,btns:[...document.querySelectorAll('#mbox button')].map(b=>b.id||b.textContent.trim().slice(0,20)),txt:document.getElementById('mbox').innerText})"));})()`);
  await ev(`(()=>{const H=document.getElementById("h").contentWindow,Gw=document.getElementById("g").contentWindow;for(const w of [H,Gw]){w.localStorage.setItem("rb_toss","0");try{w.closeModal()}catch(e){}}H.createGame("m_kaisa");setTimeout(()=>Gw.joinGame("mock1","m_viktor"),300);return 1;})()`);
  await sleep(2500);
  let h = await st("h"), g = await st("g");
  assert.ok(h.gid && h.gid === g.gid, "la partie démarre des deux côtés");
  assert.equal(g.h2, "Qui commence ?"); // fenêtre de la partie encore ouverte chez l'invité
  // fin de partie pendant que l'invité a encore « Qui commence ? » ouvert
  await ev(`(()=>{document.getElementById("h").contentWindow.eval("closeModal();G.P.score=8;checkWin();render();syncNow();");return 1;})()`);
  for (let i = 0; i < 40; i++) { await sleep(250); h = await st("h"); g = await st("g"); if (h.h2 === "Victoire !" && g.h2 === "Défaite") break; }
  assert.equal(h.h2, "Victoire !"); assert.equal(g.h2, "Défaite");
  assert.ok(h.btns.includes("rematch") && h.btns.includes("netclose"));
  // revanche (mêmes decks)
  const gid0 = h.gid;
  await ev(`(()=>{document.getElementById("h").contentWindow.document.getElementById("rematch").click();return 1;})()`);
  await sleep(2000);
  h = await st("h"); g = await st("g");
  assert.ok(h.gid !== gid0 && h.gid === g.gid && !h.over, "revanche lancée des deux côtés");
  // nouvelle fin, l'invité ferme (croix) : retour à l'accueil, l'hôte est prévenu
  await ev(`(()=>{document.getElementById("h").contentWindow.eval("closeModal();G.O.score=8;checkWin();render();syncNow();");return 1;})()`);
  for (let i = 0; i < 40; i++) { await sleep(250); h = await st("h"); g = await st("g"); if (h.btns.includes("netclose") && g.btns.includes("netclose")) break; } // les deux écrans de fin sont ouverts
  await ev(`(()=>{document.getElementById("g").contentWindow.document.querySelector("#mbox .mclose").click();return 1;})()`);
  await sleep(1200);
  h = await st("h"); g = await st("g");
  assert.deepEqual([g.on, g.home], [false, true], "l'invité est revenu à l'accueil, hors ligne");
  assert.ok(/retourné à l'accueil/.test(h.txt), "l'hôte voit que son ami est parti");
  assert.ok(!h.btns.includes("rematch") && !h.btns.includes("rematch2"), "plus de bouton revanche");
  await ev(`(()=>{document.getElementById("h").contentWindow.document.getElementById("netclose").click();return 1;})()`);
  await sleep(800);
  h = await st("h");
  assert.deepEqual([h.on, h.home], [false, true]);
  // une nouvelle partie en ligne peut démarrer ensuite
  await ev(`(()=>{const H=document.getElementById("h").contentWindow,Gw=document.getElementById("g").contentWindow;H.createGame("m_jinx");setTimeout(()=>Gw.joinGame("mock1","m_ahri"),300);return 1;})()`);
  await sleep(2500);
  h = await st("h"); g = await st("g");
  assert.ok(h.on && g.on && h.gid === g.gid && !h.over, "nouvelle partie en ligne");
});
