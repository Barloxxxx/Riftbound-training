// Joue les leçons (lecons.js) et les règles animées (apprendre.js) avec de vrais clics ou de vrais appuis.
import assert from "node:assert/strict";

export function joueur(p, tel) {
  const J = { p, tel, shot: null };
  J.ecran = async url => {
    await p.send("Emulation.setDeviceMetricsOverride", { width: tel ? 390 : 1440, height: tel ? 844 : 900, deviceScaleFactor: 1, mobile: tel });
    await p.send("Emulation.setTouchEmulationEnabled", { enabled: tel });
    await p.goto(url); await p.sleep(1200); await p.eval(`(()=>{window.ERRS=[];addEventListener("error",e=>/ResizeObserver/.test(e.message)||ERRS.push(e.message));closeModal()})()`);
  };
  J.etat = () => p.eval(`!G?"pas de partie":[TUL?"étape "+TUL.step:"-",G.active,G.phase,G.combat?"COMBAT":"",G.busy?"busy":"",G.choose?"choix":"",G.pay?"paie":"",G.P.score+"-"+G.O.score,document.getElementById("modal").classList.contains("show")?document.getElementById("mbox").innerText.replace(/\\s+/g," ").slice(0,140):""].join(" | ")`);
  J.att = async (f, ms = 20000) => { for (let t = 0; t < ms; t += 120) { if (await p.eval(`(()=>{try{return !!(${f})}catch(e){return false}})()`)) return; await p.sleep(120); } assert.fail(`attente expirée : ${f} — ${await J.etat()}`); };
  J.pt = async (x, y) => {
    if (tel) await Promise.all([p.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }), p.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })]);
    else await Promise.all(["mousePressed", "mouseReleased"].map(type => p.send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mousePressed" ? 1 : 0, clickCount: 1 }))); // ensemble : sinon, PC chargé, le plateau peut se redessiner entre les deux et le clic se perd
  };
  // un appui n'est accepté que si l'élément est vraiment atteignable (rien ne le recouvre)
  J.t = async expr => {
    let r, avant; for (let k = 0; k < 30; k++) {
      avant = r; r = await p.eval(`(()=>{let e;try{e=${expr}}catch(x){}
        if(e&&window.rbRelief&&rbRelief.actif()){const b=e.closest(".bf");if(e.dataset.dest&&b&&b.__p3)e=e.classList.contains("show")?b.__p3.i:null;else if(e.__p3)e=e.__p3.i;} // vue 3D : la même carte, sur la table
        if(!e||!e.getClientRects().length||e.disabled)return null;let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight){e.scrollIntoView({block:"center",behavior:"instant"});r=e.getBoundingClientRect();}
        const pts=[[.5,.5],[.5,.25],[.25,.5],[.75,.5],[.5,.8],[.15,.2]].map(([a,b])=>[r.left+r.width*a,r.top+r.height*b]);
        for(const [x,y] of pts){const q=document.elementFromPoint(x,y);if(q&&(e===q||e.contains(q)))return {x,y,v3:!!(window.rbRelief&&rbRelief.actif())};}
        const q=document.elementFromPoint(...pts[0]);return {cache:q?q.tagName+"#"+q.id+"."+q.className:"hors écran"};})()`);
      if (r && r.x != null && (!r.v3 || avant && avant.x != null && Math.hypot(r.x - avant.x, r.y - avant.y) < 1)) break; await p.sleep(150); // en 3D, la carte glisse jusqu'à sa place : on attend qu'elle y soit
    }
    assert.ok(r && r.x != null, `inatteignable : ${expr} ${JSON.stringify(r)} — ${await J.etat()}`);
    await J.pt(r.x, r.y); await p.sleep(320);
  };
  J.b = re => J.t(`[...document.querySelectorAll("button")].find(e=>e.offsetParent&&!e.disabled&&${re}.test(e.innerText.trim()))`);
  J.u = k => J.t(`unitEl("${k}")`); J.c = k => J.t(`document.querySelector('#hand .hcard[data-i="'+G.P.hand.indexOf("${k}")+'"]')||handEl("${k}")`);
  J.m = n => J.t(`[...document.querySelectorAll('[data-dest="${n}"]')].find(e=>e.offsetParent)`);
  J.pas = n => J.att(`TUL&&TUL.step===${n}&&!TUL.pending`); J.fin = () => J.t(`document.getElementById("endturn")`);
  J.passe = async () => { await J.att("G.combat&&!G.busy"); await J.b("/passer la main/i"); };
  J.paie = async n => { await J.att(`document.getElementById("payOk")`); await p.sleep(250); if (n) for (const i of n) await J.t(`document.querySelectorAll(".payrunes button, .payrunes [data-r], .payrunes>*")[${i}]`); else await J.b("/remplir/i"); await J.t(`document.getElementById("payOk")`); };
  J.cible = async (k, w) => { await J.att("G.choose"); await J.t(`(()=>{const u=allUnits().find(u=>u.k==="${k}"&&u.owner==="${w}");return document.querySelector('[data-u="'+u.uid+'"]')})()`); };
  J.opt = async re => { for (let k = 0; k < 14 && !await p.eval(`!!document.querySelector("#modal.show [data-opt]")||!!document.getElementById("payOk")||!!G.choose`); k++) await p.sleep(150); if (await p.eval(`!!document.querySelector("#modal.show [data-opt]")`)) await J.b(re); };
  J.presque = async () => { await J.att(`document.getElementById("modal").classList.contains("show")&&document.getElementById("lcre")`); await J.t(`document.getElementById("lcre")`); await p.sleep(500); };
  J.reussi = async i => { await J.t(`document.getElementById("tunext")`); await J.att(`document.getElementById("lcs")&&TU.les&&TU.les.a${i + 1}`, 4000); assert.deepEqual(await p.eval("ERRS"), []); };
  return J;
}

