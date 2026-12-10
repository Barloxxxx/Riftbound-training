"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { readPage, readWorker } = require("./_page");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/CombatEngine.js"), "utf8");
const sandbox = { window: {}, TypeError, Set };
vm.runInNewContext(source, sandbox, { filename: "CombatEngine.js" });
const factory = sandbox.window.RiftboundCombatEngine;

let unitId = 0;
function unit(key, owner, might = 2, extra = {}) {
  return { uid: `${owner}-${key}-${++unitId}`, k: key, owner, might, dmg: 0, stun: false, tmp: {}, ...extra };
}

function setup(options = {}) {
  const state = options.state || {
    P: { base: [], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Nord", key: "plaine", ctrl: null, units: [] }],
    combat: null, prio: null, active: "P", st: { lost: 0, killed: 0, att: 0, attWon: 0, attLost: 0, attBounce: 0, def: 0, defWon: 0, defLost: 0 }
  };
  const calls = { logs: [], render: 0, clear: [], deaths: 0, control: [], draws: [], flush: 0, hooks: [], stuns: [], options: [] };
  const definitions = options.cards || {};
  const engine = factory.create({
    getState: () => state,
    cards: definitions,
    enemy: side => side === "P" ? "O" : "P",
    cardName: key => definitions[key]?.name || key,
    unitsOf: side => [...state[side].base, ...state.bfs.flatMap(bf => bf.units)].filter(item => item.owner === side),
    bfOf: item => state.bfs.findIndex(bf => bf.units.includes(item)),
    chooseUnit: async (_side, choice) => { calls.options.push(choice); return options.chooseUnit ? options.chooseUnit(choice) : null; },
    chooseOption: async (_side, choice) => { calls.options.push(choice); return options.chooseOption ? options.chooseOption(choice) : false; },
    stunBy: (_side, item) => { item.stun = true; calls.stuns.push(item); },
    kennenStun: async (...args) => { calls.kennen = args; },
    removeUnit: item => { for (const list of [state.P.base, state.O.base, ...state.bfs.map(bf => bf.units)]) { const index = list.indexOf(item); if (index >= 0) list.splice(index, 1); } },
    strongestOf: list => [...list].sort((a, b) => b.might - a.might)[0],
    attackHooks: async (...args) => { calls.hooks.push(args); if (options.attackHooks) await options.attackHooks(...args); },
    hasTank: item => !!item.tank,
    might: (item, attacker) => item.might + (attacker && item.assault ? item.assault : 0),
    immune: item => !!item.immune,
    applyDeaths: () => { calls.deaths++; if (options.applyDeaths) options.applyDeaths(state); },
    assign: (...args) => engine.assign(...args),
    stats: () => options.stats === false ? null : state.st,
    updateControl: async index => { calls.control.push(index); const bf = state.bfs[index]; const sides = new Set(bf.units.map(item => item.owner)); if (sides.size === 1) bf.ctrl = [...sides][0]; },
    draw: (...args) => calls.draws.push(args),
    flushLater: async () => { calls.flush++; },
    clearHistory: reason => calls.clear.push(reason),
    log: (...args) => calls.logs.push(args),
    render: () => { calls.render++; }
  });
  return { engine, state, calls };
}

test("publie une factory et des opérations immuables", () => {
  const { engine } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(engine), true);
});

test("valide les dépendances du moteur", () => {
  assert.throws(() => factory.create({}), /getState/);
});

test("sépare attaquants et défenseurs du champ courant", () => {
  const { engine, state } = setup();
  const attacker = unit("a", "P"), defender = unit("d", "O");
  state.bfs[0].units.push(attacker, defender);
  state.combat = { b: 0, att: "P" };
  const sides = engine.combatSides(0);
  assert.deepEqual(sides.att, [attacker]);
  assert.deepEqual(sides.def, [defender]);
});

