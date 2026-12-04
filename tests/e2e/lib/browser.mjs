// Pilote Chrome sans dépendance, via le protocole DevTools (CDP) et le WebSocket intégré à Node 22.
// Remplace Playwright pour les tests e2e : ouvrir une page, évaluer du JS, cliquer, relever les erreurs.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);

export function findChrome() {
  const exe = CANDIDATES.find(p => fs.existsSync(p));
  if (!exe) throw new Error("Chrome introuvable : définir CHROME_PATH.");
  return exe;
}

class Page {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = new Map();
    this.errors = [];      // exceptions non rattrapées de la page
    this.consoleErrors = [];
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.listeners.get(msg.method) || []) fn(msg.params);
      }
    });
    this.on("Runtime.exceptionThrown", p => {
      const d = p.exceptionDetails;
      this.errors.push(((d.exception && d.exception.description) || d.text || "erreur").slice(0, 400));
    });
    this.on("Runtime.consoleAPICalled", p => {
      if (p.type === "error") this.consoleErrors.push(p.args.map(a => a.value ?? a.description ?? "").join(" ").slice(0, 300));
    });
  }
  on(method, fn) { (this.listeners.get(method) || this.listeners.set(method, []).get(method)).push(fn); }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  waitFor(method, timeout = 30000) {
    return new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(`délai dépassé en attendant ${method}`)), timeout);
      this.on(method, p => { clearTimeout(t); resolve(p); });
    });
  }
  async goto(url, { settle = 1500 } = {}) {
    const loaded = this.waitFor("Page.loadEventFired");
    await this.send("Page.navigate", { url });
    await loaded;
    if (settle) await new Promise(r => setTimeout(r, settle));
  }
  /** Évalue une expression JS dans la page (await autorisé) et renvoie sa valeur (sérialisée en JSON). */
  async eval(expression, { timeout = 60000 } = {}) {
    const run = this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    let timer;
    const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`délai dépassé (${timeout} ms)`)), timeout); });
    try {
      const r = await Promise.race([run, limit]);
      if (r.exceptionDetails) {
        const d = r.exceptionDetails;
        throw new Error(((d.exception && d.exception.description) || d.text).slice(0, 400));
      }
      return r.result.value;
    } finally { clearTimeout(timer); }
  }
  click(selector) {
    return this.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw new Error("élément absent : "+${JSON.stringify(selector)});e.click();return true;})()`);
  }
  sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
}

/**
 * Lance Chrome sans interface et renvoie { page, close }.
 * Les images et mqtt (CDN) sont bloqués : tests rapides, sans réseau.
 */
export async function launch({ blockNetwork = true, args = [] } = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "rb-e2e-"));
  const proc = spawn(findChrome(), [
    "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--disable-extensions",
    "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
    "--window-size=1300,850", ...args, "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = "";
    const t = setTimeout(() => reject(new Error("Chrome n'a pas démarré")), 20000);
    proc.stderr.on("data", d => {
      buf += d; const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(t); resolve(m[1]); }
    });
    proc.on("exit", c => reject(new Error(`Chrome s'est arrêté (code ${c})`)));
  });
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const target = targets.find(t => t.type === "page");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.addEventListener("open", resolve); ws.addEventListener("error", reject); });
  const page = new Page(ws);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  if (blockNetwork) {
    await page.send("Network.enable");
    await page.send("Network.setBlockedURLs", { urls: ["*.png", "*.jpg", "*.jpeg", "*.webp", "*.gif", "*unpkg.com*", "*fonts.googleapis.com*", "*fonts.gstatic.com*"] });
  }
  return {
    page,
    async close() {
      try { ws.close(); } catch {}
      proc.kill();
      await new Promise(r => proc.once("exit", r).once("error", r));
      for (let i = 0; i < 5; i++) { try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch { await new Promise(r => setTimeout(r, 300)); } }
    }
  };
}
