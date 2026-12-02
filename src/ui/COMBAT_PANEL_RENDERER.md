# CombatPanelRenderer

`CombatPanelRenderer` extrait du rendu central le panneau de combat et de
Showdown. La page lui fournit l'état courant, les unités de chaque camp, la
fonction Might et le gestionnaire de résolution.

## Contrat conservé

- Le panneau est masqué lorsque la partie n'est pas en combat.
- Le combat affiche les forces calculées et ignore les unités étourdies.
- Le Showdown conserve son texte dédié et ses conditions d'action.
- Le bouton de résolution reste désactivé pendant une attente, une sélection
  ou un paiement.
- Le clic est relié au gestionnaire historique de résolution.

Le module ne modifie pas l'état de la partie. Les règles de combat restent
dans `CombatEngine` et le calcul des camps reste fourni par la page.

## Composition

La page installe le composant une fois, après le chargement du script :

```js
APP_RUNTIME.ui.combatPanel = window.RiftboundCombatPanelRenderer.create({
  getElement: $,
  combatSides: (...args) => combatSides(...args),
  might: (...args) => might(...args),
  onResolveClick: (...args) => onResolveClick(...args)
});
```

Le wrapper de résolution consulte la fonction courante au moment du clic. Cela
préserve les décorateurs installés plus tard par les fonctions de partie en
ligne. À chaque rendu, le composant met à jour le HTML avant de relier le bouton
`resolve`, comme le faisait la vue historique.

## Limites

Le texte reste localisé dans le composant UI. Les valeurs de Might sont
calculées par la logique existante de la page et le module ne sait pas décider
qui gagne le combat. La résolution effective, les événements et les effets
restent la responsabilité du moteur de combat et du gestionnaire de clic.
