// Mode Scellé (sealed.js) : parcours complet au clic et au doigt, règles du deck, reprise, ligne, anglais.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
import { joueur } from "./lib/lecons.mjs";

let game, p, url;
before(async () => { game = await openGame(); p = game.page; url = await p.eval("location.href"); });
after(async () => { await game?.close(); });
const sc = q => `document.querySelector('#sealed ${q}')`;
const etat = `JSON.parse(APP_RUNTIME.storage.getItem("rb_sealed"))`;

for (const tel of [false, true]) test(`${tel ? "téléphone" : "ordinateur"} : du booster à la partie contre le bot`, async () => {
  const J = joueur(p, tel); await p.eval(`localStorage.removeItem("rb_sealed")`); await J.ecran(url);
  await p.eval("showSealed()"); await p.sleep(700); assert.equal(await p.eval(`document.querySelectorAll("#sealed [data-scset]").length`), 6);
  await J.t(sc('[data-scset="ogn"]')); await J.att(sc(".sx-paquet")); await p.sleep(700); await J.t(sc('.sx-act [data-sc="dechire"]'));
  await J.att(sc('.sx-act [data-sc="retourne"]'), 9000); assert.ok(await p.eval(`document.querySelectorAll("#sealed .sx-c.attend").length`) >= 2, "les rares restent cachées");
  await J.t(sc(".sx-c.attend")); assert.ok(await p.eval(`document.querySelectorAll("#sealed .sx-c:not(.vu)").length`) >= 1);
  await J.t(sc('.sx-act [data-sc="retourne"]')); await J.t(sc('.sx-act [data-sc="nextpack"]')); await J.t(sc('.sx-act [data-sc="allopen"]'));
  // couleurs : 3 propositions au plus, la première choisie
  await J.att(sc(".sx-prop.on")); const c = await p.eval(`(()=>{const S=${etat};return rbScelle.propositions(rbScelle.poolCounts(S.packs)).map(x=>[x.doms.length,x.n])})()`); assert.ok(c.length >= 1 && c.every(([d, n]) => d <= 3 && n >= 25), JSON.stringify(c));
  await J.t(sc('.sx-act [data-sc="okcou"]')); await J.att(sc(".sx-add")); assert.ok(await p.eval(`${sc('[data-sc="okcar"]')}.disabled`), "pas de suite avant 25 cartes");
  // 3 cartes à la main, une retirée, puis « Compléter pour moi » garde ce qui est choisi
  for (const i of [0, 1, 2]) await J.t(`document.querySelectorAll("#sealed .sx-k")[${i}].querySelector(".sx-add")`);
  await J.t(sc(".sx-k.on .sx-ret")); const avant = await p.eval(`Object.entries(${etat}.deck.list)`); assert.equal(avant.reduce((a, [, n]) => a + n, 0), 2);
  await J.t(sc('.sx-act [data-sc="complete"]')); const d = await p.eval(`${etat}.deck`); assert.equal(Object.values(d.list).reduce((a, b) => a + b, 0), 25); for (const [k, n] of avant) assert.ok(d.list[k] >= n);
  await J.t(sc('.sx-act [data-sc="okcar"]')); await J.att(sc(".sx-pret")); assert.deepEqual(await p.eval(`rbScelle.errors(${etat}.deck)`), []);
  assert.equal(await p.eval(`${etat}.deck.borrowed`), false, "pas de Légende prêtée sans la demander");
  await J.t(sc('[data-scr$=":1"]')); assert.equal(await p.eval(`Object.values(${etat}.deck.runes).reduce((a,b)=>a+b,0)`), 12, "toujours 12 runes");
  await J.t(sc('.sx-act [data-sc="play"]')); await J.att(`G&&G.P.deckKey==="sealed_P"&&!document.getElementById("sealed")`);
  assert.deepEqual(await p.eval(`rbScelle.errors({...DECKS.sealed_O,legend:DECKS.sealed_O.legend})`), [], "deck du bot valide"); assert.deepEqual(await p.eval("ERRS"), []);
  // fin de partie : retour au deck
  await p.eval(`(()=>{closeModal();G.phase="action";G.over=true;G.winner="P";G.shownEnd=false;render()})()`); await J.att(`document.getElementById("scback")`, 9000); await p.eval(`document.getElementById("scback").click()`); await J.att(sc(".sx-pret"));
});

