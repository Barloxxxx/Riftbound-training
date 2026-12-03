"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { readPage, readWorker } = require("./_page");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/engine/CardEngine.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "CardEngine.js" });
const factory = sandbox.window.RiftboundCardEngine;

function setup(options = {}) {
  const state = options.state || {
    P: { hand: ["spell"], trash: [], base: [], gear: [], gearFree: [], played: 0, playedGear: false, champ: null },
    O: { hand: [], trash: [], base: [], gear: [], gearFree: [], played: 0, playedGear: false, champ: null },
    bfs: [{ name: "Nord", hidden: { k: "spell" } }, { name: "Sud" }],
    combat: null, pendingCombat: null, turnNo: 3, st: { hideFlip: 0, react: 0, ambush: 0 }
  };
  const calls = { order: [], paid: [], taken: [], logs: [], targets: [], options: [], puts: [], combats: [], maybeCombats: [], draws: [], renders: 0 };
  let nextId = 40;
  const cards = options.cards || { spell: { name: "Sort", type: "spell" }, gear: { name: "Équipement", type: "gear", dom: "F" }, unit: { name: "Unité", type: "unit", might: 2 } };
  const effects = options.effects || { spell: { run: async () => calls.order.push("effect") } };
  const engine = factory.create({
    getState: () => state,
    cards,
    effects,
    runEffect: (key, ...args) => effects[key].run(...args),
    runHook: (key, hook, ...args) => effects[key]?.[hook]?.(...args),
    stats: () => options.stats === false ? null : state.st,
    isRemote: side => !!options.remote && side === "O",
    fromHidden: (...args) => calls.order.push(["fromHidden", ...args]),
    pickTarget: async (...args) => { calls.order.push("pickTarget"); return options.pickTarget ? options.pickTarget(...args) : null; },
    targetFilter: (...args) => { calls.order.push("targetFilter"); return options.targetFilter ? options.targetFilter(...args) : (() => true); },
    chooseUnit: async (...args) => { calls.order.push("chooseUnit"); return options.chooseUnit ? options.chooseUnit(...args) : null; },
    render: () => { calls.renders++; calls.order.push("render"); },
    toast: message => calls.order.push(["toast", message]),
    spellCost: (...args) => { calls.order.push("spellCost"); calls.spellCostArgs = args; return { e: 1, p: {} }; },
    costOf: (...args) => { calls.order.push("costOf"); calls.costArgs = args; return { e: 1, p: {} }; },
    pay: async (...args) => { calls.order.push("pay"); calls.paid.push(args); return options.pay ? options.pay(...args) : true; },
    takeCard: (...args) => { calls.order.push("takeCard"); calls.taken.push(args); },
    log: (...args) => { calls.order.push("log"); calls.logs.push(args); },
    counterWindow: async (...args) => { calls.order.push("counterWindow"); return options.counterWindow ? options.counterWindow(...args) : false; },
    preSpell: (...args) => { calls.order.push("preSpell"); calls.preSpell?.(...args); },
    locate: uid => { calls.order.push("locate"); return options.locate ? options.locate(uid) : { uid }; },
    afterPlayed: (...args) => { calls.order.push("afterPlayed"); calls.afterPlayed?.(...args); },
    checkDeaths: () => calls.order.push("checkDeaths"),
    postSpell: async (...args) => { calls.order.push("postSpell"); calls.postSpell?.(...args); },
    flushLater: async () => calls.order.push("flushLater"),
    spendBuffCost: async () => options.spendBuff !== false,
    altCost: async (...args) => { calls.order.push("altCost"); return options.altCost ? options.altCost(...args) : true; },
    nextId: () => ++nextId,
    cardName: key => cards[key]?.name || key,
    powerLabel: domain => domain === "F" ? "Furie" : domain,
    putUnit: async (...args) => { calls.order.push("putUnit"); calls.puts.push(args); if (options.putUnit) await options.putUnit(...args); },
    beginCombat: async (...args) => { calls.order.push("beginCombat"); calls.combats.push(args); },
    maybeCombat: async (...args) => { calls.order.push("maybeCombat"); calls.maybeCombats.push(args); },
    canPay: (...args) => options.canPay ? options.canPay(...args) : true,
    chooseOption: async (...args) => { calls.order.push("chooseOption"); return options.chooseOption ? options.chooseOption(...args) : false; },
    equipSide: async (...args) => { calls.order.push("equipSide"); calls.sideEquip = args; },
    equipPlayer: async (...args) => { calls.order.push("equipPlayer"); calls.playerEquip = args; },
    pickEquipOption: async (...args) => { calls.order.push("pickEquipOption"); calls.equipOptions = args; return options.pickEquipOption ? options.pickEquipOption(...args) : false; },
    aiEquip: async () => calls.order.push("aiEquip"),
    unitsOf: side => options.units ? options.units(side) : state[side].base,
    bfOf: item => options.bfOf ? options.bfOf(item) : -1,
    strongestOf: list => options.strongestOf ? options.strongestOf(list) : list[0]
  });
  return { engine, state, calls };
}

