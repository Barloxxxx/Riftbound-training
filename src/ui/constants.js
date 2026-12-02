/* Nombre initial de decks affichés dans le sélecteur. */
(function installUIConstants(global) {
  "use strict";

  const DECK_SHOW = 8;

  Object.defineProperty(global, "RiftboundUIConstants", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ DECK_SHOW }),
    writable: false
  });
})(window);
