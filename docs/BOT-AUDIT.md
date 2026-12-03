# Audit du bot

Généré par `node tools/bot-audit.mjs` : 324 parties bot contre bot (niveau 3, 6 adversaires par deck méta), 0 en erreur, 4419 tours du bot observés.
« Règle du bot » (sorts) : tour = le bot sait la jouer pendant son tour ; combat = en réaction pendant un combat ; aucune = il ne sait pas la jouer. « Pouvait » = la carte était en main et payable au début d'un tour du bot (ou la capacité utilisable). « Copies » = nombre d'exemplaires dans les 54 decks méta.

## Cartes jamais jouées alors qu'il pouvait

| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |
|---|---|---|---|---|---|---|
| Imperial Decree | spell (action) | aucune | 13 | 77 | 0 | Viktor, Kennen, Mordekaiser, Seraphine |
| Sacrifice | spell (reaction) | aucune | 11 | 167 | 0 | LeBlanc, Ambessa, Poppy, Fiora |
| Flurry of Blades | spell (reaction) | combat | 9 | 165 | 0 | Jayce, Poppy, Volibear, Miss Fortune |
| Temporal Breach | spell (normal) | tour | 8 | 168 | 0 | Kai'Sa, Nasus, Ekko, Ornn |
| Emperor's Divide | spell (action) | combat | 8 | 143 | 0 | Master Yi, Leona, Ivern, Shen |
| Deathgrip | spell (reaction) | combat | 7 | 94 | 0 | LeBlanc, Azir, Vi, Renata Glasc |
| Onslaught | spell (normal) | combat | 4 | 45 | 0 | Evelynn, Kha'Zix, Ambessa |
| Relentless Pursuit | spell (action) | tour | 3 | 43 | 0 | Lucian |
| Void Assault | spell (normal) | tour | 3 | 39 | 0 | Kha'Zix |
| Unyielding Spirit | spell (reaction) | aucune | 3 | 38 | 0 | Miss Fortune |
| Hunker Down | spell (reaction) | aucune | 3 | 32 | 0 | Ivern |
| Raucous Anthem | spell (normal) | tour | 3 | 12 | 0 | Ivern |
| Decree of Rage | spell (action) | tour+combat | 2 | 54 | 0 | Akali |
| Bone Skewer | spell (normal) | tour | 2 | 40 | 0 | Teemo |
| Invert Timelines | spell (normal) | tour | 2 | 38 | 0 | Miss Fortune |
| Smoke and Mirrors | spell (action) | tour | 2 | 35 | 0 | Lillia |
| Heedless Resurrection | spell (reaction) | aucune | 2 | 34 | 0 | Miss Fortune |
| Retreat | spell (reaction) | aucune | 2 | 27 | 0 | Rumble |
| Concentrate | spell (normal) | tour | 2 | 9 | 0 | Master Yi |
| Bullet Time | spell (action) | tour | 1 | 22 | 0 | Miss Fortune |
| Decree of Insight | spell (reaction) | combat | 1 | 20 | 0 | LeBlanc |
| Facebreaker | spell (action) | combat | 1 | 13 | 0 | Viktor |

## Cartes presque jamais jouées (moins de 10 %)

| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |
|---|---|---|---|---|---|---|
| Stupefy | spell (reaction) | combat | 36 | 460 | 20 | Viktor, Kai'Sa, Jhin, Nasus |
| Star-Crossed | spell (reaction) | combat | 21 | 286 | 2 | Riven, Kennen, Evelynn, Vex |
| Bellows Breath | spell (action) | tour | 20 | 294 | 7 | Viktor, Kai'Sa, LeBlanc, Nasus |
| Gust | spell (reaction) | combat | 19 | 236 | 22 | Riven, Kennen, Kha'Zix, Diana |
| Ride The Wind | spell (action) | aucune | 14 | 141 | 12 | Kennen, Kha'Zix, Diana, Zed |
| Battle Preparations | spell (reaction) | combat | 11 | 175 | 12 | Riven, Azir, Lillia, Orianna |
| Cleave | spell (action) | combat | 8 | 70 | 5 | Ekko, Pyke, Zed, Rek'Sai |
| An Offer You Can't Refuse | spell (action) | tour | 7 | 93 | 9 | Riven, Kennen, Diana, Ezreal |
| Decree of Focus | spell (reaction) | combat | 6 | 78 | 2 | Riven, Akali, Master Yi, Leona |
| Confront | spell (action) | tour | 6 | 89 | 8 | Poppy, Miss Fortune |
| Blighted Battleaxe | gear |  | 5 | 35 | 2 | Vi, Renekton, Lucian |
| Perfect Execution | spell (normal) | tour | 5 | 48 | 2 | Vi, Zed |
| Eclipse | spell (reaction) | combat | 5 | 66 | 6 | Diana, Rumble, Ahri |
| Repulse | spell (counter) | contre | 5 | 67 | 3 | Jarvan IV, K'Sante, Ambessa, Sett |
| Decree of Unity | spell (normal) | tour | 4 | 42 | 1 | Kennen, LeBlanc, Leona |
| Abandon | spell (counter) | contre | 3 | 22 | 2 | Kennen, Teemo, Miss Fortune |
| Progress Day | spell (normal) | tour | 3 | 41 | 2 | Kai'Sa, Jhin, Jayce |
| Hextech Gauntlets | gear |  | 3 | 36 | 3 | Vi |
| Existential Dread | spell (action) | combat | 3 | 29 | 2 | Diana, Teemo |
| Rebuttal | spell (counter) | contre | 3 | 31 | 3 | Mel |
| Clairvoyance | spell (reaction) | tour | 3 | 28 | 1 | Jayce |
| Block | spell (action) | combat | 2 | 12 | 1 | Akali, K'Sante |
| Void Seeker | spell (action) | tour+combat | 2 | 44 | 2 | Volibear |

## Légendes dont la capacité n'est jamais utilisée

| Légende | Pouvait | Utilisée | Decks |
|---|---|---|---|
| Shen, Eye of Twilight | 59 | 0 | Shen |
| Teemo, Swift Scout | 32 | 0 | Teemo |
| Pyke, Bloodharbor Ripper | 26 | 0 | Pyke |
| Miss Fortune, Bounty Hunter | 22 | 0 | Miss Fortune |
| Jax, Grandmaster at Arms | 2 | 0 | Jax |
| Diana, Scorn of the Moon | 0 | 0 | Diana |
| Akali, Rogue Assassin | 0 | 0 | Akali |

## Capacités d'unités jamais utilisées

| Unité | Capacité | Pouvait | Utilisée |
|---|---|---|---|
| Ekko, Revolutionary (capacité 1) | Défausser 1, 1 énergie + 1 Furie : se rejouer dans ta base | 21 | 0 |
| Riven, Deserter (capacité 1) | Épuiser une unité alliée : redresser une unité (1×/tour) | 17 | 0 |
| Mel, Defiant Soul (capacité 1) | Empower | 16 | 0 |
| Vi, Destructive (capacité 1) | Recycler 1 carte de la défausse : +1 Might | 8 | 0 |
| Zed, Without a Sound (capacité 1) | 1 énergie + 1 Chaos : échanger avec un Shadow Clone | 6 | 0 |
| Kharox (capacité 1) | Empower | 3 | 0 |

## Capacités d'équipements jamais utilisées

| Équipement | Pouvait | Utilisée |
|---|---|---|
| Platewyrm Egg | 40 | 0 |
| Poro Snax | 37 | 0 |
| Pack of Wonders | 35 | 0 |
| Forge of the Future | 34 | 0 |
| Scryer's Bloom | 25 | 0 |
| Runeblade Anvil | 21 | 0 |
| The List | 12 | 0 |
| Orb of Regret | 11 | 0 |
