// Retrouve le fichier source d'une ligne de dist/app.<hash>.js (messages d'erreur du navigateur).
//   node tools/app-line.mjs 6730 7238
import fs from "node:fs";
import path from "node:path";
const ROOT = path.resolve(import.meta.dirname, "..");
const order = JSON.parse(fs.readFileSync(path.join(ROOT, "src/BUILD_ORDER.json"), "utf8"));
const spans = []; let line = 1;
for (const f of order) { const n = fs.readFileSync(path.join(ROOT, "src", f), "utf8").replace(/\r\n/g, "\n").split("\n").length; spans.push([f, line, line + n - 1]); line += n; }
for (const a of process.argv.slice(2).map(Number)) {
  const s = spans.find(([, x, y]) => a >= x && a <= y);
  if (!s) { console.log(a, "hors fichier"); continue; }
  const src = fs.readFileSync(path.join(ROOT, "src", s[0]), "utf8").replace(/\r\n/g, "\n").split("\n");
  const l = a - s[1] + 1; console.log(`${a} -> src/${s[0]}:${l}  ${src[l - 1].trim().slice(0, 160)}`);
}
