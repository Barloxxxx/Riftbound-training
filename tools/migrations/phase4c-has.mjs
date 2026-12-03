// Phase 4c (03/12/2026) — migration ponctuelle : remplace les :has() coûteux par des classes / identifiants
// de même spécificité. Chaque remplacement doit trouver son texte, sinon rien n'est écrit.
import fs from "node:fs";
import path from "node:path";
const S = path.resolve(import.meta.dirname, "../../src");
const files = new Map();
const get = f => { if (!files.has(f)) files.set(f, fs.readFileSync(path.join(S, f), "utf8")); return files.get(f); };
function rep(f, a, b, n) {
  const t = get(f); const c = t.split(a).length - 1;
  if (n != null ? c !== n : c < 1) throw new Error(`${f} : « ${a} » trouvé ${c} fois`);
  files.set(f, t.split(a).join(b));
}
// Panneaux fixes : un identifiant sur le panneau (spécificité de :has(#id) = celle d'un id)
rep("index.template.html", '<div class="panel"><h3>Conseils du coach</h3><div class="hint" id="hints"></div></div>', '<div class="panel" id="rb-panel-hints"><h3>Conseils du coach</h3><div class="hint" id="hints"></div></div>', 1);
rep("index.template.html", '<div class="panel"><h3>Journal</h3><div class="log" id="log"></div></div>', '<div class="panel" id="rb-panel-log"><h3>Journal</h3><div class="log" id="log"></div></div>', 1);
rep("index.template.html", ".panel:has(#hints)", ".panel#rb-panel-hints", 2);
rep("legacy/quitguard.js", ".app>aside .panel:has(#hints)", ".app>aside .panel#rb-panel-hints", 1);
rep("legacy/quitguard.js", ".panel.mfold:has(#hints)", ".panel.mfold#rb-panel-hints", 1);
rep("legacy/quitguard.js", ".panel.mfold:has(#log)", ".panel.mfold#rb-panel-log", 1);
// <body> : classes tenues à jour par legacy/css-states.js
//   body:has(#modal.show)  (1,1,1)  ->  body.rb-modal-open:not(#rb-none)  (1,1,1)
//   body.arena:has(.tgtbar.show)  (0,3,1)  ->  body.arena.rb-tgt-open:not(.rb-none)  (0,3,1)
rep("legacy/deck_tuto.js", "body:has(#modal.show)", "body.rb-modal-open:not(#rb-none)", 2);
rep("legacy/tutorial.js", "body:has(#modal.show)", "body.rb-modal-open:not(#rb-none)", 1);
rep("legacy/arena.js", "body.arena:has(.tgtbar.show)", "body.arena.rb-tgt-open:not(.rb-none)", 1);
for (const [f, t] of files) fs.writeFileSync(path.join(S, f), t);
console.log("modifiés :", [...files.keys()].join(", "));
