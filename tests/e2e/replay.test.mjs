// Bouton « ⟲ Rejouer le tour » : instantané au début de la phase d'action, restauration, partie finie,
// puis le tour suivant reprend normalement. Port de l'ancien tests/replay.py
// (TURN_SNAP est désormais interne à HistoryManager : on passe par canReplayTurn()).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

async function scenario() {
  const R = {};
  const wait = ms => new Promise(r => setTimeout(r, ms));
  window.confirm = () => true;
  newGame("m_kaisa", "m_viktor"); await wait(300); document.getElementById("mok").click();
  for (let i = 0; i < 400 && !(!SIM && G.active === "P" && G.phase === "action" && !G.busy); i++) await wait(50);
  R.phase = [G.active, G.phase];
  R.can = canReplayTurn();
  const h0 = G.P.hand.slice(), s0 = G.P.score;
  G.P.hand.splice(0, 2); G.P.score += 3; render();
  R.btn = !document.getElementById("replayturn").disabled;
  replayTurn();
  R.restored = [JSON.stringify(G.P.hand) === JSON.stringify(h0), G.P.score === s0, !!G.replayed];
  G.over = true; G.winner = "O"; render();
  R.canOver = canReplayTurn(); replayTurn();
  R.afterOver = [G.over, G.P.score === s0];
  const t = G.turnNo;
  document.getElementById("endturn").click();
  for (let i = 0; i < 400 && !(!SIM && G.active === "P" && G.phase === "action" && G.turnNo > t && !G.busy); i++) {
    await wait(50); if (G.combat && !G.busy) onResolveClick();
  }
  R.continued = [G.active, G.phase, G.turnNo > t, canReplayTurn()];
  return R;
}

test("rejouer le tour : restaure la main et le score, marche après défaite, puis la partie continue", async () => {
  const R = await page.eval(`(${scenario.toString()})()`, { timeout: 90000 });
  assert.deepEqual(R.phase, ["P", "action"], "début de la phase d'action du joueur");
  assert.equal(R.can, true, "instantané pris au début du tour");
  assert.equal(R.btn, true, "bouton actif");
  assert.deepEqual(R.restored, [true, true, true], "main, score, partie marquée rejouée");
  assert.equal(R.canOver, true, "possible après une défaite");
  assert.deepEqual(R.afterOver, [false, true], "partie relancée, score restauré");
  assert.deepEqual(R.continued, ["P", "action", true, true], "tour suivant normal, nouvel instantané");
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
