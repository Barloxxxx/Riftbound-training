// Tes cartes cachées (posées face cachée sur un champ) : au survol (ou appui long sur téléphone),
// l'aperçu montre la carte et son effet, comme pour les autres cartes. Jamais celles de l'adversaire.
(function(){
  const src=k=>{try{const s=typeof cardImg==="function"?cardImg(k):"";return s||"";}catch(e){return "";}};
  function decorate(){
    if(typeof G==="undefined"||!G||!G.bfs) return;
    document.querySelectorAll("[data-hid],[data-hid2]").forEach(el=>{
      const i=+(el.dataset.hid!=null?el.dataset.hid:el.dataset.hid2), bf=G.bfs[i];
      const h=bf&&(el.dataset.hid2!=null?bf.hidden2:bf.hidden);
      const mine=h&&h.owner==="P"&&h.k&&h.k!=="back"&&C[h.k];
      const u=mine?src(h.k):"";
      if(u){el.dataset.zoom=u;el.classList.add("rb-hidpeek");}
      else if(el.classList.contains("rb-hidpeek")){delete el.dataset.zoom;el.classList.remove("rb-hidpeek");}
    });
  }
  VIEW.layer("render",{id:"apercu-cachees:15",order:900,file:"legacy/apercu-cachees.js",note:"Aperçu de ses propres cartes cachées"},_r=>function(){const r=_r.apply(this,arguments);if((typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH))return r;try{decorate();}catch(e){}return r;});
})();
