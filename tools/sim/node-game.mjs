// Charge le jeu (src/, comme dist/app.js) dans Node, sans navigateur : un faux DOM « attrape-tout »
// suffit, le bot et le moteur n'ont besoin que de G et des fonctions de jeu. Sert aux bancs d'essai rapides.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "../..");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");

// Objet qui accepte tout : propriétés, appels, new, itération vide, conversion en "" / 0.
function stub(name = "el") {
  const store = Object.create(null);
  const fn = function () {};
  const special = {
    then: undefined, length: 0, children: [], childNodes: [], options: [], files: [], classList: null, style: null, dataset: null,
    textContent: "", innerHTML: "", innerText: "", value: "", id: "", className: "", tagName: "DIV", nodeName: "DIV",
    checked: false, disabled: false, hidden: false, scrollTop: 0, scrollLeft: 0, offsetWidth: 0, offsetHeight: 0,
    clientWidth: 1200, clientHeight: 800, scrollHeight: 0, scrollWidth: 0, parentNode: null, parentElement: null,
    firstChild: null, lastChild: null, firstElementChild: null, nextSibling: null, previousSibling: null, isConnected: false,
  };
  const p = new Proxy(fn, {
    get(t, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return h => (h === "number" ? 0 : "");
      if (k === Symbol.iterator) return function* () {};
      if (typeof k === "symbol") return undefined;
      if (k === "toString") return () => "";
      if (k === "valueOf") return () => 0;
      if (k === "classList") return store[k] = classList();
      if (k === "style") return store[k] = new Proxy({ setProperty() {}, removeProperty() {}, getPropertyValue: () => "" }, { get: (o, kk) => kk in o ? o[kk] : "", set: () => true });
      if (k === "dataset") return store[k] = {};
      if (k in special) return Array.isArray(special[k]) ? [] : special[k];
      if (k === "getBoundingClientRect") return () => ({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
      if (/^(querySelectorAll|getElementsBy)/.test(k)) return () => [];
      if (/^(querySelector|closest|getAttribute|matches|contains|hasAttribute|item)$/.test(k)) return () => (k === "matches" || k === "contains" || k === "hasAttribute" ? false : null);
      if (/^(animate)$/.test(k)) return () => ({ finished: Promise.resolve(), onfinish: null, cancel() {}, addEventListener() {} });
      return stub(name + "." + String(k));
    },
    set(t, k, v) { store[k] = v; return true; },
    apply() { return stub(name + "()"); },
    construct() { return stub("new " + name); },
    has() { return true; },
  });
  return p;
}
function classList() {
  const s = new Set();
  return { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x),
    toggle: (x, f) => { const on = f === undefined ? !s.has(x) : f; on ? s.add(x) : s.delete(x); return on; }, replace() {}, get length() { return s.size; }, [Symbol.iterator]: () => s[Symbol.iterator]() };
}

// setTimeout(f, 0) vaut 1 ms dans Node (le bot en enchaîne des milliers) : on passe par setImmediate, même ordre d'exécution.
const fastTimeout = (f, ms, ...a) => (ms > 1 ? { t: setTimeout(f, ms, ...a) } : { i: setImmediate(f, ...a) });
const fastClear = h => { if (!h) return; if (h.t) clearTimeout(h.t); else if (h.i) clearImmediate(h.i); };

export function loadGame({ quiet = true } = {}) {
  const ls = new Map();
  const storage = { getItem: k => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), clear: () => ls.clear(), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; } };
  const byId = new Map();
  const document = stub("document");
  const body = stub("body"), head = stub("head"), docEl = stub("html");
  Object.assign(document, {
    body, head, documentElement: docEl, readyState: "complete", hidden: false, visibilityState: "visible", cookie: "", title: "", referrer: "",
    getElementById: id => { if (!byId.has(id)) byId.set(id, stub("#" + id)); return byId.get(id); },
    createElement: t => stub("<" + t + ">"), createElementNS: (n, t) => stub("<" + t + ">"), createTextNode: () => stub("text"),
    createDocumentFragment: () => stub("frag"), addEventListener() {}, removeEventListener() {},
    querySelector: () => null, querySelectorAll: () => [], getElementsByTagName: () => [], getElementsByClassName: () => [],
  });
  const noop = () => {};
  const ctx = {
    document, localStorage: storage, sessionStorage: storage, console: quiet ? { log: noop, info: noop, warn: noop, error: noop, debug: noop, table: noop, group: noop, groupEnd: noop } : console,
    navigator: { userAgent: "node", language: "fr-FR", languages: ["fr-FR"], onLine: false, maxTouchPoints: 0, clipboard: { writeText: async () => {} }, serviceWorker: undefined, hardwareConcurrency: 4 },
    location: { href: "http://localhost/", origin: "http://localhost", pathname: "/", search: "", hash: "", host: "localhost", hostname: "localhost", protocol: "http:", reload: noop, replace: noop, assign: noop },
    history: { pushState: noop, replaceState: noop, back: noop, state: null },
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, screen: { width: 1280, height: 800 },
    setTimeout: fastTimeout, clearTimeout: fastClear, setInterval: () => 0, clearInterval: noop, queueMicrotask, structuredClone,
    requestAnimationFrame: f => setTimeout(() => f(performance.now()), 0), cancelAnimationFrame: noop, requestIdleCallback: f => setTimeout(() => f({ timeRemaining: () => 50, didTimeout: false }), 0),
    performance, fetch: async () => { throw new Error("offline"); }, matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop, addListener: noop }),
    getComputedStyle: () => new Proxy({ getPropertyValue: () => "" }, { get: (o, k) => (k in o ? o[k] : "") }),
    addEventListener: noop, removeEventListener: noop, dispatchEvent: noop, scrollTo: noop, alert: noop, confirm: () => true, prompt: () => null, open: noop,
    Image: function () { return stub("img"); }, Audio: function () { return stub("audio"); }, AudioContext: undefined, webkitAudioContext: undefined,
    MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} }, Event: class { constructor(t) { this.type = t; } }, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    KeyboardEvent: class {}, MouseEvent: class {}, HTMLElement: class {}, Element: class {}, Node: class {}, Blob: globalThis.Blob, URL: globalThis.URL, URLSearchParams,
    TextEncoder, TextDecoder, btoa, atob, crypto: globalThis.crypto, CSS: { supports: () => false, escape: s => s }, DOMParser: class { parseFromString() { return document; } },
    BroadcastChannel: class { postMessage() {} close() {} addEventListener() {} }, WebSocket: class {}, Worker: undefined, indexedDB: undefined, caches: undefined,
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx; ctx.top = ctx; ctx.parent = ctx;
  vm.createContext(ctx);
  const files = [...JSON.parse(read("src/MODULES.json")), ...JSON.parse(read("src/BUILD_ORDER.json")).map(f => "src/" + f)];
  const fails = [];
  for (const f of files) {
    try { vm.runInContext(read(f), ctx, { filename: f }); }
    catch (e) { fails.push(f + " : " + (e && e.message)); }
  }
  return { ctx, fails, run: code => vm.runInContext(code, ctx) };
}
