/* Historique des actions annulables de la partie. */
(function installHistoryManager(global) {
  "use strict";

  function create(deps) {
    const required = ["getState", "setState", "isOnline", "mainAllowed", "clone", "render", "toast", "createSelection", "replayBlocked"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance HistoryManager manquante : ${key}.`);
    }

    const stack = [];
    let epoch = 0;
    let turnSnapshot = null;

    function stateSignature() {
      return JSON.stringify(deps.getState(), (key, value) =>
        key === "busy" || key === "sel" || (deps.transientKeys && deps.transientKeys.includes(key)) ? undefined : (value instanceof Set ? [...value] : value));
    }

    function clear(reason) {
      const game = deps.getState();
      if (stack.length && reason) game.undoWhy = reason;
      stack.length = 0;
      epoch++;
    }

    function reset(advanceEpoch = true) {
      stack.length = 0;
      if (advanceEpoch) epoch++;
    }

    function canUndo() {
      const game = deps.getState();
      return !deps.isOnline() && stack.length > 0 && deps.mainAllowed() &&
        !game.busy && !game.choose && !game.pay;
    }

    function undo() {
      if (!canUndo()) return;
      const snapshot = stack.pop();
      const game = deps.clone(snapshot.g);
      game.busy = false;
      game.sel = deps.createSelection();
      deps.setState(game);
      deps.toast(`↶ Action annulée : ${snapshot.label}`);
      deps.render();
    }

    async function run(action, label) {
      let game = deps.getState();
      if (game.busy) return;
      const undoable = !deps.isOnline() && deps.mainAllowed() && !game.over;
      let snapshot = null;
      let signature = null;
      const startingEpoch = epoch;
      if (undoable) {
        const copy = deps.clone({ ...game, busy: false, sel: deps.createSelection() });
        snapshot = { g: copy, label: label || "dernière action" };
        signature = stateSignature();
      }
      game.busy = true;
      deps.render();
      try {
        await action();
      } finally {
        game = deps.getState();
        game.busy = false;
        if (snapshot && startingEpoch === epoch && !game.over && !game.combat && stateSignature() !== signature) {
          stack.push(snapshot);
          if (stack.length > 30) stack.shift();
        }
        deps.render();
      }
    }

    function captureTurn() {
      const game = deps.getState();
      turnSnapshot = {
        g: deps.clone({ ...game, busy: false, sel: deps.createSelection() }),
        gid: game.gid,
        turn: game.turnNo
      };
    }

    function canReplayTurn(analysisBusy = false) {
      const game = deps.getState();
      return !!(turnSnapshot && game && !analysisBusy && turnSnapshot.gid === game.gid &&
        !deps.replayBlocked() && !game.busy && !game.choose && !game.pay &&
        (game.over || (game.active === "P" && game.turnNo === turnSnapshot.turn)));
    }

    function replayTurn(analysisBusy = false) {
      if (!canReplayTurn(analysisBusy)) return false;
      const game = deps.clone(turnSnapshot.g);
      game.busy = false;
      game.sel = deps.createSelection();
      game.replayed = true;
      game.over = false;
      game.shownEnd = false;
      deps.setState(game);
      reset();
      return true;
    }
    function snapshotStack() { return stack.slice(); }
    function restoreStack(entries) {
      stack.length = 0;
      if (Array.isArray(entries)) stack.push(...entries);
    }

    return Object.freeze({
      canReplayTurn, canUndo, captureTurn, clear, replayTurn, reset, restoreStack, run, snapshotStack, stateSignature, undo,
      get count() { return stack.length; },
      get epoch() { return epoch; },
      get lastLabel() { return stack.length ? stack[stack.length - 1].label : null; }
    });
  }

  Object.defineProperty(global, "RiftboundHistoryManager", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
