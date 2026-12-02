"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/state/GameSession.js"), "utf8");
const sandbox = { window: {}, Object };
vm.runInNewContext(source, sandbox, { filename: "GameSession.js" });
const factory = sandbox.window.RiftboundGameSession;

test("publie une factory immuable", () => {
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.prototype.propertyIsEnumerable.call(sandbox.window, "RiftboundGameSession"), false);
});

test("commence sans partie active", () => {
  const session = factory.create();
  assert.equal(session.get(), null);
  assert.equal(session.hasGame(), false);
});

test("conserve la référence de l'état initial reçu", () => {
  const state = { turnNo: 4 };
  const session = factory.create(state);
  assert.strictEqual(session.get(), state);
  assert.equal(session.hasGame(), true);
});

test("publie une API figée sans exposer le stockage interne", () => {
  const session = factory.create({ active: "P" });
  assert.equal(Object.isFrozen(session), true);
  assert.deepEqual(Object.keys(session), ["get", "set", "clear", "hasGame"]);
  assert.equal("current" in session, false);
});

test("remplace l'état et retourne la référence installée", () => {
  const previous = { active: "P" };
  const next = { active: "O" };
  const session = factory.create(previous);
  assert.strictEqual(session.set(next), next);
  assert.strictEqual(session.get(), next);
  assert.equal(session.hasGame(), true);
});

test("permet de remplacer un état restauré sans copie", () => {
  const restored = { turnNo: 12, choose: null };
  const session = factory.create({ turnNo: 1 });
  session.set(restored);
  assert.strictEqual(session.get(), restored);
});

test("clear supprime l'état actif de façon idempotente", () => {
  const session = factory.create({ active: "P" });
  assert.equal(session.clear(), null);
  assert.equal(session.clear(), null);
  assert.equal(session.get(), null);
  assert.equal(session.hasGame(), false);
});

test("accepte explicitement un état nul", () => {
  const session = factory.create({ active: "P" });
  assert.equal(session.set(null), null);
  assert.equal(session.hasGame(), false);
});

test("le runtime crée le store et redirige les moteurs vers lui", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert.match(main, /game:window\.RiftboundGameSession\.create\(\)/);
  assert.match(main, /getState:\(\)=>APP_RUNTIME\.state\.game\.get\(\)/);
  assert.match(main, /function setGameState\(state\)\{G=gameSession\.set\(state\);return G;\}/);
  assert.match(main, /setState:state=>setGameState\(state\)/);
});

test("toutes les écritures historiques passent par le synchroniseur", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const writes = [...main.matchAll(/\bG\s*=\s*[^=]/g)];
  const unsynchronized = writes.filter(match => {
    const prefix = main.slice(Math.max(0, match.index - 4), match.index);
    return !prefix.endsWith("let ") && !main.slice(match.index, match.index + 40).startsWith("G=gameSession.set(");
  });
  assert.deepEqual(unsynchronized, []);
});

test("préserve le facade render et les chargements des deux pages", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /function render\(\)\{return APP_RUNTIME\.ui\.game\.render\(G\);\}/);
  assert.equal((main.match(/<script src="\.\/src\/state\/GameSession\.js"><\/script>/g) || []).length, 1);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/state/GameSession.js"'));
});
