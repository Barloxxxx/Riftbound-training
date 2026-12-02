# IdSequence

`IdSequence` fournit un seul compteur croissant pour les identifiants de
partie. Les unités, les équipements et les moteurs qui demandent un nouvel
identifiant utilisent la même séquence.

## API

- `create(initial)` démarre à zéro ou à une valeur sûre restaurée.
- `next()` alloue l'identifiant suivant et protège contre le dépassement.
- `value()` expose une lecture sans modifier le compteur.
- `ensureAtLeast(value)` relève le compteur sans jamais le diminuer.

Le service est conservé sous `APP_RUNTIME.state.ids`, pas dans une variable
globale mutable. Les composants ne reçoivent que les opérations dont ils ont
besoin.

## Sauvegardes existantes

Le format des sauvegardes garde le champ `uidc`. À l'écriture, sa valeur vient
du compteur runtime. À la reprise, la séquence est relevée au maximum entre
l'ancienne valeur sauvegardée et le plus grand identifiant d'unité retrouvé.
Les prochains objets reçoivent ainsi un identifiant unique sans modifier le
format de fichier déjà stocké dans le navigateur.

`IdSequence.test.js` couvre la progression, la restauration, les entrées
invalides, la borne des entiers sûrs et l'intégration avec les deux pages.
Le compteur est partagé entre les types d'objets qui ont besoin d'identifiants
afin d'éviter les collisions lorsqu'un équipement et une unité sont créés au
cours d'un même effet imbriqué.
La séquence avance aussi pour les nouveaux jeux comme dans l'ancienne portée.
