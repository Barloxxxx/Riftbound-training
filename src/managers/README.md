# Services et gestionnaires

Les gestionnaires coordonnent les services d'application qui ne sont pas des
règles de jeu : stockage, historique, decks et transport de session.

Chaque gestionnaire possède une responsabilité et une interface étroite. Le
stockage traite les erreurs du navigateur ; l'historique conserve les limites
nécessaires à annuler et rejouer ; le gestionnaire de decks traite les formats
de deck et leur validation. Le transport ne décide pas de l'issue d'une action.

Les gestionnaires peuvent appeler les moteurs via l'application, mais le noyau
et les moteurs ne dépendent pas d'eux.

`constants.js` porte le préfixe des salons réseau. Le conserver évite de changer
les clés de salle existantes pendant l'extraction du transport.

`StorageManager.js` centralise les accès locaux bruts et JSON. Il conserve les
clés `rb_*` existantes et expose une façade `json` compatible avec l'ancien `LS`.

`DeckManager.js` charge, sauvegarde, valide, convertit, importe et exporte les
decks personnalisés. Les fenêtres d'édition restent dans `ui/`.


`HistoryManager.js` conserve les instantanés annulables et le début du tour à
rejouer. Il invalide les actions interrompues, restaure les parties et délègue
rendu, confirmation et notifications à la page.

`RuntimePreferences.js` centralise le deck choisi pour chaque camp et la vitesse
du bot. Il conserve la clé locale `rb_ai_speed` ainsi que les champs `lastP` et
`lastO` des instantanés de simulation.
