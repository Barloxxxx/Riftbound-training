// Inventaire des « couches » : pour chaque fonction globale du moteur (et chaque hook XH), la liste des
// fichiers qui la remplacent ou l'enveloppent, dans l'ordre d'exécution du chargement.
//   node tools/layer-index.mjs            -> résumé (fonctions les plus enveloppées)
//   node tools/layer-index.mjs kill moveFx -> détail de ces fonctions
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const order = JSON.parse(fs.readFileSync(path.join(ROOT, "src/BUILD_ORDER.json"), "utf8")).filter(f => f.startsWith("legacy/"));
const files = order.map(f => [f, fs.readFileSync(path.join(ROOT, "src", f), "utf8").split(/\r?\n/)]);

// fonctions déclarées (function x / async function x) au niveau supérieur
const declared = new Map();
for (const [f, lines] of files) lines.forEach((l, i) => { const m = l.match(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/); if (m && !declared.has(m[1])) declared.set(m[1], `${f}:${i + 1}`); });

const layers = new Map(); // nom -> [{where, kind, note}]
const add = (name, where, kind, note) => (layers.get(name) || layers.set(name, []).get(name)).push({ where, kind, note });
for (const [f, lines] of files) {
  let lastComment = "";
  lines.forEach((l, i) => {
    const t = l.trim(); if (t.startsWith("//")) { lastComment = t.replace(/^\/\/\s*/, "").slice(0, 110); return; }
    const where = `${f}:${i + 1}`;
    // XH.nom = ... (avec ou sans capture de l'ancien hook)
    for (const m of l.matchAll(/(?:^|[^\w$.])XH\.([A-Za-z_$][\w$]*)\s*=(?![=>])/g)) {
      const captured = new RegExp(`=\\s*XH\\.${m[1]}\\b`).test(l);
      add("XH." + m[1], where, captured ? "enveloppe" : "définit/remplace", lastComment);
    }
    // nom = function / async function / (..)=> / wrap(nom)  pour une fonction globale déclarée
    for (const m of l.matchAll(/(?:^|[;\s{(,])([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>|[A-Za-z_$][\w$]*\(\1\))/g)) {
      const name = m[1]; if (!declared.has(name)) continue;
      const before = l.slice(0, m.index + m[0].indexOf(name));
      if (/\b(const|let|var)\s+[^;]*$/.test(before) && !/;\s*$/.test(before)) continue; // déclaration locale
      const captured = new RegExp(`(?:const|let|var)\\s+[\\w$]+\\s*=\\s*${name.replace(/\$/g, "\\$")}\\s*[;,]|${name}\\s*=\\s*[\\w$]+\\(${name}\\)`).test(l)
        || (i > 0 && new RegExp(`(?:const|let|var)\\s+[\\w$]+\\s*=\\s*${name.replace(/\$/g, "\\$")}\\s*;`).test(lines[i - 1]));
      add(name, where, captured ? "enveloppe" : "remplace", lastComment);
    }
  });
}
const wanted = process.argv.slice(2);
const list = [...layers].filter(([n]) => !wanted.length || wanted.includes(n)).sort((a, b) => b[1].length - a[1].length);
if (wanted.length) {
  for (const [n, ls] of list) {
    console.log(`\n${n}  (déclarée en ${declared.get(n.replace(/^XH\./, "")) || "XH"}) — ${ls.length} couche(s), de l'intérieur vers l'extérieur :`);
    ls.forEach((x, i) => console.log(`  ${String(i + 1).padStart(2)}. ${x.kind.padEnd(16)} ${x.where.padEnd(32)} ${x.note}`));
  }
} else {
  console.log(`${list.length} fonctions/hooks modifiés après leur déclaration ; ${list.reduce((a, [, l]) => a + l.length, 0)} couches au total.`);
  for (const [n, ls] of list.slice(0, process.env.ALL ? 9999 : 45)) console.log(`${String(ls.length).padStart(3)}  ${n.padEnd(22)} ${[...new Set(ls.map(x => path.basename(x.where.split(":")[0], ".js")))].join(", ").slice(0, 120)}`);
}
