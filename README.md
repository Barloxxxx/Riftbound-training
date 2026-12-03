# Riftbound Entraînement

Simulateur d'entraînement Riftbound (site statique + PWA), en français.

## Structure

```text
src/
  index.template.html   page (CSS + HTML) ; marqueurs <!--@MODULES--> et /*@LEGACY@*/
  MODULES.json          modules extraits, chargés en <script src> (ordre = ordre de chargement)
  BUILD_ORDER.json      scripts historiques + données, dans l'ordre d'exécution (l'ordre compte :
                        les extensions enveloppent les fonctions) ; concaténés dans dist/app.<hash>.js
  core/ state/ engine/ managers/ ui/ ai/ utils/   modules extraits (refonte)
  data/                 données pures : cartes des 5 extensions, textes FR, codes officiels, combos
  legacy/               scripts historiques (code). Les cartes sont définies dans leur extension :
                        origins.js / origins2.js (ODEF, ODEF2), spiritforged.js, unleashed.js, vendetta.js,
                        radiance.js ; cartes de base dans engine2.js (+ cartes-base.js).
                        bot.js : décisions du bot (phase 4d) ; carte de tout le code du bot : docs/BOT.md
                        (node tools/bot-index.mjs). Niveaux de difficulté : ai_levels.js, expert.js.
                        bot-avance.js : Légendes et cartes que le bot n'utilisait pas (voir docs/BOT-AUDIT.md,
                        node tools/bot-audit.mjs ; comparer deux versions : node tools/bot-winrate.mjs)
                        Mesurer une nouveauté : node tools/bot-ab.mjs (nouveau bot contre ancien, mêmes tirages ;
                        RB_AB_FEAT=moves|defend|lessloss pour une seule) ; deux niveaux : RB_AUDIT_LVL=3 RB_AB_LVLB=2.
                        Niveaux : Facile et Normal = bot d'origine ; Difficile = nouveautés + recherche de plans
                        allégée (expert.js) ; Expert = recherche complète.
                        regles.js : règles générales (et effets de cartes qui passent par une règle :
                        Possession, Fortified Position, Lotus Trap + Ki Barrier…), journal-rulings.js,
                        rejouer-tour.js, bot-cartes.js, import-listes.js, interface.js, regle-champ-controle.js
pwa/                    manifest, icônes, sw.template.js (__VERSION__, __PRECACHE__)
tools/
  build.mjs             build (dist/, zip Netlify, dev.html)
  serve.mjs             serveur local sans dépendance
  check-legacy.mjs      repère les const réassignées (plantage silencieux du script en ligne)
tests/
  unit/                 tests Node des modules extraits (node --test)
  e2e/                  tests dans Chrome (sans interface) : rulings, import, rejeu, simulation 54 decks
    rulings.cases.mjs   un cas par ruling codé : en ajouter un à chaque nouveau ruling
    lib/                pilote Chrome sans dépendance (protocole DevTools) + mise en place de la page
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
node --test "tests/e2e/*.test.mjs"     # après build ; ~2 min ; utilise le Chrome installé
```

Mesures de performance :

```powershell
node tools/measure-startup.mjs                 # démarrage : PC et téléphone simulé, 3 visites (cache réaliste)
node tools/measure-startup.mjs archive/legacy-builds/index.html   # même mesure sur la v13
node tools/profile-startup.mjs                 # temps CPU par fichier au chargement (après --dev)
node tools/profile-game.mjs                    # partie sur téléphone simulé : coût de render(), image affichée,
                                               # recalculs de mise en page forcés (détail : profile-game.txt)
node tools/trace-game.mjs                      # répartition script / styles / mise en page / peinture
PROBE=render node tools/profile-game.mjs       # temps propre de chaque couche de render() (registre VIEW)
node tools/style-trace.mjs                     # recalculs de styles : éléments touchés et causes
node tools/style-compare.mjs <distA> <distB>   # styles calculés identiques entre deux versions ?
```

