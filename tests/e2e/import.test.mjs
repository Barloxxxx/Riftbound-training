// Import de decks : pour chacun des 54 decks méta, export en code puis réimport, et import en texte
// sous plusieurs formats de sites (en-têtes avec nombre, « 3x », « x3 », codes de carte, puces, tabulations).
// Port de l'ancien tests/import.py.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

// Exécutée dans la page (sérialisée avec toString) : utilise les globales du jeu.
function checkImports() {
  const R = { F: "Fury", Ca: "Calm", M: "Mind", B: "Body", Ch: "Chaos", Or: "Order" };
  const res = { ok: 0, bad: [] };
  const codeOf = n => { const c = Object.entries(RB_CODES).find(([, v]) => v[0] === n); return c ? c[0] : null; };
  for (const [key, D] of Object.entries(DECKS)) {
    if (!/^m_/.test(key)) continue;
    const L = LEGS[D.legend];
    const main = Object.entries(D.list).filter(([, n]) => n), bf = D.bfs.map(x => BFS[x].name), ru = Object.entries(D.runes);
    const exp = main.reduce((a, [, n]) => a + n, 0);
    const V = {
      code: deckToCode({ legend: D.legend, champ: D.champ, list: D.list, bfs: D.bfs, runes: D.runes, side: D.side || {}, neeko: D.neeko || [] }),
      texte: ["Legend:", "1 " + L.name, "Champion:", "1 " + C[D.champ].name, "MainDeck:", ...main.map(([k, n]) => n + " " + C[k].name),
        "Battlefields:", ...bf.map(x => "1 " + x), "Runes:", ...ru.map(([d, n]) => n + " " + R[d] + " Rune")].join("\n"),
      entetes: ["LEGEND (1)", "- 1 " + L.name, "MAIN DECK (" + exp + ")", ...main.map(([k, n]) => "- " + n + "x " + C[k].name),
        "BATTLEFIELDS (3)", ...bf.map(x => "- " + x), "RUNES (12)", ...ru.map(([d, n]) => "- " + R[d] + " Rune x" + n)].join("\n"),
      codes: ["Legend:", "1 " + (L.id ? L.id.toUpperCase() : L.name), "MainDeck:", ...main.map(([k, n]) => n + "\t" + (codeOf(C[k].name) || C[k].name)),
        "Battlefields:", ...bf.map(x => "1 " + x), "Runes:", ...ru.map(([d, n]) => n + " " + R[d] + " Rune")].join("\r\n"),
    };
    for (const [f, t] of Object.entries(V)) {
      let r;
      try { r = importDeck(t); } catch (e) { res.bad.push([key, f, "plantage " + String(e).slice(0, 80)]); continue; }
      if (r.err) { res.bad.push([key, f, r.err]); continue; }
      const got = Object.values(r.deck.list).reduce((a, b) => a + b, 0), gotR = Object.values(r.deck.runes).reduce((a, b) => a + b, 0);
      if (r.deck.legend !== D.legend || got !== exp || r.deck.bfs.length !== D.bfs.length || gotR !== ru.reduce((a, [, n]) => a + n, 0) || r.unknown.length)
        res.bad.push([key, f, { leg: r.deck.legend === D.legend, cartes: got + "/" + exp, bfs: r.deck.bfs.length, runes: gotR, inconnues: r.unknown.slice(0, 3) }]);
      else res.ok++;
    }
  }
  return res;
}

test("54 decks × 4 formats se réimportent à l'identique", async () => {
  const r = await page.eval(`(${checkImports.toString()})()`);
  assert.deepEqual(r.bad, []);
  assert.equal(r.ok, 54 * 4);
});

test("fenêtre d'import : « Retour » ramène à « Mes decks », « Fermer » ferme", async () => {
  await page.eval("showDeckManager()");
  await page.click("#dimp"); await page.sleep(200);
  await page.click("#dback"); await page.sleep(200);
  const title = await page.eval("document.querySelector('#mbox h2').textContent");
  await page.click("#dclose"); await page.sleep(200);
  const shown = await page.eval("document.getElementById('modal').classList.contains('show')");
  assert.equal(title, "Mes decks");
  assert.equal(shown, false);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
