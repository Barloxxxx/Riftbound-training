// Duel « nouveau bot contre ancien bot » : chaque deck méta joue contre lui-même ; le deck A utilise les
// nouveautés du bot (botOn() vrai), le deck B joue comme avant. Mêmes tirages d'un lancement à l'autre.
// Au-dessus de 50 % pour A : les nouveautés font gagner. Intervalle à 95 % affiché.
//   node tools/bot-ab.mjs                 (RB_AB_N parties par deck, défaut 4 ; RB_AUDIT_LVL niveau, défaut 3)
//   node tools/bot-ab.mjs m_yasuo,m_shen  (seulement ces decks)
import { openGame } from "../tests/e2e/lib/harness.mjs";
const N = Number(process.env.RB_AB_N || 4), LVL = Number(process.env.RB_AUDIT_LVL || 3), SEED = Number(process.env.RB_WR_SEED || 1);
const game = await openGame(); const page = game.page;
const decks = (process.argv[2] || "").split(",").filter(Boolean);
if (!decks.length) decks.push(...await page.eval("Object.keys(DECKS).filter(k=>DECKS[k].meta)"));
await page.eval("window.SIM_ABTEST=true");
let w = 0, l = 0, e = 0; const t0 = Date.now(); const per = [];
for (const [i, d] of decks.entries()) {
  await page.eval(`window.SIM_SEED=${SEED + i * 1009}`);
  const r = await page.eval(`runSimulation(${JSON.stringify(d)},${JSON.stringify(d)},${N},${LVL}).then(R=>R.map(x=>x.err?"E":x.win||"N"))`, { timeout: 900000 });
  const a = r.filter(x => x === "A").length, b = r.filter(x => x === "B").length; w += a; l += b; e += r.filter(x => x === "E").length;
  per.push([d, a, b]);
}
await game.close();
const n = w + l, p = n ? w / n : 0, ci = n ? 1.96 * Math.sqrt(p * (1 - p) / n) : 0;
for (const [d, a, b] of per) if (a !== b) console.log(d.padEnd(14), `${a}-${b}`);
console.log(`Nouveau bot (A) contre ancien (B) : ${w} V – ${l} D (${e} erreurs) = ${Math.round(100 * p)} % ± ${Math.round(100 * ci)} (${Math.round((Date.now() - t0) / 1000)} s)`);
