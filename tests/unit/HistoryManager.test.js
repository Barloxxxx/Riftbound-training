"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/managers/HistoryManager.js"), "utf8");
const sandbox = { window: {}, TypeError, Set };
vm.runInNewContext(source, sandbox, { filename: "HistoryManager.js" });
const factory = sandbox.window.RiftboundHistoryManager;

function setup(options = {}) {
  let state = { value: 0, busy: false, choose: null, pay: null, over: false, combat: null, gid: "game-1", turnNo: 4, active: "P", phase: "action", shownEnd: true, replayed: false, sel: new Set(), undoWhy: null };
  const calls = { render: 0, toast: [], clones: 0, online: !!options.online, allowed: options.allowed !== false, blocked: false };
  const manager = factory.create({
    getState: () => state,
    setState: next => { state = next; },
    isOnline: () => calls.online,
    mainAllowed: () => calls.allowed,
    clone: value => { calls.clones++; return structuredClone(value); },
    createSelection: () => new Set(),
    replayBlocked: () => calls.blocked,
    render: () => { calls.render++; },
    toast: message => calls.toast.push(message)
  });
  return { manager, calls, get state() { return state; }, set state(next) { state = next; } };
}

const addAction = (context, amount = 1) => () => { context.state.value += amount; };

test("publie une factory et un manager immuables", () => {
  const { manager } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(manager), true);
  assert.equal(manager.count, 0);
  assert.equal(manager.epoch, 0);
});

test("valide les dépendances requises", () => {
  assert.throws(() => factory.create({}), /getState/);
});

test("ignore une action lorsque la partie est occupée", async () => {
  const { manager, state, calls } = setup();
  state.busy = true;
  await manager.run(() => { state.value++; }, "action");
  assert.equal(state.value, 0);
  assert.equal(calls.render, 0);
  assert.equal(manager.count, 0);
});

test("enregistre une action modifiée et rétablit busy", async () => {
  const { manager, state, calls } = setup();
  await manager.run(() => { state.value++; }, "piocher");
  assert.equal(state.value, 1);
  assert.equal(state.busy, false);
  assert.equal(manager.count, 1);
  assert.equal(manager.lastLabel, "piocher");
  assert.equal(calls.render, 2);
});

test("ne mémorise pas une action qui ne change pas l'état", async () => {
  const { manager } = setup();
  await manager.run(() => {}, "sans effet");
  assert.equal(manager.count, 0);
});

test("ignore busy et la sélection dans la signature de comparaison", () => {
  const { manager, state } = setup();
  const before = manager.stateSignature();
  state.busy = true;
  state.sel.add("unité");
  assert.equal(manager.stateSignature(), before);
  state.value++;
  assert.notEqual(manager.stateSignature(), before);
});

test("annule en restaurant une copie indépendante de l'état", async () => {
  const context = setup();
  const { manager, calls } = context;
  const before = context.state;
  await manager.run(() => { context.state.value++; }, "jouer Cleave");
  assert.equal(manager.canUndo(), true);
  manager.undo();
  assert.equal(context.state.value, 0);
  assert.notEqual(context.state, before);
  assert.equal(context.state.busy, false);
  assert.equal(context.state.sel.size, 0);
  assert.equal(manager.count, 0);
  assert.deepEqual(calls.toast, ["↶ Action annulée : jouer Cleave"]);
  assert.equal(calls.render, 3);
});

test("respecte les conditions historiques d'annulation", () => {
  for (const configure of [
    manager => { manager.calls.online = true; },
    manager => { manager.calls.allowed = false; },
    manager => { manager.state.busy = true; },
    manager => { manager.state.choose = {}; },
    manager => { manager.state.pay = {}; }
  ]) {
    const ctx = setup();
    ctx.manager.restoreStack([{ g: { value: 0 }, label: "test" }]);
    configure(ctx);
    assert.equal(ctx.manager.canUndo(), false);
  }
});

test("clear conserve la raison uniquement avec une action et invalide l'époque", async () => {
  const { manager, state } = setup();
  manager.clear("raison vide");
  assert.equal(state.undoWhy, null);
  await manager.run(() => { state.value++; });
  const epoch = manager.epoch;
  manager.clear("l'adversaire a réagi");
  assert.equal(manager.count, 0);
  assert.equal(manager.epoch, epoch + 1);
  assert.equal(state.undoWhy, "l'adversaire a réagi");
});

