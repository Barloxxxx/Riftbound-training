// En ligne : l'ami qui rejoint voit aussi les animations de sorts.
//  - chez l'hôte (qui calcule la partie) : pendant l'effet d'un sort, l'envoi du plateau est retenu et chaque dégât ou mort
//    est noté ; à la fin part un seul message « fx » : la carte, ces événements et le plateau d'après ;
//  - chez l'invité : la carte est montrée, l'effet est joué sur l'ancien plateau (sorts.js + fx_sequence.js), puis le nouveau
//    apparaît. Les messages suivants attendent leur tour ; s'il prend du retard, il saute les animations.
// Un ancien client ignore « fx » : l'envoi normal du plateau, juste après, suffit. Ne change aucune règle.
(function(){
  if(!window.rbSeq||!window.rbSceau)return;
  const online=()=>typeof NET!=="undefined"&&NET.on, host=()=>online()&&NET.role==="host"&&!!NET.conn, guest=()=>online()&&NET.role==="guest";

  // ---------- côté hôte
  let rec=null;const cartes=[],src=[];
  function envoie(fin){const r=rec;if(!r)return;if(fin)rec=null;if(!host()||r.g!==G)return;
    if(r.fuite){if(fin)scheduleSync();return;}
    netSend({t:"fx",s:swapSide(r.s),k:r.k,ev:r.ev,suite:r.suite,g:ser(guestView())});r.ev=[];r.suite=true;r.t=Date.now();}
  // retient : vrai tant que le plateau ne doit pas partir (8 s au plus) ; force : l'ami vient de revenir, il lui faut le plateau tout de suite
  window.rbNetFx={retient(force){if(!rec)return false;if(rec.g!==G){rec=null;return false;}if(force||Date.now()-rec.t>8000)rec.fuite=true;return !rec.fuite;},flush:()=>envoie(false)};
  RULES.layer("playCard",{id:"net_fx:carte",order:93,file:"legacy/net_fx.js",note:"Retient la carte en cours pour l'ami en ligne"},_p=>async function(s,k){
    if(!host())return _p.apply(this,arguments);const e={s,k};cartes.push(e);
    try{return await _p.apply(this,arguments);}finally{if(rec&&rec.e===e)envoie(true);cartes.splice(cartes.indexOf(e),1);}});
  const _seq=window.rbSeqSpell;window.rbSeqSpell=(a,run)=>{const e=cartes[cartes.length-1];
    if(host()&&!rec&&e&&(C[e.k]||{}).type==="spell"){syncNow();rec={e,s:e.s,k:e.k,g:G,ev:[],suite:false,t:Date.now()};}return _seq(a,run);};
  RULES.layer("spellDamage",{id:"net_fx:degats",order:9002,file:"legacy/net_fx.js",note:"Note les dégâts pour l'ami en ligne"},_s=>function(u){
    if(!rec)return _s.apply(this,arguments);const a=u.dmg||0,r=_s.apply(this,arguments),n=(u.dmg||0)-a;if(rec&&n>0)rec.ev.push({t:"dmg",uid:u.uid,n,src:src.length?src[src.length-1]:null});return r;});
  RULES.layer("kill",{id:"net_fx:morts",order:9002,file:"legacy/net_fx.js",note:"Note les morts pour l'ami en ligne"},_k=>function(u){
    if(!rec||!u)return _k.apply(this,arguments);const e={t:"die",uid:u.uid};rec.ev.push(e);src.push(u.uid);try{return _k.apply(this,arguments);}finally{src.pop();if(locate(u.uid))e.t="saved";}});
  // une question ou un combat pendant l'effet : l'ami voit d'abord ce qui vient de se passer
  for(const [reg,noms] of [[RULES,["chooseUnit","chooseOpt","pay","maybeCombat"]],[VIEW,["pickUnitP","pickBFP","pickOptionP"]]])for(const n of noms)
    reg.layer(n,{id:"net_fx:"+n,order:9002,file:"legacy/net_fx.js",note:"Envoie à l'ami ce qui vient de se passer avant une question ou un combat"},_c=>function(){if(rec)envoie(n==="maybeCombat");return _c.apply(this,arguments);});
  const _ap=afterPlayed;
  afterPlayed=function(s,k){try{const e=cartes[cartes.length-1];if(host()&&e&&e.k!==k&&rbSceau.estContre(k))netSend({t:"fxc",s:swapSide(s),k,vise:e.k});}catch(x){}return _ap.apply(this,arguments);};

  // ---------- côté invité
  const file=[];let encours=false;
  async function joue(m){const c=C[m.k];let fait=false;const applique=()=>{if(!fait){fait=true;guestApply(m.g);}};
    try{if(c&&G&&rbSeq.peut()&&Array.isArray(m.ev)){let pos=rbSceau.centre(m.s);
        if(m.s==="O"&&!m.suite)pos=await rbReveal("O",m.k,c.speed==="reaction"?"Réaction":c.speed==="action"?"Action":"Sort",true)||pos;
        rbSceau.distant(m);if(rbSeq.distant(applique,m.ev))await rbSeq.endSpell({s:m.s,k:m.k,pos});}
    }catch(e){console.warn("net_fx",e);}
    applique();}
  async function vide(suite){if(encours)return;encours=true;
    try{while(file.length){let m=file.shift();
        if(m.t==="state"&&file[0]&&file[0].t==="state")continue;
        // plusieurs morceaux du même sort déjà arrivés (Icathian Rain…) : une seule animation, tous les impacts dans l'ordre
        while(m.t==="fx"&&file[0]&&file[0].t==="fx"&&file[0].suite&&file[0].k===m.k&&file[0].s===m.s){const n=file.shift();m={...n,suite:m.suite,ev:(m.ev||[]).concat(n.ev||[])};}
        const retard=file.filter(x=>x.t==="fx").length>1;
        if(m.t==="fx"){if(retard)guestApply(m.g);else await joue(m);}
        else if(m.t==="fxc"){if(!retard&&G&&rbSeq.peut()&&C[m.k]&&C[m.vise])await rbSceau.montreContre(m.s,m.k,m.vise);}
        else suite(m);}
    }catch(e){console.warn("net_fx",e);}finally{encours=false;}}
  VIEW.layer("netOnMessage",{id:"net_fx:messages",order:9000,file:"legacy/net_fx.js",note:"Joue les sorts chez l'ami en ligne, dans l'ordre d'arrivée"},_nm=>function(m){
    if(!m||!guest())return _nm.apply(this,arguments);
    if(m.t==="reset"||m.t==="left"){file.length=0;rbSeq.abort();return _nm.apply(this,arguments);}
    if(m.t==="fx"||m.t==="fxc"||(encours&&/^(state|ask|toss|match|pickdeck)$/.test(m.t))){file.push(m);vide(x=>_nm.call(this,x));return;}
    return _nm.apply(this,arguments);});
})();
