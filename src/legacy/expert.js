// =====================================================================
// bot Expert : au début de chaque tour, le bot essaie plusieurs façons de jouer son tour
// (plus ou moins agressive, défensive, prudente…) sur des copies de la partie, joue
// ensuite le tour adverse à ta place (sans connaître ta main : elle est re-mélangée),
// et garde la façon de jouer qui lui laisse la meilleure position.
// =====================================================================
let EXP_DEPTH=0, SIM_PAUSE=false;
// Réglages de la réflexion (horizon, nombre de plans, tirages, temps, note) : window.EXP_* pour tous ; sur le banc
// d'essai (tools/bot-ab.mjs), window.EXPA ne s'applique qu'au nouveau bot (fixé au début de sa réflexion).
let EXP_CUR=null, EXP_TOP_LVL=0; // niveau du bot qui réfléchit (les copies jouent en Difficile)
const EXPV=n=>EXP_CUR&&EXP_CUR[n]!==undefined?EXP_CUR[n]:window["EXP_"+n];
const EXP_VARIANTS=[
  {name:"standard",f:{}},
  {name:"renforce",f:{reinforce:true}},
  {name:"renforce+attaque",f:{reinforce:true,extra:true}},
  {name:"garde réactions",f:{reinforce:true,reserve:true}},
  {name:"prudente",f:{reinforce:true,block:true}},
  {name:"tout défendre",f:{reinforce:true,extra:true,allin:true}},
];
const EXP_FLAGS=["reserve","block","reinforce","extra","allin","guard"];
function expSetFlags(f){for(const k of EXP_FLAGS)EXPF[k]=!!f[k];EXPF.guard=true;}
function expSeeded(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function expShuffle(arr,rnd){for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
// le bot ne connaît ni ta main, ni l'ordre de ton deck, ni tes cartes cachées, ni l'ordre de son propre deck
function expDeterminize(g,rnd){
  const P=g.P,O=g.O;
  const pool=expShuffle([...P.hand,...P.deck],rnd);
  const hn=P.hand.length; P.hand=pool.slice(0,hn); P.deck=pool.slice(hn);
  for(const bf of g.bfs){if(bf.hidden&&bf.hidden.owner==="P"&&P.deck.length){const i=Math.floor(rnd()*P.deck.length);const k=P.deck[i];P.deck[i]=bf.hidden.k;bf.hidden.k=k;}}
  expShuffle(O.deck,rnd);
  // lecture du jeu adverse : runes encore ouvertes pendant mon tour = il garde sûrement une réaction
  const READ=EXPV("READ")??(EXP_TOP_LVL>=4?0.8:0); // Expert : mesuré 51,5 % contre sans, sur 2160 parties
  if(READ&&P.hand.length){
    const rr=P.runes.filter(r=>r.ready).length, isR=k=>C[k]&&(C[k].speed==="reaction"||C[k].speed==="counter")&&(C[k].e||0)<=rr;
    if(rr>=2&&!P.hand.some(isR)&&rnd()<READ){
      const di=P.deck.findIndex(isR);
      if(di>=0){const hi=Math.floor(rnd()*P.hand.length);[P.hand[hi],P.deck[di]]=[P.deck[di],P.hand[hi]];}
    }
  }
}
// Éléments d'une position du point de vue du joueur x (tools/bot-learn.mjs apprend leur poids sur des parties bot contre bot)
function expFeat(x,myTurn){
  const o=x==="P"?"O":"P",X=G[x],Y=G[o],t=myTurn?1:0;
  const ct=s=>G.bfs.filter(b=>b.ctrl===s).length;
  const us=s=>allUnits().filter(u=>u.owner===s);
  const mt=s=>us(s).reduce((n,u)=>n+might(u),0);
  return [X.score,Y.score,Math.max(0,X.score-5),Math.max(0,Y.score-5),ct(x),ct(o),ct(x)*t,ct(o)*(1-t),mt(x)-mt(o),us(x).length-us(o).length,X.hand.length-Y.hand.length,X.runes.length-Y.runes.length,t];
}
function expEval(){
  const oSlot=SIM.flip?"P":"O", pSlot=SIM.flip?"O":"P";
  const Os=G[oSlot],Ps=G[pSlot];
  if(G.over&&G.winner&&!SIM.draw) return G.winner===oSlot?1000:-1000;
  const ctrlO=G.bfs.filter(b=>b.ctrl===oSlot).length, ctrlP=G.bfs.filter(b=>b.ctrl===pSlot).length;
  const mightOf=s=>allUnits().filter(u=>u.owner===s).reduce((n,u)=>n+might(u),0);
  const sO=Math.min(8,Os.score+ctrlO), sP=Ps.score;
  if(sO>=8) return 500;
  const W=EXPV("W");
  if(W){const f=expFeat(oSlot,G.active===oSlot);return f.reduce((n,x,i)=>n+x*(W[i]||0),0)*(EXPV("WK")||20);}
  if(EXPV("EVAL")===2){
    // valeur des points non linéaire : chaque point compte plus près de la victoire
    const pv=s=>s*10+Math.max(0,s-4)*4+Math.max(0,s-6)*8;
    const pP=Math.min(7,sP+ctrlP*0.6);
    const ready=s=>allUnits().filter(u=>u.owner===s).reduce((n,u)=>n+might(u)*(u.ready?1:0.8),0);
    return pv(sO)-pv(pP)+(ready(oSlot)-ready(pSlot))*0.5+(Os.hand.length-Ps.hand.length)*1.2+(Os.runes.length-Ps.runes.length)*0.6;
  }
  return (sO-sP)*10 - ctrlP*4 + (mightOf(oSlot)-mightOf(pSlot))*0.4 + (Os.hand.length-Ps.hand.length)*1 + (Os.runes.length-Ps.runes.length)*0.5;
}
async function expRollout(realG,variant,seed){
  setGameState(structuredClone(realG)); G.gid=null; G.shownEnd=true; G.combat=null; G.choose=null; G.pay=null;
  const rnd=expSeeded(seed); expDeterminize(G,rnd);
  if(typeof REPLAY!=="undefined")REPLAY=null;
  SIM={flip:false,maxTurns:G.turnNo+(EXPV("HOR")||2),timeout:4000,cancel:false,lvA:3,lvB:4,rollout:true};
  AI_LEVEL=4; expSetFlags(variant.f);
  Math.random=expSeeded(seed^0x9e3779b9);
  let finished=false;
  const tick=()=>{if(finished)return;
    if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}
    if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}
    if(G.combat&&!G.busy)onResolveClick();
    _stSIM(tick,0);};
  tick();
  const run=_runAI_EX();
  const ok=await Promise.race([Promise.resolve(run).then(()=>1,()=>1),new Promise(r=>_stSIM(()=>r(0),SIM.timeout))]);
  const sc=expEval();
  if(!ok){G.over=true;SIM.cancel=true;await Promise.race([Promise.resolve(run).catch(()=>{}),new Promise(r=>_stSIM(r,3000))]);} // la simulation s'arrête ici, jamais sur la vraie partie
  finished=true;
  return sc;
}
async function expPlan(){
  const realG=G, saved={SIM,lvl:AI_LEVEL,rep:typeof REPLAY!=="undefined"?REPLAY:null,st:window.setTimeout,rand:Math.random,f:{...EXPF},undo:APP_RUNTIME.history.snapshotStack()};
  const dets=EXPV("DETS")||3;
  const score=EXP_VARIANTS.map(()=>0);
  EXP_DEPTH=1; SIM_PAUSE=true;
  const st0=saved.st; window.setTimeout=(f,ms,...a)=>st0(f,0,...a);
  try{
    for(let d=0;d<dets;d++){
      const seed=Math.floor(saved.rand()*4294967295);
      for(let v=0;v<EXP_VARIANTS.length;v++){
        try{score[v]+=await expRollout(realG,EXP_VARIANTS[v],seed);}catch(e){score[v]-=50;}
      }
    }
  }finally{
    setGameState(realG); SIM=saved.SIM; AI_LEVEL=saved.lvl; if(typeof REPLAY!=="undefined")REPLAY=saved.rep;
    window.setTimeout=saved.st; Math.random=saved.rand; Object.assign(EXPF,saved.f);
    if(saved.undo){APP_RUNTIME.history.restoreStack(saved.undo);}
    EXP_DEPTH=0; SIM_PAUSE=false;
  }
  let best=0; score.forEach((s,i)=>{if(s>score[best])best=i;});
  expSetFlags(EXP_VARIANTS[best].f);
  G.expLast={name:EXP_VARIANTS[best].name,scores:score.map(s=>Math.round(s/dets))};
  return best;
}
const _runAI_EX=runAI;
runAI=async function(){
  if(AI_LEVEL===4&&aiOn()&&EXP_DEPTH===0&&G&&!G.over&&G.active==="O"&&!G.puzzle&&(window.EXP_MODE==="variants"||window.EXP_MODE==="both")){
    let ind=null;
    if(!SIM){ind=document.createElement("div");ind.className="expthink";ind.textContent="Le bot Expert réfléchit à son tour…";document.body.appendChild(ind);await new Promise(r=>setTimeout(r,60));}
    try{await expPlan();}catch(e){console.warn("expPlan",e);}
    if(ind)ind.remove();
    if(!SIM&&G.expLast) log(`Le bot Expert choisit un plan « ${G.expLast.name} ».`,"S");
  }
  return _runAI_EX.apply(this,arguments);
};
(function(){const s=document.createElement("style");s.textContent=".expthink{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:60;background:var(--panel,#151826);border:1px solid var(--gold,#c8a24a);color:var(--ink);padding:8px 16px;border-radius:20px;box-shadow:0 6px 20px rgba(0,0,0,.4);font-size:14px}";document.head.appendChild(s);})();

