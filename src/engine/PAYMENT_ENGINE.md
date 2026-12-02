# Contrat de PaymentEngine

## Périmètre extrait

`PaymentEngine.js` possède les opérations qui calculent et appliquent un coût :
`costOf`, `planPay`, `canPay`, `isFree`, `applyPayment`, `aiPay` et `pay`.
`tally()` et `renderPay()` restent dans le script historique, car ils calculent
la présentation interactive de la fenêtre de paiement.

## Dépendances injectées

La factory reçoit l'état courant, les définitions de cartes, les domaines, les
libellés, les hooks de coût, la vérification de légende, les statistiques, le
journal et les callbacks de paiement distant et de rendu. Les callbacks qui
dépendent de modules initialisés plus tard sont différés, afin que le moteur
puisse être construit avant le démarrage de ces services.

Le module ne lit pas de variable globale, ne touche pas au DOM et ne dépend pas
du transport. Ses alias historiques sont regroupés lors de l'initialisation de
l'application et gardent les signatures utilisées par les cartes, le bot et
l'interface.

## Ordre et invariants

1. Copier le coût imprimé de la carte.
2. Appliquer les réductions Legion et Heron.
3. Appliquer le hook d'extension, puis Accelerate et les coûts additionnels.
4. Appliquer les coûts alternatifs et la Furie supplémentaire.
5. Planifier les runes à épuiser ou recycler sans modifier l'état.
6. Appliquer les ressources, la Légende et le journal dans l'ordre historique.

Une impossibilité de payer retourne `null` ou `false` avant toute mutation. Le
paiement du joueur reste une fenêtre différée, celui du bot est appliqué
directement, et le joueur distant continue d'utiliser le callback réseau.

Les événements de journal restent transmis par `log()`. Le moteur ne crée pas
de seconde entrée et ne reformate pas les notifications de paiement.

## Ce qui reste dans l'interface

Le calcul `tally`, la fenêtre de paiement, les boutons de validation et leurs
callbacks restent dans l'interface. `G` reste mutable et est fourni via un
callback afin que la factory ne capture pas un ancien état de partie.

## Vérification

`src/tests/PaymentEngine.test.js` couvre les réductions, les coûts additionnels,
les plans valides et impossibles, la Légende, les mutations, le bot, le joueur
et le paiement distant. Les tests statiques vérifient aussi que les deux pages
chargent le module et que le service worker le précharge.
