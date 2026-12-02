# PlayerZoneRenderer

`PlayerZoneRenderer` extrait trois zones de `render()` : la légende et le
champion adverses, la légende et le champion du joueur, puis sa main.

## Dépendances

La page lui transmet les decks et cartes, les fonctions actuelles pour produire
les cartes et la légende, les options de jeu de carte, et un accès aux éléments
DOM. Les fonctions sont appelées au rendu afin de conserver les extensions qui
modifient les contenus ou les options jouables.

## Compatibilité

- Les zones adverses et joueur gardent leurs balises et classes historiques.
- Le champion et la légende affichent les mêmes valeurs et textes.
- La main conserve l'ordre, `data-h` et l'état jouable `ok`/`no`.
- Le champion conserve `data-champ` et son état jouable.
- Le gestionnaire de clic historique continue de traiter ces attributs.

`PlayerZoneRenderer.test.js` couvre les zones avec ou sans champion, les cartes
jouables et la délégation depuis les deux pages.
