"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/CombatPanelRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "CombatPanelRenderer.js" });
const factory = sandbox.window.RiftboundCombatPanelRenderer;

function setup() {
  const panel = { style: {}, innerHTML: "" };
  const elements = { combatbox: panel, resolve: {} };
  const calls = [];
  const resolve = () => calls.push("resolve");
  const renderer = factory.create({
    getElement(id) { calls.push(id); return elements[id] || (elements[id] = {}); },
    combatSides() { return { att: [{ id: "a" }], def: [{ id: "d" }] }; },
    might(unit, attacking) { return unit.id === "a" ? (attacking ? 4 : 1) : 3; },
    onResolveClick: resolve
  });
  return { renderer, panel, calls, resolve, elements };
}

function game(combat = {}) {
  return {
    combat: { b: 0, att: "P", sd: false, aiActs: 0, ...combat },
    bfs: [{ name: "La Faille" }], busy: false, choose: null, pay: null
  };
}

test("publie une factory et une vue immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide les dépendances injectées", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /combatSides/);
});

test("ne touche pas au panneau sans état de partie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls, []);
});

test("masque le panneau hors combat", () => {
  const { renderer, panel } = setup();
  panel.style.display = "";
  renderer.render({ combat: null });
  assert.equal(panel.style.display, "none");
});

test("rend les forces du combat et branche la résolution", () => {
  const { renderer, panel, resolve, elements, calls } = setup();
  renderer.render(game());
  assert.equal(panel.style.display, "");
  assert.match(panel.innerHTML, /Combat sur La Faille/);
  assert.match(panel.innerHTML, /<b>4<\/b> Might contre <b>3<\/b>/);
  assert.equal(panel.innerHTML.includes("étourdies"), false);
  assert.equal(typeof panel.innerHTML, "string");
  assert.equal(elements.resolve.onclick, resolve);
  elements.resolve.onclick();
  assert.deepEqual(calls.slice(-2), ["resolve", "resolve"]);
});

test("ignore les unités étourdies et conserve l'avertissement", () => {
  const { renderer, panel } = setup();
  renderer.render(game());
  const state = game();
  state.combat.sd = false;
  // Les camps réels peuvent inclure des unités étourdies.
  const rendererWithStun = factory.create({
    getElement: () => panel,
    combatSides: () => ({ att: [{ id: "stun", stun: true }], def: [] }),
    might: () => 9,
    onResolveClick() {}
  });
  rendererWithStun.render(state);
  assert.match(panel.innerHTML, /<b>0<\/b> Might contre <b>0<\/b>/);
  assert.match(panel.innerHTML, /unités étourdies n'infligent aucun dégât/);
});

test("montre les réactions dans le texte du combat", () => {
  const { renderer, panel } = setup();
  renderer.render(game({ aiActs: 2 }));
  assert.match(panel.innerHTML, /a réagi 2 fois/);
});

test("indique la bonne direction lors du tour de défense", () => {
  const { renderer, panel } = setup();
  renderer.render(game({ att: "O" }));
  assert.match(panel.innerHTML, /L'adversaire attaque/);
  assert.match(panel.innerHTML, /4<\/b> Might contre <b>3/);
});

test("transmet l'index du champ au calcul des camps", () => {
  let requested = null;
  const panel = { style: {}, innerHTML: "" };
  const renderer = factory.create({
    getElement: () => panel,
    combatSides(index) { requested = index; return { att: [], def: [] }; },
    might: () => 0,
    onResolveClick() {}
  });
  const state = game({ b: 2 });
  state.bfs = [{}, {}, { name: "Second" }];
  renderer.render(state);
  assert.equal(requested, 2);
});

test("rend le Showdown avec son texte spécifique", () => {
  const { renderer, panel } = setup();
  renderer.render(game({ sd: true, att: "O" }));
  assert.match(panel.innerHTML, /Showdown sur La Faille/);
  assert.match(panel.innerHTML, /L'adversaire va conquérir/);
  assert.match(panel.innerHTML, /Si personne ne réagit, la conquête a lieu/);
});

test("désactive la résolution si un état bloque l'action", () => {
  const { renderer, panel } = setup();
  for (const change of [{ busy: true }, { choose: {} }, { pay: {} }]) {
    renderer.render({ ...game(), ...change });
    assert.match(panel.innerHTML, /id="resolve" disabled/);
  }
  renderer.render(game());
  assert.match(panel.innerHTML, /id="resolve" >/);
});

test("les pages délèguent au module et le worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundCombatPanelRenderer\.create\(/);
  assert.match(main, /combatPanel:APP_RUNTIME\.ui\.combatPanel/);
  assert.doesNotMatch(main, /const cb=\$\("combatbox"\)/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/CombatPanelRenderer.js"'));
});
