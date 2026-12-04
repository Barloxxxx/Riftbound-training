// Reprise d'une partie après rechargement du site (ex. « Mettre à jour le site ») : le bot doit rejouer normalement.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

const until = (cond, ms) => `(async()=>{const t=Date.now();while(Date.now()-t<${ms}){if(${cond})return true;await new Promise(r=>setTimeout(r,200));}return false;})()`;

for (const lvl of [2, 4]) test(`partie reprise après rechargement (niveau ${lvl}) : le bot joue son tour et rend la main`, async () => {
  await page.eval(`(async()=>{try{closeModal()}catch(e){};AI_LEVEL=${lvl};newGame("m_kaisa","m_evelynn");await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();return 1})()`);
  // jouer jusqu'à son propre tour, puis laisser la sauvegarde automatique se faire
  assert.equal(await page.eval(until(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/Je commence|Je laisse|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();return G&&G.active==="P"&&G.phase==="action"&&G.prio==="P"&&!G.busy})()`, 40000), { timeout: 45000 }), true);
  await page.eval(`(async()=>{render();await new Promise(r=>setTimeout(r,900));return !!localStorage.getItem("rb_save")})()`);
  // rechargement du site puis « Reprendre la partie »
  await page.goto(page.url || (await page.eval("location.href")));
  const resumed = await page.eval(until(`(()=>{const b=document.getElementById("rsgo");if(b){b.click();return true}return false})()`, 8000), { timeout: 12000 });
  assert.equal(resumed, true, "la fenêtre « Reprendre ta partie ? » doit s'ouvrir");
  const t0 = await page.eval(`G.turnNo`);
  await page.eval(`(async()=>{await new Promise(r=>setTimeout(r,500));[...document.querySelectorAll("button")].find(b=>/Finir mon tour/.test(b.textContent)).click();return 1})()`);
  // pendant le tour du bot, on répond comme un joueur (« J'ai fini : passer la main » en cas de combat ou de showdown)
  const back = await page.eval(until(`(()=>{const p=document.getElementById("resolve");if(p&&p.offsetParent&&!p.disabled)p.click();return G&&G.turnNo>${t0}+1&&G.active==="P"&&G.phase==="action";})()`, 60000), { timeout: 65000 });
  assert.equal(back, true, "le bot doit finir son tour après la reprise : " + JSON.stringify(await page.eval(`({t:G.turnNo,a:G.active,p:G.phase,busy:G.busy,prio:G.prio,log:G.log.slice(0,3).map(x=>x.t)})`)));
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
