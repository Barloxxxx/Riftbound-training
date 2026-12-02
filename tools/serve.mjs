// Serveur statique local, sans dépendance.
//   node tools/serve.mjs          -> sert la racine du projet (dev.html) sur :8765
//   node tools/serve.mjs dist     -> sert dist/ (version publiée)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", process.argv[2] || ".");
const PORT = Number(process.env.PORT || 8765);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".css": "text/css", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".md": "text/plain; charset=utf-8" };

http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (rel.endsWith("/")) rel += fs.existsSync(path.join(ROOT, rel, "index.html")) ? "index.html" : "dev.html";
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  // en dev, le manifeste et les icônes viennent de pwa/
  const alt = path.join(path.resolve(import.meta.dirname, "..", "pwa"), rel);
  fs.readFile(fs.existsSync(file) || !alt.startsWith(path.resolve(import.meta.dirname, "..", "pwa")) ? file : alt, (err, data) => {
    if (err) { res.writeHead(404).end("404"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}).listen(PORT, () => console.log(`http://localhost:${PORT}/  (${ROOT})`));
