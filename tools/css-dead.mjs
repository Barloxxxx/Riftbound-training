// Règles CSS mortes : leur sélecteur exige une classe ou un id qui n'apparaît dans le code QUE dans des
// sélecteurs CSS (aucun HTML ni JS ne le pose) : elles ne peuvent jamais s'appliquer. Analyse statique.
//   node tools/css-dead.mjs           -> résumé par fichier (+ dist/css-dead.json)
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
export function sources() {
  const order = JSON.parse(fs.readFileSync(path.join(SRC, "BUILD_ORDER.json"), "utf8"));
  const mods = JSON.parse(fs.readFileSync(path.join(SRC, "MODULES.json"), "utf8"));
  return [["index.template.html", fs.readFileSync(path.join(SRC, "index.template.html"), "utf8")],
    ...order.map(f => [f, fs.readFileSync(path.join(SRC, f), "utf8")]),
    ...mods.map(m => [m, fs.readFileSync(path.join(ROOT, m), "utf8")])];
}
// classes/ids obligatoires d'un sélecteur (hors :not/:is/:where/:has, facultatifs ou négatifs)
export function requiredTokens(sel) {
  const s = sel.replace(/:(not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, "").replace(/\[[^\]]*\]/g, "").replace(/::?[\w-]+(\([^)]*\))?/g, "");
  return [...new Set([...s.matchAll(/([.#])(-?[_a-zA-Z][\w-]*)/g)].map(m => m[2]))];
}
// Zones CSS du code : contenu des balises <style> du modèle, et chaînes `...` des scripts qui ressemblent à
// une feuille de style (au moins 3 blocs « sélecteur{propriété:valeur} »).
export function cssSegments() {
  const segs = [];
  for (const [file, text] of sources()) {
    if (file.startsWith("data/")) continue;
    if (file.endsWith(".html")) { for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) segs.push({ file, offset: m.index + m[0].indexOf(m[1]), css: m[1] }); continue; }
    let i = 0;
    while ((i = text.indexOf("`", i)) >= 0) {
      let j = i + 1; while (j < text.length && text[j] !== "`") { if (text[j] === "\\") j++; j++; }
      const body = text.slice(i + 1, j);
      if ((body.match(/\}\s*/g) || []).length >= 3 && /^[\s\S]{0,40}?[.#@:\w*\[][^{}]{0,300}\{[^{}]{0,800}:/.test(body.trimStart())) segs.push({ file, offset: i + 1, css: body });
      i = j + 1;
    }
  }
  return segs;
}
export function cssRules() {
  const out = [];
  for (const seg of cssSegments()) {
    // on retire les @media/@supports : seules les règles internes comptent ; ${...} rend la règle non analysable
    const css = seg.css;
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = m[1].replace(/^[\s\S]*@[\w-]+[^{]*\{/, "").trim();
      if (!sel || sel.startsWith("@") || sel.includes("${") || sel.length > 500 || /^(from|to|\d+%)/.test(sel)) continue;
      if (!/[.#]/.test(sel)) continue;
      out.push({ file: seg.file, sel, start: seg.offset + m.index + m[0].indexOf(m[1].trimStart()), text: m[0] });
    }
  }
  return out;
}
export function deadRules() {
  // fréquence de chaque mot (lettres, chiffres, _ et -) : une seule passe sur tout le code
  const freq = new Map();
  const tally = (text, map) => { for (const m of text.matchAll(/[\w-]+/g)) map.set(m[0], (map.get(m[0]) || 0) + 1); };
  for (const [, t] of sources()) tally(t, freq);
  const rules = cssRules();
  const inCss = new Map(); // mot -> occurrences dans les sélecteurs
  for (const r of rules) tally(r.sel, inCss);
  const cssOnly = new Set([...inCss].filter(([name, n]) => /^-?[_a-zA-Z]/.test(name) && (freq.get(name) || 0) <= n).map(([name]) => name));
  return { rules, dead: rules.filter(r => r.sel.split(/,(?![^(]*\))/).every(part => requiredTokens(part).some(t => cssOnly.has(t)))), cssOnly };
}
if (process.argv[1] && process.argv[1].endsWith("css-dead.mjs")) {
  const { rules, dead, cssOnly } = deadRules();
  const byFile = {}; for (const r of dead) (byFile[r.file] ||= []).push(r.sel.slice(0, 80));
  fs.mkdirSync(path.join(ROOT, "dist"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "dist/css-dead.json"), JSON.stringify({ cssOnly: [...cssOnly].sort(), dead: dead.map(r => [r.file, r.sel]) }, null, 1));
  console.log(`${dead.length} règles mortes sur ${rules.length} ; ${cssOnly.size} classes/ids présents uniquement dans du CSS.`);
  for (const [f, l] of Object.entries(byFile).sort((a, b) => b[1].length - a[1].length)) console.log(`${String(l.length).padStart(4)}  ${f}  ex. ${l.slice(0, 3).join("  |  ")}`);
}
