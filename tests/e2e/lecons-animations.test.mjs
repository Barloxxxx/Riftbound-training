// Les 8 animations des règles (apprendre.js) : déroulées, touchées (mauvaises réponses d'abord), fermées, sur ordinateur et téléphone.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import { joueur, chapitre } from "./lib/lecons.mjs";

let game, url;
before(async () => { game = await openGame(); url = await game.page.eval("location.href"); });
after(async () => { await game?.close(); });

for (const tel of [false, true]) test(`${tel ? "téléphone" : "ordinateur"} : les 8 animations se déroulent, se touchent et se ferment`, async () => {
  const J = joueur(game.page, tel); await J.ecran(url); let faux = 0;
  for (let i = 0; i < 8; i++) faux += await chapitre(J, i);
  assert.ok(faux >= 3, `mauvaises réponses expliquées : ${faux}`);
  assert.deepEqual(await J.p.eval("TU.regles&&Object.keys(TU.regles).length"), 8);
  await J.p.eval("rbApprendre.ferme()"); assert.equal(await J.p.eval("!!document.getElementById('ap')"), false);
  assert.deepEqual(await J.p.eval("ERRS"), []);
});
