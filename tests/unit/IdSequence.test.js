"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/state/IdSequence.js"), "utf8");
const sandbox = { window: {}, Number, RangeError };
vm.runInNewContext(source, sandbox, { filename: "IdSequence.js" });
const factory = sandbox.window.RiftboundIdSequence;

test("publie une factory stable et non énumérable", () => {
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.prototype.propertyIsEnumerable.call(sandbox.window, "RiftboundIdSequence"), false);
});

test("crée un compteur à zéro par défaut", () => {
  const ids = factory.create();
  assert.equal(ids.value(), 0);
  assert.equal(ids.next(), 1);
});

test("alloue des identifiants strictement croissants", () => {
  const ids = factory.create();
  assert.deepEqual([ids.next(), ids.next(), ids.next()], [1, 2, 3]);
  assert.equal(ids.value(), 3);
});

test("accepte une valeur initiale restaurée", () => {
  const ids = factory.create(41);
  assert.equal(ids.value(), 41);
  assert.equal(ids.next(), 42);
});

test("expose une API protégée sans exposer le compteur mutable", () => {
  const ids = factory.create(7);
  const before = ids.value();
  assert.equal(Object.isFrozen(ids), true);
  assert.deepEqual(Object.keys(ids), ["next", "value", "ensureAtLeast"]);
  assert.equal(ids.value(), before);
});

test("augmente le compteur jusqu'à la borne demandée", () => {
  const ids = factory.create(3);
  assert.equal(ids.ensureAtLeast(12), 12);
  assert.equal(ids.next(), 13);
});

test("ne diminue jamais le compteur lors d'une restauration", () => {
  const ids = factory.create(20);
  assert.equal(ids.ensureAtLeast(8), 20);
  assert.equal(ids.next(), 21);
});

test("permet de restaurer une ancienne sauvegarde sans doublon", () => {
  const ids = factory.create(2);
  const savedCounter = 15;
  const highestUnit = 17;
  ids.ensureAtLeast(Math.max(savedCounter, highestUnit + 1));
  assert.equal(ids.value(), 18);
  assert.equal(ids.next(), 19);
});

test("rejette les valeurs initiales invalides", () => {
  for (const value of [-1, 1.5, NaN, Infinity, "4", null]) {
    assert.throws(() => factory.create(value), RangeError);
  }
});

test("rejette une borne de restauration invalide sans changer l'état", () => {
  const ids = factory.create(6);
  for (const value of [-1, 2.5, NaN, Infinity, "9"]) {
    assert.throws(() => ids.ensureAtLeast(value), RangeError);
    assert.equal(ids.value(), 6);
  }
});

test("signale l'épuisement au-delà des entiers sûrs", () => {
  const ids = factory.create(Number.MAX_SAFE_INTEGER);
  assert.throws(() => ids.next(), RangeError);
  assert.equal(ids.value(), Number.MAX_SAFE_INTEGER);
});

test("intègre le compteur dans le registre runtime sans alias global", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert.match(main, /state:\{ids:window\.RiftboundIdSequence\.create\(\),game:window\.RiftboundGameSession\.create\(\)\}/);
  assert.doesNotMatch(main, /\blet uidc\s*=/);
  assert.match(main, /uid:APP_RUNTIME\.state\.ids\.next\(\)/);
  assert.match(main, /nextId:\(\)=>APP_RUNTIME\.state\.ids\.next\(\)/);
  assert.match(main, /uidc:APP_RUNTIME\.state\.ids\.value\(\)/);
  assert.match(main, /state\.ids\.ensureAtLeast\(Math\.max\(S\.uidc\|\|0,mx\+1\)\)/);
});

test("charge une seule fois chaque script UI et state non réentrant", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  for (const file of ["./src/ui/GameRenderer.js", "./src/state/IdSequence.js"]) {
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = main.match(new RegExp(`<script src="${escaped}"></script>`, "g")) || [];
    assert.equal(matches.length, 1, `${file} doit être chargé exactement une fois`);
  }
});

test("précharge le module dans le service worker", () => {
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/state/IdSequence.js"'));
});