export const LECONS = [
  async J => { await J.u("o219"); await J.pas(1); await J.m(0); await J.pas(2); await J.fin(); await J.pas(3); await J.u("o175"); await J.m(1); await J.pas(4); },
  async J => { await J.c("star"); await J.cible("o175", "O"); await J.p.sleep(400); if (await J.p.eval("!!G.choose")) await J.cible("o175", "O"); await J.paie([0, 0, 1, 1]); await J.pas(1); await J.p.sleep(400); await J.c("o052"); await J.opt("/jouer/i"); await J.paie(); await J.pas(2); },
  async J => { await J.c("o175"); await J.opt("/jouer/i"); await J.paie(); await J.pas(1); await J.fin(); await J.pas(2); await J.u("o175"); await J.m(0); await J.p.sleep(700); await J.c("o219"); await J.opt("/jouer/i"); await J.paie(); await J.pas(3); },
  // erreur voulue : les deux unités au même endroit
  async J => { await J.u("o175"); await J.u("o219"); await J.m(0); await J.presque(); await J.u("o175"); await J.m(0); await J.p.sleep(700); await J.u("o219"); await J.m(1); await J.pas(1); await J.fin(); await J.pas(2); await J.passe(); await J.pas(3); },
  // erreurs voulues : attaquer 5 Might avec 4, puis seul
  async J => { await J.u("o219"); await J.m(1); await J.passe(); await J.presque(); await J.u("o219"); await J.m(0); await J.passe(); await J.pas(1); await J.p.sleep(500); await J.u("o219"); await J.m(1); await J.passe(); await J.presque(); await J.u("o219"); await J.u("o175"); await J.m(1); await J.passe(); await J.pas(2); },
  async J => { await J.u("o219"); await J.m(1); await J.att("G.combat&&!G.busy"); await J.c("disc"); await J.p.sleep(400); if (await J.p.eval("!!G.choose")) await J.cible("o219", "P"); await J.paie(); await J.passe(); await J.pas(1); await J.p.sleep(500);
    await J.u("o219"); await J.m(1); await J.passe(); await J.att(`document.querySelector("#modal.show [data-opt]")`); await J.opt("/contrer|defy/i"); await J.p.sleep(400); if (await J.p.eval(`!!document.getElementById("payOk")`)) await J.paie(); await J.passe(); await J.pas(2); },
  // erreur voulue : finir le tour avec un seul champ
  async J => { await J.u("o219"); await J.m(0); await J.p.sleep(900); await J.fin(); await J.presque(); await J.u("o175"); await J.m(0); await J.p.sleep(900); await J.u("o219"); await J.m(1); await J.passe(); await J.pas(1); },
  async J => { await J.t(`document.querySelector("#champ")&&document.querySelector("#champ").offsetParent?document.querySelector("#champ"):[...document.querySelectorAll(".champ")].find(e=>e.offsetParent)`); await J.opt("/base/i"); await J.paie(); await J.pas(1); await J.p.sleep(500);
    await J.c("switch"); await J.opt("/cacher/i"); await J.p.sleep(400); if (await J.p.eval(`!!document.getElementById("payOk")`)) await J.paie(); await J.pas(2); await J.fin(); await J.pas(3); await J.p.sleep(400);
    await J.t(`document.querySelector("[data-hid]")`); await J.cible("o049", "O"); await J.cible("o175", "P"); await J.passe(); await J.pas(4); }
];

// une animation, en touchant toutes les réponses (les mauvaises d'abord) ; rend le nombre de mauvaises réponses expliquées
export async function chapitre(J, i) {
  await J.p.eval(`rbApprendre.ouvre(${i})`); let faux = 0;
  for (let n = 0; n < 160; n++) {
    const e = await J.p.eval("rbApprendre.etat()"); if (e.bilan && e.fini) return faux;
    if (e.jeu) for (const [x, y] of await J.p.eval(`[...document.querySelectorAll(".ap-ok")].map(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}).reverse()`)) { await J.pt(x, y); await J.p.sleep(120); if (!(await J.p.eval("rbApprendre.etat()")).jeu) break; faux++; }
    else await J.p.eval(`document.querySelector(".ap-suiv").click()`);
    await J.p.sleep(40);
  }
  assert.fail(`chapitre ${i} pas terminé : ${JSON.stringify(await J.p.eval("rbApprendre.etat()"))}`);
}
