// Appli installable : le service worker met le jeu en cache, puis le jeu s'ouvre sans réseau.
// Vérifié comme sur Netlify et comme sur Cloudflare Pages (qui redirige /index.html vers /
// et /riftbound-entrainement.html vers /riftbound-entrainement).
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { startStaticServer } from "../../tools/static-server.mjs";
import { launch } from "./lib/browser.mjs";
import { ROOT } from "./lib/harness.mjs";

const ready = "typeof exportAllDecks==='function'&&Object.keys(C).length>900";

async function scenario({ cloudflare, entry }) {
  const opts = { root: path.join(ROOT, "dist"), cache: "netlify", host: "localhost", cloudflare };
  const server = await startStaticServer(opts);
  const port = server.port;
  const b = await launch();
  const p = b.page;
  try {
    await p.goto(server.url + entry, { settle: 0 });
    let controlled = false;
    for (let i = 0; i < 150 && !controlled; i++) {
      await p.sleep(100);
      try { controlled = await p.eval(`!!navigator.serviceWorker.controller&&(${ready})`); } catch {}
    }
    assert.ok(controlled, "le service worker contrôle la page");
    await p.sleep(500);
    await server.close(); // plus de réseau : le site n'est plus servi
    const reloaded = p.waitFor("Page.loadEventFired", 20000);
    await p.send("Page.reload", {});
    await reloaded;
    let ok = false;
    for (let i = 0; i < 100 && !ok; i++) { await p.sleep(100); try { ok = await p.eval(ready); } catch {} }
    assert.ok(ok, "le jeu s'ouvre hors ligne");
    assert.deepEqual(p.errors, []);
    return port;
  } finally { await b.close(); await server.close().catch(() => {}); }
}

test("hors ligne, hébergement type Netlify (/index.html)", () => scenario({ cloudflare: false, entry: "index.html" }));
test("hors ligne, hébergement type Cloudflare (/)", () => scenario({ cloudflare: true, entry: "" }));
test("hors ligne, Cloudflare, page entraînement (/riftbound-entrainement.html redirigée)", () =>
  scenario({ cloudflare: true, entry: "riftbound-entrainement.html" }));
