# BattlefieldRenderer

`BattlefieldRenderer` extrait la zone des champs de bataille de la fonction
historique `render()`. Il rend les unités, les cartes posées face cachée, la
puissance présente, le contrôle du champ et les boutons de sélection.

## Dépendances injectées

Le module reçoit l'accès DOM et les fonctions de présentation ou de règle dont
la page est encore propriétaire : HTML d'une unité, nom de carte, état de
révélation d'une carte cachée, calcul de Might, attaque, ganking et recherche
d'une unité sélectionnée. Les callbacks restent dynamiques pour prendre en
compte les extensions qui réassignent `unitHTML`.

## Contrat conservé

- Les champs sont rendus dans l'ordre de l'état et les unités gardent l'ordre de
  leurs zones.
- Les unités étourdies ne contribuent pas à la Might du combat de leur champ.
- Les cartes cachées conservent leurs libellés, états de révélation et attributs
  `data-hid`.
- Le déplacement vers un champ est proposé pour une sélection de base ou une
  unité Ganking; le choix d'un champ masque les boutons de déplacement.
- `toBase` s'affiche lorsqu'une unité située sur un champ est sélectionnée.
- Les attributs `data-dest` et `data-pickbf` restent consommés par les
  gestionnaires historiques de la page.

La suite `BattlefieldRenderer.test.js` couvre le rendu et les états de sélection.
Les gestionnaires d'événements restent dans le point d'entrée historique tant
que les autres zones du plateau ne sont pas extraites.
