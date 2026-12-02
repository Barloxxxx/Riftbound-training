"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const sandbox = { window: {} };
const modules = [
  ["src/core/constants.js", "RiftboundConstants"],
  ["src/ai/constants.js", "RiftboundAIConstants"],
  ["src/engine/constants.js", "RiftboundEngineConstants"],
  ["src/ui/constants.js", "RiftboundUIConstants"],
  ["src/ui/StatusRenderer.js", "RiftboundStatusRenderer"],
  ["src/ui/BattlefieldRenderer.js", "RiftboundBattlefieldRenderer"],
  ["src/ui/PlayerZoneRenderer.js", "RiftboundPlayerZoneRenderer"],
  ["src/ui/ResourceRenderer.js", "RiftboundResourceRenderer"],
  ["src/ui/CombatPanelRenderer.js", "RiftboundCombatPanelRenderer"],
  ["src/ui/BaseZoneRenderer.js", "RiftboundBaseZoneRenderer"],
  ["src/ui/TargetPromptRenderer.js", "RiftboundTargetPromptRenderer"],
  ["src/ui/ActivityFeedRenderer.js", "RiftboundActivityFeedRenderer"],
  ["src/ui/GameRenderer.js", "RiftboundGameRenderer"],
  ["src/managers/constants.js", "RiftboundManagerConstants"]
];

for (const [file] of modules) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  vm.runInNewContext(source, sandbox, { filename: file });
}

const core = sandbox.window.RiftboundConstants;
const ai = sandbox.window.RiftboundAIConstants;
const engine = sandbox.window.RiftboundEngineConstants;
const ui = sandbox.window.RiftboundUIConstants;
const managers = sandbox.window.RiftboundManagerConstants;

test("chaque couche publie son namespace", () => {
  for (const [, namespace] of modules) {
    assert.equal(typeof sandbox.window[namespace], "object");
    assert.equal(Object.isFrozen(sandbox.window[namespace]), true);
    assert.equal(Object.prototype.propertyIsEnumerable.call(sandbox.window, namespace), false);
    const descriptor = Object.getOwnPropertyDescriptor(sandbox.window, namespace);
    assert.equal(descriptor.writable, false);
    assert.equal(descriptor.configurable, false);
  }
});

test("les camps et domaines conservent leurs identifiants historiques", () => {
  assert.deepEqual(Array.from(core.SIDES), ["P", "O"]);
  assert.deepEqual(Array.from(core.DOMS), ["F", "M", "Ca", "Ch", "Or", "B"]);
  assert.equal(new Set(core.DOMS).size, core.DOMS.length);
  assert.equal(core.DNLABEL, undefined);
  assert.equal(core.DN.P, "Toi");
  assert.equal(core.DN.O, "L'adversaire");
});

test("chaque domaine conserve ses libellés et couleurs", () => {
  for (const domain of core.DOMS) {
    assert.equal(typeof core.DOMLABEL[domain], "string");
    assert.equal(typeof core.DOMCOLOR[domain], "string");
  }
  assert.equal(core.DOMLABEL.A, "n'importe quelle couleur");
  assert.equal(Object.isFrozen(core.DOMLABEL), true);
  assert.equal(Object.isFrozen(core.DOMCOLOR), true);
});

test("les priorités du bot et les réactions conservent leur ordre", () => {
  assert.deepEqual(Array.from(ai.HIDE_PRIO), [
    "blade", "backoff", "switch", "pyke", "kennen", "eve", "guards", "edge", "stranger", "tornado", "tide"
  ]);
  assert.equal(engine.REACT_KEYS[0], "defy");
  assert.equal(engine.REACT_KEYS[engine.REACT_KEYS.length - 1], "rengarTH");
  assert.equal(Object.isFrozen(ai.HIDE_PRIO), true);
  assert.equal(Object.isFrozen(engine.REACT_KEYS), true);
});

test("les valeurs UI et réseau gardent leur valeur historique", () => {
  assert.equal(ui.DECK_SHOW, 8);
  assert.equal(managers.PEER_PREFIX, "rbtrain-tf-");
});

test("les modules sont référencés avant le script de jeu", () => {
  const html = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  let previous = -1;
  for (const [file] of modules.concat([["src/managers/StorageManager.js"], ["src/managers/DeckManager.js"], ["src/core/EventBus.js"], ["src/state/GameState.js"], ["src/engine/PaymentEngine.js"], ["src/engine/DrawEngine.js"], ["src/managers/HistoryManager.js"], ["src/engine/CombatEngine.js"], ["src/engine/CardEngine.js"], ["src/engine/EffectEngine.js"]])) {
    const position = html.indexOf(`<script src="./${file}"></script>`);
    assert.ok(position > previous, `${file} doit être chargé dans l'ordre`);
    previous = position;
  }
  const storagePosition = html.indexOf('<script src="./src/managers/StorageManager.js"></script>');
  const deckManagerPosition = html.indexOf('<script src="./src/managers/DeckManager.js"></script>');
  const eventBusPosition = html.indexOf('<script src="./src/core/EventBus.js"></script>');
  assert.ok(storagePosition > html.indexOf('<script src="./src/managers/constants.js"></script>'));
  assert.ok(deckManagerPosition > storagePosition);
  assert.ok(deckManagerPosition < eventBusPosition);
  assert.ok(storagePosition < eventBusPosition);
  assert.ok(eventBusPosition > html.indexOf('<script src="./src/managers/constants.js"></script>'));
  assert.ok(eventBusPosition < html.indexOf('<script src="./src/state/GameState.js"></script>'));
  assert.ok(html.indexOf("<script>", previous) > previous);
});

test("le service worker précharge les constantes et renouvelle son cache", () => {
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  for (const [file] of modules.concat([["src/managers/StorageManager.js"], ["src/managers/DeckManager.js"], ["src/core/EventBus.js"], ["src/state/GameState.js"], ["src/engine/PaymentEngine.js"], ["src/engine/DrawEngine.js"], ["src/managers/HistoryManager.js"], ["src/engine/CombatEngine.js"], ["src/engine/CardEngine.js"], ["src/engine/EffectEngine.js"]])) {
    assert.ok(worker.includes(`"./${file}"`), `${file} doit être préchargé`);
  }
});
