"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { readPage, readWorker } = require("./_page");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/GameRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "GameRenderer.js" });
const factory = sandbox.window.RiftboundGameRenderer;

function setup(options = {}) {
  const calls = [];
  const selectors = new Map();
  const elements = new Map();
  const rendered = [];
  const history = { count: 2, lastLabel: "Carte jouée" };
  const gameOverModal = { classList: { contains: name => name === "show" && !!options.modalShown },
    querySelector: () => options.staleModal ? {} : null };
  for (const id of ["endturn", "undo", "azirAct", "modal", "again", "pick"]) {
    elements.set(id, id === "azirAct" && options.noLegendAction ? null : id === "modal" ? gameOverModal : { style: {}, dataset: {} });
  }
  const views = Object.fromEntries([
    "status", "opponent", "baseZones", "resources", "battlefields", "player",
    "targetPrompt", "combatPanel", "activityFeed"
  ].map(name => [name, { render(state) { calls.push(`view:${name}`); rendered.push(state); } }]));
  let online = !!options.online;
  const deps = {
    getElement(id) {
      calls.push(`get:${id}`);
      if (!elements.has(id)) elements.set(id, { style: {}, dataset: {} });
      return elements.get(id);
    },
    queryAll(selector) { calls.push(`query:${selector}`); return selectors.get(selector) || []; },
    normalizeControl() { calls.push("normalize"); }, views,
    mainAllowed: () => options.mainAllowed !== false,
    canUndo: () => options.canUndo !== false, history,
    clickUnit: id => calls.push(`unit:${id}`), clickCard: (...args) => calls.push(`card:${args.join(":")}`),
    moveSelection: id => calls.push(`move:${id}`), render: () => calls.push("render:again"),
    clickHidden: id => calls.push(`hidden:${id}`), toast: message => calls.push(`toast:${message}`),
    runPlayer: (action, label) => { calls.push(`run:${label}`); action(); },
    equip: id => calls.push(`equip:${id}`), empower: id => calls.push(`empower:${id}`),
    activateLegend: () => calls.push("legend"), isOnline: () => online,
    showNetworkEnd: () => calls.push("network:end"), openModal: html => { calls.push("open:modal"); elements.get("modal").html = html; },
    reviewHTML: () => "<section>review</section>", decks: { opponent: { title: "Deck adverse" } },
    closeModal: () => calls.push("close:modal"), newGame: (...args) => calls.push(`new:${args.join(":")}`),
    showDeckPicker: () => calls.push("deck:picker")
  };
  const renderer = factory.create(deps);
  function add(selector, element) { selectors.set(selector, [...(selectors.get(selector) || []), element]); return element; }
  return { renderer, calls, selectors, elements, views, history, add, setOnline(value) { online = value; } };
}

function game(overrides = {}) {
  return {
    P: { score: 2, deckKey: "player" }, O: { score: 1, deckKey: "opponent" },
    choose: null, pay: null, busy: false, over: false, shownEnd: false,
    undoWhy: null, winner: "P", bfs: [{ hidden: { owner: "P" } }],
    ...overrides
  };
}

test("publie une factory et un coordinateur immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide les dépendances requises", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /queryAll/);
});

test("ne produit aucun effet si la partie n'existe pas", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
});

test("normalise puis rend les vues dans l'ordre historique", () => {
  const { renderer, calls } = setup();
  const state = game();
  renderer.render(state);
  assert.deepEqual(calls.slice(0, 10), [
    "normalize", "view:status", "view:opponent", "view:baseZones", "view:resources",
    "view:battlefields", "view:player", "view:targetPrompt", "view:combatPanel", "get:endturn"
  ]);
  assert.ok(calls.indexOf("view:activityFeed") < calls.indexOf("query:[data-u]"));
});

test("met à jour le bouton de fin de tour selon l'état d'action", () => {
  const { renderer, elements } = setup();
  const endturn = elements.get("endturn");
  renderer.render(game());
  assert.equal(endturn.disabled, false);
  renderer.render(game({ busy: true }));
  assert.equal(endturn.disabled, true);
  renderer.render(game({ choose: {} }));
  assert.equal(endturn.disabled, true);
  renderer.render(game({ pay: {} }));
  assert.equal(endturn.disabled, true);
});

test("met à jour le bouton d'annulation et sa raison", () => {
  const { renderer, elements } = setup({ canUndo: false });
  const undo = elements.get("undo");
  renderer.render(game());
  assert.equal(undo.disabled, true);
  assert.equal(undo.title, "Annuler : Carte jouée");
  assert.equal(undo.textContent, "↶ Annuler (2)");
  const state = game({ undoWhy: "déjà résolu" });
  const { renderer: withoutHistory, elements: emptyElements } = setup();
  emptyElements.set("undo", { style: {} });
  withoutHistory.render(state);
  assert.equal(emptyElements.get("undo").title, "Annuler : Carte jouée");
});

test("affiche la raison de blocage quand aucun historique n'est disponible", () => {
  const { renderer, elements, history } = setup();
  history.count = 0;
  renderer.render(game({ undoWhy: "déjà résolu" }));
  assert.equal(elements.get("undo").disabled, false);
  assert.equal(elements.get("undo").title, "Impossible d'annuler plus loin : déjà résolu.");
  assert.equal(elements.get("undo").textContent, "↶ Annuler");
});

