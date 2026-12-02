"use strict";
/* Lecture des pages publiées pour les tests : le code historique est dans dist/app.<hash>.js et les
   modules portent ?v=<hash>. readPage() renvoie la page « telle que le navigateur l'exécute » :
   le script app.<hash>.js est remis en ligne et les ?v= retirés, pour que les vérifications sur le
   contenu et l'ordre des scripts restent simples. */
const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(__dirname, "../../dist");
const stripVersions = text => text.replace(/\?v=[0-9a-f]{10}/g, "");

function readPage(name = "index.html") {
  const html = fs.readFileSync(path.join(dist, name), "utf8");
  return stripVersions(html.replace(/<script src="\.\/(app\.[0-9a-f]{10}\.js)"><\/script>/,
    (_, file) => `<script>\n${fs.readFileSync(path.join(dist, file), "utf8")}</script>`));
}
function readWorker() { return stripVersions(fs.readFileSync(path.join(dist, "sw.js"), "utf8")); }

module.exports = { readPage, readWorker, dist };
