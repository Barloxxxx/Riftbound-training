// Fenêtre de paiement : elle s'ouvre pour toutes les sortes de coût, en français et en anglais (trEN n'existe pas en français).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import { joueur } from "./lib/lecons.mjs";

let game, p, url;
before(async () => { game = await openGame(); p = game.page; url = await p.eval("location.href"); });
after(async () => { await game?.close(); });

for (const lang of ["fr", "en"]) test(`paiement (${lang}) : la fenêtre s'ouvre pour l'énergie, une couleur, toutes couleurs`, async () => {
  await p.eval(`RiftboundStorage.setItem("rb_lang","${lang}")`); await joueur(p, false).ecran(url);
  const r = await p.eval(`(async()=>{setAnim("off");const o=[];for(const cost of [{e:1,p:{}},{e:1,p:{F:1}},{e:2,p:{Ca:1,M:2}},{e:0,p:{B:1,Ch:1,Or:1}},{e:1,p:{A:2}}]){newGame("m_kaisa","m_viktor");closeModal();G.phase="action";G.active="P";
    G.pay={label:"x",cost,modes:new Map(),isSpell:true,res:()=>{}};renderPay();await new Promise(r=>setTimeout(r,250));o.push([!!document.getElementById("payOk"),document.getElementById("mbox").innerText.replace(/\\s+/g," ")]);G.pay=null;closeModal();}return o})()`);
  await p.eval(`RiftboundStorage.setItem("rb_lang","fr")`);
  assert.deepEqual(r.map(x => x[0]), [true, true, true, true, true]);
  if (lang === "fr") { assert.match(r[1][1], /recycler 1 rune Furie/); assert.match(r[1][1], /Runes Furie recyclées 0 \/ 1/); }
  else for (const [, t] of r) assert.doesNotMatch(t, /recycler|Énergie|recyclées|couleur|Furie/);
});