test("publie une factory et un moteur immuables", () => {
  const { engine } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(engine), true);
});

test("valide les dépendances obligatoires", () => {
  assert.throws(() => factory.create({}), /getState/);
});

test("joue un sort dans l'ordre historique des hooks", async () => {
  const target = { uid: 8, k: "unit", owner: "O" };
  const { engine, state, calls } = setup({
    cards: { spell: { name: "Sort", type: "spell", preCost: async (_side, check) => { calls.order.push(check ? "checkCost" : "applyCost"); return true; } }, unit: { name: "Unité", type: "unit" } },
    effects: { spell: { tg: [{ prompt: "Cible ?" }], run: async () => calls.order.push("effect") } },
    pickTarget: () => target
  });
  state.combat = { b: 0 };
  const result = await engine.playCard("P", "spell", { from: "hand", ambush: 0 });
  assert.equal(result, true);
  assert.equal(state.st.react, 1);
  assert.equal(state.st.ambush, 1);
  assert.equal(calls.paid.length, 1);
  assert.equal(calls.paid[0][1].e, 1);
  assert.deepEqual(calls.taken[0], ["P", "spell", { from: "hand", ambush: 0 }]);
  assert.equal(calls.logs[0][0], "Tu joues Sort sur Unité.");
  assert.equal(calls.order.indexOf("counterWindow") < calls.order.indexOf("preSpell"), true);
  assert.equal(calls.order.indexOf("effect") < calls.order.indexOf("afterPlayed"), true);
  assert.equal(calls.order.indexOf("postSpell") < calls.order.indexOf("flushLater"), true);
  assert.deepEqual(calls.order.filter(x => x === "render"), ["render"]);
});

test("annule un sort si une cible obligatoire manque", async () => {
  const { engine, calls } = setup({ effects: { spell: { tg: [{ prompt: "Cible ?" }], run() {} } } });
  assert.equal(await engine.playCard("P", "spell"), false);
  assert.equal(calls.paid.length, 0);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.renders, 1);
});

test("un sort contré est défaussé sans résoudre ses effets", async () => {
  const { engine, state, calls } = setup({ counterWindow: () => true });
  assert.equal(await engine.playCard("P", "spell"), true);
  assert.deepEqual(state.P.trash, ["spell"]);
  assert.equal(state.P.played, 1);
  assert.equal(calls.order.includes("effect"), false);
  assert.equal(calls.order.includes("afterPlayed"), false);
  assert.equal(calls.order.includes("postSpell"), false);
});

test("respecte les coûts supplémentaires et ne consomme pas la carte si le paiement échoue", async () => {
  const { engine, calls } = setup({
    cards: { spell: { name: "Sort", type: "spell", preCost: async (_side, check) => { calls.order.push(check ? "checkCost" : "applyCost"); return check; } } },
    pay: () => false
  });
  assert.equal(await engine.playCard("P", "spell"), false);
  assert.equal(calls.order.includes("checkCost"), true);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.renders, 1);
});

