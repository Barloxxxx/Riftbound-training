// Image de partage (Open Graph / Twitter) 1200×630 : node tools/og-image.mjs → pwa/og-image.png
// Une page HTML simple (logo + titre) photographiée par Chrome sans fenêtre.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { findChrome } from "../tests/e2e/lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const icon = pathToFileURL(path.join(ROOT, "pwa/icons/icon-512.png")).href;
const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Manrope:wght@600;800&display=swap" rel="stylesheet">
<style>html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:radial-gradient(900px 500px at 15% -10%,#2a1f55 0%,transparent 60%),radial-gradient(800px 500px at 110% 110%,#13324a 0%,transparent 60%),#0b0c12;
color:#ece8df;font-family:Manrope,sans-serif;display:flex;align-items:center;gap:56px;padding:0 80px;box-sizing:border-box}
img{width:300px;height:300px;border-radius:48px;box-shadow:0 20px 60px #0008}
h1{font-family:Cinzel,serif;color:#d9b45f;font-size:68px;line-height:1.05;margin:0 0 18px;letter-spacing:.02em}
p{font-size:30px;line-height:1.35;margin:0;color:#ece8df;font-weight:600}
small{display:block;margin-top:26px;font-size:22px;color:#a9a6b5;font-weight:600}</style></head>
<body><img src="${icon}"><div><h1>Riftbound<br>Training</h1>
<p>Simulateur gratuit : joue contre le bot, apprends les règles, résous des puzzles.</p>
<small>Sans inscription · riftboundtraining.com</small></div></body></html>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
const page = path.join(dir, "og.html");
fs.writeFileSync(page, html);
const out = path.join(ROOT, "pwa/og-image.png");
execFileSync(findChrome(), ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
  "--virtual-time-budget=4000", "--window-size=1200,630", `--screenshot=${out}`, pathToFileURL(page).href], { stdio: "ignore" });
console.log("Image de partage :", out, `${(fs.statSync(out).size / 1024).toFixed(0)} Ko`);
