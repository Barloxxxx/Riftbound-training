// Serveur statique minimal, partagé par tools/serve.mjs et les tests e2e.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".css": "text/css", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };

/** Sert `root` ; les fichiers absents sont cherchés dans `fallback` (ex. pwa/ en dev). */
export function startStaticServer({ root, fallback = null, port = 0 } = {}) {
  root = path.resolve(root);
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (rel.endsWith("/")) rel += fs.existsSync(path.join(root, rel, "index.html")) ? "index.html" : "dev.html";
    let file = path.join(root, rel);
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(file) && fallback) {
      const alt = path.join(path.resolve(fallback), rel);
      if (alt.startsWith(path.resolve(fallback))) file = alt;
    }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404).end("404"); return; }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
      res.end(data);
    });
  });
  return new Promise(resolve => server.listen(port, "127.0.0.1", () => {
    const { port: p } = server.address();
    resolve({ server, port: p, url: `http://127.0.0.1:${p}/`, close: () => new Promise(r => server.close(r)) });
  }));
}
