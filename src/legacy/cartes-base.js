// Cartes de base (engine2.js) : effets ajoutés.
// Blitzcrank, Impassive : effets (auparavant dans cardfix.js et tricky.js).
// L'unité attirée conteste le champ, son contrôleur devient l'attaquant (FAQ 8267, 8117, 5394).
FX.blitz=Object.assign({},FX.blitz||{},{
  onPlay:async(u,s)=>{
  const b=bfOf(u);if(b<0)return;
  const t=await chooseUnit(s,{prompt:"Blitzcrank : tu peux attirer une unité ennemie ici.",optional:true,filter:x=>x.owner!==s&&bfOf(x)!==b,
    ai:c=>{const my=G.bfs[b].units.filter(x=>x.owner===s).reduce((a,x)=>a+might(x),0);const ok=c.filter(x=>might(x)<my);return ok.length?strongestOf(ok):null;}});
  if(!t||!locate(u.uid)||bfOf(u)!==b)return;
  await moveFx(s,t,b,"Blitzcrank attire");},
  onHold:async(u,s)=>{ if(locate(u.uid)){ bounce(u); } }
});

// --- Determined Sentry (carte de base) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Determined Sentry (« I can't move to base ») : bloque aussi les déplacements vers la base par effet ; un rappel (recall) n'est pas un déplacement
(function(){RULES.layer("moveFx",{id:"regles:139",order:40,file:"legacy/cartes-base.js",note:"Determined Sentry (« I can't move to base ») : bloque aussi les déplacements vers la base par effet "},_mf=>async function(s,u,dest,label,o){if(dest===-1&&u&&C[u.k]&&C[u.k].noBase){log(`${label?label+" : ":""}${nm(u.k)} ne peut pas aller à la base.`,s);return;}return _mf.apply(this,arguments);});})();
