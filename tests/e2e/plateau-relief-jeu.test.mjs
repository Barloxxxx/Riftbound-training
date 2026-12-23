// Vue « En relief » (plateau-relief.js), le jeu : clics, glisser une carte, leçons, tablettes,
// bouton pour changer de vue en partie, bac à sable, partie en ligne à deux. Mise en page : plateau-relief.test.mjs.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { page, url, pause, jusqua, ecran, vue, ouvre, ferme } from "./lib/relief.mjs";
before(ouvre); after(ferme);

test("les clics arrivent au jeu : sélectionner une unité puis l'envoyer sur un champ", async () => {
  await ecran(1440, 900);
  const r = await page.eval(`(async()=>{partie();const u=mkUnit("s113","P",true);G.P.base=[u];render();await new Promise(r=>setTimeout(r,300));
    document.querySelector('#p3 .p3-u.P').click();await new Promise(r=>setTimeout(r,200));const sel=G.sel.has(u.uid);
    document.querySelector('#p3 .p3-bf[data-bf="1"]').click();await new Promise(r=>setTimeout(r,1200));return {sel,la:G.bfs[1].units.some(x=>x.uid===u.uid)}})()`);
  assert.deepEqual(r, { sel: true, la: true });
});

test("leçon et partie guidée : vue classique, puis retour au relief", async () => {
  for (const [w, h] of [[1440, 900], [768, 1024]]) {
    await ecran(w, h); await page.eval("partie()"); await pause(300);
    for (const [nom, js] of [["leçon", "startLesson(0)"], ["partie guidée", `newGame("train","train");G.guide=1;closeModal();render()`]]) {
      await page.eval(`(()=>{window.confirm=()=>true;${js};return 1})()`); await pause(500);
      const v = await vue(), c = await page.eval(`!!document.getElementById("tgtbar").closest("#p3")`), b = await page.eval(`document.getElementById("rbvuebtn").hidden`);
      assert.deepEqual([v.relief, v.arene, c, b], [false, "visible", false, true], `${w} ${nom}`);
      await ecran(w, h); await page.eval("partie()"); await pause(300); assert.equal((await vue()).relief, true, "retour après " + nom);
    }
  }
});

test("bac à sable : une expérience se joue jusqu'au bout en relief", async () => {
  await ecran(1440, 900); await page.eval(`window.confirm=()=>true;setAnim("off");rbLabo.experience("combat");0`); await pause(500);
  await page.eval(`document.querySelector("#p3 .p3-u.P").click();0`); await pause(200); await page.eval(`document.querySelector('#p3 .p3-bf[data-bf="1"]').click();0`);
  assert.ok(await jusqua(`!!G.combat&&document.getElementById("resolve")&&!document.getElementById("resolve").disabled`)); await page.eval(`document.getElementById("resolve").click();0`);
  assert.ok(await jusqua(`/Ce qu'il fallait voir/.test(document.getElementById("sbx").textContent)`), "l'explication s'affiche"); assert.equal(await page.eval("rbRelief.actif()"), true);
});

