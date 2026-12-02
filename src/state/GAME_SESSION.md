# GameSession

`GameSession` possède l'objet de partie courant pendant l'exécution. Le store
vit dans `APP_RUNTIME.state.game` et propose une petite API : lire, remplacer,
effacer et vérifier la présence d'une partie.

## Migration progressive

Les moteurs et l'historique lisent l'état depuis le store. Le code historique
de la page continue de lire `G` pendant cette première étape. Toutes ses
écritures sont redirigées par `setGameState`, qui met à jour le store et le
facade existant en une seule opération.

Cette synchronisation permet de migrer les lecteurs par sous-système sans
introduire deux parties actives divergentes. La référence n'est ni copiée ni
validée par le store ; la création et la validation initiales restent
responsabilités de `GameState`.

## Cycle de vie couvert

- Création d'une partie et remplacement lors d'une restauration.
- État invité reçu du réseau.
- Parties temporaires des simulations et des analyses.
- Suppression lors d'une déconnexion ou d'un abandon.
- Mise à jour de l'état par l'annulation et le rétablissement.

Les instantanés et les objets de partie conservent leurs références. Le store
ne change pas le schéma de sauvegarde, le format réseau ni les règles de tour.

`GameSession.test.js` couvre l'API du store, le synchroniseur d'écritures et
les chemins d'intégration des pages.
