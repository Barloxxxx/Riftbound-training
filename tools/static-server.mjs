// Serveur statique minimal, partagé par tools/serve.mjs et les tests e2e.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".css": "text/css", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };

// En-têtes comme Netlify (dist/_headers + revalidation par ETag) pour mesurer un vrai cache navigateur.
function netlifyHeaders(rel) {
  if (/^\/app\.[0-9a-f]{10}\.js$/.test(rel)) return "public, max-age=31536000, immutable";
  return "public, max-age=0, must-revalidate";
}

/**
 * Sert `root` ; les fichiers absents sont cherchés dans `fallback` (ex. pwa/ en dev).
 * cache:"none" (défaut, développement et tests) ou "netlify" (mesures de performance).
 */
export function startStaticServer({ root, fallback = null, port = 0, cache = "none", host = "127.0.0.1", cloudflare = false } = {}) {
  root = path.resolve(root);
  const stats = { bytes: 0, requests: 0 }; // octets réellement envoyés (hors réponses 304)
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (cloudflare) { // comme Cloudflare Pages : /index.html -> /, /x.html -> /x (308), /x sert x.html
      const q = new URL(req.url, "http://x").search;
      if (/\/index\.html$/.test(rel)) { res.writeHead(308, { Location: rel.replace(/index\.html$/, "") + q }).end(); return; }
      if (/\.html$/.test(rel)) { res.writeHead(308, { Location: rel.replace(/\.html$/, "") + q }).end(); return; }
      if (!path.extname(rel) && !rel.endsWith("/") && fs.existsSync(path.join(root, rel + ".html"))) rel += ".html";
    }
    if (rel.endsWith("/")) rel += fs.existsSync(path.join(root, rel, "index.html")) ? "index.html" : "dev.html";
    let file = path.join(root, rel);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(file) && fallback) {
      const alt = path.join(path.resolve(fallback), rel);
      if (alt.startsWith(path.resolve(fallback))) file = alt;
    }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404).end("404"); return; }
      const headers = { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" };
      if (cache === "netlify") {
        const etag = `"${st.size.toString(36)}-${st.mtimeMs.toString(36)}"`;
        headers["Cache-Control"] = netlifyHeaders(rel); headers.ETag = etag;
        if (req.headers["if-none-match"] === etag) { res.writeHead(304, headers).end(); return; }
      } else headers["Cache-Control"] = "no-store";
      fs.readFile(file, (e, data) => {
        if (e) { res.writeHead(404).end("404"); return; }
        stats.bytes += data.length; stats.requests++;
        res.writeHead(200, headers); res.end(data);
      });
    });
  });
  return new Promise(resolve => server.listen(port, "127.0.0.1", () => {
    const { port: p } = server.address();
    // host "localhost" active le service worker du jeu (il ne s'enregistre que sur https ou localhost) ;
    // les tests gardent 127.0.0.1 : sinon la page se recharge toute seule à l'installation du worker.
    resolve({ server, stats, port: p, url: `http://${host}:${p}/`, close: () => new Promise(r => { server.closeAllConnections?.(); server.close(r); }) });
  }));
}
