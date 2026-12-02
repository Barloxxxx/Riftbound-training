"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/managers/StorageManager.js"), "utf8");

function load(storage) {
  const window = {};
  if (storage !== undefined) Object.defineProperty(window, "localStorage", { value: storage });
  const sandbox = { window };
  vm.runInNewContext(source, sandbox, { filename: "StorageManager.js" });
  return sandbox.window.RiftboundStorage;
}

function loadBlocked() {
  const window = {};
  Object.defineProperty(window, "localStorage", {
    get() { throw new Error("blocked"); }
  });
  const sandbox = { window };
  vm.runInNewContext(source, sandbox, { filename: "StorageManager.js" });
  return sandbox.window.RiftboundStorage;
}

function memoryStorage() {
  const data = new Map();
  return {
    data,
    getItem(key) { return data.has(String(key)) ? data.get(String(key)) : null; },
    setItem(key, value) { data.set(String(key), String(value)); },
    removeItem(key) { data.delete(String(key)); }
  };
}

test("publie un gestionnaire figé et une façade JSON compatible", () => {
  const manager = load(memoryStorage());
  assert.equal(typeof manager.getItem, "function");
  assert.equal(typeof manager.setJSON, "function");
  assert.equal(Object.isFrozen(manager), true);
  assert.equal(Object.isFrozen(manager.json), true);
});

test("lit, écrit et supprime les valeurs brutes avec les clés historiques", () => {
  const storage = memoryStorage();
  const manager = load(storage);
  assert.equal(manager.setItem("rb_demo", 12), true);
  assert.equal(manager.getItem("rb_demo"), "12");
  assert.equal(manager.removeItem("rb_demo"), true);
  assert.equal(manager.getItem("rb_demo"), null);
});

test("sérialise le JSON et retourne le défaut pour une valeur absente", () => {
  const manager = load(memoryStorage());
  const value = { deck: "kaisa", rounds: [1, 2] };
  assert.equal(manager.setJSON("rb_decks", value), true);
  assert.equal(JSON.stringify(manager.getJSON("rb_decks", null)), JSON.stringify(value));
  assert.equal(manager.getJSON("missing", "default"), "default");
});

test("préserve les faux, zéro et null JSON valides", () => {
  const manager = load(memoryStorage());
  manager.setItem("false", "false");
  manager.setItem("zero", "0");
  manager.setItem("null", "null");
  assert.equal(manager.getJSON("false", true), false);
  assert.equal(manager.getJSON("zero", 5), 0);
  assert.equal(manager.getJSON("null", "fallback"), null);
});

test("retourne le défaut si le JSON est vide ou invalide", () => {
  const manager = load(memoryStorage());
  manager.setItem("empty", "");
  manager.setItem("broken", "{");
  const fallback = [];
  assert.strictEqual(manager.getJSON("empty", fallback), fallback);
  assert.strictEqual(manager.getJSON("absent", fallback), fallback);
  assert.deepEqual(manager.getJSON("broken", { safe: true }), { safe: true });
});

test("la façade LS conserve son retour historique et ses valeurs", () => {
  const manager = load(memoryStorage());
  assert.equal(manager.json.set("rb_puzzles", { solved: 4 }), undefined);
  assert.equal(JSON.stringify(manager.json.get("rb_puzzles", {})), JSON.stringify({ solved: 4 }));
  assert.equal(manager.json.get("unknown", 17), 17);
});

test("fonctionne si l'accès au stockage est bloqué", () => {
  const manager = loadBlocked();
  assert.equal(manager.getItem("key"), null);
  assert.equal(manager.getJSON("key", "fallback"), "fallback");
  assert.equal(manager.setItem("key", "value"), false);
  assert.equal(manager.removeItem("key"), false);
  assert.equal(manager.setJSON("key", {}), false);
});

test("isole les erreurs levées par les opérations du navigateur", () => {
  const storage = {
    getItem() { throw new Error("read failed"); },
    setItem() { throw new Error("write failed"); },
    removeItem() { throw new Error("remove failed"); }
  };
  const manager = load(storage);
  assert.equal(manager.getItem("key"), null);
  assert.equal(manager.setItem("key", "value"), false);
  assert.equal(manager.removeItem("key"), false);
});

test("les pages ne font plus d'accès direct au stockage", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.doesNotMatch(main, /localStorage\.(?:getItem|setItem|removeItem)/);
  assert.match(main, /const LS=APP_RUNTIME\.storage\.json/);
});

test("le service worker précharge StorageManager dans la nouvelle version", () => {
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/managers/StorageManager.js"'));
});