test("relie les clics des unités, cartes, champion et destinations", () => {
  const { renderer, add, calls } = setup();
  const unit = add("[data-u]", { dataset: { u: "7" } });
  const card = add("#hand [data-h]", { dataset: { h: "3" } });
  const champion = add("[data-champ]", {});
  const destination = add("[data-dest]", { dataset: { dest: "1" } });
  renderer.render(game());
  unit.onclick(); card.onclick(); champion.onclick(); destination.onclick();
  assert.ok(calls.includes("unit:7"));
  assert.ok(calls.includes("card:3:false"));
  assert.ok(calls.includes("card:0:true"));
  assert.ok(calls.includes("move:1"));
});

test("résout la sélection d'un champ puis relance le rendu", () => {
  const { renderer, add, calls } = setup();
  let selected = null;
  const state = game({ choose: { res: value => { selected = value; } } });
  const button = add("[data-pickbf]", { dataset: { pickbf: "2" } });
  renderer.render(state);
  button.onclick();
  assert.equal(selected, 2);
  assert.equal(state.choose, null);
  assert.ok(calls.includes("render:again"));
});

test("distingue la carte cachée du joueur de celle adverse", () => {
  const { renderer, add, calls } = setup();
  const own = add("[data-hid]", { dataset: { hid: "0" } });
  const enemy = add("[data-hid]", { dataset: { hid: "1" } });
  const state = game({ bfs: [{ hidden: { owner: "P" } }, { hidden: { owner: "O" } }] });
  renderer.render(state);
  own.onclick(); enemy.onclick();
  assert.ok(calls.includes("hidden:0"));
  assert.ok(calls.some(value => value.startsWith("toast:Carte cachée de l'adversaire")));
});

test("conserve les gestionnaires d'équipement et d'Empower", () => {
  const { renderer, add, calls } = setup();
  const gear = add("[data-eq]", { dataset: { eq: "4" } });
  const eventCalls = [];
  const empower = add("[data-emp]", { dataset: { emp: "2" } });
  renderer.render(game());
  gear.onclick();
  empower.onclick({ stopPropagation: () => eventCalls.push("stopped") });
  assert.ok(calls.includes("run:équipement"));
  assert.ok(calls.includes("equip:4"));
  assert.ok(calls.includes("empower:2"));
  assert.deepEqual(eventCalls, ["stopped"]);
});

test("branche l'action de légende lorsqu'elle est présente", () => {
  const { renderer, elements, calls } = setup();
  renderer.render(game());
  elements.get("azirAct").onclick();
  assert.ok(calls.includes("legend"));
});

test("n'invente pas une action de légende absente", () => {
  const { renderer } = setup({ noLegendAction: true });
  assert.doesNotThrow(() => renderer.render(game()));
});

test("ouvre l'écran de fin une seule fois pour une partie hors ligne", () => {
  const { renderer, calls } = setup();
  const state = game({ over: true, winner: "P" });
  renderer.render(state);
  assert.equal(state.shownEnd, true);
  assert.ok(calls.includes("open:modal"));
  assert.match(calls.join(" "), /get:again/);
  renderer.render(state);
  assert.equal(calls.filter(call => call === "open:modal").length, 1);
});

test("les boutons de fin relancent ou rouvrent le choix des decks", () => {
  const { renderer, elements, calls } = setup();
  renderer.render(game({ over: true }));
  elements.get("again").onclick();
  elements.get("pick").onclick();
  assert.ok(calls.includes("close:modal"));
  assert.ok(calls.includes("new:player:opponent"));
  assert.ok(calls.includes("deck:picker"));
});

test("redirige la fin de partie en ligne au système réseau", () => {
  const { renderer, calls } = setup({ online: true });
  const state = game({ over: true });
  renderer.render(state);
  assert.equal(state.shownEnd, true);
  assert.ok(calls.includes("network:end"));
  assert.equal(calls.includes("open:modal"), false);
});

test("respecte une modale déjà ouverte lors de la fin de partie", () => {
  const { renderer, calls } = setup({ modalShown: true });
  const state = game({ over: true });
  renderer.render(state);
  assert.equal(state.shownEnd, false);
  assert.equal(calls.includes("open:modal"), false);
});

test("ferme une fenêtre de la partie restée ouverte (qui commence, choix…) pour afficher la fin", () => {
  const { renderer, calls } = setup({ modalShown: true, staleModal: true });
  const state = game({ over: true });
  renderer.render(state);
  assert.equal(state.shownEnd, true);
  assert.equal(calls.includes("close:modal"), true);
});

test("les pages délèguent toute la composition au GameRenderer", () => {
  const main = readPage("index.html");
  const training = readPage("riftbound-entrainement.html");
  assert.equal(training, main);
  assert.match(main, /RiftboundGameRenderer\.create\(/);
  assert.match(main, /function render\(\)\{return APP_RUNTIME\.ui\.game\.render\(G\);\}/);
  assert.doesNotMatch(main, /document\.querySelectorAll\("\[data-u\]"\)/);
  assert.doesNotMatch(main, /if\(G\.over&&!\$\("modal"\)/);
  const worker = readWorker();
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/GameRenderer.js"'));
});
