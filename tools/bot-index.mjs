// Où vit le bot ? Génère docs/BOT.md : node tools/bot-index.mjs
import fs from "node:fs";
import path from "node:path";

const order = JSON.parse(fs.readFileSync("src/BUILD_ORDER.json", "utf8")).filter(f => f.startsWith("legacy/"));
const read = f => fs.readFileSync(path.join("src", f), "utf8");
const lineOf = (txt, i) => txt.slice(0, i).split("\n").length;
const BOT_FN = ["runAI", "aiCombatResponse", "aiCombatCandidates", "aiEquip", "aiWantsCounter", "aiReserve", "aiPay"];

const core = [], layers = [], wraps = [], perCard = [], hooks = [];
for (const f of order) {
  const t = read(f);
  if (f === "legacy/bot.js") for (const m of t.matchAll(/^(?:async )?function (\w+)|^const (\w+)\s*=/gm)) core.push([m[1] || m[2], lineOf(t, m.index)]);
  for (const m of t.matchAll(/RULES\.layer\("([\w.]+)",\{id:"([^"]+)",order:(-?\d+)/g))
    if (BOT_FN.includes(m[1]) || /^XH\.ai/.test(m[1])) layers.push([m[1], m[2], m[3], f, lineOf(t, m.index)]);
  for (const m of t.matchAll(/\b(runAI|aiCombatResponse|aiEquip)\s*=\s*(?:async\s+)?function/g)) wraps.push([m[1], f, lineOf(t, m.index)]);
  for (const m of t.matchAll(/\bXH\.(ai\w+)\s*=|^\s*(ai(?:Turn|End)):\s*async/gm)) hooks.push([m[1] || m[2], f, lineOf(t, m.index)]);
  const n = (t.match(/\bai(?:Main)?\s*:/g) || []).length;
  if (n && f !== "legacy/bot.js") perCard.push([f, n]);
}
const md = [
  "# Le bot : où est quoi",
  "",
  "Généré par `node tools/bot-index.mjs`. Le bot choisit parmi les actions légales ; les règles restent dans le moteur.",
  "",
  "## Cœur des décisions — `src/legacy/bot.js`",
  "",
  "| Fonction | Ligne |", "|---|---|",
  ...core.map(([n, l]) => `| \`${n}\` | [${l}](../src/legacy/bot.js#L${l}) |`),
  "",
  "## Couches ajoutées par d'autres fichiers (registre RULES)",
  "",
  "Niveaux de difficulté, mode expert, extensions. `order` plus haut = s'exécute avant.",
  "",
  "| Point | Couche | order | Fichier |", "|---|---|---|---|",
  ...layers.map(([n, id, o, f, l]) => `| \`${n}\` | ${id} | ${o} | [${f}](../src/${f}#L${l}) |`),
  "",
  "## Remplacements directs (hors registre)",
  "",
  ...(wraps.length ? wraps.map(([n, f, l]) => `- \`${n}\` : [${f}:${l}](../src/${f}#L${l})`) : ["Aucun."]),
  "",
  "## Crochets du tour du bot (XH.aiTurn, XH.aiEnd…)",
  "",
  ...(hooks.length ? hooks.map(([n, f, l]) => `- \`XH.${n}\` : [${f}:${l}](../src/${f}#L${l})`) : ["Aucun."]),
  "",
  "## Choix du bot propres à une carte (`ai:` / `aiMain:` dans la définition)",
  "",
  "Ils restent avec leur carte (voir docs/CARTES.md).",
  "",
  "| Fichier | Nombre |", "|---|---|",
  ...perCard.map(([f, n]) => `| ${f} | ${n} |`),
  "",
];
fs.writeFileSync("docs/BOT.md", md.join("\n"));
console.log(`docs/BOT.md : ${core.length} fonctions, ${layers.length} couches, ${wraps.length} remplacements, ${hooks.length} crochets, ${perCard.reduce((a, [, n]) => a + n, 0)} choix de cartes`);
