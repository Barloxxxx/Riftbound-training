/* Vue des champs de bataille, des unités et des cartes face cachée. */
(function installBattlefieldRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "unitHTML", "cardName", "canFlip", "might", "isAttacking", "hasGank", "locate"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance BattlefieldRenderer manquante : ${key}.`);
    }

    function render(game) {
      if (!game) return;
      const selected = [...game.sel].map(id => deps.locate(id)).filter(Boolean);
      const selectedBase = selected.some(location => location.bf < 0);
      const selectedBattlefield = selected.some(location => location.bf >= 0);
      const selectedGank = selected.some(location => location.bf >= 0 && deps.hasGank(location.u));
      const chooseBattlefield = game.choose && game.choose.kind === "bf";

      deps.getElement("bfs").innerHTML = game.bfs.map((battlefield, index) => {
        const opponents = battlefield.units.filter(unit => unit.owner === "O");
        const allies = battlefield.units.filter(unit => unit.owner === "P");
        const strength = units => units.reduce((total, unit) => total +
          (unit.stun && game.combat && game.combat.b === index
            ? 0
            : deps.might(unit, deps.isAttacking(unit))), 0);
        const hidden = battlefield.hidden
          ? `<button class="facedown ${battlefield.hidden.owner === "P" ? "mine" : ""}" data-hid="${index}" title="Carte Hidden posée face cachée"><span class="cardback"></span><span><b>${battlefield.hidden.owner === "O" ? "Carte cachée de l'adversaire" : "Ta carte cachée : " + deps.cardName(battlefield.hidden.k)}</b><br>${deps.canFlip(battlefield, battlefield.hidden.owner) ? (battlefield.hidden.owner === "P" ? "Clique pour la jouer gratuitement (réaction)." : "Peut être jouée gratuitement, en réaction, à tout moment.") : "Posée ce tour-ci : jouable à partir du prochain tour."}</span></button>`
          : "";
        const hidden2 = battlefield.hidden2
          ? `<span class="facedown2 ${battlefield.hidden2.owner === "P" ? "mine" : ""}"><span class="cardback"></span>${battlefield.hidden2.owner === "O" ? "+1 carte cachée de l'adversaire (Bandle Tree)" : "+1 carte cachée : " + deps.cardName(battlefield.hidden2.k) + " (Bandle Tree)"}</span>`
          : "";
        const canSend = (selectedBase || selectedGank) && !chooseBattlefield;
        return `<section class="bf ${battlefield.ctrl ? "ctrl-" + battlefield.ctrl : ""} ${game.combat && game.combat.b === index ? "combat" : ""}" aria-label="${battlefield.name}">
      <div class="bfhead"><div><div class="bfname">${battlefield.name} <span class="owner">${battlefield.owner === "P" ? "(ton champ)" : "(champ adverse)"}</span></div><div class="bfeff">${battlefield.eff}</div></div>
      <span class="ctrl ${battlefield.ctrl || "N"}">${battlefield.ctrl === "P" ? "Contrôlé par toi" : battlefield.ctrl === "O" ? "Contrôlé par l'adversaire" : "Libre"}</span></div>${hidden}${hidden2}
      <div class="lane op">${opponents.map(deps.unitHTML).join("")}<span class="sum">${opponents.length ? `Adversaire : ${strength(opponents)} Might` : "Aucune unité adverse"}</span></div>
      <div class="lane me">${allies.map(deps.unitHTML).join("")}<span class="sum">${allies.length ? `Toi : ${strength(allies)} Might` : "Aucune de tes unités"}</span></div>
      <button class="btn primary dest ${canSend ? "show" : ""}" data-dest="${index}">Envoyer la sélection ici</button>
      ${chooseBattlefield && game.choose.filter(index) ? `<button class="btn primary" data-pickbf="${index}">Choisir ce champ</button>` : ""}
    </section>`;
      }).join("");

      deps.getElement("toBase").classList.toggle("show", selectedBattlefield);
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundBattlefieldRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
