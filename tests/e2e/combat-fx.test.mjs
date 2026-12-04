// Combats : récapitulatif dans le journal après chaque combat ; plus d'écran de combat plein écran sur téléphone.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("le journal résume le combat (forces, morts, résultat)", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};setAnim("off");newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const bf=G.bfs[0];bf.units=[];bf.ctrl="O";const a=mkUnit("o052","P",true);a.mods.push(6);const d=mkUnit("o210","O",true);bf.units.push(a,d);
    G.combat={b:0,att:"P",done:()=>{},aiActs:0};await resolveCombat();setAnim("full");
    return {line:G.log.find(x=>/Might contre/.test(x.t))?.t||"",mcb:!!document.querySelector("#mcb.on")};})()`);
  assert.match(r.line, /^Tu attaques .+ : 8 Might contre 2\. Meurt : Daring Poro \(adverse\)\. Conquête \(\+1 point pour toi\)\.$/);
  assert.equal(r.mcb, false);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
