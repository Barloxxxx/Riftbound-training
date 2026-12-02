// Blitzcrank, Impassive (carte de base) : effets (auparavant dans cardfix.js et tricky.js).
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
