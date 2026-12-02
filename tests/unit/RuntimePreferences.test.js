"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/managers/RuntimePreferences.js"), "utf8");
const sandbox = { window: {}, TypeError, RangeError, Object };
vm.runInNewContext(source, sandbox, { filename: "RuntimePreferences.js" });
const factory = sandbox.window.RiftboundRuntimePreferences;

function setup(options = {}) {
  const values = new Map(Object.entries(options.values || {}));
  const writes = [];
  const storage = {
    getItem(key) { if (options.readError) throw new Error("read failed"); return values.get(key) ?? null; },
    setItem(key, value) { if (options.writeError) throw new Error("write failed"); writes.push([key, String(value)]); values.set(key, String(value)); }
  };
  const preferences = factory.create({ storage, defaults: options.defaults });
  return { preferences, values, writes };
}

test("publie une factory et des vitesses de bot immuables", () => {
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(factory.botSpeeds), true);
  assert.deepEqual(Array.from(factory.botSpeeds), [1, 2, 4]);
});

test("requiert un service de stockage", () => {
  assert.throws(() => factory.create({}), /stockage/);
  assert.throws(() => factory.create({ storage: null }), /stockage/);
});

test("initialise les decks et la vitesse avec les valeurs historiques", () => {
  const { preferences } = setup();
  assert.equal(preferences.deck("P"), "kaisa");
  assert.equal(preferences.deck("O"), "vex");
  assert.equal(preferences.botSpeed(), 1);
});

test("accepte les decks par défaut de la version courante", () => {
  const { preferences } = setup({ defaults: { playerDeck: "m_kaisa", opponentDeck: "m_vex" } });
  assert.equal(preferences.deck("P"), "m_kaisa");
  assert.equal(preferences.deck("O"), "m_vex");
});

test("lit les vitesses valides déjà stockées", () => {
  for (const speed of [1, 2, 4]) {
    const { preferences } = setup({ values: { rb_ai_speed: String(speed) } });
    assert.equal(preferences.botSpeed(), speed);
  }
});

test("ignore une vitesse stockée invalide", () => {
  for (const speed of ["0", "3", "-1", "fast", ""]) {
    const { preferences } = setup({ values: { rb_ai_speed: speed } });
    assert.equal(preferences.botSpeed(), 1);
  }
});

test("tolère une erreur de lecture du stockage", () => {
  const { preferences } = setup({ readError: true });
  assert.equal(preferences.botSpeed(), 1);
});

test("met à jour la sélection des deux camps", () => {
  const { preferences } = setup();
  preferences.setDecks("player-custom", "opponent-meta");
  assert.equal(preferences.deck("P"), "player-custom");
  assert.equal(preferences.deck("O"), "opponent-meta");
});

test("met à jour séparément la préférence d'un camp", () => {
  const { preferences } = setup();
  preferences.setDeck("P", "solo");
  assert.equal(preferences.deck("P"), "solo");
  assert.equal(preferences.deck("O"), "vex");
});

test("rejette les codes de camp inconnus", () => {
  const { preferences } = setup();
  assert.throws(() => preferences.deck("X"), /Camp inconnu/);
  assert.throws(() => preferences.setDeck("X", "deck"), /Camp inconnu/);
});

test("préserve le format historique des snapshots de simulation", () => {
  const { preferences } = setup();
  preferences.setDecks("player", "bot");
  assert.deepEqual(JSON.parse(JSON.stringify(preferences.snapshotDecks())), { lastP: "player", lastO: "bot" });
});

test("restaure les deux decks depuis un snapshot historique", () => {
  const { preferences } = setup();
  preferences.restoreDecks({ lastP: "restored-p", lastO: "restored-o" });
  assert.equal(preferences.deck("P"), "restored-p");
  assert.equal(preferences.deck("O"), "restored-o");
});

test("restaure une préférence partielle sans écraser l'autre camp", () => {
  const { preferences } = setup();
  preferences.restoreDecks({ lastP: "restored" });
  assert.equal(preferences.deck("P"), "restored");
  assert.equal(preferences.deck("O"), "vex");
});

test("stocke la vitesse choisie sous la même clé locale", () => {
  const { preferences, values, writes } = setup();
  assert.equal(preferences.setBotSpeed(4), 4);
  assert.equal(preferences.botSpeed(), 4);
  assert.deepEqual(writes, [["rb_ai_speed", "4"]]);
  assert.equal(values.get("rb_ai_speed"), "4");
});

test("tolère une erreur de sauvegarde tout en actualisant la vitesse", () => {
  const { preferences, writes } = setup({ writeError: true });
  assert.equal(preferences.setBotSpeed(2), 2);
  assert.equal(preferences.botSpeed(), 2);
  assert.deepEqual(writes, []);
});

test("expose une API protégée sans état directement modifiable", () => {
  const { preferences } = setup();
  assert.equal(Object.isFrozen(preferences), true);
  assert.deepEqual(Object.keys(preferences), ["deck", "setDeck", "setDecks", "snapshotDecks", "restoreDecks", "botSpeed", "setBotSpeed"]);
  assert.equal("playerDeck" in preferences, false);
  assert.equal("opponentDeck" in preferences, false);
});

test("retire les variables globales tout en gardant les clés de sauvegarde", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert.doesNotMatch(main, /\blet (?:lastP|lastO|AI_SPEED)\b/);
  assert.match(main, /preferences\.snapshotDecks\(\)/);
  assert.match(main, /preferences\.restoreDecks\(saved\)/);
  assert.match(source, /return \{ lastP: playerDeck, lastO: opponentDeck \}/);
});

test("met les réglages UI à jour via le gestionnaire", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert.match(main, /preferences\.setBotSpeed\(v\)/);
  assert.equal((main.match(/preferences\.botSpeed\(\)/g) || []).length, 4);
});

test("charge RuntimePreferences une fois et le précharge hors ligne", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.equal((main.match(/<script src="\.\/src\/managers\/RuntimePreferences\.js"><\/script>/g) || []).length, 1);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/managers/RuntimePreferences.js"'));
});
