/* Cartes que le moteur peut proposer comme réaction pendant un combat. */
(function installEngineConstants(global) {
  "use strict";

  const REACT_KEYS = Object.freeze([
    "defy", "disc", "prep", "punch", "backoff", "switch", "star2", "rebuke",
    "blade", "deathgrip", "challenge", "thrill", "cri", "coup", "smoke",
    "stupefy", "hextech", "seeker", "cleave", "inferna", "grim", "nidalee",
    "vi", "rengarTH"
  ]);

  Object.defineProperty(global, "RiftboundEngineConstants", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ REACT_KEYS }),
    writable: false
  });
})(window);
