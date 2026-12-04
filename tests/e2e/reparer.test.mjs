// Options : « Réparer le site » vide le cache hors ligne et la partie sauvegardée, garde le profil, puis recharge.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("Réparer le site : partie sauvegardée oubliée, profil gardé, page rechargée", async () => {
  const before = await page.eval(`(async()=>{try{closeModal()}catch(e){};const p=profile();p.name="Testeur";saveProfile(p);
    localStorage.setItem("rb_save",JSON.stringify({t:Date.now()}));showHome("options");await new Promise(r=>setTimeout(r,200));
    const b=document.getElementById("hrepair");if(b)setTimeout(()=>b.click(),50);return !!b;})()`);
  assert.equal(before, true, "bouton « Réparer le site » dans Options");
  await new Promise(r => setTimeout(r, 3500));
  const after = await page.eval(`({save:localStorage.getItem("rb_save"),name:profile().name,url:location.search})`);
  assert.equal(after.save, null);
  assert.equal(after.name, "Testeur");
  assert.doesNotMatch(after.url, /repare/);
});