// ---------------------------------------------------------------------
// Recherche de plan de déplacement : toutes les répartitions des unités prêtes
// entre « rester », champ 1 et champ 2 sont notées, les meilleures sont jouées
// sur des copies (avec la réponse adverse), et la meilleure est appliquée.
// ---------------------------------------------------------------------
function expPlansFor(g){
  const O=g.O;
  const units=O.base.filter(u=>u.ready&&!u.noMove).sort((a,b)=>might(b,true)-might(a,true));
  if(!units.length) return [];
  // au-delà de 4 unités, les plus faibles se déplacent ensemble
  const groups=units.slice(0,4).map(u=>[u]); if(units.length>4) groups.push(units.slice(4));
  const nb=g.bfs.length, plans=[];
  const total=Math.pow(nb+1,groups.length);
  for(let code=0;code<total;code++){
    let c=code;const asg=[];for(let i=0;i<groups.length;i++){asg.push(c%(nb+1));c=Math.floor(c/(nb+1));}
    const moves=[];for(let b=0;b<nb;b++){const us=[];asg.forEach((a,i)=>{if(a===b+1)us.push(...groups[i]);});if(us.length)moves.push([b,us.map(u=>u.uid)]);}
    plans.push({moves,static:expStatic(g,moves)});
  }
  plans.sort((a,b)=>b.static-a.static);
  return plans;
}
function expStatic(g,moves){
  let v=0;const byUid=uid=>g.O.base.find(u=>u.uid===uid);
  const used=new Set();
  for(const [b,uids] of moves){
    const bf=g.bfs[b], us=uids.map(byUid).filter(Boolean); uids.forEach(x=>used.add(x));
    const camp=bf.key==="warcamp"?1:0;
    const att=us.reduce((n,u)=>n+might(u,true)+camp,0);
    const foes=bf.units.filter(u=>u.owner==="P");
    if(!foes.length){ if(bf.ctrl!=="O") v+=3; else v+=Math.min(att,2)*0.3; v-=us.length*0.3; continue; }
    const def=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0), need=foes.reduce((n,u)=>n+Math.max(1,might(u)+camp)-u.dmg,0);
    if(att>=need&&att>def) v+=4+(bf.ctrl==="P"?2:0);
    else if(att>=need) v+=1.5;
    else v-=att*0.4;
  }
  return v;
}
async function expRolloutPlan(realG,plan,seed){
  setGameState(structuredClone(realG)); G.gid=null; G.shownEnd=true; G.combat=null; G.choose=null; G.pay=null;
  const rnd=expSeeded(seed); expDeterminize(G,rnd);
  if(typeof REPLAY!=="undefined")REPLAY=null;
  SIM={flip:false,maxTurns:G.turnNo+(EXPV("HOR")||(AI_LEVEL>=4?4:2)),timeout:EXP_MDEADLINE?Math.max(600,Math.min(4000,EXP_MDEADLINE-performance.now())):4000,cancel:false,lvA:3,lvB:3,rollout:true};
  AI_LEVEL=3;
  Math.random=expSeeded(seed^0x5bd1e995);
  let finished=false;
  const tick=()=>{if(finished)return;
    if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}
    if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}
    if(G.combat&&!G.busy)onResolveClick();
    _stSIM(tick,0);};
  tick();
  const run=async()=>{
    if(plan.def){await _runAI_EX();return;}
    for(const [b,uids] of plan.moves){
      if(G.over) break;
      const us=uids.map(id=>G.O.base.find(u=>u.uid===id)).filter(u=>u&&u.ready);
      if(us.length) await _moveUnitsX("O",us,b);
      while(G.combat&&!G.over) await new Promise(r=>_stSIM(r,0));
    }
    if(G.over) return;
    endTurn("O"); G.phase="end";
    await startTurn(nextAfter("O"));
  };
  const pr=run();
  const ok=await Promise.race([pr.then(()=>1,()=>1),new Promise(r=>_stSIM(()=>r(0),SIM.timeout))]);
  const sc=expEval();
  if(!ok){G.over=true;SIM.cancel=true;await Promise.race([pr.catch(()=>{}),new Promise(r=>_stSIM(r,3000))]);}
  finished=true;
  return sc;
}
let EXP_MDEADLINE=0;
async function expMovePlan(){
  const realG=G; EXP_TOP_LVL=AI_LEVEL; EXP_CUR=botOn("search")?(window["EXPA"+AI_LEVEL]||window.EXPA||null):null;
  try{return await expMovePlan0(realG);}finally{EXP_CUR=null;}
}
async function expMovePlan0(realG){
  let plans=expPlansFor(realG); if(plans.length<=1) return null;
  const lite=AI_LEVEL===3; // Difficile : recherche allégée
  const top=plans.slice(0,EXPV("TOP")||(lite?2:6));
  if(!top.some(p=>!p.moves.length)) top.push(plans.find(p=>!p.moves.length)); // toujours tester « ne rien bouger »
  top.unshift({def:true,moves:[]}); // et le jeu habituel du bot
  const saved={SIM,lvl:AI_LEVEL,rep:typeof REPLAY!=="undefined"?REPLAY:null,st:window.setTimeout,rand:Math.random,undo:APP_RUNTIME.history.snapshotStack()};
  const dets=EXPV("DETS")||(lite?1:3), score=top.map(()=>0), cnt=top.map(()=>0);
  // Temps de réflexion maximum : sur un téléphone, les 24 simulations pouvaient durer plus d'une minute (écran figé).
  // Quand le temps suffit (ordinateur), le choix est exactement le même qu'avant.
  EXP_MDEADLINE=performance.now()+(EXPV("BUDGET")||(matchMedia("(max-width:700px)").matches?5000:12000));
  EXP_DEPTH=1; SIM_PAUSE=true;
  const st0=saved.st; window.setTimeout=(f,ms,...a)=>st0(f,0,...a);
  try{
    out: for(let d=0;d<dets;d++){const seed=Math.floor(saved.rand()*4294967295);
      for(let i=0;i<top.length;i++){if((d>0||i>0)&&performance.now()>EXP_MDEADLINE)break out;window.rbStep="réflexion attaques "+(d+1)+"/"+dets+" plan "+(i+1)+"/"+top.length;
        try{score[i]+=await expRolloutPlan(realG,top[i],seed);}catch(e){score[i]-=50;}cnt[i]++;}}
  }finally{ EXP_MDEADLINE=0;
    setGameState(realG); SIM=saved.SIM; AI_LEVEL=saved.lvl; if(typeof REPLAY!=="undefined")REPLAY=saved.rep;
    window.setTimeout=saved.st; Math.random=saved.rand;
    if(saved.undo){APP_RUNTIME.history.restoreStack(saved.undo);}
    EXP_DEPTH=0; SIM_PAUSE=false;
  }
  const avg=score.map((s,i)=>cnt[i]?s/cnt[i]:-Infinity);
  let best=0; avg.forEach((s,i)=>{if(s>avg[best]+(best===0?(EXPV("BIAS")??1.5):0))best=i;});
  if(window.EXP_DBG)EXP_DBG.push({t:realG.turnNo,n:top.length,sc:score.map(x=>Math.round(x/dets)),best,mv:top[best].moves&&top[best].moves.length});
  return top[best];
}
// Le plan remplace les déplacements habituels du bot pendant ce tour
let EXP_LOCK=false;
const _moveUnitsLock=moveUnits;
moveUnits=async function(s,units,dest){
  if(s==="O"&&EXP_LOCK&&G.active==="O"&&!G.combat) return [];
  return _moveUnitsLock.apply(this,arguments);
};

