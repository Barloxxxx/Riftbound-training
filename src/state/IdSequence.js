/* Compteur partagé pour les identifiants d'unités et d'équipements. */
(function installIdSequence(global) {
  "use strict";

  function create(initial = 0) {
    if (!Number.isSafeInteger(initial) || initial < 0) {
      throw new RangeError("La valeur initiale du compteur doit être un entier positif ou nul.");
    }
    let current = initial;

    return Object.freeze({
      next() {
        if (current >= Number.MAX_SAFE_INTEGER) throw new RangeError("Le compteur d'identifiants est épuisé.");
        current += 1;
        return current;
      },
      value() {
        return current;
      },
      ensureAtLeast(value) {
        if (!Number.isSafeInteger(value) || value < 0) {
          throw new RangeError("La borne du compteur doit être un entier positif ou nul.");
        }
        current = Math.max(current, value);
        return current;
      }
    });
  }

  Object.defineProperty(global, "RiftboundIdSequence", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
