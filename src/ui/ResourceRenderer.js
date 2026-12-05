/* Vues des runes, de la réserve de ressources et des équipements libres. */
(function installResourceRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "domains", "domainLabels", "domainColors", "decks", "cards", "cardName", "mainAllowed", "unitsOf"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance ResourceRenderer manquante : ${key}.`);
    }

    function renderRunes(side, runes, emptyLabel) {
      const markup = runes.map(rune =>
        `<span class="rune ${rune.dom} ${rune.ready ? "" : "ex"}" title="Rune ${deps.domainLabels[rune.dom]} ${rune.ready ? "prête" : "épuisée"}">${rune.dom}</span>`
      ).join("");
      deps.getElement(side === "O" ? "orunes" : "prunes").innerHTML = markup || `<span class="sum">${emptyLabel}</span>`;
    }

    function render(game) {
      if (!game) return;
      const P = game.P, O = game.O;
      renderRunes("O", O.runes, "Aucune");
      renderRunes("P", P.runes, "Aucune rune");

      const domains = [...new Set(Object.keys(deps.decks[P.deckKey].runes))];
      const pool = P.pool;
      const poolText = ["e", ...deps.domains, "L"].filter(domain => pool[domain])
        .map(domain => domain === "e"
          ? `${pool.e} énergie`
          : domain === "L"
            ? `${pool.L} rune${pool.L>1?"s":""} offerte${pool.L>1?"s":""} par la Légende`
            : `${pool[domain]} ${deps.domainLabels[domain]}`)
        .join(" · ");
      const domainLegend = domains.map(domain =>
        `${deps.domainLabels[domain]} = ${deps.domainColors[domain]}`
      ).join(" · ");
      deps.getElement("pool").innerHTML = `<span class="runekey">${domainLegend} · Couchée et grisée = épuisée</span>${poolText ? ` · <b>Réserve : ${poolText}</b>` : ""}`;

      deps.getElement("gearfree").innerHTML = P.gearFree.length
        ? `<span class="sum">Tes équipements libres (dans ta base) :</span> ${P.gearFree.map((key, index) => {
          const card = deps.cards[key];
          const button = deps.mainAllowed() && deps.unitsOf("P").length
            ? ` <button class="btn small" data-eq="${index}">Équiper (1 ${deps.domainLabels[card.dom]})</button>`
            : "";
          return `<span class="gchip">${deps.cardName(key)} (+${card.bonus})${button}</span>`;
        }).join(" ")}`
        : "";
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundResourceRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
