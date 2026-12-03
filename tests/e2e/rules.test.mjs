// Registre des règles (phase 4a) : après chargement, chaque fonction de règle passe encore par le registre,
// et les points principaux ont bien leurs couches.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("aucune fonction de règle n'a été remplacée hors du registre", async () => {
  assert.deepEqual(await page.eval("RULES.verify()"), []);
});

test("les points principaux sont dans le registre avec leurs couches", async () => {
  const n = await page.eval(`Object.fromEntries(["kill","bounce","moveFx","resolveCombat","counterWindow","spellDamage","assign","playCard","XH.might","XH.endTurn"].map(k=>[k,RULES.list(k).length]))`);
  for (const [k, v] of Object.entries(n)) assert.ok(v >= 2, `${k} : ${v} couche(s)`);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
