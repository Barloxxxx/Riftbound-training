/* Bus synchrone pour publier des changements sans coupler les couches entre elles. */
(function installEventBus(global) {
  "use strict";

  function eventName(value) {
    if (typeof value !== "string" || value.length === 0 || value.trim() !== value) {
      throw new TypeError("Le nom d'événement doit être une chaîne non vide.");
    }
    return value;
  }

  function create(options = {}) {
    const listeners = new Map();
    const reportError = typeof options.onError === "function"
      ? options.onError
      : (error, context) => {
          if (global.console && typeof global.console.error === "function") {
            global.console.error("Erreur dans un écouteur d'événement", context.event, error);
          }
        };

    function removeRecord(name, record) {
      const group = listeners.get(name);
      if (!group || !group.delete(record)) return false;
      record.active = false;
      if (group.size === 0) listeners.delete(name);
      return true;
    }

    function subscribe(name, handler, once) {
      eventName(name);
      if (typeof handler !== "function") throw new TypeError("L'écouteur doit être une fonction.");
      const group = listeners.get(name) || new Set();
      const record = { handler, once, active: true };
      group.add(record);
      listeners.set(name, group);
      let subscribed = true;
      return function unsubscribe() {
        if (!subscribed) return false;
        subscribed = false;
        return removeRecord(name, record);
      };
    }

    function safelyReport(error, context) {
      try {
        reportError(error, context);
      } catch (reportingError) {
        if (global.console && typeof global.console.error === "function") {
          global.console.error("Erreur du gestionnaire d'erreurs EventBus", reportingError);
        }
      }
    }

    const bus = {
      on(name, handler) {
        return subscribe(name, handler, false);
      },

      once(name, handler) {
        return subscribe(name, handler, true);
      },

      off(name, handler) {
        eventName(name);
        if (typeof handler !== "function") throw new TypeError("L'écouteur doit être une fonction.");
        const group = listeners.get(name);
        if (!group) return 0;
        let removed = 0;
        for (const record of [...group]) {
          if (record.handler === handler && removeRecord(name, record)) removed += 1;
        }
        return removed;
      },

      emit(name, payload) {
        eventName(name);
        const group = listeners.get(name);
        if (!group || group.size === 0) return 0;
        let invoked = 0;
        for (const record of [...group]) {
          if (!record.active) continue;
          if (record.once) removeRecord(name, record);
          invoked += 1;
          try {
            record.handler(payload, name);
          } catch (error) {
            safelyReport(error, { event: name, handler: record.handler });
          }
        }
        return invoked;
      },

      clear(name) {
        if (name === undefined) {
          for (const group of listeners.values()) {
            for (const record of group) record.active = false;
          }
          const count = [...listeners.values()].reduce((total, group) => total + group.size, 0);
          listeners.clear();
          return count;
        }
        eventName(name);
        const group = listeners.get(name);
        if (!group) return 0;
        for (const record of group) record.active = false;
        listeners.delete(name);
        return group.size;
      },

      listenerCount(name) {
        eventName(name);
        return listeners.get(name)?.size || 0;
      }
    };

    return Object.freeze(bus);
  }

  Object.defineProperty(global, "RiftboundEventBus", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create, events: create() }),
    writable: false
  });
})(window);
