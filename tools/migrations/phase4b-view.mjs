// Phase 4b (03/12/2026) — même conversion que phase4a-rules.mjs, pour les couches d'AFFICHAGE, d'accueil et de réseau,
// inscrites dans le registre VIEW (legacy/view.js). Conversion d'origine : les couches « const _x=f; f=function(){..._x()..} » deviennent des
// couches du registre RULES.layer("f",{id,order},_x=>function(){..._x()..}). Le corps de chaque couche est
// conservé tel quel ; seule l'installation change. Position (order) = rang dans l'ordre de chargement actuel,
// donc la composition est identique. Une fonction n'est convertie que si TOUTES ses couches sont reconnues.
//   node tools/migrations/phase4a-rules.mjs --dry   (rapport seulement)
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DRY = process.argv.includes("--dry");
const order = JSON.parse(fs.readFileSync(path.join(ROOT, "src/BUILD_ORDER.json"), "utf8")).filter(f => f.startsWith("legacy/"));
const texts = new Map(order.map(f => [f, fs.readFileSync(path.join(ROOT, "src", f), "utf8")]));

// Affichage, réseau, accueil : phase 4b (hors règles du jeu)
const UI = new Set(("render newGame netOnMessage unitHTML drawHome legendCard guestApply netSend renderPay closeModal recordGame showDecklist " +
  "homeTab bindHome netEndModal hostStart openModal guestView showDeckPicker showWaiting toast netBanner importDeck showMulligan log " +
  "clickHidden cardHTML remotePay registerDecks rpSnap rpNew showTutoHub showToss guestHandleAsk guestAnswer guestAct onSocialMsg pzResult " +
  "startPuzzle showDeckManager execGuestAction undoP recordEndTurnP clickCard clickUnit moveSelP equipP pickOptionP pickUnitP pickBFP").split(" "));

// --- petit lecteur JS : saute chaînes, gabarits, commentaires et expressions régulières ---
function skipper(src) {
  const isRegexStart = i => { let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j--; if (j < 0) return true;
    const c = src[j]; if ("(,=:[!&|?{};+-*%<>~^".includes(c)) return true;
    const w = src.slice(Math.max(0, j - 6), j + 1); return /(?:^|[^\w$])(return|typeof|case|in|of|void)$/.test(w); };
  const next = function (i) { // renvoie l'index après le jeton « opaque » commençant en i, ou -1 si caractère ordinaire
    const c = src[i];
    if (c === "/" && src[i + 1] === "/") { const e = src.indexOf("\n", i); return e < 0 ? src.length : e; }
    if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); return e < 0 ? src.length : e + 2; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === "\\") j++; j++; } return j + 1; }
    if (c === "`") { let j = i + 1; while (j < src.length && src[j] !== "`") { if (src[j] === "\\") { j += 2; continue; }
        if (src[j] === "$" && src[j + 1] === "{") { j = matchBrace(j + 1); continue; } j++; } return j + 1; }
    if (c === "/" && isRegexStart(i)) { let j = i + 1, cls = false; while (j < src.length) { const d = src[j]; if (d === "\\") { j += 2; continue; }
        if (d === "[") cls = true; else if (d === "]") cls = false; else if (d === "/" && !cls) break; else if (d === "\n") return -1; j++; }
      j++; while (/[a-z]/i.test(src[j] || "")) j++; return j; }
    return -1;
  };
  return next;
  function matchBrace(open) { // open : index d'une accolade { ; renvoie l'index après l'accolade fermante
    let depth = 0, i = open; const nx = next;
    while (i < src.length) { const k = nx(i); if (k >= 0) { i = k; continue; } const c = src[i];
      if (c === "{" || c === "(" || c === "[") depth++; else if (c === "}" || c === ")" || c === "]") { depth--; if (depth === 0) return i + 1; } i++; }
    return src.length;
  }
}
// fin d'une expression d'affectation commençant en i (après « = ») : index du « ; » final (ou de la fin)
function exprEnd(src, i) {
  const nx = skipper(src); let depth = 0;
  while (i < src.length) {
    const k = nx(i); if (k >= 0) { i = k; continue; }
    const c = src[i];
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") { if (depth === 0) return { end: i, semi: false }; depth--; }
    else if (c === ";" && depth === 0) return { end: i, semi: true };
    else if (c === "," && depth === 0) return { end: i, comma: true };
    else if (c === "\n" && depth === 0) { const rest = src.slice(i + 1).trimStart(); if (!/^[.(?:&|+\-*/,]/.test(rest)) return { end: i, semi: false }; }
    i++;
  }
  return { end: src.length, semi: false };
}
// positions « hors chaînes/commentaires » (pour ne pas réécrire un texte de chaîne)
function codeMask(src) { const nx = skipper(src); const mask = new Uint8Array(src.length); let i = 0;
  while (i < src.length) { const k = nx(i); if (k >= 0) { i = k; continue; } mask[i] = 1; i++; } return mask; }

// Captures multiples « const _a=f, _b=g; » : séparées en déclarations simples (même sens) avant analyse
for (const [file, src] of texts) {
  const t = src.replace(/(const|let)\s+([A-Za-z_$][\w$]*\s*=\s*[A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*\s*=\s*[A-Za-z_$][\w$]*)+)\s*;/g,
    (all, kw, list) => list.split(/\s*,\s*/).map(d => `${kw} ${d.trim()};`).join(" "));
  if (t !== src) { texts.set(file, t); if (!DRY) fs.writeFileSync(path.join(ROOT, "src", file), t); }
}
const declared = new Set();
for (const t of texts.values()) for (const m of t.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)) declared.add(m[1]);
const esc = s => s.replace(/[.$]/g, "\\$&");

