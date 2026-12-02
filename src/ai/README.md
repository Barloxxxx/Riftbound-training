# Intelligence artificielle

Ce dossier contient les évaluations, heuristiques et choix du bot. Le bot peut
consulter les actions légales et l'état qui lui est visible, puis proposer une
intention à l'application.

`constants.js` possède les priorités de cartes cachées utilisées par le bot.
Cette liste reste ordonnée : son ordre influe sur les choix automatiques.

Les règles de paiement et de résolution restent dans les moteurs ; le bot ne
doit pas maintenir une seconde implémentation de ces règles. Les informations
cachées du camp adverse ne doivent pas influencer une décision.

La vitesse et le niveau de difficulté sont des préférences du bot, pas des
constantes du moteur de règles.
