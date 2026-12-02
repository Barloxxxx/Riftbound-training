# Notes de migration

Ce document complète la carte historique avec les décisions qui doivent rester
visibles pendant les premières extractions. Il ne décrit pas une implémentation
déjà active : le moteur tourne encore depuis le script inclus dans les pages.

## État et identité des objets

Les unités portent un identifiant incrémental et sont référencées depuis une
zone de base ou un champ de bataille. Déplacer une unité ne doit pas produire
une nouvelle identité. Les fonctions de recherche qui retournent l'unité et le
tableau propriétaire doivent continuer à renvoyer la même référence modifiable
tant que l'historique dépend de mutations en place.

Les cartes sont référencées par clé. Les clés de données ne sont pas des noms
affichés et ne doivent pas être traduites ou normalisées sans migration des
decks sauvegardés et des états réseau.

## Ressources et paiement

Le paiement distingue énergie, couleurs, ressources polyvalentes et légende.
La planification sélectionne les runes à épuiser ou recycler avant d'appliquer
le coût. Une extraction doit conserver cette séparation afin qu'un coût
impossible n'épuise aucune ressource.

Les réductions, coûts additionnels et coûts alternatifs modifient des parties
différentes du coût final. Leur ordre est observable dans les choix proposés et
doit être conservé lors du déplacement des fonctions de paiement.

## Pioche et informations privées

Une pioche normale déplace une clé du deck vers la main et peut écrire dans le
journal. En partie en ligne, le joueur distant ne reçoit pas l'identité des
cartes cachées. Une pioche vide suit une règle de fatigue et peut terminer la
partie ; les chemins silencieux utilisés par la mise en place ne doivent pas
déclencher de message visible.

## Erreurs à éviter lors de la séparation

- Importer l'ensemble du script historique depuis un nouveau module.
- Créer un second état partiel qui diverge de `G`.
- Déclencher les effets depuis le Renderer pendant son nouveau découpage.
- Publier un état réseau avant d'avoir retiré les informations privées.
- Modifier les clés de stockage ou le format des decks sans migration.
- Remplacer un ordre stable de priorité par l'ordre implicite d'un objet.
- Considérer une vérification de syntaxe comme une validation des règles.
- Supprimer un alias encore utilisé par une extension ou une action du bot.

## Définition de « terminé »

Un domaine extrait a un propriétaire unique, ses appels utilisent ce propriétaire
et ses dépendances sont explicites. La façade historique peut rester en place
tant qu'elle délègue sans contenir une seconde copie des règles. Les formats
persistés, les parties en ligne et les actions utilisateur restent compatibles.
