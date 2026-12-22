/* Règles de combat et calcul des dégâts. */
(function installCombatEngine(global) {
  "use strict";

  function create(deps) {
    const required = ["getState", "cards", "enemy", "cardName", "unitsOf", "bfOf", "chooseUnit", "chooseOption", "stunBy", "kennenStun", "removeUnit", "strongestOf", "attackHooks", "assign", "hasTank", "might", "immune", "applyDeaths", "stats", "updateControl", "draw", "flushLater", "clearHistory", "log", "render"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance CombatEngine manquante : ${key}.`);
    }

    function combatSides(index) {
      const game = deps.getState();
      const battlefield = game.bfs[index];
      const attacker = game.combat ? game.combat.att : null;
      return {
        att: battlefield.units.filter(unit => unit.owner === attacker),
        def: battlefield.units.filter(unit => unit.owner !== attacker)
      };
    }

    async function startCombat(index, attacker) {
      const game = deps.getState();
      let resolveDone;
      const done = new Promise(resolve => { resolveDone = resolve; });
      game.combat = { b: index, att: attacker, done: resolveDone, aiActs: 0 };
      game.prio = "P";
      deps.clearHistory("un combat a eu lieu");
      deps.log(`Combat sur ${game.bfs[index].name} ! ${attacker === "P" ? "Tu attaques." : "L'adversaire attaque."}`, "S");
      deps.render();

      const battlefield = game.bfs[index];
      const { att, def } = combatSides(index);
      const defender = deps.enemy(attacker);
      for (const unit of att) {
        if (unit.k === "vi") {
          const target = await deps.chooseUnit(attacker, {
            prompt: "Vi attaque : choisis une unité ennemie ici à étourdir.",
            filter: candidate => candidate.owner === defender && deps.bfOf(candidate) === index,
            ai: candidates => deps.strongestOf(candidates)
          });
          if (target) {
            deps.stunBy(attacker, target);
            deps.log(`Vi attaque : ${deps.cardName(target.k)} est étourdie.`, attacker);
          }
        }
        if (unit.k === "kennen") await deps.kennenStun(unit, attacker, index);
        if (unit.k === "azirS") {
          const tokens = deps.unitsOf(attacker).filter(candidate => deps.cards[candidate.k].token && deps.bfOf(candidate) !== index);
          if (tokens.length) {
            const T = (fr, en) => (typeof tl === "function" ? tl(fr, en) : fr);
            // « autant de tes unités créées que tu le désires » : toutes, aucune ou une sélection
            const mode = await deps.chooseOption(attacker, {
              title: T("Azir attaque", "Azir attacks"),
              body: T(`Quels jetons déplacer sur ${battlefield.name} pour rejoindre l'attaque ? (${tokens.length} disponible(s))`, `Which tokens move to ${battlefield.name} to join the attack? (${tokens.length} available)`),
              options: [{ label: T("Tous", "All"), value: "all" }, { label: T("Choisir un par un", "Choose one by one"), value: "pick" }, { label: T("Aucun", "None"), value: "none" }],
              ai: () => "all"
            });
            let moved = [];
            if (mode === "all") moved = tokens.slice();
            else if (mode === "pick") {
              for (;;) {
                const left = tokens.filter(t => !moved.includes(t));
                if (!left.length) break;
                const pick = await deps.chooseUnit(attacker, {
                  prompt: T(`Azir : choisis un jeton à déplacer sur ${battlefield.name} (Annuler pour terminer)`, `Azir: choose a token to move to ${battlefield.name} (Cancel to finish)`),
                  filter: u => left.includes(u), optional: true, ai: c => c[0]
                });
                if (!pick) break;
                moved.push(pick);
              }
            }
            if (moved.length) {
              moved.forEach(token => { deps.removeUnit(token); battlefield.units.push(token); });
              deps.log(`Azir attaque : ${moved.length} jeton(s) le rejoignent.`, attacker);
            }
          }
        }
      }
      await deps.attackHooks(attacker, index, att, def);
      if (battlefield.key === "fortified" && def.length) {
        const target = await deps.chooseUnit(defender, {
          prompt: "Fortified Position : une de tes unités ici gagne Shield 2 pour ce combat.",
          filter: candidate => candidate.owner === defender && deps.bfOf(candidate) === index,
          ai: candidates => candidates.reduce((best, candidate) => !best || deps.might(candidate) > deps.might(best) ? candidate : best, null)
        });
        if (target) {
          target.tmp.shield = (target.tmp.shield || 0) + 2;
          target.tmp.fortSh = (target.tmp.fortSh || 0) + 2;
          deps.log(`Fortified Position : ${deps.cardName(target.k)} gagne Shield 2 (+2 Might en défense) pour ce combat.`, defender);
        }
      }
      deps.render();
      return { done };
    }

    function sortForDamage(list, mightFor) {
      return [...list].sort((a, b) =>
        (deps.hasTank(b) ? 1 : 0) - (deps.hasTank(a) ? 1 : 0) ||
        (deps.cards[a.k].backline ? 1 : 0) - (deps.cards[b.k].backline ? 1 : 0) ||
        (mightFor(a) - a.dmg) - (mightFor(b) - b.dmg));
    }

    function assign(damage, targets, asAttacker) {
      const mightFor = unit => Math.max(1, deps.might(unit, asAttacker));
      const targetsInOrder = sortForDamage(targets, mightFor);
      const dealer = targetsInOrder.length ? deps.enemy(targetsInOrder[0].owner) : null;
      const elder = dealer && deps.unitsOf(dealer).some(unit => unit.k === "u118");
      const multiplier = target => target.tmp && target.tmp.double ? 2 : 1;
      const needed = target => elder && !(deps.immune && deps.immune(target))
        ? (target.dmg > 0 ? 0 : 1)
        : Math.max(0, mightFor(target) - target.dmg);
      for (const target of targetsInOrder) {
        if (damage <= 0) break;
        const amount = Math.min(Math.ceil(needed(target) / multiplier(target)), damage);
        target.dmg += amount * multiplier(target);
        damage -= amount;
      }
      if (damage > 0 && targetsInOrder.length) {
        const last = targetsInOrder[targetsInOrder.length - 1];
        last.dmg += damage * multiplier(last);
      }
    }

    function simulateH(index, hypothesis = {}) {
      const game = deps.getState();
      const attacker = game.combat.att;
      const battlefield = game.bfs[index];
      let entities = battlefield.units
        .filter(unit => !(hypothesis.remove && hypothesis.remove.has(unit.uid)))
        .map(unit => {
          const isAttacker = unit.owner === attacker;
          let power = deps.might(unit, isAttacker);
          const change = (hypothesis.plus && hypothesis.plus[unit.uid]) || 0;
          power = change < 0 ? Math.max(power + change, Math.min(1, power)) : power + change;
          return {
            uid: unit.uid, owner: unit.owner, m: power,
            dmg: unit.dmg + ((hypothesis.dmg && hypothesis.dmg[unit.uid]) || 0),
            tank: deps.hasTank(unit) || !!(hypothesis.tank && hypothesis.tank.has(unit.uid)), back: !!deps.cards[unit.k].backline,
            stun: unit.stun || (hypothesis.stun && hypothesis.stun.has(unit.uid))
          };
        });
      (hypothesis.add || []).forEach(unit => entities.push({ uid: -1, owner: unit.owner, m: unit.m, dmg: 0, tank: false, back: false, stun: false }));
      if (hypothesis.swap) {
        const first = entities.find(entity => entity.uid === hypothesis.swap[0]);
        const second = entities.find(entity => entity.uid === hypothesis.swap[1]);
        if (first && second) [first.m, second.m] = [second.m, first.m];
      }
      entities = entities.filter(entity => entity.dmg < Math.max(1, entity.m));
      const attacking = entities.filter(entity => entity.owner === attacker);
      const defending = entities.filter(entity => entity.owner !== attacker);
      const totalMight = side => side.reduce((sum, entity) => sum + (entity.stun ? 0 : entity.m), 0);
      // Imperial Decree (actif, ou envisagé par le bot) : l'unité qui reçoit le reste des dégâts meurt aussi.
      // Les dégâts létaux restent égaux à la Might (Core Rules 142.4.b, 467.2.c.3-4).
      const decree = !!(hypothesis.decree || game.decree);
      const kills = (damage, side) => {
        let count = 0;
        [...side].sort((a, b) => (b.tank ? 1 : 0) - (a.tank ? 1 : 0) || (a.back ? 1 : 0) - (b.back ? 1 : 0) || (a.m - a.dmg) - (b.m - b.dmg))
          .forEach(entity => {
            const needed = Math.max(1, entity.m) - entity.dmg;
            if (damage >= needed) { damage -= needed; count++; } else { if (decree && damage > 0) count++; damage = 0; }
          });
        return count;
      };
      return {
        attAlive: attacking.length - kills(totalMight(defending), attacking),
        defAlive: defending.length - kills(totalMight(attacking), defending)
      };
    }

    function goodFor(side, result) {
      const attacker = deps.getState().combat.att;
      return attacker === side ? result.defAlive === 0 && result.attAlive > 0 : result.defAlive > 0;
    }

    async function resolveCombat() {
      const game = deps.getState();
      const combat = game.combat;
      const index = combat.b;
      const battlefield = game.bfs[index];
      const { att, def } = combatSides(index);
      if (att.length && def.length) {
        const attackTotal = att.reduce((sum, unit) => sum + (unit.stun ? 0 : deps.might(unit, true)), 0);
        const defendTotal = def.reduce((sum, unit) => sum + (unit.stun ? 0 : deps.might(unit, false)), 0);
        deps.log(`Combat : attaquants ${attackTotal} Might contre défenseurs ${defendTotal} Might.`, "S");
        deps.assign(attackTotal, def, false);
        deps.assign(defendTotal, att, true);
        // Nettoyage du combat (CR 323.4, 466.1.a.1) : les morts sont repérées, toutes les unités sont soignées,
        // puis seulement les Deathknells se résolvent. Leurs dégâts ne s'ajoutent donc pas à ceux du combat.
        const lethal = deps.lethal || (unit => unit.dmg > 0 && unit.dmg >= Math.max(1, deps.might(unit, unit.owner === combat.att)));
        const everyone = [...game.P.base, ...game.O.base, ...game.bfs.flatMap(bf => bf.units)];
        const dying = everyone.filter(unit => lethal(unit));
        everyone.forEach(unit => { if (!dying.includes(unit)) unit.dmg = 0; });
        deps.applyDeaths();
        battlefield.units.forEach(unit => { if (dying.includes(unit)) unit.dmg = 0; }); // sauvée de la mort
      } else battlefield.units.forEach(unit => { unit.dmg = 0; });
      const { att: remainingAtt, def: remainingDef } = combatSides(index);
      const stats = deps.stats();
      if (stats) {
        const attackerWasPlayer = combat.att === "P";
        const before = [...att, ...def];
        const after = new Set([...remainingAtt, ...remainingDef]);
        before.filter(unit => !after.has(unit) && !deps.cards[unit.k].token)
          .forEach(unit => { unit.owner === "P" ? stats.lost++ : stats.killed++; });
        if (attackerWasPlayer) {
          stats.att++;
          if (remainingAtt.length && !remainingDef.length) stats.attWon++;
          else if (!remainingAtt.length) stats.attLost++;
          else stats.attBounce++;
        } else if (def.length) {
          stats.def++;
          if (remainingDef.length && !remainingAtt.length) stats.defWon++;
          else if (!remainingDef.length) stats.defLost++;
        }
      }
      game.combat = null;
      game.prio = game.active;
      if (remainingAtt.length && remainingDef.length) {
        remainingAtt.forEach(unit => {
          battlefield.units.splice(battlefield.units.indexOf(unit), 1);
          game[unit.owner].base.push(unit);
        });
        deps.log("Les deux camps survivent : les attaquants retournent dans leur base.", "S");
        if ((game[combat.att].gear || []).some(gear => gear.k === "o227")) {
          remainingDef.forEach(unit => {
            battlefield.units.splice(battlefield.units.indexOf(unit), 1);
            game[unit.owner].base.push(unit);
          });
          battlefield.ctrl = null;
          deps.log("Symbol of the Solari : toutes les unités sont rappelées.", "S");
        }
      } else if (remainingAtt.length) await deps.updateControl(index);
      else if (remainingDef.length && battlefield.ctrl !== remainingDef[0].owner) battlefield.ctrl = remainingDef[0].owner;
      battlefield.units.filter(unit => unit.k === "nidalee").forEach(unit => {
        deps.draw(unit.owner, true);
        deps.log(`Nidalee gagne le combat : ${unit.owner === "P" ? "tu pioches" : "l'adversaire pioche"} 1.`, unit.owner);
      });
      await deps.flushLater();
      deps.render();
      combat.done();
    }

    return Object.freeze({ assign, combatSides, goodFor, resolveCombat, simulateH, sortForDamage, startCombat });
  }

  Object.defineProperty(global, "RiftboundCombatEngine", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
