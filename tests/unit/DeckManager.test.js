"use strict";

/* Vérification autonome : node --test src/tests/*.test.js */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const source = fs.readFileSync(path.join(root, "src/managers/DeckManager.js"), "utf8");
const sandbox = { window: {}, TypeError };
vm.runInNewContext(source, sandbox, { filename: "DeckManager.js" });
const factory = sandbox.window.RiftboundDeckManager;

const cards = {
  champion: { name: "Kai'Sa, Survivor", type: "unit", set: "ogn", dom: "F" },
  cleave: { name: "Cleave", type: "spell", set: "ogn", dom: "F" },
  unique: { name: "Unique Spell", type: "spell", set: "ogn", dom: "M", unique: true },
  sig: { name: "Signature Spell", type: "spell", set: "ogn", dom: "F", sigOf: "kaisa" },
  r167: { name: "Neeko, Curious Chameleon", type: "spell", set: "ogn", dom: "F", sigOf: "kaisa" },
  token: { name: "Sprite", type: "unit", set: "ogn", token: true, dom: "M" }
};
const legends = {
  kaisa: { name: "Kai'Sa, Daughter of the Void", text: "Legend text", doms: ["F", "M"], champ: "champion" },
  vex: { name: "Vex, Hateful", doms: ["M", "Ch"], champ: "vexChamp" },
  ahri: { name: "Ahri, Nine-Tailed Fox", doms: ["M", "Ca"], champ: "ahriChamp" }
};
const battlefields = {
  targon: { name: "Targon" },
  zaun: { name: "Zaun" },
  voidgate: { name: "Void Gate" }
};
const domains = { F: "Fury", M: "Mind", Ca: "Calm", Ch: "Chaos", Or: "Order", B: "Body" };

function setup(options = {}) {
  const data = new Map([["rb_decks", options.raw === undefined ? "[]" : options.raw]]);
  const storage = options.storage || {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); return true; }
  };
  const decks = { builtin: { title: "Built-in" }, u_old: { title: "Old custom" } };
  const manager = factory.create({
    storage, cards, legends, battlefields, getDecks: () => decks,
    cardName: key => cards[key].name,
    signatureLegend: key => cards[key].sigOf || null,
    legendChamps: { kaisa: ["champion"], vex: ["vexChamp"], ahri: ["ahriChamp"] },
    buildBattlefields: () => Object.keys(battlefields),
    domainLabels: () => domains
  });
  return { manager, data, decks };
}

function legalDeck() {
  const list = {};
  for (let i = 0; i < 13; i++) {
    const key = `card${i}`;
    cards[key] = { name: `Card ${i}`, type: "unit", set: "ogn", dom: "F" };
    list[key] = 3;
  }
  return { id: "valid", name: "My deck", legend: "kaisa", champ: "champion", list,
    runes: { F: 6, M: 6 }, bfs: ["targon", "zaun", "voidgate"] };
}

test("publie une factory et un gestionnaire immuables", () => {
  const { manager } = setup();
  assert.equal(typeof factory.create, "function");
  assert.equal(Object.isFrozen(factory), true);
  assert.equal(Object.isFrozen(manager), true);
});

test("demande les dépendances du catalogue et du stockage", () => {
  assert.throws(() => factory.create({}), /storage/);
});

test("charge les decks sauvegardés et utilise une liste vide si le JSON est invalide", () => {
  assert.equal(setup({ raw: "{" }).manager.load().length, 0);
  const { manager } = setup({ raw: '[{"id":"one"}]' });
  assert.equal(manager.load()[0].id, "one");
});

test("sauvegarde sans changer la clé historique", () => {
  const { manager, data } = setup();
  const decks = [{ id: "one", name: "Deck" }];
  assert.equal(manager.save(decks), true);
  assert.equal(data.has("rb_decks"), true);
  assert.equal(JSON.parse(data.get("rb_decks"))[0].id, "one");
});

test("signale un stockage qui refuse l'écriture", () => {
  const storage = { getItem: () => null, setItem: () => false };
  assert.equal(setup({ storage }).manager.save([]), false);
});

test("convertit un deck personnalisé au format DECKS", () => {
  const { manager } = setup();
  const deck = legalDeck();
  deck.side = { cleave: 2 };
  deck.neeko = ["vex"];
  const result = manager.toDECK(deck);
  assert.equal(result.title, "My deck — Kai'Sa, Daughter of the Void");
  assert.equal(result.custom, true);
  assert.deepEqual(result.side, { cleave: 2 });
  assert.deepEqual(result.neeko, ["vex"]);
});

test("réenregistre les decks valides et retire les anciennes entrées perso", () => {
  const valid = legalDeck();
  const { manager, decks } = setup({ raw: JSON.stringify([valid, { id: "bad", legend: "missing", champ: "champion" }]) });
  manager.register();
  assert.equal(decks.u_old, undefined);
  assert.equal(decks.u_valid.custom, true);
  assert.equal(decks.builtin.title, "Built-in");
});

