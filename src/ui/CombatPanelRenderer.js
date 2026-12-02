/* Panneau de combat et de résolution du showdown. */
(function installCombatPanelRenderer(global) {
  "use strict";

  function create(deps) {
    const required = ["getElement", "combatSides", "might", "onResolveClick"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance CombatPanelRenderer manquante : ${key}.`);
    }

    function render(game) {
      if (!game) return;
      const panel = deps.getElement("combatbox");
      if (!game.combat) {
        panel.style.display = "none";
        return;
      }

      const combat = game.combat;
      const { att, def } = deps.combatSides(combat.b);
      const battlefield = game.bfs[combat.b];
      const attack = att.reduce((total, unit) => total + (unit.stun ? 0 : deps.might(unit, true)), 0);
      const defense = def.reduce((total, unit) => total + (unit.stun ? 0 : deps.might(unit, false)), 0);
      const stunned = [...att, ...def].some(unit => unit.stun);
      const resolve = `<button class="btn primary" id="resolve" ${game.busy || game.choose || game.pay ? "disabled" : ""}>J'ai fini : passer la main</button>`;

      panel.style.display = "";
      if (combat.sd) {
        panel.innerHTML = `<h3>Showdown sur ${battlefield.name}</h3><p>${combat.att === "P" ? "Tu vas conquérir ce champ de bataille" : "L'adversaire va conquérir ce champ de bataille"} : il n'y a pas d'unité adverse, ce n'est pas un combat.</p>
    <p>${combat.aiActs ? `L'adversaire a réagi ${combat.aiActs} fois. Tu peux répondre à nouveau.` : "Chacun peut encore jouer des sorts Action/Réaction ou sa carte cachée ici."}</p>
    ${resolve}<p class="runekey">Si personne ne réagit, la conquête a lieu.</p>`;
      } else {
        panel.innerHTML = `<h3>Combat sur ${battlefield.name}</h3><p>${combat.att === "P" ? "Tu attaques" : "L'adversaire attaque"} : <b>${attack}</b> Might contre <b>${defense}</b> en défense${stunned ? " (les unités étourdies n'infligent aucun dégât)" : ""}.</p>
    <p>${combat.aiActs ? `L'adversaire a réagi ${combat.aiActs} fois. Tu peux répondre à nouveau.` : "Tu peux jouer des sorts Action/Réaction, des unités Ambush ou ta carte cachée."}</p>
    ${resolve}<p class="runekey">Si l'adversaire ne réagit pas, le combat se résout.</p>`;
      }
      deps.getElement("resolve").onclick = deps.onResolveClick;
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundCombatPanelRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
