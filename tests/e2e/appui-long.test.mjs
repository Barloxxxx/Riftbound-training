// Téléphone : appui long sur un champ ou une carte sans équipement → l'aperçu s'ouvre et la page reste réactive
// (avant : boucle sans fin dans equipements-unites.js, téléphone figé).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => {
  game = await openGame(); page = game.page;
  await page.send("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 1, mobile: true });
  await page.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
});
after(async () => { await game?.close(); });

async function longPress(sel) {
  const r = await page.eval(`(()=>{try{closeModal()}catch(e){};document.getElementById("mzoom")?.classList.remove("show");render();const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:"center"});const q=e.getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+Math.min(q.height/2,30)};})()`);
  assert.ok(r, "élément trouvé : " + sel);
  await page.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: r.x, y: r.y }] });
  await new Promise(res => setTimeout(res, 800));
  await page.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await new Promise(res => setTimeout(res, 300));
  return page.eval(`(()=>{const z=document.getElementById("mzoom");return {show:z.classList.contains("show"),gear:!!z.querySelector(".rb-mzg")}})()`, { timeout: 5000 });
}

test("appui long sur un champ : aperçu ouvert, page réactive", async () => {
  await page.eval(`(async()=>{AI_LEVEL=2;newGame("m_kaisa","m_vex");await new Promise(r=>setTimeout(r,300));try{closeModal()}catch(e){};return 1})()`);
  const z = await longPress("#bfs .bf");
  assert.equal(z.show, true);
  assert.equal(z.gear, false);
});

test("appui long sur une unité sans équipement, puis avec équipement", async () => {
  await page.eval(`(()=>{const u=mkUnit("o052","P",true);G.P.base.push(u);render();return 1})()`);
  const ok = await page.eval(`!!document.querySelector("#mybase .unit[data-u], .unit[data-u]")`);
  assert.ok(ok, "une unité sur le plateau");
  const z1 = await longPress(".unit[data-u]");
  assert.equal(z1.show, true);
  assert.equal(z1.gear, false);
  const g = await page.eval(`(()=>{const k="bfsword";const el=document.querySelector(".unit[data-u]");const u=allUnits().find(x=>String(x.uid)===el.dataset.u);u.gear=[{gid:9101,k}];render();return !!k})()`);
  assert.ok(g); const z2 = await longPress(".unit[data-u]"); assert.equal(z2.show, true); assert.equal(z2.gear, true);
});

test("vue 3D : l'appui long et le survol d'une unité équipée montrent aussi ses équipements", async () => {
  await page.eval(`(()=>{rbVue.choisis("relief");render();return 1})()`); await new Promise(r => setTimeout(r, 900));
  const z = await longPress("#p3 .p3-u.P"); assert.deepEqual(z, { show: true, gear: true });
  const s = await page.eval(`(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/hover:\\s*hover/.test(q)?{matches:true,addEventListener(){},addListener(){}}:m(q);document.querySelector("#p3 .p3-u.P .p3-f").dispatchEvent(new MouseEvent("mouseover",{bubbles:true}));return !!document.querySelector("#cardzoom .rb-gzl")})()`);
  assert.equal(s, true); await page.eval(`(()=>{rbVue.choisis("classique");return 1})()`);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
