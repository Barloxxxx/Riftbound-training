// Les 8 leçons sur le plateau, jouées avec de vrais clics (ordinateur).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import { joueur, LECONS } from "./lib/lecons.mjs";

let game, J;
before(async () => { game = await openGame(); J = joueur(game.page, false); await J.ecran(await game.page.eval("location.href")); });
after(async () => { await game?.close(); });

for (const [i, joue] of LECONS.entries())
  test(`ordinateur : leçon ${i + 1}, avec les erreurs prévues`, async () => {
    await J.p.eval(`(()=>{window.__tuEnd=false;closeModal();setAnim("off");startLesson(${i})})()`); await J.p.sleep(500); await joue(J); await J.reussi(i);
  });
