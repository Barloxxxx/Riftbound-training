"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/PaymentEngine.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "PaymentEngine.js" });
const factory = sandbox.window.RiftboundPaymentEngine;
const DOMS = ["F", "M", "Ca", "Ch", "Or", "B"];
const LABELS = { F: "Fury", M: "Mind", Ca: "Calm", Ch: "Chaos", Or: "Order", B: "Body" };

function player() {
  return {
    played: 0, res: 0, heronDisc: 0, legendReady: true, runes: [], runeDeck: [],
    pool: { e: 0, L: 0, X: 0, F: 0, M: 0, Ca: 0, Ch: 0, Or: 0, B: 0 }
  };
}

function setup(options = {}) {
  const state = { P: player(), O: player(), pay: null, st: { legend: 0 } };
  const logs = [];
  const calls = { render: 0, remote: 0, cost: 0 };
  const engine = factory.create({
    getState: () => state,
    cards: {
      base: { e: 2, p: { F: 1 } },
      altered: { e: 5, p: { F: 2 }, legion: true, acc: "M", extraCost: { B: 1 } }
    },
    domains: DOMS,
    labels: LABELS,
    hooks: { cost(key, side, energy) { calls.cost++; return options.modifyCost ? options.modifyCost(energy) : energy; } },
    hasLegend: options.hasLegend || (() => false),
    stats: () => state.st,
    log: (...args) => logs.push(args),
    isRemote: options.isRemote || (() => false),
    remotePay: (...args) => { calls.remote++; return Promise.resolve(["remote", ...args]); },
    renderPay: () => { calls.render++; },
    powerCount: pool => Object.values(pool || {}).reduce((total, value) => total + value, 0),
    ...(options.facade ? { facade: options.facade } : {})
  });
  return { engine, state, logs, calls };
}

test("les appels internes passent par les façades remplacées par les extensions", async () => {
  // Comme origins2.js : planPay est enveloppée pour compter les sources de ressources (Seals).
  const used = [];
  let ctx;
  const facade = () => ({
    planPay: (...args) => { used.push("planPay"); return { exhaust: [], recycle: [], legend: false, wrapped: true }; },
    applyPayment: (...args) => { used.push("applyPayment"); return ctx.engine.applyPayment(...args); }
  });
  ctx = setup({ facade });
  assert.equal(ctx.engine.canPay("P", { e: 9, p: {} }, false), true); // sans façade : false (aucune rune)
  assert.equal(ctx.engine.aiPay({ e: 0, p: { F: 0 } , }, false, "test"), true);
  assert.equal(await ctx.engine.pay("O", { e: 1, p: {} }, false, "x"), true);
  assert.deepEqual(used, ["planPay", "planPay", "applyPayment"]);
  const plain = setup();
  assert.equal(plain.engine.canPay("P", { e: 9, p: {} }, false), false);
});

test("publie une factory immuable avec les méthodes de paiement", () => {
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  const { engine } = setup();
  for (const name of ["costOf", "planPay", "canPay", "isFree", "applyPayment", "aiPay", "pay"]) {
    assert.equal(typeof engine[name], "function");
  }
});

test("demande explicitement les dépendances de la règle", () => {
  assert.throws(() => factory.create({}), /getState/);
});

test("costOf conserve l'ordre des réductions et coûts additionnels", () => {
  const { engine, state, calls } = setup({ modifyCost: energy => energy - 1 });
  state.P.played = 1;
  const cost = engine.costOf("altered", "P", {
    acc: true, extra: true, alt: { disc: 1, pw: ["F", 1] }, extraF: true
  });
  assert.equal(cost.e, 2);
  assert.equal(cost.p.F, 2);
  assert.equal(cost.p.M, 1);
  assert.equal(cost.p.B, 1);
  assert.equal(calls.cost, 1);
});

test("le coût gratuit contourne les hooks et supprime les Puissances", () => {
  const { engine, calls } = setup();
  const cost = engine.costOf("base", "P", { free: true });
  assert.equal(cost.e, 0);
  assert.equal(Object.keys(cost.p).length, 0);
  assert.equal(calls.cost, 0);
});

