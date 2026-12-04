// Équipements attachés : chaque équipement est affiché sur l'unité (bonus et nom), et l'aperçu les liste.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("une unité équipée montre chaque équipement avec son bonus", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const u=mkUnit("o052","P",true);u.gear=[{gid:9101,k:"bfsword"},{gid:9102,k:"doran"}];G.P.base.push(u);
    const v=mkUnit("o052","P",true);G.P.base.push(v);render();
    const b=document.querySelector('.unit[data-u="'+u.uid+'"]'),c=document.querySelector('.unit[data-u="'+v.uid+'"]');
    return {tabs:[...b.querySelectorAll(".rb-geartab")].map(t=>t.textContent),geared:b.classList.contains("rb-geared"),
      plain:c.querySelectorAll(".rb-geartab").length,text:rbGearText(u)};})()`);
  assert.deepEqual(r.tabs, ["+3B.F. Sword", "+1Doran's Shield"]);
  assert.equal(r.geared, true);
  assert.equal(r.plain, 0);
  assert.equal(r.text, "Équipements : B.F. Sword (+3), Doran's Shield (+1)");
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
