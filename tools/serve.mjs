// Serveur statique local, sans dépendance.
//   node tools/serve.mjs          -> sert la racine du projet (dev.html) sur :8765
//   node tools/serve.mjs dist     -> sert dist/ (version publiée)
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";

const PROJECT = path.resolve(import.meta.dirname, "..");
const root = path.resolve(PROJECT, process.argv[2] || ".");
const { url } = await startStaticServer({ root, fallback: path.join(PROJECT, "pwa"), port: Number(process.env.PORT || 8765), host: "localhost" });
console.log(`${url}  (${root})`);