test("glisser une carte : les endroits possibles s'allument, comme en vue classique", async () => {
  const ev = (t, x, y) => page.send("Input.dispatchMouseEvent", { type: { d: "mousePressed", m: "mouseMoved", u: "mouseReleased" }[t], x, y, button: "left", buttons: t === "u" ? 0 : 1, clickCount: 1 });
  const c = q => page.eval(`(()=>{const r=document.querySelector(${JSON.stringify(q)}).getBoundingClientRect();return [r.x+r.width/2,r.y+Math.min(r.height/2,30)]})()`);
  const lu = () => page.eval(`(()=>{const l=s=>[...document.querySelectorAll("#p3 ."+s)].map(e=>e.dataset.bf||"base").sort();return {pose:l("pose"),ici:l("posee"),sort:document.getElementById("p3").classList.contains("sort"),loupe:document.body.classList.contains("dragging")&&document.getElementById("cardzoom").offsetHeight>0}})()`);
  const mene = async (a, z) => { const A = await c(a), Z = Array.isArray(z) ? z : await c(z); await ev("d", ...A); await ev("m", A[0], A[1] - 20); for (let i = 1; i <= 5; i++) { await ev("m", A[0] + (Z[0] - A[0]) * i / 5, A[1] + (Z[1] - A[1]) * i / 5); await pause(20); } await pause(250); const r = await lu(); await ev("u", ...Z); await pause(400); assert.deepEqual(await lu(), { pose: [], ici: [], sort: false, loupe: false }); return r; };
  for (const [w, h, m] of [[1440, 900], [768, 1024], [390, 844, true]]) {
    await ecran(w, h, m);
    const pose = async js => { await page.eval(`(()=>{partie();G.P.hand=["s113","hextech"];G.P.champ="o232";G.bfs.forEach(b=>{b.units=[];b.ctrl=null;b.key="plaine"});G.P.base=[mkUnit("o232","P",true)];G.bfs[1].units=[mkUnit("s176","O",true)];G.bfs[1].ctrl="O";G.P.runes=Array.from({length:12},(_,i)=>({dom:["F","M","Ca","Ch","Or","B"][i%6],ready:true}));${js || ""};render();return 1})()`); await pause(700); };
    const rien = { sort: false, loupe: false };
    await pose(); assert.deepEqual(await mene(".p3-hc", ".p3-base.P"), { pose: ["base"], ici: ["base"], ...rien }, `${w} : unité de la main`);
    assert.ok(await page.eval(`!!G.pay||G.P.base.length===2||document.getElementById("modal").classList.contains("show")`), `${w} : elle est jouée`);
    await pose(); const s = await mene(".p3-hc:nth-child(2)", '.p3-bf[data-bf="1"]'); assert.equal(s.sort, true, `${w} : un sort allume toute la table`); assert.ok(await page.eval("!!G.choose||!!G.pay"));
    await pose(); assert.deepEqual(await mene(".p3-u.P", '.p3-bf[data-bf="0"]'), { pose: ["0", "1"], ici: ["0"], ...rien }, `${w} : unité de la base`); assert.ok(await jusqua("G.bfs[0].units.length===1"));
    await pose(`G.P.runes=[]`); assert.deepEqual(await mene(".p3-hc", ".p3-base.P"), { pose: [], ici: [], ...rien }, `${w} : injouable, rien ne s'allume`);
    await pose(`G.P.base[0].ready=false`); assert.deepEqual(await mene(".p3-u.P", '.p3-bf[data-bf="0"]'), { pose: [], ici: [], ...rien }, `${w} : épuisée`);
    await pose(`G.bfs[0].units=[mkUnit("s113","P",true)];G.bfs[0].ctrl="P";G.P.base=[]`); assert.deepEqual(await mene(".p3-u.P", ".p3-base.P"), { pose: ["base"], ici: ["base"], ...rien }, `${w} : retour en base`); assert.ok(await jusqua("G.P.base.length===1"));
    await pose(); const y = await c(".p3-hc"); await mene(".p3-hc", [y[0] + 20, y[1]]); assert.equal(await page.eval(`G.P.hand.length===2&&!G.pay&&!G.choose`), true, `${w} : reposée dans la main`);
  }
});

test("la souris sur un champ n'ouvre pas sa carte ; sur la main, si", async () => {
  await ecran(1440, 900); // le navigateur de test n'a pas de souris déclarée : on répond « oui » à (hover:hover)
  await page.eval(`(()=>{const m=window.matchMedia.bind(window);window.matchMedia=q=>/hover:\\s*hover/.test(q)?{matches:true,addEventListener(){},addListener(){}}:m(q);partie();return 1})()`); await pause(400);
  const survol = async q => { const c = await page.eval(`(()=>{const r=document.querySelector(${JSON.stringify(q)}).getBoundingClientRect();return [r.x+r.width/2,r.y+Math.min(r.height/2,30)]})()`);
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 }); await pause(200);
    for (const k of [6, 0]) await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c[0] + k, y: c[1] }); await pause(500);
    return page.eval(`(()=>{const z=document.getElementById("cardzoom");return !!z&&z.classList.contains("show")})()`); };
  assert.equal(await survol('#p3 .p3-bf[data-bf="0"]'), false); assert.equal(await survol("#p3 .p3-nom"), false); assert.equal(await survol("#p3 .p3-hc"), true);
  await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
});