test("joue un équipement non attaché et déclenche son hook", async () => {
  const { engine, state, calls } = setup({
    cards: { gear: { name: "Relique", type: "gear", dom: "F", entersExhausted: true } },
    effects: { gear: { onPlayGear: async gear => calls.order.push(["onPlayGear", gear]) } }
  });
  assert.equal(await engine.playCard("P", "gear"), true);
  assert.equal(state.P.gear.length, 1);
  assert.equal(state.P.gear[0].gid, 41);
  assert.equal(state.P.gear[0].k, "gear");
  assert.equal(state.P.gear[0].ready, false);
  assert.equal(state.P.playedGear, true);
  assert.equal(calls.order.some(x => Array.isArray(x) && x[0] === "onPlayGear"), true);
  assert.equal(calls.order.findIndex(x => Array.isArray(x) && x[0] === "onPlayGear") < calls.order.indexOf("afterPlayed"), true);
  assert.equal(calls.order.includes("checkDeaths"), true);
  assert.equal(calls.order.includes("flushLater"), true);
});

test("propose l'équipement immédiat avec les choix et le coût attendus", async () => {
  const state = {
    P: { hand: ["gear"], trash: [], base: [{ uid: 1 }], gearFree: [], played: 0, playedGear: false, champ: null },
    O: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false, champ: null },
    gear: [], bfs: [], combat: null, pendingCombat: null, turnNo: 3, st: {}
  };
  const { engine, calls } = setup({ state, cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } }, pickEquipOption: () => true });
  assert.equal(await engine.playCard("P", "gear"), true);
  assert.deepEqual(state.P.gearFree, ["gear"]);
  assert.equal(calls.equipOptions[2].length, 2);
  assert.equal(calls.equipOptions[2][0].value, true);
  assert.equal(calls.equipOptions[2][1].value, false);
  assert.deepEqual(calls.playerEquip, [0]);
});

test("attache gratuitement Edge of Night révélée face cachée", async () => {
  const target = { uid: 3, k: "unit", owner: "P", gear: [] };
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false, champ: null },
    O: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false, champ: null },
    gear: [], bfs: [{ name: "Nord", units: [target] }], combat: null, pendingCombat: null, turnNo: 5, st: {}
  };
  const { engine, calls } = setup({ state, cards: { edge: { name: "Edge of Night", type: "gear", equip: true, dom: "F" } }, chooseUnit: () => target, bfOf: () => 0 });
  assert.equal(await engine.playCard("P", "edge", { from: "hidden", bf: 0 }), true);
  assert.equal(target.gear.length, 1);
  assert.equal(target.gear[0].k, "edge");
  assert.equal(target.gear[0].turn, 5);
  assert.deepEqual(state.P.gearFree, []);
  assert.equal(calls.order[0][0], "fromHidden");
});

test("pose une unité et démarre un combat en attente", async () => {
  const state = {
    P: { hand: ["unit"], trash: [], base: [], gearFree: [], played: 0, playedGear: false, champ: null },
    O: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false, champ: null },
    gear: [], bfs: [{ name: "Nord" }], combat: null, pendingCombat: { b: 0, att: "P" }, turnNo: 4, st: {}
  };
  const { engine, calls } = setup({ state, putUnit: (side, key, where) => { calls.putLocation = where; } });
  assert.equal(await engine.playCard("P", "unit", { at: 0, acc: true }), true);
  assert.equal(calls.putLocation.where, 0);
  assert.equal(calls.putLocation.ready, true);
  assert.deepEqual(calls.combats, [[0, "P"]]);
  assert.equal(state.pendingCombat, null);
  assert.equal(calls.maybeCombats.length, 0);
});

