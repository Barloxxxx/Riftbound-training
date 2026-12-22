// Animations dans l'ordre : l'affichage attend l'impact, le Deathknell passe après les morts du combat,
// le bandeau vient en dernier, un appui fait passer, et le plateau final correspond toujours à la partie.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { openGame, ROOT } from "./lib/harness.mjs";

let game, page;
before(async () => {
  game = await openGame(); page = game.page;
  await page.eval(`(()=>{
    window.kOf=n=>Object.keys(C).find(k=>C[k].name===n);
    window.seen=uid=>{const e=document.querySelector('#bfs .unit[data-u="'+uid+'"]');return !e?"absente":e.style.visibility==="hidden"?"morte":e.querySelector(".dmg")?"touchée":"intacte";};
    window.watch=f=>{const out=[],t0=performance.now();const iv=setInterval(()=>{const s=JSON.stringify(f());if(!out.length||JSON.stringify(out.at(-1).s)!==s)out.push({t:performance.now()-t0,s:JSON.parse(s)});},15);return ()=>{clearInterval(iv);return out;};};
    window.board=()=>{startPuzzle(9);closeModal();G.O.runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));G.active="O";render();};
    window.cast=(name,T)=>{const k=kOf(name);G.O.hand=[k];return playCard("O",k,{from:"hand",idx:0,T,free:true});};
    window.same=()=>{const a=[...document.querySelectorAll("#bfs .unit[data-u]")].map(e=>+e.dataset.u).sort().join(),b=G.bfs.flatMap(x=>x.units.map(u=>u.uid)).sort().join();return a===b;};
    return true})()`);
});
after(async () => { await game?.close(); });

test("Hextech Ray : pendant le trajet du rayon, les dégâts ne sont pas encore affichés", async () => {
  const r = await page.eval(`(async()=>{setAnim("full");board();const t=G.bfs[0].units[0];
    const stop=watch(()=>({vue:seen(t.uid),jeu:locate(t.uid)?t.dmg:"mort"}));await cast("Hextech Ray",[t]);await new Promise(r=>setTimeout(r,300));
    return {log:stop(),same:same(),on:rbSeq.on()};})()`, { timeout: 20000 });
  const engine = r.log.find(x => x.s.jeu === "mort"), hit = r.log.find(x => x.s.vue === "touchée"), dead = r.log.find(x => x.s.vue === "morte");
  assert.ok(engine && hit && dead, JSON.stringify(r.log));
  assert.equal(engine.s.vue, "intacte", "le jeu a déjà résolu le sort, l'écran attend le rayon");
  assert.ok(hit.t - engine.t > 400, `le rayon voyage avant l'impact (${Math.round(hit.t - engine.t)} ms)`);
  assert.ok(dead.t > hit.t);
  assert.equal(r.same, true); assert.equal(r.on, false);
});

test("Falling Star deux fois sur la même unité : deux impacts séparés, puis la mort", async () => {
  const r = await page.eval(`(async()=>{setAnim("full");board();const t=G.bfs[1].units.find(u=>might(u)===4);
    const stop=watch(()=>{const d=document.querySelector('.unit[data-u="'+t.uid+'"] .dmg');return {vue:seen(t.uid),d:d?parseInt(d.textContent):0};});await cast("Falling Star",[t,t]);await new Promise(r=>setTimeout(r,300));
    return {log:stop(),same:same()};})()`, { timeout: 20000 });
  assert.deepEqual([...new Set(r.log.map(x => x.s.d))].slice(0, 3), [0, 3, 6]);
  const three = r.log.find(x => x.s.d === 3), six = r.log.find(x => x.s.d === 6), dead = r.log.find(x => x.s.vue === "morte");
  assert.ok(six.t - three.t > 300 && dead.t > six.t, JSON.stringify(r.log));
  assert.equal(r.same, true);
});

const kog = `startPuzzle(11);closeModal();const ko=G.P.base.find(u=>u.k==="o190");G.P.base=G.P.base.filter(u=>u!==ko);G.bfs[1].units.push(ko);const x=G.bfs[1].units.find(u=>u.owner==="O");G.combat={b:1,att:"P",done(){}};render();`;

