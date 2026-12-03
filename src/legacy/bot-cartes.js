// ===== bot : meilleurs choix sur les cartes récentes =====
(function(){
  // Dockside Lock-Up : le bot place l'unité sur le champ qu'il contrôle le plus menacé (unités adverses prêtes qui peuvent y aller), sinon dans sa base
  RULES.layer("playFree",{id:"bot-cartes:4",order:20,file:"legacy/bot-cartes.js",note:"Dockside Lock-Up : le bot place l'unité sur le champ qu'il contrôle le plus menacé (unités adverses "},_pf=>async function(s,k,label,opt={}){if(label==="Dockside Lock-Up"&&s==="O"&&C[k]&&C[k].type==="unit"&&(opt.where==null||opt.where===-1)){
      const ctl=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);const threat=unitsOf("P").filter(u=>u.ready&&bfOf(u)<0).reduce((n,u)=>n+might(u),0);
      if(ctl.length&&threat>0){const mine=i=>G.bfs[i].units.filter(u=>u.owner===s).reduce((n,u)=>n+might(u),0);const best=ctl.slice().sort((a,b)=>mine(a)-mine(b))[0];
        if(mine(best)<=threat){opt={...opt,where:best};return _pf.call(this,s,k,label,opt);}}
      opt={...opt,where:-1};}
    return _pf.call(this,s,k,label,opt);});
  // Divine Judgment : le bot garde ses équipements les plus chers et, forcée de choisir chez l'adversaire, ses moins chers ; elle garde ses runes prêtes d'abord
  const _co=chooseOpt;chooseOpt=async function(s,o){if(o&&o.title==="Divine Judgment"&&s==="O"&&/^Rune à garder/.test(o.body||"")){const ready=o.options.findIndex(x=>/à toi, prête/.test(x.label));if(ready>=0)return _co.call(this,s,{...o,ai:()=>o.options[ready].value});}
    return _co.apply(this,arguments);};
  RULES.layer("chooseGear",{id:"bot-cartes:13",order:20,file:"legacy/bot-cartes.js",note:""},_cg=>async function(s,filter,title,optional){if(s==="O"&&/^Divine Judgment : équipement à garder/.test(title||"")){const refs=allGearRefs().filter(filter);if(!refs.length)return null;
      const own=refs.filter(r=>r.s===s);const pick=own.length?own.sort((a,b)=>C[b.k].e-C[a.k].e)[0]:refs.sort((a,b)=>C[a.k].e-C[b.k].e)[0];
      const i=await _co(s,{title,body:"Choisis un équipement.",options:refs.map((r,i)=>({label:nm(r.k),value:i})),ai:()=>refs.indexOf(pick)});return i==null||i<0?null:refs[i];}
    return _cg.apply(this,arguments);});
})();
