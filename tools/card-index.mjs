// Index des cartes : pour chaque carte, où elle est définie et où elle est modifiée ailleurs.
//   node tools/build.mjs && node tools/card-index.mjs        -> docs/CARTES.md
//   node tools/card-index.mjs --scattered                    -> liste seulement les cartes modifiées hors de leur fichier
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const order = JSON.parse(fs.readFileSync(path.join(ROOT, "src/BUILD_ORDER.json"), "utf8"));
const SETS = { ogn: "Origins", sfd: "Spiritforged", unl: "Unleashed", ven: "Vendetta", rad: "Radiance" };
// fichiers de définition par préfixe de clé (o210 -> "210" dans ODEF d'origins.js ou d'origins2.js)
const DEF_FILES = { o: ["legacy/origins.js", "legacy/origins2.js"], s: ["legacy/spiritforged.js"], u: ["legacy/unleashed.js"], v: ["legacy/vendetta.js"], r: ["legacy/radiance.js"] };

const server = await startStaticServer({ root: path.join(ROOT, "dist") });
const b = await launch();
await b.page.goto(server.url + "index.html");
const cards = await b.page.eval(`Object.keys(C).map(k=>[k,C[k].name||"",C[k].set||"",C[k].type||"",!!C[k].token])`);
await b.close(); await server.close();

const files = order.filter(f => !f.startsWith("data/")).map(f => [f, fs.readFileSync(path.join(ROOT, "src", f), "utf8").split(/\r?\n/)]);
const esc = s => s.replace(/[$]/g, "\\$&");
const rows = [];
for (const [key, name, set, type, token] of cards) {
  const ref = new RegExp(`(?:\\bFX\\.${esc(key)}\\b|\\bC\\.${esc(key)}\\b|\\[["']${esc(key)}["']\\]|["']${esc(key)}["'])`);
  const prefix = /^[osuvr]\d{3}$/.test(key) ? key[0] : null;
  const defRe = prefix ? new RegExp(`^\\s*"${key.slice(1)}":\\{`) : new RegExp(`^\\s*${esc(key)}\\s*:\\s*\\{`);
  const defs = [], others = [];
  for (const [f, lines] of files) {
    lines.forEach((l, i) => {
      const isDef = (prefix ? DEF_FILES[prefix].includes(f) : f === "legacy/engine2.js") && defRe.test(l);
      if (isDef) defs.push(`${f}:${i + 1}`);
      else if (ref.test(l)) others.push(`${f}:${i + 1}`);
    });
  }
  rows.push({ key, name, set, type, token, defs, others });
}
const defFiles = r => new Set(r.defs.map(d => d.split(":")[0]));
const scattered = rows.filter(r => r.others.some(o => !defFiles(r).has(o.split(":")[0])));

if (process.argv.includes("--scattered")) {
  const byFile = {};
  for (const r of scattered) for (const o of r.others) { const f = o.split(":")[0]; if (!defFiles(r).has(f)) (byFile[f] ||= new Set()).add(r.key); }
  console.log(`${scattered.length} cartes touchées hors de leur fichier de définition :`);
  for (const [f, ks] of Object.entries(byFile).sort((a, b) => b[1].size - a[1].size)) console.log(`${String(ks.size).padStart(4)}  ${f}  (${[...ks].slice(0, 12).join(", ")}${ks.size > 12 ? "…" : ""})`);
} else {
  const out = ["# Index des cartes", "", "Généré par `node tools/card-index.mjs` (après `node tools/build.mjs`) : ne pas modifier à la main.", "",
    "Pour corriger une carte : chercher son nom ici, puis ouvrir la ligne de **Définition** ; la colonne **Ailleurs** liste",
    "les autres lignes du code qui la mentionnent (corrections, bot, interface).", "",
    `${rows.length} cartes ; ${scattered.length} sont mentionnées hors de leur fichier de définition.`, ""];
  const groups = {};
  for (const r of rows) (groups[SETS[r.set] || (r.token ? "Jetons" : "Cartes de base et d'entraînement")] ||= []).push(r);
  for (const [g, list] of Object.entries(groups)) {
    out.push(`## ${g} (${list.length})`, "", "| Carte | Clé | Type | Définition | Ailleurs |", "|---|---|---|---|---|");
    for (const r of list.sort((a, b) => a.name.localeCompare(b.name)))
      out.push(`| ${r.name.replace(/\|/g, "/")} | \`${r.key}\` | ${r.type} | ${r.defs.join("<br>") || "—"} | ${r.others.join("<br>") || ""} |`);
    out.push("");
  }
  fs.writeFileSync(path.join(ROOT, "docs/CARTES.md"), out.join("\n"));
  console.log(`docs/CARTES.md : ${rows.length} cartes, ${scattered.length} mentionnées hors de leur fichier de définition.`);
}
