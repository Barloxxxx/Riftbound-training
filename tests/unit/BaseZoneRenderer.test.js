"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/BaseZoneRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "BaseZoneRenderer.js" });
const factory = sandbox.window.RiftboundBaseZoneRenderer;

function setup(options = {}) {
  const elements = new Map();
  const calls = [];
  const rendered = [];
  const renderer = factory.create({
    getElement(id) {
      calls.push(id);
      if (options.missing === id) return null;
      if (!elements.has(id)) elements.set(id, { innerHTML: "" });
      return elements.get(id);
    },
    unitHTML(unit, index) {
      rendered.push([unit.id, index]);
      return `<article data-unit="${unit.id}">${unit.name}</article>`;
    }
  });
  return { renderer, elements, calls, rendered };
}

function game() {
  return {
    O: { base: [{ id: 1, name: "Sentinelle" }, { id: 2, name: "Éclaireur" }] },
    P: { base: [{ id: 3, name: "Gardien" }] }
  };
}

test("publie une factory globale non modifiable", () => {
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.getOwnPropertyDescriptor(sandbox.window, "RiftboundBaseZoneRenderer").writable, false);
});

test("retourne un renderer immuable", () => {
  const { renderer } = setup();
  assert.equal(Object.isFrozen(renderer), true);
  assert.equal(typeof renderer.render, "function");
});

test("valide les dépendances avant la création", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /unitHTML/);
});

test("ne consulte pas le DOM sans état de partie", () => {
  const { renderer, calls, rendered } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
  assert.deepEqual(rendered, []);
});

test("rend les unités de la base adverse puis la base du joueur", () => {
  const { renderer, elements, calls } = setup();
  renderer.render(game());
  assert.deepEqual(calls, ["obase", "pbase"]);
  assert.match(elements.get("obase").innerHTML, /Sentinelle/);
  assert.match(elements.get("obase").innerHTML, /Éclaireur/);
  assert.match(elements.get("pbase").innerHTML, /Gardien/);
});

test("conserve l'ordre et le rendu fourni pour chaque unité", () => {
  const { renderer, elements, rendered } = setup();
  renderer.render(game());
  assert.equal(elements.get("obase").innerHTML,
    '<article data-unit="1">Sentinelle</article><article data-unit="2">Éclaireur</article>');
  assert.deepEqual(rendered, [[1, 0], [2, 1], [3, 0]]);
});

test("affiche le libellé historique lorsque les deux bases sont vides", () => {
  const { renderer, elements } = setup();
  renderer.render({ O: { base: [] }, P: { base: [] } });
  assert.equal(elements.get("obase").innerHTML, '<span class="sum">Vide</span>');
  assert.equal(elements.get("pbase").innerHTML, '<span class="sum">Vide</span>');
});

test("gère une base adverse vide avec une base joueur remplie", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.O.base = [];
  renderer.render(state);
  assert.equal(elements.get("obase").innerHTML, '<span class="sum">Vide</span>');
  assert.match(elements.get("pbase").innerHTML, /Gardien/);
});

test("gère une base joueur vide avec une base adverse remplie", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.base = [];
  renderer.render(state);
  assert.match(elements.get("obase").innerHTML, /Sentinelle/);
  assert.equal(elements.get("pbase").innerHTML, '<span class="sum">Vide</span>');
});

test("remplace le contenu précédent à chaque nouveau rendu", () => {
  const { renderer, elements } = setup();
  renderer.render(game());
  const next = game();
  next.O.base = [{ id: 8, name: "Renfort" }];
  next.P.base = [];
  renderer.render(next);
  assert.equal(elements.get("obase").innerHTML, '<article data-unit="8">Renfort</article>');
  assert.doesNotMatch(elements.get("obase").innerHTML, /Sentinelle/);
  assert.equal(elements.get("pbase").innerHTML, '<span class="sum">Vide</span>');
});

test("transmet chaque unité sans la modifier", () => {
  const { renderer, rendered } = setup();
  const state = game();
  const before = JSON.stringify(state);
  renderer.render(state);
  assert.deepEqual(rendered.map(([id]) => id), [1, 2, 3]);
  assert.equal(JSON.stringify(state), before);
});

test("ne demande aucun HTML à unitHTML pour des bases vides", () => {
  const { renderer, rendered } = setup();
  renderer.render({ O: { base: [] }, P: { base: [] } });
  assert.deepEqual(rendered, []);
});

test("formate exactement une fois chaque unité visible", () => {
  const { renderer, rendered } = setup();
  renderer.render(game());
  assert.equal(rendered.length, 3);
  assert.equal(rendered.filter(([id]) => id === 1).length, 1);
  assert.equal(rendered.filter(([id]) => id === 2).length, 1);
  assert.equal(rendered.filter(([id]) => id === 3).length, 1);
});

test("les deux pages utilisent la vue et le worker la met en cache", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundBaseZoneRenderer\.create\(/);
  assert.match(main, /baseZones:APP_RUNTIME\.ui\.baseZones/);
  assert.doesNotMatch(main, /\$\("obase"\)\.innerHTML=O\.base\.map/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/BaseZoneRenderer.js"'));
});