test("déclenche les capacités d'attaque, les hooks et le bonus fortifié", async () => {
  const vi = unit("vi", "P"), kennen = unit("kennen", "P"), azir = unit("azirS", "P");
  const defender = unit("target", "O"), token = unit("token", "P");
  const definitions = { vi: {}, kennen: {}, azirS: {}, target: {}, token: { token: true } };
  const state = {
    P: { base: [token], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Fort", key: "fortified", ctrl: "P", units: [vi, kennen, azir, defender] }],
    combat: null, prio: null, active: "P", st: {}
  };
  const { engine, calls } = setup({
    state, cards: definitions,
    chooseUnit: choice => choice.prompt.startsWith("Vi") ? defender : defender,
    chooseOption: choice => (choice.options || []).some(o => o.value === "all") ? "all" : true
  });
  const response = await engine.startCombat(0, "P");
  assert.deepEqual(calls.clear, ["un combat a eu lieu"]);
  assert.equal(state.combat.b, 0);
  assert.equal(state.combat.att, "P");
  assert.equal(state.prio, "P");
  assert.equal(defender.stun, true);
  assert.equal(defender.tmp.shield, 2);
  assert.equal(defender.tmp.fortSh, 2);
  assert.equal(state.bfs[0].units.includes(token), true);
  assert.equal(state.P.base.includes(token), false);
  assert.equal(calls.kennen.length, 3);
  assert.equal(calls.hooks.length, 1);
  assert.equal(calls.render, 2);
  assert.match(calls.logs[0][0], /Combat sur Fort/);
  let completed = false;
  response.done.then(() => { completed = true; });
  state.combat.done();
  await response.done;
  assert.equal(completed, true);
});

test("répartit les dégâts dans l'ordre des tanks, de la ligne avant et de la résistance", () => {
  const front = unit("front", "O", 2), back = unit("back", "O", 5, { backline: true });
  const tank = unit("tank", "O", 4, { tank: true });
  const { engine } = setup({ cards: { front: {}, back: { backline: true }, tank: {} } });
  engine.assign(5, [back, front, tank], false);
  assert.equal(tank.dmg, 4);
  assert.equal(front.dmg, 1);
  assert.equal(back.dmg, 0);
});

test("les dégâts doublés et Elder Dragon conservent leurs règles d'assignation", () => {
  const doubled = unit("doubled", "O", 4, { tmp: { double: true } });
  const player = unit("player", "P", 6);
  const dragon = unit("u118", "O", 5);
  const { engine, state } = setup({ cards: { doubled: {}, player: {}, u118: {} } });
  engine.assign(2, [doubled], false);
  assert.equal(doubled.dmg, 4);
  state.O.base.push(dragon);
  engine.assign(1, [player], false);
  assert.equal(player.dmg, 1);
});

test("simule les survivants en tenant compte des dégâts, du stun et des bonus", () => {
  const attacker = unit("a", "P", 4), defender = unit("d", "O", 3, { stun: true });
  const { engine, state } = setup({ cards: { a: {}, d: {} } });
  state.bfs[0].units.push(attacker, defender);
  state.combat = { b: 0, att: "P" };
  const base = engine.simulateH(0);
  assert.equal(base.attAlive, 1);
  assert.equal(base.defAlive, 0);
  const damaged = engine.simulateH(0, { dmg: { [attacker.uid]: 4 } });
  assert.equal(damaged.attAlive, 0);
  assert.equal(damaged.defAlive, 1);
  assert.equal(engine.goodFor("P", { attAlive: 1, defAlive: 0 }), true);
  assert.equal(engine.goodFor("O", { attAlive: 1, defAlive: 0 }), false);
});

test("résout le combat, attribue les statistiques et conquiert le champ", async () => {
  const attacker = unit("a", "P", 4), defender = unit("d", "O", 2);
  const state = {
    P: { base: [], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Nord", key: "plaine", ctrl: "O", units: [attacker, defender] }],
    combat: null, prio: "P", active: "P", st: { lost: 0, killed: 0, att: 0, attWon: 0, attLost: 0, attBounce: 0, def: 0, defWon: 0, defLost: 0 }
  };
  const { engine, calls } = setup({
    state, cards: { a: {}, d: {} },
    applyDeaths: game => { game.bfs[0].units = game.bfs[0].units.filter(item => item.dmg < item.might); }
  });
  let completed = false;
  state.combat = { b: 0, att: "P", done: () => { completed = true; } };
  await engine.resolveCombat();
  assert.equal(state.combat, null);
  assert.equal(attacker.dmg, 0);
  assert.equal(state.bfs[0].units.includes(attacker), true);
  assert.equal(state.bfs[0].units.includes(defender), false);
  assert.equal(state.bfs[0].ctrl, "P");
  assert.equal(state.st.att, 1);
  assert.equal(state.st.attWon, 1);
  assert.equal(state.st.killed, 1);
  assert.equal(calls.deaths, 1);
  assert.deepEqual(calls.control, [0]);
  assert.equal(calls.flush, 1);
  assert.equal(calls.render, 1);
  assert.equal(completed, true);
});

test("renvoie les attaquants en base quand les deux camps survivent", async () => {
  const attacker = unit("a", "P", 5), defender = unit("d", "O", 5);
  const state = {
    P: { base: [], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Nord", key: "plaine", ctrl: "P", units: [attacker, defender] }],
    combat: { b: 0, att: "P", done() {} }, prio: "P", active: "P", st: null
  };
  const { engine } = setup({ state, cards: { a: {}, d: {} }, stats: false });
  await engine.resolveCombat();
  assert.equal(state.P.base.includes(attacker), true);
  assert.equal(state.bfs[0].units.includes(attacker), false);
  assert.equal(state.bfs[0].units.includes(defender), true);
  assert.equal(state.combat, null);
});

test("applique Symbol of the Solari au retour des deux camps", async () => {
  const attacker = unit("a", "P", 5), defender = unit("d", "O", 5);
  const state = {
    P: { base: [], gear: [{ k: "o227" }] }, O: { base: [], gear: [] },
    bfs: [{ name: "Nord", key: "plaine", ctrl: "P", units: [attacker, defender] }],
    combat: { b: 0, att: "P", done() {} }, prio: "P", active: "P", st: null
  };
  const { engine, calls } = setup({ state, cards: { a: {}, d: {} }, stats: false });
  await engine.resolveCombat();
  assert.equal(state.P.base.includes(attacker), true);
  assert.equal(state.O.base.includes(defender), true);
  assert.equal(state.bfs[0].units.length, 0);
  assert.equal(state.bfs[0].ctrl, null);
  assert.equal(calls.logs.some(args => args[0].includes("Symbol of the Solari")), true);
});

test("Nidalee pioche après le combat avant le flush différé", async () => {
  const nidalee = unit("nidalee", "P", 5), enemy = unit("enemy", "O", 2);
  const state = {
    P: { base: [], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Nord", key: "plaine", ctrl: "P", units: [nidalee, enemy] }],
    combat: { b: 0, att: "P", done() {} }, prio: "P", active: "P", st: null
  };
  const { engine, calls } = setup({ state, cards: { nidalee: {}, enemy: {} }, stats: false,
    applyDeaths: game => { game.bfs[0].units = game.bfs[0].units.filter(item => item.dmg < item.might); } });
  await engine.resolveCombat();
  assert.deepEqual(calls.draws, [["P", true]]);
  assert.equal(calls.flush, 1);
});

test("les pages délèguent CombatEngine et le service worker le précharge", () => {
  const main = readPage("index.html");
  const training = readPage("riftbound-entrainement.html");
  assert.equal(training, main);
  assert.match(main, /RiftboundCombatEngine\.create\(/);
  assert.match(main, /APP_RUNTIME\.combat\.resolveCombat/);
  const worker = readWorker();
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/engine/CombatEngine.js"'));
});

test("Azir, Sovereign : le joueur choisit quels jetons le suivent", async () => {
  const azir = unit("azirS", "P"), t1 = unit("token", "P"), t2 = unit("token", "P"), defender = unit("target", "O");
  const state = {
    P: { base: [t1, t2], gear: [] }, O: { base: [], gear: [] },
    bfs: [{ name: "Champ", key: "x", ctrl: "O", units: [azir, defender] }],
    combat: null, prio: null, active: "P", st: {}
  };
  let asked = 0;
  const { engine } = setup({
    state, cards: { azirS: {}, target: {}, token: { token: true } },
    chooseOption: () => "pick",
    chooseUnit: choice => (choice.prompt.startsWith("Azir") ? (asked++ === 0 ? t2 : null) : null)
  });
  await engine.startCombat(0, "P");
  assert.equal(state.bfs[0].units.includes(t2), true, "le jeton choisi rejoint l'attaque");
  assert.equal(state.bfs[0].units.includes(t1), false, "l'autre jeton reste en base");
  assert.equal(state.P.base.includes(t1), true);
});
