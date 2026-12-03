// Phase 4c : les :has() coûteux remplacés par des classes/identifiants donnent le même résultat visuel.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("panneaux des conseils et du journal : identifiants posés, conseils masqués dans la colonne (quitguard)", async () => {
  const r = await page.eval(`(()=>({hints:!!document.querySelector("#rb-panel-hints #hints"),log:!!document.querySelector("#rb-panel-log #log"),
    hidden:getComputedStyle(document.getElementById("rb-panel-hints")).display}))()`);
  assert.equal(r.hints, true); assert.equal(r.log, true);
  assert.equal(r.hidden, "none"); // .app>aside .panel:has(#hints){display:none!important}
});

test("fenêtre ouverte / fermée : la classe rb-modal-open suit #modal.show", async () => {
  const r = await page.eval(`(async()=>{openModal("<h2>test</h2>");await Promise.resolve();const a=document.body.classList.contains("rb-modal-open");
    closeModal();await Promise.resolve();const b=document.body.classList.contains("rb-modal-open");return [a,b];})()`);
  assert.deepEqual(r, [true, false]);
});

test("barre de cible : la classe rb-tgt-open suit #tgtbar.show", async () => {
  const r = await page.eval(`(async()=>{const t=document.getElementById("tgtbar");t.classList.add("show");await Promise.resolve();const a=document.body.classList.contains("rb-tgt-open");
    t.classList.remove("show");await Promise.resolve();return [a,document.body.classList.contains("rb-tgt-open")];})()`);
  assert.deepEqual(r, [true, false]);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
