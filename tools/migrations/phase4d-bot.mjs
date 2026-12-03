// Phase 4d : sort le « cerveau » du bot de legacy/engine2.js vers legacy/bot.js (chargé juste après).
// Déplacement pur : le code est copié à l'identique, dans le même ordre.
import fs from "node:fs";

const SRC = "src/legacy/engine2.js", DST = "src/legacy/bot.js", ORDER = "src/BUILD_ORDER.json";
let src = fs.readFileSync(SRC, "utf8");
if (fs.existsSync(DST)) throw new Error("bot.js existe déjà");

// [début exact, fin exacte (incluse), titre dans bot.js]
const blocks = [
  ["const HIDE_PRIO=window.RiftboundAIConstants.HIDE_PRIO;\n", null, "Cartes que le bot préfère cacher (ordre = priorité)"],
  ["const aiFailed=k=>", "\n", "Carte que le bot a déjà tenté de jouer sans succès ce tour"],
  ["function aiWantsCounter(caster,k,T){", "\n}\n", "Contre (Defy) : le bot veut-il contrer ce sort ?"],
  ["async function aiEquip(){", "\n}\n", "Équipement : le bot attache ses équipements libres"],
  ["// Candidats de réaction du bot pendant un combat\n", "await opts[0].go(); return true;\n}\n", "Combat : réactions du bot (sorts, Ambush, cartes cachées)"],
  ["// ---------- bot ----------\n", "  await startTurn(nextAfter(\"O\"));\n}\n", "Tour du bot : sorts, développement, déplacements, cartes cachées"],
];
const out = [];
for (const [start, end, title] of blocks) {
  const i = src.indexOf(start);
  if (i < 0 || src.indexOf(start, i + 1) >= 0) throw new Error("début introuvable ou ambigu : " + start.slice(0, 40));
  const j = end === null ? i + start.length : src.indexOf(end, i) + end.length;
  if (j < i + start.length) throw new Error("fin introuvable : " + title);
  out.push(`// ---------- ${title} ----------\n` + src.slice(i, j));
  src = src.slice(0, i) + src.slice(j);
}
const head = `// Bot : toutes ses décisions (hors choix propres à une carte, écrits dans la définition de la carte).
// Sorti de engine2.js en phase 4d, code inchangé. Chargé juste après engine2.js.
// Couches posées ailleurs (niveaux de difficulté, mode expert…) : voir docs/BOT.md (node tools/bot-index.mjs).
// Règle : le bot ne réimplémente pas les règles ; il choisit parmi les actions légales.
`;
fs.writeFileSync(DST, head + "\n" + out.join("\n"));
fs.writeFileSync(SRC, src);
const order = JSON.parse(fs.readFileSync(ORDER, "utf8"));
order.splice(order.indexOf("legacy/engine2.js") + 1, 0, "legacy/bot.js");
fs.writeFileSync(ORDER, JSON.stringify(order, null, 2) + "\n");
console.log(`bot.js : ${out.length} blocs, ${(head.length + out.join("").length)} caractères`);
