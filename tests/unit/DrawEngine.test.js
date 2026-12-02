"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/DrawEngine.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "DrawEngine.js" });
const factory = sandbox.window.RiftboundDrawEngine;

function player(deck = [], trash = []) {
  return { deck, trash, hand: [], score: 0, champ: "champion" };
}

function setup(options = {}) {
  const state = {
    phase: options.phase || "action", over: false,
    P: player(options.deck || [], options.trash || []), O: player(),
    bfs: [{ hidden: "cleave" }], st: { burn: 0, oBurn: 0 }
  };
  const logs = [];
  const calls = { shuffled: 0, checkWin: 0, undo: 0 };
  const engine = factory.create({
    getState: () => state,
    cards: { cleave: { name: "Cleave" }, sprite: { name: "Sprite", token: true }, star: { name: "Falling Star" } },
    shuffle: cards => { calls.shuffled++; return cards; },
    enemy: side => side === "P" ? "O" : "P",
    stats: () => state.st,
    checkWin: () => { calls.checkWin++; },
    log: (...args) => logs.push(args),
    cardName: key => ({ cleave: "Cleave", star: "Falling Star" })[key],
    undoClear: reason => { calls.undo++; calls.undoReason = reason; }
  });
  return { engine, state, logs, calls };
}

test("publie une factory et un moteur immuables", () => {
  const { engine } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(engine), true);
});

test("demande les dépendances du moteur", () => {
  assert.throws(() => factory.create({}), /getState/);
});

test("pioche une carte sans journal supplémentaire en mode silencieux", () => {
  const { engine, state, logs } = setup({ deck: ["cleave"] });
  engine.draw("P", true);
  assert.deepEqual(state.P.hand, ["cleave"]);
  assert.equal(state.P.deck.length, 0);
  assert.equal(logs.length, 0);
});

test("journalise le nom de carte pour le joueur et masque la carte adverse", () => {
  const own = setup({ deck: ["cleave"] });
  own.engine.draw("P", false);
  assert.match(own.logs[0][0], /Cleave/);
  assert.equal(own.logs[0][1], "P");

  const opponent = setup();
  opponent.state.O.deck = ["star"] ;
  opponent.engine.draw("O", false);
  assert.equal(opponent.logs[0][0], "L'adversaire pioche 1 carte.");
  assert.equal(opponent.logs[0][2], "Tu pioches Falling Star.");
});

test("ne modifie pas la partie quand le deck et la défausse sont vides", () => {
  const { engine, state, calls, logs } = setup();
  engine.draw("P", false);
  assert.equal(state.P.hand.length, 0);
  assert.equal(state.P.score, 0);
  assert.equal(calls.checkWin, 0);
  assert.equal(logs.length, 0);
});

test("remélange la défausse sans reprendre les jetons et applique la fatigue", () => {
  const { engine, state, calls, logs } = setup({ trash: ["cleave", "sprite"] });
  engine.draw("P", true);
  assert.equal(calls.shuffled, 1);
  assert.deepEqual(state.P.deck, []);
  assert.deepEqual(state.P.hand, ["cleave"]);
  assert.equal(state.P.score, 0);
  assert.equal(state.O.score, 1);
  assert.equal(state.st.burn, 1);
  assert.equal(calls.checkWin, 2);
  assert.match(logs[0][0], /burn out/);
});

test("met à jour la statistique de fatigue du camp adverse", () => {
  const { engine, state, logs } = setup();
  state.O.trash = ["star"] ;
  engine.draw("O", true);
  assert.equal(state.P.score, 1);
  assert.equal(state.st.oBurn, 1);
  assert.equal(state.st.burn, 0);
  assert.equal(logs[0][1], "S");
});

test("vide la défausse mais n'applique pas de fatigue après la fin de partie", () => {
  const { engine, state, calls, logs } = setup({ trash: ["cleave"] });
  state.over = true;
  engine.draw("P", false);
  assert.equal(state.P.trash.length, 0);
  assert.equal(state.P.deck.length, 1);
  assert.equal(state.P.score, 0);
  assert.equal(calls.checkWin, 0);
  assert.equal(logs.length, 0);
});

test("annule le rejeu quand le joueur pioche pendant son tour d'action", () => {
  const { engine, calls } = setup({ deck: ["cleave"] });
  engine.draw("P", true);
  assert.equal(calls.undo, 1);
  assert.equal(calls.undoReason, "tu as pioché une carte");
  engine.draw("O", true);
  assert.equal(calls.undo, 1);
});

test("retire la carte cachée ou le champion sans toucher à la main", () => {
  const { engine, state } = setup();
  engine.takeCard("P", "cleave", { from: "hidden", bf: 0 });
  assert.equal(state.bfs[0].hidden, null);
  engine.takeCard("P", "champion", { from: "champ" });
  assert.equal(state.P.champ, null);
  assert.equal(state.P.hand.length, 0);
});

test("retire l'index demandé s'il correspond, sinon la première copie", () => {
  const { engine, state } = setup();
  state.P.hand = ["cleave", "star", "cleave"];
  engine.takeCard("P", "cleave", { idx: 2 });
  assert.deepEqual(state.P.hand, ["cleave", "star"]);
  engine.takeCard("P", "cleave", { idx: 0 });
  assert.deepEqual(state.P.hand, ["star"]);
});

test("les deux pages raccordent DrawEngine et le service worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundDrawEngine\.create\(/);
  assert.match(main, /APP_RUNTIME\.draw\.draw\(s,silent\)/);
  assert.match(main, /APP_RUNTIME\.draw\.takeCard\(s,k,o\)/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/engine/DrawEngine.js"'));
});
