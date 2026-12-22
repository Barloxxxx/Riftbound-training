// =====================================================================
// Plateau « tout à l'écran » (ordinateur) : la partie tient dans la fenêtre, sans défiler.
// - largeur : le plateau prend tout l'écran (plus de bande vide sur les grands écrans) ;
// - hauteur : en-tête fin, rangées des joueurs plus basses, champs de bataille qui prennent
//   la place restante, main posée en bas de l'écran (les cartes se lèvent au survol) ;
// - colonne de droite plus étroite : les boutons rares sont rangés sous « Plus d'options »,
//   le journal prend le reste de la hauteur.
// Ne s'applique qu'à partir de 1000 px de large et 600 px de haut (le téléphone garde sa mise en page).
// =====================================================================
(function(){
  const MQ="(min-width:1000px) and (min-height:600px)";
  const mq=matchMedia(MQ);
  const inGame=()=>!window.RB_NOFIT&&typeof G!=="undefined"&&G&&!document.body.classList.contains("athome")&&document.getElementById("arena");

  function fit(){
    const on=!!(mq.matches&&inGame()&&document.body.classList.contains("arena"));
    document.body.classList.toggle("rbfit",on);
    if(!on) return;
    const board=document.querySelector(".app>.board"); if(!board) return;
    const top=board.getBoundingClientRect().top+window.scrollY;
    document.documentElement.style.setProperty("--fitH",Math.max(420,Math.floor(innerHeight-top-8))+"px");
    moreBtn();
  }

  // Boutons rares regroupés derrière « Plus d'options »
  function moreBtn(){
    const acts=document.querySelector(".app>aside .mactbar .actions"); if(!acts||document.getElementById("fitmore")) return;
    const b=document.createElement("button"); b.id="fitmore"; b.className="btn small"; b.type="button";
    b.setAttribute("aria-expanded","false"); b.textContent="Plus d'options ▾";
    b.onclick=()=>{const o=!document.body.classList.contains("fitmoreopen");document.body.classList.toggle("fitmoreopen",o);b.setAttribute("aria-expanded",String(o));b.textContent=o?"Moins d'options ▴":"Plus d'options ▾";};
    const row=acts.querySelector(".rfactrow"); (row||acts.firstElementChild).after(b);
  }

  VIEW.layer("render",{id:"layout_fit:1",order:395,file:"legacy/layout_fit.js",note:"plateau à la taille de l'écran"},_r=>function(){const r=_r.apply(this,arguments);try{fit();}catch(e){console.warn("layout_fit",e);}return r;});
  addEventListener("resize",()=>{try{fit();}catch(e){}});
  if(mq.addEventListener) mq.addEventListener("change",()=>{try{fit();}catch(e){}});
  // Retour à l'accueil / reprise de partie : la classe « athome » change sans nouveau rendu du plateau
  new MutationObserver(()=>{const h=document.body.classList.contains("athome");if(h!==lastHome){lastHome=h;try{fit();}catch(e){}}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  let lastHome=document.body.classList.contains("athome");

  const st=document.createElement("style");
  st.textContent=`
@media ${MQ}{
 body.rbfit:not(.athome) .app{max-width:none;padding:6px 12px;gap:8px 10px;grid-template-columns:minmax(0,1fr) 264px!important;grid-template-rows:auto minmax(var(--fitH),auto)!important;align-content:start!important;min-height:100vh;box-sizing:border-box}
 /* puzzle : le bandeau ajoute une rangée */
 body.rbfit.pzon:not(.athome) .app{grid-template-rows:auto auto minmax(var(--fitH),auto)!important}
 body.rbfit:not(.athome) #bfs .bf>*{flex-shrink:0!important}
 body.rbfit:not(.athome) .app>.top{padding:4px 14px!important;min-height:0!important;margin:0!important}
 body.rbfit:not(.athome) .app>.top .scores.rfsc{padding:3px 12px}
 body.rbfit:not(.athome) .app>.board,body.rbfit:not(.athome) #arena{height:auto!important;min-height:var(--fitH)!important}
 body.rbfit:not(.athome) #arena{padding:8px!important;gap:6px!important;display:flex!important;flex-direction:column!important;flex:1 1 auto!important;width:100%!important;min-width:0}
 /* rangées des joueurs */
 body.rbfit:not(.athome) #arena>.zone{flex:none}
 body.rbfit:not(.athome) .arow{margin-top:0!important;gap:6px!important;grid-template-columns:minmax(170px,1fr) minmax(0,2.4fr) minmax(190px,1.1fr) 64px 64px!important}
 body.rbfit:not(.athome) .az{min-height:92px!important;padding:17px 6px 5px!important;border-radius:10px!important}
 body.rbfit:not(.athome) .azl{top:4px!important;font-size:9.5px!important}
 body.rbfit:not(.athome) .az.pts{display:none!important}
 body.rbfit:not(.athome) .arow{zoom:.8}
 body.rbfit:not(.athome) #bfs .bf .lane{min-height:40px!important;padding-top:4px!important;padding-bottom:4px!important}
 body.rbfit:not(.athome) #bfs .bf .lane .sum{margin:0!important;line-height:1.2}
 body.rbfit:not(.athome) #bfs .bf .rfpow{margin:2px 0!important}
 body.rbfit:not(.athome) .az .runes .rune{width:26px!important;height:36px!important}
 body.rbfit:not(.athome) .az.runes .azb{gap:3px!important}
 body.rbfit:not(.athome) .apile{width:44px!important}
 body.rbfit:not(.athome) .az.pile .azl{left:0!important;right:0;text-align:center}
 /* champs de bataille : toute la place restante */
 /* champs de bataille : la place restante, sans défilement interne ni rognage (la page s'allonge si un combat est très chargé) */
 body.rbfit:not(.athome) #bfs{flex:1 1 auto!important;align-items:stretch!important}
 body.rbfit:not(.athome) #bfs .bfart{max-height:56px;overflow:hidden}
 /* main : posée en bas, les cartes dépassent de l'écran et se lèvent au survol */
 body.rbfit:not(.athome) .rfhandhead{display:none!important}
 body.rbfit:not(.athome) #hand{flex:none;margin:0 -8px -8px!important}
 body.rbfit:not(.athome):not(.handfull) #hand{height:132px!important}
 /* colonne de droite */
 body.rbfit:not(.athome) .app>aside{height:var(--fitH)!important;min-height:0;display:flex!important;flex-direction:column;gap:8px!important;overflow:hidden auto;position:sticky;top:6px}
 body.rbfit:not(.athome) .app>aside>.panel{margin:0!important;flex:none}
 body.rbfit:not(.athome) .app>aside .mactbar{flex:none;padding:10px 12px!important}
 body.rbfit:not(.athome) .app>aside .mactbar h3{display:none}
 body.rbfit:not(.athome) .app>aside .mactbar .actions{gap:6px!important}
 body.rbfit:not(.athome) #endturn{padding:11px!important;font-size:16px!important}
 body.rbfit:not(.athome) #fitmore{width:100%;background:transparent;border:1px dashed #3a3c50;color:#a9a6b5}
 body.rbfit:not(.athome) #fitmore:hover{color:var(--ink);border-color:var(--gold)}
 body.rbfit:not(.athome):not(.fitmoreopen) .app>aside :is(.rfmore,#qgDraw,#qgAband,#qgFull,#aispd){display:none!important}
 body.rbfit:not(.athome) #rb-panel-log{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding:10px 12px!important}
 body.rbfit:not(.athome) #rb-panel-log h3{margin:0 0 6px!important}
 body.rbfit:not(.athome) #rb-panel-log .log{flex:1 1 auto;min-height:0;max-height:none!important;overflow:auto}
}
@media ${MQ} and (min-width:1600px){
 body.rbfit:not(.athome) .app{grid-template-columns:minmax(0,1fr) 300px!important}
 body.rbfit:not(.athome) .az{min-height:108px!important}
 body.rbfit:not(.athome) .arow{zoom:.9}
}
@media ${MQ} and (max-height:899px){
 /* écran de portable : unités un peu plus petites sur les champs, en-tête des champs plus serré, main plus basse */
 body.rbfit:not(.athome) #bfs .bf .lane{zoom:.8}
 body.rbfit:not(.athome) #bfs .bf .bfhead{min-height:0!important}
 body.rbfit:not(.athome) #bfs .bf{gap:6px!important;padding:8px 10px!important}
 body.rbfit:not(.athome) #hand{height:110px!important}
}
@media ${MQ} and (min-height:900px){
 body.rbfit:not(.athome) #bfs .bfart{max-height:none}
 body.rbfit:not(.athome) #bfs .bf .lane{min-height:56px!important;padding-top:8px!important;padding-bottom:8px!important}
}
/* unités sur les champs de bataille : carte entière (pas carrée), taille fixe */
@media ${MQ}{
 body.rbfit:not(.athome) #bfs .bf .lane>.unitwrap,body.rbfit:not(.athome) #bfs .bf .lane .unit{width:69px!important;height:96px!important;min-height:0!important;flex:none}
}
/* fenêtre de navigateur sur écran 1080 (940-999 px) : en-têtes des champs resserrés pour agrandir un peu les unités */
@media ${MQ} and (min-height:940px) and (max-height:999px){
 body.rbfit:not(.athome) #bfs .bf .bfhead{min-height:0!important}
 body.rbfit:not(.athome) #bfs .bf{gap:6px!important;padding:8px 10px!important}
 body.rbfit:not(.athome) #bfs .bf .lane>.unitwrap,body.rbfit:not(.athome) #bfs .bf .lane .unit{width:78px!important;height:109px!important}
}
/* écran assez haut : main entière (hauteur et largeur calculées par fan, classe handfull) et unités plus grandes, lisibles sans survol */
@media ${MQ} and (min-height:1000px){
 body.rbfit:not(.athome) #bfs .bf .lane>.unitwrap,body.rbfit:not(.athome) #bfs .bf .lane .unit{width:84px!important;height:117px!important}
}
@media ${MQ} and (min-height:1045px) and (min-width:1500px){
 body.rbfit:not(.athome) #bfs .bf .lane>.unitwrap,body.rbfit:not(.athome) #bfs .bf .lane .unit{width:100px!important;height:140px!important}
 body.rbfit:not(.athome) #bfs .bf .lane .unit .art{width:100%!important;height:100%!important;object-fit:cover}
}
`;
  document.head.appendChild(st);
})();