RULES.layer("XH.aiTurn",{id:"expert:204",order:110,file:"legacy/expert.js",note:""},_aiTurnPlan=>async()=>{
  EXP_LOCK=false;
  if((AI_LEVEL===4||(AI_LEVEL===3&&L3F("search")))&&aiOn()&&EXP_DEPTH===0&&!G.over&&!G.puzzle&&["plan","both"].includes(window.EXP_MODE||"plan")){
    let ind=null;if(!SIM){ind=document.createElement("div");ind.className="expthink";ind.textContent=AI_LEVEL===4?"Le bot Expert réfléchit à ses attaques…":"Le bot réfléchit à ses attaques…";document.body.appendChild(ind);await new Promise(r=>setTimeout(r,60));}
    let plan=null; try{plan=await expMovePlan();}catch(e){console.warn("expMovePlan",e);}
    if(ind)ind.remove();
    if(plan&&!plan.def){
      for(const [b,uids] of plan.moves){
        if(G.over) break;
        const us=uids.map(id=>G.O.base.find(u=>u.uid===id)).filter(u=>u&&u.ready);
        if(us.length){await _moveUnitsX("O",us,b);await wait(300);}
        while(G.combat&&!G.over) await wait(100);
      }
      EXP_LOCK=true;
      return;
    }
  }
  return _aiTurnPlan();
});

