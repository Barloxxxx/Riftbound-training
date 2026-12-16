// Site en anglais : le choix « en » est gardé, les cartes ont leur texte officiel anglais,
// l'interface principale est traduite et une partie contre le bot se joue sans erreur.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => {
  game = await openGame(); page = game.page;
  await page.eval(`(()=>{localStorage.setItem("rb_lang","en");location.reload();return 1})()`).catch(() => {});
  await new Promise(r => setTimeout(r, 2500));
  await page.eval("(()=>{try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){};return true})()");
});
after(async () => {
  try { await page.eval(`(()=>{localStorage.removeItem("rb_lang");return 1})()`); } catch (e) {}
  await game?.close();
});

test("la langue anglaise est active", async () => {
  const r = await page.eval(`({lang:LANG,html:document.documentElement.lang,title:document.title})`);
  assert.equal(r.lang, "en");
  assert.equal(r.html, "en");
  assert.equal(r.title, "Riftbound Training, the free simulator to practice Riftbound");
});

test("texte officiel anglais sur les cartes", async () => {
  const r = await page.eval(`(()=>{const k=Object.keys(C).find(k=>C[k].set==="sfd"&&C[k].textFR);return {n:Object.keys(C).filter(k=>C[k].textFR).length,t:k?C[k].text:""}})()`);
  assert.ok(r.n > 500, "plus de 500 cartes en anglais : " + r.n);
  assert.doesNotMatch(r.t, /énergie|recycle \d+ rune/);
});

test("plateau traduit et partie jouable", async () => {
  await page.eval(`(async()=>{AI_LEVEL=1;newGame("m_kaisa","m_viktor");await new Promise(r=>setTimeout(r,500));document.getElementById("mok")?.click();await new Promise(r=>setTimeout(r,800));return 1})()`);
  const t = await page.eval(`(async()=>{await new Promise(r=>setTimeout(r,200));return {end:document.getElementById("endturn")?.textContent||"",head:!!document.querySelector(".rfhandhead")}})()`);
  assert.match(t.end, /End my turn/);
  assert.equal(t.head, true, "l'en-tête de la main est bien construit en anglais");
  // quelques tours joués par le bot des deux côtés
  const done = await page.eval(`(async()=>{for(let i=0;i<40&&!G.over&&G.turnNo<3;i++){try{if(G.active==="P"&&!G.busy){document.getElementById("endturn")?.click();}}catch(e){}await new Promise(r=>setTimeout(r,1000));}return G.turnNo})()`, { timeout: 60000 });
  assert.ok(done >= 2, "la partie avance : tour " + done);
});

test("journal de partie affiché en anglais", async () => {
  const r = await page.eval(`(()=>{const lines=G.log.slice(0,40).map(e=>I18N_LOG(e.t));const fr=lines.filter(l=>/\\b(Tu |L'adversaire|pioche|canalise|joue |Tour \\d)/.test(l.replace(/<[^>]*>/g,"")));
    return {n:lines.length,fr,sample:[I18N_LOG("Tu pioches 1 carte."),I18N_LOG("L'adversaire canalise 2 runes.")]}})()`);
  assert.ok(r.n > 3, "le journal a des lignes");
  assert.deepEqual(r.fr, [], "lignes encore en français");
  assert.doesNotMatch(r.sample.join(" "), /pioche|canalise|adversaire/);
});

test("fenêtres de choix traduites (textes exacts et modèles)", async () => {
  const r = await page.eval(`(()=>({a:trEN("Pas assez de runes."),b:trEN("Jouer dans ta base (2 énergie)"),c:trEN("Ambush : jouer sur Zaun Warrens (3 énergie)"),d:trEN("Oui, le redresser")}))()`);
  assert.equal(r.a, "Not enough runes.");
  assert.match(r.b, /^Play in your base \(2 energy\)$/);
  assert.match(r.c, /^Ambush: play at Zaun Warrens \(3 energy\)$/);
  assert.equal(r.d, "Yes, ready it");
});

