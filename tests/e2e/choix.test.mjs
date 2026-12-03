// Fenêtres de choix : deux cartes au même nom (ex. deux Bomb) indiquent où elles se trouvent.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("deux Bomb : chaque choix précise son champ de bataille, et renvoie la bonne", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    G.P.gear=[{gid:9001,k:"bomb",ready:true,bf:0},{gid:9002,k:"bomb",ready:true,bf:1}];
    const p=chooseOpt("P",{title:"Test",body:"",options:gearOf("P").map(x=>({label:nm(x.k),value:x})).concat([{label:"Non",value:null}])});
    await new Promise(r=>setTimeout(r,100));
    const labels=[...document.querySelectorAll("[data-opt]")].map(b=>b.textContent.replace(/\\s+/g," ").trim());
    const prev=[...document.querySelectorAll(".mcardprev figcaption")].map(f=>f.textContent);
    document.querySelector('[data-opt="1"]').click();const v=await p;
    return {labels,prev,gid:v.gid,names:[G.bfs[0].name,G.bfs[1].name]};})()`);
  assert.deepEqual(r.labels, [`Bomb — sur ${r.names[0]}`, `Bomb — sur ${r.names[1]}`, "Non"]);
  assert.equal(r.gid, 9002);
  assert.ok(!r.prev.some(t => r.names.some(n => t.startsWith(n))), "les champs ne doivent pas apparaître en aperçu");
});

test("choix sans doublon : libellés inchangés", async () => {
  const r = await page.eval(`(async()=>{const p=chooseOpt("P",{title:"Test",body:"",options:[{label:"Oui",value:1},{label:"Non",value:2}]});
    await new Promise(r=>setTimeout(r,50));const l=[...document.querySelectorAll("[data-opt]")].map(b=>b.textContent);
    document.querySelector('[data-opt="0"]').click();await p;return l;})()`);
  assert.deepEqual(r, ["Oui", "Non"]);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