RULES.layer("XH.aiEnd",{id:"expert:224",order:20,file:"legacy/expert.js",note:""},_aiEndPlan=>async()=>{EXP_LOCK=false;if(_aiEndPlan&&!((AI_LEVEL===4||(AI_LEVEL===3&&L3F("search")))&&["plan","both"].includes(window.EXP_MODE||"plan")))await _aiEndPlan();});
// Expert : pas d'unité à 1 Might seule sur Frozen Fortress (elle mourrait avant de marquer)
(function(){const _m=moveUnits;moveUnits=async function(s,units,dest){
 if(s==="O"&&EXP()&&G.active==="O"&&dest>=0&&!G.combat&&units.length){const bf=G.bfs[dest];
  if(bf&&bf.key==="fortress"&&!bf.units.some(u=>u.owner==="P")){
   const ok=units.filter(u=>might(u)-(u.dmg||0)>1);
   if(!ok.length){const alt=G.O.base.filter(u=>u.ready&&!u.noMove&&might(u)>1&&!units.includes(u)).sort((x,y)=>might(x)-might(y))[0];if(alt)units=[alt];else return [];}
   else units=ok;}}
 return _m.call(this,s,units,dest);};})();

// ---------------------------------------------------------------------
// Réflexion sur les cartes : au début de son tour, le bot essaie plusieurs façons de jouer sa main
// (habituelle, moins chères d'abord, sorts après les unités, garder une carte, tout garder, garder du mana)
// sur des copies de la partie jouées jusqu'à l'horizon, et garde la meilleure (G.expPol, lu par runAI).
// ---------------------------------------------------------------------
function expCardPlans(g){
  const O=g.O, en=O.runes.filter(r=>r.ready).length;
  const ks=[...new Set(O.hand)].filter(k=>C[k]&&C[k].type!=="rune"&&C[k].speed!=="counter"&&(C[k].e||0)<=en);
  if(!ks.length) return [];
  const plans=[{name:"habituel"},{name:"moins chères d'abord",cheap:true},{name:"sorts après les unités",spellsLast:true},{name:"tout garder",none:true}];
  if(O.hand.some(k=>REACT_KEYS.includes(k))) plans.push({name:"garder du mana",res:Math.min(3,en)});
  ks.sort((a,b)=>(C[b].e||0)-(C[a].e||0)).slice(0,EXPV("CSKIP")||4).forEach(k=>plans.push({name:"garder "+k,skip:[k]}));
  if(EXPV("CMORE")){
    const sp=ks.filter(k=>C[k].type!=="unit"), un=ks.filter(k=>C[k].type==="unit");
    if(sp.length&&un.length){plans.push({name:"unités seulement",skip:sp});plans.push({name:"sorts seulement",skip:un});}
    if(ks.length>=3)plans.push({name:"garder les 2 plus chères",skip:ks.slice(0,2)});
  }
  return plans;
}
async function expRolloutCards(realG,pol,seed){
  setGameState(structuredClone(realG)); G.gid=null; G.shownEnd=true; G.combat=null; G.choose=null; G.pay=null;
  const rnd=expSeeded(seed); expDeterminize(G,rnd);
  if(typeof REPLAY!=="undefined")REPLAY=null;
  G.expPol=Object.assign({t:G.turnNo},pol);
  SIM={flip:false,maxTurns:G.turnNo+(EXPV("HOR")||4),timeout:EXP_MDEADLINE?Math.max(600,Math.min(4000,EXP_MDEADLINE-performance.now())):4000,cancel:false,lvA:3,lvB:3,rollout:true};
  AI_LEVEL=3;
  Math.random=expSeeded(seed^0x2545f491);
  let finished=false;
  const tick=()=>{if(finished)return;
    if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}
    if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}
    if(G.combat&&!G.busy)onResolveClick();
    _stSIM(tick,0);};
  tick();
  const pr=Promise.resolve(_runAI_EX());
  const ok=await Promise.race([pr.then(()=>1,()=>1),new Promise(r=>_stSIM(()=>r(0),SIM.timeout))]);
  const sc=expEval();
  if(!ok){G.over=true;SIM.cancel=true;await Promise.race([pr.catch(()=>{}),new Promise(r=>_stSIM(r,3000))]);}
  finished=true;
  return sc;
}
async function expCardPlan(){
  const realG=G; EXP_TOP_LVL=AI_LEVEL; EXP_CUR=botOn("search")?(window["EXPA"+AI_LEVEL]||window.EXPA||null):null;
  try{
    const plans=expCardPlans(realG); if(plans.length<=1) return null;
    const saved={SIM,lvl:AI_LEVEL,rep:typeof REPLAY!=="undefined"?REPLAY:null,st:window.setTimeout,rand:Math.random,undo:APP_RUNTIME.history.snapshotStack()};
    const dets=EXPV("CDETS")||3, score=plans.map(()=>0), cnt=plans.map(()=>0);
    EXP_MDEADLINE=performance.now()+(EXPV("CBUDGET")||(matchMedia("(max-width:700px)").matches?4000:8000));
    EXP_DEPTH=1; SIM_PAUSE=true;
    const st0=saved.st; window.setTimeout=(f,ms,...a)=>st0(f,0,...a);
    try{
      out: for(let d=0;d<dets;d++){const seed=Math.floor(saved.rand()*4294967295);
        for(let i=0;i<plans.length;i++){if((d>0||i>0)&&performance.now()>EXP_MDEADLINE)break out;window.rbStep="réflexion cartes "+(d+1)+"/"+dets+" plan "+(i+1)+"/"+plans.length;
          try{score[i]+=await expRolloutCards(realG,plans[i],seed);}catch(e){score[i]-=50;}cnt[i]++;}}
    }finally{ EXP_MDEADLINE=0;
      setGameState(realG); SIM=saved.SIM; AI_LEVEL=saved.lvl; if(typeof REPLAY!=="undefined")REPLAY=saved.rep;
      window.setTimeout=saved.st; Math.random=saved.rand;
      if(saved.undo){APP_RUNTIME.history.restoreStack(saved.undo);}
      EXP_DEPTH=0; SIM_PAUSE=false;
    }
    // un autre plan que l'habituel doit faire nettement mieux, sur les tirages qu'il a tous joués
    const avg=score.map((s,i)=>cnt[i]?s/cnt[i]:-Infinity);
    let best=0; avg.forEach((s,i)=>{if(cnt[i]===cnt[0]&&s>avg[best]+(best===0?(EXPV("CBIAS")??1.5):0))best=i;});
    if(window.EXP_DBG)EXP_DBG.push({cards:true,t:realG.turnNo,plans:plans.map((p,i)=>p.name+":"+Math.round(avg[i])),best:plans[best].name});
    return best?plans[best]:null;
  }finally{EXP_CUR=null;}
}
const _runAI_CARDS=runAI;
runAI=async function(){
  G.expPol=null;
  if(AI_LEVEL===4&&botOn("cards")&&aiOn()&&EXP_DEPTH===0&&G&&!G.over&&G.active==="O"&&!G.puzzle){
    let ind=null;if(!SIM){ind=document.createElement("div");ind.className="expthink";ind.textContent="Le bot Expert réfléchit aux cartes à jouer…";document.body.appendChild(ind);await new Promise(r=>setTimeout(r,60));}
    let pol=null; try{pol=await expCardPlan();}catch(e){console.warn("expCardPlan",e);}
    if(ind)ind.remove();
    if(pol&&G&&!G.over) G.expPol=Object.assign({t:G.turnNo},pol);
  }
  return _runAI_CARDS.apply(this,arguments);
};
