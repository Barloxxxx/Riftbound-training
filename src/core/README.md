# Noyau partagé

`core/` contient les définitions stables utilisées par plusieurs domaines :
identifiants de camps, domaines de runes, libellés et couleurs communs. Le
premier module exécutable est `constants.js`.

`EventBus.js` expose le canal d'événements partagé. Les moteurs publient des
faits ; ils ne délèguent pas la résolution des règles à un écouteur.

Un module du noyau ne dépend pas de l'interface, du stockage, du réseau ou d'un
moteur concret. Les valeurs publiées sont immuables et conservent les
identifiants historiques. Les consommateurs utilisent temporairement des alias
locaux pour limiter la portée de la migration.

Les fonctions partagées doivent avoir une définition unique et des entrées et
sorties simples. Les règles propres au paiement, au combat ou aux cartes restent
dans `engine/`. Les constantes spécifiques au bot, au rendu ou aux services
appartiennent à leur couche respective.