test("conserve le combat automatique et le rejeu de carte dans la main", async () => {
  const { engine, calls } = setup();
  await engine.playCard("P", "unit", { ambush: 0 });
  assert.deepEqual(calls.maybeCombats, [[0, "P"]]);
  assert.equal(calls.order.includes("beginCombat"), false);
});

test("délègue la sélection des cibles au joueur distant avec le filtre et le contexte", async () => {
  const target = { uid: 11, k: "unit", owner: "P" };
  const { engine, calls } = setup({
    remote: true,
    effects: { spell: { tg: [{ prompt: "Choisis une cible" }], run: async () => calls.order.push("effect") } },
    chooseUnit: (_side, config) => { calls.remoteFilter = config.filter; return target; }
  });
  assert.equal(await engine.playCard("O", "spell", { from: "hidden", bf: 1 }), true);
  assert.equal(typeof calls.remoteFilter, "function");
  assert.equal(calls.order.includes("pickTarget"), false);
  assert.equal(calls.order.includes("effect"), true);
  assert.equal(calls.order.some(entry => Array.isArray(entry) && entry[0] === "fromHidden"), true);
});

test("garde les cibles reçues du bot sans ouvrir une sélection interactive", async () => {
  const target = { uid: 12, k: "unit", owner: "O" };
  const { engine, calls } = setup({
    effects: { spell: { tg: [{ prompt: "Cible" }], run: async (...args) => { calls.effectArgs = args; } } }
  });
  assert.equal(await engine.playCard("O", "spell", { T: [target] }), true);
  assert.deepEqual(calls.effectArgs[1], [target]);
  assert.equal(calls.order.includes("pickTarget"), false);
  assert.equal(calls.order.includes("chooseUnit"), false);
});

test("signale une cible devenue invalide et termine les hooks après le sort", async () => {
  const { engine, calls } = setup({
    effects: { spell: { tg: [{ prompt: "Cible" }], run: async () => calls.order.push("effect") } },
    pickTarget: () => ({ uid: 99, k: "unit" }),
    locate: () => null
  });
  assert.equal(await engine.playCard("P", "spell"), true);
  assert.equal(calls.order.includes("effect"), false);
  assert.equal(calls.order.includes("preSpell"), true);
  assert.equal(calls.order.includes("afterPlayed"), true);
  assert.equal(calls.logs.some(args => args[0].includes("n'a plus de cible valide")), true);
});

test("ne défausse pas un sort banni après sa résolution", async () => {
  const state = { P: { hand: ["spell"], trash: [], played: 0 }, O: { trash: [] }, bfs: [], st: {} };
  const { engine } = setup({ state, cards: { spell: { name: "Sort", type: "spell", banish: true } } });
  assert.equal(await engine.playCard("P", "spell"), true);
  assert.deepEqual(state.P.trash, []);
});

test("annule un sort refusé au contrôle du coût additionnel", async () => {
  const { engine, calls } = setup({
    cards: { spell: { name: "Sort", type: "spell", preCost: async (_side, check) => check ? false : true } }
  });
  assert.equal(await engine.playCard("P", "spell"), false);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.paid.length, 0);
  assert.equal(calls.order.some(x => Array.isArray(x) && x[0] === "toast"), true);
});

test("annule le coût additionnel après paiement sans consommer la carte", async () => {
  const { engine, calls } = setup({
    cards: { spell: { name: "Sort", type: "spell", preCost: async (_side, check) => check } }
  });
  assert.equal(await engine.playCard("P", "spell"), false);
  assert.equal(calls.paid.length, 1);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.order.includes("counterWindow"), false);
});

test("ne résout pas un sort si la dépense de buff échoue", async () => {
  const { engine, calls } = setup({ spendBuff: false });
  assert.equal(await engine.playCard("P", "spell", { spendBuff: true }), false);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.order.includes("effect"), false);
  assert.equal(calls.renders, 1);
});

