# RuntimePreferences

`RuntimePreferences` retire trois variables globales mutables : les deux decks
choisis et la vitesse du bot. Le service est créé une fois dans le registre
`APP_RUNTIME` et fournit les valeurs à la sélection de deck, au moteur et aux
contrôles d'interface.

## Données de préférence

- Chaque camp conserve son deck sélectionné en mémoire pendant la session.
- La vitesse du bot conserve ses choix x1, x2 et x4.
- La clé locale `rb_ai_speed` et sa validation au chargement restent inchangées.
- Les réglages du stockage indisponible restent tolérés.

La page conserve `setAISpeed()` comme façade pour les boutons existants. Le
gestionnaire de préférences ne connaît pas le DOM et ne lance pas de partie.

## Compatibilité des instantanés

Les simulations gardent exactement les champs sérialisés `lastP` et `lastO`.
Le gestionnaire sait restaurer les deux ou une seule valeur, sans écraser la
préférence de l'autre camp. Les anciennes sauvegardes n'ont pas de schéma à
migrer.

La migration ne touche pas à `G`, aux decks en cours dans une partie ni aux
paramètres de niveau et de personnalité de l'IA. Ces états ont des cycles de
vie et des usages différents et pourront être déplacés séparément.

`RuntimePreferences.test.js` vérifie les valeurs par défaut, la persistance, les
erreurs de stockage, les instantanés historiques et les appels UI.
