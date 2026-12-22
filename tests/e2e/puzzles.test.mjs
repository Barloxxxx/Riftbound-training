// Puzzles : lien direct, plateau à l'écran, et solutions qui gagnent quel que soit le sort contré.
import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";
let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("/?puzzle=q8 ouvre le puzzle 8 directement, sans fenêtre de bienvenue ; résultat partageable", async () => {
  const url = await page.eval("location.origin+location.pathname");
  await page.goto(url + "?puzzle=q8", { settle: 3200 });
  assert.deepEqual(await page.eval("[G.puzzle.id,document.querySelector('#mbox h2').textContent.startsWith(PUZZLES[7].title)]"), ["q8", true]);
  assert.equal(await page.eval("(async()=>{let t='';navigator.clipboard.writeText=async x=>{t=x;};navigator.share=async x=>{t=x.text;};pzResult(true);document.getElementById('pzshare').click();await new Promise(r=>setTimeout(r,100));return t.split('\\n')[1];})()"), "https://riftboundtraining.com/?puzzle=q8");
});
test("/?puzzle=10 ouvre le puzzle 10, sans faux message d'erreur", async () => {
  const url = await page.eval("location.origin+location.pathname");
  await page.goto(url + "?puzzle=10", { settle: 3200 });
  assert.deepEqual(await page.eval("[G.puzzle.id,location.search,!!document.getElementById('rb-err')]"), ["q10", "", false]);
});
test("ordinateur : le plateau du puzzle tient dans l'écran", async () => {
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await page.eval("closeModal()"); await page.sleep(300);
  const [top, bottom] = await page.eval("[document.querySelector('.app>.top').getBoundingClientRect().height,document.querySelector('.app>.board').getBoundingClientRect().bottom]");
  assert.ok(top < 100 && bottom <= 900, `bandeau ${top} px, bas du plateau ${bottom} px`);
});
const fight = (i, smoke, spells) => `(async()=>{startPuzzle(${i});const S=G.bfs[1],d=S.units[0],U={d};const go=${i}===1?["o232"]:["o232","s176"];
  for(const k of go){const u=G.P.base.find(x=>x.k===k);G.P.base.splice(G.P.base.indexOf(u),1);S.units.push(u);U[k]=u;}
  G.combat={b:1,att:"P",done(){}};const smoke=${JSON.stringify(smoke)};if(smoke)await FX.smoke.run("O",[U[smoke]],{});
  for(const [k,t] of ${JSON.stringify(spells)})await FX[k].run("P",[U[t]],{});
  await resolveCombat();return [!!locate(d.uid),S.units.some(u=>u.owner==="P")];})()`;
test("L'appât : gagné quel que soit le sort contré par Defy", async () => {
  const all = [["stupefy", "d"], ["cleave", "o232"], ["disc", "o232"]];
  for (const c of ["stupefy", "cleave", "disc"]) assert.deepEqual(await page.eval(fight(1, null, all.filter(x => x[0] !== c))), [false, true], c);
  assert.ok(await page.eval("PUZZLES[1].runes.length>=C.stupefy.e+C.cleave.e+C.disc.e"));
});
test("Tout ou rien : le Sud est gagné malgré Smoke Screen et Defy", async () => {
  for (const [s, o] of [["o232", "s176"], ["s176", "o232"]]) {
    assert.deepEqual(await page.eval(fight(5, s, [["cleave", o]])), [false, true], "Stupefy contré");
    assert.deepEqual(await page.eval(fight(5, s, [["stupefy", "d"], ["disc", o]])), [false, true], "Cleave contré");
  }
});