test("bouton en pleine partie : ordinateur, tablette et menu du téléphone, même pendant un choix de cible", async () => {
  for (const [w, h, m] of [[1440, 900], [768, 1024], [390, 844, true]]) {
    await ecran(w, h, m, "classique"); await page.eval("partie()"); await pause(400);
    const appuie = () => page.eval(m ? `(async()=>{document.getElementById("mmenu").click();await new Promise(r=>setTimeout(r,150));document.getElementById("mmvue").click();return 1})()` : `document.getElementById("rbvuebtn").click()`);
    assert.equal(await page.eval(`document.body.classList.contains("p3on")`), false); await appuie(); await pause(400);
    assert.deepEqual([await vue(), await page.eval(`APP_RUNTIME.storage.getItem("rb_vue")`)], [{ relief: true, arene: "hidden" }, "relief"], `${w}`);
    await page.eval(`(()=>{G.bfs[0].units=[mkUnit("s176","O",true)];G.P.hand=["hextech"];G.P.runes=Array.from({length:6},()=>({dom:"F",ready:true}));render();playCard("P","hextech",{from:"hand",idx:0});return 1})()`);
    assert.ok(await jusqua(`G.choose&&document.querySelector("#p3 #tgtbar.show")`), `${w} : la consigne est dans la vue 3D`);
    await appuie(); await pause(300); assert.ok(await page.eval(`!!G.choose&&!!document.querySelector("#arena #tgtbar.show")`), `${w} : la consigne suit en classique`);
    await appuie(); await pause(300); assert.deepEqual(await page.eval("defauts()"), [], `${w}`);
    await page.eval(`document.querySelector("#p3 .p3-u.O.tgt").click()`); assert.ok(await jusqua("!G.choose"), `${w} : la cible est choisie en 3D`);
  }
});

test("tablette : la partie tient dans l'écran, la main reste visible pendant un combat", async () => {
  for (const [w, h] of [[768, 1024], [900, 700]]) {
    await ecran(w, h); await page.eval("partie()"); await pause(400);
    const tient = () => page.eval(`({s:document.scrollingElement.scrollHeight-innerHeight,x:document.scrollingElement.scrollWidth-innerWidth,fin:document.getElementById("endturn").getBoundingClientRect().bottom<=innerHeight})`);
    assert.deepEqual(await tient(), { s: 0, x: 0, fin: true }, `${w}`);
    await page.eval(`(()=>{const u=mkUnit("o232","P",true);G.P.base=[u];G.P.hand=["disc"];G.P.runes=[{dom:"Ca",ready:true},{dom:"Ca",ready:true}];G.bfs[0].units=[mkUnit("s176","O",true)];G.bfs[0].ctrl="O";render();document.querySelector("#p3 .p3-u.P").click();setTimeout(()=>document.querySelector('#p3 .p3-bf[data-bf="0"]').click(),150);return 1})()`);
    assert.ok(await jusqua(`document.getElementById("resolve")&&document.getElementById("resolve").offsetHeight>0&&!document.getElementById("resolve").disabled`), "combat");
    const c = await page.eval(`(()=>{const h=document.querySelector(".p3-hc").getBoundingClientRect(),b=document.getElementById("combatbox").getBoundingClientRect(),r=document.getElementById("resolve").getBoundingClientRect();return {vu:b.top-h.top>50,bas:r.bottom<=innerHeight&&r.top>=b.top}})()`);
    assert.deepEqual(c, { vu: true, bas: true }, `${w}`); assert.deepEqual(await page.eval("defauts()"), []);
  }
});

test("retour à la vue classique en pleine partie : le plateau d'origine réapparaît", async () => {
  await ecran(1440, 900);
  await page.eval(`(()=>{partie();rbVue.choisis("classique");return 1})()`); await pause(200);
  assert.deepEqual(await vue(), { relief: false, arene: "visible" });
  assert.deepEqual(page.errors, []);
});

test("appuyer plusieurs fois sur « J'ai fini » ne résout le combat qu'une fois", async () => {
  await ecran(1440, 900, false, "classique");
  const r = await page.eval(`(async()=>{partie();setAnim("normal");G.bfs[1].units=[mkUnit("o232","P",true),mkUnit("s113","O",true)];G.bfs[1].ctrl="O";G.O.hand=[];G.O.runes=[];startCombat(1,"P");const s=G.P.score;
    for(let i=0;i<15;i++){onResolveClick();await new Promise(r=>setTimeout(r,70))}
    for(let i=0;i<80&&G.combat;i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,1500));
    return {fini:!G.combat,points:G.P.score-s,lignes:G.log.filter(x=>/attaques .*Might contre/.test(JSON.stringify(x))).length}})()`);
  assert.deepEqual(r, { fini: true, points: 1, lignes: 1 });
});

