"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { readPage, readWorker } = require("./_page");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const main = readPage("index.html");
const training = readPage("riftbound-entrainement.html");

test("garde les deux pages synchronisées pendant la migration des services", () => {
  assert.equal(training, main);
});

test("crée un seul registre transitoire avec les services de base", () => {
  assert.match(main, /const APP_RUNTIME=\{events:window\.RiftboundEventBus\.events,storage:window\.RiftboundStorage,preferences:window\.RiftboundRuntimePreferences\.create\(\{storage:window\.RiftboundStorage,defaults:\{playerDeck:"kaisa",opponentDeck:"vex"\}\}\),state:\{ids:window\.RiftboundIdSequence\.create\(\),game:window\.RiftboundGameSession\.create\(\)\},ui:Object\.create\(null\)\};/);
  assert.equal((main.match(/\bconst APP_RUNTIME\s*=/g) || []).length, 1);
  assert.equal((main.match(/APP_RUNTIME\.events\.emit\(/g) || []).length, 1);
  assert.match(main, /APP_RUNTIME\.storage\.getItem\(/);
  assert.match(main, /APP_RUNTIME\.storage\.setItem\(/);
  assert.match(main, /APP_RUNTIME\.storage\.removeItem\(/);
});

test("retire les alias de premier niveau des moteurs partagés", () => {
  const legacyNames = ["EVENTS", "StorageManager", "DRAW_ENGINE", "PAYMENT", "EFFECT_ENGINE", "CARD_ENGINE", "COMBAT_ENGINE", "HISTORY"];
  for (const name of legacyNames) {
    assert.doesNotMatch(main, new RegExp(`\\b(?:const|let|var)\\s+${name}\\b`));
    assert.doesNotMatch(main, new RegExp(`\\b${name}\\s*=`));
  }
  for (const service of ["draw", "payment", "effects", "cards", "combat", "history"]) {
    assert.match(main, new RegExp(`APP_RUNTIME\\.${service}\\s*=`));
    assert.match(main, new RegExp(`APP_RUNTIME\\.${service}\\b`));
  }
});

test("conserve les points d'entrée historiques des façades", () => {
  // déclarations function : les extensions et tricky.js les réassignent (const = plantage du script)
  assert.match(main, /function planPay\(\.\.\.args\)\{return APP_RUNTIME\.payment\.planPay\(\.\.\.args\);\}/);
  assert.match(main, /function draw\(s,silent\)\{return APP_RUNTIME\.draw\.draw\(s,silent\);\}/);
  assert.match(main, /function undoP\(\)\{return APP_RUNTIME\.history\.undo\(\);\}/);
  assert.match(main, /async function playCard\(s,k,o=\{\}\)\{return APP_RUNTIME\.cards\.playCard\(s,k,o\);\}/);
  assert.match(main, /function resolveCombat\(\.\.\.args\)\{return APP_RUNTIME\.combat\.resolveCombat\(\.\.\.args\);\}/);
});

test("conserve les chemins de chargement des scripts extraits", () => {
  for (const source of [
    "./src/managers/StorageManager.js",
    "./src/managers/RuntimePreferences.js",
    "./src/ui/StatusRenderer.js",
    "./src/ui/BattlefieldRenderer.js",
    "./src/ui/PlayerZoneRenderer.js",
    "./src/ui/ResourceRenderer.js",
    "./src/ui/CombatPanelRenderer.js",
    "./src/ui/BaseZoneRenderer.js",
    "./src/ui/TargetPromptRenderer.js",
    "./src/ui/ActivityFeedRenderer.js",
    "./src/ui/GameRenderer.js",
    "./src/state/IdSequence.js",
    "./src/state/GameSession.js",
    "./src/state/GameSession.js",
    "./src/core/EventBus.js",
    "./src/engine/PaymentEngine.js",
    "./src/engine/DrawEngine.js",
    "./src/managers/HistoryManager.js",
    "./src/engine/CombatEngine.js",
    "./src/engine/CardEngine.js",
    "./src/engine/EffectEngine.js"
  ]) assert.ok(main.includes(`<script src="${source}"></script>`), source);
});

test("reste syntaxiquement valide après le remplacement des liaisons", () => {
  // les données structurées (type="application/ld+json") sont du JSON, pas du JavaScript
  const scripts = [...main.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/ld\+json/.test(match[1] || "")).map(match => match[2]).filter(source => source.trim());
  assert.ok(scripts.length > 0);
  for (const [index, source] of scripts.entries()) {
    assert.doesNotThrow(() => new vm.Script(source, { filename: `inline-${index}.js` }));
  }
});
