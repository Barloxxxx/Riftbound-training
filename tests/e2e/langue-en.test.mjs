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
  assert.equal(r.title, "Riftbound Training");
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

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
