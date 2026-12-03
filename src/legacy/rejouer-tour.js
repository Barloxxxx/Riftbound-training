// ===== Rejouer le tour =====
// Au début de ta phase d'action, on garde une copie de la partie. Le bouton « Rejouer le tour » y revient
// (ton tour en cours, ou ton dernier tour si la partie est finie). Les cartes à piocher restent dans le même ordre.
// Désactivé en ligne, en partie chronométrée, dans le tutoriel et les défis. Une partie rejouée ne compte pas dans les statistiques.
(function(){
  const blocked=()=>(typeof NET!=="undefined"&&NET.on)||(typeof SIM!=="undefined"&&SIM)||(typeof TUL!=="undefined"&&TUL)||(G&&G.puzzle)||(typeof CHRONO!=="undefined"&&CHRONO.on);
  RULES.layer("startTurn",{id:"rejouer-tour:7",order:60,file:"legacy/rejouer-tour.js",note:""},_st=>async function(s){const r=await _st.apply(this,arguments);
    if(s==="P"&&G&&!G.over&&G.active==="P"&&G.phase==="action"&&!blocked())APP_RUNTIME.history.captureTurn();
    return r;});
  window.canReplayTurn=()=>APP_RUNTIME.history.canReplayTurn(typeof ANA!=="undefined"&&ANA.busy);
  window.replayTurn=function(){if(!canReplayTurn())return;if(!G.over&&!confirm("Revenir au début de ton tour ? Tout ce que tu as fait ce tour-ci sera annulé."))return;
    if(!APP_RUNTIME.history.replayTurn(typeof ANA!=="undefined"&&ANA.busy))return;
    try{closeModal();}catch(e){}log("⟲ Tour rejoué : retour au début de ton tour (cette partie ne compte plus dans tes statistiques).","S");toast("⟲ Retour au début de ton tour");render();};
  VIEW.layer("render",{id:"rejouer-tour:14",order:390,file:"legacy/rejouer-tour.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{const b=$("replayturn");if(b){b.onclick=replayTurn;b.disabled=!canReplayTurn();b.style.display=blocked()?"none":"";}}catch(e){}return r;});
})();
