# TargetPromptRenderer

`TargetPromptRenderer` extrait la barre de consigne qui accompagne une demande
de sélection. Il lit `game.choose` et met à jour les trois éléments historiques
`tgtbar`, `tgttext` et `tgtcancel`.

## États affichés

- Sans demande active, la barre perd la classe `show`.
- Avec une demande, elle reçoit la classe `show` et son libellé exact.
- Une demande facultative garde le bouton Annuler visible.
- Une demande obligatoire masque ce bouton avec le style historique `none`.
- Quand une demande se termine, son dernier texte reste dans le DOM masqué.

La dernière propriété évite d'introduire une mutation DOM supplémentaire par
rapport au rendu en place. Le gestionnaire de clic du bouton et la touche
Échap restent gérés dans la page : ils résolvent le choix et rappellent
`render()`.

## Dépendances et données

Le renderer ne connaît pas la logique qui construit `game.choose`. Le moteur
et les effets continuent à fournir la consigne, les options et le callback de
résolution. Le renderer ne décide jamais si une cible est valide et ne termine
aucune sélection.

La page crée le composant une fois avec son accès DOM. Chaque frame de rendu
reçoit l'état courant, ce qui permet de conserver les appels historiques sans
copier une consigne dans une seconde variable de vue.

## Compatibilité

Les sélecteurs DOM, la classe CSS `show` et le comportement du bouton Annuler
restent inchangés. Le bandeau fixe mobile ainsi que les raccourcis clavier
continuent à utiliser les mêmes identifiants et le gestionnaire historique.

Les tests couvrent les changements successifs entre choix facultatifs et
obligatoires, la fin d'une sélection et les deux pages de jeu.

## Cycle de rendu

L'application appelle cette vue avec les autres régions après chaque action.
Une transition de `null` vers un objet `choose` affiche le bandeau, une mise à
jour du même objet actualise son texte, et le retour à `null` le masque. La vue
ne garde donc pas de copie locale qui pourrait diverger de la partie.

L'option `optional` suit la conversion booléenne JavaScript historique : une
valeur vraie permet d'annuler, une valeur fausse masque le bouton. Le texte est
placé avec `textContent`, sans interprétation de HTML, exactement comme dans le
rendu précédent.

## Responsabilités de l'application

La page garde le clic du bouton, la touche Échap et le callback qui reprend le
jeu après une annulation. Les systèmes mobile et plein écran peuvent continuer
à repositionner `.tgtbar.show` à partir des mêmes classes CSS. La migration
déplace uniquement la synchronisation de la vue et laisse ces intégrations en
place.

Le module est volontairement petit : une future réorganisation des sélecteurs
ou du flux de choix devra être menée avec les interactions et les effets, et
non dans cette extraction d'affichage seule.
Les tests maintiennent aussi l'ordre des lectures DOM afin de repérer toute
dépendance accidentelle ajoutée au rendu.
