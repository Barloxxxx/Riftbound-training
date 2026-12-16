// =====================================================================
// Mobile : plateau « Tout sur un écran » (proposition A)
// bandes adverse / toi compactes, deux champs côte à côte, main en éventail,
// barre du bas réduite à ↶ · Finir mon tour · ☰ (le reste dans un menu)
// =====================================================================
(function(){
  const css=document.createElement("style");css.textContent=`
body.arena.marena .app{padding:0 6px 0!important;gap:0!important;grid-template-rows:auto auto auto!important;align-content:start!important}
body.arena.marena .top{overflow:hidden!important;max-height:46px}
body.arena.marena .top{padding:3px 8px!important;min-height:0!important;height:46px!important;gap:6px!important;margin-bottom:4px!important}
body.arena.marena .top .rfback{padding:2px 8px!important}body.arena.marena .top .rfback b{display:none!important}body.arena.marena .top .rfback span{font-size:22px}
body.arena.marena .top{flex-wrap:nowrap!important;align-items:center!important}
body.arena.marena .top .phasebar{display:none!important}
body.arena.marena .top .turninfo{display:flex!important;flex-direction:column;line-height:1.1;font-size:11px!important;flex:1;min-width:0}
body.arena.marena .top .turninfo b{font-size:12px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.arena.marena .top .scores{transform:scale(.85);transform-origin:right center;margin-left:auto}
body.arena.marena .board{margin:0!important;padding:0!important}
body.arena.marena #arena{border-radius:14px!important;padding:5px!important;gap:5px!important;display:flex!important;flex-direction:column;
  height:calc(100dvh - var(--mtop,52px) - var(--mbar,70px) - 4px)!important;min-height:0!important;overflow-x:hidden;overflow-y:auto}
body.arena.marena #arena>.rfzone{display:contents!important}
body.arena.marena #arena{width:100%!important;flex:none!important;align-self:stretch;box-sizing:border-box}
body.arena.marena .rfhead{display:none!important}
/* --- bandes joueur : 2 lignes --- */
body.arena.marena .arow{display:grid!important;grid-template-columns:104px minmax(0,1fr) 36px 36px 34px!important;grid-template-rows:52px 70px!important;grid-auto-rows:auto!important;gap:4px!important;flex:none;
  grid-template-areas:"leg base base base base" "leg runes deck trash pts"!important}
body.arena.marena .arow .az{height:auto!important;min-height:0!important;padding:3px 4px!important;border-radius:9px!important;overflow:hidden}
body.arena.marena .arow .az .azl{display:none!important}
body.arena.marena .arow .az.leg{grid-area:leg}
body.arena.marena .arow .az.base{grid-area:base}
body.arena.marena .arow .az.runes{grid-area:runes}
body.arena.marena .arow .az.deck{grid-area:deck}
body.arena.marena .arow .az.trash{grid-area:trash}
body.arena.marena .arow .az.pts{grid-area:pts}
body.arena.marena .arow.me .az{border-color:#d9b45f44!important}
/* légende + champion empilés */
body.arena.marena .az.leg .legend{flex-direction:column!important;gap:3px!important;align-items:center}
body.arena.marena .az.leg .legend{flex-direction:row!important;justify-content:center;gap:3px!important;height:100%}
body.arena.marena .az.leg .legend>*{flex:0 0 auto!important;width:62px!important}
body.arena.marena .az.leg .legend>*:nth-child(2){width:32px!important;opacity:.9;align-self:flex-start}
body.arena.marena .arow .az.leg{padding:4px 3px!important}
body.arena.marena .az.leg:has(.lcard>button){box-shadow:0 0 0 2px #f0cf7a,0 0 16px #f0cf7a99!important;animation:mlegp 1.4s ease-in-out infinite}
@keyframes mlegp{50%{box-shadow:0 0 0 2px #f0cf7a,0 0 26px #f0cf7acc}}
body.arena.marena .az.leg .legend .lcard>button{left:2px!important;right:2px!important;bottom:2px!important;font-size:9px!important;padding:3px 2px!important;-webkit-line-clamp:2}
/* base : mini-unités */
body.arena.marena .az.base .azb{height:100%;align-content:center}
body.arena.marena .az.base .lane{min-height:0!important;flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;align-items:center}
body.arena.marena .az.base .lane::-webkit-scrollbar{display:none}
body.arena.marena .az.base .lane>.unitwrap{zoom:.5!important}
body.arena.marena .az.base .lane .sum{font-size:10px!important}
body.arena.marena .az.base .bgear{top:3px!important;right:4px!important}
body.arena.marena .az.base .bgear .gchip,body.arena.marena .az.base .bgear .gchip .gimg{width:30px!important}
body.arena.marena .az.base .bgear .gchip .gname{display:none}
body.arena.marena .az.base :is(#gearfree,#trashplay,#toBase){font-size:9.5px!important;padding:2px 4px!important}
/* runes : gemmes */
body.arena.marena .az.runes .azb{display:flex!important;flex-direction:row!important;align-items:center;gap:4px;flex-wrap:nowrap;height:100%}
body.arena.marena .arow .az.runes{padding:3px!important}
body.arena.marena .az.runes .runes,body.arena.marena .az.runes #prunes,body.arena.marena .az.runes #orunes{display:flex!important;flex-wrap:wrap!important;gap:3px!important;--rw:21px!important;flex:1;min-width:0;justify-content:flex-start;align-content:center;align-items:center}
body.arena.marena .az.runes .rune{width:21px!important;height:29px!important;min-width:0!important;border-radius:3px!important;font-size:0!important;padding:0!important;transform:none!important}
body.arena.marena .az.runes .rune img{width:100%;height:100%;object-fit:cover}
body.arena.marena .az.runes .rune .rx{display:none!important}
body.arena.marena .az.runes .rune.ex{filter:grayscale(1) brightness(.45)!important;opacity:.55!important;box-shadow:none!important}
body.arena.marena .az.runes .actr,body.arena.marena .az.runes .rcount{display:none!important}
body.arena.marena .az.runes .actr span{padding:1px 5px!important;font-size:9px!important;white-space:nowrap}
body.arena.marena .az.runes #pool{display:none!important}
/* deck / défausse / points */
body.arena.marena .az.pile .azb,body.arena.marena .az.pts .azb{flex-direction:column!important;align-items:center;justify-content:center;gap:1px;height:100%}
body.arena.marena .az.pile .apile{width:22px!important;height:30px!important;min-height:0!important;border-radius:4px!important}
body.arena.marena .az.pile .apile span{display:none}
body.arena.marena .az.pile em{font-size:10px!important;line-height:1}
body.arena.marena .az.deck #decklist{display:none!important}
body.arena.marena .az.pts .apts b{font-size:22px!important;line-height:1}
body.arena.marena .az.pts .apts small{font-size:8px!important}
/* --- champs de bataille --- */
body.arena.marena #bfs .bf .bfhead .owner{display:none!important}
body.arena.marena #bfs .bf .bfart{display:block!important}
body.arena.marena #bfs .bf .bfhead{padding-top:6px!important;position:relative;z-index:1}
body.arena.marena #bfs .bf .bfhead .ctrl{position:static!important;align-self:flex-start;margin-top:3px}
body.arena.marena #bfs .bf .bfhead{flex-direction:column!important;align-items:flex-start!important;gap:2px!important}
body.arena.marena #bfs .bf .facedown{display:flex!important;align-items:center;gap:5px;font-size:9px!important;padding:3px 6px!important;margin:2px 4px!important;min-height:0!important;flex:none}
body.arena.marena #bfs .bf .facedown .cardback{width:14px!important;height:20px!important;flex:none}
body.arena.marena #bfs .bf .facedown span:not(.cardback){display:block;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
body.arena.marena #bfs .bf .facedown span:not(.cardback) b{font-size:9px}
body.arena.marena #bfs .bf .facedown span:not(.cardback)>:not(b){display:none!important}
body.arena.marena #bfs{flex:1 0 auto!important;min-height:180px!important;display:grid!important;grid-template-columns:1fr 1fr!important;gap:5px!important;overflow:hidden}
body.arena.marena #bfs .bf{min-height:0!important;height:100%;overflow:hidden;display:flex!important;flex-direction:column;padding:0!important;gap:0!important;border-radius:12px!important}
body.arena.marena #bfs .bf .bfhead{padding:5px 6px!important;min-height:0!important;flex:none}
body.arena.marena #bfs .bf .bfname{font-size:12px!important;line-height:1.1}
body.arena.marena #bfs .bf .bfname small,body.arena.marena #bfs .bf .bfname .sum{font-size:8.5px!important}
body.arena.marena #bfs .bf .bfeff,body.arena.marena #bfs .bf .bfhead .sum,body.arena.marena #bfs .bf .bfhead p{font-size:8.5px!important;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:0!important}
body.arena.marena #bfs .bf .bfhead .ctrl,body.arena.marena #bfs .bf .bfhead [class*="ctl"],body.arena.marena #bfs .bf .bfhead .badge{font-size:7.5px!important;padding:2px 5px!important}
body.arena.marena #bfs .bf .lane{flex:1 1 0!important;min-height:0!important;padding:3px!important;gap:3px!important;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;overflow:hidden}
body.arena.marena #bfs .bf .lane>.unitwrap{zoom:.56}
body.arena.marena #bfs .bf .lane .sum{font-size:9px!important;width:100%;text-align:center}
body.arena.marena #bfs .bf .rfpow{font-size:10px!important;padding:1px 6px!important;margin:0!important;flex:none}
body.arena.marena #bfs .bf .facedown,body.arena.marena #bfs .bf .hidden,body.arena.marena #bfs .bf [class*="hidden"]{font-size:8.5px!important;padding:3px 5px!important;margin:2px 4px!important}
body.arena.marena #bfs .bf .facedown img{width:16px!important;height:auto}
body.arena.marena #bfs .bf .bgear{padding:2px 4px!important}
body.arena.marena #bfs .bf .bgear .gchip{font-size:10px!important;padding:2px 5px 2px 2px!important;gap:4px!important;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
body.arena.marena #bfs .bf .bgear .gchip .gimg{width:18px!important;max-width:18px!important}
body.arena.marena #bfs .bf .bgear .gchip .gname{overflow:hidden;text-overflow:ellipsis}
body.arena.marena #bfs .bf .bgear .gchip button{font-size:10px!important;padding:3px 6px!important}
body.arena.marena #bfs .bf .bgear>.sum{display:none!important}
body.arena.marena #bfs .bf .dest{font-size:10px!important;padding:6px 8px!important}
body.arena.marena #bfs .bf [data-pickbf]{font-size:11px!important;padding:6px!important;margin:3px!important}
/* --- main --- */
body.arena.marena #hand{margin:0 -5px -5px!important;flex:none}
body.arena.marena #hand>.hcard:hover,body.arena.marena #hand>.hcard.cbdhl{transform:translateX(var(--x)) scale(1.15)!important}
body.arena.marena .mhint,body.arena.marena .board>.sum{display:none!important}
/* --- panneau de droite : seulement la barre du bas --- */
body.arena.marena .app>aside>.panel:not(.mactbar):not(.combatbox){display:none!important}
body.arena.marena .panel.mactbar .actions>*:not(#endturn):not(#undo):not(#mmenu){display:none!important}
body.arena.marena .panel.mactbar .actions{flex-wrap:nowrap!important}
body.arena.marena #mmenu{flex:0 0 52px;font-size:20px;padding:0!important}
body.arena.marena:not(.athome) #sndbtn{display:none!important}
#mmsheet{position:fixed;inset:0;z-index:46;display:none;background:#05060ccc;backdrop-filter:blur(3px)}
#mmsheet.on{display:block}
#mmsheet .mmbox{position:absolute;left:0;right:0;bottom:0;max-height:80vh;overflow:auto;background:linear-gradient(180deg,#1b1524,#120e19);border-top:1px solid #d9b45f66;border-radius:18px 18px 0 0;padding:12px 12px calc(14px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:8px}
#mmsheet .mmbox h4{grid-column:1/-1;font:700 15px Cinzel,Georgia,serif;color:#e8c674;margin:0 0 2px;display:flex;justify-content:space-between}
#mmsheet .mmbox button{border:1px solid #ffffff26;background:#ffffff0f;color:#f1e7cf;border-radius:12px;padding:12px 8px;font:700 13px Manrope,system-ui;text-align:center}
#mmsheet .mmbox button.bad{color:#ff8a80;border-color:#7a2e2e}
#mmsheet .mmbox .spd{grid-column:1/-1;display:flex;align-items:center;gap:6px;font-size:12px}
#mmsheet .mmbox .spd button{flex:1;padding:8px}
#mmsheet .mmbox .spd button.on{background:#f0cf7a;color:#1a1206}
body.arena.marena #tububble{top:50px!important;bottom:auto!important;font-size:12.5px;padding:8px 10px!important}
body.arena.marena #tububble .btn{padding:6px 10px!important;font-size:12px!important}
/* --- mulligan sur téléphone : 2 colonnes + texte en français --- */
@media (max-width:760px){
#mbox .hand:has(>[data-m]){display:grid!important;grid-template-columns:1fr 1fr;gap:8px!important}
#mbox .hand>[data-m]{flex:none!important;width:auto!important;min-width:0!important;max-width:none!important;display:flex!important;flex-direction:column;padding:0!important;height:auto!important;min-height:0!important;aspect-ratio:auto!important;overflow:hidden!important}
#mbox .hand>[data-m] .art{position:static!important;display:block!important;width:100%!important;height:auto!important;aspect-ratio:744/1039;flex:none}
#mbox .hand>[data-m] img{width:100%!important;height:auto!important;aspect-ratio:744/1039;position:static!important}
#mbox .hand>[data-m] .mfr{display:block!important;font-size:10.5px;line-height:1.3;padding:5px 6px;text-align:left;color:#f1e7cf;background:#0009;border-top:1px solid #d9b45f44;white-space:normal}
#mbox .hand>[data-m] .mfr b{color:#e8c674;display:block!important;font-size:11px}
#mbox .hand>[data-m] .mfr span{display:inline!important}
#mbox .hand>[data-m]:not(.img) .mfr{display:none!important}
}
/* --- équipements libres / jouer depuis la défausse / cibles : bandeaux au-dessus de la barre --- */
body.arena.marena #arbn{position:fixed!important;left:8px!important;right:8px!important;transform:none!important;bottom:calc(var(--mbar,70px) + 8px)!important;width:auto!important;max-width:none!important;z-index:41;align-items:stretch!important;max-height:42vh;overflow:auto}
body.arena.marena #arbn>*>.sum{width:100%}
body.arena.marena #arbn button{font-size:12px!important;padding:6px 10px!important;min-height:0!important}
body.arena.marena .tgtbar.show{position:fixed!important;left:8px!important;right:8px!important;bottom:calc(var(--mbar,70px) + 8px)!important;z-index:42!important;display:flex!important;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px!important;font-size:13px!important;border-radius:12px!important;box-shadow:0 -6px 22px #000b!important}
body.arena.marena .tgtbar.show #tgttext{flex:1 1 200px;min-width:0;line-height:1.3}
body.arena.marena .tgtbar.show button{flex:none;padding:8px 12px!important;font-size:13px!important}
/* zone de champion déjà jouée : juste un petit badge */
body.arena.marena .az.leg .legend .lcard.used{font-size:0!important;width:32px!important;height:44px;border-radius:5px;background:#ffffff0d!important;border:1px dashed #ffffff33!important;display:grid!important;place-items:center;padding:0!important;-webkit-mask-image:none!important;max-height:none!important}
body.arena.marena .az.leg .legend .lcard.used::after{content:"✓";font-size:14px;color:#7fd88f}
body.arena.marena .az.leg .legend .lcard.used>*{display:none!important}
.mfr2{font-size:10.5px;line-height:1.3;text-align:left;margin-top:4px;padding:5px 6px;border-radius:6px;background:#0008;border:1px solid #d9b45f33;max-width:240px;color:#f1e7cf}
@media (max-width:760px){
  body,body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent}
  input,textarea,[contenteditable="true"],input *,textarea *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}
}
#mmlog{grid-column:1/-1;max-height:40vh;overflow:auto;font-size:12px;border:1px solid #ffffff1a;border-radius:10px;padding:6px 8px;background:#0006}
#mmlog>*{padding:3px 0;border-bottom:1px solid #ffffff10}
#mmlog .mlk{color:#f0cf7a;text-decoration:underline dotted;text-underline-offset:3px;cursor:pointer}
`;document.head.appendChild(css);
  const on=()=>document.body.classList.contains("marena");
  let sheet=null;
  // Mesures relancées seulement quand la barre d'actions ou le haut de page changent vraiment de taille
  // (ResizeObserver : appelé après la mise en page, sans la forcer), ou quand le mode change.
  let lastKey="",ro=null;const watched=new Set();
  function watch(el){if(!el||watched.has(el)||typeof ResizeObserver==="undefined")return;
    if(watched.size>8&&ro){ro.disconnect();watched.clear();} // éléments recréés : on ne garde pas les anciens
    if(!ro)ro=new ResizeObserver(()=>{lastKey="";if(on())measure();});ro.observe(el);watched.add(el);}
  function measure(){const t=document.querySelector(".top"),b=document.querySelector(".panel.mactbar");const r=document.documentElement.style;
    watch(t);watch(b);
    const key=[rbViewport.w,rbViewport.h,document.body.className,!!$("arena"),!!b].join("|");
    if(key===lastKey)return;lastKey=key;
    if(b)r.setProperty("--mbar",b.offsetHeight+"px");
    const a=$("arena");if(a){const top=a.getBoundingClientRect().top+scrollY;r.setProperty("--mtop",Math.max(0,top)+"px");}}
  function items(){
    const list=[];const add=(lab,fn,cls)=>list.push({lab,fn,cls});
    const click=id=>()=>{close();const e=$(id);if(e)e.click();};
    add("↶ Annuler",click("undo"));
    const pz=!!(G&&G.puzzle);
    if(pz)add("Quitter le puzzle",()=>{close();if(typeof pzQuit==="function")pzQuit();},"bad");
    if(!pz)add("Ma decklist",()=>{close();const b=[...document.querySelectorAll(".actions .btn,.actions button")].find(x=>/Ma decklist|My decklist/.test(x.textContent));if(b)b.click();else if(G)showDecklist(G.P.deckKey,true);});
    if(!pz)add("Cartes de mes couleurs",()=>{close();if(typeof showMyColors==="function")showMyColors();});
    add("Revoir la partie",()=>{close();if(typeof rpReviewNow==="function")rpReviewNow();});
    add("Guide des termes",()=>{close();if(typeof showGlossary==="function")showGlossary();});
    if(!(typeof SANDBOX!=="undefined"&&SANDBOX.on))add("Proposer une égalité",click("qgDraw"));
    if(typeof SND!=="undefined"){add(SND.S.musicOn?"Musique : activée":"Musique : coupée",()=>{if(SND.S.muted)SND.mute(false);SND.musicOn(!SND.S.musicOn);open();});
      add(SND.S.sfxOn?"Effets sonores : activés":"Effets sonores : coupés",()=>{if(SND.S.muted)SND.mute(false);SND.sfxOn(!SND.S.sfxOn);open();});}
    add("Abandonner",click("qgAband"),"bad");
    return list;}
  function open(){if(!sheet){sheet=document.createElement("div");sheet.id="mmsheet";document.body.appendChild(sheet);sheet.addEventListener("click",e=>{if(e.target===sheet)close();});}
    const L=items();const spdOK=!(typeof NET!=="undefined"&&NET.on)&&!(typeof SANDBOX!=="undefined"&&SANDBOX.on);
    sheet.innerHTML=`<div class="mmbox"><h4>Menu <span style="font-size:12px;opacity:.6;font-family:Manrope" id="mmx">Fermer ✕</span></h4>
      ${L.map((x,i)=>`<button class="${x.cls||""}" data-mm="${i}">${x.lab}</button>`).join("")}
      ${spdOK?`<div class="spd">Vitesse du bot ${[1,2,4].map(v=>`<button data-spd2="${v}" class="${v===APP_RUNTIME.preferences.botSpeed()?"on":""}">x${v}</button>`).join("")}</div>`:""}
      <h4 style="margin-top:6px">Journal <span style="font-size:11px;opacity:.6;font-family:Manrope">touche un nom de carte pour la voir</span></h4><div id="mmlog">${logHTML()}</div></div>`;
    sheet.querySelectorAll("[data-mlk]").forEach(x=>x.onclick=e=>{e.stopPropagation();if(window.mShowCard)window.mShowCard(x.dataset.mlk);});
    sheet.querySelectorAll("[data-mm]").forEach(b=>b.onclick=()=>L[+b.dataset.mm].fn());
    sheet.querySelectorAll("[data-spd2]").forEach(b=>b.onclick=()=>{if(typeof setAISpeed==="function")setAISpeed(+b.dataset.spd2);open();});
    $("mmx").onclick=close;sheet.classList.add("on");}
  let RX=null; let NM=null;
  function buildRX(){NM=new Map();Object.keys(C).forEach(k=>{const n=C[k]&&C[k].name;if(n&&n.length>3&&!NM.has(n))NM.set(n,k);});
    const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");RX=new RegExp("("+[...NM.keys()].sort((a,b)=>b.length-a.length).map(esc).join("|")+")","g");}
  function logHTML(){if(!G||!G.log)return "";if(!RX)buildRX();const E_=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    return G.log.slice(0,80).map(e=>`<div>${E_((t=>typeof I18N_LOG==="function"?I18N_LOG(t):t)(typeof e==="string"?e:e.t)).replace(RX,m=>`<span class="mlk" data-mlk="${NM.get(m)}">${m}</span>`)}</div>`).join("");}
  function close(){if(sheet)sheet.classList.remove("on");}
  // pas de sélection de texte sur téléphone (appui long sur une carte)
  document.addEventListener("selectstart",e=>{if(matchMedia("(max-width:760px)").matches&&!e.target.closest?.("input,textarea,[contenteditable=true]")&&!(e.target.parentElement&&e.target.parentElement.closest("input,textarea")))e.preventDefault();},true);
  document.addEventListener("selectionchange",()=>{try{if(!matchMedia("(max-width:760px)").matches)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))return;const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed)s.removeAllRanges();}catch(e){}});
  // texte français sous toutes les cartes affichées dans une fenêtre (choix, Predict, paiement…)
  new MutationObserver(()=>{try{if(!matchMedia("(max-width:760px)").matches)return;
    if(!window._URL2K){window._URL2K=new Map();for(const kk of Object.keys(C)){try{const u=cardImg(kk);if(u&&!_URL2K.has(u))_URL2K.set(u,kk);}catch(e){}}}
    document.querySelectorAll("#mbox figure").forEach(f=>{if(f.querySelector(".mfr2"))return;const im=f.querySelector("img");if(!im)return;const u=im.dataset.zoom||im.src;let k=_URL2K.get(u);
      if(!k){const n=(f.querySelector("figcaption")||{}).textContent;if(n){for(const kk of Object.keys(C))if(C[kk].name===n.trim()){k=kk;break;}}}
      const c=k&&C[k];if(!c||!c.text)return;const d=document.createElement("div");d.className="mfr2";d.textContent=c.text;f.appendChild(d);});}catch(e){}}).observe(document.body,{childList:true,subtree:true});
  // texte français sous les cartes du mulligan
  new MutationObserver(()=>{try{if(!matchMedia("(max-width:760px)").matches||!G||!G.P)return;
    document.querySelectorAll("#mbox .hand>[data-m]").forEach(b=>{if(b.querySelector(".mfr"))return;const k=G.P.hand[+b.dataset.m];const c=k&&C[k];if(!c)return;
      const d=document.createElement("span");d.className="mfr";d.innerHTML=`<b></b><span></span>`;d.querySelector("b").textContent=`${nm(k)} · ${c.e!=null?c.e+" énergie":""}${c.might!=null?" · "+c.might+" Might":""}`;d.querySelector("span").textContent=c.text||"";b.appendChild(d);});}catch(e){}}).observe(document.body,{childList:true,subtree:true});
  
  VIEW.layer("render",{id:"mobile_arena:216",order:340,file:"legacy/mobile_arena.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{
    if(on()){const acts=$("endturn")&&$("endturn").closest(".actions");
      if(acts&&!$("mmenu")){const b=document.createElement("button");b.className="btn";b.id="mmenu";b.textContent="☰";b.title="Menu";b.onclick=open;acts.appendChild(b);}
      rbAfterFrame("mobile_arena",measure);} // mesures après dessin (frame.js)
  }catch(e){}return r;});
  addEventListener("resize",()=>{try{if(on())measure();}catch(e){}});
})();
