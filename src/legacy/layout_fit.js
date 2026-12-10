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
 body.rbfit:not(.athome) #hand{height:132px!important;flex:none;margin:0 -8px -8px!important}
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
/* ta main : les cartes dépassent moins du bas de l'écran, on les voit presque en entier */
@media ${MQ} and (min-height:860px){ body.rbfit:not(.athome) #hand{height:168px!important} }
@media ${MQ} and (min-width:1600px){
 body.rbfit:not(.athome) .app{grid-template-columns:minmax(0,1fr) 300px!important}
 body.rbfit:not(.athome) .az{min-height:108px!important}
 body.rbfit:not(.athome) .arow{zoom:.9}
 body.rbfit:not(.athome) #hand{height:160px!important}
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
/* rangées des joueurs (base, Légende, runes) plus hautes et runes plus grandes : elles prennent la place
   qui restait vide sur les champs de bataille (les champs gardent de quoi poser une rangée d'unités de chaque côté) */
@media ${MQ}{
 body.rbfit:not(.athome) .arow{zoom:1!important}
 /* les rangées des joueurs gardent leur taille ; un champ de bataille rempli défile à l'intérieur au lieu de les écraser */
 body.rbfit:not(.athome) #bfs{flex:1 1 0!important;min-height:0!important;align-items:stretch!important}
 body.rbfit:not(.athome) #bfs .bf{min-height:0!important;overflow:hidden!important}
 body.rbfit:not(.athome) #bfs .bf .lane{min-height:clamp(64px,11vh,150px)!important}
 body.rbfit:not(.athome) #arena>.zone{flex:0 0 auto!important;display:flex!important;flex-direction:column!important}
 /* ta rangée contient aussi la main : même hauteur de rangée que l'adversaire */
 body.rbfit:not(.athome) #arena>.zone.rfme{flex-basis:132px!important}
 body.rbfit:not(.athome) #arena>.zone>.arow{flex:1 1 auto;grid-auto-rows:minmax(0,1fr)!important}
 body.rbfit:not(.athome) .arow .az{min-height:clamp(112px,16vh,260px)!important;height:auto!important}
 body.rbfit:not(.athome) .az .runes .rune,body.rbfit:not(.athome) .az.runes .rune{--rh:clamp(46px,8.5vh,110px);height:var(--rh)!important;width:calc(var(--rh)*.72)!important}
 body.rbfit:not(.athome) .az.runes .azb{gap:5px!important;flex-wrap:wrap}
 /* Légende, champion et unités en base : grandissent avec la rangée */
 body.rbfit:not(.athome) .arow .legend :is(.lcard,.hcard){--lh:clamp(78px,12.5vh,170px);height:var(--lh)!important;width:calc(var(--lh)*.72)!important}
 body.rbfit:not(.athome) .arow .az.base .unitwrap,body.rbfit:not(.athome) .arow .az.base .unit{--uh:var(--bsu,90px);width:calc(var(--uh)*.72)!important;height:var(--uh)!important;zoom:1!important}
 body.rbfit:not(.athome) .arow .az.base .lane{flex-wrap:nowrap!important}
 body.rbfit:not(.athome) .arow .az.base .unit{min-height:0!important}
 body.rbfit:not(.athome) .arow .az.base .unit .art{width:100%!important;height:100%!important;object-fit:cover}
 body.rbfit:not(.athome) .arow{grid-template-columns:minmax(170px,1fr) minmax(0,2.2fr) minmax(260px,1.5fr) 72px 72px!important}
}
@media ${MQ} and (min-width:1600px){ body.rbfit:not(.athome) #arena>.zone.rfme{flex-basis:160px!important} }
@media ${MQ} and (max-height:899px){ body.rbfit:not(.athome) #arena>.zone.rfme{flex-basis:110px!important} }
/* cartes entières (format carte, pas carré) sur les champs de bataille ; leur taille s'adapte pour que tout tienne sans défiler */
@media ${MQ}{
 body.rbfit:not(.athome) #bfs .bf .lane>.unitwrap,body.rbfit:not(.athome) #bfs .bf .lane .unit{--bu:var(--bfu,90px);width:calc(var(--bu)*.72)!important;height:var(--bu)!important;flex:none}
 body.rbfit:not(.athome) #bfs .bf .lane .unit .art{width:100%!important;height:100%!important;object-fit:cover}
 body.rbfit:not(.athome) #bfs .bf .lane{flex-wrap:nowrap!important;min-height:0!important;padding-top:4px!important;padding-bottom:4px!important}
 body.rbfit:not(.athome) #bfs .bf .lane .unit{min-height:0!important}
 /* champ très chargé : la bande d'illustration se replie pour laisser la place aux cartes */
 body.rbfit:not(.athome) #bfs .bf{position:relative;gap:6px!important;padding-top:8px!important;padding-bottom:8px!important}
 body.rbfit:not(.athome) #bfs .bf>.bfart{position:absolute!important;inset:0!important;max-height:none!important;height:100%!important;margin:0!important;opacity:.16;pointer-events:none;z-index:0;overflow:hidden}
 body.rbfit:not(.athome) #bfs .bf>.bfart img{width:100%;height:100%;object-fit:cover}
 body.rbfit:not(.athome) #bfs .bf>:not(.bfart){position:relative;z-index:1}
 /* Légende et champion côte à côte, en entier */
 body.rbfit:not(.athome) .arow{grid-template-columns:minmax(200px,1fr) minmax(0,2.2fr) minmax(260px,1.5fr) 72px 72px!important}
 body.rbfit:not(.athome) .arow .legend>*{flex:none!important}
}
`;
  document.head.appendChild(st);

  // Cartes des champs de bataille et des bases : taille fixe, réduite seulement si une rangée déborde en largeur
  const FIX=90; // taille moyenne et fixe des unités (hauteur en pixels)
  const fitBf=()=>{ if(!matchMedia(MQ).matches) return;
    for(const bf of document.querySelectorAll("body.rbfit:not(.athome) #bfs .bf")){
      const over=()=>[...bf.querySelectorAll(".lane")].some(l=>l.scrollWidth>l.clientWidth+1);
      // taille fixe ; elle ne baisse que si une rangée a trop d'unités pour la largeur
      let u=FIX; bf.style.setProperty("--bfu",u+"px");
      while(u>56&&over()){ u-=4; bf.style.setProperty("--bfu",u+"px"); } }
    // bases : toutes les unités sur une ligne, cartes entières
    const cap=FIX;
    for(const lane of document.querySelectorAll("body.rbfit:not(.athome) .arow .az.base .lane")){
      let u=cap; lane.style.setProperty("--bsu",u+"px");
      while(u>40&&lane.scrollWidth>lane.clientWidth+1){ u-=3; lane.style.setProperty("--bsu",u+"px"); } } };
  let q=0; const later=()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; try{fitBf();}catch(e){} }); };
  const hook=()=>{ const b=document.body; if(!b) return setTimeout(hook,500); new MutationObserver(later).observe(b,{childList:true,subtree:true}); later(); };
  hook(); addEventListener("resize",later);
})();
