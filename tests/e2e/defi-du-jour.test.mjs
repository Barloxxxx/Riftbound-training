// Défi du jour : même défi pour une date donnée, partie lancée avec les decks, champs et premier joueur fixés,
// étoiles (victoire + objectifs bonus), série de jours, bandeau sur l'accueil, niveau du bot rendu après la partie.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

const W = "const W=ms=>new Promise(r=>setTimeout(r,ms));";

test("le défi d'une date est toujours le même, et change d'un jour à l'autre", async () => {
  const r = await page.eval(`(()=>{const a=dailyChallenge("2027-01-05"),b=dailyChallenge("2027-01-05"),c=dailyChallenge("2027-01-06");
    return {same:JSON.stringify(a)===JSON.stringify(b),diff:JSON.stringify(a)!==JSON.stringify(c),a,okDecks:!!(DECKS[a.P]&&DECKS[a.O]&&a.P!==a.O),
      bfOk:DECKS[a.P].bfs.includes(a.pb)&&DECKS[a.O].bfs.includes(a.ob),nObj:a.obj.length,distinct:a.obj[0].id!==a.obj[1].id};})()`);
  assert.ok(r.same && r.diff && r.okDecks && r.bfOk, JSON.stringify(r));
  assert.equal(r.nObj, 2); assert.ok(r.distinct);
});

test("partie du défi : réglages fixés, étoiles, série, bandeau et niveau du bot", async () => {
  const r = await page.eval(`(async()=>{${W}try{closeModal()}catch(e){}
    setAILevel(1); showHome("play"); await W(400);
    const banner=!!document.getElementById("hdaily");
    showDaily(); await W(300); document.getElementById("dlplay").click(); await W(1500);
    const now=new Date(),k=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
    const c=dailyChallenge(k);
    const setup={P:G.P.deckKey===c.P,O:G.O.deckKey===c.O,pb:G.bfs[0].key===c.pb,ob:G.bfs[1].key===c.ob,first:G.first===c.first,lvl:AI_LEVEL===c.lvl,daily:!!G.daily,
      logged:G.log.some(l=>/Défi du jour/.test(l.t))};
    G.over=true;G.winner="P";G.P.score=8;G.O.score=0;G.turnNo=12;G.bfs.forEach(b=>b.ctrl="P");G.shownEnd=true;recordGame();
    const d=profile().daily.days[k];
    showHome("play"); await W(800);
    const reveal=!!document.querySelector("#mbox .dlkick"); try{closeModal()}catch(e){}
    const stars=document.querySelector("#hdaily .dlst")?.getAttribute("aria-label");
    newGame("m_jinx","m_vex"); await W(800);
    return {banner,setup,d,reveal,stars,lvlBack:AI_LEVEL};})()`);
  assert.ok(r.banner, "bandeau sur l'accueil");
  for (const [k, v] of Object.entries(r.setup)) assert.ok(v, "réglage " + k);
  assert.ok(r.d && r.d.s >= 1 && r.d.tries === 1, JSON.stringify(r.d));
  assert.ok(r.reveal, "le résultat s'affiche en revenant à l'accueil");
  assert.equal(r.stars, `${r.d.s}/3`);
  assert.equal(r.lvlBack, 1, "le niveau du bot choisi par le joueur revient après le défi");
});
