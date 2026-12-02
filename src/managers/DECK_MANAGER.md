# Contrat de DeckManager

## Responsabilités extraites

`DeckManager.js` possède le chargement et la sauvegarde des decks personnels,
leur conversion vers le catalogue `DECKS`, l'enregistrement des clés `u_*`, la
validation des règles de construction, et les formats texte d'import/export.

La factory reçoit les cartes, les légendes, les champs de bataille, les noms de
cartes, les champions autorisés et le service de stockage. Les données de jeu
restent la source de vérité ; le gestionnaire ne duplique pas le catalogue.

## Contrat de stockage

Les decks gardent la clé `rb_decks` et le même JSON. `load()` retourne la liste
vide quand la donnée manque ou ne peut pas être lue. `save()` indique si l'écriture
a réussi ; la façade historique affiche le message d'erreur existant lorsqu'elle
échoue.

Les identifiants, la forme des champs et les clés de cartes sauvegardées ne
changent pas. `register()` remplace les entrées `u_*` du catalogue par les decks
encore compatibles avec les légendes et champions présents.

## Validation

Le contrôle vérifie la légende, le champion, les 40 cartes principales avec le
champion, les limites d'exemplaires, les cartes Signature, les 12 runes, trois
champs distincts, les cartes uniques et les choix de légendes Neeko.

Les listes importées peuvent contenir des cartes ou des champs inconnus. Ils
sont signalés dans `unknown` sans être ajoutés au deck. Le sideboard reste à part
et n'est pas joué par le simulateur.

## Limites de cette extraction

Les interfaces `showDeckManager()` et `editDeck()` restent dans `index.html`.
Elles consomment des fonctions alias qui délèguent à `DeckManager`; leur DOM,
leurs filtres et leurs interactions ne sont pas transférés au gestionnaire.

La validation du deck reste un appel séparé au moment de l'enregistrement ;
elle n'est pas imposée lors de l'import pour préserver le parcours où
l'utilisateur importe puis corrige son deck.

## Vérification

`src/tests/DeckManager.test.js` couvre les données sauvegardées et corrompues,
la validation, les règles spéciales Neeko et Signature, les listes inconnues,
le sideboard, l'import/export et l'enregistrement dans `DECKS`.
