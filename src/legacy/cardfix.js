// ===== Corrections d'effets (audit cartes) =====
(function(){
  try{
    const TXT="Tank. Quand tu me joues sur un champ de bataille, tu peux y déplacer une unité ennemie. Quand je tiens un champ, je retourne dans la main de mon propriétaire.";
    if(C.blitz){C.blitz.text=TXT;delete C.blitz.approx;}
    if(typeof FR_TXT!=="undefined") FR_TXT.blitz=TXT;
    FX.blitz=Object.assign({},FX.blitz||{},{
      onPlay:async(u,s)=>{
        const b=bfOf(u); if(b<0) return;
        const t=await chooseUnit(s,{prompt:"Blitzcrank : tu peux attirer une unité ennemie ici.",optional:true,
          filter:x=>x.owner!==s&&bfOf(x)!==b,
          ai:c=>{const my=G.bfs[b].units.filter(x=>x.owner===s).reduce((a,x)=>a+might(x),0);
            const ok=c.filter(x=>might(x)<my);return ok.length?strongestOf(ok):null;}});
        if(t){const mv=t.moves;moveTo(t,b);t.moves=mv;log(`Blitzcrank attire ${nm(t.k)} sur ${G.bfs[b].name}.`,s);}
      },
      onHold:async(u,s)=>{ if(locate(u.uid)){ bounce(u); } }
    });
  }catch(e){console.warn("cardfix",e);}
})();
// ===== Illustrations des jetons (galerie officielle)
(function(){try{
  Object.assign(IMG,{usprite:"1a90578f055e01515ebfb069dc3dbdba08d24da0-744x1039.png",bird:"949a2e43263a9fe0d957595325c7e2ebe06bf85f-744x1039.png",
    gold:IMG.gold||"e878c39b562a4e870e93b819c6d85cdf3fdc5238-744x1039.png"});
  if(typeof BF_IMG!=="undefined"){BF_IMG.baronpit=BF_IMG.baronpit||"e44f173629322a4e0c32d3f8902c294d4482ef42-1039x744.png";BF_IMG.brush=BF_IMG.brush||"fad09d6bd9bf38e376f430ecb0b400762420d061-1039x744.png";}
  if(typeof reflectionOf==="function"){const _r=reflectionOf;reflectionOf=function(k){const rk=_r(k);try{if(!IMG[rk])IMG[rk]="80327b196c59841a67a65327974a93223a3c541a-744x1039.png";}catch(e){}return rk;};}
}catch(e){console.warn("tokimg",e);}})();
// ===== Défausse jouable : la mention « Défausse » brille quand une carte peut en être jouée
(function(){try{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(G&&G.P&&typeof trashOpts==="function"){const on=!G.over&&G.active==="P"&&mainOK()&&trashOpts("P").length>0;
  document.querySelectorAll('[data-trash="P"],[data-trw="P"]').forEach(e=>{e.classList.toggle("trready",on);e.title=on?"Des cartes peuvent être jouées depuis ta défausse":"";});}}catch(e){}return r;};}catch(e){}})();
// ===== Cartes plus grandes pour lire leur texte (main et main de départ)
(function(){try{
  try{APP_RUNTIME.storage.removeItem("rb_frtx");}catch(e){}
  const css=document.createElement("style");css.textContent=`
#hand{flex-wrap:wrap}
@media(min-width:701px){#mbox .hand:has(>.hcard.img:nth-child(4)):not(:has(>.hcard.img:nth-child(6))){flex-wrap:nowrap!important;justify-content:center}#mbox .hand:has(>.hcard.img:nth-child(4)):not(:has(>.hcard.img:nth-child(6)))>.hcard.img{flex:1 1 0!important;min-width:0;max-width:250px}}
#hand .hcard.img{flex:0 0 196px!important;min-height:0}
.hcard.img.no>.art{filter:grayscale(.35) brightness(.86)!important}
#mbox .hand .hcard.img{flex:0 0 250px!important}
#mbox:has(.hand [data-m]){max-width:min(1120px,96vw)!important;width:auto}
#mbox .hand:has([data-m]){justify-content:center}
.hcard.img>.art{image-rendering:auto}
@media(max-width:700px){#hand .hcard.img{flex:0 0 46vw!important}#mbox .hand .hcard.img{flex:0 0 44vw!important}}
`;document.head.appendChild(css);
}catch(e){console.warn("bigcards",e);}})();
// ===== Panneau d'actions en jeu allégé
(function(){const css=document.createElement("style");css.textContent=`.rfmore .rfproxy{display:none!important}`;document.head.appendChild(css);})();