test("carte en plus au premier tour sans Légende ou sans champion, une seule, et aucune si les deux sont là (TR 602.4.a.5.b)", async () => {
  const J = joueur(p, false); await J.ecran(url);
  const r = await p.eval(`(async()=>{setAnim("off");const out=[];const pool=rbScelle.poolCounts(rbScelle.openPool("mix")),b=rbScelle.autoBuild(pool,{pret:true});if(!b.champ)return "tirage sans champion";
    for(const [l,c] of [[1,1],[0,1],[1,0],[0,0]]){DECKS.sealed_P={...b,name:"t",title:"t",legend:l?b.legend:null,legendName:"",legendText:"",champ:c?b.champ:null,neeko:[],side:{},custom:true,sealed:true};newGame("sealed_P","m_viktor");closeModal();const n=G.P.hand.length;await XH.beginning("P");out.push(G.P.hand.length-n);}return out})()`);
  if (Array.isArray(r)) assert.deepEqual(r.map(x => x - r[0]), [0, 1, 1, 1]);
});

test("90 tirages : tous les decks construits sont valides, dans les cartes tirées, sans carte bannie du tirage", async () => {
  const r = await p.eval(`(()=>{const bad=[];let u=0,q=0,n=0;for(const s of ["ogn","sfd","unl","ven","rad","mix"])for(let i=0;i<15;i++){const pool=rbScelle.poolCounts(rbScelle.openPool(s)),d=rbScelle.autoBuild(pool,{pret:i%2>0}),e=rbScelle.errors(d);
    const L={...d.list};if(d.champ)L[d.champ]=(L[d.champ]||0)+1;for(const k in L)if(L[k]>(pool.cards[k]||0))e.push("trop de "+k);if(e.length)bad.push([s,e]);n++;for(const k in L){if(C[k].type==="unit"){u+=L[k];if((C[k].e||0)<=2)q+=L[k];}}}return {bad,u:u/n,q:q/n}})()`);
  assert.deepEqual(r.bad, []); assert.ok(r.u >= 13 && r.q >= 3.5, JSON.stringify(r));
});

test("une sauvegarde de l'ancienne interface est reprise", async () => {
  await p.eval(`(()=>{const packs=rbScelle.openPool("ogn"),d=rbScelle.autoBuild(rbScelle.poolCounts(packs));delete d.doms;APP_RUNTIME.storage.setItem("rb_sealed",JSON.stringify({set:"ogn",packs,opened:true,deck:d}))})()`);
  const J = joueur(p, false); await J.ecran(url); await p.eval("showSealed()"); await J.t(sc('[data-sc="resume"]')); await J.att(sc(".sx-pret")); assert.deepEqual(await p.eval("ERRS"), []);
});

test("en ligne : le deck Scellé est envoyé et le salon s'ouvre", async () => {
  const r = await p.eval(`(()=>{document.querySelector('#sealed [data-sc="net"]').click();return {k:NET.hostDeck,d:!!DECKS.sealed_net,m:document.getElementById("modal").classList.contains("show"),f:!!document.getElementById("sealed")}})()`);
  assert.deepEqual(r, { k: "sealed_net", d: true, m: true, f: false }); await p.eval("closeModal()");
});

test("anglais : aucun mot français dans les 5 écrans du Scellé", async () => {
  await p.eval(`RiftboundStorage.setItem("rb_lang","en")`); const J = joueur(p, false); await J.ecran(url);
  const lire = `(()=>{const o=document.getElementById("sealed"),t=[];const w=document.createTreeWalker(o,4);let n;while(n=w.nextNode())t.push(n.nodeValue.trim());o.querySelectorAll("[aria-label]").forEach(e=>t.push(e.getAttribute("aria-label")));return [...new Set(t)].filter(x=>/[éèêàùç]|\\b(tu|ton|ta|tes|cartes|carte|champs?|une|les|des|ou|sans|unités|couleurs?|Ouvrir|Suite|Tout|Moins|Furie|Calme|Esprit|Ordre|Corps)\\b/i.test(x))})()`;
  const vus = {}; const go = async (n, q) => { if (q) await p.eval(`${sc(q)}.click()`); await p.sleep(400); vus[n] = await p.eval(lire); };
  await p.eval("showSealed()"); await go("accueil"); await go("paquet", '[data-scset="unl"]'); await go("couleurs", '[data-sc="allopen"]'); await go("cartes", '[data-sc="okcou"]'); await go("cartes2", '[data-sc="complete"]'); await go("jouer", '[data-sc="okcar"]'); await go("ouvert", '[data-sxva="ouvrir"]');
  await p.eval(`RiftboundStorage.setItem("rb_lang","fr")`);
  assert.deepEqual(vus, { accueil: [], paquet: [], couleurs: [], cartes: [], cartes2: [], jouer: [], ouvert: [] });
});
