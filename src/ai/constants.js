/* Ordre de priorité des cartes cachées pour les décisions du bot. */
(function installAIConstants(global) {
  "use strict";

  const HIDE_PRIO = Object.freeze([
    "blade", "backoff", "switch", "pyke", "kennen", "eve",
    "guards", "edge", "stranger", "tornado", "tide"
  ]);

  Object.defineProperty(global, "RiftboundAIConstants", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ HIDE_PRIO }),
    writable: false
  });
})(window);
