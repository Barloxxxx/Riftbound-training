// Paiement : un équipement utilisé (Seal, Gold) puis « Annuler » ne doit rien coûter.
// Effets : un effet posé sur le plateau suit la page quand elle défile.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("Annuler un paiement rend le Seal et le Gold utilisés", async () => {
  const r = await page.eval(`(async()=>{try{closeModal()}catch(e){};AI_LEVEL=1;newGame("m_kaisa","m_evelynn");await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();G.pay=null;G.choose=null;
    const g=gearOf("P");g.length=0;g.push({gid:9001,k:"o040",ready:true},{gid:9002,k:"gold",ready:true});
    const pool0=JSON.stringify(G.P.pool),log0=G.log.length;
    const pr=pay("P",{e:9,p:{F:3}},true,"Test");await new Promise(r=>setTimeout(r,200));
    const btns=[...document.querySelectorAll("[data-paygear]")].map(b=>b.dataset.paygear);
    document.querySelector('[data-paygear="9001"]').click();await new Promise(r=>setTimeout(r,50));
    document.querySelector('[data-paygear="9002"]').click();await new Promise(r=>setTimeout(r,50));
    const mid={seal:gearOf("P").find(x=>x.gid===9001)?.ready,gold:!!gearOf("P").find(x=>x.gid===9002)};
    document.getElementById("payCancel").click();const ok=await pr;
    return {btns,mid,ok,seal:gearOf("P").find(x=>x.gid===9001)?.ready,gold:gearOf("P").find(x=>x.gid===9002)?.ready,
      pool:JSON.stringify(G.P.pool)===pool0,log:G.log.length===log0};})()`);
  assert.deepEqual(r.btns, ["9001", "9002"]);
  assert.deepEqual(r.mid, { seal: false, gold: false }, "pendant le paiement, les équipements sont bien utilisés");
  assert.equal(r.ok, false);
  assert.equal(r.seal, true, "le Seal redevient prêt");
  assert.equal(r.gold, true, "le Gold revient");
  assert.equal(r.pool, true, "les ressources ajoutées sont retirées");
  assert.equal(r.log, true, "le journal ne garde pas l'utilisation annulée");
});

test("un effet sur le plateau suit le défilement de la page", async () => {
  const r = await page.eval(`(async()=>{
    window.RB_NOFIT=true;render();
    const pad=document.createElement("div");pad.style.height="3000px";document.body.appendChild(pad);
    const bfs=document.getElementById("bfs");const b0=bfs.getBoundingClientRect().top;
    rbFx.glow({x:200,y:300},"#ff0000",60,3000);await new Promise(r=>setTimeout(r,50));
    const el=document.querySelector(".rbc-pl i:last-child");
    document.scrollingElement.scrollTop+=200;for(let i=0;i<40&&!el.style.translate;i++)await new Promise(r=>setTimeout(r,50));
    const moved=bfs.getBoundingClientRect().top-b0;const tr=el.style.translate;
    document.scrollingElement.scrollTop=0;pad.remove();window.RB_NOFIT=false;render();return {moved,tr};})()`);
  assert.ok(r.moved < 0, "la page a bien défilé : " + r.moved);
  assert.equal(Math.round(parseFloat(r.tr.split(" ")[1])), Math.round(r.moved), "décalage suivi : " + r.tr);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
