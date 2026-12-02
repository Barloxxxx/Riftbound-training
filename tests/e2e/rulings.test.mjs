// Suite de non-régression des rulings RiftJudge (port de l'ancien tests/rulings.py).
// Chaque cas démarre une partie neuve, la vide, met en place une situation minimale et compare
// le résultat obtenu au résultat attendu par le ruling. Les cas sont dans rulings.cases.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import CASES from "./rulings.cases.mjs";

// Partie neuve et vide ; les fonctions de choix remplacées par un cas sont restaurées après lui.
const PRELUDE = `
window.__T = async (fn) => {
  newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,200)); closeModal();
  G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});G.combat=null;G.P.gear=[];G.O.gear=[];
  const saved={chooseUnit,chooseOpt,chooseBF,chooseGear,pay,pickUnitP,payMaybe,assign};
  try { return await fn(); }
  finally { chooseUnit=saved.chooseUnit;chooseOpt=saved.chooseOpt;chooseBF=saved.chooseBF;chooseGear=saved.chooseGear;
            pay=saved.pay;pickUnitP=saved.pickUnitP;payMaybe=saved.payMaybe;assign=saved.assign; }
};
true`;

let game, page;
before(async () => { game = await openGame(); page = game.page; await page.eval(PRELUDE); });
after(async () => { await game?.close(); });

for (const { card, rule, js } of CASES) {
  test(`${card} — ${rule}`, async () => {
    const n0 = page.errors.length;
    const [got, expected] = await page.eval(`__T(async()=>{${js}})`, { timeout: 20000 });
    assert.deepEqual(got, expected);
    assert.deepEqual(page.errors.slice(n0), [], "erreur de page pendant le cas");
  });
}

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