test("en ligne : hôte et invité en relief, repères stables, aucune carte cachée révélée", async () => {
  await ecran(1440, 900); const u = url.split("?")[0], ev = js => page.eval(js, { timeout: 40000 });
  await ev(`(()=>{document.open();document.write('<!doctype html><body style="margin:0"><iframe id="h" src="${u}?mock=host" style="width:1200px;height:850px;border:0"></iframe><iframe id="g" src="${u}?mock=guest" style="width:390px;height:844px;border:0"></iframe></body>');document.close();
    window.addEventListener("message",e=>{const d=e.data;if(!d||!d.mock||d.to)return;const to=d.from==="host"?"guest":"host";document.getElementById(to==="host"?"h":"g").contentWindow.postMessage({mock:1,to,t:d.t},"*");});return 1})()`); await pause(3500);
  await ev(`(()=>{window.H=document.getElementById("h").contentWindow;window.I=document.getElementById("g").contentWindow;window.ERR=[];for(const w of [H,I]){w.addEventListener("error",e=>ERR.push(e.message));w.localStorage.setItem("rb_toss","0");try{w.closeModal()}catch(e){}w.eval('setAnim("off")')}H.createGame("m_vi");setTimeout(()=>I.joinGame("mock1","m_viktor"),300);return 1})()`);
  for (let i = 0; i < 60; i++) { await pause(300); if (await ev(`(()=>{for(const w of [H,I]){const b=[...w.document.querySelectorAll("button")].find(b=>b.offsetParent&&!b.disabled&&/^(Je commence|Continuer|Garder)/i.test(b.textContent.trim()));if(b)b.click()}return H.eval("G&&G.phase")==="action"&&![H,I].some(w=>w.document.getElementById("modal").classList.contains("show"))})()`)) break; }
  await ev(`H.eval('G.bfs[0].units=[mkUnit("s113","P",true)];G.bfs[0].ctrl="P";G.bfs[1].units=[mkUnit("s176","O",true)];G.bfs[1].ctrl="O";G.bfs[0].hidden={k:"disc",owner:"P",turn:0};G.bfs[1].hidden={k:"hextech",owner:"O",turn:0};G.O.runes=Array.from({length:5},()=>({dom:"M",ready:true}));render();syncNow()')`); await pause(1000);
  const r = await ev(`(()=>{const n=(w,k)=>{const i=w.eval('cardImg("'+k+'")').split("/").pop();return w.document.getElementById("p3").innerHTML.split(i).length>1};return {vues:[H,I].map(w=>w.rbRelief.actif()),hote:[n(H,"disc"),n(H,"hextech")],invite:[n(I,"disc"),n(I,"hextech")],unites:[H,I].map(w=>w.document.querySelectorAll("#p3 .p3-u").length)}})()`);
  assert.deepEqual(r, { vues: [true, true], hote: [true, false], invite: [false, true], unites: [2, 2] });
  const st = await ev(`(async()=>{const e=[...I.document.querySelectorAll("#p3 .p3-o")];for(let i=0;i<3;i++){H.eval("syncNow()");await new Promise(r=>setTimeout(r,250))}return [e.length>7,e.every(x=>x.isConnected)]})()`);
  assert.deepEqual(st, [true, true], "l'invité ne redessine pas tout à chaque synchronisation");
  // en ligne, aucun texte ne parle du bot
  const mots = await ev(`(async()=>{const R=[];for(const s of ["P","O"]){H.eval('G.active="'+s+'";render();syncNow()');await new Promise(r=>setTimeout(r,400));R.push([H,I].map(w=>w.document.getElementById("phasebar").textContent))}H.eval('G.active="P";render();syncNow()');await new Promise(r=>setTimeout(r,300));return {bot:R.flat().filter(t=>/bot/i.test(t)),adv:[R[1][0],R[0][1]],journal:H.eval('G.log.some(l=>/Niveau du bot/.test(JSON.stringify(l)))')}})()`);
  assert.deepEqual(mots, { bot: [], adv: ["L'adversaire joue son tour", "L'adversaire joue son tour"], journal: false });
  // le bandeau « Partie en ligne » ne couvre ni la table ni la main
  const nb = await ev(`[H,I].map(w=>{const b=w.document.getElementById("netbar").getBoundingClientRect(),t=[...w.document.querySelectorAll("#p3 .p3-o,.p3-hc")].map(e=>(e.querySelector(".p3-i")||e).getBoundingClientRect());return t.some(r=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)})`);
  assert.deepEqual(nb, [false, false]); assert.deepEqual(await ev("ERR"), []);
});

test("aucune erreur de page", () => assert.deepEqual(page.errors, []));
