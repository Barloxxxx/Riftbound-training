// Sorts : la carte du bot claque au centre, puis flèche et effet ; rien ne reste à l'écran et le sort se résout.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("sort du bot : carte au centre, effet joué, écran propre ensuite", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};setAnim("full");newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const bf=G.bfs[0];bf.units=[];const t=mkUnit("o052","P",true);bf.units.push(t,mkUnit("o210","O",true));render();
    G.active="O";G.O.hand.push("backoff");G.O.runes=Array.from({length:4},()=>({dom:C.backoff.dom,ready:true}));G.O.pool={e:0,p:{}};
    const p=playCard("O","backoff",{from:"hand",T:[t]});await new Promise(r=>setTimeout(r,250));
    const stage=!!document.querySelector(".rbc-stage .rbc-card");const stamp=document.querySelector(".rbc-stamp")?.textContent||"";
    await p;await new Promise(r=>setTimeout(r,900));
    return {stage,stamp,stun:!!t.stun,left:document.querySelectorAll(".rbc-stage,.rbc-svg").length};})()`);
  assert.equal(r.stage, true);
  assert.equal(r.stamp, "Action");
  assert.equal(r.stun, true);
  assert.equal(r.left, 0);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
