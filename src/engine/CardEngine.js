/* Dispatch des cartes selon leur type, avec ordre des règles conservé. */
(function installCardEngine(global) {
  "use strict";

  function create(deps) {
    const required = ["getState", "cards", "effects", "runEffect", "runHook", "stats", "isRemote", "fromHidden", "pickTarget", "targetFilter", "chooseUnit", "render", "toast", "spellCost", "costOf", "pay", "takeCard", "log", "counterWindow", "preSpell", "locate", "afterPlayed", "checkDeaths", "postSpell", "flushLater", "spendBuffCost", "altCost", "nextId", "cardName", "powerLabel", "putUnit", "beginCombat", "maybeCombat", "canPay", "chooseOption", "equipSide", "equipPlayer", "pickEquipOption", "aiEquip", "unitsOf", "bfOf", "strongestOf"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance CardEngine manquante : ${key}.`);
    }

    async function playSpell(side, key, card, options, fromHidden, context) {
      let targets = options.T || [];
      if ((side === "P" || deps.isRemote(side)) && deps.effects[key] && deps.effects[key].tg) {
        targets = [];
        for (const spec of deps.effects[key].tg) {
          const filter = deps.targetFilter(spec, side, targets, context);
          const target = side === "P"
            ? await deps.pickTarget(spec.prompt, filter, true)
            : await deps.chooseUnit(side, { prompt: spec.prompt, filter, optional: true });
          if (!target) { deps.render(); return false; }
          targets.push(target);
        }
      }
      const cost = deps.spellCost(side, key, targets, { free: fromHidden || options.free });
      if (card.preCost && !(await card.preCost(side, true))) {
        if (side === "P") deps.toast("Le coût supplémentaire de cette carte ne peut pas être payé.");
        deps.render();
        return false;
      }
      if (!(await deps.pay(side, cost, true, deps.cardName(key)))) { deps.render(); return false; }
      if (card.preCost && !(await card.preCost(side))) { deps.render(); return false; }
      if (options.spendBuff && !(await deps.spendBuffCost(side))) { deps.render(); return false; }
      deps.takeCard(side, key, options);
      deps.log(`${side === "P" ? "Tu joues" : "L'adversaire joue"} ${deps.cardName(key)}${fromHidden ? " (révélée depuis la face cachée, gratuite)" : ""}${targets.length ? " sur " + targets.map(unit => deps.cardName(unit.k)).join(" et ") : ""}.`, side);
      if (await deps.counterWindow(side, key, targets)) {
        deps.getState()[side].trash.push(key);
        deps.getState()[side].played++;
        deps.render();
        return true;
      }
      deps.preSpell(side, key);
      if (targets.some(unit => !deps.locate(unit.uid))) deps.log(`${deps.cardName(key)} n'a plus de cible valide.`, "S");
      else await deps.runEffect(key, side, targets, context);
      if (!card.banish) deps.getState()[side].trash.push(key);
      deps.afterPlayed(side, key);
      deps.checkDeaths();
      await deps.postSpell(side, key);
      await deps.flushLater();
      deps.render();
      return true;
    }

    async function playPlacedGear(side, key, card, options, fromHidden) {
      const cost = deps.costOf(key, side, { free: fromHidden });
      if (!(await deps.pay(side, cost, false, deps.cardName(key)))) return false;
      deps.takeCard(side, key, options);
      deps.getState()[side].playedGear = true;
      const gear = { gid: deps.nextId(), k: key, ready: !card.entersExhausted };
      deps.getState()[side].gear.push(gear);
      deps.log(`${side === "P" ? "Tu joues" : "L'adversaire joue"} ${deps.cardName(key)} (équipement posé sur le plateau).`, side);
      await deps.runHook(key, "onPlayGear", gear, side);
      deps.afterPlayed(side, key);
      deps.checkDeaths();
      await deps.flushLater();
      deps.render();
      return true;
    }

    async function playAttachableGear(side, key, card, options, fromHidden) {
      const cost = deps.costOf(key, side, { free: fromHidden });
      if (!(await deps.pay(side, cost, false, deps.cardName(key)))) return false;
      deps.takeCard(side, key, options);
      deps.getState()[side].playedGear = true;
      deps.log(`${side === "P" ? "Tu joues" : "L'adversaire joue"} ${deps.cardName(key)}${fromHidden ? " (révélé depuis la face cachée)" : ""}.`, side);
      if (fromHidden && key === "edge") {
        const target = await deps.chooseUnit(side, {
          prompt: "Edge of Night : choisis une unité alliée sur ce champ.",
          filter: unit => unit.owner === side && deps.bfOf(unit) === options.bf,
          ai: candidates => deps.strongestOf(candidates)
        });
        if (target) {
          target.gear.push({ k: key, turn: deps.getState().turnNo });
          deps.log(`Edge of Night s'attache gratuitement à ${deps.cardName(target.k)}.`, side);
        } else deps.getState()[side].gearFree.push(key);
      } else {
        deps.getState()[side].gearFree.push(key);
        const cardType = deps.cards[key];
        if (deps.isRemote(side)) {
          if (deps.unitsOf(side).length && deps.canPay(side, { e: 0, p: { [cardType.dom]: 1 } }, false) &&
            await deps.chooseOption(side, { title: deps.cardName(key), body: `Équiper ${deps.cardName(key)} maintenant ? (coût : 1 rune ${deps.powerLabel(cardType.dom)} à recycler)`, options: [{ label: "Choisir l'unité à équiper", value: true }, { label: "Plus tard", value: false }] })) {
            await deps.equipSide(side, deps.getState()[side].gearFree.length - 1);
          }
        } else if (side === "O") await deps.aiEquip();
        else if (deps.unitsOf("P").length && deps.canPay("P", { e: 0, p: { [cardType.dom]: 1 } }, false)) {
          const equipNow = await deps.pickEquipOption(deps.cardName(key), `Équiper ${deps.cardName(key)} maintenant ? (coût : 1 rune ${deps.powerLabel(cardType.dom)} à recycler)`, [{ label: "Choisir l'unité à équiper", value: true }, { label: "Plus tard", value: false }]);
          if (equipNow) await deps.equipPlayer(deps.getState().P.gearFree.length - 1);
        }
      }
      deps.afterPlayed(side, key);
      deps.render();
      return true;
    }

    async function playUnit(side, key, card, options, fromHidden) {
      const cost = deps.costOf(key, side, { free: fromHidden, acc: options.acc, extraF: options.extraF, extra: options.extra, alt: options.alt });
      if (card.preCost && !(await card.preCost(side, true))) return false;
      if (!(await deps.pay(side, cost, false, deps.cardName(key)))) return false;
      if (card.preCost && !(await card.preCost(side))) return false;
      if (options.alt && !(await deps.altCost(side, key, options.alt))) return false;
      deps.takeCard(side, key, options);
      const where = fromHidden ? options.bf : (options.at != null ? options.at : (options.ambush != null ? options.ambush : -1));
      deps.log(`${side === "P" ? "Tu joues" : "L'adversaire joue"} ${deps.cardName(key)}${fromHidden ? " (révélée depuis la face cachée, gratuite)" : options.at != null ? " sur " + deps.getState().bfs[options.at].name : options.ambush != null ? " en Ambush sur " + deps.getState().bfs[options.ambush].name : options.acc ? " avec Accelerate (prête)" : ""}${where < 0 && !options.acc ? (side === "P" ? " dans ta base" : " dans sa base") : ""}.`, side);
      await deps.putUnit(side, key, { where, ready: !!options.acc, fromHidden, extraF: options.extraF, extra: options.extra });
      deps.afterPlayed(side, key);
      deps.checkDeaths();
      await deps.flushLater();
      deps.render();
      if (deps.getState().pendingCombat) {
        const pending = deps.getState().pendingCombat;
        deps.getState().pendingCombat = null;
        await deps.beginCombat(pending.b, pending.att);
      } else if (where >= 0 && !deps.getState().combat) await deps.maybeCombat(where, side);
      return true;
    }

    async function playCard(side, key, options = {}) {
      const card = deps.cards[key];
      const fromHidden = options.from === "hidden";
      const context = { fromHidden, bf: fromHidden ? options.bf : null, forceBF: options.forceBF };
      if (fromHidden) deps.fromHidden(side, key);
      if (side === "P" && deps.stats()) {
        const game = deps.getState();
        if (fromHidden) game.st.hideFlip++;
        else if (game.combat && card.type === "spell") game.st.react++;
        if (options.ambush != null) game.st.ambush++;
      }

      if (card.type === "spell") return playSpell(side, key, card, options, fromHidden, context);
      if (card.type === "gear" && !card.equip) return playPlacedGear(side, key, card, options, fromHidden);
      if (card.type === "gear") return playAttachableGear(side, key, card, options, fromHidden);
      return playUnit(side, key, card, options, fromHidden);
    }

    return Object.freeze({ playCard });
  }

  Object.defineProperty(global, "RiftboundCardEngine", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
