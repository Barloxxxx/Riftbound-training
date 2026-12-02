# Moteurs de règles

Ce dossier héberge les opérations qui appliquent les règles du jeu. Les futurs
modules sont extraits par domaine : paiement, pioche, combat, cartes et effets.

`DrawEngine.js` possède la pioche, le remélange avec fatigue et le retrait de
carte depuis la main, un emplacement caché ou le champion. La page lui fournit
l'état et les hooks nécessaires ; le moteur n'accède pas au DOM.

`EffectEngine.js` centralise le registre dynamique des effets, le filtrage des cibles,
la vérification de leur disponibilité et l’appel des effets, hooks et actions. Les
définitions restent dans la page pour préserver les extensions existantes ; le
moteur reçoit le même registre mutable par dépendance.

`CardEngine.js` orchestre les parcours de sort, d’équipement et d’unité :
paiement, sélection, effet, déplacements de zone et déclenchement du combat.
Les interfaces et effets spécialisés sont injectés pour garder leurs extensions.

`CombatEngine.js` possède les calculs de combat, la distribution des dégâts,
les déclencheurs d’attaque et la résolution. Les choix du bot et la fenêtre de
réaction restent dans leurs couches actuelles et sont fournis au moteur par
callbacks.

`PaymentEngine.js` possède les calculs de coût, la planification et l'application
du paiement. L'interface du joueur et le transport distant lui sont fournis
comme dépendances, sans importer le DOM ni le réseau.

`constants.js` porte la liste ordonnée des cartes de réaction. Modifier cette
priorité change le comportement et doit être revu comme une règle.

Un moteur reçoit l'état et les paramètres utiles, vérifie les conditions
pertinentes, puis retourne ou applique une transition clairement définie. Les
interactions DOM et les textes de présentation appartiennent à `ui/`. Les
décisions de l'adversaire appartiennent à `ai/`.

Durant la migration, les anciennes fonctions peuvent déléguer au moteur extrait.
Leurs noms et signatures restent stables tant que la page ou une extension les
appelle encore.
