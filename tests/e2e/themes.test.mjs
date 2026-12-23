// Apparences : Classique par défaut, Néon au choix dans Options (gardé dans le navigateur).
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
    setTheme("grim");const grim=[document.body.className.includes("th-"),localStorage.getItem("rb_theme")]; // apparence retirée : retour à Classique
    const essai=/essai|Grimoire/.test(document.getElementById("home").textContent);
    document.querySelector('[data-rbtheme="classic"]').click();
    return {before,btns,neon,grim,essai,after:[document.body.className.includes("th-"),localStorage.getItem("rb_theme")]};})()`);
  assert.deepEqual(r.before, [false, false]);
  assert.deepEqual(r.btns, ["classic", "neon"]);
  assert.deepEqual(r.neon, [true, "neon"]);
  assert.deepEqual(r.grim, [false, "classic"]); assert.equal(r.essai, false);
  assert.deepEqual(r.after, [false, "classic"]);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
