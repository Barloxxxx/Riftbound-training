// Banc d'essai rapide du bot : les parties bot contre bot tournent dans Node (sans Chrome), sur tous les cœurs.
// Mêmes tirages et mêmes résultats que bot-ab.mjs / bot-winrate.mjs (qui passent par Chrome), environ 6 fois plus
// vite par partie, et une partie par cœur en même temps. Lit directement src/ : pas besoin de reconstruire dist/.
//   node tools/bot-bench.mjs                    duel nouveau bot (A) contre ancien (B), deck contre lui-même, 54 decks méta
//   node tools/bot-bench.mjs ab m_yasuo,m_shen  seulement ces decks
//   node tools/bot-bench.mjs wr [decks]         taux de victoire contre 8 adversaires fixes (comme bot-winrate.mjs)
// Variables : RB_AB_N / RB_WR_N parties par duel (défaut 4 en ab, 6 en wr), RB_AUDIT_LVL niveau (défaut 3),
// RB_AB_LVLB / RB_WR_LVLB niveau de B (compare deux niveaux, sans essai A/B), RB_AB_FEAT une seule nouveauté pour A,
// RB_AB_JS réglages évalués avant les parties (ex. "window.EXPA4={HOR:4}"), RB_WR_SEED graine, RB_JOBS nombre de cœurs.
// Note : la réflexion Expert est limitée en temps, donc au niveau 4 deux lancements peuvent différer un peu.
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { loadGame } from "./sim/node-game.mjs";

if (!isMainThread) {
  const g = loadGame();
  g.run("try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){}");
  g.run(`window.SIM_ABTEST=${workerData.abtest};window.SIM_ABFEAT=${JSON.stringify(workerData.feat)}`);
  if (workerData.js) g.run(workerData.js);
  if (workerData.list) parentPort.postMessage({ decks: g.run("Object.keys(DECKS).filter(k=>DECKS[k].meta)") });
  parentPort.on("message", async j => {
    if (!j) process.exit(0);
    let r;
    try {
      g.run(`window.SIM_SEED=${j.seed}`);
      r = await g.run(`runSimulation(${JSON.stringify(j.a)},${JSON.stringify(j.b)},1,${j.lvl},null,${j.lvlb}).then(R=>R.map(x=>x.err?"E":x.win||"N")[0])`);
    } catch (e) { r = "E"; }
    parentPort.postMessage({ id: j.id, r });
  });
} else {
  const mode = ["ab", "wr"].includes(process.argv[2]) ? process.argv[2] : "ab";
  const deckArg = (mode === process.argv[2] ? process.argv[3] : process.argv[2]) || "";
  const env = process.env;
  const N = Number((mode === "ab" ? env.RB_AB_N : env.RB_WR_N) || (mode === "ab" ? 4 : 6));
  const LVL = Number(env.RB_AUDIT_LVL || 3), SEED = Number(env.RB_WR_SEED || 1);
  const lvlbRaw = mode === "ab" ? env.RB_AB_LVLB : env.RB_WR_LVLB;
  const LVLB = lvlbRaw ? Number(lvlbRaw) : LVL;
  const abtest = mode === "ab" && !lvlbRaw;
  const JOBS = Number(env.RB_JOBS || Math.max(1, os.cpus().length - 1));
  const wd = { abtest, feat: env.RB_AB_FEAT || null, js: env.RB_AB_JS || null };
  const t0 = Date.now();

  const workers = Array.from({ length: JOBS }, (_, i) => new Worker(new URL(import.meta.url), { workerData: { ...wd, list: i === 0 } }));
  let decks = deckArg.split(",").filter(Boolean);
  const listed = await new Promise(ok => workers[0].once("message", m => ok(m.decks)));
  if (!decks.length) decks = listed;

  // une tâche = une partie ; la graine reproduit celle de runSimulation(…, n) partie par partie (SIM_SEED + i*7919)
  const jobs = [];
  const OPP = ["m_riven", "m_kaisa", "m_viktor", "m_jinx", "m_leona", "m_draven", "m_ahri", "m_ezreal"];
  decks.forEach((d, di) => {
    if (mode === "ab") for (let i = 0; i < N; i++) jobs.push({ key: d, a: d, b: d, seed: SEED + di * 1009 + i * 7919 });
    else OPP.forEach((o, j) => { if (o !== d) for (let i = 0; i < N; i++) jobs.push({ key: d, a: d, b: o, seed: SEED + j * 1009 + di * 7 + i * 7919 }); });
  });
  jobs.forEach((j, id) => Object.assign(j, { id, lvl: LVL, lvlb: LVLB }));

  const res = new Array(jobs.length);
  let next = 0, doneN = 0, lastPct = 0;
  await new Promise(finish => {
    const feed = w => { if (next < jobs.length) w.postMessage(jobs[next++]); else w.postMessage(null); };
    for (const w of workers) {
      w.on("message", m => {
        if (m.decks) return;
        res[m.id] = m.r; doneN++;
        const pct = Math.floor(100 * doneN / jobs.length / 10) * 10;
        if (pct > lastPct) { lastPct = pct; process.stderr.write(`  ${pct} % (${Math.round((Date.now() - t0) / 1000)} s)\n`); }
        if (doneN === jobs.length) finish();
        feed(w);
      });
      w.on("error", e => { console.error("worker :", e.message); });
      feed(w);
    }
  });

  const per = new Map();
  jobs.forEach(j => { const p = per.get(j.key) || { w: 0, l: 0, e: 0 }; const r = res[j.id]; r === "A" ? p.w++ : r === "B" ? p.l++ : p.e++; per.set(j.key, p); });
  let w = 0, l = 0, e = 0;
  for (const [d, p] of per) {
    w += p.w; l += p.l; e += p.e;
    if (mode === "wr") console.log(d.padEnd(12), `${p.w} V – ${p.l} D (${p.e} nulles/erreurs) : ${Math.round(100 * p.w / Math.max(1, p.w + p.l))} %`);
    else if (p.w !== p.l) console.log(d.padEnd(14), `${p.w}-${p.l}`);
  }
  const n = w + l, p = n ? w / n : 0, ci = n ? 1.96 * Math.sqrt(p * (1 - p) / n) : 0;
  const what = mode === "wr" ? `Niveau ${LVL} contre adversaires niveau ${LVLB}` : abtest ? "Nouveau bot (A) contre ancien (B)" : `Niveau ${LVL} (A) contre niveau ${LVLB} (B)`;
  console.log(`${what} : ${w} V – ${l} D (${e} nulles/erreurs) = ${Math.round(100 * p)} % ± ${Math.round(100 * ci)} (${Math.round((Date.now() - t0) / 1000)} s, ${JOBS} cœurs)`);
  process.exit(0);
}
