// Glisser-déposer tolérant (drag.js) pointillés autour du champ visé (arena.js), pas de carte au survol des champs (images.js).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, p, url, tel = false;
before(async () => { game = await openGame(); p = game.page; url = await p.eval("location.href"); });
after(async () => { await game?.close(); });

async function ecran(mobile) {
  tel = mobile;
  await p.send("Emulation.setDeviceMetricsOverride", { width: mobile ? 390 : 1440, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
  await p.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
  await p.goto(url); await p.sleep(1200);
}
// plateau : une unité en main, une en base, champs vides ; renvoie les rectangles utiles
const plateau = async () => { await p.eval(`(()=>{setAnim("off");startPuzzle(9);closeModal();G.bfs.forEach(b=>{b.units=[];b.ctrl=null;b.key="plain"});
  G.P.base=[mkUnit("o232","P",true)];G.P.hand=["o210","o210"];G.P.runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));G.active="P";G.phase="action";G.busy=false;render();scrollTo(0,0)})()`);
  // les images sont bloquées pendant les tests : attendre que la carte ait sa vraie taille
  for (let i = 0; i < 30 && await p.eval(`document.querySelector("#hand .hcard").getBoundingClientRect().width<30`); i++) await p.sleep(100);
  return JSON.parse(await p.eval(`(()=>{const r=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:Math.min(q.bottom,innerHeight),x:q.left+q.width/2,y:q.top+q.height/2}};
  return JSON.stringify({carte:r(document.querySelector("#hand .hcard")),main:r(document.getElementById("hand")),unite:r(document.querySelector("#pbase .unit")),base:r(document.getElementById("pbase")),bf:[...document.querySelectorAll("#bfs .bf")].map(r)})})()`)); };
const ev = (t, x, y) => tel
  ? p.send("Input.dispatchTouchEvent", { type: { down: "touchStart", move: "touchMove", up: "touchEnd" }[t], touchPoints: t === "up" ? [] : [{ x, y }] })
  : p.send("Input.dispatchMouseEvent", { type: { down: "mousePressed", move: "mouseMoved", up: "mouseReleased" }[t], x, y, button: "left", buttons: t === "up" ? 0 : 1, clickCount: 1 });
async function glisse(a, x, y) {
  await Promise.all([ev("down", a.x, a.y), ev("move", a.x, a.y - 14)]); // ensemble : sur un PC chargé, un doigt immobile trop longtemps devient un appui long
  await p.sleep(20);
  for (let i = 1; i <= 8; i++) { await ev("move", a.x + (x - a.x) * i / 8, a.y - 14 + (y - a.y + 14) * i / 8); await p.sleep(16); }
  const cible = await p.eval(`(()=>{const e=document.querySelector(".dropon");return !e?null:e.id==="pbase"?-1:[...document.querySelectorAll("#bfs .bf")].indexOf(e)})()`);
  await ev("up", x, y); await p.sleep(500);
  // paiement ou choix proposé = la carte se pose ; sinon elle a déjà été jouée
  const r = JSON.parse(await p.eval(`JSON.stringify({main:G.P.hand.length,base:G.P.base.length,champs:G.bfs.map(b=>b.units.length),paie:!!G.pay,fenetre:document.getElementById("modal").classList.contains("show"),msg:(document.getElementById("toast")||{}).textContent||"",reste:document.querySelectorAll(".dragghost,.dropzone,.dragsrc").length})`));
  return { ...r, cible, pose: r.paie || r.fenetre || r.main < 2 };
}

for (const mobile of [false, true]) {
  const nom = mobile ? "téléphone" : "ordinateur";
  test(`${nom} : une carte lâchée près de la base (pas dessus) s'y pose`, async () => {
    await ecran(mobile);
    const points = [q => [q.base.x, q.base.y], q => [q.base.r - 4, q.base.t - 6], q => [q.bf[0].x, q.bf[0].b - 20], q => [q.bf[1].x, q.bf[1].y + 25], q => [6, q.base.y]];
    for (const f of points) { const q = await plateau(), [x, y] = f(q), r = await glisse(q.carte, x, y); assert.ok(r.pose && r.cible === -1, `${nom} (${Math.round(x)},${Math.round(y)}) ${JSON.stringify({ r, q })}`); assert.equal(r.reste, 0); }
  });

  test(`${nom} : ramenée dans la main, la carte n'est pas jouée ; en haut d'un champ, un message l'explique`, async () => {
    let q = await plateau(), r = await glisse(q.carte, q.main.x, q.main.b - 15);
    assert.equal(r.pose, false, JSON.stringify({ r, q })); assert.equal(r.reste, 0);
    q = await plateau(); r = await glisse(q.carte, q.bf[1].x, q.bf[1].t + 30);
    assert.equal(r.pose, false, JSON.stringify(r)); assert.match(r.msg, /base/i);
  });

  test(`${nom} : une unité lâchée à côté d'un champ part vers le champ le plus proche, et revient à sa place près de la base`, async () => {
    let q = await plateau(), r = await glisse(q.unite, q.bf[1].x, q.bf[1].t - 15);
    assert.equal(r.cible, 1, JSON.stringify({ r, q })); assert.deepEqual([r.champs, r.base], [[0, 1], 0]);
    q = await plateau(); r = await glisse(q.unite, q.base.r - 10, q.base.y + 10);
    assert.deepEqual([r.champs, r.base], [[0, 0], 1], JSON.stringify(r));
  });
}

test("unité glissée : pointillés au-dessus de l'illustration du champ visé ; rien au survol", async () => {
  await ecran(false); const q = await plateau();
  await p.eval(`document.querySelectorAll("#bfs .bf").forEach(s=>{if(!s.querySelector(".bfart"))s.insertAdjacentHTML("afterbegin",'<div class="bfart" data-zoom="x.png" data-wide="1"></div>')})`);
  await ev("move", q.bf[0].x, q.bf[0].y - 60); await p.sleep(500);
  assert.equal(await p.eval("rbZoomState().shown"), false, "pas de carte au survol");
  const trait = () => p.eval(`[...document.querySelectorAll("#bfs .bf")].map(b=>{const a=getComputedStyle(b,"::after"),i=getComputedStyle(b.querySelector(".bfart"));return a.content==="none"?null:[a.borderTopStyle,a.borderTopWidth,(+a.zIndex||0)>(+i.zIndex||0)]})`);
  assert.deepEqual(await trait(), [null, null]);
  await ev("down", q.unite.x, q.unite.y); await ev("move", q.unite.x, q.unite.y - 30);
  await ev("move", q.bf[0].x, q.bf[0].y); await p.sleep(100);
  assert.deepEqual(await trait(), [["dashed", "4px", true], ["dashed", "3px", true]]);
  await ev("move", q.bf[1].x, q.bf[1].y); await p.sleep(100);
  assert.deepEqual(await trait(), [["dashed", "3px", true], ["dashed", "4px", true]]);
  await ev("move", q.unite.x, q.unite.y); await ev("up", q.unite.x, q.unite.y); await p.sleep(100);
  assert.deepEqual(await trait(), [null, null]);
});

test("téléphone lent : l'aperçu de l'appui long ne s'ouvre pas pendant qu'on glisse une carte", async () => {
  await ecran(true); const q = await plateau();
  await Promise.all([ev("down", q.carte.x, q.carte.y), ev("move", q.carte.x, q.carte.y - 14)]); await p.sleep(700); // le doigt a peu bougé, puis plus rien ne bouge
  assert.deepEqual(await p.eval(`[document.body.classList.contains("dragging"),document.getElementById("mzoom").classList.contains("show")]`), [true, false]);
  await ev("up", q.carte.x, q.carte.y - 14); await p.sleep(200);
});

test("aucune erreur de page", () => assert.deepEqual(p.errors, []));
