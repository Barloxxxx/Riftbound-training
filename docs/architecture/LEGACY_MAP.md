# Carte de la base historique

Cette carte décrit les responsabilités repérées dans le script intégré à
`index.html`. Les numéros sont des repères de lecture ; ils évolueront dès qu'un
bloc sera déplacé. Les deux pages HTML partagent actuellement le même script.

## Ordre des responsabilités dans la page

| Bloc historique | Destination prévue | Détail de la frontière |
| --- | --- | --- |
| Domaines et couleurs | `core/` | Identifiants partagés par cartes, runes et interface. |
| Définitions des cartes | `data/` | Données statiques séparées des résolutions d'effets. |
| Champs et listes de decks | `data/` | Catalogues et composition des parties. |
| Decks personnalisés | `managers/DeckManager` | Stockage, validation, conversion et formats texte. |
| Identifiants des camps | `core/` | Valeurs communes au moteur, au bot et au réseau. |
| Préférences du bot | `ai/` | Vitesse et niveau choisis par l'utilisateur. |
| État de la partie | `state/` | Joueurs, zones, combat, tour et compteurs globaux. |
| Initialisation d'une partie | `app/` | Composition de l'état initial avec les données sélectionnées. |
| Calcul de coût et paiement | `engine/PaymentEngine` | Calcul, planification et application comme une seule opération. |
| Pioche et prise de carte | `engine/DrawEngine` | Deck, main, défausse et règle de deck vide. |
| Création et recherche d'unités | `engine/` | Modèles et accès aux unités avant d'isoler les moteurs suivants. |
| Choix du joueur et du bot | `ui/` et `ai/` | Présentation du choix distincte de la décision automatique. |
| Effets génériques | `engine/EffectEngine` | Résolution de capacités communes aux cartes. |
| Effets individuels | `engine/CardEngine` | Orchestration des comportements propres aux cartes. |
| Ciblage et playCard | `engine/` | Validation puis orchestration des actions de jeu. |
| Contrôle et score | `engine/` | Calcul des sites contrôlés et des conditions de victoire. |
| Déplacement et combat | `engine/CombatEngine` | Choix des attaquants, réactions et résolution des dégâts. |
| Tours et actions bot | `app/` et `ai/` | Cycle de vie d'un tour et intentions du bot. |
| Actions de l'interface | `ui/` | Événements DOM transformés en demandes d'action. |
| Annuler et rejouer | `managers/HistoryManager` | Instantanés, limite d'historique et restauration cohérente. |
| Conseils et rendu | `ui/` | Présentation de l'état et explications contextuelles. |
| Mode en ligne | `managers/` | Transport, sérialisation filtrée et synchronisation des actions. |
| Images et visuels des runes | `data/` et `ui/` | Références statiques séparées de leur affichage. |
| Extensions et hooks | `engine/` et `data/` | Définitions de contenus et points d'extension déclarés. |
| Persistance locale | `managers/StorageManager` | Lecture/écriture résiliente des préférences et sauvegardes. |

## Dépendances transversales à traiter

Les noms `G`, `S`, `C`, `BFS`, `DECKS`, `XH` et `XH.gank` apparaissent comme
des points de liaison entre plusieurs blocs. Ils ne doivent pas être rendus
privés à un module avant d'avoir recensé leurs lecteurs et mutateurs. Un
inventaire de références précède donc toute suppression ou renommage.

Les extensions ajoutent des données et des hooks au moteur après les fonctions
de base. Ce mécanisme dépend actuellement de l'ordre d'exécution du script. Le
futur contrat d'extension devra préciser l'enregistrement d'un hook, son ordre,
ses paramètres, sa valeur de retour et le comportement lorsqu'il échoue.

Le mode en ligne expose un état adapté à l'autre joueur. La sérialisation est
une frontière de sécurité fonctionnelle : une extraction ne doit pas exposer
la pioche, la main cachée ou des informations internes non destinées au pair.
Les transitions réseau doivent également préserver les décisions appliquées
par l'hôte et ne pas appliquer deux fois une action reçue.

L'annulation et le rejeu s'appuient sur des instantanés. Une migration d'état
doit conserver la possibilité de restaurer une partie cohérente, y compris les
compteurs d'identifiants et les fenêtres de choix différées. Un compteur global
non inclus dans l'instantané peut rendre une restauration visuellement valide
mais invalide pour les actions suivantes.

Le Renderer lit de nombreuses règles pour afficher les actions autorisées. Au
moment de son découpage, il faudra distinguer les calculs d'affichage sans effet
de bord des opérations qui modifient réellement l'état. Les clics sur un bouton
ne constituent pas une validation des règles ; le moteur reste responsable de
refuser toute action devenue illégale entre l'affichage et sa résolution.

## Ordre des extractions de code

1. Créer le dossier `src/` et définir les frontières sans changer le démarrage.
2. Introduire `GameState` avec une forme compatible et des accès contrôlés.
3. Sortir les constantes sans convertir les règles qui les utilisent.
4. Ajouter un `EventBus` uniquement pour les notifications entre modules.
5. Extraire le stockage et garder les mêmes clés locales existantes.
6. Déplacer ensemble `costOf`, `planPay`, `applyPayment` et `pay`.
7. Déplacer ensemble `draw` et `takeCard`, sans changer la gestion de fatigue.
8. Isoler la gestion de deck et conserver la séquence de mélange actuelle.
9. Isoler l'historique en conservant annulation, rejeu et fenêtres différées.
10. Extraire le combat en respectant les réactions et priorités actuelles.
11. Regrouper l'orchestration des cartes sans déplacer les données statiques.
12. Isoler les effets partagés et documenter leur ordre d'application.
13. Réduire `playCard()` après extraction de ses dépendances directes.
14. Remplacer les variables globales par des dépendances de manière progressive.
15. Découper le Renderer une fois les frontières de données stabilisées.

Chaque étape doit pouvoir être relue indépendamment. Une extraction n'est
considérée terminée que lorsque les appels historiques pointent vers le nouveau
propriétaire, qu'il n'existe pas de seconde implémentation active et que les
chemins de publication chargent les ressources nécessaires.

## Liste de contrôle lors d'un déplacement

- Rechercher la déclaration, les appels directs et les appels indirects.
- Rechercher les références dynamiques et les chaînes utilisées par le bot.
- Recenser les valeurs globales lues et modifiées par la fonction.
- Conserver l'ordre des effets et des événements observables par l'utilisateur.
- Examiner les interactions avec l'annulation, le rejeu et le réseau.
- Examiner les erreurs de stockage ou de chargement et les retours anticipés.
- Préserver le comportement de la version entraînement et de la version PWA.
- Maintenir les deux fichiers HTML cohérents tant qu'ils sont tous deux publiés.
- Vérifier les chemins relatifs du manifeste, des icônes et du service worker.
- Vérifier le code extrait et relire le diff complet avant la livraison.

## Critères d'acceptation de la structure initiale

- Les dossiers cibles existent et leurs propriétaires sont explicités.
- Le script en ligne n'a pas été édité et les deux pages restent identiques.
- Aucune dépendance ni étape de compilation n'est ajoutée implicitement.
- Le navigateur peut continuer à charger le site depuis son répertoire statique.
- Les étapes suivantes disposent d'une carte des couplages connus.
