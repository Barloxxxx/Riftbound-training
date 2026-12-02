/*
 * Premier point d'entrée typé pour l'état de partie.
 * Le moteur historique conserve volontairement son objet mutable et sa portée.
 */
(function installGameState(global) {
  "use strict";

  const SIDES = new Set(global.RiftboundConstants.SIDES);
  const ROOT_FIELDS = [
    "first", "active", "turnNo", "phase", "over", "P", "O", "bfs",
    "combat", "choose", "pay", "sel", "log", "busy", "st"
  ];
  const SIDE_ARRAYS = ["deck", "hand", "trash", "runeDeck", "runes", "base", "gearFree", "gear"];

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function requireRecord(value, label) {
    if (!isRecord(value)) throw new TypeError(`${label} doit être un objet.`);
  }

  function validateSide(side, name) {
    requireRecord(side, `Le camp ${name}`);
    for (const field of SIDE_ARRAYS) {
      if (!Array.isArray(side[field])) {
        throw new TypeError(`Le camp ${name} doit contenir un tableau « ${field} ».`);
      }
    }
    requireRecord(side.pool, `Les ressources du camp ${name}`);
  }

  function assert(value) {
    requireRecord(value, "L'état de partie");
    for (const field of ROOT_FIELDS) {
      if (!(field in value)) throw new TypeError(`L'état de partie ne contient pas « ${field} ».`);
    }
    if (!SIDES.has(value.first) || !SIDES.has(value.active)) {
      throw new TypeError("Les camps de départ et actif doivent être P ou O.");
    }
    if (!Number.isInteger(value.turnNo) || value.turnNo < 0) {
      throw new TypeError("Le numéro de tour doit être un entier positif ou nul.");
    }
    if (typeof value.phase !== "string" || typeof value.over !== "boolean" || typeof value.busy !== "boolean") {
      throw new TypeError("La phase, la fin de partie et l'indicateur d'action ont un type invalide.");
    }
    validateSide(value.P, "P");
    validateSide(value.O, "O");
    if (!Array.isArray(value.bfs) || !Array.isArray(value.log)) {
      throw new TypeError("Les champs de bataille et le journal doivent être des tableaux.");
    }
    if (!(value.sel instanceof Set)) throw new TypeError("La sélection doit être un Set.");
    requireRecord(value.st, "Les statistiques");
    return value;
  }

  const GameState = Object.freeze({
    /** Vérifie la forme minimale sans copier ni figer l'objet mutable du moteur. */
    assert,

    /** Valide puis retourne exactement l'objet reçu, pour préserver ses références. */
    create(initialState) {
      return assert(initialState);
    },

    /** Permet un contrôle non bloquant aux frontières de migration. */
    isValid(value) {
      try {
        assert(value);
        return true;
      } catch (_) {
        return false;
      }
    }
  });

  Object.defineProperty(global, "GameState", {
    configurable: false,
    enumerable: false,
    value: GameState,
    writable: false
  });
})(window);
