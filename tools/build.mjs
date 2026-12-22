// Build Riftbound Entraînement.
//   node tools/build.mjs          -> dist/ (pages publiées, app.<hash>.js, sw.js, manifest, icônes, modules src/)
//   node tools/build.mjs --zip    -> + releases/riftbound-site-JJ-MM-<version>.zip (à envoyer sur Cloudflare Pages)
//   node tools/build.mjs --dev    -> dev.html à la racine : chaque fichier chargé séparément, sans build
//
// Sources de vérité :
//   src/index.template.html   page (CSS + HTML) avec deux marqueurs : <!--@MODULES--> et /*@LEGACY@*/
//   src/MODULES.json          modules extraits (src/core, engine, ui...) chargés en <script src>
//   src/BUILD_ORDER.json      scripts historiques (legacy/) et données (data/), dans l'ordre d'exécution ;
//                             concaténés dans dist/app.<hash>.js (l'ordre compte : les extensions enveloppent)
//   pwa/                      manifest, icônes, sw.template.js (__VERSION__, __PRECACHE__)
//
// Mise en cache : la page reste petite (réseau d'abord) ; le code est dans des fichiers versionnés
// (app.<hash>.js, src/...?v=<hash>) que le service worker garde en cache : une visite suivante ne
// retélécharge que la page.
import fs from "node:fs";
import { renderPages } from "./pages.mjs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const args = new Set(process.argv.slice(2));
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const json = p => JSON.parse(read(p));
const md5 = s => crypto.createHash("md5").update(s).digest("hex").slice(0, 10);

const order = json("src/BUILD_ORDER.json");
const modules = json("src/MODULES.json");
const template = read("src/index.template.html");
const LEGACY_SLOT = "<script>\n/*@LEGACY@*/</script>";
const MODULES_SLOT = "<!--@MODULES-->\n";
for (const slot of [LEGACY_SLOT, MODULES_SLOT]) {
  if (template.split(slot).length !== 2) throw new Error(`Marqueur absent ou dupliqué dans le template : ${slot}`);
}
for (const f of order) if (!fs.existsSync(path.join(ROOT, "src", f))) throw new Error(`BUILD_ORDER : fichier absent src/${f}`);

// split/join plutôt que replace() : le code contient des séquences « $& », « $' »...
const fill = (tpl, slot, content) => tpl.split(slot).join(content);
const tag = src => `<script src="./${src}"></script>\n`;

function writeFile(rel, data) {
  const p = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
}

function buildDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  const app = order.map(f => read(`src/${f}`)).join("\n") + "\n";
  const appFile = `app.${md5(app)}.js`;
  const moduleSources = modules.map(m => read(m));
  const jsVersion = md5(moduleSources.join("\n") + app);
  const moduleUrl = m => `${m}?v=${jsVersion}`;
  const page = fill(fill(template, MODULES_SLOT, modules.map(m => tag(moduleUrl(m))).join("")), LEGACY_SLOT, tag(appFile).trimEnd());
  const swTemplate = read("pwa/sw.template.js");
  const version = md5(page + swTemplate); // change aussi quand seul le service worker change
  writeFile("index.html", page);
  writeFile("riftbound-entrainement.html", page);
  writeFile(appFile, app);
  modules.forEach((m, i) => writeFile(m, moduleSources[i]));
  for (const f of fs.readdirSync(path.join(ROOT, "pwa/icons"))) writeFile(`icons/${f}`, fs.readFileSync(path.join(ROOT, "pwa/icons", f)));
  writeFile("manifest.webmanifest", read("pwa/manifest.webmanifest"));
  // Référencement : image de partage (tools/og-image.mjs), robots.txt et sitemap.xml générés depuis la liste des pages publiques
  writeFile("og-image.png", fs.readFileSync(path.join(ROOT, "pwa/og-image.png")));
  const SITE = "https://riftboundtraining.com";
  const contentPages = renderPages(ROOT); // pages de contenu (tools/pages.mjs)
  for (const pg of contentPages) writeFile(pg.path, pg.html);
  const PAGES = ["/", ...contentPages.map(pg => pg.url)];
  const today = new Date().toISOString().slice(0, 10);
  writeFile("sitemap.xml", ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...PAGES.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`), "</urlset>", ""].join("\n"));
  writeFile("robots.txt", ["User-agent: *", "Allow: /", "", `Sitemap: ${SITE}/sitemap.xml`, ""].join("\n"));
  // sons enregistrés (tools/prepare-sons.mjs) : chargés à la demande, mis en cache par le service worker au premier usage
  if (fs.existsSync(path.join(ROOT, "pwa/sons"))) for (const f of fs.readdirSync(path.join(ROOT, "pwa/sons"))) writeFile(`sons/${f}`, fs.readFileSync(path.join(ROOT, "pwa/sons", f)));
  // dos de cartes (deck, Légendes et champs, runes)
  for (const f of fs.readdirSync(path.join(ROOT, "pwa/dos"))) writeFile(`dos/${f}`, fs.readFileSync(path.join(ROOT, "pwa/dos", f)));
  // paquets du mode Scellé (sealed.js), chargés à la demande
  for (const f of fs.readdirSync(path.join(ROOT, "pwa/boosters"))) writeFile(`boosters/${f}`, fs.readFileSync(path.join(ROOT, "pwa/boosters", f)));
  // pas de "./index.html" : Cloudflare Pages le redirige vers "./" (une redirection en cache casserait le hors-ligne)
  const precache = ["./", ...modules.map(m => `./${moduleUrl(m)}`), `./${appFile}`, "./manifest.webmanifest",
    ...["icon-192.png", "icon-512.png", "maskable-512.png", "apple-touch-icon.png", "favicon-64.png"].map(f => `./icons/${f}`),
    ...["carte", "champ", "rune"].map(f => `./dos/${f}.webp`)];
  writeFile("sw.js", swTemplate.replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(precache)));
  // _headers : même syntaxe sur Cloudflare Pages et Netlify. Cloudflare sert les pages sans « .html »
  // (/ et /riftbound-entrainement) : on couvre les deux formes d'adresse.
  writeFile("_headers", [
    "/sw.js", "  Cache-Control: no-cache",
    "/manifest.webmanifest", "  Content-Type: application/manifest+json",
    "/", "  Cache-Control: no-cache",
    "/index.html", "  Cache-Control: no-cache",
    "/riftbound-entrainement", "  Cache-Control: no-cache",
    "/riftbound-entrainement.html", "  Cache-Control: no-cache",
    "/app.*", "  Cache-Control: public, max-age=31536000, immutable", ""].join("\n"));
  const ko = n => `${(n / 1024).toFixed(0)} Ko`;
  console.log(`dist/ prêt — version ${version} : page ${ko(page.length)}, ${appFile} ${ko(app.length)} (${order.length} fichiers), ${modules.length} modules`);
  return version;
}

function buildDev() {
  const page = fill(fill(template, MODULES_SLOT, modules.map(tag).join("")), LEGACY_SLOT + "\n", order.map(f => tag(`src/${f}`)).join(""));
  fs.writeFileSync(path.join(ROOT, "dev.html"), page);
  console.log("dev.html prêt (servir la racine : node tools/serve.mjs)");
}

// --- zip minimal (méthode deflate), sans dépendance ---
function listFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p, base) : [path.relative(base, p).split(path.sep).join("/")];
  });
}
function zipDir(dir, out) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const name of listFiles(dir).sort()) {
    const data = fs.readFileSync(path.join(dir, name));
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = zlib.crc32(data) >>> 0;
    const nameBuf = Buffer.from(name, "utf8");
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
    h.writeUInt32LE(0, 10); h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22);
    h.writeUInt16LE(nameBuf.length, 26); h.writeUInt16LE(0, 28);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
    c.writeUInt32LE(0, 12); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(data.length, 24);
    c.writeUInt16LE(nameBuf.length, 28); c.writeUInt32LE(offset, 42);
    locals.push(h, nameBuf, comp); centrals.push(c, nameBuf);
    offset += 30 + nameBuf.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(centrals.length / 2, 8); end.writeUInt16LE(centrals.length / 2, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.concat([...locals, cd, end]));
  return fs.statSync(out).size;
}

if (args.has("--dev")) buildDev();
else {
  const version = buildDist();
  if (args.has("--zip")) {
    const d = new Date();
    const stamp = `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const out = path.join(ROOT, "releases", `riftbound-site-${stamp}-${version}.zip`);
    console.log(`zip : ${path.relative(ROOT, out)} (${(zipDir(DIST, out) / 1024).toFixed(0)} Ko)`);
  }
}
