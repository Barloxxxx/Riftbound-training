# Utilitaires

Les utilitaires sont des fonctions génériques, déterministes et réutilisables
qui ne connaissent ni les règles Riftbound ni l'interface.

Une fonction métier ne doit pas être déplacée ici uniquement parce qu'elle est
courte. Les dépendances aux globals, au DOM et au stockage empêchent de classer
une fonction comme utilitaire pur.

Les helpers partagés doivent avoir un nom précis, des entrées explicites et un
comportement d'erreur documenté lorsqu'il peut varier.
