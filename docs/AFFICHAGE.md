# Registre de l'affichage

Généré par `node tools/rules-doc.mjs` (après `node tools/build.mjs`) : ne pas modifier à la main.

Chaque fonction d'affichage (dessin du plateau, accueil, fenêtres, réseau) est un **point d'accroche**. Les règles, les cartes et les écrans y ajoutent des **couches**
avec `VIEW.layer(nom, {id, order, file, note}, suivante => fonction)` (src/engine/RuleRegistry.js).
La couche de position (order) la plus basse est la plus proche de la fonction de base ; la plus haute s'exécute
en premier. La position ne dépend pas de l'ordre de chargement des fichiers : une carte peut déclarer sa couche
dans son propre fichier et garder sa place.

**Ajouter une couche** : choisir une position libre entre les couches voisines (les positions vont de 10 en 10, il
reste de la place entre deux), dans un fichier chargé APRÈS celui qui déclare la fonction de base.
Ne jamais réaffecter la fonction directement (`kill=function...`) : `rules-verify.js` et les tests le détectent.

47 points, 169 couches.

## `render` (40)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:257` | net.js |  |
| 20 | `images:105` | images.js |  |
| 30 | `runes:34` | runes.js |  |
| 40 | `origins2:316` | origins2.js |  |
| 50 | `spiritforged:743` | spiritforged.js |  |
| 60 | `spiritforged:885` | spiritforged.js |  |
| 70 | `spiritforged:920` | spiritforged.js |  |
| 80 | `unleashed:594` | unleashed.js |  |
| 90 | `vendetta:333` | vendetta.js |  |
| 100 | `vendetta:508` | vendetta.js |  |
| 110 | `radiance:397` | radiance.js | Installer les déclencheurs « quand je deviens épuisé » |
| 120 | `radiance:687` | radiance.js |  |
| 130 | `radiance:722` | radiance.js |  |
| 140 | `home:19` | home.js |  |
| 150 | `review:52` | review.js |  |
| 160 | `puzzles:156` | puzzles.js |  |
| 170 | `sim:9` | sim.js |  |
| 180 | `keys:122` | keys.js |  |
| 190 | `anims:54` | anims.js |  |
| 200 | `share:282` | share.js |  |
| 210 | `bo3:218` | bo3.js |  |
| 220 | `tutorial:437` | tutorial.js |  |
| 230 | `refonte_board:87` | refonte_board.js |  |
| 240 | `fixes_ui:90` | fixes_ui.js |  |
| 250 | `fx_audio:218` | fx_audio.js |  |
| 260 | `guide:100` | guide.js |  |
| 270 | `cardfix:9` | cardfix.js | ===== Défausse jouable : la mention « Défausse » brille quand une carte peut en être jouée |
| 280 | `arena:87` | arena.js |  |
| 290 | `colors:124` | colors.js |  |
| 300 | `chrono:73` | chrono.js |  |
| 310 | `quitguard:7` | quitguard.js | redessiner l'écran — sinon les compteurs (deck, défausse, points) affichent les parties imaginées. |
| 320 | `quitguard:160` | quitguard.js |  |
| 330 | `mobile_combat:211` | mobile_combat.js |  |
| 340 | `mobile_arena:216` | mobile_arena.js |  |
| 350 | `gearpill:36` | gearpill.js |  |
| 360 | `gearpill:63` | gearpill.js |  |
| 370 | `resume:38` | resume.js |  |
| 380 | `sealed:209` | sealed.js | fin de partie Scellé : revenir au deck |
| 390 | `rejouer-tour:14` | rejouer-tour.js |  |
| 400 | `interface:5` | interface.js |  |

