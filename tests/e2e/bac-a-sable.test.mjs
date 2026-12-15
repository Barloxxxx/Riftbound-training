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

test("outils du panneau : piocher et ajouter une carte", async () => {
  const r = await page.eval(`(async()=>{${W}const h=G.P.hand.length; document.querySelector('#sbx [data-sb="draw"]').click(); await W(300);
    const q=document.getElementById("sbq"); q.value="poro"; q.dispatchEvent(new Event("input",{bubbles:true})); await W(200);
    document.querySelector('#sbx [data-sb^="add:"]').click(); await W(300); return {h,h2:G.P.hand.length};})()`);
  assert.equal(r.h2, r.h + 2);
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
