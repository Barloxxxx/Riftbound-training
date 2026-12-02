# Architecture source

Ce dossier accueille la migration progressive de l'application Riftbound vers des
modules dédiés. La version actuellement publiée reste `index.html` : son script
embarqué contient le moteur, l'interface, les données et les fonctions réseau.
Les pages `index.html` et `riftbound-entrainement.html` sont identiques. Tant
qu'une extraction n'est pas complète et vérifiée, elles continuent à fonctionner
comme aujourd'hui.

## Arborescence cible

```text
src/
  app/       démarrage, composition et compatibilité avec la page existante
  core/      constantes, événements et contrats communs
  engine/    règles pures et orchestration des actions du jeu
  state/     état de partie et opérations de transition
  ui/        rendu DOM, interactions et composants de l'interface
  managers/  persistance, historique, decks et services d'application
  ai/        décisions du bot et heuristiques
  data/      cartes, decks, champs de bataille et catalogues statiques
  utils/     fonctions génériques sans dépendance au jeu
  tests/     vérifications ciblées des modules extraits
```

Chaque sous-dossier a son propre `README.md`. Ces fichiers définissent son
périmètre avant l'arrivée de code ; ils ne sont pas chargés par le navigateur.
Le déploiement statique actuel ne nécessite donc ni outil de compilation ni
changement de chemin d'accès.

Les premiers modules exécutables sont les constantes de chaque couche, suivies
de `core/EventBus.js` et `state/GameState.js`. Ils sont chargés comme scripts
classiques avant le moteur embarqué. L'objet de jeu reste identique et mutable ;
ces points d'entrée permettent de migrer ses producteurs par étapes.

`engine/PaymentEngine.js` reçoit l'état, les cartes, les hooks et les callbacks
comme dépendances. La page délègue au moteur via des alias locaux pendant la
migration de ses appelants.

`managers/DeckManager.js` reprend la logique des decks personnalisés et de leurs
formats, tandis que les fenêtres et interactions restent dans la page.

`managers/StorageManager.js` centralise la lecture et l'écriture locales sans
changer les clés ou le format des préférences et sauvegardes existantes.

Le bus publie les entrées du journal après leur ajout à l'état. Ses abonnés
reçoivent un instantané gelé et ne peuvent pas modifier le journal historique.

## Règles de migration

1. Une extraction porte sur un seul domaine fonctionnel à la fois.
2. Les signatures des fonctions historiques restent disponibles pendant la
   migration, sauf si tous leurs appels sont mis à jour dans le même changement.
3. Le comportement existant est la référence ; toute différence doit être
   intentionnelle et décrite avec son effet sur les règles.
4. Les modules de `engine/` ne manipulent pas le DOM, le stockage du navigateur,
   les sockets ou les timers.
5. Les modules de `ui/` demandent des actions au moteur et affichent son état ;
   ils ne réimplémentent pas les règles de paiement, de pioche ou de combat.
6. Les mutations d'état doivent rester visibles et ordonnées. Pas de copie
   implicite de l'état global au milieu d'une action.
7. Les données statiques ne doivent pas importer le moteur ou l'interface.
8. Les dépendances entre modules restent orientées vers les couches communes,
   jamais depuis `core/` vers une fonctionnalité métier.
9. Le code extrait doit rester utilisable par les deux pages publiées.
10. Une étape terminée inclut la vérification des références et des chemins de
    déploiement, même lorsqu'elle ne change pas le comportement à l'écran.
11. Une validation d'état ne doit ni normaliser ni copier implicitement les
    objets tant que l'annulation, le rejeu ou le réseau reposent sur leur identité.
12. Les nouveaux scripts doivent être ajoutés au cache initial du service
    worker pour préserver le lancement hors ligne après une installation neuve.

## Compatibilité avec la page statique

Le projet n'a actuellement ni `package.json`, ni bundler, ni pipeline de build.
Les scripts présents dans `index.html` sont exécutés dans l'ordre du document et
partagent leurs déclarations lexicales. Introduire un module ES isolé changerait
la portée des noms et le moment d'exécution. Chaque extraction devra donc choisir
explicitement un point d'intégration compatible : chargement classique, export
vers une façade contrôlée ou passage progressif à des scripts modules.

La page d'entraînement conserve le même contenu que la page d'accueil. Lorsqu'un
script externe sera introduit, les deux pages devront être mises à jour ensemble
ou partager une page canonique sans changer les URL publiques. Les ressources
installables (`manifest.webmanifest`, `sw.js` et `icons/`) font partie du contrat
de publication et doivent rester accessibles à leurs chemins relatifs actuels.

## Découpage observé dans le script historique

Les premiers blocs du script portent les domaines et définitions de cartes,
les champs de bataille, les decks, les utilitaires, la mise en place, les unités
et le paiement. Viennent ensuite les choix du joueur et du bot, les effets,
le ciblage, le jeu de cartes, le contrôle des sites, le combat, les tours,
l'annulation, les conseils et le rendu. Le mode en ligne et les données visuelles
suivent ces blocs ; les extensions ajoutent des cartes et des hooks au moteur.

Cette organisation fournit des frontières de migration, pas une obligation de
copier les sections à l'identique. Les fonctions doivent être regroupées par
responsabilité et leurs dépendances documentées avant extraction. Les extensions
ont besoin d'un point d'extension explicite pour ne pas dépendre de l'ordre
accidentel des déclarations globales.

## Contrat de livraison

Une extraction doit indiquer les fichiers touchés, les fonctions déplacées, les
appels conservés et les vérifications effectuées. Les alias transitoires ne sont
retirés qu'après inventaire des usages. La duplication actuelle des pages HTML
est suivie comme une contrainte de publication et non corrigée implicitement par
une migration moteur.

Les vérifications adaptées à une étape peuvent inclure une comparaison des
fonctions exportées, une vérification de syntaxe, le chargement des deux pages,
ou un parcours manuel des actions concernées. Le résultat doit distinguer une
validation statique d'une vérification réelle dans le navigateur.


`engine/DrawEngine.js` gère la pioche et le retrait d'une carte. La page conserve
les fonctions historiques comme alias afin de préserver les appels du jeu.


`managers/HistoryManager.js` gère la pile d'annulation, le snapshot de début
de tour et sa restauration ; les appels de la page restent raccordés par des
façades historiques.


`engine/CombatEngine.js` prend en charge les règles et la résolution des combats ;
les façades restent réassignables pour les extensions du jeu.


`engine/CardEngine.js` orchestre les actions de carte par dépendances injectées ;
la façade `playCard` reste réassignable pour les extensions.
