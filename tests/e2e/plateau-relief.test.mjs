// Vue « En relief » (plateau-relief.js), mise en page : réglage dans Options, aucun chevauchement (plateau presque vide,
// rempli au maximum ou tiré au hasard), puzzles et bac à sable, sur ordinateur, tablette et téléphone.
// Le jeu lui-même (clics, glisser, changement de vue, en ligne) : plateau-relief-jeu.test.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { page, pause, ecran, TAILLES, vue, ouvre, ferme } from "./lib/relief.mjs";
before(ouvre); after(ferme);

test("par défaut : vue en relief ; en vue classique, rien n'est créé ni modifié", async () => {
  await ecran(1440, 900, false, ""); await page.eval("partie()"); await pause(300); assert.deepEqual(await vue(), { relief: true, arene: "hidden" });
  await ecran(1440, 900, false, "classique");
  const r = await page.eval(`(()=>{partie();return {vue:rbVue.actuelle(),p3:!!document.getElementById("p3"),natif:/native code/.test(String(Element.prototype.getBoundingClientRect))&&/native code/.test(String(Element.prototype.animate))}})()`);
  assert.deepEqual(r, { vue: "classique", p3: false, natif: true });
});

test("Options : le réglage est dans son propre bloc, s'applique et reste après un rechargement", async () => {
  await ecran(1440, 900, false, "classique");
  const r = await page.eval(`(()=>{HOME_TAB="options";showHome();try{closeModal()}catch(e){}const b=document.querySelector("[data-rbvue=relief]"),t=b.closest(".rb-vues").previousElementSibling.textContent,apres=b.closest(".rb-vues").nextElementSibling.textContent;b.click();return {t,apres,appuye:document.querySelector("[data-rbvue=relief]").getAttribute("aria-pressed")}})()`);
  assert.deepEqual(r, { t: "Vue du plateau", apres: "Apparence", appuye: "true" });
  assert.equal(await page.eval(`APP_RUNTIME.storage.getItem("rb_vue")`), "relief");
  await ecran(1440, 900); await page.eval("partie()"); await pause(300);
  assert.deepEqual(await vue(), { relief: true, arene: "hidden" });
});

test("aucun chevauchement, début de partie et plateau rempli au maximum", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval("partie()"); await pause(500);
    assert.deepEqual(await page.eval("defauts()"), [], `${w}x${h} début`);
    await page.eval("plein()"); await pause(900);
    assert.deepEqual(await page.eval("defauts()"), [], `${w}x${h} plein`);
    const n = await page.eval(`({vu:[...document.querySelectorAll("#p3 .p3-u:not(.part)")].reduce((a,e)=>a+(+((e.querySelector(".p3-n").textContent.match(/×(\\d+)/)||[])[1]||1)),0),vrai:allUnits().length,main:document.querySelectorAll(".p3-hc").length,hand:G.P.hand.length})`);
    assert.equal(n.vu, n.vrai, `${w}x${h} : toutes les unités sont là`); assert.equal(n.main, n.hand);
  }
  await ecran(1440, 900);
});

test("aucun chevauchement sur des plateaux tirés au hasard", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval("partie()"); await pause(300);
    const r = await page.eval(`(()=>{const R=[];for(let g=1;g<=12;g++){hasard(g);const d=defauts();if(d.length)R.push("graine "+g+" : "+d.slice(0,3).join(", "))}return R})()`);
    assert.deepEqual(r, [], `${w}x${h}`);
  }
  await ecran(1440, 900);
});

test("bac à sable : les huit expériences en relief, boutons entiers, et le plateau retourné", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval("window.confirm=()=>true;setAnim('off')");
    const r = await page.eval(`(async()=>{const R=[],P=()=>new Promise(r=>setTimeout(r,160)),v=n=>{const d=defauts();if(!rbRelief.actif())d.push("vue classique");if(document.getElementById("rbvuebtn").hidden)d.push("pas de bouton de vue");if(!document.getElementById("sbx"))d.push("pas de barre");
      const B=[...document.querySelectorAll(".mactbar .actions>*")].map(e=>e.getBoundingClientRect()).filter(r=>r.width>1&&r.height>1);if(B.some((a,i)=>B.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)))d.push("boutons superposés");if(d.length)R.push(n+" : "+d.slice(0,3).join(", "))};
      for(const x of rbLabo.EXP()){rbLabo.experience(x.id);await P();v(x.id)}sbSwap();render();await P();v("retourné");return R})()`);
    assert.deepEqual(r, [], `${w}x${h}`);
  }
});

test("les unités en base ont toujours leur nom, puzzles compris", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval(`hideHome();setAnim("off")`);
    const r = await page.eval(`(async()=>{const R=[];for(let i=0;i<PUZZLES.length;i++){startPuzzle(i);closeModal();await new Promise(r=>setTimeout(r,160));for(const e of document.querySelectorAll("#p3 .p3-u:not(.part)"))if(![...e.querySelectorAll(".p3-nm,.p3-nc")].some(x=>x.offsetHeight>0&&x.textContent))R.push(i+1+" "+e.getAttribute("aria-label"))}return R})()`);
    assert.deepEqual(r, [], `${w}x${h}`);
  }
});

test("puzzles : les douze en relief, sans défaut et sans défiler", async () => {
  for (const [w, h, m] of TAILLES) {
    await ecran(w, h, m); await page.eval(`hideHome();setAnim("off")`);
    const r = await page.eval(`(async()=>{const R=[];for(let i=0;i<PUZZLES.length;i++){startPuzzle(i);closeModal();await new Promise(r=>setTimeout(r,160));const d=defauts();if(!rbRelief.actif())d.push("vue classique");if(document.scrollingElement.scrollHeight>innerHeight+1&&!(innerWidth>999&&innerHeight<700))d.push("défile");if(d.length)R.push(i+1+" : "+d.slice(0,3).join(", "))}return R})()`);
    assert.deepEqual(r, [], `${w}x${h}`);
  }
});

test("aucune erreur de page", () => assert.deepEqual(page.errors, []));
