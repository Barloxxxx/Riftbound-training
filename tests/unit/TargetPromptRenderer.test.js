"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/TargetPromptRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "TargetPromptRenderer.js" });
const factory = sandbox.window.RiftboundTargetPromptRenderer;

function setup() {
  const calls = [];
  const bar = { classList: { values: [], toggle(name, value) { this.values.push([name, value]); } } };
  const prompt = { textContent: "initial" };
  const cancel = { style: { display: "initial" } };
  const elements = { tgtbar: bar, tgttext: prompt, tgtcancel: cancel };
  const renderer = factory.create({ getElement(id) { calls.push(id); return elements[id]; } });
  return { renderer, calls, bar, prompt, cancel, elements };
}

test("publie une factory et une vue protégées", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide la dépendance DOM requise", () => {
  assert.throws(() => factory.create({}), /getElement/);
});

test("ne consulte aucun élément sans état de partie", () => {
  const { renderer, calls, bar, prompt, cancel } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
  assert.deepEqual(bar.classList.values, []);
  assert.equal(prompt.textContent, "initial");
  assert.equal(cancel.style.display, "initial");
});

test("masque la barre en l'absence de sélection en cours", () => {
  const { renderer, calls, bar, prompt, cancel } = setup();
  renderer.render({ choose: null });
  assert.deepEqual(bar.classList.values, [["show", false]]);
  assert.deepEqual(calls, ["tgtbar"]);
  assert.equal(prompt.textContent, "initial");
  assert.equal(cancel.style.display, "initial");
});

test("affiche le message et le bouton pour une sélection facultative", () => {
  const { renderer, calls, bar, prompt, cancel } = setup();
  renderer.render({ choose: { prompt: "Choisis une unité", optional: true } });
  assert.deepEqual(bar.classList.values, [["show", true]]);
  assert.equal(prompt.textContent, "Choisis une unité");
  assert.equal(cancel.style.display, "");
  assert.deepEqual(calls, ["tgtbar", "tgttext", "tgtcancel"]);
});

test("masque l'annulation quand la sélection est obligatoire", () => {
  const { renderer, prompt, cancel } = setup();
  renderer.render({ choose: { prompt: "Choisis une cible", optional: false } });
  assert.equal(prompt.textContent, "Choisis une cible");
  assert.equal(cancel.style.display, "none");
});

test("traite une sélection obligatoire sans propriété optional comme non facultative", () => {
  const { renderer, cancel } = setup();
  renderer.render({ choose: { prompt: "Choisis une carte" } });
  assert.equal(cancel.style.display, "none");
});

test("conserve le texte reçu sans le convertir ou le réécrire", () => {
  const { renderer, prompt } = setup();
  const message = "Choisis une carte <b>valide</b>";
  renderer.render({ choose: { prompt: message, optional: true } });
  assert.equal(prompt.textContent, message);
});

test("actualise la consigne lors d'un choix successif", () => {
  const { renderer, prompt, cancel, bar } = setup();
  renderer.render({ choose: { prompt: "Première cible", optional: true } });
  renderer.render({ choose: { prompt: "Deuxième cible", optional: false } });
  assert.equal(prompt.textContent, "Deuxième cible");
  assert.equal(cancel.style.display, "none");
  assert.deepEqual(bar.classList.values, [["show", true], ["show", true]]);
});

test("réaffiche le contrôle facultatif après une étape obligatoire", () => {
  const { renderer, cancel } = setup();
  renderer.render({ choose: { prompt: "A", optional: false } });
  renderer.render({ choose: { prompt: "B", optional: true } });
  assert.equal(cancel.style.display, "");
});

test("affiche une consigne vide sans fabriquer de texte", () => {
  const { renderer, prompt, bar } = setup();
  renderer.render({ choose: { prompt: "", optional: true } });
  assert.equal(prompt.textContent, "");
  assert.deepEqual(bar.classList.values, [["show", true]]);
});

test("utilise la vérité de optional pour le contrôle d'annulation", () => {
  const { renderer, cancel } = setup();
  renderer.render({ choose: { prompt: "Choisis", optional: 1 } });
  assert.equal(cancel.style.display, "");
  renderer.render({ choose: { prompt: "Choisis", optional: 0 } });
  assert.equal(cancel.style.display, "none");
});

test("conserve le prompt brut lors d'un changement obligatoire", () => {
  const { renderer, prompt, cancel } = setup();
  renderer.render({ choose: { prompt: "Unité A", optional: true } });
  renderer.render({ choose: { prompt: "Unité B", optional: false } });
  assert.equal(prompt.textContent, "Unité B");
  assert.equal(cancel.style.display, "none");
});

test("ne modifie pas l'objet de choix transmis", () => {
  const { renderer } = setup();
  const choose = { prompt: "Sélectionne", optional: true, marker: 7 };
  const before = JSON.stringify(choose);
  renderer.render({ choose });
  assert.equal(JSON.stringify(choose), before);
});

test("masque une sélection terminée au rendu suivant", () => {
  const { renderer, bar, prompt } = setup();
  renderer.render({ choose: { prompt: "Choisir", optional: true } });
  renderer.render({ choose: null });
  assert.deepEqual(bar.classList.values, [["show", true], ["show", false]]);
  // Le texte reste masqué avec la barre, conformément au comportement historique.
  assert.equal(prompt.textContent, "Choisir");
});

test("les deux pages délèguent au module et le worker le met en cache", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundTargetPromptRenderer\.create\(/);
  assert.match(main, /targetPrompt:APP_RUNTIME\.ui\.targetPrompt/);
  assert.doesNotMatch(main, /\$\("tgtbar"\)\.classList\.toggle/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/TargetPromptRenderer.js"'));
});
