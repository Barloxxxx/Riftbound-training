/* Accès résilient au stockage local du navigateur, sans imposer de schéma. */
(function installStorageManager(global) {
  "use strict";

  function storage() {
    try {
      return global.localStorage || null;
    } catch (_) {
      return null;
    }
  }

  function getItem(key) {
    const store = storage();
    if (!store) return null;
    try {
      return store.getItem(String(key));
    } catch (_) {
      return null;
    }
  }

  function setItem(key, value) {
    const store = storage();
    if (!store) return false;
    try {
      store.setItem(String(key), String(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function removeItem(key) {
    const store = storage();
    if (!store) return false;
    try {
      store.removeItem(String(key));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getJSON(key, fallback) {
    const raw = getItem(key);
    if (raw === null || raw === "") return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function setJSON(key, value) {
    try {
      return setItem(key, JSON.stringify(value));
    } catch (_) {
      return false;
    }
  }

  // Préserve l'API historique LS.get/LS.set pendant la migration des appelants.
  const json = Object.freeze({
    get: getJSON,
    set(key, value) {
      setJSON(key, value);
    }
  });

  Object.defineProperty(global, "RiftboundStorage", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ getItem, setItem, removeItem, getJSON, setJSON, json }),
    writable: false
  });
})(window);
