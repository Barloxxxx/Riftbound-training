/* Moteur de calcul et d'application du paiement, raccordé par dépendances. */
(function installPaymentEngine(global) {
  "use strict";

  function create(deps) {
    const required = [
      "getState", "cards", "domains", "labels", "hooks", "hasLegend",
      "stats", "log", "isRemote", "remotePay", "renderPay", "powerCount"
    ];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance PaymentEngine manquante : ${key}.`);
    }

    const state = () => deps.getState();
    // Les appels internes passent par les façades de la page (deps.facade) : les extensions
    // remplacent planPay, aiPay, applyPayment... et ces remplacements doivent s'appliquer
    // aussi quand le moteur s'appelle lui-même (comportement du script historique).
    const own = () => ({ planPay, isFree, applyPayment, aiPay });
    const api = typeof deps.facade === "function" ? () => ({ ...own(), ...deps.facade() }) : own;

    function costOf(key, side, options = {}) {
      const card = deps.cards[key];
      const player = state()[side];
      let energy = card.e;
      const power = { ...card.p };
      if (options.free) {
        energy = 0;
        for (const domain of Object.keys(power)) delete power[domain];
      } else {
        if (card.legion && player.played >= 1) energy = Math.max(0, energy - 2);
        if (player.res === 1 && player.heronDisc > 0) {
          for (let count = 0; count < player.heronDisc; count++) {
            energy = Math.max(0, energy - 2);
            let reduction = 2;
            for (const domain of Object.keys(power)) {
              while (reduction > 0 && power[domain] > 0) {
                power[domain]--;
                reduction--;
              }
            }
          }
        }
      }
      if (!options.free) energy = deps.hooks.cost(key, side, energy);
      if (options.acc) {
        energy++;
        power[card.acc] = (power[card.acc] || 0) + 1;
      }
      if (options.extra && card.extraCost) {
        for (const [domain, amount] of Object.entries(card.extraCost)) {
          power[domain] = (power[domain] || 0) + amount;
        }
      }
      if (options.alt) {
        if (options.alt.disc) energy = Math.max(0, energy - options.alt.disc);
        if (options.alt.pw) {
          const [domain, amount] = options.alt.pw;
          power[domain] = Math.max(0, (power[domain] || 0) - amount);
        }
      }
      if (options.extraF) power.F = (power.F || 0) + 1;
      return { e: energy, p: power };
    }

    function planPay(side, cost, isSpell) {
      const player = state()[side];
      const ready = player.runes.filter(rune => rune.ready);
      const needEnergy = Math.max(0, cost.e - player.pool.e);
      if (ready.length < needEnergy) return null;
      let anyAvailable = (isSpell ? (player.pool.L || 0) : 0) + (player.pool.X || 0);
      let legend = isSpell && deps.hasLegend(side, "kaisa") && player.legendReady;
      const plan = { exhaust: [], recycle: [], legend: false };
      const neededDomains = Object.keys(cost.p).filter(domain => domain !== "A" && cost.p[domain] > 0);
      plan.exhaust = [...ready]
        .sort((a, b) => (neededDomains.includes(b.dom) ? 1 : 0) - (neededDomains.includes(a.dom) ? 1 : 0))
        .slice(0, needEnergy);
      const used = new Set();
      const preference = (a, b) => (plan.exhaust.includes(b) || !b.ready ? 1 : 0)
        - (plan.exhaust.includes(a) || !a.ready ? 1 : 0);
      const takeAny = () => {
        if (anyAvailable > 0) { anyAvailable--; return true; }
        if (legend) { legend = false; plan.legend = true; return true; }
        return false;
      };

      for (const domain of neededDomains) {
        let missing = cost.p[domain] - (player.pool[domain] || 0);
        while (missing > 0) {
          if (takeAny()) { missing--; continue; }
          const candidates = player.runes.filter(rune => rune.dom === domain && !used.has(rune)).sort(preference);
          if (!candidates.length) return null;
          used.add(candidates[0]);
          plan.recycle.push(candidates[0]);
          missing--;
        }
      }

      let missingAny = cost.p.A || 0;
      const spare = deps.domains.reduce((total, domain) =>
        total + Math.max(0, (player.pool[domain] || 0) - (cost.p[domain] || 0)), 0);
      missingAny = Math.max(0, missingAny - spare);
      while (missingAny > 0) {
        if (takeAny()) { missingAny--; continue; }
        const candidates = player.runes.filter(rune => !used.has(rune)).sort(preference);
        if (!candidates.length) return null;
        used.add(candidates[0]);
        plan.recycle.push(candidates[0]);
        missingAny--;
      }
      return plan;
    }

    const canPay = (side, cost, isSpell) => !!api().planPay(side, cost, isSpell);
    const isFree = cost => cost.e === 0 && deps.powerCount(cost.p) === 0;

    function applyPayment(side, modes, useLegend, cost, label) {
      const game = state();
      const player = game[side];
      const exhausted = {};
      const recycled = {};
      for (const [rune, mode] of modes) {
        if (mode >= 1 && rune.ready) {
          rune.ready = false;
          player.pool.e++;
          exhausted[rune.dom] = (exhausted[rune.dom] || 0) + 1;
        }
        if (mode === 2) {
          player.runes.splice(player.runes.indexOf(rune), 1);
          player.runeDeck.push(rune.dom);
          player.pool[rune.dom] = (player.pool[rune.dom] || 0) + 1;
          recycled[rune.dom] = (recycled[rune.dom] || 0) + 1;
        }
      }
      if (useLegend) {
        player.legendReady = false;
        player.pool.L = (player.pool.L || 0) + 1;
        if (side === "P" && deps.stats()) game.st.legend++;
      }
      player.pool.e -= cost.e;
      const takeAny = amount => {
        const fromX = Math.min(amount, player.pool.X || 0);
        player.pool.X = (player.pool.X || 0) - fromX;
        player.pool.L -= amount - fromX;
      };
      for (const domain of deps.domains) {
        let amount = cost.p[domain] || 0;
        const fromDomain = Math.min(amount, player.pool[domain] || 0);
        player.pool[domain] -= fromDomain;
        amount -= fromDomain;
        if (amount > 0) takeAny(amount);
      }
      let anyPower = cost.p.A || 0;
      for (const domain of deps.domains) {
        const fromDomain = Math.min(anyPower, player.pool[domain] || 0);
        player.pool[domain] -= fromDomain;
        anyPower -= fromDomain;
      }
      if (anyPower > 0) takeAny(anyPower);
      const format = values => Object.entries(values)
        .map(([domain, amount]) => `${amount} ${deps.labels[domain]}`).join(" + ");
      const details = [];
      if (Object.keys(exhausted).length) details.push(`épuisée(s) : ${format(exhausted)}`);
      if (Object.keys(recycled).length) details.push(`recyclée(s) : ${format(recycled)}`);
      if (useLegend) details.push("Légende Kai'Sa utilisée");
      if (side === "P" || details.length) {
        deps.log(`${side === "P" ? "Paiement" : "L'adversaire paie"} ${label} — ${details.join(" · ") || "réserve utilisée"}.`, "S");
      }
    }

    function aiPay(cost, isSpell, label) {
      const f = api();
      if (f.isFree(cost)) return true;
      const plan = f.planPay("O", cost, isSpell);
      if (!plan) return false;
      const modes = new Map();
      plan.exhaust.forEach(rune => modes.set(rune, 1));
      plan.recycle.forEach(rune => modes.set(rune, 2));
      f.applyPayment("O", modes, plan.legend, cost, label);
      return true;
    }

    function pay(side, cost, isSpell, label) {
      const f = api();
      if (f.isFree(cost)) return Promise.resolve(true);
      if (deps.isRemote(side)) return deps.remotePay(cost, isSpell, label);
      if (side === "O") return Promise.resolve(f.aiPay(cost, isSpell, label));
      return new Promise(resolve => {
        state().pay = { cost, isSpell, label, res: resolve, modes: new Map(), legend: false };
        deps.renderPay();
      });
    }

    return Object.freeze({ costOf, planPay, canPay, isFree, applyPayment, aiPay, pay });
  }

  Object.defineProperty(global, "RiftboundPaymentEngine", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
