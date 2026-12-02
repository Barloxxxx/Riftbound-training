# Données du jeu

Ce dossier accueillera les catalogues statiques : cartes, decks, légendes,
champs de bataille et références d'illustrations.

Les données décrivent les contenus. Elles ne déclenchent pas elles-mêmes des
effets et ne contiennent pas d'accès au DOM, au réseau ou au stockage. Les hooks
et effets exécutables relèvent de `engine/`.

Les clés et formats existants sont conservés pendant la migration. Tout
changement de schéma doit inclure les lecteurs historiques concernés.
