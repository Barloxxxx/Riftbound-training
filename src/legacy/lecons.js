/* Leçons, nouvelle version : 9 étapes = une animation (apprendre.js) puis un exercice sur le vrai plateau.
   Réutilise le moteur de leçons de tutorial.js (TUL, bulle, projecteur). Textes anglais : data/i18n_apprendre_en.js.
   Nouveau dans une étape : pose = plateau à installer, rate() = message si le joueur s'est trompé, finRate = message s'il finit son tour trop tôt. */
(function () {
  "use strict";
  const T = window.apT, fr = t => T(t).replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");
  const Gn = "Champ du Nord", Gs = "Champ du Sud";
  const bf = (ctrl, ...units) => ({ ctrl, units });
  // plateau : seulement ce qui change
  const pl = x => ({ score: [0, 0], base: [], hand: [], runes: [], runeDeck: ["Or", "Or", "Or", "Or"], deck: ["o139", "o139", "o139", "o139"], ...x, bfs: [{ name: Gn, ...(x.n || bf(null)) }, { name: Gs, ...(x.s || bf(null)) }] });
  const a = (k, b) => G.bfs[b].units.some(u => u.owner === "P" && u.k === k), vivantes = () => unitsOf("P").length, calme = () => !(window.rbSeq && rbSeq.on()) && !G.combat && !G.busy && !G.pay && !G.choose;
  const aMoi = () => G.active === "P" && G.phase === "action" && calme(), choisie = k => [...G.sel].some(id => { const L = locate(id); return L && L.u.k === k; });
  const prete = () => G.P.base.some(u => u.ready), envoi = b => () => { const e = document.querySelector(`[data-dest="${b}"]`); return e && e.offsetParent ? e : null; };
  const bouton = () => [...document.querySelectorAll("button")].find(b => b.offsetParent && /passer la main|résoudre|resolve|pass$/i.test(b.innerText)) || document.querySelector("#phasebar");
  const ADV = "o049", TROIS = "o175", QUATRE = "o219";
  // le tour de l'adversaire est écrit d'avance : il envoie son unité sur un champ
  const attaque = b => async () => { const u = G.O.base.find(x => x.ready); if (u) await moveUnits("O", [u], typeof b === "function" ? b() : b); };

  const L = [
    { id: "a1", title: "Le but du jeu", desc: "Prends un champ, garde-le, marque.", steps: [
      { pose: pl({ base: [QUATRE, TROIS] }), say: "Ton unité est prête, dans ta base. <b>Touche-la.</b>", target: () => unitEl(QUATRE), allow: ["unit:" + QUATRE], check: () => choisie(QUATRE) },
      { say: "Envoie-la sur le <b>Champ du Nord</b>.", target: envoi(0), allow: ["move:0", "unit:" + QUATRE], check: () => a(QUATRE, 0) },
      { say: "<b>Conquête : +1 point !</b> Maintenant, finis ton tour. L'adversaire ne fera rien cette fois.", target: "#endturn", endTurn: true, allow: [], check: () => aMoi() && G.P.score >= 2 },
      { say: "Encore <b>+1</b>, juste parce que tu as <b>gardé</b> ton champ. Envoie ta deuxième unité chercher un autre point.", target: () => unitEl(TROIS), check: () => G.P.score >= 3 && calme(),
        rate: () => a(TROIS, 0) && "Ce champ est déjà à toi : y envoyer une deuxième unité ne rapporte rien de plus. Vise celui qui est libre." },
      { say: "<b>3 points</b> en 2 tours. Le premier à 8 gagne. Tu connais le cœur du jeu !", target: ".scores" }] },

    { id: "a2", title: "Payer avec tes runes", desc: "Deux cartes avec 4 runes, c'est possible.", steps: [
      { pose: pl({ hand: ["star", "o052"], runes: ["F", "F", "Ca", "Ca"], runeDeck: ["Ca", "F"], n: bf("O", ["O", TROIS]) }), say: "Joue <b>tes 2 cartes</b> avec 4 runes. D'abord <b>Falling Star</b> : tes <b>2 rouges</b> suffisent.",
        target: () => document.querySelector(".payrunes") || handEl("star"), check: () => !G.P.hand.includes("star") && calme(),
        rate: () => !G.P.hand.includes("star") && calme() && G.P.runes.filter(r => r.ready).length < 2 && "Falling Star est payée, mais il ne reste plus assez de runes pour Stalwart Poro. Épuise les 2 rouges pour l'énergie, puis recycle ces mêmes rouges." },
      { say: "Il te reste <b>2 runes prêtes</b> : juste assez pour <b>Stalwart Poro</b>.", target: () => document.querySelector(".payrunes") || handEl("o052"), check: () => inBase("o052") && calme() },
      { say: "Deux cartes jouées avec 4 runes. Les 2 rouges sont reparties dans ton paquet : <b>recycler, c'est fort, mais ça se choisit</b>.", target: "#prunes" }] },

    { id: "a3", title: "Ton tour", desc: "Jouer une unité, attendre, puis partir.", steps: [
      { pose: pl({ hand: [TROIS], runes: ["Or", "Or", "Or"], deck: [QUATRE, "o139", "o139"] }), say: "Joue ton unité : elle coûte <b>3 énergies</b>, et tu as 3 runes.", target: () => document.querySelector(".payrunes") || handEl(TROIS), check: () => inBase(TROIS) && calme() },
      { say: "Elle vient d'arriver, donc elle est <b>épuisée</b>. Rien à faire de plus : <b>finis ton tour</b>.", target: "#endturn", endTurn: true, allow: [], check: () => aMoi() && G.P.turns >= 5 },
      { say: "Tout s'est redressé, tu as reçu <b>2 runes</b> et <b>1 carte</b>. Avec 5 runes, joue <b>Vanguard Sergeant</b> et envoie l'unité <b>prête</b> sur un champ.", target: "#pbase",
        check: () => calme() && inBase(QUATRE) && (a(TROIS, 0) || a(TROIS, 1)) },
      { say: "Un tour complet : une carte jouée <b>et</b> un point marqué. Vanguard Sergeant partira au tour suivant.", target: ".scores" }] },

    { id: "a4", title: "Conquérir et tenir", desc: "Deux champs, ou un seul bien gardé ?", steps: [
      { pose: pl({ base: [TROIS, QUATRE], oBase: [ADV], ia: attaque(() => G.bfs.findIndex(b => b.units.some(u => u.k === TROIS))) }), say: "Marque <b>2 points</b> pendant ce tour.", target: "#pbase", check: () => G.P.score >= 2 && calme(),
        rate: () => calme() && G.P.score < 2 && !prete() && "Tes deux unités sont au même endroit : un champ ne donne qu'un point par tour. Sépare-les." },
      { say: "<b>2 points !</b> Mais regarde l'unité à <b>5 Might</b> en face. Finis ton tour.", target: "#endturn", endTurn: true, allow: [], check: () => !!G.combat },
      { say: "Il attaque ton unité à 3 Might. Tu n'as rien à jouer : <b>laisse le combat se faire</b>.", target: bouton, allow: [], check: () => aMoi() && G.P.turns >= 5 },
      { say: "Tu as perdu un champ, et l'adversaire a marqué. Mais l'autre a tenu : <b>+1 pour toi</b>. Deux champs rapportent plus, mais chaque unité est plus seule.", target: "#bfs" }] },

    { id: "a5", title: "Le combat", desc: "Attaquer au bon endroit, avec le bon nombre.", steps: [
      { pose: pl({ base: [QUATRE], n: bf("O", ["O", TROIS]), s: bf("O", ["O", ADV]) }), say: "Tu as <b>4 Might</b>. Choisis le champ que tu peux <b>gagner</b>, et attaque.", target: "#bfs", check: () => calme() && G.bfs[0].ctrl === "P" && a(QUATRE, 0),
        rate: () => calme() && !vivantes() && "5 Might en face : ton unité est détruite, et ses 4 dégâts ne suffisent pas. Compare toujours les deux chiffres avant d'attaquer." },
      { pose: pl({ base: [TROIS, QUATRE], n: bf("P", ["P", "o088"]), s: bf("O", ["O", ADV]), apres() { G.bfs[0].units[0].ready = false; } }), say: "Cette fois, <b>5 Might</b> en face. Seule, aucune de tes unités ne suffit. Prends le <b>Champ du Sud</b>.", target: "#pbase", check: () => calme() && G.bfs[1].ctrl === "P",
        rate: () => calme() && G.bfs[1].ctrl !== "P" && (vivantes() < 3 && "Une seule unité ne suffit pas contre 5 Might. Touche les deux dans ta base, puis envoie-les ensemble." || !prete() && "Elles ne sont plus prêtes et le Sud n'est pas pris. Il faut les envoyer ensemble au Sud.") },
      { say: "Ensemble, elles font <b>7 dégâts</b>. L'adversaire n'en rendait que 5 : tu perds une unité au maximum, et le champ est à toi.", target: "#bfs" }] },

    { id: "a6", title: "Sorts et réactions", desc: "Renverser un combat, puis contrer un sort.", steps: [
      { pose: pl({ base: [QUATRE], hand: ["disc"], runes: ["Ca", "Ca"], s: bf("O", ["O", ADV]) }), say: "4 contre 5, c'est perdu… sauf avec <b>Discipline</b> : <b>+2 Might</b>. Attaque le Sud, et joue-la <b>avant les coups</b>.", target: () => document.querySelector(".payrunes") || (G.combat ? handEl("disc") : unitEl(QUATRE)), check: () => calme() && G.bfs[1].ctrl === "P",
        rate: () => calme() && !vivantes() && "Les coups sont partis sans Discipline. Pendant le combat, joue-la avant de passer la main." },
      { pose: pl({ base: [QUATRE], hand: ["defy"], runes: ["Ca", "Ca"], s: bf("O", ["O", TROIS]), oRunesD: ["F", "F"], oMain: ["hextech"],
          riposte: async () => { const u = G.bfs[1].units.find(x => x.owner === "P"); if (!u || !G.O.hand.includes("hextech")) return false; await playCard("O", "hextech", { from: "hand", T: [u] }); return true; } }),
        say: "Attaque le Sud, puis passe la main. S'il joue un sort, réponds avec <b>Defy</b> : elle le <b>contre</b>.", target: () => document.querySelector("#mbox [data-opt]") || document.querySelector(".payrunes") || (G.combat ? bouton() : unitEl(QUATRE)), check: () => calme() && G.bfs[1].ctrl === "P",
        rate: () => calme() && !vivantes() && "Hextech Ray (3 dégâts) plus le combat (3 dégâts) : trop pour ton unité. Garde Defy pour le moment où il joue son sort." },
      { say: "Son sort est <b>annulé</b>. Garder une Réaction en main, c'est obliger l'adversaire à réfléchir à deux fois.", target: "#bfs" }] },

    { id: "a7", title: "Le dernier point", desc: "7 points. Gagne ce tour-ci.", steps: [
      { pose: pl({ score: [7, 6], base: [TROIS, QUATRE], s: bf("O", ["O", TROIS]) }), say: "<b>7 points.</b> Un seul champ ne suffira pas : trouve comment gagner <b>ce tour-ci</b>.", target: "#pbase", endTurn: true, check: () => G.P.score >= 8,
        finRate: "Pas encore ! Pour le 8e point en attaquant, il faut marquer avec les deux champs dans le même tour.",
        rate: () => calme() && G.P.score < 8 && !prete() && "Il manque un champ. Regarde les Might : laquelle de tes unités bat l'unité à 3, et laquelle suffit pour le champ libre ?" },
      { say: "<b>Gagné !</b> La plus forte au combat, l'autre sur le champ libre : deux Conquêtes dans le même tour, et c'est le 8e point.", target: ".scores" }] },

    { id: "a8", title: "Champion et carte cachée", desc: "Joue ton champion, puis tends un piège.", steps: [
      { pose: pl({ runes: ["Ch", "Ch", "Ch", "Ch", "Ch"], apres() { G.P.champ = "o193"; } }), say: "Ta main est vide, mais ton <b>champion</b> est toujours là. Touche-le et joue-le : 4 énergies et 1 Chaos.", target: () => document.querySelector(".payrunes") || document.querySelector("#champ") || document.querySelector("#legend"), check: () => calme() && unitsOf("P").some(u => u.k === "o193") },
      { pose: pl({ hand: ["switch"], runes: ["Ch"], runeDeck: ["Ch", "Ch"], n: bf("P", ["P", TROIS]), oBase: [ADV], ia: attaque(0) }), say: "Le Nord va être attaqué par <b>5 Might</b>. Touche <b>Switcheroo</b> et <b>cache-la</b> sur le Nord, pour 1 rune.", target: () => document.querySelector(".payrunes") || document.querySelector("#mbox [data-opt]") || handEl("switch"), check: () => calme() && !!G.bfs[0].hidden },
      { say: "Ton piège est en place. L'adversaire ne voit qu'un dos de carte. <b>Finis ton tour.</b>", target: "#endturn", endTurn: true, allow: [], check: () => !!G.combat },
      { say: "Il est tombé dedans ! Touche ta <b>carte cachée</b>, puis choisis <b>les deux unités</b>. Ensuite, laisse le combat se faire.", target: () => G.choose ? null : G.bfs[0].hidden ? document.querySelector("[data-hid]") : bouton(), check: () => aMoi() && G.P.turns >= 5 && G.bfs[0].ctrl === "P",
        rate: () => calme() && G.bfs[0].ctrl !== "P" && "L'attaque est passée. Pendant le combat, révèle ta carte cachée avant de laisser frapper : elle échange les Might." },
      { say: "5 contre 3, mais dans <b>ton</b> sens. Et tu tiens le champ : <b>+1 point</b>.", target: ".scores" }] },

    { id: "a9", title: "Ta première partie", desc: "Bot Facile, decks simples, conseils au début.", partie: true, steps: [{ say: "" }] }
  ];
  LESSONS.splice(0, LESSONS.length, ...L);
  L.forEach(l => { l.title = T(l.title); l.desc = T(l.desc); l.setup = l.steps[0].pose; l.steps.forEach(s => { s.say = fr(s.say); if (s.finRate) s.finRate = fr(s.finRate); }); });

  /* ---------- moteur : plateau par exercice, erreurs expliquées, adversaire écrit d'avance ---------- */
  let POSE = null;
  const etape = () => TUL && G && G.tuto ? LESSONS[TUL.i].steps[TUL.step] : null;
  function installe(i, n) {
    const p = POSE = LESSONS[i].steps[n].pose; TUL = null;
    tuSetup(p); const O = G.O;
    if (p.oRunesD) O.runes = p.oRunesD.map(d => ({ dom: d, ready: true }));
    if (p.oMain) O.hand = [...p.oMain];
    if (p.apres) p.apres();
    TUL = { i, step: n, depart: n }; const v = ANIM; ANIM = "off"; try { render(); } finally { ANIM = v; } tuBubble();
  }
  const _start = startLesson;
  startLesson = function (i) {
    const l = LESSONS[i]; if (!l) return; if (typeof NET !== "undefined" && NET.on) return _start(i);
    if (typeof hideHome === "function") hideHome(); closeModal(); arreteGuide();
    if (l.partie) return partie();
    installe(i, 0); log(tl(`Leçon ${i + 1} : ${l.title}`, `Lesson ${i + 1}: ${l.title}`), "S");
  };
  const _avance = tuAdvance;
  tuAdvance = function () {
    if (!TUL) return; const n = TUL.step + 1, l = LESSONS[TUL.i];
    if (l.steps[n] && l.steps[n].pose) { bravo(() => installe(TUL.i, n)); return; }
    return _avance.apply(this, arguments);
  };
  function bravo(f) { const e = document.createElement("div"); e.className = "lc-bravo"; e.innerHTML = `<b>${fr("Bien joué !")}</b><span>${T("Exercice suivant")}</span>`; document.body.append(e); const i = TUL.i, s = TUL.step; setTimeout(() => { e.remove(); if (TUL && TUL.i === i && TUL.step === s) f(); }, 1500); TUL.pending = true; }
  function rate(msg) {
    if (!TUL || TUL.rate) return; TUL.rate = true; const { i, depart } = TUL;
    openModal(`<h2>${fr("Presque !")}</h2><p>${fr(msg)}</p><div class="b3row"><button class="btn primary" id="lcre">${T("Réessayer")}</button></div>`);
    const f = () => { closeModal(); installe(i, depart || 0); }; document.getElementById("lcre").onclick = f;
  }
  // une erreur doit durer un peu avant d'être annoncée : on laisse finir les animations
  let vue = 0;
  setInterval(() => {
    const st = etape(); document.body.classList.toggle("lc-on", !!st); document.body.classList.toggle("lc-libre", !!(st && st.check && !st.allow)); if (!st) { vue = 0; return; }
    if (TUL.rate && !document.getElementById("modal").classList.contains("show")) { installe(TUL.i, TUL.depart || 0); return; } // fenêtre fermée autrement : on recommence aussi
    if (!st.rate || TUL.rate || TUL.pending) { vue = 0; return; }
    let m = null, ok = false; try { ok = st.check && st.check(); m = !ok && st.rate(); } catch (e) {}
    if (!m) { vue = 0; return; } if (++vue >= 3) { vue = 0; rate(m); }
  }, 350);
  const adv = runAI;
  runAI = async function () {
    if (!etape() || !POSE) return adv.apply(this, arguments);
    const g = G; if (POSE.ia) { render(); await wait(700); await POSE.ia(); }
    if (g !== G || G.over) return;
    endTurn("O"); G.phase = "end"; render(); await wait(250); if (g === G) await startTurn("P");
  };
  RULES.layer("aiCombatResponse", { id: "lecons:1", order: 961, file: "legacy/lecons.js", note: "leçons : la réponse de l'adversaire est écrite d'avance" }, r => async function () {
    if (!etape()) return r.apply(this, arguments); return POSE && POSE.riposte ? POSE.riposte() : false;
  });
  RULES.layer("playerEndTurn", { id: "lecons:2", order: 962, file: "legacy/lecons.js", note: "leçons : finir trop tôt est expliqué" }, r => async function () {
    const st = etape(); if (st && st.finRate && !st.check()) { rate(st.finRate); return; } return r.apply(this, arguments);
  });

  /* ---------- fin de leçon : l'animation suivante ---------- */
  tuDone = function () {
    const i = TUL.i, l = LESSONS[i], s = LESSONS[i + 1]; TU.les = TU.les || {}; TU.les[l.id] = 1; tuSave();
    TUL = null; if (G) { G.tuto = false; G.over = true; G.shownEnd = true; G.replayed = true; } tuBubble();
    openModal(`<h2>${tl(`✓ Étape ${i + 1} réussie`, `✓ Step ${i + 1} complete`)}</h2><p>${tl("La suite\u00a0: ", "Next: ")}<b>${s.title}</b>. ${s.desc}</p><div class="lc-pts">${points(i + 1)}</div><div class="b3row"><button class="btn primary" id="lcs">${T("Continuer ▶")}</button><button class="btn" id="lcp">${T("Voir le parcours")}</button></div>`);
    window.__tuEnd = true;
    document.getElementById("lcs").onclick = () => { window.__tuEnd = false; closeModal(); va(i + 1); };
    document.getElementById("lcp").onclick = () => { window.__tuEnd = false; showTutoHub(); };
  };
  const faite = i => !!(TU.les && TU.les[LESSONS[i].id]);
  const points = n => LESSONS.map((l, k) => `<i class="${faite(k) ? "ok" : k === n ? "on" : ""}"></i>`).join("");
  // une étape : l'animation, puis la leçon
  function va(i) { if (rbApprendre.CH[i]) rbApprendre.ouvre(i, k => startLesson(k)); else startLesson(i); }

  /* ---------- le parcours ---------- */
  // ordre 5 : sous les couches qui ajoutent leurs cartes (couleurs…)
  VIEW.layer("showTutoHub", { id: "lecons:parcours", order: 5, file: "legacy/lecons.js", note: "le parcours en 9 étapes" }, () => function () {
    let n = LESSONS.findIndex((l, i) => !faite(i)); const fini = n < 0; if (fini) n = LESSONS.length - 1;
    openModal(`<h2>${T("Apprendre à jouer")}</h2><p class="sum">${fr(fini ? "Parcours terminé, bravo ! Tu peux refaire une étape quand tu veux." : "9 étapes : une courte animation, puis tu joues.")}</p>
     <button class="btn primary lc-go" id="lcgo">${fr(fini ? "Refaire une partie guidée" : n ? `${T("Continuer")}${tl(" : ", ": ")}${LESSONS[n].title}` : "Commencer")} ▶</button>
     <div class="lc-l">${LESSONS.map((l, i) => `<div class="lc-e ${faite(i) ? "ok" : i === n ? "on" : ""}"><em>${faite(i) ? "✓" : i + 1}</em><div><b>${l.title}</b><span>${fr(l.desc)}</span></div><div class="lc-b">${rbApprendre.CH[i] ? `<button class="btn small" data-lca="${i}" aria-label="${T("Voir l'animation")} : ${l.title}">${T("Voir")}</button>` : ""}<button class="btn small" data-lcl="${i}" aria-label="${T("Jouer")} : ${l.title}">${T("Jouer")}</button></div></div>`).join("")}</div>
     <div class="tuhub"><button class="tucard" id="lcdeck"><span class="tuico"></span><b>${T("Construire un deck")}</b><span class="sum">${T("Une animation courte, puis tu construis ton premier deck, guidé pas à pas.")}</span></button></div>
     <div class="b3row"><button class="btn" id="lcg">${T("Guide des termes")}</button><button class="btn" id="lcf">${T("Fermer")}</button></div>`);
    document.getElementById("lcdeck").onclick = () => showRulesAnim(0);
    const q = i => document.getElementById(i); q("mbox").classList.add("wide");
    q("lcgo").onclick = () => { closeModal(); va(n); }; q("lcg").onclick = showGlossary; q("lcf").onclick = () => closeModal();
    document.querySelectorAll("[data-lca]").forEach(b => b.onclick = () => { closeModal(); va(+b.dataset.lca); });
    document.querySelectorAll("[data-lcl]").forEach(b => b.onclick = () => { closeModal(); startLesson(+b.dataset.lcl); });
  });

  /* ---------- étape 9 : première partie, avec des conseils qui s'effacent ---------- */
  // la partie porte la marque G.guide : elle suit « Annuler » et la reprise après rechargement
  let GUIDEE = null;
  function arreteGuide() { if (GUIDEE) { if (AI_LEVEL === 1) AI_LEVEL = +APP_RUNTIME.storage.getItem("rb_ai_level") || 2; GUIDEE = null; } const e = document.getElementById("lcguide"); if (e) e.remove(); }
  function partie() {
    AI_LEVEL = 1; window.NG_FORCE = { first: "P" }; newGame("train", "train"); G.guide = 1; AI_LEVEL = 1; GUIDEE = { off: false }; conseille();
  }
  // une autre partie remplace la partie guidée : le bot retrouve d'abord son niveau (le défi du jour et les puzzles fixent le leur)
  VIEW.layer("newGame", { id: "lecons:niveau", order: 920, file: "legacy/lecons.js", note: "fin de la partie guidée : niveau du bot rendu" }, r => function () { if (GUIDEE) arreteGuide(); return r.apply(this, arguments); });
  const M = u => might(u), somme = (b, s) => G.bfs[b].units.filter(u => u.owner === s).reduce((n, u) => n + might(u), 0);
  function conseil() {
    const t = G.P.turns, P = G.P;
    if (G.over || G.busy || G.phase === "mulligan" || document.getElementById("modal").classList.contains("show")) return null;
    if (G.combat) { const b = G.combat.b, m = somme(b, "P"), o = somme(b, "O"); if (t > 6) return null; if (!m) return "Tu n'as personne sur ce champ : <b>passe la main</b>."; if (!o) return "Personne en face : <b>passe la main</b>, et le champ est à toi."; return `${tl("Combat : ", "Combat: ")}<b>${m} ${T("contre")} ${o}</b>. ${T(m > o ? "Tu es devant : tu peux laisser frapper." : P.hand.includes("disc") && canPay("P", costOf("disc", "P"), true) ? "Discipline donne +2 Might : est-ce que ça suffit ?" : "Rien à faire de plus : laisse frapper.")}`; }
    if (G.active !== "P" || G.phase !== "action" || t > 6) return null;
    const libre = G.bfs.findIndex(b => !b.units.length), pretes = P.base.filter(u => u.ready);
    const fort = [...pretes].sort((x, y) => M(y) - M(x))[0], cible = fort ? G.bfs.findIndex((b, i) => b.units.some(u => u.owner === "O") && somme(i, "O") < M(fort)) : -1;
    if (P.score === 7) return "<b>7 points !</b> Le dernier : tiens un champ jusqu'à ton prochain tour, ou marque avec les deux ce tour-ci.";
    if (t > 3) return cible >= 0 ? tl(`Regarde <b>${G.bfs[cible].name}</b> : une de tes unités peut gagner ce combat.`, `Look at <b>${G.bfs[cible].name}</b>: one of your units can win that combat.`) : t === 4 ? "Je te laisse décider. Pense à comparer les Might avant d'attaquer." : null;
    if (pretes.length && libre >= 0) return `Un champ est <b>libre</b> : envoie une unité prête, c'est <b>+1 point</b>.`;
    if (cible >= 0) return tl(`<b>${nm(fort.k)}</b> (${M(fort)}) peut battre l'unité adverse sur ${G.bfs[cible].name} (${somme(cible, "O")}).`, `<b>${nm(fort.k)}</b> (${M(fort)}) can beat the enemy unit at ${G.bfs[cible].name} (${somme(cible, "O")}).`);
    const k = P.hand.find(k => C[k].type === "unit" && canPay("P", costOf(k, "P"), false));
    if (k) return tl(`Tu peux jouer <b>${nm(k)}</b> (${C[k].e} énergie${C[k].e > 1 ? "s" : ""}). Elle sera prête au prochain tour.`, `You can play <b>${nm(k)}</b> (${C[k].e} energy). It will be ready next turn.`);
    return P.hand.includes("disc") && canPay("P", costOf("disc", "P"), true) ? "Garde <b>Discipline</b> et 2 runes pour le tour adverse, puis <b>finis ton tour</b>." : "Plus rien à faire ? <b>Finis ton tour</b>. Tes runes se redresseront au prochain.";
  }
  function conseille() {
    if (typeof G === "undefined" || !G || !G.guide) { if (GUIDEE) arreteGuide(); return; }
    if (!GUIDEE) { if (G.over) return; GUIDEE = { off: false }; AI_LEVEL = 1; }
    if (!faite(8) && (G.over || G.P.turns >= 5)) { TU.les = TU.les || {}; TU.les.a9 = 1; tuSave(); }
    let m = null; try { m = GUIDEE.off || G.pay || G.choose ? null : conseil(); } catch (e) {}
    let e = document.getElementById("lcguide"); if (!m) { if (e) e.remove(); if (G.over) arreteGuide(); return; }
    if (!e) { e = document.createElement("div"); e.id = "lcguide"; e.setAttribute("role", "status"); e.innerHTML = `<p></p><button aria-label="${T("Masquer les conseils")}">✕</button>`; e.querySelector("button").onclick = () => { GUIDEE.off = true; e.remove(); }; document.body.append(e); }
    const h = fr(m), p = e.querySelector("p"); if (p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h; }
  }
  setInterval(conseille, 500);
  // l'adversaire joue : on éclaire tout le plateau au lieu de garder le projecteur sur un bouton inactif
  setInterval(() => { try { document.body.classList.toggle('lc-attend', !!(TUL && G && G.active === 'O' && !G.combat && !G.choose)); } catch (e) {} }, 200);
  // téléphone : « Conseillé : 2 touches » ne tient pas au-dessus d'une rune, on garde « 2 touches »
  new MutationObserver(() => { if (innerWidth <= 700) document.querySelectorAll("#mbox .psug").forEach(e => { const t = e.textContent.replace(/^.*?:\s*/, ""); if (t !== e.textContent) e.textContent = t; }); }).observe(document.getElementById("mbox"), { childList: true, subtree: true });
  window.rbLecons = { va, conseil, get guide() { return GUIDEE; } };

  /* ---------- style ---------- */
  const st = document.createElement("style"); st.textContent = `
#tububble #tuprev,.lc-on #tububble .tub .sum{display:none!important}.lc-on:has(#modal.show):not(:has(#payOk,#mbox [data-opt])) #tuspot{opacity:0!important}
body.lc-attend #tuspot{opacity:0!important}@media(max-width:700px){body:has(#tgtbar.show) #combatbox{visibility:hidden}}
.lc-on #tuspot{box-shadow:0 0 0 9999px #05060fa6!important}.lc-libre #tuspot{box-shadow:0 0 18px #ffd87388!important}
.lc-on.rb-modal-open #tububble{padding:8px 14px;text-align:center}.lc-on.rb-modal-open #tububble :is(.tuh,.tub){display:none!important}
@media(min-width:1001px){.lc-on #tububble,.lc-on #tububble.tutop{left:auto!important;right:14px;top:auto!important;bottom:74px!important;transform:none;translate:none;width:min(292px,24vw);text-align:left}
.lc-on.rb-modal-open #tububble{text-align:left;padding:12px 14px}.lc-on.rb-modal-open #tububble :is(.tuh,.tub){display:flex!important}#tububble .tut{font-size:16px}}
.lc-go{display:block;width:100%;min-height:52px;font-size:17px;margin:12px 0}
.lc-l{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.lc-e{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:#ffffff0a;border:1px solid #ffffff1c}
.lc-e em{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;background:#ffffff14}
.lc-e.ok em{background:#1d5a3b;color:#c9ffdf}.lc-e.on{border-color:var(--gold)}.lc-e.on em{background:var(--gold);color:#1a1408}
.lc-e>div:nth-child(2){flex:1;min-width:0}.lc-e b{display:block;font-size:15px}.lc-e span{font-size:13px;opacity:.78}
.lc-b{display:flex;gap:6px}.lc-b .btn{min-height:40px}
.lc-pts{display:flex;gap:6px;margin:4px 0 16px}.lc-pts i{flex:1;height:6px;border-radius:9px;background:#ffffff22}.lc-pts .ok{background:var(--gold)}.lc-pts .on{background:linear-gradient(90deg,var(--gold) 35%,#ffffff22 0)}
.lc-bravo{position:fixed;left:50%;top:44%;translate:-50% -50%;z-index:60;padding:18px 34px;border-radius:18px;background:#101426f2;border:2px solid var(--gold);text-align:center;animation:lcb .35s cubic-bezier(.2,1.5,.4,1)}
.lc-bravo b{display:block;font:700 30px var(--display,serif);color:var(--gold)}@keyframes lcb{from{scale:.6;opacity:0}}
#lcguide{position:fixed;left:50%;translate:-50% 0;bottom:14px;z-index:42;width:min(500px,calc(100vw - 20px));display:flex;gap:10px;align-items:center;padding:10px 8px 10px 16px;border-radius:14px;background:#141830f2;border:1px solid var(--gold);box-shadow:0 8px 26px #000a}
#lcguide p{flex:1;margin:0;font-size:15px;line-height:1.4}#lcguide b{color:var(--gold)}#lcguide button{flex:none;width:40px;height:40px;border:0;background:none;color:inherit;font-size:15px;cursor:pointer;opacity:.7}
/* paiement sur téléphone : tout tient sur un écran, la carte reste visible (toutes les parties, pas seulement les leçons) */
@media(max-width:700px){#mbox:has(#payOk){position:relative}#mbox:has(#payOk) :is(h2,h2+p){padding-right:78px}#mbox:has(#payOk) h2+p{min-height:44px}
#mbox:has(#payOk) .mcardprev{position:absolute;top:14px;right:14px;margin:0;padding:0;width:66px;height:auto}#mbox:has(#payOk) .mcardprev img{width:66px!important;height:auto!important;max-height:none}#mbox:has(#payOk) .mcardprev :is(figcaption,.mfr2){display:none!important}
#mbox:has(#payOk) :is(.runekey2,.paystep .sum,.prune .nx){display:none!important}
#mbox .payrunes{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:14px 6px!important;padding-top:12px}#mbox .payrunes .prune{width:auto!important;min-width:0!important;padding:8px 2px!important}#mbox .payrunes :is(.st,.psug){font-size:11px!important;white-space:nowrap}#mbox .payrunes .psug{letter-spacing:-.3px;max-width:100%;padding:0 3px!important;overflow:hidden}
#mbox>div:has(>#payOk){position:sticky;bottom:-1px;display:flex!important;flex-wrap:wrap;gap:8px;background:#141a2b;padding:10px 0;z-index:3}#mbox #payOk{order:-1;flex:1 0 100%;min-height:48px}#mbox :is(#payAuto,#payCancel){flex:1;min-height:42px}
.lc-on #tububble{display:grid;grid-template-columns:1fr auto;gap:4px 8px;align-items:center;padding:8px 8px 8px 12px;width:calc(100vw - 16px)}#tububble .tuh,#tububble .tub .sum,#tububble #tuprev{display:none!important}#tububble .tut{font-size:15px;line-height:1.32}#tububble .tub{margin:0;gap:2px;flex-wrap:nowrap}#tububble .tub:has(#tunext){grid-column:1/-1}#tububble #tunext{flex:1;min-height:42px}
#tububble :is(#turetry,#tuquit){width:38px;min-width:0;height:40px;padding:0;border:0;background:none}#tububble #tuquit{font-size:0!important}#tububble #tuquit::before{content:"✕";font-size:16px!important}
.lc-on.rb-modal-open #tububble{display:none}}
@media(max-width:1000px){#lcguide{bottom:auto;top:calc(52px + env(safe-area-inset-top))}}
@media(min-width:1001px){#lcguide{left:auto;right:14px;translate:none;bottom:74px;width:min(292px,24vw)}}
@media(max-width:700px){.lc-l{grid-template-columns:1fr}.lc-e{padding:7px 10px}}
@media(prefers-reduced-motion:reduce){.lc-bravo{animation:none}}`;
  document.head.append(st);
})();
