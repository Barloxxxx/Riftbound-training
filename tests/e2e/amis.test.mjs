// Onglet Amis : demandes reçues / envoyées (sans relais : la logique locale), plus de classement ;
// recherche dans la liste des decks.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

const fresh = `localStorage.removeItem("rb_profile");try{closeModal()}catch(e){};`;

test("demande reçue : apparaît dans « Demandes reçues », Accepter en fait un ami", async () => {
  const r = await page.eval(`(async()=>{${fresh}onFriendRequest("abc123","Léa",Date.now());closeModal();
    showHome("friends");FRIENDS_SUB="in";drawHome();const badge=document.querySelector("[data-htab=friends] .hfbadge")?.textContent;
    const row=document.querySelector("[data-hfacc]")?.closest(".hfriend")?.innerText||"";document.querySelector("[data-hfacc]").click();
    const p=profile();return {badge,row:row.includes("Léa"),friends:p.friends.map(f=>f.id),pending:p.pending.length};})()`);
  assert.deepEqual(r, { badge: "1", row: true, friends: ["abc123"], pending: 0 });
});

test("demande envoyée : listée en attente, puis amis quand l'autre accepte ; Annuler la retire", async () => {
  const r = await page.eval(`(async()=>{${fresh}showHome("friends");document.getElementById("hfcode").value="xyz789";document.getElementById("hfadd").click();
    const sent=profile().sent.map(x=>x.id),sub=FRIENDS_SUB;onFriendAnswer("xyz789",true,"Max");const after=profile();
    document.getElementById("hfcode")||drawHome();const q=profile();q.sent.push({id:"qqq111",nick:"",t:Date.now()});saveProfile(q);friendCancel("qqq111");
    return {sent,sub,friends:after.friends.map(f=>f.id),left:after.sent.length,cancel:profile().sent.length};})()`);
  assert.deepEqual(r, { sent: ["xyz789"], sub: "out", friends: ["xyz789"], left: 0, cancel: 0 });
});

test("demandes croisées : chacun a envoyé une demande à l'autre, ils deviennent amis", async () => {
  const r = await page.eval(`(async()=>{${fresh}const q=profile();q.sent.push({id:"mut111",nick:"",t:Date.now()});saveProfile(q);
    onFriendRequest("mut111","Zoé",Date.now());const p=profile();return [p.friends.map(f=>f.id),p.sent.length,p.pending.length];})()`);
  assert.deepEqual(r, [["mut111"], 0, 0]);
});

test("refuser une demande la retire sans ajouter d'ami", async () => {
  const r = await page.eval(`(async()=>{${fresh}onFriendRequest("ref111","X",Date.now());closeModal();friendRefuse("ref111");const p=profile();return [p.friends.length,p.pending.length];})()`);
  assert.deepEqual(r, [0, 0]);
});

test("plus de classement entre amis dans l'onglet Amis ni sur l'accueil", async () => {
  const r = await page.eval(`(async()=>{${fresh}showHome("friends");const a=!!document.getElementById("ladder");showHome("play");
    return [a,/Classement entre amis/.test(document.getElementById("home").innerText)];})()`);
  assert.deepEqual(r, [false, false]);
});

test("liste des decks : la recherche trouve Rek'Sai même replié dans « Voir plus »", async () => {
  const r = await page.eval(`(async()=>{try{closeModal()}catch(e){};showDeckPicker();await new Promise(r=>setTimeout(r,100));
    const g=document.querySelector("#mbox .oppgrid"),i=document.querySelector("#mbox .rb-decksearch");const before=g.querySelector('[data-pp="m_reksai"]').classList.contains("rb-off");
    i.value="reksai";i.dispatchEvent(new Event("input",{bubbles:true}));const vis=[...g.querySelectorAll(".oppcard:not(.rb-off)")].map(b=>b.dataset.pp);
    i.value="";i.dispatchEvent(new Event("input",{bubbles:true}));const back=g.querySelectorAll(".oppcard:not(.rb-off)").length;closeModal();return {before,vis,back};})()`);
  assert.equal(r.before, true);
  assert.deepEqual(r.vis, ["m_reksai"]);
  assert.ok(r.back > 1 && r.back < 20);
});

test("aucune erreur de page", () => { assert.deepEqual(page.errors, []); });
