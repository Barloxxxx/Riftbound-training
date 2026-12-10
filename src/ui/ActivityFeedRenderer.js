/* Vues des conseils contextuels et du journal de partie. */
(function installActivityFeedRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "hints"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance ActivityFeedRenderer manquante : ${key}.`);
    }

    function render(game) {
      if (!game) return;
      deps.getElement("hints").innerHTML = deps.hints().map(text => `<p>${text}</p>`).join("");
      deps.getElement("log").innerHTML = game.log.slice(0, 160)
        .map(entry => `<div class="${entry.who}">${typeof global.I18N_LOG === "function" ? global.I18N_LOG(entry.t) : entry.t}</div>`).join("");
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundActivityFeedRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
