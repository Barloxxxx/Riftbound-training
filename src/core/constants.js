/* Valeurs communes au moteur, au rendu et aux services de partie. */
(function installCoreConstants(global) {
  "use strict";

  const SIDES = Object.freeze(["P", "O"]);
  const DOMS = Object.freeze(["F", "M", "Ca", "Ch", "Or", "B"]);
  const DOMLABEL = Object.freeze({
    F: "Fury", M: "Mind", Ca: "Calm", Ch: "Chaos", Or: "Order", B: "Body",
    A: "n'importe quelle couleur"
  });
  const DOMCOLOR = Object.freeze({
    F: "rouge", M: "bleue", Ca: "verte", Ch: "violette", Or: "jaune", B: "orange"
  });
  const DN = Object.freeze({ P: "Toi", O: "L'adversaire" });

  Object.defineProperty(global, "RiftboundConstants", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ SIDES, DOMS, DOMLABEL, DOMCOLOR, DN }),
    writable: false
  });
})(window);
