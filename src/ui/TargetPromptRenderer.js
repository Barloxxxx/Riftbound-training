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
        const skip = deps.getElement("tgtcancel");
        skip.style.display = choice.optional ? "" : "none";
        // « jusqu'à N » : le bouton facultatif devient « Valider » (garder les cibles déjà choisies), puis redevient « Annuler »
        if (choice.skip) {
          skip.textContent = choice.skip; skip.classList.add("primary"); skip.dataset.skip = "1";
        } else if (skip.dataset && skip.dataset.skip) {
          skip.textContent = "Annuler"; skip.classList.remove("primary"); delete skip.dataset.skip;
        }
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
