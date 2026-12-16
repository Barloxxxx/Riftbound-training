// Référencement : fichiers pour les moteurs (robots, sitemap, image de partage), balises de la page,
// et texte de présentation rangé sous l'onglet « Jouer » de l'accueil.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openGame } from "./lib/harness.mjs";

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../dist");
let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("robots.txt, sitemap.xml et image de partage dans dist", () => {
  assert.match(fs.readFileSync(path.join(DIST, "robots.txt"), "utf8"), /Sitemap: https:\/\/riftboundtraining\.com\/sitemap\.xml/);
  assert.match(fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8"), /<loc>https:\/\/riftboundtraining\.com\/<\/loc>/);
  assert.ok(fs.statSync(path.join(DIST, "og-image.png")).size > 10000);
});

test("balises : titre, description, Open Graph, données structurées", async () => {
  const r = await page.eval(`(()=>{const m=n=>(document.querySelector('meta[name="'+n+'"],meta[property="'+n+'"]')||{}).content||"";
    const ld=JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
    return {title:document.title,desc:m("description"),og:m("og:image"),tw:m("twitter:card"),types:ld["@graph"].map(x=>x["@type"]),
      canon:(document.querySelector('link[rel="canonical"]')||{}).href};})()`);
  assert.ok(r.title.length >= 30 && r.title.length <= 80, r.title);
  assert.ok(r.desc.length >= 120 && r.desc.length <= 165, `description : ${r.desc.length} caractères`);
  assert.equal(r.og, "https://riftboundtraining.com/og-image.png");
  assert.equal(r.tw, "summary_large_image");
  assert.deepEqual(r.types, ["WebApplication", "FAQPage"]);
  assert.equal(r.canon, "https://riftboundtraining.com/");
});

test("présentation sous l'onglet Jouer seulement", async () => {
  const r = await page.eval(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
    showHome("play"); await W(200); const a=!!document.querySelector("#home .hwrap #landing");
    showHome("decks"); await W(200); const b=!!document.getElementById("landing");
    showHome("play"); await W(200); const c=!!document.querySelector("#home .hwrap #landing");
    return {a,b,c,h:(document.querySelector("#landing h2")||{}).textContent||""};})()`);
  assert.equal(r.a, true);
  assert.equal(r.b, false);
  assert.equal(r.c, true);
  assert.match(r.h, /le simulateur pour s'entraîner gratuitement à Riftbound/);
  assert.deepEqual(page.errors, []);
});