Styles : éviter `:has()` sur `<body>` ou sur un grand conteneur (le navigateur revérifie toute la page à chaque
modification) ; préférer une classe tenue à jour (voir `legacy/css-states.js`).

## Publier sur Cloudflare Pages

`node tools/build.mjs --zip`, puis dans Cloudflare : Workers & Pages → le projet → Create deployment →
glisser **tout le contenu de `dist/`** (ou le zip de `releases/`). Toujours envoyer le dossier entier.
Le service worker et `_headers` sont prévus pour les adresses Cloudflare (`/` et `/riftbound-entrainement`).

Variables des tests e2e : `RB_PAGE=dev` (teste dev.html), `RB_PAGE=archive/legacy-builds/index.html`
(compare avec la v13), `RB_SIM_PER=3` (adversaires par deck), `CHROME_PATH` (autre navigateur).

## Routine après une modification

1. Modifier le fichier concerné dans `src/` (jamais `dist/`).
2. `npm test` (vérif. legacy + build + tests unitaires), puis `node --test "tests/e2e/*.test.mjs"`.
3. Nouveau ruling codé : ajouter son cas dans `tests/e2e/rulings.cases.mjs`.
4. `node tools/build.mjs --zip` pour Netlify, puis enregistrer dans git.

## Corriger une carte

1. Chercher la carte dans [docs/CARTES.md](docs/CARTES.md) : ligne de sa définition + autres endroits qui la mentionnent.
2. Corriger **dans sa définition** (pas en fin de fichier) et citer le ruling en commentaire.
   Attention : remplacer `FX[clé].run` après le chargement de l'extension retire la mécanique Repeat
   (withRepeat, appliquée à tous les sorts) — c'est ce qui avait cassé le [Repeat] de Bellows Breath.
3. Ajouter un cas dans `tests/e2e/rulings.cases.mjs`.
4. Vérifier : `npm test`, `node --test --test-concurrency=1 "tests/e2e/*.test.mjs"`.
   Pour un déplacement de code sans changement voulu : `node tools/snapshot.mjs save avant.json` avant,
   `node tools/snapshot.mjs compare avant.json` après (empreinte du code final de chaque carte).
5. `node tools/card-index.mjs` pour mettre l'index à jour.

## Registre des règles (phase 4a)

Les fonctions de règle du moteur (`kill`, `bounce`, `moveFx`, `resolveCombat`, `counterWindow`, `pay`,
`spellDamage`, `assign`, `playCard`, hooks `XH.*`… : 92 points) ne se remplacent plus : on leur ajoute une
**couche** avec `RULES.layer(nom, {id, order, file, note}, suivante => function(...){ ... suivante(...) })`.
`order` fixe la place dans la chaîne (plus haut = s'exécute avant), indépendamment de l'ordre de chargement.
La liste complète, point par point : [docs/REGLES.md](docs/REGLES.md) (`node tools/rules-doc.mjs`).
Inventaire de toutes les couches, y compris affichage et réseau (phase 4b) : `node tools/layer-index.mjs`.

## Règles de compatibilité (script historique)

Les scripts de `src/legacy/` partagent une seule portée globale et s'enveloppent les uns les autres
(`const _x = x; x = function(){...}`). Conséquences :

- une fonction que les extensions remplacent doit rester une **déclaration `function`** (pas une `const`) ;
- un moteur extrait doit recevoir ces fonctions en **liaison tardive** `(...a) => f(...a)`, sinon il garde
  la version d'avant les correctifs ;
- un objet que le script historique modifie (ex. `DOMLABEL`, traduit par `fr_texts.js`) ne doit pas être gelé ;
- une couche de `render()` qui **mesure** la page (getBoundingClientRect, offsetWidth, clientHeight,
  innerWidth...) passe par `rbAfterFrame(clé, fn)` (src/legacy/frame.js) et lit `rbViewport.w/h` plutôt
  que `innerWidth` : mesurer juste après avoir modifié la page force un recalcul complet (≈ 25 ms sur téléphone).
