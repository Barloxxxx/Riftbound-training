# Reprise — Simulateur Riftbound (Timo)

## Contexte
- Simulateur d'entraînement Riftbound en HTML monofichier, en français.
- Artefact publié : slug `be739152-b785-4be9-be9f-8dbd5ed13926`, dernière version `1795738524-51d6` (27/11/2026, 1 h 15).
- Sources : dossier `riftbound/` (modules JS + `build.py` qui produit `index.html`).
- Contrainte permanente : ne PAS coder les cartes bannies.

## ⚠ Depuis le 02/12/2026 : nouveau projet `Desktop\riftbound` (phase 0 de la refonte)
- Source unique : `src/` (voir `README.md` à la racine). `src/legacy/*.js` = les anciens fichiers de `riftbound/`,
  avec la refonte livrable-26 reportée dedans ; `src/core|engine|managers|state|ui` = modules extraits.
- Build Node sans dépendance : `node tools/build.mjs` (→ `dist/`), `--zip` (→ `releases/`), `--dev` (→ `dev.html`).
  `build.py`, `mknetlify.py` et l'ancien `index_template.html` sont dans `archive/` : ne plus les utiliser.
- Tests : `node --test "tests/unit/*.test.js"` + `node tools/check-legacy.mjs`. Les tests Playwright Python
  (`tests/e2e/`) restent à porter (phase 1).
- Corrigé pendant la phase 0 (régressions de livrable-26, la page plantait au chargement et ignorait tout le code
  après origins2.js) : façades `planPay/aiPay/costOf/applyPayment/pay/draw/importDeck/registerDecks` redevenues
  réassignables, dépendances du CombatEngine en liaison tardive, `DOMLABEL` non gelé, `NET.matchG=null` (netfix.js).
- Les sections « Installation » et « Routine » ci-dessous décrivent l'ancien fonctionnement (avant le 02/12).
- Phase 1 (02/12/2026) : tests e2e portés en Node (`tests/e2e/*.test.mjs`, pilote Chrome sans dépendance) :
  rulings 34/34, import 54×4 + fenêtre, rejeu du tour, simulation 54 decks × 2. Anciens scripts Python dans
  `archive/legacy-python/e2e/` (les t*.py ciblés dépendaient de fichiers /tmp absents : non portés).
  Régression livrable-26 trouvée et corrigée : EffectEngine.hasTargets ignorait les enveloppes de tgFilter
  (Public Execution, unités inciblables, protections) → `targetFilter` passé en liaison tardive.
  Cas « champ contrôlé » rendu stable (échouait aussi en v13 quand le champ tiré était Rockfall Path).
- Dépôt git initialisé (branche main) : un commit par étape validée.
- Phase 2 (03/12/2026) : données pures dans `src/data/` (5 extensions, FR_TXT séparé de son code, codes
  officiels, combos) ; code sorti de la page (`dist/app.<hash>.js`, modules en `?v=<hash>`, page 52 Ko).
  Mesures (téléphone simulé : CPU ÷4, 4G) : démarrage inchangé (~0,65-0,7 s en visite suivante, v13 comme
  nouvelle version : Netlify revalide déjà la page sans la retélécharger). Exécution du code du jeu au
  démarrage ~0,25 s ; chargement à la demande des modes secondaires écarté (gain < 0,1 s, risque élevé car
  ces fichiers enveloppent des fonctions globales).
  Constat pour la phase 5 : en partie, chaque `render()` coûte ~95 ms (médiane), 150 ms (9e décile),
  370 ms (max) sur téléphone simulé → c'est là que se perd la fluidité.
- Hébergement : Cloudflare Pages (plus Netlify). Service worker et `_headers` adaptés (redirections
  /index.html → /), test e2e `offline.test.mjs`.
