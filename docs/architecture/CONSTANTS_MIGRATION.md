# Migration des constantes

## Résultat

Les listes et valeurs simples utilisées dans plusieurs parties du script
historique ont désormais un propriétaire explicite dans `src/`. Les valeurs
d'origine sont conservées afin que les priorités, les identifiants et les
libellés restent identiques.

| Module | Valeurs déplacées | Consommateur historique |
| --- | --- | --- |
| `core/constants.js` | camps, domaines, libellés, couleurs | moteur et vues |
| `ai/constants.js` | priorité des cartes cachées | choix du bot |
| `engine/constants.js` | cartes de réaction | fenêtres de combat |
| `ui/constants.js` | nombre de decks affichés | sélecteur de decks |
| `managers/constants.js` | préfixe des salons | mode en ligne |

## Contrat des modules

Chaque fichier est un script classique autonome, sans dépendance ni compilation.
Il publie un objet de noms distinct sous `window` et rend cet objet immuable. Les
tableaux et objets contenant les valeurs sont également gelés pour empêcher un
consommateur de changer une constante partagée pendant une partie.

Les modules spécifiques restent dans leur dossier propriétaire. `core/` ne
reçoit pas les préférences du bot ou de l'interface ; il contient uniquement
les identifiants communs. Cette séparation permettra de déplacer chaque module
avec sa fonctionnalité lors des extractions suivantes.

Les déclarations historiques sont remplacées par de petits alias locaux. Cette
façade conserve les noms attendus par les fonctions existantes et évite de
modifier toutes leurs références au même moment. Un alias pointe vers la valeur
publiée ; il n'en crée pas de copie.

## Ordre de chargement

Les scripts sont insérés dans les deux pages, dans l'ordre de leurs dépendances.
Les constantes du noyau sont chargées avant `GameState`, qui réutilise la liste
des camps, puis avant le script historique. Le service worker précharge chaque
module afin de préserver le fonctionnement hors ligne après une nouvelle
installation.

À chaque modification de la liste préchargée, l'identifiant du cache principal
est incrémenté. Les installations existantes récupèrent ainsi les scripts de la
nouvelle version avant de les utiliser hors ligne.

## Valeurs laissées sur place

Les catalogues volumineux de cartes, decks et champs de bataille ne sont pas
déplacés avec ces constantes. Ils constituent les données du jeu et seront
séparés dans une étape dédiée. Les valeurs dérivées de l'état, les préférences
utilisateur et les constantes liées à une extension ne sont pas des constantes
communes du noyau.

Les couleurs propres aux scènes de tutoriel et les dictionnaires locaux à une
fonction restent dans leur portée : les déplacer maintenant créerait des
dépendances artificielles. Ils pourront rejoindre leur propriétaire lorsqu'une
frontière de module correspondante existera.

## Vérifications attendues

- Les valeurs exportées conservent leur ordre, leurs clés et leurs types.
- Les namespaces et leurs collections ne sont pas modifiables.
- Les deux pages chargent chaque script une seule fois et dans l'ordre.
- Les alias historiques pointent vers le namespace prévu.
- Le service worker précharge chaque script et utilise une nouvelle version.
- Les gros catalogues de données restent inchangés.

Les tests de `src/tests/Constants.test.js` couvrent ces contrats. Ils sont
exécutables avec Node.js, sans dépendance tierce ni configuration de bundler.
