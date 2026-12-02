# GameRenderer

`GameRenderer` termine l'extraction de la fonction `render()` de la page. Il
orchestre les vues UI dédiées, actualise les commandes, relie les interactions
des éléments rendus et gère l'écran de fin.

## Ordre des responsabilités

1. Normaliser le contrôle des champs.
2. Rendre le bandeau, les zones du joueur adverse et du joueur, les bases, les
   ressources, les champs, la consigne et le panneau de combat.
3. Mettre à jour les boutons de fin de tour et d'annulation.
4. Afficher les conseils et le journal.
5. Rebrancher les gestionnaires sur les éléments recréés.
6. Déclencher la fin de partie seulement lorsque la modale n'est pas déjà
   ouverte et que cette fin n'a pas été montrée.

La fonction publique `render()` reste une façade sans changement pour les
nombreux appels historiques de l'application.

## Dépendances

Le coordinateur reçoit les vues spécialisées et les actions de jeu par
dépendances. Les actions sont enveloppées par la page pour suivre les
remplacements dynamiques utilisés par le réseau et les modes spéciaux. Les
moteurs de règles ne sont ni copiés ni déplacés dans la couche UI.

Le choix d'un champ conserve son callback de résolution et déclenche un
nouveau rendu. La sélection d'une carte cachée, l'équipement, Empower, les
cartes de la main et les déplacements continuent d'appeler leurs gestionnaires
existants.

## Tests

`GameRenderer.test.js` protège l'ordre des vues, l'état des commandes, le
branchement des interactions ainsi que les modales de fin hors ligne et en
ligne. Les tests de chaque renderer couvrent séparément leurs contenus DOM.
