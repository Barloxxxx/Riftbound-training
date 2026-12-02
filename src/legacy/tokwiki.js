// Illustrations officielles des jetons (wiki League of Legends) ; l'ancien dessin sert de secours si l'image ne charge pas
(function(){try{
  const W=id=>`https://wiki.leagueoflegends.com/en-us/images/thumb/RB_card_${id}.png/335px-RB_card_${id}.png`;
  const M={sand:"SFD-T02",mech:"SFD-T01",vclone:"VEN-T05",vtentacle:"VEN-T06",bomb:"RAD-T02"};
  const SVG={};
  for(const k in M)if(C[k]){SVG[k]=IMG[k];IMG[k]=W(M[k]);}
  // si l'image du wiki ne charge pas (après les nouvelles tentatives), on remet le dessin intégré
  setInterval(()=>{if(typeof IMG_FAIL==="undefined")return;let ch=false;for(const k in M){if(SVG[k]&&IMG_FAIL.has(W(M[k]))&&IMG[k]!==SVG[k]){IMG[k]=SVG[k];ch=true;}}if(ch&&typeof G!=="undefined"&&G)try{render();}catch(e){}},5000);
}catch(e){console.warn("tokwiki",e);}})();
