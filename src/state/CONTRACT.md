# Contrat initial de GameState

## But

La première migration donne un propriétaire au contrôle de forme de l'état sans
changer la façon dont le moteur le lit et le modifie. `G` reste l'objet partagé
historique ; `GameState` devient la frontière de création et de validation.

## Forme vérifiée

L'état racine doit fournir les camps de départ et actif, le numéro de tour, la
phase, l'indicateur de fin, les deux camps, les champs de bataille, le combat,
les fenêtres de choix et de paiement, la sélection, le journal, l'indicateur
d'action occupée et les statistiques.

Chaque camp doit exposer ses tableaux de deck, main, défausse, deck de runes,
runes, unités de base, équipements libres et équipements. Son pool de ressources
est un objet. Le combat et les fenêtres peuvent valoir `null` lorsqu'aucun choix
n'est actif.

La validation vérifie la présence et les types structurels. Elle ne valide pas
la légalité d'une action, la cohérence des règles de combat, le contenu des cartes
ou la complétude d'un historique. Ces validations restent au moteur concerné.

## Identité et mutations

`create` retourne la même référence que celle reçue. Les tableaux et les objets
n'ayant pas été clonés, les références utilisées par le Renderer, les extensions
et les instantanés gardent leur comportement. L'état ne devient pas immuable.

Cette décision est temporaire et explicite. Remplacer l'objet par un proxy, une
classe ou une copie ferait échouer des hypothèses silencieuses sur `G`, les
unités localisées et les sélections. Une telle évolution demande une migration
distincte avec inventaire des lectures et écritures.

## API

- `GameState.create(value)` valide et retourne `value`, ou lève une `TypeError`.
- `GameState.assert(value)` applique le même contrat aux frontières explicites.
- `GameState.isValid(value)` retourne un booléen sans propager l'erreur.

L'API est publiée sous `window.GameState` par un script classique chargé après
`src/core/constants.js` et avant le script historique. Les identifiants de camp
viennent du noyau partagé. L'API est figée pour éviter le remplacement
accidentel du contrat ; elle ne fige pas l'état transmis.

## Compatibilité de lancement

Les pages de production restent statiques et n'ont pas de bundler. Le module est
donc un script classique relatif au répertoire publié. Le service worker l'ajoute
à son pré-cache afin qu'une installation neuve puisse démarrer hors ligne après
avoir installé la nouvelle version du cache.

La version du cache principal est incrémentée à chaque changement de ressource
préchargée. Les anciennes entrées de cache sont supprimées à l'activation comme
avant ; les caches d'images et de polices conservent leurs règles propres.

## Vérification pour cette étape

Les tests ciblent le contrat de validation, les références, les valeurs
optionnelles et le raccordement statique des deux pages. La commande prévue est
`node --test src/tests/GameState.test.js`. Le dépôt ne fournit pas actuellement
Node.js : l'exécution doit être signalée comme indisponible si cet environnement
ne l'a pas installé, sans présenter une vérification statique comme un test.

## Suite prévue

1. Recenser les autres producteurs d'état, notamment restauration et réseau.
2. Ajouter des constructeurs dédiés sans modifier les consommateurs existants.
3. Remplacer progressivement les accès directs aux globals.
4. Envisager des transitions contrôlées après migration de l'historique.
5. N'envisager l'immutabilité qu'après validation du moteur et du Renderer.
