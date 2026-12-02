// Phase 3 (03/12/2026) — migration ponctuelle, conservée pour mémoire : découpe tricky.js en fichiers par thème,
// dans le même ordre (le code s'exécute exactement dans la même séquence).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "../..");
const L = path.join(ROOT, "src/legacy");
const src = fs.readFileSync(path.join(L, "tricky.js"), "utf8");
const parts = [
  ["regles.js", "// =====================================================================\n// Interactions délicates", "Règles générales vérifiées avec les décisions d'arbitrage (auparavant tricky.js)."],
  ["journal-rulings.js", "// ===== Rulings cités dans le journal =====", null],
  ["rejouer-tour.js", "// ===== Rejouer le tour =====", null],
  ["bot-cartes.js", "// ===== bot : meilleurs choix sur les cartes récentes =====", null],
  ["import-listes.js", "// ===== Import de liste : formats des sites de decks =====", null],
  ["interface.js", "// ===== Puzzles : pas de decklist ni de guide des couleurs", "Puzzles, tutoriel, plein écran du rejeu, export des decks (auparavant tricky.js)."],
  ["regle-champ-controle.js", "// Jouer une unité directement sur un champ de bataille que tu contrôles", null],
];
const starts = parts.map(([, marker]) => { const i = src.indexOf(marker); if (i < 0) throw new Error("marqueur introuvable : " + marker); return i; });
if (starts[0] !== 0 || starts.some((s, i) => i && s <= starts[i - 1])) throw new Error("ordre des marqueurs inattendu");
const pieces = parts.map(([file, , header], i) => {
  let text = src.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : src.length);
  if (!text.endsWith("\n")) text += "\n";
  if (text.endsWith("\n\n")) text = text.replace(/\n+$/, "\n");
  return [file, (header ? `// ${header}\n` : "") + text];
});
if (pieces.map(p => p[1]).join("").replace(/^\/\/ (Règles générales|Puzzles, tutoriel)[^\n]*\n/gm, "").replace(/\n/g, "") !== src.replace(/\n/g, ""))
  throw new Error("le découpage ne recompose pas le fichier d'origine");
for (const [file, text] of pieces) {
  fs.writeFileSync(path.join(L, file), text);
  execFileSync(process.execPath, ["--check", path.join(L, file)]); // chaque fichier doit être valide seul (dev.html)
}
fs.unlinkSync(path.join(L, "tricky.js"));
const orderPath = path.join(ROOT, "src/BUILD_ORDER.json");
const order = JSON.parse(fs.readFileSync(orderPath, "utf8"));
const at = order.indexOf("legacy/tricky.js"); if (at < 0) throw new Error("tricky.js absent de BUILD_ORDER");
order.splice(at, 1, ...pieces.map(([f]) => "legacy/" + f));
fs.writeFileSync(orderPath, JSON.stringify(order, null, 2) + "\n");
console.log("tricky.js découpé en", pieces.map(([f, t]) => `${f} (${t.split("\n").length - 1} l.)`).join(", "));
