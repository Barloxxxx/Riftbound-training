// Apparences à l'essai (Options) : « Classique » reste l'apparence par défaut.
//   Néon arcanique : verre, lueurs cyan et violet (body.th-neon, ce fichier).
//   Grimoire : pierre, parchemin, sceaux de cire (body.th-grim, voir theme_grimoire.js).
// Le choix est gardé dans le navigateur (rb_theme).
(function(){
  const THEMES=[["classic","Classique","L'apparence actuelle."],["neon","Néon arcanique","Verre, lueurs cyan et violet, combats électriques."],["grim","Grimoire","Pierre, parchemin et sceaux de cire."]];
  const apply=t=>{if(!THEMES.some(x=>x[0]===t))t="classic";THEME=t;document.body.classList.toggle("th-grim",t==="grim");document.body.classList.toggle("th-neon",t==="neon");};
  window.setTheme=function(t){apply(t);try{APP_RUNTIME.storage.setItem("rb_theme",THEME);}catch(e){}};
  try{apply(APP_RUNTIME.storage.getItem("rb_theme")||"classic");}catch(e){apply("classic");}

  const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Oxanium:wght@500;700;800&family=Sora:wght@400;600;700&display=swap";document.head.appendChild(f);
  const N="body.th-neon";
  const st=document.createElement("style");st.id="rb-theme-neon";st.textContent=`
${N}{--bg:#070814;--panel:rgba(20,22,52,.78);--panel2:#1c1f48;--line:#2c3270;--ink:#eef2ff;--muted:#9aa3c7;--gold:#3be3ff;--void:#b05cff;--opp:#ff5c8a;--head:#0a0c22;
  --display:"Oxanium","Sora",system-ui,sans-serif;--body-font:"Sora","Segoe UI",system-ui,sans-serif;--rbn-glass:rgba(20,22,52,.72);--rbn-edge:rgba(120,140,255,.26);--rbn-cyan:#3be3ff;--rbn-vio:#b05cff;
  background:radial-gradient(circle at 12% 0%,rgba(176,92,255,.26),transparent 42%),radial-gradient(circle at 100% 100%,rgba(59,227,255,.16),transparent 46%),
    linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/28px 28px,#070814 fixed!important;
  color:var(--ink);font-family:var(--body-font)}
${N} #home{background:radial-gradient(circle at 12% 0%,rgba(176,92,255,.26),transparent 42%),radial-gradient(circle at 100% 100%,rgba(59,227,255,.16),transparent 46%),
    linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/28px 28px,#070814!important}
${N} #bfs .bf .lane{background:rgba(8,10,30,.55)!important;border-color:rgba(120,140,255,.18)!important}
${N} #bfs .bf .lane.op{box-shadow:inset 0 2px 0 rgba(255,92,138,.35)}
${N} #bfs .bf .lane.me{box-shadow:inset 0 -2px 0 rgba(59,227,255,.35)}
${N} .apts b{color:var(--rbn-cyan)!important;text-shadow:0 0 14px rgba(59,227,255,.7)}
${N} #arSO{color:#ff5c8a!important;text-shadow:0 0 14px rgba(255,92,138,.6)}
${N} .az .lbl,${N} .az h4{color:var(--muted)}
/* surfaces en verre */
${N} :is(#home .hhero,#home .hcardx,#home .hpanel,#home .hmyd,#home .hstatrow>div,.panel,.mbox,.az,#bfs .bf,.top,.scores,#mmsheet .mmbox){background:var(--rbn-glass)!important;border:1px solid var(--rbn-edge)!important;box-shadow:0 10px 30px rgba(0,0,0,.35)!important;backdrop-filter:blur(8px)}
${N} #home .hcardx.htutocard{background:linear-gradient(135deg,rgba(59,227,255,.12),rgba(176,92,255,.16))!important}
${N} #home .hcardx:hover{border-color:var(--rbn-cyan)!important;box-shadow:0 0 0 1px var(--rbn-cyan),0 0 24px rgba(59,227,255,.25)!important}
${N} #home .hcardx .hico{background:linear-gradient(135deg,var(--rbn-cyan),var(--rbn-vio))!important;color:#060716!important}
${N} :is(#home .hhero h2,#home .hcardx b,#home .hpanel h3,.mbox h2,.mbox h3,.hlogo){font-family:var(--display)!important;letter-spacing:.03em}
${N} #home .hlogo{background:linear-gradient(90deg,var(--rbn-cyan),var(--rbn-vio));-webkit-background-clip:text;background-clip:text;color:transparent!important;text-transform:uppercase;letter-spacing:.14em}
${N} #home .hlogo span{-webkit-text-fill-color:var(--muted)}
${N} #home .hhead{background:rgba(10,12,34,.8)!important;border-bottom:1px solid var(--rbn-edge)!important;backdrop-filter:blur(10px)}
${N} #home .hkicker{color:var(--rbn-cyan)!important}
${N} #home .hheroimgs img{box-shadow:0 0 0 1px var(--rbn-edge),0 0 18px rgba(176,92,255,.35)}
/* onglets */
${N} #home .htabs{background:rgba(255,255,255,.04);border-radius:12px;padding:3px}
${N} #home .htab{border-radius:9px!important;font-family:var(--body-font)!important}
${N} #home .htab.on{background:linear-gradient(90deg,rgba(59,227,255,.22),rgba(176,92,255,.22))!important;color:#fff!important;box-shadow:0 0 0 1px rgba(59,227,255,.55) inset,0 0 16px rgba(59,227,255,.25)!important}
@media (max-width:700px){${N} #home .htabs{background:rgba(10,12,34,.92)!important;border-radius:0;padding:4px 4px env(safe-area-inset-bottom,0px)!important;border-top:1px solid var(--rbn-edge)!important}
  ${N} #home .htab.on{background:transparent!important;box-shadow:none!important;color:var(--rbn-cyan)!important;text-shadow:0 0 10px var(--rbn-cyan)}
  ${N} #home .htab.on::before{background:var(--rbn-cyan)!important;box-shadow:0 0 10px var(--rbn-cyan)}}
/* boutons */
${N} .btn{border-radius:999px!important;font-family:var(--body-font)}
${N} .btn.primary{background:linear-gradient(90deg,var(--rbn-cyan),var(--rbn-vio))!important;color:#060716!important;border:0!important;box-shadow:0 0 22px rgba(59,227,255,.4)!important;font-weight:700}
${N} .btn.primary:hover{box-shadow:0 0 32px rgba(176,92,255,.6)!important}
${N} .btn:not(.primary){background:rgba(255,255,255,.04)!important;border-color:rgba(59,227,255,.4)!important;color:#d6f8ff}
${N} .btn:focus-visible{outline:2px solid var(--rbn-cyan);outline-offset:2px}
/* plateau */
${N}.arena #arena::before{background:transparent!important}
${N} #bfs .bf.ctrl-P{box-shadow:0 0 0 1px var(--rbn-cyan),0 0 26px rgba(59,227,255,.22)!important}
${N} #bfs .bf.ctrl-O{box-shadow:0 0 0 1px var(--opp),0 0 26px rgba(255,92,138,.2)!important}
${N} #bfs .bf:is(.combat,.fxclash){box-shadow:0 0 0 2px var(--rbn-vio),0 0 40px rgba(176,92,255,.55)!important;animation:rbnPulse 1.2s ease-in-out infinite alternate}
@keyframes rbnPulse{to{box-shadow:0 0 0 2px var(--rbn-cyan),0 0 46px rgba(59,227,255,.55)}}
${N} .unit{border-radius:10px!important;box-shadow:0 0 0 1px rgba(120,140,255,.45),0 6px 16px rgba(0,0,0,.55)!important}
${N} .unit.sel,${N} .unit.on{box-shadow:0 0 0 2px var(--rbn-cyan),0 0 18px var(--rbn-cyan)!important}
${N} .unit .m{color:var(--rbn-cyan)!important;text-shadow:0 0 8px rgba(59,227,255,.8)}
${N} :is(.rfpips .pips i.on,#pipsO i.on,#pipsP i.on){background:var(--rbn-cyan)!important;box-shadow:0 0 6px var(--rbn-cyan)}
${N} .score{color:var(--rbn-cyan)!important;text-shadow:0 0 14px rgba(59,227,255,.7)}
${N} #hand .hcard{box-shadow:0 0 0 1px rgba(120,140,255,.45),0 8px 18px rgba(0,0,0,.55)!important}
${N} #hand .hcard.can,${N} #hand .hcard.playable{box-shadow:0 0 0 2px var(--rbn-cyan),0 0 18px rgba(59,227,255,.55)!important}
/* combat et effets */
${N} .fxbanner{background:rgba(6,7,22,.88)!important;border:1px solid var(--rbn-cyan)!important;color:#bff6ff!important;border-radius:999px!important;box-shadow:0 0 34px rgba(59,227,255,.5);font-family:var(--display)!important;letter-spacing:.12em;text-transform:uppercase}
${N} .fxfloat{font-family:var(--display)!important}
${N} .fxfloat.bad{color:#ff5c8a!important;text-shadow:0 0 14px rgba(255,92,138,.85)!important}
${N} .fxfloat.good{color:#3bffb0!important;text-shadow:0 0 14px rgba(59,255,176,.8)!important}
${N} .fxfloat.gold{color:var(--rbn-cyan)!important;text-shadow:0 0 16px rgba(59,227,255,.9)!important}
${N} .unit.fxhit{animation:rbnHit .5s ease-out}
@keyframes rbnHit{0%{filter:brightness(2.2) saturate(1.6)}30%{transform:translateX(-4px)}60%{transform:translateX(4px)}100%{filter:none;transform:none}}
${N} .fxcard{background:linear-gradient(160deg,rgba(28,31,72,.95),rgba(10,12,34,.95))!important;border-color:var(--rbn-cyan)!important;box-shadow:0 0 24px rgba(59,227,255,.3)}
${N} #cardzoom .zt,${N} #cardzoom .rb-gzl{background:rgba(10,12,34,.95)!important;border-color:var(--rbn-cyan)!important}
${N} #cardzoom .zt b{color:var(--rbn-cyan)!important;font-family:var(--display)!important}
${N} .rb-geartab{border-color:var(--rbn-cyan)!important}${N} .rb-geartab b{color:var(--rbn-cyan)!important}
${N} .unit.rb-geared{box-shadow:0 0 0 1.5px var(--rbn-cyan),0 0 12px rgba(59,227,255,.45)!important}
${N} .modal{background:rgba(4,5,16,.72)!important;backdrop-filter:blur(4px)}
${N} :is(input,select,textarea){background:rgba(255,255,255,.05);border-color:var(--rbn-edge);color:var(--ink)}
@media (prefers-reduced-motion:reduce){${N} #bfs .bf:is(.combat,.fxclash){animation:none}${N} .unit.fxhit{animation:none}}
/* Grimoire : l'ancienne barre de navigation du plateau n'a plus lieu d'être */
body.rfboard.th-grim #gnav{display:none!important}
body.th-grim #home .hcardx.htutocard{background:radial-gradient(circle at 30% 20%,#3a2a1c,#211710)!important;border-color:#8a6a40!important}
/* choix dans Options */
.rb-themes{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:6px 0 4px}
.rb-themes button{all:unset;cursor:pointer;display:grid;gap:3px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--panel2)}
.rb-themes button b{font-size:15px}.rb-themes button span{font-size:12.5px;color:var(--muted)}
.rb-themes button[aria-pressed="true"]{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}
.rb-themes button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
`;document.head.appendChild(st);

  VIEW.layer("homeTab",{id:"themes-essai:66",order:40,file:"legacy/themes-essai.js",note:"Choix de l'apparence dans Options"},_ht=>function(t){let h=_ht.apply(this,arguments);
    if(t==="options"){const row=`<h3>Apparence (essai)</h3><div class="rb-themes" role="group" aria-label="Apparence">${THEMES.map(([k,n,d])=>`<button data-rbtheme="${k}" aria-pressed="${THEME===k}"><b>${n}</b><span>${d}</span></button>`).join("")}</div>`;
      h=h.replace('<div class="hrow">',row+'<div class="hrow">');}
    return h;});
  VIEW.layer("bindHome",{id:"themes-essai:71",order:40,file:"legacy/themes-essai.js",note:""},_bh=>function(){const r=_bh.apply(this,arguments);
    document.querySelectorAll("[data-rbtheme]").forEach(b=>b.onclick=()=>{setTheme(b.dataset.rbtheme);document.querySelectorAll("[data-rbtheme]").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));});return r;});
})();
