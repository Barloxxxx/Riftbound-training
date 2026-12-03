/* Orchestration des vues, interactions et états terminaux du plateau. */
(function installGameRenderer(global) {
  "use strict";

  function create(deps) {
    const required = [
      "getElement", "queryAll", "normalizeControl", "views", "mainAllowed", "canUndo",
      "history", "clickUnit", "clickCard", "moveSelection", "render", "clickHidden",
      "toast", "runPlayer", "equip", "empower", "activateLegend", "isOnline",
      "showNetworkEnd", "openModal", "reviewHTML", "decks",
      "closeModal", "newGame", "showDeckPicker"
    ];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance GameRenderer manquante : ${key}.`);
    }

    function renderUndo(game) {
      const button = deps.getElement("undo");
      if (!button) return;
      button.disabled = !deps.canUndo();
      button.title = deps.history.count
        ? `Annuler : ${deps.history.lastLabel}`
        : game.undoWhy
          ? `Impossible d'annuler plus loin : ${game.undoWhy}.`
          : "Rien à annuler";
      button.textContent = `↶ Annuler${deps.history.count ? ` (${deps.history.count})` : ""}`;
    }

    function bindActions(game) {
      deps.queryAll("[data-u]").forEach(element => {
        element.onclick = () => deps.clickUnit(+element.dataset.u);
      });
      deps.queryAll("#hand [data-h]").forEach(element => {
        element.onclick = () => deps.clickCard(+element.dataset.h, false);
      });
      const champion = deps.queryAll("[data-champ]")[0];
      if (champion) champion.onclick = () => deps.clickCard(0, true);
      deps.queryAll("[data-dest]").forEach(element => {
        element.onclick = () => deps.moveSelection(+element.dataset.dest);
      });
      deps.queryAll("[data-pickbf]").forEach(element => {
        element.onclick = () => {
          const resolve = game.choose.res;
          game.choose = null;
          resolve(+element.dataset.pickbf);
          deps.render();
        };
      });
      deps.queryAll("[data-hid]").forEach(element => {
        element.onclick = () => {
          const battlefield = +element.dataset.hid;
          if (game.bfs[battlefield].hidden && game.bfs[battlefield].hidden.owner === "P") {
            deps.clickHidden(battlefield);
          } else {
            deps.toast("Carte cachée de l'adversaire : tu ne sais pas ce que c'est. Prends-lui le champ pour la détruire.");
          }
        };
      });
      deps.queryAll("[data-eq]").forEach(element => {
        element.onclick = () => deps.runPlayer(() => deps.equip(+element.dataset.eq), "équipement");
      });
      deps.queryAll("[data-emp]").forEach(element => {
        element.onclick = event => {
          event.stopPropagation();
          deps.empower(+element.dataset.emp);
        };
      });
      const legendAction = deps.getElement("azirAct");
      if (legendAction) legendAction.onclick = deps.activateLegend;
    }

    function renderGameOver(game) {
      if (!game.over || game.shownEnd) return;
      const modal = deps.getElement("modal");
      if (modal.classList.contains("show")) {
        // Une fenêtre de la partie terminée (qui commence, main de départ, choix, paiement) n'a plus d'objet :
        // on la ferme pour afficher la fin de partie, sinon l'écran de fin ne s'ouvre jamais.
        const stale = modal.querySelector(".tossbox,#tossme,#mok,[data-opt],#payOk,#payAuto");
        if (!stale) return;
        deps.closeModal();
      }
      game.shownEnd = true;
      if (deps.isOnline()) {
        deps.showNetworkEnd();
        return;
      }
      const player = game.P, opponent = game.O;
      deps.openModal(`<h2>${game.winner === "P" ? "Victoire !" : "Défaite"}</h2><p>Score final : toi ${player.score} – ${opponent.score} ${deps.decks[opponent.deckKey].title}.</p>${deps.reviewHTML()}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="again">Rejouer le même matchup</button><button class="btn" id="pick">Changer de decks</button><button class="btn" id="endhome">Retour à l'accueil</button></div>`);
      const home = deps.getElement("endhome");
      if (home) home.onclick = () => { deps.closeModal(); if (deps.showHome) deps.showHome("play"); };
      deps.getElement("again").onclick = () => {
        deps.closeModal();
        deps.newGame(player.deckKey, opponent.deckKey);
      };
      deps.getElement("pick").onclick = () => deps.showDeckPicker();
    }

    function render(game) {
      if (!game) return;
      deps.normalizeControl();
      for (const view of [
        deps.views.status,
        deps.views.opponent,
        deps.views.baseZones,
        deps.views.resources,
        deps.views.battlefields,
        deps.views.player,
        deps.views.targetPrompt,
        deps.views.combatPanel
      ]) view.render(game);

      deps.getElement("endturn").disabled = !(deps.mainAllowed() && !game.choose && !game.pay && !game.busy);
      renderUndo(game);
      deps.views.activityFeed.render(game);
      bindActions(game);
      renderGameOver(game);
    }

    return Object.freeze({ render });
  }

  Object.defineProperty(global, "RiftboundGameRenderer", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
