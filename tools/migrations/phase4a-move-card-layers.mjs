// Phase 4a (03/12/2026) — migration ponctuelle : les couches d'effets de cartes encore dans regles.js
// partent dans le fichier de leur carte, avec le même id et la même position (order) : la composition
// des règles est inchangée (vérifié par l'empreinte du registre).
// Contrainte : le fichier d'arrivée doit se charger APRÈS celui qui déclare la fonction de base
// (sinon, en dev.html, la déclaration écraserait le répartiteur).
// Restent dans regles.js : Minotaur Reckoner (moveFx déclarée plus tard), Lotus Trap + Ki Barrier (doit envelopper
// les sorts APRÈS Twilight Shroud ; deux cartes de deux extensions), Fortified Position (marqueur fortSh jamais posé).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "../..");
const L = f => path.join(ROOT, "src/legacy", f);
let regles = fs.readFileSync(L("regles.js"), "utf8").split("\n");
const IIFE_END = l => /^\}\)\(\);\s*$/.test(l);
const MOVES = [
  ["Imperial Decree (o221)", "origins.js", "// Imperial Decree : ne tue que", IIFE_END],
  ["Possession (o203)", "origins.js", "// Possession : l'unité volée", l => l.includes('id:"regles:105"')],
  ["Sun Disc (o021)", "origins2.js", "// Sun Disc : Legion exige", l => l.includes('id:"regles:118"')],
  ["Légende Ezreal (Prodigal Explorer)", "spiritforged.js", "// Ezreal, Prodigal Explorer", IIFE_END],
  ["Légende Nasus", "vendetta.js", "// Nasus : capacités activées", IIFE_END],
  ["Crumbling Sands (v039)", "vendetta.js", "// Crumbling Sands (FAQ", l => l.includes('id:"regles:141"')],
  ["Shadowblade Lurker (v096)", "vendetta.js", "// Shadowblade Lurker (q/11999)", l => l.includes('id:"regles:157"')],
  ["Durand Memorial (champ de bataille)", "radiance.js", "// Durand Memorial :", l => l.includes('id:"regles:100"')],
  ["Ahri, Confident (r038)", "radiance.js", "// Ahri, Confident (q/12945", l => l.includes('log("Ahri, Confident +1 Might.",s);')],
  ["Dockside Lock-Up (r136)", "radiance.js", "// Dockside Lock-Up (q/13016)", l => l.includes("return _pf.call(this,s,k,label,opt);});})();")],
  ["Determined Sentry (carte de base)", "cartes-base.js", "// Determined Sentry (« I can't", l => l.includes('id:"regles:139"')],
];
const appended = new Map();
for (const [what, dest, start, isEnd] of MOVES) {
  const a = regles.findIndex(l => l.trimStart().startsWith(start));
  if (a < 0) throw new Error("début introuvable : " + start);
  let b = a; while (b < regles.length && !isEnd(regles[b])) b++;
  if (b >= regles.length) throw new Error("fin introuvable : " + what);
  const block = regles.slice(a, b + 1).join("\n").replaceAll('file:"legacy/regles.js"', `file:"legacy/${dest}"`);
  regles.splice(a, b - a + 1);
  (appended.get(dest) || appended.set(dest, []).get(dest)).push(`// --- ${what} : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---\n${block}`);
}
// commentaire de Minotaur Reckoner : la couche reste ici
regles = regles.map(l => l.startsWith("  // Minotaur Reckoner :") ? l + "\n  // (reste dans regles.js : moveFx est déclarée dans unleashed.js, chargé après spiritforged.js)" : l);
fs.writeFileSync(L("regles.js"), regles.join("\n"));
// blitz.js devient cartes-base.js (cartes de base : Blitzcrank, Determined Sentry)
if (fs.existsSync(L("blitz.js"))) {
  execFileSync("git", ["mv", "src/legacy/blitz.js", "src/legacy/cartes-base.js"], { cwd: ROOT });
  const orderPath = path.join(ROOT, "src/BUILD_ORDER.json");
  fs.writeFileSync(orderPath, fs.readFileSync(orderPath, "utf8").replace('"legacy/blitz.js"', '"legacy/cartes-base.js"'));
  const cb = fs.readFileSync(L("cartes-base.js"), "utf8").replace(/^\/\/ Blitzcrank, Impassive \(carte de base\)/, "// Cartes de base (engine2.js) : effets ajoutés.\n// Blitzcrank, Impassive");
  fs.writeFileSync(L("cartes-base.js"), cb);
}
for (const [dest, blocks] of appended) {
  const p = L(dest); let t = fs.readFileSync(p, "utf8"); if (!t.endsWith("\n")) t += "\n";
  fs.writeFileSync(p, t + "\n" + blocks.join("\n") + "\n");
  execFileSync(process.execPath, ["--check", p]);
}
execFileSync(process.execPath, ["--check", L("regles.js")]);
console.log("déplacé :", MOVES.map(m => `${m[0]} → ${m[1]}`).join(" ; "));
