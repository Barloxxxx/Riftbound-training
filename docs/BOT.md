# Le bot : où est quoi

Généré par `node tools/bot-index.mjs`. Le bot choisit parmi les actions légales ; les règles restent dans le moteur.

## Cœur des décisions — `src/legacy/bot.js`

| Fonction | Ligne |
|---|---|
| `botOn` | [15](../src/legacy/bot.js#L15) |
| `HIDE_PRIO` | [18](../src/legacy/bot.js#L18) |
| `aiFailed` | [21](../src/legacy/bot.js#L21) |
| `aiWantsCounter` | [24](../src/legacy/bot.js#L24) |
| `aiEquip` | [31](../src/legacy/bot.js#L31) |
| `aiCombatCandidates` | [44](../src/legacy/bot.js#L44) |
| `aiCombatResponse` | [83](../src/legacy/bot.js#L83) |
| `REACT_KEYS` | [93](../src/legacy/bot.js#L93) |
| `aiReserve` | [94](../src/legacy/bot.js#L94) |
| `readyE` | [95](../src/legacy/bot.js#L95) |
| `runAI` | [96](../src/legacy/bot.js#L96) |

## Couches ajoutées par d'autres fichiers (registre RULES)

Niveaux de difficulté, mode expert, extensions. `order` plus haut = s'exécute avant.

| Point | Couche | order | Fichier |
|---|---|---|---|
| `aiPay` | origins2:60 | 10 | [legacy/origins2.js](../src/legacy/origins2.js#L60) |
| `XH.aiTurn` | origins2:307 | 10 | [legacy/origins2.js](../src/legacy/origins2.js#L307) |
| `aiEquip` | spiritforged:112 | 10 | [legacy/spiritforged.js](../src/legacy/spiritforged.js#L112) |
| `XH.aiTurn` | spiritforged:736 | 20 | [legacy/spiritforged.js](../src/legacy/spiritforged.js#L736) |
| `XH.aiTurn` | spiritforged:924 | 30 | [legacy/spiritforged.js](../src/legacy/spiritforged.js#L924) |
| `XH.aiTurn` | unleashed:601 | 40 | [legacy/unleashed.js](../src/legacy/unleashed.js#L601) |
| `XH.aiTurn` | vendetta:563 | 50 | [legacy/vendetta.js](../src/legacy/vendetta.js#L563) |
| `XH.aiTurn` | radiance:613 | 60 | [legacy/radiance.js](../src/legacy/radiance.js#L613) |
| `XH.aiTurn` | radiance:684 | 70 | [legacy/radiance.js](../src/legacy/radiance.js#L684) |
| `XH.aiTurn` | radiance:732 | 80 | [legacy/radiance.js](../src/legacy/radiance.js#L732) |
| `aiReserve` | ai_levels:14 | 10 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L16) |
| `aiCombatResponse` | ai_levels:18 | 10 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L20) |
| `aiWantsCounter` | ai_levels:25 | 10 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L27) |
| `XH.aiTurn` | ai_levels:53 | 90 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L55) |
| `aiReserve` | ai_levels:124 | 20 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L126) |
| `XH.aiTurn` | ai_levels:153 | 100 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L155) |
| `XH.aiEnd` | ai_levels:158 | 10 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L160) |
| `aiWantsCounter` | ai_levels:203 | 20 | [legacy/ai_levels.js](../src/legacy/ai_levels.js#L205) |
| `XH.aiTurn` | expert:204 | 110 | [legacy/expert.js](../src/legacy/expert.js#L205) |
| `XH.aiEnd` | expert:224 | 20 | [legacy/expert.js](../src/legacy/expert.js#L225) |
| `XH.aiTurn` | bot-avance:35 | 200 | [legacy/bot-avance.js](../src/legacy/bot-avance.js#L41) |
| `XH.aiEnd` | bot-avance:37 | 200 | [legacy/bot-avance.js](../src/legacy/bot-avance.js#L43) |
| `aiCombatResponse` | bot-avance:80 | 200 | [legacy/bot-avance.js](../src/legacy/bot-avance.js#L103) |
| `aiCombatCandidates` | bot-avance:42 | 10 | [legacy/bot-avance.js](../src/legacy/bot-avance.js#L186) |

## Remplacements directs (hors registre)

- `runAI` : [legacy/expert.js:91](../src/legacy/expert.js#L91)

## Crochets du tour du bot (XH.aiTurn, XH.aiEnd…)

- `XH.aiTurn` : [legacy/origins.js:422](../src/legacy/origins.js#L422)

## Choix du bot propres à une carte (`ai:` / `aiMain:` dans la définition)

Ils restent avec leur carte (voir docs/CARTES.md).

| Fichier | Nombre |
|---|---|
| legacy/engine2.js | 22 |
| legacy/origins.js | 93 |
| legacy/origins2.js | 57 |
| legacy/spiritforged.js | 103 |
| legacy/unleashed.js | 133 |
| legacy/vendetta.js | 106 |
| legacy/radiance.js | 115 |
| legacy/ladder.js | 2 |
| legacy/cartes-base.js | 1 |
| legacy/regles.js | 1 |
| legacy/bot-cartes.js | 2 |
| legacy/regle-attaquant-tardif.js | 2 |
