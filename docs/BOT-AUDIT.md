# Audit du bot

Généré par `node tools/bot-audit.mjs` : 324 parties bot contre bot (niveau 3, 6 adversaires par deck méta), 0 en erreur, 4373 tours du bot observés.
« Règle du bot » (sorts) : tour = le bot sait la jouer pendant son tour ; combat = en réaction pendant un combat ; aucune = il ne sait pas la jouer. « Pouvait » = la carte était en main et payable au début d'un tour du bot (ou la capacité utilisable). « Copies » = nombre d'exemplaires dans les 54 decks méta.

## Cartes jamais jouées alors qu'il pouvait

| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |
|---|---|---|---|---|---|---|
| Imperial Decree | spell (action) | aucune | 13 | 72 | 0 | Viktor, Kennen, Mordekaiser, Seraphine |
| Temporal Breach | spell (normal) | tour | 8 | 136 | 0 | Kai'Sa, Nasus, Ekko, Ornn |
| Unchecked Power | spell (normal) | tour | 5 | 17 | 0 | Jhin, Nasus, Lillia, Orianna |
| Onslaught | spell (normal) | combat | 4 | 84 | 0 | Evelynn, Kha'Zix, Ambessa |
| Unyielding Spirit | spell (reaction) | aucune | 3 | 57 | 0 | Miss Fortune |
| Hunker Down | spell (reaction) | aucune | 3 | 41 | 0 | Ivern |
| Raucous Anthem | spell (normal) | tour | 3 | 33 | 0 | Ivern |
| Relentless Pursuit | spell (action) | tour | 3 | 33 | 0 | Lucian |
| Void Assault | spell (normal) | tour | 3 | 29 | 0 | Kha'Zix |
| Bone Skewer | spell (normal) | tour | 2 | 48 | 0 | Teemo |
| Decree of Rage | spell (action) | tour+combat | 2 | 46 | 0 | Akali |
| Smoke and Mirrors | spell (action) | tour | 2 | 36 | 0 | Lillia |
| Heedless Resurrection | spell (reaction) | aucune | 2 | 28 | 0 | Miss Fortune |
| Invert Timelines | spell (normal) | tour | 2 | 19 | 0 | Miss Fortune |
| Bullet Time | spell (action) | tour | 1 | 16 | 0 | Miss Fortune |
| Avalanche | spell (normal) | tour | 1 | 12 | 0 | Jayce |
| Piercing Light | spell (normal) | tour+combat | 1 | 11 | 0 | Ziggs |
| Decree of Insight | spell (reaction) | combat | 1 | 7 | 0 | LeBlanc |

## Cartes presque jamais jouées (moins de 10 %)