test("ne consomme pas une unité si le paiement échoue", async () => {
  const { engine, calls } = setup({ pay: () => false });
  assert.equal(await engine.playCard("P", "unit", { acc: true, extraF: true, extra: true, alt: "special" }), false);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.puts.length, 0);
  assert.equal(calls.costArgs[2].free, false);
  assert.equal(calls.costArgs[2].acc, true);
  assert.equal(calls.costArgs[2].extraF, true);
  assert.equal(calls.costArgs[2].alt, "special");
});

test("arrête une unité dont le coût additionnel échoue après paiement", async () => {
  const { engine, calls } = setup({
    cards: { unit: { name: "Unité", type: "unit", preCost: async (_side, check) => check } }
  });
  assert.equal(await engine.playCard("P", "unit"), false);
  assert.equal(calls.paid.length, 1);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.puts.length, 0);
});

test("ne place pas une unité si son coût alternatif est refusé", async () => {
  const { engine, calls } = setup({ altCost: () => false });
  assert.equal(await engine.playCard("P", "unit", { alt: "discard" }), false);
  assert.equal(calls.paid.length, 1);
  assert.equal(calls.order.includes("altCost"), true);
  assert.equal(calls.taken.length, 0);
  assert.equal(calls.puts.length, 0);
});

test("transmet les données de pose cachée et de coût alternatif à putUnit", async () => {
  const { engine, calls } = setup();
  assert.equal(await engine.playCard("P", "unit", { from: "hidden", bf: 1, extraF: true, extra: true, alt: "discard" }), true);
  assert.equal(calls.puts[0][2].where, 1);
  assert.equal(calls.puts[0][2].ready, false);
  assert.equal(calls.puts[0][2].fromHidden, true);
  assert.equal(calls.puts[0][2].extraF, true);
  assert.equal(calls.costArgs[2].free, true);
  assert.equal(calls.order[0][0], "fromHidden");
});

test("un équipement posé échoue sans mutation si le paiement est refusé", async () => {
  const { engine, state, calls } = setup({ pay: () => false });
  assert.equal(await engine.playCard("P", "gear"), false);
  assert.equal(state.P.gear.length, 0);
  assert.equal(state.P.playedGear, false);
  assert.equal(calls.taken.length, 0);
});

test("laisse le joueur distant choisir de différer l'équipement", async () => {
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    O: { hand: ["gear"], trash: [], base: [{ uid: 1 }], gearFree: [], played: 0, playedGear: false },
    bfs: [], gear: [], st: {}
  };
  const { engine, calls } = setup({
    state, remote: true,
    cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } },
    canPay: () => true, chooseOption: () => false
  });
  assert.equal(await engine.playCard("O", "gear"), true);
  assert.deepEqual(state.O.gearFree, ["gear"]);
  assert.equal(calls.order.includes("chooseOption"), true);
  assert.equal(calls.order.includes("equipSide"), false);
});

test("équipe immédiatement un matériel accepté par le joueur distant", async () => {
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    O: { hand: ["gear"], trash: [], base: [{ uid: 1 }], gearFree: [], played: 0, playedGear: false },
    bfs: [], gear: [], st: {}
  };
  const { engine, calls } = setup({
    state, remote: true,
    cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } },
    canPay: () => true, chooseOption: () => true
  });
  assert.equal(await engine.playCard("O", "gear"), true);
  assert.equal(calls.order.includes("equipSide"), true);
  assert.deepEqual(calls.sideEquip, ["O", 0]);
});

test("confie l'équipement du bot au hook d'intelligence artificielle", async () => {
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    O: { hand: ["gear"], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    bfs: [], gear: [], st: {}
  };
  const { engine, calls } = setup({ state, cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } } });
  assert.equal(await engine.playCard("O", "gear"), true);
  assert.deepEqual(state.O.gearFree, ["gear"]);
  assert.equal(calls.order.includes("aiEquip"), true);
});

test("garde Edge of Night dans la réserve si aucune unité ne peut la recevoir", async () => {
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    O: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    bfs: [], gear: [], turnNo: 8, st: {}
  };
  const { engine } = setup({ state, cards: { edge: { name: "Edge of Night", type: "gear", equip: true } } });
  assert.equal(await engine.playCard("P", "edge", { from: "hidden", bf: 0 }), true);
  assert.deepEqual(state.P.gearFree, ["edge"]);
});

