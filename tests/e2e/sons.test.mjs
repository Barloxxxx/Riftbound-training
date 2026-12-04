// Sons enregistrés (pwa/sons) : chargés au démarrage du son, joués à la place des sons synthétisés.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("les sons d'effets se chargent et se jouent sans erreur", async () => {
  const r = await page.eval(`(async()=>{SND.init();const t=Date.now();while(Date.now()-t<8000){const s=SND.samples();if(Object.keys(s).length>=11)break;await new Promise(r=>setTimeout(r,200));}
    SND.play("burn");SND.hit("zap",400);SND.play("click");return SND.samples();})()`, { timeout: 15000 });
  for (const [k, n] of Object.entries({ burn: 3, zap: 3, shield: 3, heal: 3, buff: 3, debuff: 2, click: 2, pickup: 2, draw: 2, pay: 1, place: 2 }))
    assert.equal(r[k], n, "variantes de " + k);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
