# Contrat de StorageManager

## Responsabilité

`StorageManager.js` est l'unique frontière entre l'application et `localStorage`.
Il centralise l'accès brut et JSON sans changer les clés, les valeurs ni le
format des sauvegardes déjà créées par les versions précédentes.

## API

- `getItem(key)` retourne la chaîne stockée ou `null` si elle manque ou si la
  lecture échoue.
- `setItem(key, value)` écrit la représentation chaîne et retourne un booléen.
- `removeItem(key)` supprime une clé et retourne un booléen.
- `getJSON(key, fallback)` parse une valeur JSON ou retourne le défaut.
- `setJSON(key, value)` sérialise puis écrit la valeur JSON.
- `json.get/json.set` préservent les signatures de l'ancien objet `LS`.

L'accès à `window.localStorage` lui-même est protégé, car le navigateur peut le
refuser selon son mode de confidentialité ou son origine. Les erreurs de lecture,
d'écriture, de suppression et de sérialisation sont converties en valeurs de
repli plutôt qu'en exceptions qui interrompraient une action de jeu.

## Migration des appelants

Les appels historiques conservent leurs `try/catch` et leur logique de repli,
mais passent par `StorageManager`. Les lecteurs JSON locaux à certaines vues
restent en place pour préserver leurs différences de sémantique : la façade
centrale n'impose pas encore un format commun à toutes les sauvegardes.

Les préférences, les decks, les puzzles, l'historique de rejeu, les tutoriels,
les options audio, les salons réseau et les paramètres du simulateur gardent
leurs clés `rb_*` actuelles. Cette étape ne renomme, ne migre et ne purge aucune
entrée de stockage.

## Limites maintenues

Le gestionnaire n'ajoute ni chiffrement ni versionnement aux données existantes.
Il ne synchronise pas les onglets et n'assure pas la migration de schéma. Les
objets sérialisés ont des lecteurs spécifiques dans la page historique ; leur
extraction relève de l'évolution ultérieure des fonctionnalités concernées.

`src/tests/StorageManager.test.js` vérifie les opérations brutes, le JSON, les
valeurs invalides, les erreurs du navigateur et la façade historique. Le script
est également ajouté au pré-cache du service worker pour le mode hors ligne.
