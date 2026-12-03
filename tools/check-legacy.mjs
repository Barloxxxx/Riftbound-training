// Vérification statique des scripts historiques (src/legacy) : repère les noms déclarés
// « const » au niveau supérieur qui sont réassignés ailleurs (« nom=function... »).
// Dans le script concaténé, une telle réassignation lève « Assignment to constant variable »
// et arrête TOUT le reste du script. À lancer après chaque extraction : node tools/check-legacy.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const order = JSON.parse(fs.readFileSync(path.join(ROOT, "src/BUILD_ORDER.json"), "utf8"));
const files = order.map(n => [n, fs.readFileSync(path.join(ROOT, "src", n), "utf8").split(/\r?\n/)]);

const consts = new Map(); // nom -> "fichier:ligne"
for (const [n, lines] of files) {
  lines.forEach((line, i) => {
    let m = line.match(/^const\s+([A-Za-z_$][\w$]*)\s*=/);
    if (m) consts.set(m[1], `${n}:${i + 1}`);
    m = line.match(/^const\s*\{([^}]*)\}\s*=/);
    if (m) for (const part of m[1].split(",")) {
      const name = part.split(":").pop().trim();
      if (name) consts.set(name, `${n}:${i + 1}`);
    }
  });
}

// Faux positifs vérifiés à la main (02/12/2026) : const déclarées en colonne 0 mais à l'intérieur
// d'une fonction (arena.js, drag.js), donc locales ; les autres « q », « wide », « busy » sont d'autres variables.
const IGNORE = new Set(["q", "wide", "busy"]);
for (const name of IGNORE) consts.delete(name);

const problems = [];
for (const [n, lines] of files) {
  lines.forEach((line, i) => {
    for (const [name, where] of consts) {
      // affectation simple (pas ==, =>, ni déclaration, ni propriété obj.name=)
      const re = new RegExp(`(^|[^\\w$.])${name.replace(/\$/g, "\\$")}\\s*=(?![=>])`, "g");
      let m;
      while ((m = re.exec(line))) {
        const before = line.slice(0, m.index + m[1].length);
        if (/\b(const|let|var|function)\s*$/.test(before) || /[{,]\s*$/.test(before) && /\b(const|let|var)\s*\{[^}]*$/.test(before)) continue;
        if (/\(\s*$/.test(before) || /,\s*$/.test(before)) continue; // paramètres par défaut f(a=1)
        problems.push(`${n}:${i + 1}  « ${name} » (const déclarée en ${where})  ${line.trim().slice(0, 100)}`);
      }
    }
  });
}
// Fonctions gérées par le registre des règles (RULES.layer) : aucune affectation directe ailleurs
// (« kill=function... » effacerait toutes les couches, sans erreur visible).
const ruled = new Set();
for (const [, lines] of files) for (const l of lines) for (const m of l.matchAll(/(?:RULES|VIEW)\.layer\("([A-Za-z_$][\w$]*)"/g)) ruled.add(m[1]);
for (const [n, lines] of files) {
  lines.forEach((line, i) => {
    if (line.trim().startsWith("//")) return;
    for (const name of ruled) {
      const re = new RegExp(`(^|[;\\s{}(,])${name.replace(/\$/g, "\\$")}\\s*=(?![=>])`);
      const m = line.match(re); if (!m) continue;
      const before = line.slice(0, m.index + m[1].length);
      const inString = ['"', "'", "`"].some(q => (before.split(q).length - 1) % 2 === 1);
      if (inString) continue;
      if (/\b(const|let|var)\s+[^;=]*$/.test(before) || /\bfunction\s*$/.test(before)) continue;
      problems.push(`${n}:${i + 1}  « ${name} » est gérée par le registre des règles : utiliser RULES.layer  ${line.trim().slice(0, 90)}`);
    }
  });
}
if (problems.length) {
  console.log(`${problems.length} problème(s) :`);
  for (const p of problems) console.log("  " + p);
  process.exitCode = 1;
} else console.log("OK : aucune const réassignée, aucune fonction du registre des règles affectée directement.");