## `newGame` (13)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:610` | radiance.js | Neeko : légendes supplémentaires fixées en début de partie |
| 20 | `radiance:686` | radiance.js |  |
| 30 | `ai_levels:80` | ai_levels.js |  |
| 40 | `ai_levels:190` | ai_levels.js |  |
| 50 | `home:17` | home.js |  |
| 60 | `review:24` | review.js |  |
| 70 | `puzzles:181` | puzzles.js |  |
| 80 | `bo3:204` | bo3.js |  |
| 90 | `tutorial:456` | tutorial.js |  |
| 100 | `toss:53` | toss.js |  |
| 110 | `chrono:60` | chrono.js |  |
| 120 | `imgpreload:19` | imgpreload.js |  |
| 130 | `resume:40` | resume.js | une nouvelle partie remplace l'ancienne sauvegarde |

## `execGuestAction` (10)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins:465` | origins.js |  |
| 20 | `origins2:331` | origins2.js |  |
| 30 | `spiritforged:734` | spiritforged.js |  |
| 40 | `spiritforged:906` | spiritforged.js |  |
| 50 | `unleashed:600` | unleashed.js |  |
| 60 | `vendetta:341` | vendetta.js |  |
| 70 | `vendetta:561` | vendetta.js |  |
| 80 | `radiance:608` | radiance.js |  |
| 90 | `radiance:729` | radiance.js |  |
| 100 | `radiance:750` | radiance.js |  |

## `netOnMessage` (9)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `decks:207` | decks.js |  |
| 20 | `home:266` | home.js |  |
| 30 | `ladder:49` | ladder.js |  |
| 40 | `quitguard:42` | quitguard.js |  |
| 50 | `netfix:156` | netfix.js |  |
| 60 | `netfix:215` | netfix.js |  |
| 70 | `resume:83` | resume.js |  |
| 80 | `sealed:254` | sealed.js |  |
| 90 | `ana:98` | ana.js | ---------- l'invité récupère les photos de l'hôte ---------- |

## `drawHome` (8)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `review:128` | review.js | Accueil : revoir la dernière partie |
| 20 | `puzzles:166` | puzzles.js | accueil : carte « Puzzles » |
| 30 | `share:263` | share.js |  |
| 40 | `ladder:96` | ladder.js | raccourci depuis l'accueil |
| 50 | `tutorial:484` | tutorial.js |  |
| 60 | `resume:114` | resume.js | bouton sur l'accueil |
| 70 | `sealed:215` | sealed.js | accueil : carte « Mode Scellé » |
| 80 | `mm:168` | mm.js |  |

## `unitHTML` (8)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `images:93` | images.js |  |
| 20 | `origins:444` | origins.js |  |
| 30 | `origins2:300` | origins2.js |  |
| 40 | `spiritforged:900` | spiritforged.js |  |
| 50 | `unleashed:592` | unleashed.js |  |
| 60 | `vendetta:343` | vendetta.js | Libellés dynamiques des boutons d'Empower des unités |
| 70 | `vendetta:559` | vendetta.js |  |
| 80 | `radiance:739` | radiance.js |  |

## `guestApply` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:671` | unleashed.js | Jetons Reflection créés dynamiquement chez l'hôte : les recréer côté invité |
| 20 | `decks:205` | decks.js |  |
| 30 | `home:273` | home.js |  |
| 40 | `netfix:210` | netfix.js |  |
| 50 | `mm:88` | mm.js |  |
| 60 | `ana:193` | ana.js | ---------- l'invité enregistre aussi son rejeu (il reçoit l'état de l'hôte après chaque action) ---- |

## `legendCard` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `images:99` | images.js |  |
| 20 | `origins:453` | origins.js |  |
| 30 | `spiritforged:725` | spiritforged.js |  |
| 40 | `unleashed:347` | unleashed.js |  |
| 50 | `vendetta:292` | vendetta.js |  |
| 60 | `radiance:682` | radiance.js |  |

## `closeModal` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `decks:194` | decks.js |  |
| 20 | `meta_decks:459` | meta_decks.js |  |
| 30 | `home:281` | home.js |  |
| 40 | `interface:19` | interface.js | Fin de leçon : fermer la fenêtre « Leçon terminée » ramène toujours à l'accueil (on ne peut plus con |

