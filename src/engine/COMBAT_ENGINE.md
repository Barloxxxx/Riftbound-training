# Contrat de CombatEngine

`CombatEngine` possède le calcul et la résolution du combat : séparation des
attaquants et défenseurs, capacités de début de combat, assignation des dégâts,
simulation des survivants et mise à jour après le combat.

## Dépendances injectées

Le moteur reçoit l’état courant, les cartes, les fonctions de Might et de Tank,
les hooks d’attaque, les choix du joueur ou du bot, les éliminations, la mise à
jour du contrôle, les statistiques, la pioche, le journal et le rendu. Il
n’importe ni la page ni le catalogue. Les callbacks restent dynamiques afin que
les extensions de cartes puissent continuer à envelopper les règles historiques.

## Règles conservées

Les capacités de Vi, Kennen et Azir se résolvent au début de l’attaque, avant les
hooks et le bonus de Fortified Position. L’assignation privilégie les tanks,
puis les unités de première ligne et celles proches d’être éliminées. Elle
conserve les règles de dégâts doublés et d’Elder Dragon.

La simulation applique les modifications hypothétiques, puis calcule les
survivants en tenant compte du stun, du tank et des dégâts existants. La
résolution conserve l’ordre des dégâts, des éliminations, des statistiques, du
retour des attaquants, de la conquête, des effets de Nidalee et du flush différé.

## Frontière d’intégration

Les fonctions locales `startCombat`, `resolveCombat`, `assign`, `simulateH` et
`combatSides` délèguent au moteur. Leurs bindings restent réassignables pour
préserver les extensions qui ajoutent des règles ou gèrent le mode simulation.
L’orchestration des réponses du bot, du réseau et de l’interface reste dans la
page : elle est fournie aux fonctions de combat sans déplacer cette logique.

`src/tests/CombatEngine.test.js` couvre l’ordre des déclencheurs, l’assignation,
les survivants, les statistiques, les effets de combat et la préservation des
façades dans les deux pages.
