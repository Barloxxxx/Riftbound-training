# Graph Report - riftbound  (2026-12-02)

## Corpus Check
- 165 files · ~183,744 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .webmanifest 1)

## Summary
- 1552 nodes · 2602 edges · 133 communities (83 shown, 50 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 166 edges (avg confidence: 0.85)
- Token cost: 300,265 input · 0 output

## Community Hubs (Navigation)
- Tutoriel et glossaire
- Docs migration et reprise
- Extension Radiance
- Spiritforged et équipements
- Docs managers et bot
- Extension Unleashed
- Réseau en ligne (net.js)
- Extension Origins
- Extension Vendetta
- Docs état et renderers
- Cœur moteur engine2
- Accueil et classement
- Partage et rejeux
- Matchmaking
- Bot : actions et paiement
- Choix, contre et résolution
- Tests IdSequence et outils
- Format BO3
- Éditeur de decks
- Unités, déplacements, légendes
- Origins2 : sources et gear
- Lecteur de rejeu
- Build Node
- Mode Scellé
- Tests DeckManager
- Analyse de partie
- Coûts et ciblage
- Combat et choix d'unité
- Bot Expert
- CombatPanelRenderer.test.js
- StorageManager.test.js
- HistoryManager.js
- EffectEngine.test.js
- GameRenderer.test.js
- PaymentEngine.test.js
- package.json
- EffectEngine.js
- deck_tuto.js
- ActivityFeedRenderer.test.js
- BaseZoneRenderer.test.js
- BattlefieldRenderer.test.js
- CombatEngine.test.js
- GameState.test.js
- PlayerZoneRenderer.test.js
- ResourceRenderer.test.js
- StatusRenderer.test.js
- colors.js
- CardEngine.test.js
- DrawEngine.test.js
- HistoryManager.test.js
- EventBus.test.js
- AppRuntime.test.js
- Constants.test.js
- ai_levels.js
- mobile_arena.js
- mobile_combat.js
- netfix.js
- RuntimePreferences.test.js
- TargetPromptRenderer.test.js
- CombatEngine.js
- images.js
- quitguard.js
- DeckManager.js
- GameSession.test.js
- puzzles.js
- StorageManager.js
- CardEngine.js
- PaymentEngine.js
- resume.js
- sim.js
- GameState.js
- EventBus.js
- anims.js
- chrono.js
- drag.js
- Nouvelle partie et mulligan
- fixes_ui.js
- fx_audio.js
- review.js
- runes.js
- GameRenderer.js
- arena.js
- Légendes et revue de tour
- StatusRenderer.js
- DrawEngine.js
- deckcode.js
- guide.js
- imgpreload.js
- refonte_board.js
- PlayerZoneRenderer.js
- ResourceRenderer.js
- deckcode_lib.js
- meta_decks.js
- toss.js
- RuntimePreferences.js
- ActivityFeedRenderer.js
- BaseZoneRenderer.js
- BattlefieldRenderer.js
- CombatPanelRenderer.js
- TargetPromptRenderer.js
- combos_data.js
- deckcode_names.js
- decklist_visual.js
- fr_texts.js
- origins_data.js
- rad_data.js
- sfd_data.js
- unl_data.js
- ven_data.js
- README.md
- README.md
- README.md
- README.md
- README.md

## God Nodes (most connected - your core abstractions)
1. `nm()` - 34 edges
2. `log()` - 25 edges
3. `runAI()` - 25 edges
4. `counterWindow()` - 16 edges
5. `render()` - 16 edges
6. `moveUnits()` - 15 edges
7. `might()` - 14 edges
8. `Architecture source README` - 14 edges
9. `hasLeg()` - 13 edges
10. `bfOf()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Reassignable historical facades for extensions` --semantically_similar_to--> `Legacy script compatibility rules (late binding, function declarations, unfrozen DOMLABEL)`  [INFERRED] [semantically similar]
  docs/architecture/README.md → README.md
- `Phase 0 fixed regressions (reassignable facades, late-bound CombatEngine, DOMLABEL, NET.matchG)` --rationale_for--> `Legacy script compatibility rules (late binding, function declarations, unfrozen DOMLABEL)`  [INFERRED]
  docs/REPRISE.md → README.md
- `showReplay()` --indirect_call--> `nm()`  [INFERRED]
  src/legacy/review.js → src/legacy/engine2.js
- `ornnLook()` --indirect_call--> `nm()`  [INFERRED]
  src/legacy/spiritforged.js → src/legacy/engine2.js
- `Riftbound Entraînement README` --references--> `Module verification tests README`  [INFERRED]
  README.md → tests/unit/README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Extracted engine and manager modules (PaymentEngine, DrawEngine, CombatEngine, CardEngine, HistoryManager)** — docs_architecture_readme_paymentengine, docs_architecture_readme_drawengine, docs_architecture_readme_combatengine, docs_architecture_readme_cardengine, docs_architecture_readme_historymanager [EXTRACTED 1.00]
- **Migration guardrails (rules, checklist, pitfalls, definition of done)** — docs_architecture_readme_migration_rules, docs_architecture_legacy_map_move_checklist, docs_architecture_migration_notes_pitfalls, docs_architecture_migration_notes_definition_of_done [INFERRED 0.85]
- **Extracted rules engines (Card, Combat, Draw, Payment, Effect)** — src_engine_card_engine_cardengine, src_engine_combat_engine_combatengine, src_engine_draw_engine_drawengine, src_engine_payment_engine_paymentengine, src_engine_readme_effectengine [EXTRACTED 1.00]
- **Application service managers (Storage, Deck, History, RuntimePreferences)** — src_managers_storage_manager_storagemanager, src_managers_deck_manager_deckmanager, src_managers_history_manager_historymanager, src_managers_runtime_preferences_runtimepreferences [EXTRACTED 1.00]
- **Specialized renderers composed by GameRenderer** — src_ui_gamerenderer_gamerenderer, src_ui_statusrenderer_statusrenderer, src_ui_battlefieldrenderer_battlefieldrenderer, src_ui_playerzonerenderer_playerzonerenderer, src_ui_resourcerenderer_resourcerenderer, src_ui_combatpanelrenderer_combatpanelrenderer, src_ui_basezonerenderer_basezonerenderer, src_ui_targetpromptrenderer_targetpromptrenderer, src_ui_activityfeedrenderer_activityfeedrenderer [EXTRACTED 1.00]
- **State ownership modules (GameState, GameSession, IdSequence)** — src_state_gamestate_gamestate, src_state_gamesession_gamesession, src_state_idsequence_idsequence [EXTRACTED 1.00]

## Communities (133 total, 50 thin omitted)

### Community 0 - "Tutoriel et glossaire"
Cohesion: 0.05
Nodes (69): DOMFR, GLOSSARY, LESSONS, playScene(), RING, SCENES, showRulesAnim(), showTutoHub() (+61 more)

### Community 1 - "Docs migration et reprise"
Cohesion: 0.05
Nodes (53): Constants migration, Per-layer constants modules (core, ai, engine, ui, managers), Load order and service worker precache versioning, Constants module contract (classic script, window namespace, frozen), Legacy base map (responsibilities of the inline script), Cross-cutting globals (G, S, C, BFS, DECKS, XH, XH.gank), Extensions and hooks depend on execution order, 15-step code extraction order (+45 more)

### Community 2 - "Extension Radiance"
Cohesion: 0.05
Nodes (46): addBomb(), armoryBuff(), ballFx(), bombBlast(), bombs(), ctrlUnits(), deployOK(), gearAt() (+38 more)

### Community 3 - "Spiritforged et équipements"
Cohesion: 0.06
Nodes (38): inCombat(), attachGear(), bestHolder(), chooseTriggers(), costNH(), detachRef(), equipCostOf(), equipFrom() (+30 more)

### Community 4 - "Docs managers et bot"
Cohesion: 0.06
Nodes (40): Bot AI (heuristics and choices), Ordered hidden-card priorities (constants.js), APP_RUNTIME service registry, Application bootstrap and dependency wiring, EventBus, game:log event, Core constants (sides, rune domains, labels), Static catalogs (cards, decks, legends, battlefields, art) (+32 more)

### Community 5 - "Extension Unleashed"
Cohesion: 0.06
Nodes (31): brushIt(), enemyMoved(), extraActs(), gainXP(), gxAct(), hasTagU(), huntXP(), ivernLeg() (+23 more)

### Community 6 - "Réseau en ligne (net.js)"
Cohesion: 0.11
Nodes (41): askRemote(), createGame(), deser(), execGuestAction(), guestAct(), guestAnswer(), guestApply(), guestHandleAsk() (+33 more)

### Community 7 - "Extension Origins"
Cohesion: 0.06
Nodes (25): addToken(), bestKill(), buffUnit(), channelN(), discardCard(), discardN(), DOMKEY, drawN() (+17 more)

### Community 8 - "Extension Vendetta"
Cohesion: 0.07
Nodes (26): banishedOwn(), burn(), chooseEmpTarget(), dame(), disempowerGear(), disempowerTarget(), disempowerUnit(), empChain() (+18 more)

### Community 9 - "Docs état et renderers"
Cohesion: 0.05
Nodes (39): GameState initial contract, Service worker pre-cache and cache version bump, Structural shape validation of G, APP_RUNTIME.state.game store, GameSession doc, setGameState write synchronizer, GameSession, GameState (+31 more)

### Community 10 - "Cœur moteur engine2"
Cohesion: 0.08
Nodes (33): aiCombatResponse(), APP_RUNTIME, baseMight(), BFS, C, checkDeaths(), deckGridHTML(), deckRank() (+25 more)

### Community 11 - "Accueil et classement"
Cohesion: 0.15
Nodes (32): avatarURL(), bindHome(), drawHome(), esc(), hdname(), HDOMFR, HICO, hico() (+24 more)

### Community 12 - "Partage et rejeux"
Cohesion: 0.19
Nodes (24): b64u, baseURL(), copyText(), openSharedReplay(), rbPack(), rbUnpack(), relayConnect(), relayGet() (+16 more)

### Community 13 - "Matchmaking"
Cohesion: 0.18
Nodes (22): MM, MM_MODES, mmFail(), mmFresh(), mmLeave(), mmMe(), mmOk(), mmPropose() (+14 more)

### Community 14 - "Bot : actions et paiement"
Cohesion: 0.17
Nodes (23): afterPlayed(), aiEquip(), aiFailed(), aiMul(), aiPay(), aiReserve(), allUnits(), atBF() (+15 more)

### Community 15 - "Choix, contre et résolution"
Cohesion: 0.12
Nodes (23): aiWantsCounter(), applyPayment(), chooseBF(), chooseOpt(), clickCard(), closeModal(), combatSides(), counterWindow() (+15 more)

### Community 16 - "Tests IdSequence et outils"
Cohesion: 0.10
Nodes (16): assert, fs, path, root, sandbox, source, test, vm (+8 more)

### Community 17 - "Format BO3"
Cohesion: 0.19
Nodes (18): aiPickBF(), aiSideboard(), autoSide(), BO3_FMT, bo3EndPanel(), canAddSide(), cardValueVs(), copiesByName() (+10 more)

### Community 18 - "Éditeur de decks"
Cohesion: 0.20
Nodes (19): bfGridHTML(), BUILD_BFS(), cardDoms(), confirmBox(), DB, DECK_MANAGER, editDeck(), exportDeck() (+11 more)

### Community 19 - "Unités, déplacements, légendes"
Cohesion: 0.17
Nodes (21): activateAzir(), bfOf(), bounce(), clickUnit(), ENEMY(), kill(), legendCard(), legendRengar() (+13 more)

### Community 20 - "Origins2 : sources et gear"
Cohesion: 0.16
Nodes (15): ADD_GEAR, addSources(), allGearRefs(), castFree(), chooseGear(), divineKeep(), flushLater(), gearAct() (+7 more)

### Community 21 - "Lecteur de rejeu"
Cohesion: 0.23
Nodes (18): act(), anaDraw(), anaOf(), anaUpd(), bfs(), card(), close(), decks() (+10 more)

### Community 22 - "Build Node"
Cohesion: 0.16
Nodes (16): args, buildDev(), buildDist(), buildPage(), DIST, fill(), json(), listFiles() (+8 more)

### Community 23 - "Mode Scellé"
Cohesion: 0.28
Nodes (18): autoBuild(), autoRunes(), booster(), canon(), close(), deckDoms(), draw(), errors() (+10 more)

### Community 24 - "Tests DeckManager"
Cohesion: 0.12
Nodes (12): assert, battlefields, cards, domains, fs, legends, path, root (+4 more)

### Community 25 - "Analyse de partie"
Cohesion: 0.26
Nodes (14): ANA, anaChart(), anaEval(), anaFl(), anaLines(), anaNotify(), anaPanelHTML(), anaPct() (+6 more)

### Community 26 - "Coûts et ciblage"
Cohesion: 0.20
Nodes (16): aiCombatCandidates(), canPay(), clickHidden(), costLabel(), costOf(), deflectN(), hasTargets(), isFree() (+8 more)

### Community 27 - "Combat et choix d'unité"
Cohesion: 0.17
Nodes (16): beginCombat(), channelExhausted(), checkWin(), chooseUnit(), equipP(), equipSide(), hideCard(), maybeCombat() (+8 more)

### Community 28 - "Bot Expert"
Cohesion: 0.29
Nodes (13): EXP_FLAGS, EXP_VARIANTS, expDeterminize(), expEval(), expMovePlan(), expPlan(), expPlansFor(), expRollout() (+5 more)

### Community 29 - "CombatPanelRenderer.test.js"
Cohesion: 0.14
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 30 - "StorageManager.test.js"
Cohesion: 0.14
Nodes (7): assert, fs, path, root, source, test, vm

### Community 31 - "HistoryManager.js"
Cohesion: 0.21
Nodes (8): create(), canReplayTurn(), canUndo(), replayTurn(), reset(), run(), stateSignature(), undo()

### Community 32 - "EffectEngine.test.js"
Cohesion: 0.15
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 33 - "GameRenderer.test.js"
Cohesion: 0.15
Nodes (9): assert, fs, path, root, sandbox, setup(), source, test (+1 more)

### Community 34 - "PaymentEngine.test.js"
Cohesion: 0.17
Nodes (12): assert, DOMS, fs, LABELS, path, player(), root, sandbox (+4 more)

### Community 35 - "package.json"
Cohesion: 0.17
Nodes (11): description, engines, node, name, private, scripts, build, dev (+3 more)

### Community 36 - "EffectEngine.js"
Cohesion: 0.21
Nodes (6): create(), get(), hasHook(), hasTargets(), runHook(), targetFilter()

### Community 37 - "deck_tuto.js"
Cohesion: 0.21
Nodes (8): dAutoFill(), dBubble(), DECK_SCENES, dHighlight(), DOMI, DSTEPS, dSum(), startDeckLesson()

### Community 38 - "ActivityFeedRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 39 - "BaseZoneRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 40 - "BattlefieldRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 41 - "CombatEngine.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 42 - "GameState.test.js"
Cohesion: 0.18
Nodes (11): assert, constantsSource, fs, path, root, sandbox, side(), source (+3 more)

### Community 43 - "PlayerZoneRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 44 - "ResourceRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 45 - "StatusRenderer.test.js"
Cohesion: 0.17
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 46 - "colors.js"
Cohesion: 0.36
Nodes (10): build(), cardTile(), defaultSel(), img(), legThumb(), pick(), shared(), showColors() (+2 more)

### Community 47 - "CardEngine.test.js"
Cohesion: 0.18
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 48 - "DrawEngine.test.js"
Cohesion: 0.20
Nodes (10): assert, fs, path, player(), root, sandbox, setup(), source (+2 more)

### Community 49 - "HistoryManager.test.js"
Cohesion: 0.18
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 50 - "EventBus.test.js"
Cohesion: 0.20
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 51 - "AppRuntime.test.js"
Cohesion: 0.20
Nodes (8): assert, fs, main, path, root, test, training, vm

### Community 52 - "Constants.test.js"
Cohesion: 0.20
Nodes (8): assert, fs, modules, path, root, sandbox, test, vm

### Community 53 - "ai_levels.js"
Cohesion: 0.22
Nodes (4): AI_LEVEL, AI_LEVELS, aiOn(), EXP()

### Community 54 - "mobile_arena.js"
Cohesion: 0.33
Nodes (7): sheet(), upd(), buildRX(), close(), items(), logHTML(), open()

### Community 55 - "mobile_combat.js"
Cohesion: 0.33
Nodes (7): draw(), endAnim(), ensure(), onClick(), predict(), unitBox(), pill()

### Community 56 - "netfix.js"
Cohesion: 0.29
Nodes (7): askVisible(), fmtHTML(), injectFmt(), netToss(), reshow(), tossUI(), unstick()

### Community 57 - "RuntimePreferences.test.js"
Cohesion: 0.20
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 58 - "TargetPromptRenderer.test.js"
Cohesion: 0.20
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 59 - "CombatEngine.js"
Cohesion: 0.31
Nodes (6): create(), assign(), combatSides(), resolveCombat(), sortForDamage(), startCombat()

### Community 60 - "images.js"
Cohesion: 0.25
Nodes (6): BF_IMG, cardImg(), IMG, IMG_FAIL, imgURL(), LEGEND_IMG

### Community 61 - "quitguard.js"
Cohesion: 0.33
Nodes (7): abandon(), applyDraw(), ask(), askDraw(), deckInfo(), matchupHTML(), offerDraw()

### Community 62 - "DeckManager.js"
Cohesion: 0.28
Nodes (4): create(), load(), register(), toDECK()

### Community 63 - "GameSession.test.js"
Cohesion: 0.22
Nodes (8): assert, fs, path, root, sandbox, source, test, vm

### Community 64 - "puzzles.js"
Cohesion: 0.46
Nodes (7): PUZZLES, pzBanner(), pzMark(), pzResult(), pzSolved(), showPuzzles(), startPuzzle()

### Community 65 - "StorageManager.js"
Cohesion: 0.46
Nodes (7): getItem(), getJSON(), removeItem(), set(), setItem(), setJSON(), storage()

### Community 66 - "CardEngine.js"
Cohesion: 0.48
Nodes (6): create(), playAttachableGear(), playCard(), playPlacedGear(), playSpell(), playUnit()

### Community 68 - "resume.js"
Cohesion: 0.57
Nodes (6): calm(), clear(), hostListen(), offer(), resume(), save()

### Community 69 - "sim.js"
Cohesion: 0.52
Nodes (6): runSimulation(), showSimulator(), simOneGame(), simStats(), simSwap(), _stSIM

### Community 70 - "GameState.js"
Cohesion: 0.57
Nodes (6): assert(), create(), isRecord(), isValid(), requireRecord(), validateSide()

### Community 71 - "EventBus.js"
Cohesion: 0.47
Nodes (4): create(), removeRecord(), subscribe(), eventName()

### Community 73 - "chrono.js"
Cohesion: 0.47
Nodes (4): CHRONO, chronoCall(), chronoFmt(), chronoTick()

### Community 74 - "drag.js"
Cohesion: 0.53
Nodes (4): begin(), end(), move(), targets()

### Community 75 - "Nouvelle partie et mulligan"
Cohesion: 0.40
Nodes (6): cardHTML(), draw(), newGame(), newStats(), setGameState(), showMulligan()

### Community 76 - "fixes_ui.js"
Cohesion: 0.60
Nodes (5): buildNames(), linkify(), linkLog(), linkModal(), showTrash()

### Community 77 - "fx_audio.js"
Cohesion: 0.47
Nodes (4): bigNum(), combatShow(), SND, spark()

### Community 79 - "runes.js"
Cohesion: 0.47
Nodes (4): RUNE_SKINS, runeImg(), showSkinPicker(), skinRunes()

### Community 80 - "GameRenderer.js"
Cohesion: 0.53
Nodes (5): create(), bindActions(), render(), renderGameOver(), renderUndo()

### Community 82 - "Légendes et revue de tour"
Cohesion: 0.50
Nodes (5): hasLeg(), legendOf(), playOptionsP(), recordEndTurnP(), reviewHTML()

### Community 83 - "StatusRenderer.js"
Cohesion: 0.60
Nodes (4): create(), html(), render(), text()

### Community 86 - "guide.js"
Cohesion: 0.67
Nodes (3): GUIDE, guideExample(), showGlossary()

### Community 89 - "refonte_board.js"
Cohesion: 0.83
Nodes (3): build(), fmtMeta(), post()

### Community 91 - "ResourceRenderer.js"
Cohesion: 0.67
Nodes (3): create(), render(), renderRunes()

## Knowledge Gaps
- **51 isolated node(s):** `Constants module contract (classic script, window namespace, frozen)`, `Per-layer constants modules (core, ai, engine, ui, managers)`, `Cross-cutting globals (G, S, C, BFS, DECKS, XH, XH.gank)`, `Néant dark theme CSS variables and refonte 2026 styles`, `Game board layout (opponent zone, battlefields, own zone, hand, aside panels)` (+46 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 653 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `nm()` connect `Unités, déplacements, légendes` to `Spiritforged et équipements`, `Extension Unleashed`, `Réseau en ligne (net.js)`, `Extension Vendetta`, `Cœur moteur engine2`, `Nouvelle partie et mulligan`, `Bot : actions et paiement`, `Choix, contre et résolution`, `review.js`, `Éditeur de decks`, `Légendes et revue de tour`, `Lecteur de rejeu`, `Coûts et ciblage`, `Combat et choix d'unité`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 13 inferred relationships involving `nm()` (e.g. with `decks.js` and `engine2.js`) actually correct?**
  _`nm()` has 13 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Constants module contract (classic script, window namespace, frozen)`, `Per-layer constants modules (core, ai, engine, ui, managers)`, `Cross-cutting globals (G, S, C, BFS, DECKS, XH, XH.gank)` to the rest of the system?**
  _51 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Tutoriel et glossaire` be split into smaller, more focused modules?**
  _Cohesion score 0.05427905427905428 - nodes in this community are weakly interconnected._
- **Why does `atBF()` connect `Bot : actions et paiement` to `Extension Radiance`, `Extension Unleashed`, `Extension Origins`, `Extension Vendetta`, `Cœur moteur engine2`, `Unités, déplacements, légendes`, `Coûts et ciblage`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Docs migration et reprise` be split into smaller, more focused modules?**
  _Cohesion score 0.054563492063492064 - nodes in this community are weakly interconnected._
- **Why does `enemyAtBF()` connect `Extension Origins` to `Bot : actions et paiement`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._