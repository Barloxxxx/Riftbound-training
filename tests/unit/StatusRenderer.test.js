"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { readPage, readWorker } = require("./_page");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/StatusRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "StatusRenderer.js" });
const factory = sandbox.window.RiftboundStatusRenderer;

function setup(options = {}) {
  const elements = new Map();
  const calls = [];
  const getElement = id => {
    calls.push(id);
    if (options.missing?.includes(id)) return null;
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
  };
  const renderer = factory.create({
    getElement,
    decks: { player: { title: "Deck joueur" }, opponent: { title: "Deck adverse" } },
    cardName: key => ({ relic: "Relique", spell: "Sort" }[key] || key)
  });
  return { renderer, elements, calls };
}

function game() {
  return {
    P: {
      score: 3, deckKey: "player", hand: ["spell"], deck: ["unit"],
      trash: ["relic"], runeDeck: ["F", "M"], gearFree: []
    },
    O: {
      score: 1, deckKey: "opponent", hand: [], deck: ["unit", "spell"],
      trash: [], runeDeck: [], gearFree: ["relic"]
    },
    bfs: [{ name: "Nord" }], combat: null, over: false,
    active: "P", phase: "action", turnNo: 4
  };
}

test("publie une factory et une instance de rendu immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide les dépendances injectées", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /decks/);
  assert.throws(() => factory.create({ getElement() {}, decks: {} }), /cardName/);
});

test("ne touche pas au DOM lorsqu'aucune partie n'est fournie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
});

test("met à jour scores, pips, tour, decks et compteurs des deux camps", () => {
  const { renderer, elements } = setup();
  renderer.render(game());
  assert.equal(elements.get("sP").textContent, 3);
  assert.equal(elements.get("sO").textContent, 1);
  assert.equal((elements.get("pipsP").innerHTML.match(/class="on"/g) || []).length, 3);
  assert.equal((elements.get("pipsO").innerHTML.match(/class="on"/g) || []).length, 1);
  assert.equal(elements.get("turninfo").textContent, "Tour 2 · à toi");
  assert.equal(elements.get("optitle").textContent, "Adversaire · Deck adverse");
  assert.equal(elements.get("mytitle").textContent, "Ton camp · Deck joueur");
  assert.match(elements.get("opmeta").innerHTML, /Main : 0.*Deck : 2.*Défausse : 0.*Relique/);
  assert.match(elements.get("mymeta").innerHTML, /Deck : 1.*Relique.*Runes en réserve : 2/);
});

test("affiche l'état du mulligan, du tour du bot et de la fin de partie", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.phase = "mulligan";
  renderer.render(state);
  assert.equal(elements.get("turninfo").textContent, "Mulligan");
  state.phase = "action";
  state.active = "O";
  renderer.render(state);
  assert.equal(elements.get("phasebar").innerHTML, '<span class="ph on">Le bot joue son tour</span>');
  state.over = true;
  renderer.render(state);
  assert.equal(elements.get("phasebar").innerHTML, '<span class="ph on">Partie terminée</span>');
});

test("différencie un combat d'un showdown et préserve le nom du champ", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.combat = { b: 0, sd: false };
  renderer.render(state);
  assert.equal(elements.get("phasebar").innerHTML, '<span class="ph on">Combat · Nord : réagis ou résous</span>');
  state.combat.sd = true;
  renderer.render(state);
  assert.equal(elements.get("phasebar").innerHTML, '<span class="ph on">Showdown · Nord : réagis ou passe</span>');
});

test("garde le rendu du combat si son champ n'est plus disponible", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.combat = { b: 9, sd: false };
  renderer.render(state);
  assert.equal(elements.get("phasebar").innerHTML, '<span class="ph on">Combat ·  : réagis ou résous</span>');
});

test("ignore les indicateurs de score optionnels absents", () => {
  const { renderer, elements, calls } = setup({ missing: ["pipsP", "pipsO"] });
  assert.doesNotThrow(() => renderer.render(game()));
  assert.equal(elements.get("sP").textContent, 3);
  assert.equal(elements.has("pipsP"), false);
  assert.equal(calls.includes("phasebar"), true);
});

test("les deux pages délèguent la région de statut et le worker la précharge", () => {
  const main = readPage("index.html");
  const training = readPage("riftbound-entrainement.html");
  assert.equal(training, main);
  assert.match(main, /RiftboundStatusRenderer\.create\(/);
  assert.match(main, /views:\{status:APP_RUNTIME\.ui\.status/);
  assert.doesNotMatch(main, /\$\("sP"\)\.textContent/);
  const worker = readWorker();
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/StatusRenderer.js"'));
});

test("tour adverse : le bot contre le bot, « l'adversaire » en ligne", () => {
  for (const [online, attendu] of [[undefined, "Le bot joue son tour"], [() => false, "Le bot joue son tour"], [() => true, "L'adversaire joue son tour"]]) {
    const els = {};
    const vue = factory.create({ getElement: id => (els[id] ||= {}), decks: { player: { title: "a" }, opponent: { title: "b" } }, cardName: k => k, online });
    vue.render({ ...game(), active: "O" });
    assert.ok(els.phasebar.innerHTML.includes(attendu));
  }
});
