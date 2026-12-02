# État de partie

Ce dossier définit la forme de l'état du jeu et les opérations contrôlées qui le
font évoluer. Le premier module `GameState.js` vérifie les invariants de base et
retourne l'objet reçu sans copie afin de préserver la compatibilité avec le
moteur historique.

L'état doit rendre visibles les zones, les joueurs, le tour, les ressources, la
main, les piles et les informations de combat. Les informations cachées doivent
rester protégées lors de la sérialisation d'une partie en ligne.

Les règles ne doivent pas créer des copies divergentes de l'état. Une transition
doit avoir un propriétaire identifié et préserver l'annulation et le rejeu.

## Étape actuelle

`window.GameState.create(state)` valide les deux camps, les zones principales,
les champs de bataille, le journal, la sélection et les propriétés de cycle de
vie. Il ne fige ni ne transforme l'état : les mutations existantes restent
possibles et les objets référencés conservent leur identité.

`assert` fournit un diagnostic bloquant pour les nouveaux points d'entrée ;
`isValid` permet un contrôle sans exception aux frontières de migration. Aucun
appelant historique n'est redirigé implicitement vers une copie ou un proxy.

## Limites volontaires

- Les règles détaillées des tours ne sont pas encore contrôlées.
- Les tableaux internes ne sont pas copiés ni rendus immuables.
- La sérialisation réseau et les données cachées restent inchangées.
- Les instantanés d'annulation gardent leur format actuel.

La prochaine migration d'état pourra déplacer la création initiale vers un
constructeur dédié après avoir recensé les autres affectations de `G` et les
restaurations réseau. Le point d'intégration présent ne change pas ces chemins.

`IdSequence.js` centralise désormais les identifiants partagés par les unités
et équipements. Le compteur est conservé dans `APP_RUNTIME.state.ids`, tandis
que les sauvegardes gardent leur propriété `uidc` pour rester lisibles par le
chemin de reprise existant.

`GameSession.js` possède la référence de la partie active dans
`APP_RUNTIME.state.game`. Les moteurs lisent maintenant cette référence et les
remplacements passent par un synchroniseur temporaire pour les appelants
historiques.
