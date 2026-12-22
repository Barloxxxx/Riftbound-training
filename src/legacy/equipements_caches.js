/* Champ de bataille : équipements Deploy et cartes cachées en mini-cartes au bord du champ (elles ne prennent plus de hauteur).
   À charger avec champ_bataille.js. Position 965 : après le rendu, avant le calcul de la taille des unités (970). */
(function () {
  "use strict";
  const st = document.createElement("style"), A = "body.arena:not(.th-grim) #bfs.cb .bf", M = "body.arena.marena:not(.th-grim) #bfs.cb .bf";
  st.textContent = `
${A} .rdeploy{display:contents!important}${A} .rdeploy>.sum{display:none!important}
${A} .cbx,${M} .cbx{position:absolute!important;box-sizing:border-box;right:calc(12px + var(--x)*1px)!important;left:auto!important;width:var(--w)!important;height:var(--h)!important;min-width:0!important;min-height:0!important;max-width:none!important;margin:0!important;padding:0!important;border-radius:7px!important;border:2px solid #e8875a!important;background:#0d0e1a center/cover no-repeat!important;box-shadow:0 3px 10px #000a;z-index:6;overflow:visible!important;font-size:0!important;display:block!important;top:var(--t)!important;bottom:auto!important}
${A} .cbx.cbP{border-color:var(--gold)!important}
${A} .cbx::before{display:none!important}
${A} .cbx>img,${A} .cbx>.cardback{max-width:none!important;max-height:none!important;transform:none!important;object-position:50% 50%!important;position:absolute!important;inset:0;width:100%!important;height:100%!important;object-fit:cover;border:0!important;border-radius:5px!important;margin:0!important}
${A} .cbx.facedown>span:not(.cardback){display:none!important}
${A} .cbx.facedown::after{content:"?";position:absolute;inset:0;display:grid;place-items:center;font:800 calc(var(--h)*.42) var(--display,serif);color:#fff;text-shadow:0 0 6px #000,0 0 12px #7a5cff}
${A} .cbx.cb-jouable{box-shadow:0 0 0 3px #ffd87388,0 0 18px #ffd873!important}
${A} .cbx.ex>img{filter:brightness(.6)}
${A} .cbx .btn{position:absolute;right:calc(100% + 5px);top:50%;translate:0 -50%;width:104px;min-height:32px;white-space:normal;font-size:11px!important;line-height:1.1;padding:4px 6px!important}
/* la 2e carte cachée a déjà sa mini-carte ; Black Market : un dos de carte « +1 » */
${A} .facedown2{display:none!important}
${A} .cbx.btn{position:absolute!important;font-size:0!important;background:#053a5c url("${window.RB_BACK}") center/100% 100% no-repeat!important}
${A} .cbx.btn::after{content:"+1";position:absolute;inset:0;display:grid;place-items:center;border-radius:5px;background:#05060f66;font:800 calc(var(--h)*.36) var(--display,serif);color:#ffe9a8;text-shadow:0 0 6px #000,0 0 10px #000}
${A} .cbx:is(button,[data-zoom]){cursor:pointer}${A} .cbx:hover,${A} .cbx:focus-visible{filter:brightness(1.2)}`;
  document.head.append(st);
  function range() {
    if (typeof G === "undefined" || !G || !document.body.classList.contains("arena")) return;
    const root = document.getElementById("bfs"); if (!root) return;
    const mob = document.body.classList.contains("marena");
    root.querySelectorAll(":scope > .bf").forEach((sec, i) => {
      const bf = G.bfs[i]; if (!bf) return;
      const lanes = { O: sec.querySelector(".lane.op"), P: sec.querySelector(".lane.me") }; if (!lanes.O || !lanes.P) return;
      Object.values(lanes).forEach(l => l.style.removeProperty("padding-right"));
      const list = [], marche = sec.querySelector(".rdeploy>[data-bmkt]");
      if (marche) { list.push([marche, "P"]); marche.classList.add("cb-jouable"); }
      sec.querySelectorAll(".facedown").forEach(b => { const h = b.classList.contains("rhid2") ? bf.hidden2 : bf.hidden; if (h) list.push([b, h.owner]); });
      sec.querySelectorAll(".rdeploy .gchip").forEach(c => list.push([c, c.classList.contains("mine") ? "P" : "O"]));
      if (!list.length) return;
      list.forEach(([e, s]) => {
        const nom = (e.innerText || e.textContent).replace(/\s+/g, " ").trim();
        if (nom) { if (!e.title) e.title = nom; if (!e.getAttribute("aria-label")) e.setAttribute("aria-label", nom); }
        e.classList.add("cbx"); e.classList.toggle("cbP", s === "P");
        // la carte cachée que tu peux révéler maintenant brille
        if (e.classList.contains("facedown")) { let ok = false; try { ok = s === "P" && canFlip(e.classList.contains("rhid2") ? { ...bf, hidden: bf.hidden2 } : bf, "P"); } catch (_) {} e.classList.toggle("cb-jouable", ok); }
        if (e.dataset.gk && !e.querySelector("img") && e.dataset.zoom) e.insertAdjacentHTML("afterbegin", `<img src="${e.dataset.zoom}" alt="">`);
      });
      const h = Math.round(Math.max(mob ? 38 : 40, Math.min(mob ? 42 : 76, sec.clientHeight * .21))), w = Math.round(h / 1.396), res = { O: 0, P: 0 };
      ["O", "P"].forEach(s => {
        const mine = list.filter(x => x[1] === s); let x = 0;
        // téléphone : à partir de 2, elles se chevauchent en éventail pour laisser la place aux unités
        mine.forEach(([e], n) => { const v = { "--w": w + "px", "--h": h + "px", "--x": x }; for (const k in v) e.style.setProperty(k, v[k]); e.style.setProperty("z-index", 30 - n, "important"); e.dataset.cote = s; res[s] = x + w + 6; x += (mob ? 15 : w + 6) + (e.querySelector(".btn") ? 109 : 0); res[s] = Math.max(res[s], mob ? 0 : x); });
      });
      const pad = Math.max(res.O, res.P) + 14;                      // même retrait des deux côtés : les unités restent face à face
      Object.values(lanes).forEach(l => l.style.setProperty("padding-right", pad + "px", "important"));
    });
  }
  // une fois les unités à leur taille : chaque mini-carte se centre dans la rangée de son camp
  function place() {
    document.querySelectorAll("#bfs .cbx").forEach(e => { const sec = e.closest(".bf"), l = sec.querySelector(e.dataset.cote === "P" ? ".lane.me" : ".lane.op").getBoundingClientRect();
      e.style.setProperty("--t", Math.round(l.top - sec.getBoundingClientRect().top - sec.clientTop + (l.height - e.offsetHeight) / 2) + "px"); });
  }
  const run = () => { try { range(); } catch (e) { console.warn("equipements_caches", e); } };
  VIEW.layer("render", { id: "champ_bataille:2", order: 965, file: "legacy/equipements_caches.js", note: "équipements et cartes cachées en mini-cartes au bord du champ" }, r => function () { const x = r.apply(this, arguments); run(); return x; });
  VIEW.layer("render", { id: "champ_bataille:3", order: 975, file: "legacy/equipements_caches.js", note: "place les mini-cartes une fois les unités à leur taille" }, r => function () { const x = r.apply(this, arguments); try { place(); } catch (e) { console.warn("equipements_caches", e); } return x; });
  addEventListener("resize", () => setTimeout(place, 60));
  addEventListener("resize", () => { if (!(window.rbSeq && rbSeq.on())) run(); }, true);
  if (typeof render === "function" && typeof G !== "undefined" && G) render();
})();
