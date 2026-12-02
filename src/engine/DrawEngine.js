/* Gestion de la pioche, de la fatigue et du déplacement d'une carte de main. */
(function installDrawEngine(global) {
  "use strict";

  function create(deps) {
    const required = ["getState", "cards", "shuffle", "enemy", "stats", "checkWin", "log", "cardName", "undoClear"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance DrawEngine manquante : ${key}.`);
    }

    function draw(side, silent) {
      const game = deps.getState();
      const player = game[side];
      if (side === "P" && game.phase === "action") deps.undoClear("tu as pioché une carte");
      if (!player.deck.length) {
        if (!player.trash.length) return;
        player.deck = deps.shuffle(player.trash.filter(key => !deps.cards[key].token));
        player.trash = [];
        if (game.over) return;
        game[deps.enemy(side)].score++;
        if (deps.stats()) {
          side === "P" ? game.st.burn++ : game.st.oBurn++;
        }
        deps.checkWin();
        deps.log(`${side === "P" ? "Tu n'as" : "L'adversaire n'a"} plus de cartes : la défausse est remélangée et ${side === "P" ? "l'adversaire gagne" : "tu gagnes"} 1 point (burn out).`, "S");
        deps.checkWin();
      }
      const key = player.deck.shift();
      if (!key) return;
      player.hand.push(key);
      if (!silent) {
        deps.log(side === "P" ? `Tu pioches ${deps.cardName(key)}.` : "L'adversaire pioche 1 carte.",
          side, side === "P" ? "L'adversaire pioche 1 carte." : `Tu pioches ${deps.cardName(key)}.`);
      }
    }

    function takeCard(side, key, options) {
      const game = deps.getState();
      const player = game[side];
      if (options.from === "hidden") {
        game.bfs[options.bf].hidden = null;
        return;
      }
      if (options.from === "champ") {
        player.champ = null;
        return;
      }
      const index = side === "P" && options.idx != null && player.hand[options.idx] === key
        ? options.idx
        : player.hand.indexOf(key);
      player.hand.splice(index, 1);
    }

    return Object.freeze({ draw, takeCard });
  }

  Object.defineProperty(global, "RiftboundDrawEngine", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
