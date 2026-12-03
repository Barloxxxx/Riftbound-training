// Jouer une unité directement sur un champ de bataille que tu contrôles (FAQ 7438, ruling 4240)
(function(){RULES.layer("XH.unitOptions",{id:"regle-champ-controle:2",order:60,file:"legacy/regle-champ-controle.js",note:"Jouer une unité directement sur un champ de bataille que tu contrôles (FAQ 7438, ruling 4240)"},_uo=>(s,k,src,opts,okCost)=>{_uo(s,k,src,opts,okCost);try{
  if(!mainOK(s)||!opts.some(o=>/^Jouer dans ta base/.test(o.label)))return;
  const b=costOf(k,s);if(!okCost(b,false))return;
  G.bfs.forEach((bf,i)=>{if(bf.ctrl===s&&bf.units.some(u=>u.owner===s)&&!bf.units.some(u=>u.owner!==s)&&!opts.some(o=>o.label.includes("sur "+bf.name)))
    opts.push({label:`Jouer sur ${bf.name} (champ contrôlé) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
}catch(e){console.warn(e);}});})();