// --- repérage des couches ---
const layersByName = new Map(); const unsafe = new Map();
const flag = (n, why) => { if (!unsafe.has(n)) unsafe.set(n, why); };
for (const [file, src] of texts) {
  const mask = codeMask(src);
  const re = /(?:^|[;\s{}(,])((?:XH\.)?[A-Za-z_$][\w$]*)\s*=(?![=>])/g; let m;
  while ((m = re.exec(src))) {
    const name = m[1], at = m.index + m[0].indexOf(name);
    if (!mask[at]) continue;
    const isXH = name.startsWith("XH."); const bare = isXH ? name.slice(3) : name;
    if (!isXH && !declared.has(name)) continue;
    if (!UI.has(name) || isXH) continue; // phase 4b : seulement l'affichage
    if (src[at - 1] === "." && !isXH) continue;
    const lineStart = src.lastIndexOf("\n", at) + 1; const before = src.slice(lineStart, at);
    if (!isXH && /\b(const|let|var)\s+[^;=]*$/.test(before)) continue; // déclaration locale (paramètre homonyme…)
    if (/\bfunction\s*$/.test(before)) continue;
    const eq = src.indexOf("=", at + name.length);
    const { end, semi, comma } = exprEnd(src, eq + 1);
    if (comma) { flag(name, `${file} : affectation suivie d'une virgule`); continue; }
    const expr = src.slice(eq + 1, end);
    // couche capturée juste avant : const|let V = NAME;
    const prior = src.slice(Math.max(0, lineStart - 400), at);
    const capRe = new RegExp(`(?:const|let)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*${esc(name)}\\s*;\\s*$`);
    const capM = prior.match(capRe);
    let cap = null;
    if (capM) {
      const capStart = at - prior.length + prior.lastIndexOf(capM[0]);
      cap = { v: capM[1], start: capStart, end: capStart + capM[0].length - capM[0].match(/\s*$/)[0].length };
    } else {
      // capture plus haut dans le fichier : const V=NAME; ... NAME=
      const capRe2 = new RegExp(`(?:const|let)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*${esc(name)}\\s*;`, "g"); let c2, last = null;
      while ((c2 = capRe2.exec(src.slice(0, at)))) last = { v: c2[1], start: c2.index, end: c2.index + c2[0].length };
      if (last && new RegExp(`\\b${esc(last.v)}\\b`).test(expr) && at - last.start < 8000) cap = last;
    }
    // la valeur capturée ne doit servir que dans l'expression
    if (cap) {
      const scope = src.slice(cap.end, Math.min(src.length, end + 4000));
      const uses = [...scope.matchAll(new RegExp(`(?<![\\w$.])${esc(cap.v)}(?![\\w$])`, "g"))].map(u => cap.end + u.index);
      const outside = uses.filter(p => (p < eq || p > end) && mask[p]);
      // une redéclaration plus loin (autre IIFE) remet le compteur à zéro
      const redecl = scope.search(new RegExp(`(?:const|let)\\s+${esc(cap.v)}\\s*=`));
      const outsideBefore = outside.filter(p => redecl < 0 || p < cap.end + redecl);
      if (outsideBefore.length) { flag(name, `${file} : ${cap.v} utilisée hors de la couche`); continue; }
      if (src.slice(cap.end, eq).replace(/\s|\/\/[^\n]*/g, "").replace(new RegExp(`^${esc(name)}$`), "") !== "" && src.slice(cap.end, at).trim() !== "") {
        // du code entre la capture et l'affectation : accepté seulement s'il ne touche pas NAME
        const first = !(layersByName.get(name) || []).length; // 1re couche : la capture vaut la base quoi qu'il arrive
        if (!first && new RegExp(`(?<![\\w$.])${esc(name)}(?![\\w$])`).test(src.slice(cap.end, at))) { flag(name, `${file} : ${name} utilisé entre capture et affectation`); continue; }
      }
    } else if (new RegExp(`(?<![\\w$.])${esc(bare)}(?![\\w$])`).test(expr.replace(/^[\s\S]*?(?=)/, "")) && !isXH) {
      const wrapM = expr.trim().match(new RegExp(`^([A-Za-z_$][\\w$]*)\\(${esc(name)}\\)$`));
      if (!wrapM) { /* la fonction se nomme elle-même dans son corps : appel du répartiteur, comme avant */ }
    }
    const lineNo = src.slice(0, at).split("\n").length;
    const comment = (() => { const ls = src.slice(0, lineStart).split("\n").reverse(); for (const l of ls.slice(0, 6)) { const t = l.trim(); if (t.startsWith("//")) return t.replace(/^\/\/\s*/, "").slice(0, 100); if (t) break; } return ""; })();
    (layersByName.get(name) || layersByName.set(name, []).get(name)).push({ file, at, eq, end, semi, expr, cap, lineNo, comment });
  }
}
// Copies de l'objet des hooks (« const X={...XH} » en tête d'extension) : X.h vaut la chaîne de h au moment de
// la copie, c.-à-d. exactement les couches précédentes. Dans la couche de XH.h, X.h devient « la suivante ».
// Si X.h sert ailleurs que dans la couche de XH.h, on ne convertit pas XH.h.
for (const [file, src] of texts) {
  for (const cm of src.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*\.\.\.XH\s*\}\s*;/g)) {
    const copy = cm[1];
    for (const um of src.matchAll(new RegExp(`(?<![\\w$.])${esc(copy)}\\.([A-Za-z_$][\\w$]*)`, "g"))) {
      const hook = "XH." + um[1]; const pos = um.index;
      const own = (layersByName.get(hook) || []).find(L => L.file === file && pos > L.eq && pos < L.end && !L.cap);
      if (own) { own.copyRef = { copy, prop: um[1] }; continue; }
      flag(hook, `${file} : ${copy}.${um[1]} utilisé hors de la couche de ${hook}`);
    }
  }
}
// Sécurité : une couche sans capture reconnue qui utilise une variable affectée depuis la fonction elle-même
// (forme non prévue) recevrait le répartiteur et s'appellerait en boucle : on ne convertit pas ce nom.
for (const [n, layers] of layersByName) {
  for (const L of layers) {
    if (L.cap || L.copyRef) continue;
    const src = texts.get(L.file);
    for (const vm of src.matchAll(new RegExp(`([A-Za-z_$][\\w$]*)\\s*=\\s*${esc(n)}\\s*[;,)|&?]`, "g"))) {
      if (vm[1] === n) continue;
      // 1re couche de ce nom et copie faite plus haut dans le même fichier : la copie vaut la fonction de base,
      // exactement ce que la couche recevrait comme « suivante » (position la plus basse) : équivalent.
      if (L === layers[0] && vm.index < L.at) continue;
      if (new RegExp(`(?<![\\w$.])${esc(vm[1])}(?![\\w$])`).test(L.expr)) { flag(n, `${L.file} : ${vm[1]} (copie de ${n}) utilisée dans une couche sans capture reconnue`); break; }
    }
  }
}
// Variable locale homonyme (let/const/var ou paramètre) dans le même fichier : on ne prend pas de risque
for (const [n, layers] of layersByName) {
  if (n.startsWith("XH.")) continue;
  for (const file of new Set(layers.map(l => l.file))) {
    const src = texts.get(file);
    const local = new RegExp(`(?:^[ \\t]+|[;{(,][ \\t]*)(?:const|let|var)\\s+(?:[A-Za-z_$][\\w$]*\\s*=[^;\\n]*?,\\s*)?${esc(n)}\\b|\\(([^()]*,)?\\s*${esc(n)}\\s*(,[^()]*)?\\)\\s*(?:=>|\\{)|(?:^|[^\\w$.])${esc(n)}\\s*=>`, "m");
    if (local.test(src)) flag(n, `${file} : variable locale ou paramètre homonyme`);
  }
}
// window.NAME = / Object.assign(window...) : hors registre
for (const [file, src] of texts) for (const n of layersByName.keys()) if (!n.startsWith("XH.") && new RegExp(`window\\.${esc(n)}\\s*=(?!=)`).test(src)) flag(n, `${file} : window.${n}=`);

