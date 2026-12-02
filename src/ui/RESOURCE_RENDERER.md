# ResourceRenderer

`ResourceRenderer` extrait le rendu des runes des deux camps, de la réserve du
joueur et de ses équipements libres.

## Dépendances injectées

Le module reçoit les domaines, leurs libellés et couleurs, le deck et les cartes,
la fonction de nommage, ainsi que les conditions courantes d'action principale
et d'unités équipables. Il ne paie ni ne modifie les ressources.

## Contrat conservé

- Les runes prêtes et épuisées gardent leurs classes, titres et ordre.
- Les libellés de réserve conservent l'ordre énergie, domaines puis Légende.
- La légende des domaines reste issue du deck joueur sélectionné.
- Les équipements libres gardent le nom, le bonus et l'index `data-eq`.
- Le bouton d'équipement n'apparaît que pendant une action principale avec une
  unité présente.
- Les gestionnaires DOM restent attachés dans la fonction historique `render()`.

`ResourceRenderer.test.js` vérifie les contenus, les conditions d'action et la
délégation depuis les deux pages.
