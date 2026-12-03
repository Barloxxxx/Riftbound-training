// Classes d'état qui remplacent des sélecteurs CSS :has() sur <body> (phase 4c).
// « body:has(#modal.show) » obligeait le navigateur à revérifier toute la page à chaque modification
// (2 743 fois en 4 tours sur téléphone). La classe est mise à jour seulement quand la fenêtre ou la barre
// de cible s'ouvre ou se ferme. Spécificité conservée dans les règles CSS avec :not(#rb-none) / :not(.rb-none).
(function(){
  const sync=(el,cls,bodyCls)=>{if(!el)return;const up=()=>document.body.classList.toggle(bodyCls,el.classList.contains(cls));
    up();new MutationObserver(up).observe(el,{attributes:true,attributeFilter:["class"]});};
  sync(document.getElementById("modal"),"show","rb-modal-open");   // remplace body:has(#modal.show)
  sync(document.getElementById("tgtbar"),"show","rb-tgt-open");    // remplace body:has(.tgtbar.show)
})();
