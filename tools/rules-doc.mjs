// Documentation du registre des règles, tirée du jeu chargé : docs/REGLES.md
//   node tools/build.mjs && node tools/rules-doc.mjs
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const server = await startStaticServer({ root: path.join(ROOT, "dist") });
const b = await launch();
await b.page.goto(server.url + "index.html");
const all = await b.page.eval("({rules:RULES.describe(false),view:VIEW.describe(false)})");
await b.close(); await server.close();

for (const [d, file, title, intro] of [[all.rules, "docs/REGLES.md", "Registre des règles", "Chaque fonction de règle du moteur"], [all.view, "docs/AFFICHAGE.md", "Registre de l'affichage", "Chaque fonction d'affichage (dessin du plateau, accueil, fenêtres, réseau)"]]) {
const names = Object.keys(d).sort((a, b) => d[b].length - d[a].length || a.localeCompare(b));
const total = names.reduce((a, n) => a + d[n].length, 0);
const out = [`# ${title}`, "",
  "Généré par `node tools/rules-doc.mjs` (après `node tools/build.mjs`) : ne pas modifier à la main.", "",
  `${intro} est un **point d'accroche**. Les règles, les cartes et les écrans y ajoutent des **couches**`,
  `avec \`${file.includes("REGLES") ? "RULES" : "VIEW"}.layer(nom, {id, order, file, note}, suivante => fonction)\` (src/engine/RuleRegistry.js).`,
  "La couche de position (order) la plus basse est la plus proche de la fonction de base ; la plus haute s'exécute",
  "en premier. La position ne dépend pas de l'ordre de chargement des fichiers : une carte peut déclarer sa couche",
  "dans son propre fichier et garder sa place.", "",
  "**Ajouter une couche** : choisir une position libre entre les couches voisines (les positions vont de 10 en 10, il",
  "reste de la place entre deux), dans un fichier chargé APRÈS celui qui déclare la fonction de base.",
  "Ne jamais réaffecter la fonction directement (`kill=function...`) : `rules-verify.js` et les tests le détectent.", "",
  `${names.length} points, ${total} couches.`, ""];
for (const n of names) {
  out.push(`## \`${n}\` (${d[n].length})`, "", "| Position | Couche | Fichier | Rôle |", "|---:|---|---|---|");
  for (const l of d[n]) out.push(`| ${l.order} | \`${l.id}\` | ${l.file.replace("legacy/", "")} | ${(l.note || "").replace(/\|/g, "/")} |`);
  out.push("");
}
fs.writeFileSync(path.join(ROOT, file), out.join("\n"));
console.log(`${file} : ${names.length} points, ${total} couches.`);
}
