# Interface

Ce dossier regroupe le rendu HTML, les interactions et les composants visuels.
Les vues de partie sont maintenant extraites en composants spécialisés et
composées par `GameRenderer`.

`constants.js` possède les valeurs de présentation utilisées par les vues. Les
valeurs d'affichage ne sont pas mélangées aux constantes de règles partagées.

`StatusRenderer.js` met à jour le bandeau de partie : scores, phase, tour,
libellés des decks et compteurs de cartes. Il reçoit les éléments DOM, les
données de deck et la fonction de nommage par dépendances. Le rendu principal
conserve les autres zones du plateau et délègue cette région au module UI.

`BattlefieldRenderer.js` dessine les champs de bataille, leurs unités, les cartes
cachées et les contrôles de sélection. La page lui injecte les règles de calcul
et conserve le branchement des clics après rendu.

`PlayerZoneRenderer.js` dessine les légendes, les champions et la main du joueur.
Il conserve les attributs de données des cartes pour que les gestionnaires
d'événements historiques continuent de traiter les clics.

`ResourceRenderer.js` gère les runes, les ressources en réserve et les
équipements libres. Les boutons gardent leurs identifiants de données pour
rester compatibles avec les gestionnaires d'équipement de la page.

`CombatPanelRenderer.js` affiche les informations de combat et de showdown.
Il reçoit le calcul des camps et de Might par dépendances puis délègue le clic
de résolution au gestionnaire de la page.

`BaseZoneRenderer.js` affiche les unités en attente dans les bases des deux
camps, en s'appuyant sur le rendu de carte d'unité de l'application.

`TargetPromptRenderer.js` affiche la consigne de sélection de cible et indique
si le joueur peut annuler cette sélection.

`ActivityFeedRenderer.js` affiche les conseils contextuels et le journal des
actions avec les classes et le nombre maximal d'entrées existants.

`GameRenderer.js` compose ces vues, actualise les commandes du tour, relie les
clics du plateau et déclenche l'écran de fin de partie.

Voir `STATUS_RENDERER.md` pour les éléments qu'il possède et les garanties de
compatibilité de cette première extraction.

Voir `GAME_RENDERER.md` pour l'ordre de composition, les branchements
d'interaction et la fin de partie.

L'interface lit un état présenté par l'application et transmet des intentions
explicites. Elle ne modifie pas les ressources ou les unités pour simuler une
règle. Les textes localisés et les éléments visuels restent distincts des
données de règles quand leur extraction est possible sans duplication.

Les sélecteurs DOM existants constituent un contrat jusqu'à leur remplacement
coordonné. Les contrôles clavier, les fenêtres de choix et les vues mobiles
doivent conserver leurs comportements.
