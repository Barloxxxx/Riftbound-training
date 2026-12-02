"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/ActivityFeedRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "ActivityFeedRenderer.js" });
const factory = sandbox.window.RiftboundActivityFeedRenderer;

function setup(options = {}) {
  const calls = [];
  const elements = new Map();
  const hints = options.hints || (() => ["Joue une carte", "Déplace une unité"]);
  const renderer = factory.create({
    getElement(id) {
      calls.push(id);
      if (!elements.has(id)) elements.set(id, { innerHTML: "" });
      return elements.get(id);
    },
    hints
  });
  return { renderer, elements, calls, hints };
}

function game(log = []) {
  return { log };
}

test("publie une factory et un renderer immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide les deux dépendances du flux", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /hints/);
});

test("ne modifie pas les zones sans état de partie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
});

test("affiche chaque conseil dans son paragraphe", () => {
  const { renderer, elements } = setup();
  renderer.render(game());
  assert.equal(elements.get("hints").innerHTML, "<p>Joue une carte</p><p>Déplace une unité</p>");
});

test("garde le format HTML historique des conseils", () => {
  const { renderer, elements } = setup({ hints: () => ["<b>Action</b>", "<i>Réaction</i>"] });
  renderer.render(game());
  assert.equal(elements.get("hints").innerHTML, "<p><b>Action</b></p><p><i>Réaction</i></p>");
});

test("vide la zone des conseils quand il n'y en a aucun", () => {
  const { renderer, elements } = setup({ hints: () => [] });
  renderer.render(game());
  assert.equal(elements.get("hints").innerHTML, "");
});

test("rend les entrées du journal dans l'ordre fourni", () => {
  const { renderer, elements } = setup();
  renderer.render(game([{ who: "P", t: "Action du joueur" }, { who: "O", t: "Action du bot" }]));
  assert.equal(elements.get("log").innerHTML,
    '<div class="P">Action du joueur</div><div class="O">Action du bot</div>');
});

test("préserve les classes des différents auteurs du journal", () => {
  const { renderer, elements } = setup();
  renderer.render(game([{ who: "P", t: "joueur" }, { who: "O", t: "adversaire" }, { who: "S", t: "système" }]));
  const html = elements.get("log").innerHTML;
  assert.match(html, /class="P"/);
  assert.match(html, /class="O"/);
  assert.match(html, /class="S"/);
});

test("limite le journal aux 160 entrées les plus récentes", () => {
  const { renderer, elements } = setup();
  const entries = Array.from({ length: 165 }, (_, index) => ({ who: "S", t: `entrée ${index}` }));
  renderer.render(game(entries));
  const html = elements.get("log").innerHTML;
  assert.equal((html.match(/<div /g) || []).length, 160);
  assert.match(html, /entrée 0/);
  assert.match(html, /entrée 159/);
  assert.doesNotMatch(html, /entrée 160/);
});

test("vide le journal à partir d'une liste vide", () => {
  const { renderer, elements } = setup();
  renderer.render(game([{ who: "S", t: "ancien" }]));
  renderer.render(game());
  assert.equal(elements.get("log").innerHTML, "");
});

test("actualise les deux zones sans conserver l'ancien rendu", () => {
  const { renderer, elements } = setup();
  renderer.render(game([{ who: "P", t: "ancien" }]));
  renderer.render(game([{ who: "O", t: "nouveau" }]));
  assert.equal(elements.get("log").innerHTML, '<div class="O">nouveau</div>');
  assert.doesNotMatch(elements.get("log").innerHTML, /ancien/);
  assert.equal(elements.get("hints").innerHTML, "<p>Joue une carte</p><p>Déplace une unité</p>");
});

test("ne modifie pas les conseils ni le journal source", () => {
  const { renderer } = setup();
  const state = game([{ who: "S", t: "entrée" }]);
  const before = JSON.stringify(state);
  renderer.render(state);
  assert.equal(JSON.stringify(state), before);
});

test("rend d'abord les conseils puis le journal", () => {
  const { renderer, calls } = setup();
  renderer.render(game());
  assert.deepEqual(calls, ["hints", "log"]);
});

test("recalcule les conseils à chaque rendu", () => {
  let current = ["Premier état"];
  const { renderer, elements, calls } = setup({ hints: () => current });
  renderer.render(game());
  current = ["État mis à jour", "Deuxième consigne"];
  renderer.render(game());
  assert.equal(elements.get("hints").innerHTML, "<p>État mis à jour</p><p>Deuxième consigne</p>");
  assert.deepEqual(calls, ["hints", "log", "hints", "log"]);
});

test("les conseils restent visibles lorsque le journal est vide", () => {
  const { renderer, elements } = setup();
  renderer.render(game([]));
  assert.match(elements.get("hints").innerHTML, /Joue une carte/);
  assert.equal(elements.get("log").innerHTML, "");
});

test("un flux de conseils vide ne masque pas le journal", () => {
  const { renderer, elements } = setup({ hints: () => [] });
  renderer.render(game([{ who: "S", t: "Début de partie" }]));
  assert.equal(elements.get("hints").innerHTML, "");
  assert.equal(elements.get("log").innerHTML, '<div class="S">Début de partie</div>');
});

test("les pages utilisent le module et le worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundActivityFeedRenderer\.create\(/);
  assert.match(main, /activityFeed:APP_RUNTIME\.ui\.activityFeed/);
  assert.doesNotMatch(main, /\$\("hints"\)\.innerHTML=hints\(\)/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/ActivityFeedRenderer.js"'));
});