- Phase 5 (03/12/2026) : `render()` est enveloppée ~40 fois ; les couches arena.js, mobile_arena.js,
  anims.js, mobile_combat.js mesuraient la page après l'avoir modifiée (recalcul forcé à chaque fois).
  Mesures déplacées dans une étape « après dessin » (`src/legacy/frame.js` : rbAfterFrame, rbViewport),
  lectures avant écritures (anims), calculs sautés quand le plateau ne change pas (arena, main en
  éventail, barre mobile via ResizeObserver). Téléphone simulé : render() médian 81 → 25 ms, action →
  image affichée médiane 117 → ~100 ms, 9e décile 665 → ~220-270 ms. Grand écran : render() 83 → 23 ms.
  Minuteurs et observateurs : coût négligeable mesuré, laissés tels quels.
- Phase 3 (03/12/2026) : corrections de cartes de tricky.js/cardfix.js ramenées dans la définition de la carte
  (20 cartes + vitesses de 9 capacités ; Blitzcrank dans legacy/blitz.js) ; reste de tricky.js découpé par thème
  (regles.js, journal-rulings.js, rejouer-tour.js, bot-cartes.js, import-listes.js, interface.js,
  regle-champ-controle.js), même ordre d'exécution (empreinte identique). Index des cartes : docs/CARTES.md.
  Bug corrigé au passage : ces corrections remplaçaient l'effet après la mise en place de Repeat (withRepeat) et
  le supprimaient : Bellows Breath avait perdu son [Repeat] imprimé ; Temporal Portal / The Academy / Syndra
  ne s'appliquaient plus à Last Stand, Meditation, Divine Judgment, Stare Down, Crescent Strike. Test ajouté.
  Restent dans regles.js (effets de cartes implémentés comme règles enveloppant des fonctions globales ; les
  déplacer changerait l'ordre des enveloppes) : Possession, Fortified Position, Durand Memorial, Minotaur
  Reckoner, Determined Sentry, Dockside Lock-Up, Crumbling Sands, Lotus Trap + Ki Barrier, Ahri Confident,
  Sun Disc (marque g.old), Shadowblade Lurker (G.__fromTrash), Nasus, Ezreal, Helm of Suppression, Imperial Decree.
- Phase 4a (03/12/2026) : registre des règles (src/engine/RuleRegistry.js, RULES dans legacy/rules.js) :
  92 fonctions de règle et hooks XH convertis (281 couches, positions explicites, composition identique) ;
  liste dans docs/REGLES.md. Couches d'effets de cartes ramenées chez leur carte (même position, registre
  identique) : Imperial Decree, Possession (origins.js), Sun Disc (origins2.js), Légende Ezreal (spiritforged.js),
  Légende Nasus, Crumbling Sands, Shadowblade Lurker (vendetta.js), Durand Memorial, Ahri Confident, Dockside
  Lock-Up (radiance.js), Determined Sentry (cartes-base.js, ex-blitz.js). Restent dans regles.js : Minotaur
  Reckoner (moveFx déclarée plus tard), Lotus Trap + Ki Barrier (après Twilight Shroud), Fortified Position.
  Fortified Position (vérifié le 03/12) : l'effet est bien codé, dans src/engine/CombatEngine.js
  (startCombat pose `fortSh`) ; regles.js retire le Shield 2 après le combat. Cas ajouté dans rulings.cases.mjs.
  Non convertis (forme ambiguë, restent en remplacement direct) : planPay, moveUnits, runAI, chooseOpt, costOf.
  Affichage/réseau (render 40 couches, newGame, netOnMessage...) : phase 4b.