test("planPay sélectionne les runes sans les modifier", () => {
  const { engine, state } = setup();
  const fury = { dom: "F", ready: true };
  const mind = { dom: "M", ready: true };
  state.P.runes = [fury, mind];
  state.P.pool.e = 1;
  const plan = engine.planPay("P", { e: 2, p: { F: 1 } }, false);
  assert.ok(plan);
  assert.equal(plan.exhaust.length, 1);
  assert.strictEqual(plan.exhaust[0], fury);
  assert.equal(plan.recycle.length, 1);
  assert.equal(fury.ready, true);
  assert.equal(state.P.pool.e, 1);
});

test("planPay refuse un coût qui dépasse les runes disponibles", () => {
  const { engine, state } = setup();
  state.P.runes = [{ dom: "F", ready: true }];
  assert.equal(engine.planPay("P", { e: 2, p: {} }, false), null);
  assert.equal(state.P.runes.length, 1);
});

test("la Légende ne complète une Puissance que pour un sort", () => {
  const { engine } = setup({ hasLegend: () => true });
  const cost = { e: 0, p: { F: 1 } };
  assert.equal(engine.planPay("P", cost, true).legend, true);
  assert.equal(engine.planPay("P", cost, false), null);
});

test("canPay expose le résultat booléen du plan", () => {
  const { engine, state } = setup();
  state.P.pool.F = 1;
  assert.equal(engine.canPay("P", { e: 0, p: { F: 1 } }, false), true);
  assert.equal(engine.canPay("P", { e: 0, p: { M: 1 } }, false), false);
});

test("applyPayment épuise, recycle et débite les ressources dans l'ordre", () => {
  const { engine, state, logs } = setup();
  const rune = { dom: "F", ready: true };
  state.P.runes = [rune];
  engine.applyPayment("P", new Map([[rune, 2]]), true, { e: 1, p: { F: 1 } }, "Cleave");
  assert.equal(rune.ready, false);
  assert.equal(state.P.pool.e, 0);
  assert.equal(state.P.pool.F, 0);
  assert.equal(state.P.pool.L, 1);
  assert.equal(state.P.legendReady, false);
  assert.equal(state.P.runes.length, 0);
  assert.deepEqual(state.P.runeDeck, ["F"]);
  assert.equal(state.st.legend, 1);
  assert.equal(logs.length, 1);
  assert.match(logs[0][0], /Cleave/);
});

test("le paiement du bot applique un coût disponible", () => {
  const { engine, state } = setup();
  state.O.pool.e = 3;
  assert.equal(engine.aiPay({ e: 2, p: {} }, false, "carte"), true);
  assert.equal(state.O.pool.e, 1);
});

test("pay gère le gratuit, le réseau, le bot et le choix du joueur", async () => {
  const free = setup();
  assert.equal(await free.engine.pay("P", { e: 0, p: {} }, false, "gratuit"), true);
  assert.equal(free.state.pay, null);

  const remote = setup({ isRemote: side => side === "P" });
  const remoteResult = await remote.engine.pay("P", { e: 1, p: {} }, false, "réseau");
  assert.equal(remoteResult[0], "remote");
  assert.equal(remote.calls.remote, 1);

  const opponent = setup();
  opponent.state.O.pool.e = 2;
  assert.equal(await opponent.engine.pay("O", { e: 1, p: {} }, false, "bot"), true);
  assert.equal(opponent.state.O.pool.e, 1);

  const playerPay = setup();
  const pending = playerPay.engine.pay("P", { e: 1, p: {} }, false, "choix");
  assert.equal(playerPay.calls.render, 1);
  assert.equal(playerPay.state.pay.label, "choix");
  playerPay.state.pay.res(true);
  assert.equal(await pending, true);
});

test("les pages utilisent les alias PaymentEngine et le service worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundPaymentEngine\.create\(/);
  // façades réassignables (les extensions enveloppent planPay, aiPay, applyPayment, costOf)
  for (const name of ["costOf", "planPay", "canPay", "isFree", "applyPayment", "aiPay", "pay"]) {
    assert.match(main, new RegExp(`^function ${name}\\(\\.\\.\\.args\\)\\{return APP_RUNTIME\\.payment\\.${name}\\(\\.\\.\\.args\\);\\}`, "m"));
  }
  assert.match(main, /facade:\(\)=>\(\{planPay,isFree,applyPayment,aiPay\}\)/);
  assert.doesNotMatch(main, /^function costOf\(k,s/m);
  assert.doesNotMatch(main, /^const \{costOf,planPay/m);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/engine/PaymentEngine.js"'));
});
