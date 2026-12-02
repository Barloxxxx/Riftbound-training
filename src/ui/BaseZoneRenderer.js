/* Vue des unités qui attendent dans les bases des deux camps. */
(function installBaseZoneRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "unitHTML"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance BaseZoneRenderer manquante : ${key}.`);
    }

    function render(game) {
      if (!game) return;
      for (const [id, units] of [["obase", game.O.base], ["pbase", game.P.base]]) {
        deps.getElement(id).innerHTML = units.map(deps.unitHTML).join("") || '<span class="sum">Vide</span>';
      }
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundBaseZoneRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
