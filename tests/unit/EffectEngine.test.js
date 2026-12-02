"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/EffectEngine.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "EffectEngine.js" });
const factory = sandbox.window.RiftboundEffectEngine;

function setup(options = {}) {
  const effects = options.effects || {};
  const units = options.units || [];
  const engine = factory.create({
    effects,
    allUnits: () => units,
    bfOf: unit => options.battlefields ? options.battlefields.get(unit.uid) ?? -1 : unit.bf ?? -1
  });
  return { engine, effects, units };
}

function unit(uid, owner, bf = -1) { return { uid, owner, bf }; }

test("publie une factory et une API immuables sur le registre fourni", () => {
  const effects = { cleave: { run() {} } };
  const { engine } = setup({ effects });
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(engine), true);
  assert.equal(engine.get("cleave"), effects.cleave);
});

test("valide les dépendances requises", () => {
  assert.throws(() => factory.create({}), /effects/);
});

test("applique les filtres friendly, enemy, champ, même champ et notSame", () => {
  const ally = unit(1, "P", 0), enemy = unit(2, "O", 0), elsewhere = unit(3, "O", 1), base = unit(4, "O");
  const { engine, units } = setup({ units: [ally, enemy, elsewhere, base] });
  const matches = (spec, picks = [], context = null) => units.filter(engine.targetFilter(spec, "P", picks, context));
  assert.deepEqual(matches({ who: "friendly" }).map(x => x.uid), [1]);
  assert.deepEqual(matches({ who: "enemy" }).map(x => x.uid), [2, 3, 4]);
  assert.deepEqual(matches({ at: "bf" }).map(x => x.uid), [1, 2, 3]);
  assert.deepEqual(matches({ at: "same" }, [ally]).map(x => x.uid), [1, 2]);
  assert.deepEqual(matches({ notSame: true }, [ally]).map(x => x.uid), [2, 3, 4]);
  assert.deepEqual(matches({}, [], { bf: 1 }).map(x => x.uid), [3]);
});

test("hasTargets utilise le filtre de la page enveloppé par les extensions", () => {
  // Comme vendetta.js / tricky.js : le filtre de la page ajoute des restrictions (protection, filterP).
  const ally = unit(1, "P", 0), enemy = unit(2, "O", 0);
  const effects = { exec: { tg: [{ who: "friendly" }, { who: "enemy" }] } };
  let protectedEnemy = true;
  const engine = factory.create({
    effects, allUnits: () => [ally, enemy], bfOf: u => u.bf,
    targetFilter: (spec, side, picks, ctx) => {
      const base = engine.targetFilter(spec, side, picks, ctx);
      return u => base(u) && !(protectedEnemy && u === enemy);
    }
  });
  assert.equal(engine.hasTargets("exec", "P", {}), false);
  protectedEnemy = false;
  assert.equal(engine.hasTargets("exec", "P", {}), true);
});

test("vérifie les cibles multiples et les effets sans ciblage", () => {
  const ally = unit(1, "P", 0), enemy = unit(2, "O", 0), elsewhere = unit(3, "O", 1);
  const { engine } = setup({
    units: [ally, enemy, elsewhere],
    effects: {
      noTarget: { run() {} },
      single: { tg: [{ who: "enemy", at: "bf" }] },
      pair: { tg: [{ who: "friendly" }, { who: "enemy", notSame: true }] },
      impossible: { tg: [{ who: "enemy", at: "same" }, { who: "enemy", at: "same", notSame: true }] }
    }
  });
  assert.equal(engine.hasTargets("missing", "P", null), true);
  assert.equal(engine.hasTargets("noTarget", "P", null), true);
  assert.equal(engine.hasTargets("single", "P", null), true);
  assert.equal(engine.hasTargets("pair", "P", null), true);
  assert.equal(engine.hasTargets("impossible", "P", null), false);
  assert.equal(engine.hasTargets("single", "P", { bf: 8 }), false);
});

test("exécute un effet avec ses arguments et retourne sa promesse", async () => {
  const calls = [];
  const { engine } = setup({ effects: { spell: { run: async (...args) => { calls.push(args); return "résolu"; } } } });
  const targets = [{ uid: 7 }], context = { fromHidden: true };
  const result = await engine.run("spell", "P", targets, context);
  assert.equal(result, "résolu");
  assert.deepEqual(calls[0], ["P", targets, context]);
});

test("exécute les hooks optionnels uniquement lorsqu'ils existent", async () => {
  const calls = [];
  const { engine } = setup({ effects: { unit: { onPlay: async (...args) => { calls.push(args); } } } });
  assert.equal(engine.hasHook("unit", "onPlay"), true);
  assert.equal(engine.hasHook("unit", "onDeath"), false);
  await engine.runHook("unit", "onPlay", { uid: 2 }, "P", { fromHidden: false });
  assert.equal(engine.runHook("missing", "onPlay"), undefined);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], "P");
});

test("exécute une action imbriquée d'équipement et laisse les absences sans effet", async () => {
  const calls = [];
  const { engine } = setup({ effects: { relic: { gact: { run: async (...args) => calls.push(args) } } } });
  const gear = { gid: 3 }, side = "P";
  await engine.runAction("relic", "gact.run", gear, side);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], gear);
  assert.equal(calls[0][1], side);
  assert.equal(engine.runAction("relic", "missing.run"), undefined);
});

test("enregistre et remplace des effets dans le même registre mutable", () => {
  const { engine, effects } = setup();
  const first = { run() {} }, second = { hyp() {} };
  assert.equal(engine.register("new", first), first);
  assert.equal(engine.get("new"), first);
  assert.equal(engine.has("new"), true);
  assert.equal(engine.register("new", second), second);
  assert.equal(effects.new, second);
  assert.equal(engine.get("new"), second);
  assert.equal(engine.keys().includes("new"), true);
});

test("les pages délèguent les effets et le service worker précharge le moteur", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundEffectEngine\.create\(/);
  assert.match(main, /APP_RUNTIME\.effects\.targetFilter/);
  assert.match(main, /APP_RUNTIME\.effects\.hasTargets/);
  assert.match(main, /APP_RUNTIME\.effects\.run\(/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/engine/EffectEngine.js"'));
});
