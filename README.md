# Riftbound Entraînement

Simulateur d'entraînement Riftbound (site statique + PWA), en français.

## Structure

```text
src/
  index.template.html   page (CSS + HTML) ; marqueurs <!--@MODULES--> et /*@LEGACY@*/
  MODULES.json          modules extraits, chargés en <script src> (ordre = ordre de chargement)
  core/ state/ engine/ managers/ ui/ ai/ data/ utils/   modules extraits (refonte)
  legacy/               scripts historiques (68 fichiers), concaténés dans le <script> en ligne
    BUILD_ORDER.json    ordre de concaténation (l'ordre compte : les extensions enveloppent les fonctions)
pwa/                    manifest, icônes, sw.template.js (__VERSION__, __PRECACHE__)
tools/
  build.mjs             build (dist/, zip Netlify, dev.html)
  serve.mjs             serveur local sans dépendance
  check-legacy.mjs      repère les const réassignées (plantage silencieux du script en ligne)
tests/
  unit/                 tests Node des modules extraits (node --test)
  e2e/                  anciens tests Playwright Python (chemins /home/claude à adapter, phase 1)
docs/                   REPRISE.md (journal du projet), architecture/ (plan de migration)
archive/                fichiers historiques hors build (anciens moteurs, scripts Python, build v13)
```

`dist/`, `releases/` et `dev.html` sont générés : ne pas les modifier à la main.

## Commandes (Node 22, aucune dépendance)

```powershell
node tools/build.mjs            # dist/ : index.html, riftbound-entrainement.html, sw.js, src/, icons/
node tools/build.mjs --zip      # + releases/riftbound-netlify-JJ-MM-<version>.zip
node tools/build.mjs --dev      # dev.html : chaque fichier chargé séparément (pas de build à chaque modif)
node tools/serve.mjs dist       # http://localhost:8765/  (version publiée)
node tools/serve.mjs            # http://localhost:8765/dev.html (développement)
node --test "tests/unit/*.test.js"
node tools/check-legacy.mjs
```

## Routine après une modification

1. Modifier le fichier concerné dans `src/` (jamais `dist/`).
2. `node tools/check-legacy.mjs` puis `node tools/build.mjs` et `node --test "tests/unit/*.test.js"`.
3. Ouvrir la page (dist ou dev.html) : console sans erreur, partie de test.
4. `node tools/build.mjs --zip` pour Netlify.

## Règles de compatibilité (script historique)

Les scripts de `src/legacy/` partagent une seule portée globale et s'enveloppent les uns les autres
(`const _x = x; x = function(){...}`). Conséquences :

- une fonction que les extensions remplacent doit rester une **déclaration `function`** (pas une `const`) ;
- un moteur extrait doit recevoir ces fonctions en **liaison tardive** `(...a) => f(...a)`, sinon il garde
  la version d'avant les correctifs ;
- un objet que le script historique modifie (ex. `DOMLABEL`, traduit par `fr_texts.js`) ne doit pas être gelé.
