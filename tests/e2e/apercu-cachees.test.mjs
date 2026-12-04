// Cartes cachées : ta propre carte face cachée s'affiche au survol ; celle de l'adversaire reste secrète.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("survol : ta carte cachée montre son aperçu, pas celle de l'adversaire", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const k=Object.keys(C).find(x=>C[x].hidden&&C[x].set&&!C[x].token&&cardImg(x));
    G.bfs[0].units.push(mkUnit("o052","P",true));G.bfs[1].units.push(mkUnit("o052","O",true));G.bfs[0].ctrl="P";G.bfs[1].ctrl="O";G.bfs[0].hidden={owner:"P",k};G.bfs[1].hidden={owner:"O",k};render();
    const mine=document.querySelector('[data-hid="0"]'),opp=document.querySelector('[data-hid="1"]');
    mine.dispatchEvent(new MouseEvent("mouseover",{bubbles:true}));await new Promise(r=>setTimeout(r,200));
    const zt=document.querySelector("#cardzoom .zt");
    return {mine:!!mine.dataset.zoom,opp:!!opp.dataset.zoom,zoomShown:document.getElementById("cardzoom").classList.contains("show"),txt:zt?zt.textContent:"",name:nm(k)};})()`);
  assert.equal(r.mine, true);
  assert.equal(r.opp, false);
  assert.equal(r.zoomShown, true);
  assert.ok(r.txt.includes(r.name), r.txt);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
