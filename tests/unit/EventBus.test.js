"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/core/EventBus.js"), "utf8");
const sandbox = { window: { console }, TypeError };
vm.runInNewContext(source, sandbox, { filename: "EventBus.js" });
const api = sandbox.window.RiftboundEventBus;

test("publie un bus singleton et un constructeur", () => {
  assert.equal(typeof api.create, "function");
  assert.equal(typeof api.events.emit, "function");
  assert.equal(Object.isFrozen(api), true);
  assert.equal(Object.isFrozen(api.events), true);
});

test("notifie les abonnés dans l'ordre avec le nom de l'événement", () => {
  const bus = api.create();
  const calls = [];
  bus.on("game:started", (payload, name) => calls.push([payload.id, name, 1]));
  bus.on("game:started", (payload, name) => calls.push([payload.id, name, 2]));
  assert.equal(bus.emit("game:started", { id: 7 }), 2);
  assert.deepEqual(calls, [[7, "game:started", 1], [7, "game:started", 2]]);
});

test("retourne un désabonnement idempotent", () => {
  const bus = api.create();
  let calls = 0;
  const unsubscribe = bus.on("game:log", () => calls++);
  assert.equal(bus.listenerCount("game:log"), 1);
  assert.equal(unsubscribe(), true);
  assert.equal(unsubscribe(), false);
  assert.equal(bus.emit("game:log"), 0);
  assert.equal(calls, 0);
});

test("off enlève toutes les inscriptions de la fonction", () => {
  const bus = api.create();
  const handler = () => {};
  bus.on("same", handler);
  bus.on("same", handler);
  assert.equal(bus.off("same", handler), 2);
  assert.equal(bus.listenerCount("same"), 0);
});

test("once est retiré avant son appel et résiste à une émission imbriquée", () => {
  const bus = api.create();
  let calls = 0;
  bus.once("single", () => {
    calls++;
    bus.emit("single");
  });
  assert.equal(bus.emit("single"), 1);
  assert.equal(calls, 1);
  assert.equal(bus.listenerCount("single"), 0);
});

test("un abonnement ajouté pendant une émission attend la suivante", () => {
  const bus = api.create();
  const calls = [];
  bus.on("snapshot", () => {
    calls.push("premier");
    bus.on("snapshot", () => calls.push("nouveau"));
  });
  bus.emit("snapshot");
  assert.deepEqual(calls, ["premier"]);
});

test("les erreurs sont rapportées sans interrompre les autres abonnés", () => {
  const errors = [];
  const bus = api.create({ onError: (error, context) => errors.push([error.message, context.event]) });
  const calls = [];
  bus.on("safe", () => { throw new Error("observer failed"); });
  bus.on("safe", () => calls.push("continué"));
  assert.equal(bus.emit("safe"), 2);
  assert.deepEqual(errors, [["observer failed", "safe"]]);
  assert.deepEqual(calls, ["continué"]);
});

test("une erreur du rapporteur ne casse pas l'émission", () => {
  const bus = api.create({ onError: () => { throw new Error("reporter failed"); } });
  let called = false;
  bus.on("safe", () => { throw new Error("listener failed"); });
  bus.on("safe", () => { called = true; });
  assert.equal(bus.emit("safe"), 2);
  assert.equal(called, true);
});

test("clear retire un événement ou tous les événements", () => {
  const bus = api.create();
  bus.on("one", () => {});
  bus.on("two", () => {});
  assert.equal(bus.clear("one"), 1);
  assert.equal(bus.listenerCount("one"), 0);
  assert.equal(bus.clear(), 1);
  assert.equal(bus.listenerCount("two"), 0);
});

test("refuse les noms vides et les écouteurs non fonctions", () => {
  const bus = api.create();
  assert.throws(() => bus.on("", () => {}), TypeError);
  assert.throws(() => bus.on(" padded ", () => {}), TypeError);
  assert.throws(() => bus.once("ok", null), TypeError);
  assert.throws(() => bus.emit(" "), TypeError);
});

test("les erreurs de callback ne remontent pas depuis le bus singleton", () => {
  const original = console.error;
  const errors = [];
  console.error = (...args) => errors.push(args);
  try {
    api.events.on("legacy:log", () => { throw new Error("isolated"); });
    assert.equal(api.events.emit("legacy:log", { t: "message" }), 1);
    assert.equal(errors.length, 1);
  } finally {
    api.events.clear("legacy:log");
    console.error = original;
  }
});

test("le journal historique publie une copie de lecture seule", () => {
  const html = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  assert.match(html, /APP_RUNTIME\.events\.emit\("game:log",Object\.freeze\(\{\.\.\.e\}\)\)/);
  assert.match(html, /,state:\{ids:window\.RiftboundIdSequence\.create\(\),game:window\.RiftboundGameSession\.create\(\)\}/);
});

test("les deux pages chargent le bus et le service worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"));
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"));
  const html = main.toString("utf8");
  assert.deepEqual(training, main);
  assert.equal((html.match(/<script src="\.\/src\/core\/EventBus\.js"><\/script>/g) || []).length, 1);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/core/EventBus.js"'));
});
