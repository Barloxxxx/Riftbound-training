"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/RuleRegistry.js"), "utf8");
const sandbox = { window: {}, TypeError, Error };
vm.runInNewContext(source, sandbox, { filename: "RuleRegistry.js" });
const factory = sandbox.window.RiftboundRuleRegistry;

function setup(globals) {
  const env = { ...globals };
  const rules = factory.create({ read: n => env[n], write: (n, f) => { env[n] = f; } });
  return { env, rules };
}

test("compose les couches de la position la plus basse (intérieur) à la plus haute (extérieur)", () => {
  const { env, rules } = setup({ kill: u => [...u, "base"] });
  rules.layer("kill", { id: "b", order: 20 }, next => u => next([...u, "b"]));
  rules.layer("kill", { id: "a", order: 10 }, next => u => next([...u, "a"]));
  // a est à l'intérieur de b : b s'exécute d'abord, puis a, puis la base
  assert.deepEqual([...env.kill([])], ["b", "a", "base"]); // copie : les tableaux du bac à sable viennent d'un autre « realm »
  assert.deepEqual([...rules.list("kill").map(l => l.id)], ["a", "b"]);
});

test("une couche inscrite plus tard mais de position plus basse garde sa place (ordre indépendant du chargement)", () => {
  const { env, rules } = setup({ f: () => "base" });
  rules.layer("f", { id: "outer", order: 900 }, next => () => "outer(" + next() + ")");
  rules.layer("f", { id: "inner", order: 100 }, next => () => "inner(" + next() + ")");
  assert.equal(env.f(), "outer(inner(base))");
});

test("une couche qui ignore la suivante remplace tout ce qui est en dessous", () => {
  const { env, rules } = setup({ f: () => "base" });
  rules.layer("f", { id: "w1", order: 10 }, next => () => "w1(" + next() + ")");
  rules.layer("f", { id: "replace", order: 20 }, () => () => "nouveau");
  rules.layer("f", { id: "w3", order: 30 }, next => () => "w3(" + next() + ")");
  assert.equal(env.f(), "w3(nouveau)");
});

test("le répartiteur transmet this et les arguments ; la composition est mise en cache", () => {
  let built = 0;
  const { env, rules } = setup({ f(a, b) { return [this && this.tag, a, b]; } });
  rules.layer("f", { id: "w", order: 1 }, next => { built++; return function () { return next.apply(this, arguments); }; });
  const ctx = { tag: "ctx", f: env.f };
  assert.deepEqual([...ctx.f(1, 2)], ["ctx", 1, 2]);
  assert.deepEqual([...env.f.call({ tag: "x" }, 3, 4)], ["x", 3, 4]);
  assert.equal(built, 1);
  rules.layer("f", { id: "w2", order: 2 }, next => function () { return next.apply(this, arguments); });
  env.f(); assert.equal(built, 2);
});

test("refuse un identifiant ou une position en double, et une fabrique invalide", () => {
  const { rules } = setup({ f: () => 1 });
  rules.layer("f", { id: "a", order: 1 }, n => n);
  assert.throws(() => rules.layer("f", { id: "a", order: 2 }, n => n), /déjà inscrite/);
  assert.throws(() => rules.layer("f", { id: "b", order: 1 }, n => n), /déjà prise/);
  assert.throws(() => rules.layer("f", { id: "c" }, n => n), /order/);
});

test("measure donne le temps propre de chaque couche (sans compter les couches intérieures)", () => {
  let now = 0; const clock = () => now;
  const { env, rules } = setup({ f: () => { now += 5; return "base"; } });
  rules.layer("f", { id: "in", order: 1 }, next => () => { now += 2; return next(); });
  rules.layer("f", { id: "out", order: 2 }, next => () => { now += 1; return next(); });
  rules.measure(["f"], clock);
  assert.equal(env.f(), "base");
  const r = Object.fromEntries([...rules.measure(null)].map(x => [x.key, x.ms]));
  assert.deepEqual({ ...r }, { "f (base)": 5, "f in": 2, "f out": 1 });
  assert.equal(env.f(), "base"); // mesure arrêtée : composition normale
});

test("verify signale une fonction globale écrasée hors du registre ; describe donne les sources", () => {
  const { env, rules } = setup({ f: () => 1, g: () => 2 });
  rules.layer("f", { id: "a", order: 1, file: "x.js", note: "test" }, n => n);
  rules.layer("g", { id: "b", order: 1 }, n => n);
  assert.deepEqual([...rules.verify()], []);
  env.g = () => 3;
  assert.deepEqual([...rules.verify()], ["g : la fonction globale a été remplacée hors du registre."]);
  const d = rules.describe(true);
  assert.equal(d.f[0].file, "x.js");
  assert.match(d.f[0].source, /n => n/);
});
