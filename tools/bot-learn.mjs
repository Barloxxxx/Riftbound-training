// Apprend au bot à juger une position : des parties bot contre bot (dans Node, sur tous les cœurs) enregistrent la
// position au début de chaque tour, puis on calcule quel poids donner à chaque élément (points, champs tenus,
// unités, cartes en main, runes…) pour prédire au mieux qui gagne (régression logistique).
//   node tools/bot-learn.mjs [parties]       (défaut 2000 ; RB_AUDIT_LVL niveau du bot, défaut 3)
// Affiche les poids à recopier dans EXP_W (expert.js) et leur précision sur des parties mises de côté.
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { loadGame } from "./sim/node-game.mjs";

// mêmes éléments que expFeat (expert.js), du point de vue du joueur « me » ; tour = 1 si c'est à lui de jouer
export const FEATS = ["points", "points adverses", "points au-delà de 5", "points adverses au-delà de 5", "champs tenus", "champs adverses",
  "champs tenus × mon tour", "champs adverses × son tour", "Might sur le plateau (écart)", "unités (écart)", "cartes en main (écart)", "runes (écart)", "mon tour"];

if (!isMainThread) {
  const g = loadGame();
  g.run("try{localStorage.setItem('rb_toss','0')}catch(e){};try{closeModal()}catch(e){}");
  g.run(`window.LEARN=[];const _stL=startTurn;startTurn=function(s){
    try{if(SIM&&!SIM.rollout&&typeof EXP_DEPTH!=="undefined"&&!EXP_DEPTH&&G&&!G.over){
      for(const x of ["P","O"]) window.LEARN.push({p:G[x],f:expFeat(x,s===x)});}}catch(e){}
    return _stL.apply(this,arguments);};`);
  if (workerData.list) parentPort.postMessage({ decks: g.run("Object.keys(DECKS).filter(k=>DECKS[k].meta)") });
  parentPort.on("message", async j => {
    if (!j) process.exit(0);
    let rows = [];
    try {
      g.run(`window.LEARN=[];window.SIM_SEED=${j.seed}`);
      await g.run(`runSimulation(${JSON.stringify(j.a)},${JSON.stringify(j.b)},1,${j.lvl},null,${j.lvl})`);
      rows = g.run(`(()=>{const ps=[...new Set(LEARN.map(r=>r.p))];const w=ps.find(p=>p.score>=8);if(!w)return [];return LEARN.map(r=>[...r.f,r.p===w?1:0]);})()`);
      rows = JSON.parse(JSON.stringify(rows));
    } catch (e) { rows = []; }
    parentPort.postMessage({ id: j.id, rows });
  });
} else {
  const GAMES = Number(process.argv[2] || 2000), LVL = Number(process.env.RB_AUDIT_LVL || 3);
  const JOBS = Number(process.env.RB_JOBS || Math.max(1, os.cpus().length - 1));
  const t0 = Date.now();
  const workers = Array.from({ length: JOBS }, (_, i) => new Worker(new URL(import.meta.url), { workerData: { list: i === 0 } }));
  const decks = await new Promise(ok => workers[0].once("message", m => ok(m.decks)));
  const jobs = Array.from({ length: GAMES }, (_, id) => ({ id, a: decks[(id * 7) % decks.length], b: decks[(id * 13 + 5) % decks.length], seed: 777 + id * 7919, lvl: LVL }));
  const byGame = new Array(GAMES);
  let next = 0, done = 0, lastPct = 0;
  await new Promise(finish => {
    const feed = w => w.postMessage(next < jobs.length ? jobs[next++] : null);
    for (const w of workers) {
      w.on("message", m => {
        if (m.decks) return;
        byGame[m.id] = m.rows; done++;
        const pct = Math.floor(10 * done / GAMES) * 10;
        if (pct > lastPct) { lastPct = pct; process.stderr.write(`  ${pct} % (${Math.round((Date.now() - t0) / 1000)} s)\n`); }
        if (done === GAMES) finish();
        feed(w);
      });
      feed(w);
    }
  });
  // apprentissage sur 80 % des parties, contrôle sur les 20 % restantes (parties entières, jamais coupées)
  const train = [], test = [];
  byGame.forEach((rows, i) => (i % 5 === 4 ? test : train).push(...(rows || [])));
  const D = FEATS.length;
  const sig = z => 1 / (1 + Math.exp(-z));
  const pred = (w, r) => sig(w[D] + r.slice(0, D).reduce((s, x, i) => s + x * w[i], 0));
  // méthode de Newton (quelques itérations suffisent), avec un léger frein sur les poids
  const w = new Array(D + 1).fill(0), X = r => [...r.slice(0, D), 1];
  for (let it = 0; it < 12; it++) {
    const H = Array.from({ length: D + 1 }, () => new Array(D + 1).fill(0)), gr = new Array(D + 1).fill(0);
    for (const r of train) { const x = X(r), p = pred(w, r), e = p - r[D], v = p * (1 - p);
      for (let i = 0; i <= D; i++) { gr[i] += e * x[i]; for (let k = 0; k <= D; k++) H[i][k] += v * x[i] * x[k]; } }
    for (let i = 0; i < D; i++) { H[i][i] += 1; gr[i] += w[i]; }
    // résoudre H·d = gr (Gauss)
    const M = H.map((row, i) => [...row, gr[i]]), n = D + 1;
    for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[m][c])) m = r; [M[c], M[m]] = [M[m], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    for (let i = 0; i < n; i++) w[i] -= M[i][n] / M[i][i];
  }
  const acc = rs => rs.length ? rs.filter(r => (pred(w, r) > 0.5) === (r[D] === 1)).length / rs.length : 0;
  const ll = rs => -rs.reduce((s, r) => { const p = Math.min(1 - 1e-9, Math.max(1e-9, pred(w, r))); return s + (r[D] ? Math.log(p) : Math.log(1 - p)); }, 0) / rs.length;
  console.log(`${GAMES} parties, ${train.length} positions d'apprentissage, ${test.length} de contrôle (${Math.round((Date.now() - t0) / 1000)} s)`);
  FEATS.forEach((f, i) => console.log(f.padEnd(32), w[i].toFixed(3)));
  console.log("constante".padEnd(32), w[D].toFixed(3));
  console.log(`bonne prédiction du gagnant : ${Math.round(100 * acc(test))} % (contrôle), perte ${ll(test).toFixed(3)}`);
  console.log("EXP_W=" + JSON.stringify(w.slice(0, D).map(x => +x.toFixed(3))));
  process.exit(0);
}
