/* Préférences de session utilisées par le moteur et les écrans de decks. */
(function installRuntimePreferences(global) {
  "use strict";

  const BOT_SPEEDS = Object.freeze([1, 2, 4]);

  function create(deps) {
    if (!deps || !deps.storage) throw new TypeError("RuntimePreferences requiert un stockage.");
    const defaults = deps.defaults || {};
    let playerDeck = defaults.playerDeck || "kaisa";
    let opponentDeck = defaults.opponentDeck || "vex";
    let botSpeed = 1;

    try {
      const storedSpeed = +deps.storage.getItem("rb_ai_speed");
      if (BOT_SPEEDS.includes(storedSpeed)) botSpeed = storedSpeed;
    } catch (_) {}

    function sideDeck(side) {
      if (side === "P") return playerDeck;
      if (side === "O") return opponentDeck;
      throw new RangeError(`Camp inconnu pour le deck : ${side}.`);
    }

    const preferences = {
      deck(side) {
        return sideDeck(side);
      },
      setDeck(side, deckKey) {
        if (side === "P") playerDeck = deckKey;
        else if (side === "O") opponentDeck = deckKey;
        else throw new RangeError(`Camp inconnu pour le deck : ${side}.`);
      },
      setDecks(player, opponent) {
        playerDeck = player;
        opponentDeck = opponent;
      },
      snapshotDecks() {
        return { lastP: playerDeck, lastO: opponentDeck };
      },
      restoreDecks(snapshot = {}) {
        if ("lastP" in snapshot) playerDeck = snapshot.lastP;
        if ("lastO" in snapshot) opponentDeck = snapshot.lastO;
      },
      botSpeed() {
        return botSpeed;
      },
      setBotSpeed(value) {
        botSpeed = value;
        try {
          deps.storage.setItem("rb_ai_speed", value);
        } catch (_) {}
        return botSpeed;
      }
    };

    return Object.freeze(preferences);
  }

  Object.defineProperty(global, "RiftboundRuntimePreferences", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create, botSpeeds: BOT_SPEEDS }),
    writable: false
  });
})(window);
