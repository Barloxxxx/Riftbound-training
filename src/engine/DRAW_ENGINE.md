# Contrat de DrawEngine

`DrawEngine` prend en charge la pioche d'un camp et le retrait d'une carte depuis
les zones consommées par `playCard`. Il maintient les règles de fatigue au même
endroit que la reconstruction du deck.

## Initialisation

La page crée une instance avec `RiftboundDrawEngine.create(deps)`. Le module
valide la présence de toutes les dépendances dès sa création :

- `getState()` retourne l'objet de partie courant, qui reste mutable ;
- `cards` fournit les définitions, notamment le marqueur `token` ;
- `shuffle(cards)` mélange la défausse devenue deck ;
- `enemy(side)` retourne le camp opposé ;
- `stats()` indique si les statistiques sont actives ;
- `checkWin()`, `log(...)`, `cardName(key)` et `undoClear(reason)` délèguent aux
  fonctions historiques de la page.

Les fonctions sont injectées pour maintenir le moteur indépendant du DOM, du
stockage et des déclarations lexicales de l'ancien script. Les callbacks sont
évalués à l'action, pas pendant le chargement du module.

## Règles conservées

`draw(side, silent)` invalide le rejeu lors d'une pioche du joueur en phase
d'action, même si les piles sont vides. Quand le deck est vide, la défausse est
filtrée pour exclure les jetons puis mélangée. Si la partie est déjà terminée,
la fonction s'arrête après cette reconstruction. Sinon, elle ajoute un point au
camp adverse, met à jour la statistique de fatigue si elle est activée, vérifie
la victoire, journalise l'événement puis revérifie la victoire avant la pioche.

La carte piochée rejoint la main. En mode silencieux, aucun journal de pioche
n'est ajouté. Les messages non silencieux gardent le nom de la carte visible au
joueur et la carte cachée pour son adversaire.

`takeCard(side, key, options)` conserve les trois origines historiques :
`hidden` vide la carte cachée du champ concerné, `champ` vide le champion du
camp, et la main retire l'index fourni lorsqu'il désigne bien la carte ou, à
défaut, la première occurrence de cette clé.

## Compatibilité et vérification

Les fonctions globales locales `draw` et `takeCard` restent des façades aux mêmes
signatures. Cela évite de réécrire les appels existants dispersés dans le jeu.
Le script est chargé dans les deux pages et préchargé par le service worker pour
les installations hors ligne.

`src/tests/DrawEngine.test.js` vérifie les transitions, la fatigue, les journaux,
les cas de fin de partie et les façades de compatibilité. Une validation statique
des deux pages complète ces tests ; elle ne remplace pas un parcours du jeu dans
un navigateur.