test("Deathknell de Kog'Maw : combat, sa mort, sa vague, la mort suivante, puis le bandeau", async () => {
  const r = await page.eval(`(async()=>{setAnim("full");${kog}
    const stop=watch(()=>({k:seen(ko.uid),x:seen(x.uid),b:!!document.querySelector(".cfx-res")}));await resolveCombat();await new Promise(r=>setTimeout(r,300));
    return {log:stop(),same:same(),on:rbSeq.on()};})()`, { timeout: 25000 });
  const at = f => r.log.find(e => f(e.s))?.t ?? NaN;
  const steps = [at(s => s.k === "touchée"), at(s => s.k === "morte"), at(s => s.x === "morte"), at(s => s.b)];
  assert.ok(steps.every((t, i) => !i || t > steps[i - 1]), JSON.stringify(r.log));
  assert.equal(r.same, true); assert.equal(r.on, false);
});

test("un appui fait passer l'animation et ne touche pas le plateau", async () => {
  const run = tap => page.eval(`(async()=>{setAnim("full");${kog}const t0=performance.now();let clicks=0;const c=()=>clicks++;document.querySelector("#bfs").addEventListener("click",c);
    const p=resolveCombat();${tap ? `while(seen(ko.uid)==="intacte")await new Promise(r=>setTimeout(r,15));document.querySelector("#bfs .bf").dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));` : ""}
    await p;document.querySelector("#bfs").removeEventListener("click",c);return {ms:performance.now()-t0,clicks,same:same()};})()`, { timeout: 25000 });
  const long = await run(false), short = await run(true);
  assert.ok(short.ms < long.ms - 1000, `${Math.round(short.ms)} ms au lieu de ${Math.round(long.ms)}`);
  assert.equal(short.clicks, 0); assert.equal(short.same, true);
});

test("une question au milieu d'un sort : le plateau est à jour avant la réponse", async () => {
  for (const ask of ["pickOptionP('Question ?','',[{label:'Oui',value:1}])", "pickUnitP('Choisis',()=>true,true)"]) {
    const r = await page.eval(`(async()=>{setAnim("full");board();document.getElementById("mbox").innerHTML="";const t=G.bfs[0].units[0],o=G.bfs[1].units[0];
      const p=rbSeqSpell([],async()=>{spellDamage(t,3);checkDeaths();return ${ask};});
      let ready=false;for(let i=0;i<300&&!ready;i++){await new Promise(r=>setTimeout(r,20));ready=!!G.choose||/Question \\?/.test(document.getElementById("mbox").textContent);}
      const out={ready,vue:seen(t.uid),same:same()};
      if(G.choose){const c=G.choose;G.choose=null;c.res(o);}else document.querySelector("#mbox [data-opt]").click();
      await p;rbSeq.abort();return {...out,on:rbSeq.on()};})()`, { timeout: 20000 });
    assert.deepEqual(r, { ready: true, vue: "absente", same: true, on: false }, ask);
  }
});

test("animations réduites ou désactivées : le plateau n'est jamais retenu", async () => {
  for (const mode of ["lite", "off"]) {
    const r = await page.eval(`(async()=>{setAnim("${mode}");board();const t=G.bfs[0].units[0];let held=false;const iv=setInterval(()=>{held=held||rbSeq.on();},5);await cast("Hextech Ray",[t]);clearInterval(iv);const out={held,same:same()};setAnim("full");return out;})()`, { timeout: 20000 });
    assert.deepEqual(r, { held: false, same: true }, mode);
  }
});

test("dos de cartes : bleu pour le deck, noir pour les champs, blanc pour les runes, images présentes", async () => {
  const r = await page.eval(`(async()=>{setAnim("full");newGame("m_kaisa","m_viktor");await new Promise(r=>setTimeout(r,400));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,300));closeModal();render();
    const bg=s=>{const e=document.querySelector(s);return e?getComputedStyle(e).backgroundImage:"";};const d=document.querySelector(".arow.me .runedeck");
    const t=document.createElement("div");t.className="tbback";document.body.appendChild(t);const toss=getComputedStyle(t).backgroundImage;t.remove();
    const ok=Object.values(RB_BACKS);
    return {deck:/carte\.webp/.test(bg(".apile.back")),toss:/champ\.webp/.test(toss),rune:/rune\.webp/.test(bg(".arow.me .runedeck")),n:d&&+d.textContent===G.P.runeDeck.length,ok};})()`, { timeout: 15000 });
  const { ok, ...rest } = r;
  assert.deepEqual(rest, { deck: true, toss: true, rune: true, n: true });
  for (const f of ok) assert.ok(fs.statSync(path.join(ROOT, "dist", f)).size > 5000, f);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
