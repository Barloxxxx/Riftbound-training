// Unités identiques regroupées (×N) dans une rangée chargée ; la pastille déplie le groupe.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("4 unités identiques : une seule visible avec ×4, la pastille les déplie", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const bf=G.bfs[0];bf.units=[];for(let i=0;i<4;i++)bf.units.push(mkUnit("o052","P",true));const g=mkUnit("o052","P",true);g.gear=[{gid:9,k:"bfsword"}];bf.units.push(g);render();
    const lane=document.querySelector("#bfs .bf .lane.me");const vis=()=>[...document.querySelector("#bfs .bf .lane.me").querySelectorAll(".unitwrap")].filter(w=>!w.classList.contains("rb-dup")).length;
    const before={vis:vis(),badge:lane.querySelector(".rb-stackn")?.textContent};
    lane.querySelector(".rb-stackn").click();await new Promise(r=>setTimeout(r,50));
    const opened={vis:vis(),badge:document.querySelector("#bfs .bf .lane.me .rb-stackn")?.textContent,sel:G.sel.size};
    return {before,opened};})()`);
  assert.deepEqual(r.before, { vis: 2, badge: "×4" });
  assert.deepEqual(r.opened, { vis: 5, badge: "▴", sel: 0 });
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
