// Apparences à l'essai : Classique par défaut, Néon et Grimoire au choix dans Options (gardé dans le navigateur).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("Options : choisir une apparence change le site et reste en mémoire", async () => {
  const r = await page.eval(`(async()=>{try{closeModal()}catch(e){};localStorage.removeItem("rb_theme");setTheme("classic");showHome("options");
    const before=[document.body.classList.contains("th-neon"),document.body.classList.contains("th-grim")];
    const btns=[...document.querySelectorAll("[data-rbtheme]")].map(b=>b.dataset.rbtheme);
    document.querySelector('[data-rbtheme="neon"]').click();
    const neon=[document.body.classList.contains("th-neon"),localStorage.getItem("rb_theme")];
    document.querySelector('[data-rbtheme="grim"]').click();
    const grim=[document.body.classList.contains("th-grim"),document.body.classList.contains("th-neon")];
    document.querySelector('[data-rbtheme="classic"]').click();
    return {before,btns,neon,grim,after:[document.body.className.includes("th-"),localStorage.getItem("rb_theme")]};})()`);
  assert.deepEqual(r.before, [false, false]);
  assert.deepEqual(r.btns, ["classic", "neon", "grim"]);
  assert.deepEqual(r.neon, [true, "neon"]);
  assert.deepEqual(r.grim, [true, false]);
  assert.deepEqual(r.after, [false, "classic"]);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
