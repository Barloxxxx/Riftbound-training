// Taux de victoire de quelques decks contre des adversaires fixes (bot contre bot), pour comparer deux versions :
//   node tools/bot-winrate.mjs m_yasuo,m_ksante          (version construite dans dist/)
//   RB_PAGE=chemin/vers/index.html node tools/bot-winrate.mjs ...   (autre version)
// RB_WR_N = parties par matchup (défaut 6), RB_AUDIT_LVL = niveau du bot (défaut 3). Les deux camps alternent.
import { openGame } from "../tests/e2e/lib/harness.mjs";
const decks = (process.argv[2] || "").split(",").filter(Boolean);
const N = Number(process.env.RB_WR_N || 6), LVL = Number(process.env.RB_AUDIT_LVL || 3);
const OPP = ["m_riven", "m_kaisa", "m_viktor", "m_jinx", "m_leona", "m_draven", "m_ahri", "m_ezreal"];
const game = await openGame(); const page = game.page;
const out = {};
for (const d of decks) {
  let w = 0, l = 0, dr = 0;
  for (const o of OPP) {
    if (o === d) continue;
    const r = await page.eval(`runSimulation(${JSON.stringify(d)},${JSON.stringify(o)},${N},${LVL}).then(R=>R.map(x=>x.err?"E":x.win||"N"))`, { timeout: 600000 });
    for (const x of r) x === "A" ? w++ : x === "B" ? l++ : dr++;
  }
  out[d] = { w, l, dr, pct: Math.round(100 * w / Math.max(1, w + l)) };
  console.log(d.padEnd(12), `${w} V – ${l} D (${dr} nulles/erreurs) : ${out[d].pct} %`);
}
await game.close();
