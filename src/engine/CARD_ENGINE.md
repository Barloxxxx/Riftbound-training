# Contrat de CardEngine

`CardEngine` orchestre le jeu d’une carte depuis la main, le champion ou un
emplacement caché. Il gère les trois branches de règles — sort, équipement et
unité — et conserve leur ordre de paiement, mutation, effets et rendu.

## Dépendances injectées

Le module reçoit l’état mutable courant, les données de cartes, les effets, le
paiement, les sélections, les hooks, le journal, les zones de jeu et le rendu.
Les appels sont des façades dynamiques vers les fonctions historiques : les
extensions qui remplacent ces fonctions continuent donc d’intercepter les
actions dans le même ordre. Le module n’accède pas directement au DOM.

## Règles conservées

Pour un sort, les cibles sont choisies avant le coût, les coûts additionnels
sont vérifiés avant paiement, puis la fenêtre de contre précède les effets. Un
sort contré est défaussé sans déclencher les effets « après avoir joué ». Les
cibles devenues invalides sont signalées sans lancer l’effet.

Un équipement posé rejoint la zone de matériel de son propriétaire. Les
équipements attachables restent dans la réserve tant qu’ils ne sont pas équipés ;
Edge of Night révélée peut s’attacher gratuitement sur le champ. Les unités
conservent les options Accelerate, Ambush, emplacement forcé et coût alternatif.
Après leur arrivée, les morts et combats en attente sont traités comme avant.

## Frontière d’intégration

La façade globale `playCard(s, k, options)` reste une déclaration réassignable.
Les nombreuses extensions de cartes peuvent continuer à l’envelopper sans
changer leur ordre ni leurs appels. Les fonctions d’interface et le choix du
bot restent dans la page.

`src/tests/CardEngine.test.js` couvre les séquences sort/contre, les coûts,
l’équipement et la pose d’unité, ainsi que l’intégration sur les deux pages.

## Décomposition interne

Le point d’entrée `playCard` conserve la préparation commune (révélation,
statistiques et contexte), puis délègue à quatre parcours privés : `playSpell`,
`playPlacedGear`, `playAttachableGear` et `playUnit`. Cette séparation conserve
les dépendances injectées et les noms historiques, tout en rendant les branches
de règles vérifiables indépendamment.
