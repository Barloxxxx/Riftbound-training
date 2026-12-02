# BaseZoneRenderer

`BaseZoneRenderer` prend en charge les unités dans les bases adverses et
joueur. Il reçoit l'état de partie ainsi que la fonction historique de rendu
des unités.

## Contrat d'affichage

- La base adverse précède la base du joueur dans chaque rendu.
- Les unités conservent l'ordre fourni par leur tableau dans l'état.
- Chaque carte passe à `unitHTML` avec son index d'origine dans sa base.
- Une base vide conserve le libellé « Vide » et sa classe de présentation.
- Le rendu remplace le contenu précédent après un changement d'état.

Le composant ne déplace pas d'unités et ne change pas l'état. Les commandes de
sélection restent reliées aux attributs DOM et aux gestionnaires historiques
installés dans `render()`.

## Vérifications

`BaseZoneRenderer.test.js` couvre les deux camps, les bases vides, la mise à
jour d'un rendu précédent et l'absence de mutation des données de partie.

## Composition de la page

Le composant est construit une seule fois après le chargement des scripts UI :

```js
APP_RUNTIME.ui.baseZones = window.RiftboundBaseZoneRenderer.create({
  getElement: $,
  unitHTML: (...args) => unitHTML(...args)
});
```

La fonction injectée conserve les règles de présentation propres à une unité :
son propriétaire, son état, ses effets actifs et ses commandes. Le renderer de
base ne duplique aucun de ces détails. Il assemble le HTML de chaque côté, puis
remplace les deux contenus DOM dans un ordre stable.

La vue ne capture aucune donnée de partie au moment de sa création. À chaque
appel à `render`, elle lit les deux listes de l'état reçu. Une mise à jour de
l'état est donc visible au rendu suivant sans recréer le composant.

## Compatibilité

Les identifiants `obase` et `pbase` sont utilisés par les sélecteurs historiques
et restent inchangés. Les attributs `data-u` créés par `unitHTML` demeurent la
base de la liaison de clic installée après le rendu par la page. Cette migration
ne modifie ni le déplacement vers un champ, ni la sélection d'unités, ni la
gestion des unités adverses.

## Évolution indépendante

Les améliorations visuelles des unités dans la base pourront être apportées à
`unitHTML` sans changer l'assemblage des deux listes. Les changements de
structure de la base pourront, à l'inverse, rester localisés ici tant qu'ils
conservent les sélecteurs existants. Cette séparation aide à distinguer une
modification d'affichage d'une modification des règles.

Tout changement des identifiants DOM ou du libellé de base vide devra mettre à
jour ensemble cette vue, les gestionnaires d'interaction et les tests de
compatibilité. Les tests gardent une couverture distincte pour les deux camps
afin de détecter une inversion entre la base adverse et la base du joueur.
Le rendu garde les messages vides propres à la zone et ne simule jamais une
unité temporaire pour contourner le formatage partagé.
