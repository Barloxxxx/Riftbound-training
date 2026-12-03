/* Registre des règles : chaque fonction du moteur (kill, moveFx, resolveCombat, hooks XH...) est un
   « point d'accroche ». Les règles et les cartes s'y inscrivent en « couches » avec un identifiant et une
   position (order) explicites, au lieu de remplacer la fonction globale les unes après les autres.

   Une couche est une fabrique : (suivante) => nouvelle fonction. « suivante » est la composition de toutes
   les couches de position inférieure (la fonction de base au fond). Une couche qui ignore « suivante »
   remplace tout ce qui est en dessous d'elle (comme un remplacement complet dans l'ancien code).

   La composition ne dépend donc plus de l'ordre de chargement des fichiers : une couche peut être déclarée
   dans le fichier de sa carte tout en gardant sa place dans la chaîne.

   La fonction globale (window.kill, XH.might...) devient un répartiteur qui appelle la composition. */
(function installRuleRegistry(global) {
  "use strict";

  function create(deps) {
    if (!deps || typeof deps.read !== "function" || typeof deps.write !== "function") {
      throw new TypeError("RuleRegistry : dépendances read(nom) et write(nom, fonction) requises.");
    }
    const points = new Map(); // nom -> { base, layers: [{id, order, file, note, factory}], composed, dispatcher }

    function compose(point) {
      let fn = point.base;
      for (const layer of point.layers) {
        const inner = fn;
        fn = layer.factory(inner);
        if (typeof fn !== "function") throw new TypeError(`Couche ${layer.id} de ${point.name} : la fabrique doit renvoyer une fonction.`);
      }
      point.composed = fn;
      return fn;
    }

    function ensurePoint(name) {
      let point = points.get(name);
      if (point) return point;
      const base = deps.read(name);
      point = { name, base: typeof base === "function" ? base : function missingBase() { return undefined; }, layers: [], composed: null, dispatcher: null };
      point.dispatcher = function ruleDispatcher() {
        return (point.composed || compose(point)).apply(this, arguments);
      };
      point.dispatcher.__rulePoint = name;
      points.set(name, point);
      deps.write(name, point.dispatcher);
      return point;
    }

    /** Ajoute une couche. options : { id, order, file?, note? } ; factory : (suivante) => fonction. */
    function layer(name, options, factory) {
      if (typeof factory !== "function") throw new TypeError(`Couche de ${name} : fabrique manquante.`);
      const { id, order } = options || {};
      if (!id || typeof order !== "number") throw new TypeError(`Couche de ${name} : id et order (nombre) requis.`);
      const point = ensurePoint(name);
      if (point.layers.some(l => l.id === id)) throw new Error(`Couche ${id} déjà inscrite sur ${name}.`);
      if (point.layers.some(l => l.order === order)) throw new Error(`Position ${order} déjà prise sur ${name} (couche ${id}).`);
      point.layers.push({ id, order, file: options.file || "", note: options.note || "", factory });
      point.layers.sort((a, b) => a.order - b.order);
      point.composed = null;
      return point.dispatcher;
    }

    function list(name) {
      const point = points.get(name);
      return point ? point.layers.map(({ id, order, file, note }) => ({ id, order, file, note })) : [];
    }

    function names() { return [...points.keys()].sort(); }

    /** Description complète (pour la documentation et l'empreinte de vérification). */
    function describe(withSource = false) {
      const out = {};
      for (const name of names()) {
        out[name] = points.get(name).layers.map(l => {
          const row = { id: l.id, order: l.order, file: l.file, note: l.note };
          if (withSource) row.source = Function.prototype.toString.call(l.factory);
          return row;
        });
      }
      return out;
    }

    /** Points dont la fonction globale n'est plus le répartiteur (écrasée par du code hors registre). */
    function verify() {
      const problems = [];
      for (const [name, point] of points) {
        if (deps.read(name) !== point.dispatcher) problems.push(`${name} : la fonction globale a été remplacée hors du registre.`);
      }
      return problems;
    }

    return Object.freeze({ layer, list, names, describe, verify });
  }

  Object.defineProperty(global, "RiftboundRuleRegistry", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(typeof window !== "undefined" ? window : globalThis);
