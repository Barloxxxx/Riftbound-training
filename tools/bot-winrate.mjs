// Taux de victoire de quelques decks contre des adversaires fixes (bot contre bot), pour comparer deux versions :
//   node tools/bot-winrate.mjs m_yasuo,m_ksante          (version construite dans dist/)
//   RB_PAGE=chemin/vers/index.html node tools/bot-winrate.mjs ...   (autre version)
// RB_WR_N = parties par matchup (défaut 6), RB_AUDIT_LVL = niveau du bot (défaut 3), RB_WR_LVLB = niveau de
// l'adversaire, RB_WR_SEED = graine des tirages (identique d'une version à l'autre : comparaison à tirages égaux).
// Sans deck donné : les 54 decks méta.
import { openGame } from "../tests/e2e/lib/harness.mjs";
const decks = (process.argv[2] || "").split(",").filter(Boolean);
const N = Number(process.env.RB_WR_N || 6), LVL = Number(process.env.RB_AUDIT_LVL || 3), SEED = Number(process.env.RB_WR_SEED || 1);
const LVLB = Number(process.env.RB_WR_LVLB || LVL); // niveau de l'adversaire (comparer les niveaux de difficulté)
const OPP = ["m_riven", "m_kaisa", "m_viktor", "m_jinx", "m_leona", "m_draven", "m_ahri", "m_ezreal"];
const game = await openGame(); const page = game.page;
if (!decks.length) decks.push(...await page.eval("Object.keys(DECKS).filter(k=>DECKS[k].meta)"));
const out = {};
for (const d of decks) {
  let w = 0, l = 0, dr = 0;
  for (const [j, o] of OPP.entries()) {
    if (o === d) continue;
    // mêmes tirages (mélanges, pioches) d'une version à l'autre : seule la façon de jouer du bot change
    await page.eval(`window.SIM_SEED=${SEED + j * 1009 + decks.indexOf(d) * 7}`);
    const r = await page.eval(`runSimulation(${JSON.stringify(d)},${JSON.stringify(o)},${N},${LVL},null,${LVLB}).then(R=>R.map(x=>x.err?"E":x.win||"N"))`, { timeout: 600000 });
    for (const x of r) x === "A" ? w++ : x === "B" ? l++ : dr++;
  }
  out[d] = { w, l, dr, pct: Math.round(100 * w / Math.max(1, w + l)) };
  console.log(d.padEnd(12), `${w} V – ${l} D (${dr} nulles/erreurs) : ${out[d].pct} %`);
}
const T = Object.values(out).reduce((a, x) => ({ w: a.w + x.w, l: a.l + x.l }), { w: 0, l: 0 });
console.log(`TOTAL        ${T.w} V – ${T.l} D : ${Math.round(100 * T.w / Math.max(1, T.w + T.l))} %`);
await game.close();
