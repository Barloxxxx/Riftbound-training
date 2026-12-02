"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/PlayerZoneRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "PlayerZoneRenderer.js" });
const factory = sandbox.window.RiftboundPlayerZoneRenderer;

function setup(options = {}) {
  const elements = new Map();
  const calls = [];
  const decks = { P: { title: "Deck joueur", champ: "champ" }, O: { title: "Deck adverse" } };
  const renderer = factory.create({
    getElement(id) { calls.push(["element", id]); if (!elements.has(id)) elements.set(id, {}); return elements.get(id); },
    decks,
    cards: {
      pchamp: { name: "Champion joueur" }, ochamp: { name: "Champion adverse", text: "Texte adverse", e: 4, might: 5 },
      champ: { name: "Champion de réserve" }
    },
    legendCard: side => { calls.push(["legend", side]); return `<aside>${side} légende</aside>`; },
    cardHTML: (key, attrs, cls) => { calls.push(["card", key, attrs, cls]); return `<button ${attrs} class="${cls}">${key}</button>`; },
    playOptions: options.playOptions || ((key, source) => { calls.push(["options", key, source]); return key === "pchamp" || key === "ready" ? [{}] : []; }),
    cardName: key => ({ ochamp: "Champion adverse", champ: "Champion de réserve" }[key] || key)
  });
  return { renderer, elements, calls, decks };
}

function game() {
  return {
    P: { deckKey: "P", champ: "pchamp", hand: ["ready", "locked"] },
    O: { deckKey: "O", champ: "ochamp", hand: [] }
  };
}

test("publie une factory et des méthodes immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
  assert.equal(typeof renderer.renderOpponent, "function");
  assert.equal(typeof renderer.renderPlayer, "function");
});

test("valide les dépendances obligatoires", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /decks/);
  assert.throws(() => factory.create({ getElement() {}, decks: {} }), /cards/);
  assert.throws(() => factory.create({ getElement() {}, decks: {}, cards: {} }), /legendCard/);
});

test("ne touche pas au DOM en l'absence d'une partie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.renderOpponent(null), undefined);
  assert.equal(renderer.renderPlayer(null), undefined);
  assert.deepEqual(calls, []);
});

test("rend la légende et le champion adverses", () => {
  const { renderer, elements, calls } = setup();
  renderer.renderOpponent(game());
  const html = elements.get("oplegend").innerHTML;
  assert.match(html, /O légende/);
  assert.match(html, /Champion : Champion adverse/);
  assert.match(html, /Texte adverse/);
  assert.match(html, /4 énergie · 5 Might/);
  assert.deepEqual(calls.filter(call => call[0] === "legend"), [["legend", "O"]]);
});

test("rend la légende et le champion joueur avec son état jouable", () => {
  const { renderer, elements, calls } = setup();
  renderer.renderPlayer(game());
  assert.match(elements.get("legend").innerHTML, /P légende/);
  assert.match(elements.get("legend").innerHTML, /data-champ="1"/);
  assert.match(elements.get("legend").innerHTML, /class="champ ok"/);
  const call = calls.find(entry => entry[0] === "options");
  assert.equal(call[1], "pchamp");
  assert.equal(call[2].from, "champ");
});

test("marque le champion comme non jouable quand aucune option n'existe", () => {
  const { renderer, elements } = setup({ playOptions: () => [] });
  renderer.renderPlayer(game());
  assert.match(elements.get("legend").innerHTML, /class="champ no"/);
});

test("affiche la zone de champion quand le champion a déjà été joué", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.champ = null;
  renderer.renderPlayer(state);
  assert.match(elements.get("legend").innerHTML, /Zone de champion/);
  assert.match(elements.get("legend").innerHTML, /Champion de réserve a été joué/);
});

test("garde les attributs et l'état jouable de chaque carte en main", () => {
  const { renderer, elements, calls } = setup();
  renderer.renderPlayer(game());
  const html = elements.get("hand").innerHTML;
  assert.match(html, /data-h="0" class="ok"/);
  assert.match(html, /data-h="1" class="no"/);
  const options = calls.filter(call => call[0] === "options").slice(1);
  assert.equal(options[0][1], "ready");
  assert.equal(options[0][2].from, "hand");
  assert.equal(options[0][2].idx, 0);
  assert.equal(options[1][1], "locked");
  assert.equal(options[1][2].idx, 1);
});

test("affiche le message historique lorsque la main est vide", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.P.hand = [];
  renderer.renderPlayer(state);
  assert.equal(elements.get("hand").innerHTML, '<span class="sum">Main vide</span>');
});

test("omet le champion adverse lorsqu'il est absent", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.O.champ = null;
  renderer.renderOpponent(state);
  assert.equal(elements.get("oplegend").innerHTML, '<aside>O légende</aside>');
});

test("n'écrit que la zone adverse pendant son rendu dédié", () => {
  const { renderer, calls } = setup();
  renderer.renderOpponent(game());
  assert.deepEqual(calls.filter(call => call[0] === "element").map(call => call[1]), ["oplegend"]);
});

test("n'écrit que les zones du joueur pendant leur rendu dédié", () => {
  const { renderer, calls } = setup();
  renderer.renderPlayer(game());
  assert.deepEqual(calls.filter(call => call[0] === "element").map(call => call[1]), ["legend", "hand"]);
});

test("omet la zone de champion quand ni le joueur ni son deck n'en ont", () => {
  const { renderer, elements, decks } = setup();
  const state = game();
  state.P.champ = null;
  decks.P.champ = null;
  renderer.renderPlayer(state);
  assert.equal(elements.get("legend").innerHTML, '<aside>P légende</aside>');
});

test("reflète les changements de main à chaque nouvel appel de rendu", () => {
  const { renderer, elements } = setup();
  const state = game();
  renderer.renderPlayer(state);
  state.P.hand = ["locked"];
  renderer.renderPlayer(state);
  assert.match(elements.get("hand").innerHTML, /data-h="0" class="no"/);
  assert.doesNotMatch(elements.get("hand").innerHTML, /data-h="1"/);
});

test("ne modifie pas l'état de jeu pendant les deux rendus", () => {
  const { renderer } = setup();
  const state = game();
  const before = JSON.stringify(state);
  renderer.renderOpponent(state);
  renderer.renderPlayer(state);
  assert.equal(JSON.stringify(state), before);
});

test("les pages délèguent les zones et le worker précharge le module", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundPlayerZoneRenderer\.create\(/);
  assert.match(main, /opponent:\{render:game=>APP_RUNTIME\.ui\.playerZones\.renderOpponent\(game\)\}/);
  assert.match(main, /player:\{render:game=>APP_RUNTIME\.ui\.playerZones\.renderPlayer\(game\)\}/);
  assert.doesNotMatch(main, /\$\("hand"\)\.innerHTML=P\.hand\.map/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/PlayerZoneRenderer.js"'));
});
