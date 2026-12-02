# ActivityFeedRenderer

`ActivityFeedRenderer` extrait deux zones liées au suivi de la partie : les
conseils contextuels et le journal des actions.

## Entrées

- `hints` fournit la liste de conseils calculée par l'application.
- `game.log` fournit les messages avec leur auteur et leur contenu HTML.
- `getElement` donne accès aux conteneurs DOM historiques.

La page crée cette vue une fois dans son registre UI et la rappelle depuis
`render()`. La fonction `hints` reste une dépendance injectée pour garder les
règles de conseil dans leur module d'origine.

## Format conservé

Chaque conseil reste enveloppé dans un paragraphe. Son balisage conserve la
présentation enrichie déjà fournie par `hints()`.

Chaque entrée du journal reste rendue comme un `div` dont la classe correspond
à `who` et dont le contenu est `t`. L'ordre source est inchangé et les 160
premières entrées sont affichées, selon la limite déjà utilisée par la page.
Une liste vide remplace le contenu par une chaîne vide.

Ce composant ne reformule pas les messages, ne trie pas le journal et ne
modifie pas l'état de partie. Les nouveaux messages continuent d'être ajoutés
par la logique de jeu ; le prochain appel à `render` rafraîchit la vue.

## Vérifications

`ActivityFeedRenderer.test.js` vérifie les paragraphes, les classes de joueurs,
l'ordre du journal, la limite à 160 lignes et l'absence de mutation de l'état.
Il contrôle également le chargement du module par les deux pages et le cache
offline.

Chaque zone est recalculée indépendamment. Un journal vide ne supprime pas les
conseils et une liste de conseils vide ne masque pas les dernières actions.
Les fonctions d'aide restent dynamiques : leur résultat est relu à chaque
rendu plutôt que mémorisé lors de l'installation du module.
La page n'a donc pas besoin de pousser manuellement les changements de conseil
dans cette vue depuis chaque règle ou effet.

Les conteneurs DOM restent dédiés à leur contenu. Le renderer ne remplace pas
les panneaux parent, les titres, les commandes de journal ni les contrôles de
défilement. Les styles et la navigation existants gardent ainsi leurs points
d'ancrage.

Un éventuel changement vers un journal paginé devra être traité séparément,
avec une décision explicite sur l'ordre et le nombre de messages visibles.
Cette extraction conserve volontairement le rendu intégral des 160 entrées
actuelles pour ne pas modifier le défilement ou la lecture des parties.
Les trois livrables précédents gardent également leurs extractions et tests
distincts, afin que le rendu UI reste composé de zones vérifiables.
