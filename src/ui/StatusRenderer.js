/* Vue du bandeau de partie et des compteurs des deux camps. */
(function installStatusRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "decks", "cardName"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance StatusRenderer manquante : ${key}.`);
    }

    function text(id, value) {
      deps.getElement(id).textContent = value;
    }

    function html(id, value) {
      deps.getElement(id).innerHTML = value;
    }

    function render(game) {
      if (!game) return;
      const P = game.P, O = game.O;
      text("sP", P.score);
      text("sO", O.score);

      for (const [id, score] of [["pipsP", P.score], ["pipsO", O.score]]) {
        const element = deps.getElement(id);
        if (element) element.innerHTML = Array.from({ length: 8 }, (_, index) =>
          `<i class="${index < score ? "on" : ""}"></i>`).join("");
      }

      const battlefield = game.combat && game.bfs[game.combat.b]
        ? game.bfs[game.combat.b].name
        : "";
      const phase = game.over
        ? "Partie terminée"
        : game.combat
          ? game.combat.sd
            ? `Showdown · ${battlefield} : réagis ou passe`
            : `Combat · ${battlefield} : réagis ou résous`
          : game.active === "P"
            ? game.phase === "action" ? "À toi : joue tes cartes et déplace tes unités" : "Début de ton tour…"
            : deps.online && deps.online() ? "L'adversaire joue son tour" : "Le bot joue son tour";
      html("phasebar", `<span class="ph on">${phase}</span>`);

      text("turninfo", game.phase === "mulligan"
        ? "Mulligan"
        : `Tour ${Math.max(1, Math.ceil(game.turnNo / 2))} · ${game.active === "P" ? "à toi" : "à l'adversaire"}`);
      text("optitle", `Adversaire · ${deps.decks[O.deckKey].title}`);
      text("mytitle", `Ton camp · ${deps.decks[P.deckKey].title}`);

      html("opmeta", `<span class="pill">Main : ${O.hand.length}</span><span class="pill">Deck : ${O.deck.length}</span><span class="pill">Défausse : ${O.trash.length}</span>${O.gearFree.length ? `<span class="pill" title="${O.gearFree.map(deps.cardName).join(", ")}">Équipements libres : ${O.gearFree.length}</span>` : ""}`);
      html("mymeta", `<span class="pill">Deck : ${P.deck.length}</span><span class="pill" title="${P.trash.map(deps.cardName).join(", ")}">Défausse : ${P.trash.length}</span><span class="pill">Runes en réserve : ${P.runeDeck.length}</span>`);
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundStatusRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
