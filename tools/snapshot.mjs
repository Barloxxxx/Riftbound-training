// Empreinte du jeu chargé : code final de chaque carte (C, FX), des hooks XH, des Légendes, des champs
// de bataille et des fonctions globales. Sert à vérifier qu'un déplacement de code (phase 3) ne change
// rien : deux empreintes identiques = mêmes cartes, mêmes effets, mêmes règles.
//   node tools/snapshot.mjs save avant.json        (après node tools/build.mjs)
//   node tools/snapshot.mjs compare avant.json     (compare la version actuelle de dist/ à l'empreinte)
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const [cmd, file] = process.argv.slice(2);
if (!["save", "compare"].includes(cmd) || !file) { console.log("usage : node tools/snapshot.mjs save|compare fichier.json"); process.exit(2); }

async function take() {
  const server = await startStaticServer({ root: path.join(ROOT, "dist") });
  const b = await launch();
  try {
    // propriétés de window d'une page vide : on ne garde que ce que le jeu ajoute
    await b.page.goto(server.url + "manifest.webmanifest", { settle: 0 });
    const blank = new Set(await b.page.eval("Object.getOwnPropertyNames(window)"));
    await b.page.goto(server.url + "index.html");
    if (b.page.errors.length) throw new Error("erreurs au chargement : " + b.page.errors.join(" | "));
    return await b.page.eval(`(()=>{
      const blank=new Set(${JSON.stringify([...blank])});
      const norm=s=>s.replace(/\\s+/g," ").trim();
      const ser=(v,seen=new WeakSet(),d=0)=>{
        if(typeof v==="function")return "ƒ "+norm(Function.prototype.toString.call(v));
        if(v===undefined)return "∅";if(v===null||typeof v!=="object")return v;
        if(d>6)return "…";if(seen.has(v))return "[cycle]";seen.add(v);
        if(v instanceof Set)return {"[Set]":[...v].map(x=>ser(x,seen,d+1))};
        if(v instanceof Map)return {"[Map]":[...v].map(([k,x])=>[ser(k,seen,d+1),ser(x,seen,d+1)])};
        if(Array.isArray(v))return v.map(x=>ser(x,seen,d+1));
        if(v instanceof Node)return "[DOM]";
        const o={};for(const k of Object.keys(v).sort())o[k]=ser(v[k],seen,d+1);return o;};
      const table=t=>Object.fromEntries(Object.keys(t).sort().map(k=>[k,ser(t[k])]));
      const globals={};
      for(const k of Object.getOwnPropertyNames(window).sort()){if(blank.has(k))continue;let v;try{v=window[k];}catch(e){continue;}
        if(typeof v==="function")globals[k]=ser(v);}
      // fonctions et constantes déclarées au niveau du script (let/const/function) : hors window
      // registre des règles : couches de chaque point (position + code), sans le fichier ni la note
      // (déplacer une couche dans le fichier de sa carte ne doit rien changer d'autre)
      const rules={};for(const [reg,pre] of [[typeof RULES!=="undefined"&&RULES,""],[typeof VIEW!=="undefined"&&VIEW,"VIEW "]])if(reg)
        for(const [n,ls] of Object.entries(reg.describe(true)))rules[pre+n]=ls.map(l=>({id:l.id,order:l.order,source:norm(l.source)}));
      return {C:table(C),FX:table(FX),XH:table(XH),LEGS:table(LEGS),BFS:table(BFS),DECKS:Object.keys(DECKS).sort(),globals,rules};
    })()`, { timeout: 120000 });
  } finally { await b.close(); await server.close(); }
}

const snap = await take();
if (cmd === "save") {
  fs.writeFileSync(file, JSON.stringify(snap));
  console.log(`empreinte enregistrée : ${file} — ${Object.keys(snap.C).length} cartes, ${Object.keys(snap.FX).length} effets, ${Object.keys(snap.XH).length} hooks, ${Object.keys(snap.globals).length} fonctions globales`);
} else {
  const ref = JSON.parse(fs.readFileSync(file, "utf8"));
  const diffs = [];
  for (const part of Object.keys(ref)) {
    const a = ref[part], b = snap[part];
    if (Array.isArray(a)) { if (JSON.stringify(a) !== JSON.stringify(b)) diffs.push(`${part} : liste différente`); continue; }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b || {})])) {
      if (JSON.stringify(a[k]) !== JSON.stringify(b && b[k])) diffs.push(`${part}.${k}` + (!(k in (b || {})) ? " (disparu)" : !(k in a) ? " (nouveau)" : ""));
    }
  }
  if (diffs.length) { console.log(`${diffs.length} différence(s) :`); for (const d of diffs.slice(0, 60)) console.log("  " + d); process.exitCode = 1; }
  else console.log("Identique : cartes, effets, hooks et fonctions globales inchangés.");
}
