/* Registre dynamique, ciblage et exécution des effets de cartes. */
(function installEffectEngine(global) {
  "use strict";

  function create(deps) {
    const required = ["effects", "allUnits", "bfOf"];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance EffectEngine manquante : ${key}.`);
    }
    const effects = deps.effects;

    function get(key) { return effects[key]; }
    function has(key) { return !!effects[key]; }
    function register(key, effect) {
      effects[key] = effect;
      return effect;
    }
    function keys() { return Object.keys(effects); }

    function targetFilter(spec, side, picks, context) {
      return unit => {
        if (spec.who === "enemy" && unit.owner === side) return false;
        if (spec.who === "friendly" && unit.owner !== side) return false;
        const battlefield = deps.bfOf(unit);
        if ((spec.at === "bf" || spec.at === "same") && battlefield < 0) return false;
        if (spec.at === "same" && picks.length && battlefield !== deps.bfOf(picks[0])) return false;
        if (spec.notSame && picks.includes(unit)) return false;
        if (context && context.bf != null && battlefield !== context.bf) return false;
        return true;
      };
    }

    // Le filtre de la page (tgFilter) est enveloppé par les extensions (spec.filter, filterP, unités
    // inciblables, protections) : hasTargets doit l'utiliser, comme le script historique.
    const filterFor = (...args) => (typeof deps.targetFilter === "function" ? deps.targetFilter : targetFilter)(...args);

    function hasTargets(key, side, context) {
      const effect = get(key);
      if (!effect || !effect.tg) return true;
      const first = deps.allUnits().filter(filterFor(effect.tg[0], side, [], context));
      if (!first.length) return false;
      if (effect.tg.length > 1) {
        return first.some(target => deps.allUnits().some(filterFor(effect.tg[1], side, [target], context)));
      }
      return true;
    }

    function run(key, ...args) {
      return effects[key].run(...args);
    }

    function hasHook(key, hook) {
      return !!(effects[key] && typeof effects[key][hook] === "function");
    }

    function runHook(key, hook, ...args) {
      if (!hasHook(key, hook)) return undefined;
      return effects[key][hook](...args);
    }

    function runAction(key, path, ...args) {
      let action = effects[key];
      for (const part of path.split(".")) action = action && action[part];
      return typeof action === "function" ? action(...args) : undefined;
    }

    return Object.freeze({ get, has, hasHook, hasTargets, keys, register, run, runAction, runHook, targetFilter });
  }

  Object.defineProperty(global, "RiftboundEffectEngine", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
