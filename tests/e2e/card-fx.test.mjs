// Sorts : la carte du bot claque au centre, puis flèche et effet ; rien ne reste à l'écran et le sort se résout.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("sort du bot : carte au centre, effet joué, écran propre ensuite", async () => {
  const r = await page.eval(`(async()=>{localStorage.setItem("rb_toss","0");try{closeModal()}catch(e){};setAnim("full");newGame("m_kaisa","m_viktor");
    await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,200));closeModal();
    const bf=G.bfs[0];bf.units=[];const t=mkUnit("o052","P",true);bf.units.push(t,mkUnit("o210","O",true));render();
    G.active="O";G.O.hand.push("backoff");G.O.runes=Array.from({length:4},()=>({dom:C.backoff.dom,ready:true}));G.O.pool={e:0,p:{}};
    const p=playCard("O","backoff",{from:"hand",T:[t]});await new Promise(r=>setTimeout(r,250));
    const stage=!!document.querySelector(".rbc-stage .rbc-card");const stamp=document.querySelector(".rbc-stamp")?.textContent||"";
    await p;await new Promise(r=>setTimeout(r,900));
    return {stage,stamp,stun:!!t.stun,left:document.querySelectorAll(".rbc-stage,.rbc-svg").length};})()`);
  assert.equal(r.stage, true);
  assert.equal(r.stamp, "Action");
  assert.equal(r.stun, true);
  assert.equal(r.left, 0);
});

test("Defy du bot : le sort contré est montré puis brisé en deux avec « CONTRÉ », le sort est contré, écran propre", async () => {
  await page.eval(`(async()=>{try{closeModal()}catch(e){};AI_LEVEL=1;newGame("m_kaisa","m_viktor");await new Promise(r=>setTimeout(r,300));document.getElementById("mok")?.click();return 1})()`);
  await page.eval(`(async()=>{const t=Date.now();while(Date.now()-t<40000){const b=[...document.querySelectorAll("button")].find(b=>b.offsetParent&&/Je commence|Je laisse|Continuer|Garder cette main/.test(b.textContent));if(b)b.click();if(G&&G.active==="P"&&G.phase==="action"&&!G.busy)return 1;await new Promise(r=>setTimeout(r,200));}return 0})()`, { timeout: 45000 });
  const r = await page.eval(`(async()=>{try{closeModal()}catch(e){};setAnim("full");
    const bf=G.bfs[0];bf.units=[];const t=mkUnit("o210","O",true);bf.units.push(mkUnit("o052","P",true),t);render();
    G.active="P";G.phase="action";G.P.hand.push("backoff");G.P.runes=Array.from({length:4},()=>({dom:C.backoff.dom,ready:true}));G.P.pool={e:0,p:{}};
    G.O.hand.push("defy");G.O.runes=Array.from({length:3},()=>({dom:"Ca",ready:true}));G.O.pool={e:0,p:{}};window.aiWantsCounter=()=>true;
    const seen={side:false,x:false,cv:false,label:""};const obs=setInterval(()=>{const st=document.querySelector(".rbc-stage.rbc-side");if(st){seen.side=true;seen.label=st.querySelector(".rbc-stamp")?.textContent||seen.label;}
      if(/CONTRÉ|COUNTERED/.test(document.querySelector("#sceau .mot")?.textContent||""))seen.x=true;seen.cards=Math.max(seen.cards||0,document.querySelectorAll("#sceau .carte").length);seen.cut=seen.cut||[...document.querySelectorAll("#sceau .carte")].some(e=>/polygon/.test(e.style.clipPath));if(G.choose&&G.choose.kind==="unit"&&G.choose.res){const rr=G.choose.res;G.choose=null;rr(t);}if(G.pay&&!G.pay._t){G.pay._t=1;setTimeout(()=>{document.getElementById("payAuto")?.click();setTimeout(()=>document.getElementById("payOk")?.click(),100);},100);}},40);
    const p=playCard("P","backoff",{from:"hand",T:[t]});
    await new Promise(r=>setTimeout(r,3000));seen.dbg={pay:!!G.pay,choose:G.choose&&G.choose.kind,btn:[...document.querySelectorAll("button")].filter(b=>b.offsetParent).map(b=>b.textContent.trim().slice(0,25)).slice(0,12),log:G.log.slice(0,3).map(x=>x.t)};
    const ok=await Promise.race([p.then(()=>1),new Promise(r=>setTimeout(()=>r(0),12000))]);
    await new Promise(r=>setTimeout(r,2500));clearInterval(obs);
    return {...seen,ok,stun:!!t.stun,inTrash:G.O.trash.includes("defy"),left:document.querySelectorAll(".rbc-stage,.rbc-svg,.rbc-x,#sceau *").length};})()`, { timeout: 25000 });
  assert.equal(r.ok, 1, "le sort se termine " + JSON.stringify(r.dbg));
  assert.equal(r.inTrash, true, "Defy a été joué");
  assert.equal(r.stun, false, "le sort est contré");
  assert.equal(r.side, false, "l'ancienne croix sur la carte qui contre ne s'affiche plus");
  assert.ok(r.cards >= 2, "le sort contré et Defy côte à côte");
  assert.equal(r.x, true, "« CONTRÉ »");
  assert.equal(r.cut, true, "le sort contré se brise en deux");
  assert.equal(r.left, 0);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
