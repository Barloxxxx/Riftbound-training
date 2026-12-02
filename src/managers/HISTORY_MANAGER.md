# Contrat de HistoryManager

`HistoryManager` possède la pile des actions annulables, leur limite, leur
invalidation et la restauration d'un état. La page conserve des façades locales
pour que les commandes existantes gardent leurs noms pendant la migration.

## Dépendances injectées

- `getState()` et `setState(state)` lisent et remplacent l'état mutable courant ;
- `isOnline()` et `mainAllowed()` appliquent les restrictions de partie ;
- `clone(value)` copie les instantanés sans partager leurs objets mutables ;
- `createSelection()` crée l'ensemble vide utilisé par l'interface ;
- `render()` et `toast(message)` actualisent le retour visuel après annulation.

Le manager ne lit pas directement les variables de la page et ne manipule pas
le DOM. Les fonctions injectées retardent l'accès aux dépendances initialisées
par l'ancien script.

## Contrat des actions

`run(action, label)` ignore une action si la partie est déjà occupée. Avant
l'action, il conserve un instantané quand la partie est hors ligne, en phase
action, et non terminée. La signature d'état ignore les champs `busy` et `sel`,
et convertit les `Set` en tableaux pour comparer le résultat à l'état initial.

L'action est toujours suivie d'un bloc `finally` : l'état occupé est retiré et
l'interface est rendue, même si l'action échoue. Une action modifiée est ajoutée
à la pile uniquement si son époque n'a pas changé, si la partie continue et si
aucun combat n'a démarré. La pile conserve au plus 30 instantanés.

`clear(reason)` invalide les actions et avance l'époque, ce qui empêche une
action asynchrone en cours de rentrer ensuite dans la pile. La raison est
conservée dans l'état uniquement si une action était annulable. `reset(false)`
vide la pile sans avancer l'époque, pour les restaurations internes au jeu.
`undo()` vérifie les restrictions en ligne et d'interface, restaure un instantané,
puis affiche le message et actualise le rendu.

## Compatibilité et vérification

Le cliché de début de tour, les conditions de rejeu et la restauration après
une défaite sont aussi possédés par ce manager. La confirmation et le message
restent dans la page. Les simulateurs utilisent `snapshotStack()` et
`restoreStack()` pour préserver la pile pendant leurs analyses. L'interface lit
uniquement `count` et `lastLabel`. Les scripts historiques
continuent d'appeler `undoClear`, `canUndo`, `undoP` et `runP`, qui délèguent au
manager.

`src/tests/HistoryManager.test.js` vérifie l'invalidation asynchrone, les états
inchangés, l'annulation, les restrictions, la limite de 30 actions, les copies
de pile et le rejeu après une défaite.
