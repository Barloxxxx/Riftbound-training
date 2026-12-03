# Registre des règles

Généré par `node tools/rules-doc.mjs` (après `node tools/build.mjs`) : ne pas modifier à la main.

Chaque fonction de règle du moteur est un **point d'accroche**. Les règles, les cartes et les écrans y ajoutent des **couches**
avec `RULES.layer(nom, {id, order, file, note}, suivante => fonction)` (src/engine/RuleRegistry.js).
La couche de position (order) la plus basse est la plus proche de la fonction de base ; la plus haute s'exécute
en premier. La position ne dépend pas de l'ordre de chargement des fichiers : une carte peut déclarer sa couche
dans son propre fichier et garder sa place.

**Ajouter une couche** : choisir une position libre entre les couches voisines (les positions vont de 10 en 10, il
reste de la place entre deux), dans un fichier chargé APRÈS celui qui déclare la fonction de base.
Ne jamais réaffecter la fonction directement (`kill=function...`) : `rules-verify.js` et les tests le détectent.

92 points, 281 couches.

## `XH.aiTurn` (11)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:307` | origins2.js |  |
| 20 | `spiritforged:736` | spiritforged.js |  |
| 30 | `spiritforged:924` | spiritforged.js |  |
| 40 | `unleashed:601` | unleashed.js |  |
| 50 | `vendetta:563` | vendetta.js | bot : Empower des unités et des équipements |
| 60 | `radiance:613` | radiance.js | bot |
| 70 | `radiance:684` | radiance.js |  |
| 80 | `radiance:732` | radiance.js | bot : 2ᵉ carte cachée |
| 90 | `ai_levels:53` | ai_levels.js |  |
| 100 | `ai_levels:153` | ai_levels.js |  |
| 110 | `expert:204` | expert.js |  |

## `playCard` (10)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:714` | spiritforged.js |  |
| 20 | `spiritforged:834` | spiritforged.js |  |
| 30 | `unleashed:486` | unleashed.js |  |
| 40 | `vendetta:438` | vendetta.js |  |
| 50 | `vendetta:513` | vendetta.js |  |
| 60 | `radiance:434` | radiance.js |  |
| 70 | `anims:137` | anims.js |  |
| 80 | `drag:10` | drag.js |  |
| 90 | `fx_audio:240` | fx_audio.js |  |
| 100 | `regles:64` | regles.js |  |

## `resolveCombat` (9)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:682` | spiritforged.js |  |
| 20 | `unleashed:525` | unleashed.js |  |
| 30 | `vendetta:459` | vendetta.js |  |
| 40 | `radiance:524` | radiance.js | Défense / victoire de combat : Blossoming Dreamroot |
| 50 | `fx_audio:292` | fx_audio.js |  |
| 60 | `rulesfix:18` | rulesfix.js |  |
| 70 | `regles:97` | regles.js | Fortified Position : le Shield 2 ne dure que ce combat |
| 80 | `regles:100` | radiance.js | Durand Memorial : Tank seulement pour ce combat |
| 90 | `regles:186` | regles.js |  |

