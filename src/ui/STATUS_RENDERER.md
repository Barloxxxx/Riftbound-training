# StatusRenderer

`StatusRenderer` est la première extraction d'une région de la fonction globale
`render()`. Il met à jour les éléments DOM `sP`, `sO`, `pipsP`, `pipsO`,
`phasebar`, `turninfo`, `optitle`, `mytitle`, `opmeta` et `mymeta`.

## Dépendances

La factory reçoit un accès aux éléments DOM, les données de decks et une
fonction de nommage de cartes. Elle ne crée pas d'éléments ni de règles de jeu.
L'instance est conservée dans `APP_RUNTIME.ui.status`.

## Contrat conservé

- Un état absent ne déclenche aucune mise à jour.
- Les indicateurs de score restent optionnels, comme dans l'ancien rendu.
- Les textes de phase distinguent tour, bot, combat, showdown et fin de partie.
- Les titres, compteurs, libellés d'équipement et attributs `title` gardent leur
  format historique.
- La fonction globale `render()` reste disponible et délègue cette zone avant
  de dessiner les autres régions et de relier leurs interactions.

La suite `StatusRenderer.test.js` vérifie le contenu rendu et l'intégration des
deux pages. Les autres parties du plateau seront extraites progressivement en
conservant cette façade pendant la migration.