test("n'exécute pas le hook d'un équipement attachable", async () => {
  const { engine, calls } = setup({
    cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } },
    effects: { gear: { onPlayGear: async () => calls.order.push("onPlayGear") } }
  });
  assert.equal(await engine.playCard("P", "gear"), true);
  assert.equal(calls.order.includes("onPlayGear"), false);
});

test("transmet le coût alternatif accepté avant de retirer et poser l'unité", async () => {
  const { engine, calls } = setup({
    altCost: async (...args) => { calls.altArgs = args; return true; }
  });
  assert.equal(await engine.playCard("P", "unit", { alt: "discard" }), true);
  assert.deepEqual(calls.altArgs, ["P", "unit", "discard"]);
  assert.equal(calls.order.indexOf("altCost") < calls.order.indexOf("takeCard"), true);
  assert.equal(calls.puts.length, 1);
});

test("incrémente les compteurs de révélation et de réaction sur leurs parcours", async () => {
  const { engine, state } = setup();
  state.combat = { b: 0 };
  await engine.playCard("P", "spell", { from: "hidden", bf: 0, ambush: 0 });
  assert.equal(state.st.hideFlip, 1);
  assert.equal(state.st.react, 0);
  assert.equal(state.st.ambush, 1);
  await engine.playCard("P", "spell");
  assert.equal(state.st.react, 1);
});

test("place une unité sans champ dans la base avec état épuisé par défaut", async () => {
  const { engine, calls } = setup();
  assert.equal(await engine.playCard("P", "unit"), true);
  assert.equal(calls.puts[0][2].where, -1);
  assert.equal(calls.puts[0][2].ready, false);
  assert.equal(calls.maybeCombats.length, 0);
});

test("ne propose pas d'équiper à distance lorsque le joueur n'a aucune unité", async () => {
  const state = {
    P: { hand: [], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    O: { hand: ["gear"], trash: [], base: [], gearFree: [], played: 0, playedGear: false },
    bfs: [], gear: [], st: {}
  };
  const { engine, calls } = setup({
    state, remote: true,
    cards: { gear: { name: "Relique", type: "gear", equip: true, dom: "F" } },
    canPay: () => true
  });
  assert.equal(await engine.playCard("O", "gear"), true);
  assert.deepEqual(state.O.gearFree, ["gear"]);
  assert.equal(calls.order.includes("chooseOption"), false);
});

test("applique le coût d'un équipement non attachable sans afficher le choix d'équipement", async () => {
  const { engine, state, calls } = setup({
    cards: { gear: { name: "Relique", type: "gear", entersExhausted: true } }
  });
  assert.equal(await engine.playCard("P", "gear", { from: "hidden" }), true);
  assert.equal(state.P.gear[0].ready, false);
  assert.equal(calls.costArgs[2].free, true);
  assert.equal(calls.order.includes("pickEquipOption"), false);
  assert.equal(calls.order.includes("flushLater"), true);
});

test("les deux pages délèguent CardEngine et le service worker le précharge", () => {
  const main = readPage("index.html");
  const training = readPage("riftbound-entrainement.html");
  assert.equal(training, main);
  assert.match(main, /RiftboundCardEngine\.create\(/);
  assert.match(main, /APP_RUNTIME\.cards\.playCard\(s,k,o\)/);
  assert.match(main, /async function playCard\(s,k,o=\{\}\)\{return APP_RUNTIME\.cards\.playCard\(s,k,o\);\}/);
  // les extensions ajoutent leurs couches à playCard par le registre des règles (phase 4a)
  assert.match(main, /RULES\.layer\("playCard",\{id:"[\w-]+:\d+",order:\d+/);
  const worker = readWorker();
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/engine/CardEngine.js"'));
});
