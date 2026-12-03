// =====================================================================
// Règle : si, à la fin d'un combat, des unités des deux joueurs se trouvent sur un autre
// champ (ex. une unité déplacée par un sort pendant le combat), un combat s'y déclenche.
// L'attaquant est le joueur qui ne contrôle pas ce champ.
// =====================================================================
(function(){
  async function pendingCombats(){
    for(let guard=0;guard<3;guard++){
      if(!G||G.over||G.combat)return;
      const i=G.bfs.findIndex(bf=>bf.units.some(u=>u.owner==="P")&&bf.units.some(u=>u.owner==="O"));
      if(i<0)return;
      const bf=G.bfs[i];const att=bf.ctrl==="P"?"O":bf.ctrl==="O"?"P":G.active;
      log(`Des unités des deux joueurs se font face sur ${bf.name} : un combat s'y déclenche (${att==="P"?"tu attaques":"l'adversaire attaque"}).`,"S");
      const r=await startCombat(i,att);await r.done;
    }
  }
  
  RULES.layer("resolveCombat",{id:"rulesfix:18",order:60,file:"legacy/rulesfix.js",note:""},_rc=>async function(){
    const C0=G&&G.combat;
    if(!C0||(typeof SIM!=="undefined"&&SIM))return _rc.apply(this,arguments);
    const d=C0.done;let fired=false;
    C0.done=function(){if(fired)return;fired=true;(async()=>{try{await pendingCombats();}catch(e){console.error(e);}d();})();};
    return _rc.apply(this,arguments);
  });
})();

// La decklist adverse n'est pas consultable (comme en vrai)
(function(){const st=document.createElement("style");st.textContent="#decklist{display:none!important}";document.head.appendChild(st);
  const b=document.getElementById("decklist");if(b)b.onclick=()=>{};})();
// Journal : quand une unité meurt de ses dégâts, on dit pourquoi (dégâts subis ce tour-ci contre sa Might)
(function(){RULES.layer("checkDeaths",{id:"rulesfix:31",order:10,file:"legacy/rulesfix.js",note:"Journal : quand une unité meurt de ses dégâts, on dit pourquoi (dégâts subis ce tour-ci contre sa Mi"},_cd=>function(){
  try{if(!(typeof SIM!=="undefined"&&SIM))for(const u of allUnits())if(locate(u.uid)&&lethal(u)){const m=Math.max(1,mightCtx(u));
    const why=G.decree?"un effet tue toute unité blessée ce tour-ci":(u.tmp&&u.tmp.guill)?"marquée pour mourir à la prochaine blessure":u.dmg>=m?`${u.dmg} dégât${u.dmg>1?"s":""} subi${u.dmg>1?"s":""} ce tour-ci pour ${m} Might`:"une blessure suffit (Elder Dragon adverse)";
    log(`${nm(u.k)} : ${why}.`,"S");}}catch(e){}
  return _cd.apply(this,arguments);});})();
