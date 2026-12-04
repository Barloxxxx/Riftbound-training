// Enregistreur de blocage : si la page s'est arrêtée net pendant une partie, le prochain chargement l'affiche.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("partie arrêtée net : le diagnostic s'affiche au chargement suivant", async () => {
  // une page figée ne passe pas par « pagehide » : la note est remise juste après le nettoyage normal
  await page.eval(`(()=>{const put=()=>localStorage.setItem("rb_hb",JSON.stringify({t:Date.now(),v:"app.x.js",i:"Tour 5 · bot · phase action",s:"réflexion attaques 1/3 plan 2/8",tr:"O:action",idle:40}));addEventListener("pagehide",put);document.addEventListener("visibilitychange",put);return 1})()`);
  await page.send("Page.reload", {});
  await new Promise(r => setTimeout(r, 4500));
  const txt = await page.eval(`(document.getElementById("rb-err")||{}).textContent||""`);
  assert.match(txt, /arrêtée net/);
  assert.match(txt, /plan 2\/8/);
  assert.equal(await page.eval(`localStorage.getItem("rb_hb")`), null);
});

test("rechargement normal : pas de diagnostic", async () => {
  await page.eval(`(()=>{document.getElementById("rb-err")?.remove();return 1})()`);
  await page.send("Page.reload", {});
  await new Promise(r => setTimeout(r, 4000));
  assert.equal(await page.eval(`!!document.getElementById("rb-err")`), false);
});
