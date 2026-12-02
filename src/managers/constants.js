/* Préfixe de stockage pour les salons d'entraînement multijoueur. */
(function installManagerConstants(global) {
  "use strict";

  const PEER_PREFIX = "rbtrain-tf-";

  Object.defineProperty(global, "RiftboundManagerConstants", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ PEER_PREFIX }),
    writable: false
  });
})(window);
