/* Propriétaire runtime de l'objet de partie courant. */
(function installGameSession(global) {
  "use strict";

  function create(initialState = null) {
    let current = initialState;
    return Object.freeze({
      get() {
        return current;
      },
      set(nextState) {
        current = nextState;
        return current;
      },
      clear() {
        current = null;
        return current;
      },
      hasGame() {
        return current !== null;
      }
    });
  }

  Object.defineProperty(global, "RiftboundGameSession", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