- Phase 4b (03/12/2026) : registre VIEW (legacy/view.js) pour l'affichage, l'accueil, les fenêtres et le réseau :
  47 fonctions, 169 couches (dont les 40 de render) ; liste dans docs/AFFICHAGE.md. Non convertis : netSend,
  showMulligan, startPuzzle. Mesure par couche : RULES/VIEW.measure (PROBE=render node tools/profile-game.mjs).
  Coût JS d'un render() ~20 ms (téléphone simulé) : base 11 ms, panneau de combat mobile 6 ms, fixes_ui 4 ms.
  Panneau de combat : reconstruit seulement si son contenu change. Pas plus loin : les 23 couches entre le dessin
  de base et fixes_ui attendent une zone neuve ; ne pas reconstruire les zones inchangées à la source demanderait
  de les revoir une à une (risque visuel) pour quelques ms. Le gros du coût restant est côté navigateur
  (styles + mise en page ≈ 70 ms par image) : phase 4c.
- Phase 4c (03/12/2026) : les :has() sur <body> et sur les panneaux (body:has(#modal.show), body.arena:has(.tgtbar.show),
  .panel:has(#hints), .panel.mfold:has(#log)) remplacés par des classes tenues à jour (legacy/css-states.js :
  rb-modal-open, rb-tgt-open) et des identifiants de panneau (#rb-panel-hints, #rb-panel-log), même spécificité.
  Supprime 2 743 revérifications de toute la page en 4 tours ; temps de styles −13 % (1 007 → 876 ms, 4 tours,
  téléphone simulé). Styles calculés identiques sur ~2 500 éléments (tools/style-compare.mjs, téléphone + PC).
  Pas de grand nettoyage CSS : même en supprimant les 517 règles « larges » (affichage cassé, expérience), le gain
  plafonne à −27 % (~3 ms par recalcul) ; seules 52 règles semblent mortes et une partie sont des classes construites
  dynamiquement (« d-"+domaine ») : risque visuel pour un gain non mesurable. Outils : tools/style-trace.mjs,
  css-audit.mjs, css-dead.mjs, style-compare.mjs. Reste un coût fixe par image
  (~10 ms de styles + ~9 ms de mise en page, CPU ÷4) dû aux 2 081 règles CSS empilées : à traiter avec
  le nettoyage des phases 3-4.
- Decks méta (03/12/2026) : 31 Légendes mises à jour avec la meilleure liste récente de riftdecks.com (Radiance
  Metagame, sans carte bannie, top 8 de tournois de 32 joueurs et plus ; meilleure place, puis plus gros tournoi,
  puis plus récent ; formats spéciaux « Destined Legends » / « Road to King » écartés). Listes relevées dans
  docs/riftdecks-meta.txt (le site bloque les lectures automatiques : relevé fait dans Chrome, à un rythme lent),
  appliquées par `node tools/import-meta.mjs` (importeur du jeu ; cartes/champs pas encore programmés remplacés et
  signalés dans la fiche, « Adaptations »). Les 23 autres Légendes gardent leur liste (pas de résultat récent
  suffisant). Classement du menu : decks récents d'abord (metaRank), puis les anciens.
- Phase 4d (03/12/2026) : décisions du bot sorties de engine2.js vers legacy/bot.js (chargé juste après ; code
  inchangé : runAI, aiCombatResponse/Candidates, aiEquip, aiWantsCounter, aiReserve, HIDE_PRIO, aiFailed).
  Empreinte identique (tools/snapshot.mjs). Carte de tout le code du bot (couches des niveaux, mode expert, choix
  propres aux cartes) : docs/BOT.md, `node tools/bot-index.mjs`. Migration : tools/migrations/phase4d-bot.mjs.

## Installation dans une nouvelle session (ancien fonctionnement)
- Dézipper, puis `ln -s "$PWD/riftbound" /home/claude/riftbound` (mknetlify.py et les tests utilisent le chemin absolu /home/claude/riftbound).
- Tests : Playwright + /usr/bin/google-chrome (`pip install playwright --break-system-packages` si besoin).

## Routine après chaque modification
1. `python3 build.py`
2. `cp index.html riftbound-entrainement.html` puis `python3 mknetlify.py` (→ `riftbound-netlify.zip`)
3. Tests : `bash tests/srv.sh` (serveur :8765), puis `python3 tests/simall.py 0 54 1` (54 decks, attendu : page errors 0).
   Puis `python3 tests/rulings.py`, `python3 tests/replay.py` et `python3 tests/import.py` (import de decks : 54 decks × 4 formats) (suite de non-régression des rulings : tout doit être OK ; ajouter un test à chaque nouveau ruling codé).
   Tests Playwright ciblés dans `tests/*.py` (chemins à adapter : ils pointaient vers /tmp/mmt et /tmp/ph/card.png).
4. Publier `index.html` sur l'artefact (publish_files, base_version = dernière version). Ne pas renvoyer le zip dans la conversation à chaque fois.
   Version mobile : le zip Netlify (`python3 mknetlify.py`) est déposé sur le Mac de Timo dans `/Users/timo/Desktop/Excel zip/` (dossier connecté via l'app Claude) sous un NOUVEAU nom daté (`riftbound-netlify-JJ-MM-vN.zip`, dernier : `riftbound-netlify-27-11-v13.zip`). Ne jamais écraser ses anciens zips.
5. Répondre en français, résultats honnêtes, rulings RiftJudge cités.

## Règle d'or : aucune interprétation
- Ne corriger une carte que si un ruling RiftJudge (ou une règle du Core Rules citée) le dit explicitement. Un ruling « déduit » d'une autre carte ou d'une règle générale par un sous-agent doit être vérifié sur la page avant d'être appliqué.
- Si deux rulings se contredisent ou si rien n'est trouvé : ne rien changer et le signaler à Timo.
- Rappel vérifié : une carte contrée compte pour les vérifications sans déclencheur (Legion, Battering Ram ; FAQ #12087, CR 420.4.b) mais ne déclenche pas les « quand tu joues » (CR 425.1.b). Le code le fait déjà.

## Architecture (essentiel)
- Effets : table `FX` par id préfixé (o=Origins, s=Spiritforged, u=Unleashed, v=Vendetta, r=Radiance).
  Sorts : `tg`/`run`/`hyp`/`aiMain`. Unités : `onPlay`/`onMove`/`dk`/`onAttack`/`onDefend`/`onConquer`/`onHold`/`acts`. Équipements : `eq`, `gact`.
- Les fonctions globales sont enveloppées (wrappers) : `chooseUnit`, `kill`, `bounce`, `pay`, `unitAct`, `gearAct`, `useLegend`, `resolveCombat`, hooks `XH.*`. Les derniers correctifs sont surtout dans `tricky.js`.
- Options utiles : `chooseUnit(s,{..., noChoose:true})` = choix qui ne cible pas (pas de Deflect, pas de contre, pas de déclencheurs « choisir »). `moveFx(s,u,dest,label,{combat})` = vrai déplacement. `channelN(s,n,label,ready)`.
- Vitesse des capacités activées : sans `speed:"action"|"reaction"`, utilisables seulement en phase principale hors combat.

## Fait
- 327 cartes méta (déjà vérifiées sur RiftJudge, confirmé par Timo : l'audit ne porte que sur les cartes hors méta, d'où le filtre de `olist.py`), 54 légendes, 66 champs de bataille, Nasus.
- Origins hors méta (146 cartes) : passe sur le texte + vérification RiftJudge des cartes complexes (Possession garde l'équipement attaché, Dragon's Rage doit déplacer, Miss Fortune Captain peut redresser unité/équipement/Légende/rune, Whirlwind & King's Edict ne ciblent pas, vitesse des capacités activées, etc.).

## Fait (25/11/2026)
- 26/11 (7) : replay : bouton « ⛶ Plein écran » (et touche F) dans la barre du haut du lecteur (#r2full, fin de tricky.js) ; diffusion en direct et mode spectateur retirés de l'interface (bouton Diffuser, section « Regarder un ami », lien ?regarder=) ; la carte d'accueil s'appelle « Rejeux » (ouvrir/partager un rejeu). Le code de diffusion reste dans share.js mais n'est plus accessible.
- 26/11 (6) : fin de leçon : la fenêtre « Leçon terminée » ramène toujours à l'accueil (window.__tuEnd + wrapper closeModal) ; Scellé : choix du niveau du bot sur l'écran du deck (data-sclvl). Malzahar, Fanatic testé : la capacité marche (bouton sur l'unité prête, avec une autre unité ou un équipement à tuer). Enchaîner deux Scellés testé : OK.
- 26/11 (5) : texte « Nouvelle partie » raccourci (meta_decks.js) ; personnalité du bot retirée du build (personalities.js n'est plus inclus) ; bouton son = menu Musique / Effets sonores (fx_audio.js, rb_sfx_on) et idem dans le menu mobile ; puzzles : Ma decklist et Cartes de mes couleurs cachées, bouton « Quitter le puzzle » (pzQuit) ; barre des phases remplacée par une étiquette d'état (engine2.js) ; tutoriel : vrai dos de carte dans les animations, bulle écrasée réparée (classe .top en conflit avec l'en-tête → .tutop), étape « coach » retirée, leçon 3 : sélection et envoi de Master Bingwen en deux étapes, projecteur resynchronisé. BO3 : les 54 decks ont un sideboard de 10 cartes, mais généré automatiquement (autoSide) : aucun sideboard réel publié dans les données.
- 26/11 (4) : site renommé « Riftbound Entraînement » (titre, en-tête, manifeste, artefact) ; « IA » remplacé par « bot » dans tous les textes visibles (accords au masculin). Règle : dire « le bot », jamais « l'IA », dans les nouveaux textes.
- 26/11 (3) : bouton « Retour » de la fenêtre d’import réparé (decks.js : du code de l’éditeur copié dans ce bloc plantait) ; import de listes texte réparé (fin de `tricky.js`) : en-têtes sans « : » ou avec nombre, « 3x », « x3 », codes de carte (OGN-123, légendes via LEGS.id), noms avec « - », puces, tabulations.
- 26/11 (2) : bouton « ⟲ Rejouer le tour » (fin de `tricky.js`, TURN_SNAP pris au début de ta phase d'action ; bloqué en ligne, chrono, tutoriel, défis, analyse ; partie rejouée = G.replayed, non comptée dans les stats via home.js). IA : Meditation, Dockside Lock-Up, Divine Judgment (runes prêtes, équipements chers) ; tests « IA — » dans rulings.py.
- 26/11 : suite `tests/rulings.py` (25 tests) ; showdowns hors combat (fin de `tricky.js` : startShowdown, aiShowdownResponse ; pas de « quand j'attaque », Diana Lunari, passe automatique si tu n'as rien à jouer, ignoré dans le tutoriel ; inCombat exclut les showdowns) ; lien « ruling » dans le journal (table RULING_REFS en fin de `tricky.js`) ; tâche planifiée « Veille RiftJudge Riftbound » le lundi 20 h 07 (Paris).
- 25/11 soir : Crumbling Sands compte un sort contré (FAQ #11661/#11957), Lotus Trap + Ki Barrier : ordre choisi par le contrôleur (q/11748), Shadowblade Lurker ne se compte pas depuis la défausse (q/11999). Deck d'entraînement et tutoriel : cartes inventées remplacées par de vraies cartes (Cithria, Crackshot Corsair, First Mate, Dune Drake, Stormclaw Ursine, Bullet Time, Discipline) ; définitions des cartes inventées laissées dans engine2.js mais plus utilisées.
- Cartes de départ : Darius, Mundo, Pouty Poro, Steel Paws, Determined Sentry vérifiés (Sentry bloque aussi les déplacements par effet). Les 7 cartes françaises (Pillard gobelin, Brute trapue, Chef de guerre, Golem de pierre, Titan des crêtes, Coup brutal, Cri de guerre) sont inventées : rien à vérifier. Steel Paws : Might 0 dans le code, non confirmé par une source.
- Radiance audité (Ahri Confident, Dockside Lock-Up). Non codés faute de ruling officiel : Clanging Sentry + Disarm (interprétation RiftJudge), Last Caress + Hidden (non confirmé), Bushwhack Trap (ruling marqué « Wrong ruling »).
- Vendetta audité (Public Execution, Renekton Brute, Twilight Shroud en réponse).
- Unleashed audité (8 lots RiftJudge) ; Meditation, Azir Ascendant, Divine Judgment corrigés.
- Origins et Spiritforged audités sur RiftJudge (correctifs en fin de `tricky.js`, Heimerdinger dans `origins2.js`).
- `index_template.html` recréé à partir d'index.html (il manquait dans l'archive). Dossier `pwa/` reconstitué le 26/11 à partir du dernier déploiement de Timo (Mac : Bureau/« Excel zip »/riftbound-netlify 3) : icônes, manifest, `sw.template.js` (= son sw.js avec __VERSION__). Le zip Netlify est déposé dans « Excel zip » sous un nouveau nom daté (ne pas écraser ses anciens zips).

## Règles de Timo (permanentes)
- Aucune interprétation : seulement ce qu'un ruling RiftJudge ou le Core Rules dit explicitement ; sinon ne rien changer et le signaler.
- Ne jamais coder les cartes bannies. Garder la « Plaine neutre » (champ fictif du deck d'entraînement).
- Écrire « le bot », jamais « l'IA », dans les textes.
- Comptes rendus courts en français : corrections avec le ruling cité, puis limites. Pas de liste de ce qui est déjà conforme.
- Recherches de rulings déléguées à des sous-agents haiku/sonnet (lots de ~15 cartes) ; le principal code, build, teste, publie.

## Reste à faire
1. Audit terminé (5 extensions + cartes de départ). Voir « À clarifier ».
2. Restant à clarifier : Fox-Fire à 0 cible (q/6225 ne traite pas ce cas ; aucun ruling), Clanging Sentry + Disarm (interprétation RiftJudge seulement), Last Caress + Hidden (non confirmé), Bushwhack Trap (correction du 28/10/2026 identique au texte d'origine : comportement actuel conservé), Twilight Shroud contre un sort à plusieurs cibles, Steel Paws (Might 0 non confirmée). « Plaine neutre » (champ inventé du deck d’entraînement) : à garder, décision de Timo.
3. Limites connues : Icathian Rain (cibles choisies à la résolution), Altar of Blood automatique pour le joueur, Alpha Strike (cibles à la résolution), Pirate's Haven partiel.
4. Plus tard : discuter des « défis du jour » ; passe automatique en ligne par joueur (proposée, pas de réponse).
5. Bot : il ne joue pas encore ses unités directement sur ses champs contrôlés (proposé à Timo, pas de réponse).
6. BO3 : sideboards générés automatiquement ; proposé de chercher les vrais (pas de réponse).
7. Analyse « matchup » de fin de partie (quitguard.js) gardée : Timo n'a demandé de retirer que la simulation, les stats de matchups et « Mes matchups » du profil.

## Méthode économe conseillée
- Une recherche RiftJudge par carte complexe seulement (domaine app.riftjudge.com), par lots de 8.
- Lire le code par extraits (`grep -n` / `sed -n`), jamais des fichiers entiers.
- Publier une fois par extension, pas à chaque correctif.

## Délégation (pour économiser)
Le modèle principal garde : décisions, modifications du code, build, tests, publication.
Déléguer à des sous-agents moins coûteux (Agent, model "haiku" ou "sonnet") :
- **Recherche de rulings** : un sous-agent par lot de ~15 cartes. Consigne type :
  « Pour chaque carte de cette liste (nom + texte anglais), cherche sur app.riftjudge.com (WebSearch, mode standard) les rulings qui contredisent ou précisent le texte. Réponds UNIQUEMENT par un tableau : carte | ruling en une phrase | URL. Écris "RAS" si rien de notable. Ne lis aucun fichier. »
- **Extraction des textes de cartes** : script `tests/olist.py` (adapter le préfixe d'extension) → fichier texte, jamais collé en entier dans la conversation.
- **Relecture finale d'une extension** (optionnel, modèle "sonnet") : vérifier les correctifs du lot contre les rulings trouvés.
Règles : les sous-agents rendent des résultats courts ; le principal ne relance pas une recherche déjà faite.

## Ordre de travail par extension
1. Extraire la liste des cartes restantes (id, nom, texte, clés FX) dans un fichier.
2. Classer : simples (mot-clé seul) / complexes. Ne chercher des rulings que pour les complexes.
3. Lancer les sous-agents de recherche en parallèle (lots de ~15).
4. Corriger le code d'après le tableau, test ciblé si la correction est risquée.
5. Build + simulation 54 decks + publication + envoi des fichiers une seule fois.
6. Compte rendu court : corrections (avec ruling cité) + limites restantes.

## 26/11 (suite)
- Étourdissement vérifié conforme (CR 411.1.b, ruling 3710) : 2 tests ajoutés dans rulings.py (30/30).
- Puzzles : plus aucune pioche (decks vidés au lancement, draw/drawN neutralisés si G.puzzle, pas de burn out).
- Scellé : l'accueil Scellé s'ouvre toujours (nouveaux boosters à chaque fois, « Reprendre » garde l'ancien), bouton « Nouveaux boosters » dans le constructeur et en fin de partie. Deck du bot caché des listes (aiOnly).
- Scellé 1 contre 1 en ligne : bouton « Jouer contre un ami » (clé sealed_net, LS rb_sealed_net). L'invité envoie sdef ; l'hôte le joue en net_sguest et joue sa propre copie en sealed_host (évite d'écraser le deck de l'invité). Test : scripts/netsealed/t.py (2 iframes mock).
- Export : bouton « Exporter les 54 decks du jeu » dans Mes decks (exportAllDecks dans tricky.js) : fichier riftbound-decks.txt, code + liste par deck, fenêtre avec Copier. Réimport vérifié 54/54 (scripts/expall.py).
- Retirés : mode Classé + Elo (mmrank.js sorti du build ; mm.js = Classique seul ; ladder.js : onglet « En ligne » trié par victoires, plus d'Elo), Stats de matchups / « Mes matchups » du profil (stats.js sorti du build). Simulation de matchup : déjà sans accès dans l'interface (moteur gardé pour le bot Expert).
- Règle générale ajoutée : jouer une unité sur un champ que tu contrôles (FAQ 7438, ruling 4240), option « Jouer sur X (champ contrôlé) » (wrapper XH.unitOptions, tricky.js). Limite : le bot ne l'utilise pas encore.
- Blitzcrank : l'unité attirée passe par moveFx → son contrôleur est l'attaquant (FAQ 8267/8117/5394). Tests rulings 33/33.
- Scripts de test récents (chemins absolus /home/claude/... à adapter) : tests/extra/.
- Tâche planifiée « Veille RiftJudge Riftbound » (trig_01GMLwa3sE2F2vnkdj6BUKwo) : lundi 20 h 07 Paris, signale les nouveaux rulings.
- 27/11 : Bellows Breath : trois unités différentes par exécution (FAQ 168, ruling 8879) ; avant, on pouvait choisir 3 fois la même unité (3 dégâts, 3 Deflect). Limite : cibles et Deflect choisis/payés à la résolution, pas au lancement (FAQ 9125). Deflect + Repeat : rulings contradictoires (9189/8504 « à chaque choix » vs 5833 « une fois ») → comportement « à chaque choix » (texte CR 809.1.c) conservé. Tests 34/34. Zip v13.
