"use strict";

/* Vérification autonome : node --test src/tests/GameState.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../../src/state/GameState.js"), "utf8");
const constantsSource = fs.readFileSync(path.join(__dirname, "../../src/core/constants.js"), "utf8");
const root = path.resolve(__dirname, "../..");
const sandbox = { window: {}, Set, TypeError };
vm.runInNewContext(constantsSource, sandbox, { filename: "constants.js" });
vm.runInNewContext(source, sandbox, { filename: "GameState.js" });
const GameState = sandbox.window.GameState;

function side() {
  return {
    deck: [], hand: [], trash: [], runeDeck: [], runes: [], base: [],
    gearFree: [], gear: [], pool: {}
  };
}

function state() {
  return {
    first: "P", active: "P", turnNo: 0, phase: "mulligan", over: false,
    P: side(), O: side(), bfs: [], combat: null, choose: null, pay: null,
    sel: new Set(), log: [], busy: false, st: {}
  };
}

test("le module publie une API figée sur window", () => {
  assert.equal(typeof GameState.create, "function");
  assert.equal(Object.isFrozen(GameState), true);
  assert.equal(Object.prototype.propertyIsEnumerable.call(sandbox.window, "GameState"), false);
});

test("create valide et retourne la même référence", () => {
  const initial = state();
  assert.strictEqual(GameState.create(initial), initial);
  assert.equal(GameState.isValid(initial), true);
});

test("les champs nuls du combat et des fenêtres restent admis", () => {
  const initial = state();
  initial.combat = null;
  initial.choose = null;
  initial.pay = null;
  assert.equal(GameState.isValid(initial), true);
});

test("l'état reste mutable après sa validation", () => {
  const initial = GameState.create(state());
  initial.P.hand.push("cleave");
  initial.turnNo += 1;
  assert.deepEqual(initial.P.hand, ["cleave"]);
  assert.equal(initial.turnNo, 1);
});

test("refuse une valeur qui n'est pas un objet", () => {
  for (const invalid of [null, undefined, 1, "state", []]) {
    assert.throws(() => GameState.create(invalid), TypeError);
    assert.equal(GameState.isValid(invalid), false);
  }
});

test("signale le premier champ racine manquant", () => {
  const initial = state();
  delete initial.choose;
  assert.throws(() => GameState.assert(initial), /choose/);
});

test("refuse un camp inconnu ou une phase mal typée", () => {
  const invalidSide = state();
  invalidSide.active = "X";
  assert.throws(() => GameState.create(invalidSide), /P ou O/);

  const invalidPhase = state();
  invalidPhase.phase = null;
  assert.throws(() => GameState.create(invalidPhase), /type invalide/);
});

test("refuse un compteur de tour négatif ou non entier", () => {
  for (const turnNo of [-1, 1.5, "2"]) {
    const invalid = state();
    invalid.turnNo = turnNo;
    assert.throws(() => GameState.create(invalid), /entier positif/);
  }
});

test("vérifie les zones et ressources des deux camps", () => {
  const invalid = state();
  invalid.O.deck = null;
  assert.throws(() => GameState.create(invalid), /camp O.*deck/);

  const missingPool = state();
  delete missingPool.P.pool;
  assert.throws(() => GameState.create(missingPool), /ressources du camp P/);
});

test("exige les tableaux de zones et d'équipements des deux camps", () => {
  const fields = ["deck", "hand", "trash", "runeDeck", "runes", "base", "gearFree", "gear"];
  for (const camp of ["P", "O"]) {
    for (const field of fields) {
      const invalid = state();
      invalid[camp][field] = {};
      assert.throws(() => GameState.create(invalid), new RegExp(`camp ${camp}.*${field}`));
    }
  }
});

test("exige les champs de cycle de vie et statistiques", () => {
  const invalidOver = state();
  invalidOver.over = 0;
  assert.throws(() => GameState.create(invalidOver), /type invalide/);

  const invalidBusy = state();
  invalidBusy.busy = "false";
  assert.throws(() => GameState.create(invalidBusy), /type invalide/);

  const invalidStats = state();
  invalidStats.st = [];
  assert.throws(() => GameState.create(invalidStats), /statistiques/);
});

test("vérifie les collections de partie et la sélection", () => {
  const noBattlefields = state();
  noBattlefields.bfs = {};
  assert.throws(() => GameState.create(noBattlefields), /tableaux/);

  const noSelection = state();
  noSelection.sel = [];
  assert.throws(() => GameState.create(noSelection), /Set/);
});

test("ne complète pas silencieusement un état incomplet", () => {
  const initial = state();
  delete initial.st;
  assert.throws(() => GameState.create(initial), /st/);
  assert.equal(Object.hasOwn(initial, "st"), false);
});

test("les pages publiées restent strictement identiques", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"));
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"));
  assert.deepEqual(training, main);
});

test("le module est chargé avant le moteur historique", () => {
  const html = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const moduleScript = html.indexOf('<script src="./src/state/GameState.js"></script>');
  const gameScript = html.indexOf("<script>", moduleScript);
  assert.notEqual(moduleScript, -1);
  assert.notEqual(gameScript, -1);
  assert.ok(gameScript > moduleScript);
  assert.match(html, /GameState\.create\(\{first,active:first/);
});

test("le service worker précharge le module et utilise un nouveau cache", () => {
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.match(worker, /"\.\/src\/state\/GameState\.js"/);
});