## `recordGame` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `bo3:212` | bo3.js |  |
| 20 | `ladder:28` | ladder.js |  |
| 30 | `quitguard:89` | quitguard.js |  |
| 40 | `mm:150` | mm.js |  |

## `renderPay` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `runes:41` | runes.js |  |
| 20 | `origins2:74` | origins2.js |  |
| 30 | `spiritforged:800` | spiritforged.js |  |
| 40 | `gearpill:39` | gearpill.js | double appui pendant un paiement : on ignore si le paiement est déjà terminé |

## `bindHome` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `anims:154` | anims.js |  |
| 20 | `ladder:90` | ladder.js |  |
| 30 | `fx_audio:204` | fx_audio.js |  |

## `homeTab` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `anims:144` | anims.js |  |
| 20 | `ladder:84` | ladder.js |  |
| 30 | `fx_audio:199` | fx_audio.js |  |

## `hostStart` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:112` | netfix.js |  |
| 20 | `sealed:259` | sealed.js |  |
| 30 | `mm:87` | mm.js |  |

## `netEndModal` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `quitguard:88` | quitguard.js |  |
| 20 | `netfix:139` | netfix.js |  |
| 30 | `mm:130` | mm.js |  |

## `showDecklist` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `meta_decks:398` | meta_decks.js |  |
| 20 | `decklist_visual:7` | decklist_visual.js |  |
| 30 | `colors:121` | colors.js |  |

## `clickCard` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:226` | net.js |  |
| 20 | `tutorial:343` | tutorial.js |  |

## `equipP` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:248` | net.js |  |
| 20 | `spiritforged:111` | spiritforged.js |  |

## `guestView` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:730` | radiance.js |  |
| 20 | `decks:203` | decks.js |  |

## `importDeck` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `deckcode:49` | deckcode.js |  |
| 20 | `import-listes:17` | import-listes.js |  |

## `log` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `review:21` | review.js |  |
| 20 | `journal-rulings:17` | journal-rulings.js |  |

## `moveSelP` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:245` | net.js |  |
| 20 | `tutorial:345` | tutorial.js |  |

## `netBanner` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:172` | netfix.js |  |
| 20 | `mm:144` | mm.js |  |

## `openModal` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:421` | net.js |  |
| 20 | `meta_decks:454` | meta_decks.js |  |

## `showDeckPicker` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `meta_decks:411` | meta_decks.js |  |
| 20 | `home:279` | home.js |  |

## `showWaiting` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `home:262` | home.js |  |
| 20 | `mm:60` | mm.js | une fois la partie hôte prête, on envoie l'offre à l'adversaire |

## `toast` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:15` | sim.js |  |
| 20 | `mm:142` | mm.js |  |

## `cardHTML` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `images:86` | images.js |  |

## `clickHidden` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:236` | net.js |  |

## `clickUnit` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `tutorial:344` | tutorial.js |  |

## `guestAct` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:73` | netfix.js |  |

## `guestAnswer` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:71` | netfix.js |  |

## `guestHandleAsk` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:63` | netfix.js |  |

## `onSocialMsg` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `mm:66` | mm.js | messages privés de recherche |

## `pickBFP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:13` | sim.js |  |

## `pickOptionP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:11` | sim.js |  |

## `pickUnitP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:12` | sim.js |  |

## `pzResult` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `interface:10` | interface.js |  |

## `recordEndTurnP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `review:30` | review.js |  |

## `registerDecks` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `decks:192` | decks.js |  |

## `remotePay` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:67` | origins2.js |  |

## `rpNew` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `share:175` | share.js |  |

## `rpSnap` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `share:173` | share.js |  |

## `showDeckManager` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `interface:54` | interface.js |  |

## `showToss` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `netfix:58` | netfix.js |  |

## `showTutoHub` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `colors:118` | colors.js | Entrées : didacticiel, fiche de deck, menu en partie |

## `undoP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `review:27` | review.js |  |