test("étape 3 : guides de decks, combos, puzzles, didacticiel et guide des termes en anglais", async () => {
  const r = await page.eval(`(async()=>{const FR=/[àâçéèêîôû]|\\b(les|des|une|tu|ton|pour|avec|dans)\\b/i;const bad=[];
    const scan=(o,p,d=0)=>{if(!o||d>7)return;if(typeof o==="string"){if(FR.test(o))bad.push(p+": "+o.slice(0,80));return;}if(typeof o==="object")for(const k of Object.keys(o)){if(["name","id","diff","deck","re"].includes(k))continue;const v=o[k];if(typeof v!=="function")scan(v,p+"."+k,d+1);}};
    scan(META_GUIDES,"MG");scan(COMBOS,"CB");scan(PUZZLES,"PZ");scan(LESSONS,"LS");scan(SCENES,"SC");scan(DECK_SCENES,"DS");scan(DSTEPS,"DST");scan(GLOSSARY,"GL");
    for(const g of GUIDE) if(FR.test(g[3])) bad.push("GU: "+g[3].slice(0,80));
    showTutoHub();await new Promise(r=>setTimeout(r,400));const hub=document.getElementById("mbox").innerText;closeModal();
    return {bad:bad.slice(0,10),n:bad.length,hub,tpl:trEN("2/11 vus"),style:DECKS.m_kaisa&&DECKS.m_kaisa.style}})()`);
  assert.deepEqual(r.bad, [], r.n + " textes encore en français");
  assert.match(r.hub, /Animated rules/);
  assert.equal(r.tpl, "2/11 seen");
  if (r.style) assert.doesNotMatch(r.style, /retire tout/);
});

test("étape 4 : écrans ouverts en anglais sans texte français ni franglais", async () => {
  const r = await page.eval(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
    const FR=/[àâçéèêëîïôûùüœ]|\\b(les|des|une|tu|ton|ta|tes|pour|avec|dans|cette|choisis|carte|cartes|partie|Tous|Domaines|Joueur|Quitter|Continuer|Abandonner|Compris)\\b/;
    const scan=(root,tag,bad)=>{ if(!root) return; I18N_WALK(); const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
      while((n=w.nextNode())){const p=n.parentNode;if(!p||/SCRIPT|STYLE|PRE|TEXTAREA/.test(p.nodeName)||p.closest("[data-noi18n],pre"))continue;const t=n.nodeValue.trim();if(t.length>1&&FR.test(t))bad.push(tag+": "+t.slice(0,90));}
      for(const el of root.querySelectorAll("[placeholder],[title],[aria-label]"))for(const a of ["placeholder","title","aria-label"]){const v=el.getAttribute(a);if(v&&v!=="Français"&&FR.test(v))bad.push(tag+" @"+a+": "+v.slice(0,90));} };
    const bad=[];
    for(const dk of Object.keys(DECKS)){ showDecklist(dk,true); await W(30); scan(document.getElementById("mbox"),"fiche "+dk,bad); } closeModal();
    showKeys(); await W(150); scan(document.getElementById("mbox"),"raccourcis",bad); closeModal();
    openRetour(); await W(150); scan(document.getElementById("mbox"),"signaler",bad); closeModal();
    document.getElementById("qgAband")?.click(); await W(150); scan(document.getElementById("mbox"),"abandon",bad); closeModal();
    showDeckManager(); await W(300); [...document.querySelectorAll("#mbox button")].find(b=>/New deck/.test(b.textContent))?.click(); await W(600);
    scan(document.getElementById("mbox"),"constructeur",bad); closeModal();
    showPuzzles(); await W(300); scan(document.getElementById("mbox")||document.body,"puzzles",bad); closeModal();
    const legs=Object.values(LEGS).filter(L=>!L.textEN).map(L=>L.name);
    const logs=["Tu conquiers Void Gate, mais le 8ᵉ point par conquête exige d'avoir marqué sur tous les champs ce tour-ci : tu pioches 1 carte à la place.",
      "Trinity Force : l'adversaire marque 1 point de plus !","Stormbringer : quel champ de bataille ?","Légende Darius : +1 énergie en réserve."].map(t=>I18N_LOG(t));
    return {bad:[...new Set(bad)].slice(0,15),n:bad.length,legs,logs,renata:C.s088.text,
      name:trEN("Bienvenue, Joueur 603 !"),one:trEN("1 carte par deck"),two:trEN("2 cartes par deck"),
      quit:trEN("Quitter la partie ?"),ph:trEN("Ex. : j'ai joué Gust sur mon unité au champ 2, elle n'est pas revenue dans ma main.")}})()`);
  assert.deepEqual(r.bad, [], r.n + " textes encore en français à l'écran");
  assert.deepEqual(r.legs, [], "Légendes sans texte anglais");
  for (const l of r.logs) assert.doesNotMatch(l, /[àâçéèêîôû]|\b(tu|tous|champ|quel|pioches|marque|réserve)\b/, "journal : " + l);
  assert.match(r.renata, /^\[1\]\[Mind\]: Draw 1\. \[4\]\[Mind\]\[Mind\]\[Mind\]\[Mind\], \[↷\]: Score 1 point/);
  assert.equal(r.name, "Welcome, Player 603!");
  assert.equal(r.one, "1 card per deck");
  assert.equal(r.two, "2 cards per deck");
  assert.equal(r.quit, "Leave the game?");
  assert.match(r.ph, /^E\.g\.: I played Gust/);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
