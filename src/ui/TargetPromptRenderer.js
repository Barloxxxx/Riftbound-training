/* Vue de la consigne de sélection et de son action facultative. */
(function installTargetPromptRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance TargetPromptRenderer manquante : ${key}.`);
    }

    function render(game) {
      if (!game) return;
      const choice = game.choose;
      deps.getElement("tgtbar").classList.toggle("show", !!choice);
      if (choice) {
        deps.getElement("tgttext").textContent = choice.prompt;
        deps.getElement("tgtcancel").style.display = choice.optional ? "" : "none";
      }
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundTargetPromptRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