| Carte | Type | Règle du bot | Copies | Pouvait | Jouée | Decks |
|---|---|---|---|---|---|---|
| Stupefy | spell (reaction) | combat | 36 | 500 | 29 | Viktor, Kai'Sa, Jhin, Nasus |
| Star-Crossed | spell (reaction) | combat | 21 | 336 | 5 | Riven, Kennen, Evelynn, Vex |
| Bellows Breath | spell (action) | tour | 20 | 294 | 7 | Viktor, Kai'Sa, LeBlanc, Nasus |
| Gust | spell (reaction) | combat | 19 | 255 | 10 | Riven, Kennen, Kha'Zix, Diana |
| Ride The Wind | spell (action) | aucune | 14 | 159 | 8 | Kennen, Kha'Zix, Diana, Zed |
| Battle Preparations | spell (reaction) | combat | 11 | 173 | 15 | Riven, Azir, Lillia, Orianna |
| Sacrifice | spell (reaction) | aucune | 11 | 176 | 5 | LeBlanc, Ambessa, Poppy, Fiora |
| Acceptable Losses | spell (action) | tour | 9 | 86 | 7 | Diana, Ziggs, Zed, Jinx |
| Call to Glory | spell (reaction) | combat | 9 | 119 | 9 | Jarvan IV, Leona, Ivern, Sett |
| Flurry of Blades | spell (reaction) | combat | 9 | 163 | 1 | Jayce, Poppy, Volibear, Miss Fortune |
| Emperor's Divide | spell (action) | combat | 8 | 177 | 7 | Master Yi, Leona, Ivern, Shen |
| Cleave | spell (action) | combat | 8 | 97 | 6 | Ekko, Pyke, Zed, Rek'Sai |
| Deathgrip | spell (reaction) | combat | 7 | 99 | 1 | LeBlanc, Azir, Vi, Renata Glasc |
| Decree of Focus | spell (reaction) | combat | 6 | 81 | 2 | Riven, Akali, Master Yi, Leona |
| Blighted Battleaxe | gear |  | 5 | 55 | 3 | Vi, Renekton, Lucian |
| Perfect Execution | spell (normal) | tour | 5 | 62 | 1 | Vi, Zed |
| Repulse | spell (counter) | contre | 5 | 68 | 6 | Jarvan IV, K'Sante, Ambessa, Sett |
| Decree of Unity | spell (normal) | tour | 4 | 42 | 4 | Kennen, LeBlanc, Leona |
| Abandon | spell (counter) | contre | 3 | 37 | 2 | Kennen, Teemo, Miss Fortune |
| Progress Day | spell (normal) | tour | 3 | 45 | 3 | Kai'Sa, Jhin, Jayce |
| Moonfall | spell (action) | combat | 3 | 50 | 2 | Diana |
| Rebuttal | spell (counter) | contre | 3 | 26 | 2 | Mel |
| Clairvoyance | spell (reaction) | tour | 3 | 31 | 1 | Jayce |
| Gentle Gemdragon | unit |  | 3 | 16 | 1 | Volibear |
| Riposte | spell (counter) | contre | 3 | 40 | 2 | Fiora |
| Flurry of Feathers | spell (reaction) | tour+combat | 3 | 38 | 3 | Ahri |
| Lunar Boon | spell (reaction) | tour | 3 | 21 | 1 | Miss Fortune |
| Counter Strike | spell (reaction) | combat | 3 | 39 | 2 | Jax |
| Hush | spell (counter) | contre | 2 | 28 | 2 | Riven, Nasus |
| Block | spell (action) | combat | 2 | 38 | 3 | Akali, K'Sante |
| Hold 'Em | spell (action) | combat | 2 | 24 | 2 | Evelynn |
| Siren's Song | spell (reaction) | combat | 2 | 31 | 3 | Irelia |
| Downstage Dramatics | spell (reaction) | tour | 1 | 31 | 3 | Jhin |

## Légendes dont la capacité n'est jamais utilisée

| Légende | Pouvait | Utilisée | Decks |
|---|---|---|---|
| Shen, Eye of Twilight | 60 | 0 | Shen |
| Teemo, Swift Scout | 36 | 0 | Teemo |
| Miss Fortune, Bounty Hunter | 19 | 0 | Miss Fortune |
| Poppy, Keeper of the Hammer | 11 | 0 | Poppy |
| Jax, Grandmaster at Arms | 1 | 0 | Jax |
| Diana, Scorn of the Moon | 0 | 0 | Diana |
| Akali, Rogue Assassin | 0 | 0 | Akali |
| Mel, Soul's Reflection | 0 | 0 | Mel |

## Capacités d'unités jamais utilisées

| Unité | Capacité | Pouvait | Utilisée |
|---|---|---|---|
| Mel, Defiant Soul (capacité 1) | Empower | 16 | 0 |
| Ekko, Revolutionary (capacité 1) | Défausser 1, 1 énergie + 1 Furie : se rejouer dans ta base | 16 | 0 |
| Riven, Deserter (capacité 1) | Épuiser une unité alliée : redresser une unité (1×/tour) | 15 | 0 |
| Vi, Destructive (capacité 1) | Recycler 1 carte de la défausse : +1 Might | 10 | 0 |
| Kharox (capacité 1) | Empower | 4 | 0 |
| Zed, Without a Sound (capacité 1) | 1 énergie + 1 Chaos : échanger avec un Shadow Clone | 4 | 0 |

## Capacités d'équipements jamais utilisées

| Équipement | Pouvait | Utilisée |
|---|---|---|
| Pack of Wonders | 46 | 0 |
| Scryer's Bloom | 34 | 0 |
| The List | 22 | 0 |
| Poro Snax | 17 | 0 |
| Forge of the Future | 15 | 0 |
| Runeblade Anvil | 8 | 0 |
