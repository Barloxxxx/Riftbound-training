"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/ResourceRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "ResourceRenderer.js" });
const factory = sandbox.window.RiftboundResourceRenderer;

function setup(options = {}) {
  const elements = new Map();
  const calls = [];
  const renderer = factory.create({
    getElement(id) { calls.push(id); if (!elements.has(id)) elements.set(id, {}); return elements.get(id); },
    domains: ["F", "M"], domainLabels: { F: "Furie", M: "Esprit", A: "n'importe quelle couleur" },
    domainColors: { F: "rouge", M: "bleu" },
    decks: { player: { runes: { F: 2, M: 1 } } },
    cards: { relic: { bonus: 2, dom: "F" }, second: { bonus: 2, dom: "F" } },
    cardName: key => ({ relic: "Relique" }[key] || key),
    mainAllowed: options.mainAllowed || (() => true),
    unitsOf: options.unitsOf || (() => [{ uid: 1 }])
  });
  return { renderer, elements, calls };
}

function game() {
  return {
    P: {
      deckKey: "player", runes: [{ dom: "F", ready: true }, { dom: "M", ready: false }],
      pool: { e: 2, F: 1, L: 1 }, gearFree: ["relic"]
    },
    O: { runes: [{ dom: "F", ready: false }] }
  };
}

test("publie une factory et un renderer immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide les dépendances requises", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /domains/);
  assert.throws(() => factory.create({ getElement() {}, domains: [] }), /domainLabels/);
});

test("ne touche pas au DOM sans état de partie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
});

test("rend les runes prêtes et épuisées avec les libellés historiques", () => {
  const { renderer, elements, calls } = setup();
  renderer.render(game());
  assert.deepEqual(calls, ["orunes", "prunes", "pool", "gearfree"]);
  assert.match(elements.get("orunes").innerHTML, /class="rune F ex" title="Rune Furie épuisée"/);
  assert.match(elements.get("prunes").innerHTML, /class="rune F " title="Rune Furie prête"/);
  assert.match(elements.get("prunes").innerHTML, /class="rune M ex" title="Rune Esprit épuisée"/);
});

test("affiche le texte vide distinct pour les réserves de runes", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.runes = [];
  state.O.runes = [];
  renderer.render(state);
  assert.equal(elements.get("orunes").innerHTML, '<span class="sum">Aucune</span>');
  assert.equal(elements.get("prunes").innerHTML, '<span class="sum">Aucune rune</span>');
});

test("rend le pool dans l'ordre énergie, domaines et Légende", () => {
  const { renderer, elements } = setup();
  renderer.render(game());
  const pool = elements.get("pool").innerHTML;
  assert.match(pool, /Furie = rouge · Esprit = bleu/);
  assert.match(pool, /Réserve : 2 énergie · 1 Furie · 1 Puissance Légende/);
  assert.match(pool, /Couchée et grisée = épuisée/);
});

test("n'affiche pas les ressources nulles dans la réserve", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.pool = { e: 0, F: 0, M: 0, L: 0 };
  renderer.render(state);
  assert.doesNotMatch(elements.get("pool").innerHTML, /Réserve :/);
  assert.match(elements.get("pool").innerHTML, /Furie = rouge/);
});

test("garde l'ordre des ressources et des domaines défini par le jeu", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.pool = { e: 1, F: 2, M: 3, L: 4 };
  renderer.render(state);
  const pool = elements.get("pool").innerHTML;
  assert.ok(pool.indexOf("1 énergie") < pool.indexOf("2 Furie"));
  assert.ok(pool.indexOf("2 Furie") < pool.indexOf("3 Esprit"));
  assert.ok(pool.indexOf("3 Esprit") < pool.indexOf("4 Puissance Légende"));
});

test("affiche les bonus et le choix d'équipement avec le bon index", () => {
  const { renderer, elements } = setup();
  renderer.render(game());
  assert.match(elements.get("gearfree").innerHTML, /Tes équipements libres \(dans ta base\)/);
  assert.match(elements.get("gearfree").innerHTML, /Relique \(\+2\)/);
  assert.match(elements.get("gearfree").innerHTML, /data-eq="0"/);
  assert.match(elements.get("gearfree").innerHTML, /Équiper \(1 Furie\)/);
});

test("les équipements libres conservent l'index de chaque entrée", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.gearFree = ["relic", "second"];
  renderer.render(state);
  const html = elements.get("gearfree").innerHTML;
  assert.match(html, /data-eq="0"/);
  assert.match(html, /data-eq="1"/);
  assert.match(html, /second \(\+2\)/);
});

test("masque l'action d'équipement hors de l'action principale", () => {
  const { renderer, elements } = setup({ mainAllowed: () => false });
  renderer.render(game());
  assert.match(elements.get("gearfree").innerHTML, /Relique \(\+2\)/);
  assert.doesNotMatch(elements.get("gearfree").innerHTML, /data-eq=/);
});

test("masque l'action d'équipement si aucune unité n'est présente", () => {
  const { renderer, elements } = setup({ unitsOf: () => [] });
  renderer.render(game());
  assert.doesNotMatch(elements.get("gearfree").innerHTML, /data-eq=/);
});

test("vide le bloc d'équipement lorsque la réserve est vide", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.gearFree = [];
  renderer.render(state);
  assert.equal(elements.get("gearfree").innerHTML, "");
});

test("les deux pages délèguent et le worker précharge ResourceRenderer", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundResourceRenderer\.create\(/);
  assert.match(main, /resources:APP_RUNTIME\.ui\.resources/);
  assert.doesNotMatch(main, /\$\("prunes"\)\.innerHTML=P\.runes\.map/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/ResourceRenderer.js"'));
});