## `counterWindow` (7)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:707` | spiritforged.js |  |
| 20 | `spiritforged:838` | spiritforged.js |  |
| 30 | `unleashed:574` | unleashed.js |  |
| 40 | `vendetta:430` | vendetta.js |  |
| 50 | `radiance:559` | radiance.js | Contres |
| 60 | `regles:120` | regles.js | Emplacement des cibles au moment où le sort est joué (avant les réactions) : sert aux sorts qui se r |
| 70 | `regles:141` | vendetta.js | Crumbling Sands (FAQ #11661, #11957, les plus récentes) : « a joué un autre sort » = un sort finalis |

## `playOptionsS` (7)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:284` | origins2.js |  |
| 20 | `spiritforged:716` | spiritforged.js |  |
| 30 | `spiritforged:841` | spiritforged.js |  |
| 40 | `unleashed:491` | unleashed.js |  |
| 50 | `vendetta:448` | vendetta.js |  |
| 60 | `radiance:427` | radiance.js | Jouer : Deploy, Kai'Sa Rebel, Songstress, Jarvan (Deploy en Action), Cataclysm |
| 70 | `radiance:718` | radiance.js |  |

## `useLegend` (7)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:304` | origins2.js |  |
| 20 | `spiritforged:474` | spiritforged.js |  |
| 30 | `unleashed:339` | unleashed.js |  |
| 40 | `vendetta:283` | vendetta.js |  |
| 50 | `radiance:681` | radiance.js |  |
| 60 | `regles:86` | spiritforged.js |  |
| 70 | `regles:93` | vendetta.js |  |

## `XH.endTurn` (7)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:274` | origins2.js |  |
| 20 | `spiritforged:633` | spiritforged.js |  |
| 30 | `spiritforged:857` | spiritforged.js |  |
| 40 | `unleashed:457` | unleashed.js |  |
| 50 | `vendetta:392` | vendetta.js |  |
| 60 | `radiance:551` | radiance.js | Fin de tour |
| 70 | `regles:118` | origins2.js | Sun Disc : Legion exige une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; un Sun Disc joué ce tour- |

## `XH.played` (7)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:273` | origins2.js |  |
| 20 | `spiritforged:565` | spiritforged.js |  |
| 30 | `spiritforged:856` | spiritforged.js |  |
| 40 | `unleashed:391` | unleashed.js |  |
| 50 | `vendetta:367` | vendetta.js |  |
| 60 | `vendetta:514` | vendetta.js |  |
| 70 | `radiance:456` | radiance.js |  |

## `chooseUnit` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:874` | spiritforged.js |  |
| 20 | `unleashed:544` | unleashed.js |  |
| 30 | `vendetta:453` | vendetta.js |  |
| 40 | `regles:16` | regles.js | Deflect : choisir une unité adverse avec Deflect via une capacité coûte aussi 1 rune (les sorts le p |
| 50 | `regles:36` | regles.js | Not So Fast / Repulse contre les CAPACITÉS ennemies qui choisissent une unité alliée (les sorts étai |
| 60 | `regles:68` | regles.js |  |

## `startTurn` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:540` | radiance.js | Début de tour : Mechanical Bandit, Firebrand Raider, Lady of Clockwork |
| 20 | `radiance:683` | radiance.js |  |
| 30 | `sim:27` | sim.js |  |
| 40 | `chrono:66` | chrono.js |  |
| 50 | `ana:12` | ana.js | photo de la partie au début de chaque tour (partie réelle uniquement) |
| 60 | `rejouer-tour:7` | rejouer-tour.js |  |

## `XH.attack` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:254` | origins2.js | Mask of Foresight : déclenché quand l'unité devient attaquante/défenseuse seule (valeur figée, +1 pa |
| 20 | `spiritforged:576` | spiritforged.js |  |
| 30 | `unleashed:402` | unleashed.js |  |
| 40 | `vendetta:378` | vendetta.js |  |
| 50 | `radiance:508` | radiance.js | Attaque : Disarm, Demacian Standard, Durand Memorial |
| 60 | `radiance:765` | radiance.js | Diana, Lunari : quand un combat commence ici, payer 1 énergie : Predict, puis révéler la carte du de |

## `XH.beginning` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:260` | origins2.js |  |
| 20 | `spiritforged:630` | spiritforged.js |  |
| 30 | `unleashed:443` | unleashed.js |  |
| 40 | `vendetta:385` | vendetta.js |  |
| 50 | `radiance:544` | radiance.js |  |
| 60 | `radiance:685` | radiance.js |  |

## `XH.conquer` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:261` | origins2.js |  |
| 20 | `spiritforged:584` | spiritforged.js |  |
| 30 | `spiritforged:880` | spiritforged.js | Relentless Pursuit : « quand je conquiers, tu peux me déplacer vers ma base » |
| 40 | `unleashed:405` | unleashed.js |  |
| 50 | `vendetta:380` | vendetta.js |  |
| 60 | `radiance:501` | radiance.js | Conquête : Pillaged Armory, Concert Poster, Firelights' Hideout, Ruined Monastery, Bloodscent Swarm |

## `XH.unitOptions` (6)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:269` | origins2.js |  |
| 20 | `spiritforged:637` | spiritforged.js |  |
| 30 | `unleashed:464` | unleashed.js |  |
| 40 | `vendetta:399` | vendetta.js |  |
| 50 | `radiance:408` | radiance.js | Rapide : jouer des unités avec Last Caress ou Accelerate offert (Firelights' Hideout) |
| 60 | `regle-champ-controle:2` | regle-champ-controle.js | Jouer une unité directement sur un champ de bataille que tu contrôles (FAQ 7438, ruling 4240) |

## `assign` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:277` | origins2.js |  |
| 20 | `spiritforged:664` | spiritforged.js |  |
| 30 | `vendetta:427` | vendetta.js |  |
| 40 | `regles:26` | origins.js |  |
| 50 | `regles:152` | regles.js | Dégâts de combat : le moteur applique Lotus puis Ki ; si Ki d'abord, on recalcule |

## `gearAct` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:705` | spiritforged.js |  |
| 20 | `spiritforged:823` | spiritforged.js |  |
| 30 | `vendetta:320` | vendetta.js |  |
| 40 | `regles:86` | spiritforged.js |  |
| 50 | `regles:93` | vendetta.js |  |

## `kill` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:659` | spiritforged.js |  |
| 20 | `spiritforged:871` | spiritforged.js | Hostile Takeover : une unité volée qui meurt va dans la défausse de son propriétaire |
| 30 | `unleashed:501` | unleashed.js |  |
| 40 | `vendetta:506` | vendetta.js |  |
| 50 | `regles:104` | origins.js |  |

## `spellDamage` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:661` | spiritforged.js |  |
| 20 | `unleashed:498` | unleashed.js | Dégâts : Lotus Trap (doublés), Smite (bannie), Elder Dragon |
| 30 | `vendetta:422` | vendetta.js | Dégâts : Ki Barrier, Hierophant, Ambessa (Wolf), suivi des blessures |
| 40 | `regles:25` | origins.js |  |
| 50 | `regles:150` | regles.js | Dégâts de sorts : par défaut Ki d'abord ; si Lotus d'abord, on double puis on empêche |

## `tgFilter` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins:85` | origins.js | tgFilter ne connaît pas "filter" : on l'ajoute |
| 20 | `spiritforged:656` | spiritforged.js |  |
| 30 | `unleashed:543` | unleashed.js |  |
| 40 | `vendetta:452` | vendetta.js | Cibles : Akali (Silent), Twilight Shroud |
| 50 | `regles:125` | regles.js | Restrictions de ciblage qui dépendent d'une cible déjà choisie (filterP(u,picks)) |

## `XH.cost` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:268` | origins2.js |  |
| 20 | `spiritforged:560` | spiritforged.js |  |
| 30 | `unleashed:382` | unleashed.js |  |
| 40 | `vendetta:364` | vendetta.js |  |
| 50 | `radiance:420` | radiance.js |  |

## `XH.died` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:256` | origins2.js |  |
| 20 | `spiritforged:614` | spiritforged.js |  |
| 30 | `unleashed:427` | unleashed.js |  |
| 40 | `vendetta:382` | vendetta.js |  |
| 50 | `radiance:458` | radiance.js | Morts |

## `XH.hold` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:264` | origins2.js |  |
| 20 | `spiritforged:603` | spiritforged.js |  |
| 30 | `unleashed:414` | unleashed.js |  |
| 40 | `vendetta:381` | vendetta.js |  |
| 50 | `radiance:493` | radiance.js | Hold : Deploy détruits, The Good Stuff, Demacian Standard, Dockside Lock-Up, Cosmic Vista |

## `XH.might` (5)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:252` | origins2.js |  |
| 20 | `spiritforged:543` | spiritforged.js |  |
| 30 | `unleashed:367` | unleashed.js |  |
| 40 | `vendetta:349` | vendetta.js |  |
| 50 | `radiance:482` | radiance.js | Might |

## `bounce` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:513` | unleashed.js | Ripper's Bay |
| 20 | `vendetta:450` | vendetta.js |  |
| 30 | `vendetta:507` | vendetta.js |  |
| 40 | `regles:105` | origins.js |  |

## `draw` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:515` | unleashed.js | Pioche : Frigid Jewel (2ᵉ carte du tour) |
| 20 | `vendetta:469` | vendetta.js | Pioche : Endless Riches (pas de pioche), Sandstone Chimera (1 rune canalisée) |
| 30 | `radiance:536` | radiance.js | Pioche : Zero Point Inflection |
| 40 | `interface:34` | interface.js |  |

## `moveFx` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `vendetta:455` | vendetta.js | Déplacements : Jagged Cutlass |
| 20 | `regles:11` | regles.js |  |
| 30 | `regles:115` | regles.js | Minotaur Reckoner : bloque aussi les déplacements vers la base par effet (les rappels, qui ne sont p |
| 40 | `regles:139` | cartes-base.js | Determined Sentry (« I can't move to base ») : bloque aussi les déplacements vers la base par effet  |

## `playerEndTurn` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:255` | net.js |  |
| 20 | `radiance:749` | radiance.js |  |
| 30 | `puzzles:146` | puzzles.js |  |
| 40 | `tutorial:449` | tutorial.js |  |

## `unitAct` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:298` | origins2.js |  |
| 20 | `radiance:561` | radiance.js | Actions d'unité : vider la file des déclencheurs |
| 30 | `regles:93` | vendetta.js |  |
| 40 | `regles:108` | regles.js | Vitesse des capacités activées : sans [Action]/[Reaction], uniquement pendant ta phase principale (h |

## `XH.deflect` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:255` | origins2.js |  |
| 20 | `spiritforged:559` | spiritforged.js |  |
| 30 | `unleashed:379` | unleashed.js |  |
| 40 | `vendetta:360` | vendetta.js |  |

## `XH.entersReady` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:267` | origins2.js |  |
| 20 | `spiritforged:575` | spiritforged.js |  |
| 30 | `unleashed:381` | unleashed.js |  |
| 40 | `radiance:491` | radiance.js |  |

## `XH.fromHidden` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:636` | spiritforged.js |  |
| 20 | `unleashed:463` | unleashed.js |  |
| 30 | `vendetta:377` | vendetta.js |  |
| 40 | `radiance:529` | radiance.js |  |

## `XH.gank` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:558` | spiritforged.js |  |
| 20 | `unleashed:378` | unleashed.js |  |
| 30 | `vendetta:362` | vendetta.js |  |
| 40 | `radiance:490` | radiance.js |  |

## `XH.moved` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:628` | spiritforged.js |  |
| 20 | `spiritforged:878` | spiritforged.js | Équipements : effets « quand je me déplace » |
| 30 | `unleashed:472` | unleashed.js |  |
| 40 | `radiance:520` | radiance.js |  |

## `XH.unitPlayed` (4)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:570` | spiritforged.js |  |
| 20 | `unleashed:383` | unleashed.js |  |
| 30 | `unleashed:609` | unleashed.js |  |
| 40 | `vendetta:376` | vendetta.js |  |

## `addToken` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:45` | spiritforged.js | ---------- Utilitaires ---------- |
| 20 | `unleashed:504` | unleashed.js |  |
| 30 | `radiance:398` | radiance.js |  |

## `hideCard` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:511` | unleashed.js | Katarina : cacher une carte la redresse |
| 20 | `radiance:528` | radiance.js | Cartes cachées : Bandle Scouts' Academy |
| 30 | `ai_levels:34` | ai_levels.js |  |

## `killGearRef` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:40` | spiritforged.js |  |
| 20 | `unleashed:667` | unleashed.js |  |
| 30 | `radiance:466` | radiance.js | Équipements détruits : Deathknell d'équipement, Bomb, jetons, Battlefield Armorer |

## `moveAny` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:668` | unleashed.js |  |
| 20 | `vendetta:456` | vendetta.js |  |
| 30 | `regles:12` | regles.js |  |

## `scoreBF` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:671` | spiritforged.js |  |
| 20 | `unleashed:540` | unleashed.js |  |
| 30 | `vendetta:465` | vendetta.js | Score : Otterpus, Illaoi |

## `stunBy` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:509` | unleashed.js | Vex (calme) : se déplace vers l'unité étourdie |
| 20 | `vendetta:449` | vendetta.js |  |
| 30 | `regles:81` | regles.js | Une unité déjà étourdie ne peut pas l'être de nouveau : pas d'effet « quand tu étourdis » (Eclipse H |

## `useSource` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:34` | spiritforged.js |  |
| 20 | `spiritforged:832` | spiritforged.js |  |
| 30 | `radiance:774` | radiance.js |  |

## `XH.save` (3)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:621` | spiritforged.js |  |
| 20 | `unleashed:436` | unleashed.js |  |
| 30 | `radiance:476` | radiance.js | Sauvetage de Mordekaiser, Twice Slain |

## `aiReserve` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `ai_levels:14` | ai_levels.js |  |
| 20 | `ai_levels:124` | ai_levels.js |  |

## `aiWantsCounter` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `ai_levels:25` | ai_levels.js |  |
| 20 | `ai_levels:203` | ai_levels.js |  |

## `applyPayment` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:650` | spiritforged.js |  |
| 20 | `unleashed:484` | unleashed.js | Coût de sort réellement payé (sorts à 4 énergie ou plus) |

## `buffUnit` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:281` | origins2.js |  |
| 20 | `spiritforged:701` | spiritforged.js |  |

## `checkDeaths` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `rulesfix:31` | rulesfix.js | Journal : quand une unité meurt de ses dégâts, on dit pourquoi (dégâts subis ce tour-ci contre sa Mi |
| 20 | `regles:29` | regles.js | Morts simultanées : on mémorise qui était présent au moment des morts (Lonely Poro « mort seule », r |

## `chooseGear` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:693` | radiance.js |  |
| 20 | `bot-cartes:13` | bot-cartes.js |  |

## `equipCostOf` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:482` | unleashed.js |  |
| 20 | `radiance:702` | radiance.js |  |

## `flushLater` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:699` | spiritforged.js |  |
| 20 | `vendetta:480` | vendetta.js | Endless Riches : les cartes qui iraient à la défausse (hors deck) sont bannies ; on peut jouer depui |

## `gearBonus` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:657` | spiritforged.js |  |
| 20 | `unleashed:610` | unleashed.js |  |

## `legActs` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:337` | unleashed.js |  |
| 20 | `radiance:680` | radiance.js |  |

## `pay` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:14` | sim.js |  |
| 20 | `regles:91` | vendetta.js |  |

## `playFree` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:135` | radiance.js | Dockside Lock-Up (q/13016) : la carte bannie se joue dans ta base OU sur un champ de bataille que tu |
| 20 | `bot-cartes:4` | bot-cartes.js | Dockside Lock-Up : le bot place l'unité sur le champ qu'il contrôle le plus menacé (unités adverses  |

## `readyU` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:545` | unleashed.js |  |
| 20 | `vendetta:412` | vendetta.js |  |

## `runP` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:254` | net.js |  |
| 20 | `regles:75` | regles.js | Les effets différés (ex. Weaponmaster des Sand Soldiers via la Légende Azir) se résolvent tout de su |

## `spellCost` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:847` | spiritforged.js |  |
| 20 | `vendetta:420` | vendetta.js |  |

## `XH.aiEnd` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `ai_levels:158` | ai_levels.js | 4) fin de tour : renforcer les champs menacés avec les unités restées à la base |
| 20 | `expert:224` | expert.js |  |

## `XH.tank` (2)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:380` | unleashed.js |  |
| 20 | `vendetta:363` | vendetta.js |  |

## `activateAzir` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:247` | net.js |  |

## `addSources` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:773` | radiance.js |  |

## `aiCombatResponse` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `ai_levels:18` | ai_levels.js |  |

## `aiEquip` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:112` | spiritforged.js |  |

## `aiPay` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `origins2:60` | origins2.js |  |

## `attachGear` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `vendetta:503` | vendetta.js |  |

## `baseMight` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:489` | radiance.js |  |

## `channelN` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:533` | radiance.js | Canalisation : Seraphic Wyvern |

## `discardCard` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `vendetta:475` | vendetta.js | Mask Mother : défaussée |

## `drawN` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `interface:35` | interface.js |  |

## `empowerP` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:248` | net.js |  |

## `equipFrom` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:703` | radiance.js |  |

## `equipSide` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:105` | spiritforged.js |  |

## `hasTargets` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:113` | regles.js | Sorts dont une partie « choisir » exige une cible supplémentaire (ex. Zenith Blade : il faut une uni |

## `lastRites` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:157` | vendetta.js |  |

## `lethal` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:500` | unleashed.js | Lotus Trap en combat : géré directement dans assign() (doublement pris en compte à l'assignation) |

## `maybeCombat` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:176` | regles.js |  |

## `moveTo` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:13` | regles.js |  |

## `normCtrl` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:721` | radiance.js |  |

## `onResolveClick` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `net:256` | net.js |  |

## `playBoardGear` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:443` | radiance.js |  |

## `playFromTrash` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `vendetta:511` | vendetta.js |  |

## `putUnit` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:401` | radiance.js |  |

## `reduceMight` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `regles:132` | radiance.js | Ahri, Confident (q/12945, q/13112) : +1 pour chaque réduction de Might qui a RÉELLEMENT lieu (une un |

## `reflectionOf` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `cardfix:6` | cardfix.js |  |

## `removeUnit` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:859` | spiritforged.js | Unités qui quittent le jeu : leurs équipements restent en jeu, détachés (un déplacement les garde at |

## `repCostOf` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:496` | unleashed.js | Repeat : Syndra en combat |

## `spendBuff` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:703` | spiritforged.js |  |

## `startCombat` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `sim:32` | sim.js |  |

## `updateControl` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:678` | spiritforged.js |  |

## `weaponmaster` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `spiritforged:153` | spiritforged.js | Sand Soldiers (Légende Azir) : Weaponmaster normal — on te propose quel équipement attacher (coût ré |

## `XH.altCost` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `unleashed:471` | unleashed.js |  |

## `XH.channeled` (1)

| Position | Couche | Fichier | Rôle |
|---:|---|---|---|
| 10 | `radiance:534` | radiance.js |  |
