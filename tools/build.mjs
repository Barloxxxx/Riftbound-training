// Build Riftbound Entraînement.
//   node tools/build.mjs          -> dist/ (pages publiées, sw.js, manifest, icônes, modules src/)
//   node tools/build.mjs --zip    -> + riftbound-netlify.zip (dossier releases/)
//   node tools/build.mjs --dev    -> dev.html à la racine : chaque fichier chargé séparément, sans build
//
// Sources de vérité :
//   src/index.template.html      page (CSS + HTML) avec deux marqueurs : <!--@MODULES--> et /*@LEGACY@*/
//   src/MODULES.json             modules extraits (src/core, engine, ui...) chargés en <script src>
//   src/legacy/BUILD_ORDER.json  ordre des scripts historiques, concaténés dans le <script> en ligne
//   pwa/                         manifest, icônes, sw.template.js (__VERSION__, __PRECACHE__)
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";

const ROOT = path.resolve(import.meta.dirname, "..");
const DIST = path.join(ROOT, "dist");
const args = new Set(process.argv.slice(2));
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const json = p => JSON.parse(read(p));

const order = json("src/legacy/BUILD_ORDER.json");
const modules = json("src/MODULES.json");
const template = read("src/index.template.html");
const LEGACY_SLOT = "<script>\n/*@LEGACY@*/</script>";
const MODULES_SLOT = "<!--@MODULES-->\n";
for (const slot of [LEGACY_SLOT, MODULES_SLOT]) {
  if (template.split(slot).length !== 2) throw new Error(`Marqueur absent ou dupliqué dans le template : ${slot}`);
}

const scriptTags = files => files.map(f => `<script src="./${f}"></script>\n`).join("");
// split/join plutôt que replace() : le code contient des séquences « $& », « $' »...
const fill = (tpl, slot, content) => tpl.split(slot).join(content);

function buildPage() {
  const legacy = order.map(n => read(`src/legacy/${n}`)).join("\n");
  const page = fill(fill(template, MODULES_SLOT, scriptTags(modules)), LEGACY_SLOT, `<script>\n${legacy}</script>`);
  return page;
}

function writeFile(rel, data) {
  const p = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, data);
}

function buildDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  const page = buildPage();
  const version = crypto.createHash("md5").update(page).digest("hex").slice(0, 10);
  writeFile("index.html", page);
  writeFile("riftbound-entrainement.html", page);
  for (const m of modules) writeFile(m, read(m));
  const icons = fs.readdirSync(path.join(ROOT, "pwa/icons"));
  for (const f of icons) writeFile(`icons/${f}`, fs.readFileSync(path.join(ROOT, "pwa/icons", f)));
  writeFile("manifest.webmanifest", read("pwa/manifest.webmanifest"));
  const precache = ["./", "./index.html", ...modules.map(m => `./${m}`), "./manifest.webmanifest",
    ...["icon-192.png", "icon-512.png", "maskable-512.png", "apple-touch-icon.png", "favicon-64.png"].map(f => `./icons/${f}`)];
  writeFile("sw.js", read("pwa/sw.template.js").replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(precache)));
  writeFile("_headers", "/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n/index.html\n  Cache-Control: no-cache\n");
  console.log(`dist/ prêt — version ${version}, page ${(page.length / 1024).toFixed(0)} Ko, ${order.length} scripts historiques, ${modules.length} modules`);
  return version;
}

function buildDev() {
  const legacyTags = order.map(n => `<script src="./src/legacy/${n}"></script>\n`).join("");
  const page = fill(fill(template, MODULES_SLOT, scriptTags(modules)), LEGACY_SLOT + "\n", legacyTags);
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
    const out = path.join(ROOT, "releases", `riftbound-netlify-${stamp}-${version}.zip`);
    console.log(`zip : ${path.relative(ROOT, out)} (${(zipDir(DIST, out) / 1024).toFixed(0)} Ko)`);
  }
}
