/* Champ de bataille et base : unités à la taille de la place libre, ligne de duel, « Marqué ce tour ».
   Ne touche ni au moteur ni aux règles : relit le plateau après chaque rendu et habille ce qui existe.
   Trois temps pour ne calculer la mise en page qu'une fois : habiller, puis mesurer, puis poser les tailles. */
(function () {
  "use strict";
  const RATIO = 0.80;            // largeur / hauteur d'une unité
  const el = (t, c, h) => { const e = document.createElement(t); e.className = c; if (h != null) e.innerHTML = h; return e; };

  /* Plus grande taille qui fait tenir n unités dans une rangée W × H (1 à 3 lignes). */
  function size(n, W, H, gap, maxW, ratio) {
    let best = 0;
    for (let rows = 1; rows <= 3; rows++) {
      const cols = Math.ceil(n / rows);
      best = Math.max(best, Math.min(maxW, (W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows * ratio));
    }
    return Math.floor(best);
  }

  const mark = (who, txt) => { const e = el("span", "cb-done " + who, txt); e.title = txt; return e; };

  function dressUnit(btn, inCombat) {
    if (btn.querySelector(".cb-life")) return;
    btn.parentElement.querySelectorAll(".ubtn").forEach(x => { if (!x.title) x.title = x.textContent; });   // libellé long : coupé à 2 lignes, complet au survol
    const L = locate(+btn.dataset.u); if (!L) return; const u = L.u;
    const m = might(u, isAttacking(u));
    // mots-clés en pastilles ; « Prête » / « Épuisée » se voient sur la carte, le texte reste pour les lecteurs d'écran
    const tags = btn.querySelector(".tags");
    if (tags) {
      const list = tags.textContent.split(" · ").filter(x => !/^(Prête|Épuisée|Ready|Exhausted)$/i.test(x.trim()));
      tags.classList.add("cb-sr");
      if (list.length) btn.append(el("span", "cb-kw", list.slice(0, 3).map(x => `<b>${x}</b>`).join("")));
    }
    if (!u.ready && !inCombat) btn.append(el("span", "cb-ex", tl("Épuisée", "Exhausted")));
    btn.append(el("span", "cb-life", u.dmg > 0 ? `<i style="width:${Math.max(0, 100 - 100 * u.dmg / Math.max(1, m))}%"></i>` : ""));
    btn.classList.toggle("cb-hurt", u.dmg > 0);
  }

  function dress() {
    if (typeof G === "undefined" || !G || (typeof SIM !== "undefined" && SIM) || !document.body.classList.contains("arena")) return;
    const root = document.getElementById("bfs"); if (!root) return;
    root.classList.add("cb"); const jobs = [], effets = [];
    const mob = document.body.classList.contains("marena"), ratio = mob ? 0.92 : RATIO;   // presque carré sur téléphone : la hauteur y est rare
    const picked = [...G.sel].map(id => locate(id)).filter(Boolean);
    root.querySelectorAll(":scope > .bf").forEach((sec, i) => {
      const bf = G.bfs[i]; if (!bf) return;
      const inCombat = !!G.combat && G.combat.b === i;
      // duel : une seule ligne, la barre montre le rapport de Might
      const pow = side => bf.units.filter(u => u.owner === side).reduce((n, u) => n + (u.stun && inCombat ? 0 : might(u, isAttacking(u))), 0);
      const o = pow("O"), p = pow("P"), can = !!sec.querySelector(".btn.dest.show");
      const plus = can ? picked.filter(L => L.bf !== i).reduce((n, L) => n + might(L.u, true), 0) : 0;
      const bar = sec.querySelector(".rfpow");
      if (bar) {
        const T = o + p + plus;
        bar.innerHTML = `<span class="op" aria-label="${tl("Might adverse", "Opponent's Might")}">${o}</span><i class="cb-bar${T ? "" : " cb-none"}"><u style="flex:${o || 0.0001}"></u><s style="flex:${p || 0.0001}"></s>${plus ? `<em style="flex:${plus}"></em>` : ""}</i><span class="me" aria-label="${tl("Ta Might", "Your Might")}">${p}${plus ? `<small>+${plus}</small>` : ""}</span>`;
      }
      // déjà marqué ce tour-ci : l'information qui décide du 8e point
      const who = G.P.scored.has(i) ? "P" : G.O.scored.has(i) ? "O" : "";
      const head = sec.querySelector(".bfhead");
      if (who && head && !head.querySelector(".cb-done")) (head.querySelector(".ctrl") || head).insertAdjacentElement("beforebegin", mark(who, who === "P" ? tl("✓ Marqué ce tour", "✓ Scored this turn") : tl("✓ Marqué par l'adversaire", "✓ Scored by the opponent")));
      const eff = sec.querySelector(".bfeff"); if (eff) effets.push(eff);
      // taille des unités
      sec.querySelectorAll(":scope > .lane").forEach(lane => {
        const us = [...lane.querySelectorAll(":scope > .unitwrap")].filter(w => w.offsetParent !== null || getComputedStyle(w).display !== "none");
        lane.classList.toggle("cb-empty", !us.length);
        us.forEach(w => { const b = w.querySelector(".unit[data-u]"); if (b) dressUnit(b, inCombat); });
        jobs.push({ lane, n: us.length, fit: (W, H, gap) => Math.max(mob ? 28 : 40, size(us.length, W, H, gap, mob ? 92 : 150, ratio)) });
      });
    });
    /* la base : mêmes unités, sur toute la hauteur de la rangée */
    document.querySelectorAll("#arena .az.base").forEach(az => {
      az.classList.add("cb");
      const lane = az.querySelector(".lane"); if (!lane) return;
      const mine = lane.id === "pbase", us = [...lane.querySelectorAll(":scope > .unitwrap")].filter(w => getComputedStyle(w).display !== "none");
      az.classList.toggle("cb-pill", !!az.querySelector("#gearpill"));
      us.forEach(w => {
        const b = w.querySelector(".unit[data-u]"); if (!b) return; dressUnit(b, false);
        const L = locate(+b.dataset.u); b.classList.toggle("cb-go", mine && !!L && L.u.ready && !L.u.noMove && G.active === "P" && !G.combat && !G.over);
      });
      jobs.push({ lane, n: us.length, fit: (W, H, gap) => mob ? Math.floor(Math.max(42, Math.min(H * ratio, (W - gap * (us.length - 1)) / us.length))) : Math.max(40, size(us.length, W, H, gap, 130, ratio)) });
    });
    jobs.forEach(j => {
      const cs = getComputedStyle(j.lane), px = k => parseFloat(cs[k]) || 0;
      j.w = j.n ? j.fit(j.lane.clientWidth - px("paddingLeft") - px("paddingRight") - 1, j.lane.clientHeight - px("paddingTop") - px("paddingBottom"), px("columnGap")) : 0;
    });
    // effet du champ coupé faute de place : texte complet au survol
    const coupes = effets.map(e => e.scrollWidth > e.clientWidth + 1);
    effets.forEach((e, i) => { if (coupes[i]) e.title = e.textContent.trim(); });
    jobs.forEach(({ lane, w }) => {
      lane.style.setProperty("--uw", w + "px"); lane.style.setProperty("--uh", Math.round(w / ratio) + "px");
      lane.classList.toggle("cb-small", w > 0 && w < 66); lane.classList.toggle("cb-tiny", w > 0 && w < 44);
    });
  }

  const A = "body.arena:not(.th-grim) #bfs.cb .bf";
  const B = "body.arena:not(.th-grim) #arena .az.base.cb";
  const U = "body.arena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb)";
  const st = document.createElement("style");
  st.textContent = `
${A}{display:flex!important;flex-direction:column!important;gap:6px!important;padding:10px 12px!important;min-height:0!important;overflow:hidden}
${U} .cb-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* illustration du champ : on cadre sur le dessin, sans le nom imprimé */
${A} .bfart{max-height:none!important}
${A} .bfart img{opacity:.78!important;transform:scale(2.3)!important;transform-origin:50% 37%!important}
${A} .bfart::after{background:linear-gradient(180deg,rgba(12,13,20,.82) 0,rgba(12,13,20,.38) 26%,rgba(12,13,20,.3) 60%,rgba(12,13,20,.62) 100%)!important}
/* en-tête */
${A} .bfhead{flex:0 0 auto!important;min-height:0!important;align-items:flex-start!important;gap:8px}
${A} .bfhead{display:flex!important;flex-wrap:wrap!important;gap:3px 8px!important}
${A} .bfhead>div{display:contents!important}
${A} .bfname{flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${A} .bfeff{order:9;flex:1 1 100%}
${A} .bfeff{text-shadow:0 1px 3px #000}
${A} .cb-done{flex:none;font-size:11px;font-weight:800;padding:5px 9px;border-radius:99px;background:rgba(12,13,20,.82);border:1px solid var(--gold);color:var(--gold);white-space:nowrap}
${A} .cb-done.O{border-color:#e39a5a;color:#e39a5a}
/* rangées : elles se partagent toute la hauteur libre */
${A} .lane{zoom:1!important;flex:1 1 0!important;min-height:0!important;display:flex!important;flex-wrap:wrap!important;justify-content:center!important;align-content:center!important;align-items:center!important;gap:10px!important;padding:4px 6px!important;background:none!important;border-radius:12px!important}
${A} .lane>.sum{display:none!important}
${A} .lane.cb-empty>.sum{display:block!important;width:auto!important;font-size:12px!important;color:rgba(255,255,255,.55)!important;text-shadow:0 1px 3px #000}
${A}.ctrl-P{background-color:#1d1a12!important}
@media(hover:hover){body.cb-nozoom #cardzoom{display:none!important}}
/* unités */
${U} .lane>.unitwrap,${U} .lane .unit{zoom:1!important;flex:0 0 auto!important;width:var(--uw)!important;height:var(--uh)!important;min-height:0!important}
${U} .lane .unit{border:2px solid rgba(255,255,255,.16)!important;border-radius:11px!important;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.55);background:#14151f!important;padding:0!important;opacity:1!important}
${U} .lane.me .unit{border-color:rgba(217,180,95,.75)!important}
${U} .lane.op .unit{border-color:rgba(227,120,80,.75)!important}
${U} .lane .unit.img>.art{opacity:1!important;inset:auto!important;left:-15%!important;top:-13%!important;width:130%!important;height:auto!important;max-width:none!important;aspect-ratio:744/1039;object-fit:fill!important}
${U} .lane .unit.img::after{background:linear-gradient(180deg,rgba(8,6,18,0) 48%,rgba(8,6,18,.94) 76%)!important}
${U} .lane .unit .n{position:absolute!important;left:7px;right:calc(var(--uw)*.24);bottom:8px;font-size:clamp(9px,calc(var(--uw)*.105),14px)!important;line-height:1.12!important;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
${U} .lane .unit .m{right:8px!important;bottom:7px!important;background:none!important;color:#fff;font-size:clamp(14px,calc(var(--uw)*.17),22px)!important;line-height:1!important;text-shadow:0 1px 3px #000,0 0 6px #000!important}
${U} .lane .unit .m.up{color:#5fe09b}
${U} .lane .unit .m.down{color:#ff8a7e}
${U} .lane .unit .dmg{left:auto!important;right:5px!important;bottom:calc(12px + var(--uw)*.24)!important;font-size:clamp(9px,calc(var(--uw)*.1),12px)!important;padding:2px 6px!important}
${U} .cb-life{position:absolute!important;left:0;right:0;bottom:0;height:4px;z-index:2!important;background:none}
${U} .cb-hurt .cb-life{background:#5a1712}
${U} .cb-life i{display:block;height:100%;background:#54c98a}
${U} .cb-kw{position:absolute!important;left:5px;top:5px;display:flex;flex-direction:column;align-items:flex-start;gap:3px;z-index:2!important}
${U} .cb-kw b{font-size:clamp(9px,calc(var(--uw)*.09),12px);line-height:1;padding:3px 6px;border-radius:6px;background:rgba(12,10,24,.86);color:#fff;text-shadow:none}
${U} .rb-gearbadge2{top:auto!important;left:5px!important;bottom:calc(12px + var(--uw)*.24)!important;inset:auto auto calc(12px + var(--uw)*.24) 5px!important}
${U} .unit.rb-geared{overflow:hidden!important}
/* épuisée : la carte reste lisible, elle se penche et perd ses couleurs */
${U} .lane .unit.ex{transform:rotate(-5deg) scale(.93)!important}
${U} .lane .unit.ex>.art{filter:grayscale(.75) brightness(.72)}
${U} .cb-ex{position:absolute!important;left:0;right:0;top:36%;text-align:center;font-size:clamp(9px,calc(var(--uw)*.1),13px);font-weight:800;letter-spacing:.04em;color:#fff;z-index:2!important}
${U} .cb-small .cb-ex,${U} .cb-small .cb-kw b:nth-child(n+2){display:none}
${U} .cb-small .n{display:none!important}
${A}.combat .lane .unit.ex{transform:none!important}
${A}.combat .lane .unit.ex>.art{filter:none}
${U} .lane .unit.sel{outline:3px solid var(--gold)!important;outline-offset:2px}
${U} .lane .unit .rb-stackn{top:3px!important;right:3px!important}
/* boutons de capacité : posés sur la carte, au-dessus du nom */
${U} .lane>.unitwrap{position:relative!important;display:flex!important;flex-direction:column!important;justify-content:flex-end!important;align-items:stretch!important;gap:2px!important;padding:0 4px calc(var(--uw)*.36)!important;box-sizing:border-box!important}
${U} .lane>.unitwrap.rb-dup{display:none!important}
${U} .lane>.unitwrap>.unit{position:absolute!important;inset:0!important;box-sizing:border-box!important}
${U} .lane>.unitwrap>.ubtn{position:relative;z-index:4;margin:0!important;max-width:100%;font-size:clamp(9px,calc(var(--uw)*.1),12px)!important;line-height:1.1!important;padding:3px 4px!important;text-align:center;white-space:normal;overflow:hidden;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;flex:none}
${U} .cb-small>.unitwrap>.ubtn{position:absolute!important;left:3px;bottom:3px;width:20px!important;height:20px!important;min-height:0!important;padding:0!important;border-radius:50%!important;font-size:0!important;display:grid!important;place-items:center;overflow:visible!important;background:#1a1527!important;border:1.5px solid var(--gold)!important}
${U} .cb-small>.unitwrap>.ubtn::before{content:"⚡";font-size:11px;line-height:1}
${U} .cb-small>.unitwrap>.ubtn~.ubtn{left:25px}
/* base */
${B}{padding:5px 6px 5px 22px!important}
${B}>.azl{left:5px!important;top:8px!important;writing-mode:vertical-rl;transform:rotate(180deg)}
${B} .azb{height:100%;flex:1 1 auto;overflow:visible!important;align-content:stretch!important}
${B} .lane{zoom:1!important;height:100%!important;min-height:0!important;align-items:center!important;align-content:center!important;gap:8px!important;padding:2px 3px!important;overflow:visible!important}
${B} .lane .unit.ex{transform:rotate(-4deg) scale(.93)!important}
${B} .lane .unit.sel{outline-offset:-1px!important;transform:none!important;box-shadow:0 0 16px rgba(217,180,95,.8)!important}
${B} .unit.cb-go{border-color:var(--gold)!important;box-shadow:0 0 10px rgba(217,180,95,.5),0 5px 12px rgba(0,0,0,.5)!important}
${B}.cb-pill .lane{margin-right:calc(var(--gw,0px) + 122px)!important}
${B}:has(#toBase.show) #gearpill{display:none!important}
${B} #toBase.show{position:absolute!important;left:26px;right:8px;bottom:6px;z-index:7;width:auto!important;margin:0!important;display:flex!important;justify-content:center;align-items:center;gap:8px;padding:8px!important;background:rgba(18,16,10,.94)!important;border:2px solid var(--gold)!important;color:var(--gold)!important;border-radius:10px;font-weight:700}
/* duel */
${A} .rfpow{flex:0 0 auto!important;display:flex!important;align-items:center;gap:0!important;margin:0!important;padding:0!important;background:none!important;height:34px}
${A} .rfpow>span{min-width:46px;height:34px;padding:0 10px;display:flex;align-items:center;justify-content:center;gap:4px;border-radius:9px;font-size:20px!important;font-weight:800;color:#14121c!important;z-index:2}
${A} .rfpow>.op{background:#e8875a}${A} .rfpow>.me{background:var(--gold)}
${A} .rfpow small{font-size:15px;color:#0d5a30}
${A} .rfpow .cb-bar{flex:1 1 auto;height:10px;margin:0 -4px;display:flex;background:#23243a;font-style:normal}
${A} .cb-bar u{background:#e8875a;transition:flex .35s}${A} .cb-bar s{background:var(--gold);transition:flex .35s}
${A} .cb-bar em{background:repeating-linear-gradient(90deg,#54c98a 0 8px,#2f7d54 8px 14px)}
${A} .cb-bar.cb-none u,${A} .cb-bar.cb-none s{opacity:0}
${A}:is(.combat,.fxclash) .rfpow::after{display:none!important}
${A}:is(.combat,.fxclash) .rfpow::before{font-size:24px!important}
${A}.combat .bfart::after{background:linear-gradient(180deg,rgba(12,13,20,.82) 0,rgba(70,14,12,.42) 40%,rgba(70,14,12,.5) 100%)!important}
/* envoyer ici : par-dessus la rangée, le plateau ne bouge plus */
${A} .btn.dest{display:none!important}
${A} .btn.dest.show{display:flex!important;align-items:center;justify-content:center;gap:8px;position:absolute!important;left:12px;right:12px;bottom:10px;z-index:5!important;padding:10px!important;background:rgba(18,16,10,.92)!important;border:2px solid var(--gold)!important;border-radius:11px}
${A}:has(.btn.dest.show){box-shadow:0 0 0 2px var(--gold) inset,0 0 26px rgba(217,180,95,.35)!important}
/* carte cachée : une vraie carte posée dans un coin */
@media(min-width:701px){
 ${A} .facedown{flex:0 0 auto!important;display:flex!important;align-items:center;gap:8px;margin:0!important;padding:4px 10px 4px 5px!important;min-height:0!important;width:fit-content!important;max-width:100%;background:rgba(38,26,68,.9)!important;border:1.5px dashed #a78bfa!important;border-radius:9px;font-size:0!important}
 ${A} .facedown b{font-size:12px}
 ${A} .facedown .cardback{width:22px!important;height:31px!important}
}
/* étiquette « COMBAT » : à cheval sur la ligne de duel, elle ne cache plus « Contrôlé par » */
${A}.combat .bfhead .ctrl{margin-right:92px}
/* petites unités : la Might reste lisible */
${U} .cb-small .unit .m{font-size:14px!important;right:5px!important;bottom:6px!important}
${U} .cb-small .cb-kw{left:2px;top:2px}
${U} .cb-small .cb-kw b{font-size:8px!important;padding:2px 4px;border-radius:5px}
${U} .lane .unit .dmg{white-space:nowrap}
${U} .cb-tiny .cb-kw{display:none!important}
${U} .cb-small .unit .dmg{right:2px!important;left:auto!important;top:17px!important;bottom:auto!important;font-size:9px!important;padding:2px 4px!important}
${U} .cb-tiny .unit .dmg{top:1px!important;right:1px!important;font-size:8px!important;line-height:1.1!important;padding:1px 3px!important}
/* téléphone */
body.arena.marena:not(.th-grim) #bfs.cb .bf{padding:0!important;gap:2px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .lane{gap:5px!important;padding:3px 4px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .rfpow{height:22px;margin:0 5px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .rfpow>span{min-width:28px;height:22px;font-size:14px!important;padding:0 6px;border-radius:7px}
body.arena.marena:not(.th-grim) #bfs.cb .bf .rfpow small{font-size:11px}
body.arena.marena:not(.th-grim) #bfs.cb .bf .cb-done{font-size:0;padding:0;border:0;background:none}
body.arena.marena:not(.th-grim) #bfs.cb .bf .cb-done::before{content:"✓";display:grid;place-items:center;width:15px;height:15px;border-radius:99px;background:var(--gold);color:#14121c;font-size:10px;font-weight:900}
body.arena.marena:not(.th-grim) #bfs.cb .bf .cb-done.O::before{background:#e8875a}
body.arena.marena:not(.th-grim) #bfs.cb .bf .bfhead{flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;padding:4px 7px 0!important;gap:5px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .bfname{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* contrôle : le contour du champ + une pastille de couleur, le texte reste pour les lecteurs d'écran */
body.arena.marena:not(.th-grim) #bfs.cb .bf .bfhead .ctrl{font-size:0!important;width:11px;height:11px;padding:0!important;margin:0!important;border-radius:99px;flex:none;align-self:center!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .bfhead .ctrl.N{background:#5a5c70}
body.arena.marena:not(.th-grim) #bfs.cb .bf .facedown{width:22px!important;height:30px!important;top:3px!important;right:4px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .facedown.rhid2{right:29px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf:has(.facedown) .bfhead{padding-right:31px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf:has(.facedown.rhid2) .bfhead{padding-right:56px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf.combat .bfhead .ctrl{display:none!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .lane.cb-empty>.sum{font-size:0!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf.combat::after{font-size:8px;padding:2px 6px;letter-spacing:.08em}
/* base : la pastille « Équiper » ne recouvre plus les unités, et la rangée gagne un peu de hauteur */
body.arena.marena:not(.th-grim) .arow.me{grid-template-rows:62px 66px!important}
${B.replace("body.arena", "body.arena.marena")}{padding:2px 4px!important}
${B.replace("body.arena", "body.arena.marena")} #toBase.show{left:4px;right:4px;bottom:3px;padding:5px!important;font-size:12px!important}
${B.replace("body.arena", "body.arena.marena")} .lane{gap:4px!important;padding:1px 2px!important;overflow:auto hidden!important}
${B.replace("body.arena", "body.arena.marena")} .lane>.unitwrap{zoom:1!important}
${B.replace("body.arena", "body.arena.marena")}.cb-pill .lane{margin-right:52px!important}
body.arena.marena:not(.th-grim) .az.base.cb #gearpill>span:last-child{font-size:0!important}
body.arena.marena:not(.th-grim) .az.base.cb #gearpill b{font-size:13px!important}
/* la zone adverse se tasse un peu : ces pixels vont aux champs */
body.arena.marena:not(.th-grim) .arow.op{grid-template-rows:52px 48px!important}
/* téléphone : badges et capacités à la taille des cartes */
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane .unit .rb-gearbadge2{font-size:9px!important;padding:1px 3px!important;border-width:1px!important;left:2px!important;top:2px!important;bottom:auto!important}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane .unit .rb-gearbadge2 svg{width:8px!important;height:8px!important}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane .unit .rb-stackn{font-size:11px!important;min-width:20px!important;height:20px!important;padding:0 3px!important;border-radius:10px!important;border-width:1px!important}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane>.unitwrap>.ubtn{position:absolute!important;left:2px;bottom:2px;width:22px!important;height:22px!important;min-height:0!important;padding:0!important;border-radius:50%!important;font-size:0!important;display:grid!important;place-items:center;overflow:visible!important;background:#1a1527!important;border:1.5px solid var(--gold)!important}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane>.unitwrap>.ubtn::before{content:"⚡";font-size:12px;line-height:1}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane>.unitwrap>.ubtn::after{content:"";position:absolute;inset:-6px}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane>.unitwrap>.ubtn~.ubtn{left:26px}
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane .unit:has(.rb-gearbadge2) .cb-kw{display:none!important}
.cb-bulle{position:fixed;left:12px;right:12px;z-index:60;display:flex;gap:8px;padding:8px;border-radius:14px;background:#16121e;border:2px solid var(--gold,#d9b45f);box-shadow:0 10px 30px #000c}
.cb-bulle button{min-height:48px;border-radius:10px;border:0;font:700 15px/1.25 inherit;font-family:inherit;padding:8px 12px;background:var(--gold,#d9b45f);color:#1a1206}
.cb-bulle button:first-child{flex:1;text-align:left}.cb-bulle button:last-child{background:#2b2536;color:#fff;width:48px}
/* téléphone : chiffres à la taille d'origine du site, dans le coin */
body.arena.marena:not(.th-grim) :is(#bfs.cb .bf,.az.base.cb) .lane .unit .m{font-size:12px!important;right:4px!important;bottom:4px!important}
body.arena.marena:not(.th-grim) .arow.op .az.pile .azb{flex-wrap:nowrap!important;gap:1px!important;justify-content:center}
body.arena.marena:not(.th-grim) .arow.op .az.pile .azb>:first-child{width:20px!important;height:28px!important;min-height:0!important;flex:none!important}
body.arena.marena:not(.th-grim) .arow.op .az.pile em{font-size:11px!important;line-height:1!important}
body.arena.marena:not(.th-grim) .arow.op .az.leg .pill.xp{font-size:9px!important;padding:1px 5px!important;bottom:22px!important}
body.arena.marena:not(.th-grim) .arow.op .rune{width:16px!important;height:22px!important}
body.arena.marena:not(.th-grim) #bfs.cb .bf .btn.dest.show{left:6px;right:6px;bottom:6px;font-size:12px!important}
/* sur un écran bas, la page ne déborde pas : ce sont les marges et la ligne de duel qui se tassent */
@media(min-width:701px) and (max-height:800px){
 body.rbfit.arena:not(.athome):not(.th-grim) #bfs.cb{min-height:230px!important}
 ${A}{padding:6px 10px!important;gap:3px!important}
 ${A} .lane{padding:2px 4px!important}
 ${A} .rfpow,${A} .rfpow>span{height:24px}
 ${A} .rfpow>span{font-size:16px!important}
 ${A} .bfeff{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
}
@media(min-width:701px) and (max-width:1350px){
 ${A} .cb-done{font-size:0;padding:0;width:22px;height:22px;display:grid;place-items:center}
 ${A} .cb-done::before{content:"✓";font-size:13px}
}
@media(prefers-reduced-motion:reduce){${A} .cb-bar *{transition:none}}
`;
  document.head.append(st);
  const run = () => { try { dress(); } catch (e) { console.warn("champ_bataille", e); } };
  if (typeof VIEW !== "undefined" && VIEW.layer) {
    VIEW.layer("render", { id: "champ_bataille:1", order: 970, file: "legacy/champ_bataille.js", note: "unités à la taille du champ, duel, déjà marqué" }, r => function () { const x = r.apply(this, arguments); run(); return x; });
  }
  // après un clic, la grande carte du survol se retire jusqu'à ce que la souris bouge vraiment : elle ne cache plus les champs ni le combat
  let from = null;
  addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; document.body.classList.add("cb-nozoom"); }, true);
  addEventListener("pointermove", e => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 40) { from = null; document.body.classList.remove("cb-nozoom"); } }, true);
  // téléphone et petites cartes : ⚡ sur la carte ; 1er appui = le texte complet de la capacité, 2e appui (sur ce texte) = on l'utilise
  let bulle = null, passe = false;
  const ferme = () => { if (bulle) bulle.remove(); bulle = null; };
  addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".cb .unitwrap>.ubtn");
    if (passe || !b || !(document.body.classList.contains("marena") || b.closest(".cb-small")) || document.body.classList.contains("th-grim")) return;
    e.preventDefault(); e.stopImmediatePropagation(); ferme();
    const r = b.getBoundingClientRect();
    bulle = el("div", "cb-bulle"); const go = document.createElement("button"), non = document.createElement("button");
    go.textContent = "⚡ " + b.textContent; non.textContent = "✕"; non.setAttribute("aria-label", tl("Fermer", "Close"));
    go.onclick = () => { ferme(); if (!b.isConnected || b.disabled) return; passe = true; try { b.click(); } finally { passe = false; } };
    non.onclick = ferme; bulle.append(go, non); document.body.append(bulle);
    bulle.style.top = Math.max(8, r.top - bulle.offsetHeight - 8) + "px";
  }, true);
  addEventListener("pointerdown", e => { if (bulle && !bulle.contains(e.target)) ferme(); }, true);
  // la place change sans nouveau rendu (fenêtre, rotation, bandeau, première mise en page) : on recalcule les tailles
  const encore = () => { if (!(window.rbSeq && rbSeq.on())) run(); };   // pas pendant un sort : le plateau garde son état d'avant
  addEventListener("resize", encore);
  let vu = "", attend = 0;
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      if (attend) return;
      attend = requestAnimationFrame(() => {
        attend = 0; const r = document.getElementById("bfs"), k = r ? r.clientWidth + "x" + r.clientHeight : "";
        if (k !== vu) { vu = k; encore(); }
      });
    });
    const b = document.getElementById("bfs"); if (b) ro.observe(b);
  }
  window.champBataille = run; run();
})();