test("une invalidation pendant une action asynchrone bloque son ajout", async () => {
  const { manager, state } = setup();
  let release;
  const pending = manager.run(() => new Promise(resolve => { release = resolve; }).then(() => { state.value++; }), "attente");
  manager.clear("interruption");
  release();
  await pending;
  assert.equal(state.value, 1);
  assert.equal(manager.count, 0);
});

test("réinitialise la pile sans avancer l'époque lorsque demandé", async () => {
  const { manager, state } = setup();
  await manager.run(() => { state.value++; });
  const epoch = manager.epoch;
  manager.reset(false);
  assert.equal(manager.count, 0);
  assert.equal(manager.epoch, epoch);
  manager.reset();
  assert.equal(manager.epoch, epoch + 1);
});

test("limite la pile aux 30 actions les plus récentes", async () => {
  const context = setup();
  const { manager } = context;
  for (let i = 0; i < 32; i++) await manager.run(() => { context.state.value++; }, `action ${i}`);
  assert.equal(manager.count, 30);
  assert.equal(manager.lastLabel, "action 31");
  manager.undo();
  assert.equal(context.state.value, 31);
});

test("sauvegarde et restaure la pile sans exposer son tableau interne", () => {
  const { manager } = setup();
  const first = [{ g: { value: 1 }, label: "première" }];
  manager.restoreStack(first);
  const copy = manager.snapshotStack();
  assert.notEqual(copy, first);
  assert.equal(copy.length, 1);
  assert.equal(copy[0].label, first[0].label);
  copy.pop();
  assert.equal(manager.count, 1);
  manager.restoreStack([]);
  assert.equal(manager.count, 0);
});

test("restaure busy et rend l'interface même si l'action échoue", async () => {
  const { manager, state, calls } = setup();
  await assert.rejects(manager.run(() => { state.value++; throw new Error("échec"); }), /échec/);
  assert.equal(state.busy, false);
  assert.equal(manager.count, 1);
  assert.equal(manager.canUndo(), true);
  assert.equal(calls.render, 2);
});


test("capture et rejoue le tour sans restaurer une sélection ou une action annulable", async () => {
  const context = setup();
  const { manager } = context;
  context.state.value = 5;
  manager.captureTurn();
  await manager.run(() => { context.state.value = 9; }, "modifier le tour");
  assert.equal(manager.canReplayTurn(), true);
  assert.equal(manager.count, 1);
  assert.equal(manager.replayTurn(), true);
  assert.equal(context.state.value, 5);
  assert.equal(context.state.busy, false);
  assert.equal(context.state.sel.size, 0);
  assert.equal(context.state.replayed, true);
  assert.equal(context.state.over, false);
  assert.equal(context.state.shownEnd, false);
  assert.equal(manager.count, 0);
});

test("bloque le rejeu hors du même tour, pendant une sélection et dans les modes restreints", () => {
  const context = setup();
  const { manager, calls } = context;
  manager.captureTurn();
  context.state.turnNo++;
  assert.equal(manager.canReplayTurn(), false);
  context.state.turnNo--;
  assert.equal(manager.canReplayTurn(true), false);
  calls.blocked = true;
  assert.equal(manager.canReplayTurn(), false);
  calls.blocked = false;
  context.state.choose = {};
  assert.equal(manager.canReplayTurn(), false);
  context.state.choose = null;
  context.state.pay = {};
  assert.equal(manager.canReplayTurn(), false);
});

test("autorise le rejeu du dernier tour après la fin de partie", () => {
  const context = setup();
  context.manager.captureTurn();
  context.state.over = true;
  context.state.active = "O";
  context.state.turnNo++;
  assert.equal(context.manager.canReplayTurn(), true);
  assert.equal(context.manager.replayTurn(), true);
  assert.equal(context.state.over, false);
});

test("les pages délèguent les façades et préchargent le manager", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundHistoryManager\.create\(/);
  assert.match(main, /APP_RUNTIME\.history\.run\(fn,label\)/);
  assert.match(main, /APP_RUNTIME\.history\.undo\(\)/);
  assert.ok(!main.includes("let UNDO="));
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/managers/HistoryManager.js"'));
});
