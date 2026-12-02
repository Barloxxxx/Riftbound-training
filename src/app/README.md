# Application

Ce dossier compose les services et démarre l'application. Il fait le lien entre
la page statique existante et les modules progressivement extraits.

Responsabilités prévues :

- construire les dépendances de l'application dans un ordre explicite ;
- fournir des façades temporaires aux appels encore présents dans la page ;
- initialiser le jeu après que le DOM requis est disponible ;
- maintenir les URL et le démarrage actuels pendant la migration.

Le démarrage ne contient pas de règles de jeu. Il ne décide ni du coût d'une
carte ni de la résolution d'un combat. Les façades de compatibilité sont
transitoires et leur suppression doit être vérifiée par recherche des appels.

L'application ne doit pas lire directement les détails internes des moteurs.
Elle leur transmet des dépendances et relie leurs événements à l'interface.

## Registre transitoire des services

`APP_RUNTIME` dans les deux pages regroupe les instances partagées des moteurs,
le bus d'événements et le stockage. Les anciennes liaisons de premier niveau
(`DRAW_ENGINE`, `HISTORY`, `PAYMENT`, etc.) ont été remplacées par des propriétés
du registre. Les façades de règles fréquemment appelées restent en place pour
préserver les extensions historiques. Les prochaines migrations peuvent faire
passer ces services à des modules d'application sans réintroduire d'alias
globaux.
