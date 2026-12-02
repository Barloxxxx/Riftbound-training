/* Vues des légendes, champions et cartes en main. */
(function installPlayerZoneRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "decks", "cards", "legendCard", "cardHTML", "playOptions", "cardName"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance PlayerZoneRenderer manquante : ${key}.`);
    }

    function renderOpponent(game) {
      if (!game) return;
      const O = game.O;
      const opponentChampion = O.champ
        ? `<div class="lcard op"><b>Champion : ${deps.cardName(O.champ)}</b>${deps.cards[O.champ].text}<div class="st">${deps.cards[O.champ].e} énergie · ${deps.cards[O.champ].might} Might</div></div>`
        : "";
      deps.getElement("oplegend").innerHTML = deps.legendCard("O") + opponentChampion;
    }

    function renderPlayer(game) {
      if (!game) return;
      const P = game.P;
      const playerChampion = P.champ
        ? deps.cardHTML(P.champ, `data-champ="1"`, `champ ${deps.playOptions(P.champ, { from: "champ" }).length ? "ok" : "no"}`)
        : deps.decks[P.deckKey].champ
          ? `<div class="lcard used"><b>Zone de champion</b>${deps.cardName(deps.decks[P.deckKey].champ)} a été joué.</div>`
          : "";
      deps.getElement("legend").innerHTML = deps.legendCard("P") + playerChampion;

      deps.getElement("hand").innerHTML = P.hand.map((key, index) =>
        deps.cardHTML(key, `data-h="${index}"`, deps.playOptions(key, { from: "hand", idx: index }).length ? "ok" : "no")
      ).join("") || '<span class="sum">Main vide</span>';
    }

    return Object.freeze({ renderOpponent, renderPlayer });
  }

  Object.defineProperty(global, "RiftboundPlayerZoneRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
