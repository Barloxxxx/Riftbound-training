// Simulation bot contre bot : chaque deck méta joue contre RB_SIM_PER adversaires (2 par défaut).
// Attendu : aucune partie en erreur, un vainqueur à chaque partie, aucune erreur de page.
// Port de l'ancien tests/simall.py.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

const PER = Number(process.env.RB_SIM_PER || 2);
let game, page, keys;

before(async () => {
  game = await openGame(); page = game.page;
  keys = await page.eval("Object.keys(DECKS).filter(k=>DECKS[k].meta)");
});
after(async () => { await game?.close(); });

test("les 54 decks méta sont chargés", () => { assert.equal(keys.length, 54); });

test(`simulation : chaque deck contre ${PER} adversaire(s)`, async t => {
  for (let i = 0; i < keys.length; i++) {
    for (let r = 1; r <= PER; r++) {
      const k = keys[i], o = keys[(i * 7 + r * 5) % keys.length];
      await t.test(`${k} contre ${o}`, async () => {
        const n0 = page.errors.length;
        const res = await page.eval(
          `runSimulation(${JSON.stringify(k)},${JSON.stringify(o)},1,2).then(R=>R.map(x=>({w:x.win,e:x.err||null,t:x.turns})))`,
          { timeout: 120000 });
        assert.equal(res.length, 1);
        assert.equal(res[0].e, null, `partie en erreur : ${res[0].e}`);
        assert.ok(res[0].w, "pas de vainqueur");
        assert.deepEqual(page.errors.slice(n0), [], "erreur de page");
      });
    }
  }
});

test("aucune erreur de page au total", () => { assert.deepEqual(page.errors, []); });