const convertible = [...layersByName].filter(([n]) => !unsafe.has(n));
console.log(`${layersByName.size} points repérés ; ${convertible.length} convertibles (${convertible.reduce((a, [, l]) => a + l.length, 0)} couches) ; ${unsafe.size} laissés tels quels :`);
for (const [n, why] of unsafe) console.log(`  - ${n} : ${why}`);
if (DRY) process.exit(0);

// --- réécriture (de la fin vers le début de chaque fichier) ---
const edits = new Map(); const addEdit = (f, start, end, text) => (edits.get(f) || edits.set(f, []).get(f)).push({ start, end, text });
const slug = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const report = [];
for (const [name, layers] of convertible) {
  layers.forEach((L, idx) => {
    const order = (idx + 1) * 10;
    const id = `${path.basename(L.file, ".js")}:${L.lineNo}`;
    const opts = `{id:${JSON.stringify(id)},order:${order},file:${JSON.stringify(L.file)},note:${JSON.stringify(L.comment)}}`;
    let factory;
    const expr = L.expr.trim();
    const wrapM = !L.cap && expr.match(new RegExp(`^([A-Za-z_$][\\w$]*)\\(${esc(name)}\\)$`));
    if (L.cap) factory = `${L.cap.v}=>${expr}`;
    else if (L.copyRef) {
      const ref = new RegExp(`(?<![\\w$.])${esc(L.copyRef.copy)}\\.${esc(L.copyRef.prop)}(?![\\w$])`, "g");
      factory = `__suivante=>${expr.replace(ref, "__suivante")}`;
    } else if (wrapM) factory = `__suivante=>${wrapM[1]}(__suivante)`;
    else factory = `()=>${expr}`;
    const stmtEnd = L.semi ? L.end + 1 : L.end;
    addEdit(L.file, L.at, stmtEnd, `VIEW.layer(${JSON.stringify(name)},${opts},${factory})${L.semi ? ";" : ""}`);
    if (L.cap) addEdit(L.file, L.cap.start, L.cap.end, "");
    report.push(`${name.padEnd(20)} ${String(order).padStart(4)}  ${id}`);
  });
}
for (const [file, list] of edits) {
  list.sort((a, b) => b.start - a.start);
  for (let i = 1; i < list.length; i++) if (list[i].end > list[i - 1].start && list[i].start !== list[i - 1].start) throw new Error(`chevauchement dans ${file}`);
  let t = texts.get(file); for (const e of list) t = t.slice(0, e.start) + e.text + t.slice(e.end);
  fs.writeFileSync(path.join(ROOT, "src", file), t);
}
fs.writeFileSync(path.join(ROOT, "tools/migrations/phase4b-view.report.txt"), report.join("\n") + "\n");
console.log(`${report.length} couches converties dans ${edits.size} fichiers (détail : tools/migrations/phase4b-view.report.txt)`);
