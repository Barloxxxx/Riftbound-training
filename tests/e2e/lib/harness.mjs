// Mise en place commune des tests e2e : serveur sur dist/ (ou dev.html), Chrome, page du jeu prête.
//   RB_PAGE=dev                 -> teste dev.html (fichiers séparés) au lieu de dist/index.html
//   RB_PAGE=chemin/vers/page.html -> teste une autre page (ex. archive/legacy-builds/index.html = v13)
import path from "node:path";
import fs from "node:fs";
import { startStaticServer } from "../../../tools/static-server.mjs";
import { launch } from "./browser.mjs";

export const ROOT = path.resolve(import.meta.dirname, "../../..");

export async function openGame() {
  const opt = process.env.RB_PAGE || "";
  const dev = opt === "dev";
  const custom = opt && !dev ? path.resolve(ROOT, opt) : null;
  const root = custom ? path.dirname(custom) : dev ? ROOT : path.join(ROOT, "dist");
  const entry = custom ? path.basename(custom) : dev ? "dev.html" : "index.html";
  if (!fs.existsSync(path.join(root, entry))) {
    throw new Error(`${entry} absent : lancer d'abord « node tools/build.mjs${dev ? " --dev" : ""} ».`);
  }
  const server = await startStaticServer({ root, fallback: path.join(ROOT, "pwa") });
  const browser = await launch();
  const { page } = browser;
  await page.goto(server.url + entry);
  await page.eval("(()=>{try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){};return true})()");
  // la plupart des tests lisent et touchent le plateau d'origine : ils tournent en vue classique (RB_VUE=relief : avec la vue 3D, réglage de base du site)
  await page.eval(`(()=>{try{rbVue.choisis(${JSON.stringify(process.env.RB_VUE || "classique")})}catch(e){};return true})()`);
  return {
    page,
    async close() { await browser.close(); await server.close(); }
  };
}
