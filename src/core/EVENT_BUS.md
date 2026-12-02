# Contrat de l'EventBus

## Rôle

`EventBus.js` fournit un canal synchrone pour notifier les modules d'un
changement sans créer d'import direct entre moteur, interface et gestionnaires.
Le premier événement est `game:log`, publié par la fonction historique `log()`.

## API

- `on(name, handler)` ajoute un abonnement et retourne une fonction de retrait.
- `once(name, handler)` retire l'abonnement avant le premier appel.
- `off(name, handler)` supprime toutes les inscriptions de cette fonction.
- `emit(name, payload)` parcourt une copie stable des abonnés et retourne le
  nombre d'écouteurs appelés.
- `clear(name)` efface un événement ; `clear()` efface tous les abonnements.
- `listenerCount(name)` donne le nombre d'écouteurs actifs.

Les noms d'événement sont des chaînes non vides sans espaces de bord. Les
événements sont synchrones et n'altèrent pas le payload. L'appelant choisit de
publier un objet gelé lorsqu'il veut une notification en lecture seule.

## Erreurs et mutations pendant l'émission

Une exception d'écouteur est envoyée à `onError` sans interrompre les autres
écouteurs ni remonter dans le moteur. Le bus singleton utilise la console du
navigateur ; les bus de test et les outils peuvent fournir leur propre rapporteur.
Une erreur du rapporteur est également isolée.

L'émission parcourt une copie des abonnements. Les nouveaux abonnements prennent
effet à l'émission suivante. Un abonnement retiré avant son passage est ignoré.
`once` est retiré avant l'appel afin qu'une émission récursive ne le déclenche
pas une seconde fois.

## Intégration historique

Le singleton est publié sous `window.RiftboundEventBus.events`. `log()` publie
un instantané superficiel gelé après l'insertion dans `G.log`. Un observateur ne
peut donc pas modifier l'entrée conservée dans l'état. Les appels existants à
`log()` continuent à écrire le même contenu et au même endroit.

Le bus n'est pas utilisé pour décider des règles ni ordonner le paiement ou le
combat. Les transitions critiques restent synchrones dans le moteur. Les futurs
consommateurs devront se désabonner lors de leur destruction et ne pas conserver
des payloads qui contiennent des informations privées du camp adverse.

Le singleton est partagé par les deux pages, mais chaque page s'exécute dans
son propre contexte navigateur. Aucun événement n'est transmis automatiquement
à un autre onglet ou à un pair en ligne.

## Chargement et vérification

Le script classique est chargé avant le moteur, puis inclus au pré-cache du
service worker. `src/tests/EventBus.test.js` vérifie les abonnements, les
désabonnements, les émissions imbriquées, les erreurs et le nettoyage.
