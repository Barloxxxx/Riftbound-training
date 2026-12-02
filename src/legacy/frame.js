// Étape « après dessin » partagée par les couches qui mesurent la page après render().
// Lire une taille ou une position (getBoundingClientRect, offsetWidth, clientHeight...) juste après
// avoir modifié la page force le navigateur à recalculer toute la mise en page. Les couches de
// render() le faisaient chacune leur tour (≈ 50 ms par action sur téléphone). Elles confient
// désormais leurs mesures à rbAfterFrame : exécutées une seule fois, juste avant l'affichage
// (requestAnimationFrame), dans l'ordre d'enregistrement, même si render() a été appelé plusieurs fois.
(function(){
  const jobs=new Map(); let pending=false, timer=0;
  function flush(){
    pending=false; clearTimeout(timer);
    const list=[...jobs.values()]; jobs.clear();
    for(const fn of list){ try{ fn(); }catch(e){ console.warn("rbAfterFrame",e); } }
  }
  // key : une tâche par clé et par image (la dernière version de la fonction est gardée, à sa place d'origine)
  window.rbAfterFrame=function(key,fn){
    jobs.set(key,fn);
    if(pending) return;
    pending=true;
    requestAnimationFrame(flush);
    timer=setTimeout(flush,120); // onglet caché : requestAnimationFrame ne passe pas
  };
  window.rbFlushFrame=flush; // tests et cas qui ont besoin des mesures tout de suite
  // Taille de la fenêtre gardée en mémoire : lire innerWidth/innerHeight après une modification de la
  // page force aussi un recalcul de mise en page dans Chrome.
  const vp=window.rbViewport={w:innerWidth,h:innerHeight};
  addEventListener("resize",()=>{vp.w=innerWidth;vp.h=innerHeight;});
})();
