"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/ui/BattlefieldRenderer.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "BattlefieldRenderer.js" });
const factory = sandbox.window.RiftboundBattlefieldRenderer;

function setup(options = {}) {
  const elements = new Map();
  const calls = { elements: [], located: [], might: [] };
  const locations = options.locations || new Map();
  const renderer = factory.create({
    getElement(id) {
      calls.elements.push(id);
      if (!elements.has(id)) elements.set(id, { classList: { toggle(name, enabled) { this[name] = enabled; } } });
      return elements.get(id);
    },
    unitHTML: unit => `<article data-unit="${unit.uid}">${unit.k}</article>`,
    cardName: key => ({ hidden: "Sort caché" }[key] || key),
    canFlip: (battlefield, side) => options.canFlip ? options.canFlip(battlefield, side) : true,
    might: (unit, attacking) => { calls.might.push([unit.uid, attacking]); return unit.might; },
    isAttacking: unit => !!unit.attacking,
    hasGank: unit => !!unit.gank,
    locate: id => { calls.located.push(id); return locations.get(id) || null; }
  });
  return { renderer, elements, calls };
}

function game() {
  return {
    sel: new Set(), choose: null, combat: null,
    bfs: [
      { name: "Nord", owner: "P", ctrl: "P", eff: "Effet nord", units: [
        { uid: 1, k: "ally", owner: "P", might: 3 },
        { uid: 2, k: "foe", owner: "O", might: 2 }
      ], hidden: null },
      { name: "Sud", owner: "O", ctrl: null, eff: "Effet sud", units: [], hidden: null }
    ]
  };
}

test("publie une factory et un renderer immuables", () => {
  const { renderer } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(renderer), true);
});

test("valide chaque dépendance requise", () => {
  assert.throws(() => factory.create({}), /getElement/);
  assert.throws(() => factory.create({ getElement() {} }), /unitHTML/);
});

test("ne touche ni au DOM ni aux unités sans état de partie", () => {
  const { renderer, calls } = setup();
  assert.equal(renderer.render(null), undefined);
  assert.deepEqual(calls.elements, []);
  assert.deepEqual(calls.located, []);
});

test("rend les champs, le contrôle et les unités dans leur ordre", () => {
  const { renderer, elements, calls } = setup();
  renderer.render(game());
  const html = elements.get("bfs").innerHTML;
  assert.ok(html.indexOf("Nord") < html.indexOf("Sud"));
  assert.match(html, /ctrl-P/);
  assert.match(html, /Contrôlé par toi/);
  assert.match(html, /<article data-unit="1">ally<\/article>/);
  assert.match(html, /<article data-unit="2">foe<\/article>/);
  assert.match(html, /Toi : 3 Might/);
  assert.match(html, /Adversaire : 2 Might/);
  assert.deepEqual(calls.might, [[2, false], [1, false]]);
});

test("ignore la Might d'une unité étourdie dans son combat", () => {
  const { renderer, elements, calls } = setup();
  const state = game();
  state.combat = { b: 0 };
  state.bfs[0].units[1].stun = true;
  renderer.render(state);
  assert.match(elements.get("bfs").innerHTML, /Adversaire : 0 Might/);
  assert.deepEqual(calls.might, [[1, false]]);
});

test("rend une carte cachée avec son nom et son état de révélation", () => {
  const { renderer, elements } = setup({ canFlip: (_battlefield, owner) => owner === "P" });
  const state = game();
  state.bfs[0].hidden = { owner: "P", k: "hidden" };
  state.bfs[1].hidden = { owner: "O", k: "hidden" };
  renderer.render(state);
  const html = elements.get("bfs").innerHTML;
  assert.match(html, /data-hid="0"/);
  assert.match(html, /Ta carte cachée : Sort caché/);
  assert.match(html, /Clique pour la jouer gratuitement/);
  assert.match(html, /data-hid="1"/);
  assert.match(html, /Carte cachée de l'adversaire/);
  assert.match(html, /Posée ce tour-ci/);
});

test("propose le déplacement vers un champ pour une unité de base", () => {
  const locations = new Map([[7, { bf: -1, u: { uid: 7 } }]]);
  const { renderer, elements } = setup({ locations });
  const state = game();
  state.sel.add(7);
  renderer.render(state);
  assert.match(elements.get("bfs").innerHTML, /class="btn primary dest show" data-dest="0"/);
  assert.equal(elements.get("toBase").classList.show, false);
});

test("propose le déplacement d'une unité Ganking et le retour vers la base", () => {
  const locations = new Map([[8, { bf: 1, u: { uid: 8, gank: true } }]]);
  const { renderer, elements } = setup({ locations });
  const state = game();
  state.sel.add(8);
  renderer.render(state);
  assert.match(elements.get("bfs").innerHTML, /class="btn primary dest show" data-dest="0"/);
  assert.equal(elements.get("toBase").classList.show, true);
});

test("masque le déplacement pendant le choix d'un champ", () => {
  const locations = new Map([[9, { bf: -1, u: { uid: 9 } }]]);
  const { renderer, elements } = setup({ locations });
  const state = game();
  state.sel.add(9);
  state.choose = { kind: "bf", filter: index => index === 1 };
  renderer.render(state);
  const html = elements.get("bfs").innerHTML;
  assert.match(html, /data-pickbf="1"/);
  assert.doesNotMatch(html, /data-pickbf="0"/);
  assert.doesNotMatch(html, /class="btn primary dest show"/);
});

test("ignore une sélection qui n'est plus présente dans les zones", () => {
  const { renderer, elements } = setup();
  const state = game();
  state.sel.add(404);
  renderer.render(state);
  assert.doesNotMatch(elements.get("bfs").innerHTML, /class="btn primary dest show"/);
  assert.equal(elements.get("toBase").classList.show, false);
});

test("les pages délèguent les champs et préchargent leur module", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundBattlefieldRenderer\.create\(/);
  assert.match(main, /battlefields:APP_RUNTIME\.ui\.battlefields/);
  assert.doesNotMatch(main, /\$\("bfs"\)\.innerHTML=G\.bfs\.map/);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/ui/BattlefieldRenderer.js"'));
});