test("valide un deck complet et rapporte les erreurs de construction", () => {
  const { manager } = setup();
  const deck = legalDeck();
  assert.equal(manager.validate(deck).length, 0);
  const invalid = { ...deck, list: { cleave: 4 }, runes: { F: 4, M: 4 }, bfs: ["targon", "targon", "zaun"] };
  const errors = manager.validate(invalid);
  assert.ok(errors.some(message => message.includes("40 cartes")));
  assert.ok(errors.some(message => message.includes("exemplaires")));
  assert.ok(errors.some(message => message.includes("12 runes")));
  assert.ok(errors.some(message => message.includes("3 champs")));
});

test("valide les signatures, les uniques et le choix des légendes Neeko", () => {
  const { manager } = setup();
  const deck = legalDeck();
  deck.list.sig = 4;
  deck.list.unique = 2;
  deck.list.r167 = 1;
  deck.neeko = ["vex", "vex"];
  const errors = manager.validate(deck);
  assert.ok(errors.some(message => message.includes("Signature")));
  assert.ok(errors.some(message => message.includes("Unique")));
  assert.ok(errors.some(message => message.includes("Neeko")));
});

test("exporte les sections et leurs noms lisibles", () => {
  const { manager } = setup();
  const deck = legalDeck();
  const text = manager.export(deck);
  assert.match(text, /^Legend: 1 Kai'Sa, Daughter of the Void/);
  assert.match(text, /Champion: 1 Kai'Sa, Survivor/);
  assert.match(text, /MainDeck: 3 Card 0/);
  assert.match(text, /Battlefields: Targon, Zaun, Void Gate/);
  assert.match(text, /Runes: 6 Fury, 6 Mind/);
});

test("importe une liste, garde le sideboard à part et reconnait les runes", () => {
  const { manager } = setup();
  const text = [
    "Legend: Kai'Sa, Daughter of the Void",
    "Champion: Kai'Sa, Survivor",
    "MainDeck: 40 Cleave",
    "Battlefields: Targon, Zaun, Void Gate",
    "Runes: 6 Fury, 6 Mind",
    "Sideboard: 2 Unique Spell"
  ].join("\n");
  const result = manager.import(text);
  assert.equal(result.deck.legend, "kaisa");
  assert.equal(result.deck.list.cleave, 40);
  assert.equal(result.deck.runes.F, 6);
  assert.equal(result.deck.runes.M, 6);
  assert.equal(result.deck.bfs.length, 3);
  assert.equal(result.sideN, 2);
  assert.equal(result.unknown.length, 0);
});

test("importe un champion indiqué dans les 40 cartes sans le compter deux fois", () => {
  const { manager } = setup();
  const result = manager.import([
    "Legend: Kai'Sa, Daughter of the Void", "Champion: Kai'Sa, Survivor",
    "MainDeck: 1 Kai'Sa, Survivor, 39 Cleave", "Battlefields: Targon, Zaun, Void Gate", "Runes: 6 Fury, 6 Mind"
  ].join("\n"));
  assert.equal(result.deck.list.champion, undefined);
  assert.equal(result.deck.list.cleave, 39);
});

test("retourne un message si la liste ne contient pas de légende reconnue", () => {
  const { manager } = setup();
  assert.match(manager.import("MainDeck: 3 Cleave").err, /Aucune Légende/);
  assert.match(manager.import("Legend: Unknown").err, /Légende inconnue/);
});

test("retourne les cartes et champs inconnus sans les ajouter au deck", () => {
  const { manager } = setup();
  const result = manager.import([
    "Legend: Kai'Sa, Daughter of the Void", "Champion: Kai'Sa, Survivor",
    "MainDeck: 2 Unknown Card", "Battlefields: Targon, Unknown Site", "Runes: 6 Fury, 6 Mind"
  ].join("\n"));
  assert.equal(result.deck.list["unknown card"], undefined);
  assert.ok(result.unknown.includes("Unknown Card"));
  assert.ok(result.unknown.includes("Unknown Site (champ de bataille)"));
});

test("les pages délèguent au gestionnaire et le service worker le précharge", () => {
  const main = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
  const training = fs.readFileSync(path.join(root, "dist", "riftbound-entrainement.html"), "utf8");
  assert.equal(training, main);
  assert.match(main, /RiftboundDeckManager\.create\(/);
  assert.match(main, /DECK_MANAGER\.import\(txt\)/);
  // façade réassignable (deckcode.js, tricky.js) ; l'ancienne implémentation n'est plus dans la page
  assert.match(main, /^function importDeck\(txt\)\{return DECK_MANAGER\.import\(txt\);\}/m);
  assert.doesNotMatch(main, /^function importDeck\(txt\)\{\s*\n\s*const norm=/m);
  const worker = fs.readFileSync(path.join(root, "dist", "sw.js"), "utf8");
  assert.match(worker, /const V="[0-9a-f]{10}"/);
  assert.ok(worker.includes('"./src/managers/DeckManager.js"'));
});
