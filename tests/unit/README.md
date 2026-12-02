# Vérifications des modules

Ce dossier accueille des vérifications ciblées pour les modules extraits.
Les premières vérifications doivent couvrir les règles à fort impact et les
cas limites historiques avant que leurs anciennes fonctions soient supprimées.

Les tests peuvent être exécutés sans navigateur lorsqu'un moteur pur le permet.
Les comportements liés au DOM, au service worker ou au réseau demandent une
validation adaptée et ne doivent pas être déclarés couverts par une simple
vérification de syntaxe.

Le projet n'a pas encore de gestionnaire de paquets. Aucun outil de test ni
dépendance d'exécution n'est introduit par cette arborescence initiale. Avec
Node.js disponible, les contrats peuvent être lancés avec
`node --test src/tests/*.test.js`.

Les suites couvrent les constantes, la forme de `GameState`, les contrats de
`EventBus` et les accès résilients de `StorageManager`.

`PaymentEngine.test.js` couvre les coûts, les plans valides et impossibles,
l'application des ressources et les parcours joueur, bot et réseau.

`DeckManager.test.js` vérifie la persistance, la validation, l'import et l'export
des listes de decks ainsi que leur conversion en decks de partie.


`DrawEngine.test.js` vérifie la pioche, le remélange de la défausse, la fatigue,
les journaux et les trois sources de retrait de carte.


`HistoryManager.test.js` vérifie les instantanés, la pile, l'annulation,
l'invalidation des actions asynchrones, les modes restreints et la restauration
du tour après une défaite.


`CombatEngine.test.js` vérifie les capacités d’attaque, l’assignation, la
simulation des survivants et les sorties de combat.


`CardEngine.test.js` vérifie l’ordre des coûts et effets pour les sorts, les
équipements et les unités.

`EffectEngine.test.js` vérifie le ciblage, les hooks, les actions imbriquées et la
délégation des pages au registre partagé.

`AppRuntime.test.js` vérifie que les services transversaux utilisent le registre
de composition des pages et que les anciennes liaisons ne sont plus déclarées.

`StatusRenderer.test.js` vérifie le bandeau de partie, ses états de combat et la
délégation du rendu depuis les deux pages.

`BattlefieldRenderer.test.js` couvre le HTML des champs, les unités, les cartes
cachées et les commandes de sélection et de déplacement.

`PlayerZoneRenderer.test.js` vérifie les légendes, les champions et l'état jouable
des cartes de la main dans les deux zones de joueurs.

`ResourceRenderer.test.js` couvre les runes, la réserve de ressources et les
équipements libres avec et sans action d'équipement disponible.

`CombatPanelRenderer.test.js` couvre le panneau de combat et de showdown,
les valeurs de Might, l'état désactivé de la résolution et son branchement.

`BaseZoneRenderer.test.js` vérifie les unités des deux bases, leur ordre,
les bases vides et la synchronisation avec le worker hors ligne.

`TargetPromptRenderer.test.js` vérifie l'affichage des choix obligatoires ou
facultatifs, la mise à jour des consignes et la disparition de la barre.

`ActivityFeedRenderer.test.js` vérifie les conseils, les auteurs du journal,
son ordre d'affichage et sa limite de 160 entrées.

`GameRenderer.test.js` vérifie l'ordre des vues, les contrôles, les clics du
plateau et les flux de fin de partie, locaux ou en ligne.

`IdSequence.test.js` vérifie le compteur commun d'identifiants, sa restauration
depuis une sauvegarde et son absence de variable globale mutable.

`RuntimePreferences.test.js` couvre la vitesse du bot, les decks mémorisés,
leur reprise depuis les instantanés de simulation et le stockage existant.

`GameSession.test.js` protège le cycle de vie de l'état partagé et le relais
entre le runtime et les appels historiques.
