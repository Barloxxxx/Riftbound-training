// =====================================================================
// Extension Spiritforged (SFD) : équipements génériques (Equip, Quick-Draw,
// Weaponmaster), Repeat, jetons Gold et Mech, nouvelles légendes et champs.
// Cartes bannies non programmées : Draven Vanquisher, Called Shot,
// Stellacorn Herder, Emperor's Dais.
// =====================================================================
const SFD_BANNED=new Set(["020","048","122","207"]);
const SFD_EXISTING={"033":"doran","042":"brutal","057":"irelia","097":"punch","133":"boots","139":"edge","145":"switch","153":"eye","154":"guards","161":"bfsword","163":"deathgrip","177":"azirS","198":"arise"};
const SFD_BF={forge:"208",monument:"209",hall:"210",marai:"211",minefield:"212",ornnforge:"213",nexus:"214",ravenbloom:"215",rockfall:"216",seat:"217",sunken:"218",papertree:"219",hoard:"220",veiled:"221"};
const SFD_BF_FR={
  forge:"Tant que tu contrôles ce champ, ta Légende a « Épuiser : attache un de tes équipements à une de tes unités ».",
  monument:"Personne ne peut marquer ici avant son 3ᵉ tour.",
  marai:"Tant que tu contrôles ce champ, tes coûts de Repeat coûtent 1 énergie de moins.",
  minefield:"Quand tu conquiers ici, les 2 cartes du dessus de ton deck vont dans ta défausse.",
  ornnforge:"Tant que tu contrôles ce champ, ton premier équipement (non-jeton) de chaque tour coûte 1 énergie de moins.",
  nexus:"Quand tu tiens ce champ, tu peux recycler 4 runes (toutes couleurs) pour marquer 1 point.",
  ravenbloom:"Quand tu défends ici, révèle le dessus de ton deck : un sort va dans ta main, sinon il est recyclé.",
  rockfall:"Aucune unité ne peut être jouée ici.",
  sunken:"Quand tu conquiers ici avec une unité Mighty (5+), tu peux payer 1 énergie pour piocher 1.",
  papertree:"Quand tu tiens ce champ, chaque joueur canalise 1 rune épuisée.",
  hoard:"Quand tu conquiers ici, tu peux payer 1 énergie pour un jeton Gold épuisé.",
  veiled:"Quand tu conquiers ici, tu peux redresser un de tes équipements ; si c'est un équipement attaché, tu peux le détacher.",
};

// ---------- Jetons ----------
C.gold={name:"Gold",type:"gear",dom:"A",e:0,p:{},token:true,text:"Jeton équipement. Épuiser et détruire : +1 rune recyclée de n'importe quelle couleur (utilisable en payant)."};
C.mech={name:"Mech",type:"unit",dom:"M",e:0,p:{},might:3,token:true,tags:["Mech"],text:"Jeton Mech 3 Might."};
ADD_GEAR.gold={X:1};
function addGold(s,n=1,label){for(let i=0;i<n;i++)gearOf(s).push({gid:APP_RUNTIME.state.ids.next(),k:"gold",ready:false});log(`${label?label+" : ":""}${n} jeton(s) Gold épuisé(s) ${SAY(s,"pour toi","pour l'adversaire")}.`,s);}
function mechs(s,n,where=-1,label){for(let i=0;i<n;i++)addToken(s,"mech",where);log(`${label?label+" : ":""}${n} jeton(s) Mech 3 Might ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
function sands(s,n,where=-1,label){for(let i=0;i<n;i++){const u=addToken(s,"sand",where);if(hasLeg(s,"azir"))weaponmaster(u);}log(`${label?label+" : ":""}${n} Sand Soldier 2 Might ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
(function(){
  
  RULES.layer("useSource",{id:"spiritforged:34",order:10,file:"legacy/spiritforged.js",note:""},_use=>function(s,g){
    if(g.k!=="gold") return _use(s,g);
    {const L=gearOf(s);L.splice(L.indexOf(g),1);G[s].pool.X=(G[s].pool.X||0)+1;log("Gold : +1 rune recyclée (toutes couleurs), le jeton est détruit.",s);
      if(hasLeg(s,"renata")&&G[s].score>=5){G[s].pool.e+=1;log("Légende Renata : le Gold donne aussi +1 énergie.",s);}}
  });
  
  RULES.layer("killGearRef",{id:"spiritforged:40",order:10,file:"legacy/spiritforged.js",note:""},_kg=>function(ref,label){_kg(ref,label);if(C[ref.k]&&C[ref.k].token){const T=G[ref.s].trash,i=T.lastIndexOf(ref.k);if(i>=0)T.splice(i,1);}});
  // les jetons ajoutés pendant que l'ADD_GEAR gère le paiement automatique : gold ne sert qu'une fois
})();

// ---------- Utilitaires ----------
(function(){RULES.layer("addToken",{id:"spiritforged:45",order:10,file:"legacy/spiritforged.js",note:"---------- Utilitaires ----------"},_at=>function(s,k,where=-1,ready=false){return _at(s,k,where,ready||(!!C[k].token&&unitsOf(s).some(x=>x.k==="s171")));});})();
const isMech=u=>u.k==="mech"||hasTag(u.k,"Mech")||u.gear.some(g=>g.k==="s073");
const gearCount=s=>allGearRefs().filter(r=>r.s===s).length;
const equipRefs=s=>allGearRefs().filter(r=>r.s===s&&C[r.k].equip&&r.kind!=="board");
const hasEq=(u,k)=>u.gear.some(g=>g.k===k);
const enemyHere=(u)=>hereUnits(u).filter(x=>x.owner!==u.owner);
function recallU(u,label){const L=locate(u.uid);if(!L||L.bf<0)return;L.arr.splice(L.arr.indexOf(u),1);G[u.owner].base.push(u);if(label)log(`${label} : ${nm(u.k)} retourne dans sa base.`,u.owner);normCtrl();}
function moveTo(u,b){const L=locate(u.uid);if(!L)return;L.arr.splice(L.arr.indexOf(u),1);(b>=0?G.bfs[b].units:G[u.owner].base).push(u);u.moves=(u.moves||0)+1;normCtrl();}
const yesNo=(s,title,body,ai)=>chooseOpt(s,{title,body,options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>ai===undefined?true:!!(typeof ai==="function"?ai():ai)});
async function payMaybe(s,cost,title,body,ai,isSpell=false){
  if(!canPay(s,cost,isSpell)) return false;
  const y=await yesNo(s,title,`${body} (${costLabel(cost)})`,ai); if(!y) return false;
  return await pay(s,cost,isSpell,title);
}
function reducePower(cost,n){const p={...cost.p};for(const d of ["A",...Object.keys(p)]){while(n>0&&p[d]>0){p[d]--;n--;}}return {e:cost.e,p};}
function assaultOf(u){return Math.max(0,might(u,true)-might(u,false));}
async function revealTop(s,n){const D=G[s].deck;if(D.length&&unitsOf(s).some(u=>u.k==="s018"))await vision(s,"Void Hatchling");const r=D.splice(0,Math.min(n,D.length));
  r.filter(k=>k==="s175").forEach(()=>{G[s].pool.e+=2;log("Undertitan est révélée : +2 énergie.",s);});return r;}
const NONHAND_DISC={s010:2,s164:2};
function costNH(k,s){const c=costOf(k,s);return {e:Math.max(0,c.e-(NONHAND_DISC[k]||0)),p:c.p};}
// Unité jouée depuis ailleurs que la main (Rek'Sai, Breacher : Accelerate)
async function putUnitNH(s,k,where=-1){
  let ready=false;const acc={e:1,p:{[C[k].dom==="A"?"A":C[k].dom]:1}};
  if(unitsOf(s).some(u=>u.k==="s029")&&canPay(s,acc,false)&&await yesNo(s,"Rek'Sai, Breacher",`${nm(k)} a Accelerate : payer ${costLabel(acc)} pour qu'elle arrive prête ?`,true)&&await pay(s,acc,false,"Accelerate"))ready=true;
  const u=await putUnit(s,k,{where});if(ready&&locate(u.uid))u.ready=true;return u;}
async function playFromReveal(s,k,{free=false,discE=0,where=-1,label=""}={}){
  const c=C[k]; let cost=free?{e:0,p:{}}:costNH(k,s); cost={e:Math.max(0,cost.e-discE),p:cost.p};
  if(!canPay(s,cost,c.type==="spell")){G[s].deck.push(k);log(`${label} : ${nm(k)} ne peut pas être payée, elle est recyclée.`,s);return false;}
  if(!(await pay(s,cost,c.type==="spell",nm(k)))){G[s].deck.push(k);return false;}
  log(`${label} : ${SAY(s,"tu joues","l'adversaire joue")} ${nm(k)}.`,s);
  if(c.type==="unit") await putUnitNH(s,k,where);
  else if(c.type==="spell"){await castFree(s,k,{payPower:false});if(!c.banish)G[s].trash.push(k);}
  else {if(c.equip)G[s].gearFree.push(k);else gearOf(s).push({gid:APP_RUNTIME.state.ids.next(),k,ready:!c.entersExhausted});}
  afterPlayed(s,k); return true;
}

// ---------- Équipements : coûts d'équipement, attacher, Quick-Draw, Weaponmaster ----------
function equipCostOf(gk,s){const c=C[gk];let cost=c.eqCost?{e:c.eqCost.e||0,p:{...c.eqCost.p}}:{e:0,p:{[c.dom]:1}};return cost;}
const quickDraw=(s,k)=>C[k].equip&&(C[k].quickDraw||unitsOf(s).some(u=>u.k==="s054"));
function detachRef(r){ // enlève l'équipement de là où il est, sans le détruire
  if(r.kind==="att"){r.u.gear.splice(r.u.gear.indexOf(r.g),1);}
  else if(r.kind==="free"){const i=G[r.s].gearFree.indexOf(r.k);if(i>=0)G[r.s].gearFree.splice(i,1);}
}
async function attachGear(u,gk,s,label){
  u.gear.push({k:gk,turn:G.turnNo});
  log(`${label?label+" : ":""}${nm(gk)} est attaché à ${nm(u.k)} (+${C[gk].bonus||0} Might).`,s);
  if(u.k==="s119"&&canPay(s,{e:1,p:{}},false)) later(async()=>{if(await payMaybe(s,{e:1,p:{}},"Jax, Unrelenting","Payer 1 énergie pour piocher 1 ?",true))drawN(s,1,"Jax");});
  if(u.k==="s049") later(async()=>{const used=u.tmp.aph||(u.tmp.aph=[]);const opts=[{label:"Redresser 2 runes",value:"r"},{label:"Canaliser 1 rune épuisée",value:"c"},{label:"Buffer une unité alliée",value:"b"}].filter(o=>!used.includes(o.value));if(!opts.length)return;
    const v=await chooseOpt(s,{title:"Aphelios, Exalted",body:"Choisis un effet (un seul de chaque par tour).",options:opts,ai:o=>o[o.length>1&&G[s].runeDeck.length?1:0].value});used.push(v);
    if(v==="r"){let n=0;G[s].runes.forEach(r=>{if(!r.ready&&n<2){r.ready=true;n++;}});log(`Aphelios : ${n} rune(s) se redressent.`,s);}
    else if(v==="c")channelN(s,1,"Aphelios");else{const t=strongestOf(unitsOf(s).filter(x=>!x.buff));if(t)buffUnit(t,"Aphelios");}});
}
async function equipFrom(s,r,t,{reduce=0,free=false,label}={}){
  const gk=r.k; let cost=free?{e:0,p:{}}:equipCostOf(gk,s,t); if(reduce)cost=reducePower(cost,reduce);
  if(!free&&C[gk].eqExtra&&!C[gk].eqExtra(s,true)){toast&&s==="P"&&toast(`Coût supplémentaire impossible pour ${nm(gk)}.`);return false;}
  if(!(await payGear(s,cost,`Équiper ${nm(gk)}`))) return false;
  if(!free&&C[gk].eqExtra&&!(await C[gk].eqExtra(s,false))) return false;
  detachRef(r); await attachGear(t,gk,s,label||(s==="P"?"Tu équipes":"L'adversaire équipe")); render(); return true;
}
const bestHolder=(c,gk)=>[...c].sort((a,b)=>(atBF(b)?1:0)-(atBF(a)?1:0)||might(b)-might(a))[0];
RULES.layer("equipSide",{id:"spiritforged:105",order:10,file:"legacy/spiritforged.js",note:""},()=>async function(s,i,t){
  const gk=G[s].gearFree[i]; if(!gk) return;
  if(!t) t=await chooseUnit(s,{prompt:`Choisis l'unité qui reçoit ${nm(gk)} (${costLabel(equipCostOf(gk,s))}).`,filter:u=>u.owner===s,optional:true,ai:c=>bestHolder(c,gk)});
  if(!t||t.owner!==s) return;
  await equipFrom(s,{s,k:gk,kind:"free"},t); await flushLater(); render();
});
VIEW.layer("equipP",{id:"spiritforged:111",order:20,file:"legacy/spiritforged.js",note:""},()=>async function(i){await equipSide("P",i);});
RULES.layer("aiEquip",{id:"spiritforged:112",order:10,file:"legacy/spiritforged.js",note:""},()=>async function(){
  const O=G.O;
  for(let i=O.gearFree.length-1;i>=0;i--){
    const gk=O.gearFree[i], tgt=bestHolder(unitsOf("O"),gk); if(!tgt) continue;
    if(!canPay("O",equipCostOf(gk,"O"),false)||(C[gk].eqExtra&&!C[gk].eqExtra("O",true))) continue;
    if(C[gk].eqExtra&&gk==="s178"&&unitsOf("O").length<2) continue;
    await equipFrom("O",{s:"O",k:gk,kind:"free"},tgt);
  }
  await flushLater();
});
async function playEquip(s,k,o){
  const c=C[k]; const cost=costOf(k,s,{});
  if(!(await payGear(s,cost,nm(k)))) return false;
  takeCard(s,k,o); G[s].playedGear=true;
  log(`${SAY(s,"Tu joues","L'adversaire joue")} ${nm(k)}.`,s);
  if(FX[k]&&FX[k].onPlayGear) await FX[k].onPlayGear(null,s);
  if(quickDraw(s,k)&&unitsOf(s).length){
    const t=await chooseUnit(s,{prompt:`Quick-Draw : ${nm(k)} s'attache gratuitement à une de tes unités.`,filter:x=>x.owner===s,ai:cc=>bestHolder(cc,k)});
    if(t) await attachGear(t,k,s,"Quick-Draw"); else G[s].gearFree.push(k);
  } else {
    G[s].gearFree.push(k);
    if(unitsOf(s).length&&canPay(s,equipCostOf(k,s),false)&&(!c.eqExtra||c.eqExtra(s,true))){
      if(s==="O"&&!isRemote(s)) await aiEquip();
      else{const y=await chooseOpt(s,{title:nm(k),body:`Équiper ${nm(k)} maintenant ? (coût : ${costLabel(equipCostOf(k,s))})`,options:[{label:"Choisir l'unité à équiper",value:true},{label:"Plus tard",value:false}]});
        if(y) await equipSide(s,G[s].gearFree.lastIndexOf(k));}
    }
  }
  afterPlayed(s,k); checkDeaths(); await flushLater(); render(); return true;
}
async function weaponmasterSFD(u,s){
  const refs=equipRefs(s).filter(r=>!(r.kind==="att"&&r.u===u)); if(!refs.length) return;
  const can=refs.filter(r=>canPay(s,reducePower(equipCostOf(r.k,s,u),1),false)&&(!C[r.k].eqExtra||C[r.k].eqExtra(s,true)));
  if(!can.length){log(`Weaponmaster (${nm(u.k)}) : aucun équipement ne peut être payé maintenant.`,s);return;}
  const i=await chooseOpt(s,{title:`Weaponmaster (${nm(u.k)})`,body:"Équiper un de tes équipements sur cette unité (1 rune à recycler de moins, même s'il est déjà attaché) ?",
    options:can.map((r,i)=>({label:`${nm(r.k)} (+${C[r.k].bonus||0})${r.kind==="att"?" — sur "+nm(r.u.k):" — libre"} : ${costLabel(reducePower(equipCostOf(r.k,s,u),1))}`,value:i})).concat([{label:"Non",value:-1}]),
    ai:o=>{const f=o.filter(x=>x.value>=0&&can[x.value].kind==="free");return f.length?f.sort((a,b)=>(C[can[b.value].k].bonus||0)-(C[can[a.value].k].bonus||0))[0].value:-1;}});
  if(i==null||i<0) return;
  await equipFrom(s,can[i],u,{reduce:1,label:"Weaponmaster"});
}

// Sand Soldiers (Légende Azir) : Weaponmaster normal — on te propose quel équipement attacher (coût réduit de 1 Puissance), ou aucun
RULES.layer("weaponmaster",{id:"spiritforged:153",order:10,file:"legacy/spiritforged.js",note:"Sand Soldiers (Légende Azir) : Weaponmaster normal — on te propose quel équipement attacher (coût ré"},()=>function(u){const s=u.owner;later(async()=>{if(locate(u.uid)&&!G.over)await weaponmasterSFD(u,s);});});

// ---------- Repeat ----------
function repCostOf(s,k,f){
  let c=f.rep?{e:f.rep.e||0,p:{...(f.rep.p||{})}}:null;
  if(!c&&G[s].portal){c=costOf(k,s);}
  if(!c&&C[k]&&C[k].type==="spell"&&G.combat&&G.bfs[G.combat.b]&&G.bfs[G.combat.b].units.some(u=>u.owner===s&&u.k==="u146"))c={e:2,p:{Ch:1}}; // Syndra, Transcendent
  if(!c) return null;
  if(G.bfs.some(b=>b.key==="marai"&&b.ctrl===s)) c.e=Math.max(0,c.e-1);
  return c;
}
function withRepeat(k){
  const f=FX[k]; if(!f||f.__rep||!f.run) return; f.__rep=true; const run=f.run;
  f.run=async(s,T,ctx)=>{
    await run(s,T,ctx); checkDeaths();
    const cost=repCostOf(s,k,f); if(G[s].portal&&!f.rep) G[s].portal=false;
    if(!cost||!canPay(s,cost,true)||G.over) return;
    const aiT=()=>f.tg?(f.aiMain?f.aiMain(s):null):(f.aiMain?f.aiMain(s):(f.hyp&&G.combat?[]:null));
    const y=await chooseOpt(s,{title:`${nm(k)} : Repeat`,body:`Payer ${costLabel(cost)} pour répéter l'effet ?`,options:[{label:"Répéter",value:true},{label:"Non",value:false}],ai:()=>!!aiT()&&readyE(s)>=cost.e+1});
    if(!y) return;
    let T2=[];
    if(f.tg){
      if(s==="O"&&!isRemote(s)){T2=aiT()||[];if(T2.length<f.tg.length)return;}
      else for(const spec of f.tg){const u=await chooseUnit(s,{prompt:`(Repeat) ${spec.prompt}`,filter:tgFilter(spec,s,T2,ctx||{}),optional:true,ai:c=>c[0]});if(!u)return;T2.push(u);}
    }
    if(!(await pay(s,cost,true,`${nm(k)} (Repeat)`))) return;
    log(`${nm(k)} est répété !`,s);
    await run(s,T2,ctx); checkDeaths();
  };
}

// ---------- Définitions des cartes Spiritforged ----------
// f : propriétés (fusionnées dans C) ; x : effets (FX) ; x.eq : effets quand l'équipement est attaché ; rep : coût de Repeat
const gearTarget=(s,label,filter)=>chooseGear(s,filter||(()=>true),label);
const SDEF={
  // ===== FURY =====
  "001":{x:{tg:[{who:"friendly",at:"bf",prompt:"Against the Odds : choisis une unité alliée sur un champ de bataille."}],run:async(s,T)=>{const n=2*enemyHere(T[0]).length;T[0].mods.push(n);log(`${nm(T[0].k)} +${n} Might ce tour-ci.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:2*enemyHere(T[0]).length}})}},
  "002":{},
  "003":{rep:{e:1},x:{tg:[{who:"any",prompt:"Blood Rush : choisis une unité (Assault 2 ce tour-ci)."}],run:async(s,T)=>{T[0].assault+=2;log(`${nm(T[0].k)} gagne Assault 2 ce tour-ci.`,s);},hyp:(s,T)=>isAttacking(T[0])?{plus:{[T[0].uid]:2}}:{},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>u.ready&&bfOf(u)<0));return t&&G[s].hand.length<=3?[t]:null;}}},
  "004":{x:{run:async(s)=>{G[s].unitsReady=true;log("Bushwack : tes unités arrivent prêtes ce tour-ci.",s);addGold(s,1,"Bushwack");},aiMain:s=>G[s].hand.some(k=>C[k].type==="unit"&&C[k].e<=readyE(s)-2)?[]:null}},
  "005":{x:{run:async(s)=>{const r=await gearTarget(s,"Detonate : détruire un équipement");if(r){killGearRef(r,"Detonate");drawN(r.s,2,"Detonate");}},aiMain:s=>allGearRefs().some(r=>r.s!==s&&!C[r.k].token&&C[r.k].e>=2)?[]:null}},
  "006":{},
  "007":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Gem Jammer : une unité gagne Ganking ce tour-ci.",filter:x=>x.owner===s,optional:true,ai:c=>strongestOf(c.filter(atBF))});if(t){t.tmp.gank=true;log(`${nm(t.k)} gagne Ganking ce tour-ci.`,s);}}}},
  "008":{},"009":{},"010":{},
  "011":{x:{run:async(s)=>{const r=await chooseGear(s,x=>C[x.k].equip&&x.kind!=="board"&&unitsOf(x.s).length>0,"Angle Shot : quel équipement ?");
      if(r){const t=await chooseUnit(s,{prompt:`Angle Shot : à quelle unité (même contrôleur) attacher ${nm(r.k)} ? (Annuler = le détacher)`,filter:x=>x.owner===r.s&&x!==r.u,optional:true,ai:c=>r.s===s?bestHolder(c):null});
        detachRef(r);if(t)await attachGear(t,r.k,r.s,"Angle Shot");else{G[r.s].gearFree.push(r.k);log(`Angle Shot : ${nm(r.k)} est détaché.`,s);}}
      drawN(s,1,"Angle Shot");},aiMain:s=>(G[s].gearFree.length&&unitsOf(s).length)||allGearRefs().some(r=>r.s!==s&&r.kind==="att")?[]:null}},
  "012":{f:{costFn:(k,s,e)=>Math.max(1,e-G[s].played)}},
  "013":{f:{extraCost:{F:1},extraE:1,extraLabel:"Payer 1 énergie + 1 Furie de plus : 2 dégâts"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const t=await chooseUnit(s,{prompt:"Blast Corps Cadet : 2 dégâts à une unité sur un champ de bataille.",filter:atBF,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))});if(t){spellDamage(t,2);checkDeaths();}}}},
  "014":{},
  "015":{f:{playOnlyConq:true}},
  "016":{x:{eq:{onAttack:async(u,s,b)=>{await eqDmg(u,s,b,2,"Recurve Bow");},onDefend:async(u,s,b)=>{await eqDmg(u,s,b,2,"Recurve Bow");}}}},
  "017":{x:{tg:[{who:"any",at:"bf",prompt:"Sudden Storm : 2 dégâts à une unité sur un champ (4 si elle attaque)."}],run:async(s,T)=>{spellDamage(T[0],isAttacking(T[0])?4:2);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],isAttacking(T[0])?4:2):{},aiMain:s=>bestKill(s,2)}},
  "018":{},
  "019":{x:{gact:{label:"1 énergie + 1 Furie, recycler une unité de ta défausse, épuiser : jeton Mech 3",cost:{e:1,p:{F:1}},can:(g,s)=>g.ready&&G[s].trash.some(k=>C[k].type==="unit"),run:async(g,s)=>{const i=await chooseTrashUnit(s,null,"Assembly Rig : recycler une unité");const S=G[s];const j=i!=null?i:S.trash.findIndex(k=>C[k].type==="unit");if(j<0)return;S.deck.push(S.trash.splice(j,1)[0]);mechs(s,1,-1,"Assembly Rig");},ai:(g,s)=>readyE(s)>=3}}},
  "021":{x:{dk:(u,s)=>{mechs(s,2,-1,"Ferrous Forerunner");}}},
  "022":{},
  "023":{rep:{e:2,p:{F:1}},x:{tg:[{who:"any",at:"bf",prompt:"Piercing Light : 2 dégâts à une unité sur un champ."}],run:async(s,T)=>{spellDamage(T[0],2);const t=await chooseUnit(s,{prompt:"Piercing Light : 2 dégâts à une autre unité (optionnel).",filter:x=>x!==T[0]&&atBF(x),optional:true,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||null});if(t)spellDamage(t,2);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],2):{},aiMain:s=>bestKill(s,2)}},
  "024":{x:{onAttack:async(u,s,b)=>{const H=G[s].hand.map((k,i)=>[k,i]).filter(([k])=>C[k].equip&&C[k].e<=2);if(!H.length)return;
      const i=await chooseOpt(s,{title:"Rell, Magnetic",body:"Jouer gratuitement un équipement (2 énergie max) de ta main et l'attacher à Rell ?",options:H.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o[0].value});
      if(i==null||i<0)return;const k=G[s].hand.splice(i,1)[0];log(`Rell, Magnetic joue ${nm(k)} gratuitement.`,s);await attachGear(u,k,s,"Rell");afterPlayed(s,k);}}},
  "025":{f:{ambush:true}},
  "026":{x:{onConquer:async(u,s)=>{const M=G[s].trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"&&hasTag(k,"Mech"));const others=unitsOf(s).filter(x=>x!==u);if(!M.length||!others.length)return;
      const r=await chooseUnit(s,{prompt:"Rumble, Hotheaded : tu peux recycler une autre unité alliée pour jouer un Mech de ta défausse (moins cher de sa Might).",filter:x=>x.owner===s&&x!==u,optional:true,ai:c=>weakestOf(c.filter(x=>C[x.k].token))||null});if(!r)return;
      const red=might(r);const i=await chooseOpt(s,{title:"Rumble, Hotheaded",body:"Quel Mech jouer ?",options:M.map(([k,i])=>({label:`${nm(k)} (${Math.max(0,C[k].e-red)} énergie)`,value:i})),ai:o=>o[0].value});const k=G[s].trash[i];
      const cost={e:Math.max(0,C[k].e-red),p:C[k].p};if(!canPay(s,cost,false))return;removeUnit(r);if(!C[r.k].token)G[s].deck.push(r.k);
      if(await pay(s,cost,false,nm(k))){G[s].trash.splice(G[s].trash.indexOf(k),1);log(`Rumble : ${nm(r.k)} est recyclé, ${nm(k)} revient en jeu.`,s);await putUnit(s,k);}}}},
  "027":{f:{entersReady:s=>G[s].hand.length<=2},x:{onHold:async(u,s)=>{drawN(s,2,"Dunebreaker");}}},
  "028":{x:{onAttack:async(u,s,b)=>{const n=assaultOf(u);if(!n)return;await eqDmg(u,s,b,n,"Lucian, Gunslinger");}}},
  "029":{},
  "030":{},
  // ===== CALM =====
  "031":{rep:{e:2},x:{run:async(s)=>{sands(s,1,-1,"Desert's Call");},aiMain:s=>[]}},
  "032":{x:{onPlay:async(u,s)=>{const r=await gearTarget(s,"Disarming Rake : détruire un équipement ?");if(r)killGearRef(r,"Disarming Rake");}}},
  "034":{rep:{e:2},x:SP.pump(2,{who:"any",prompt:"Feral Strength : +2 Might à une unité ce tour-ci."})},
  "035":{x:{onHold:async(u,s)=>{const S=G[s];const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"||C[k].type==="gear");if(!L.length)return;
      const i=await chooseOpt(s,{title:"Guardian of the Passage",body:"Reprendre en main une unité ou un équipement de ta défausse ?",options:L.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[S.trash[b.value]].e-C[S.trash[a.value]].e)[0]?.value??-1});
      if(i!=null&&i>=0){const k=S.trash.splice(i,1)[0];S.hand.push(k);log(`Guardian of the Passage : ${nm(k)} revient en main.`,s);}}}},
  "036":{x:{dk:(u,s,lb)=>{const L=lb>=0?G.bfs[lb].units:G[s].base;if(!L.some(x=>x.owner===s))drawN(s,1,"Lonely Poro");}}},
  "037":{},
  "038":{x:{onMove:async(u,s,dest)=>{if(dest<0)return;const t=await chooseUnit(s,{prompt:"Ribbon Dancer : une autre unité alliée gagne +1 Might ce tour-ci.",filter:x=>x.owner===s&&x!==u,optional:true,ai:c=>strongestOf(c.filter(atBF))||c[0]});if(t){t.mods.push(1);log(`${nm(t.k)} +1 Might.`,s);}}}},
  "039":{x:{onPlay:async(u,s)=>{const e=ENEMY(s);const opts=[];if(!G[s].legendReady)opts.push({label:"Redresser ta Légende",value:"r"});if(G[e].legendReady)opts.push({label:"Épuiser la Légende adverse",value:"x"});if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Royal Entourage",body:"Redresser ou épuiser une Légende.",options:opts,ai:o=>o[0].value});if(v==="r"){G[s].legendReady=true;log("Royal Entourage : ta Légende se redresse.",s);}else{G[e].legendReady=false;log("Royal Entourage : la Légende adverse est épuisée.",s);}}}},
  "040":{rep:{e:2},x:{tg:[{who:"any",prompt:"Thwonk! : étourdis une unité qui attaque.",filter:u=>isAttacking(u)}],run:async(s,T)=>{stunBy(s,T[0]);log(`${nm(T[0].k)} est étourdie.`,s);},hyp:(s,T)=>({stun:new Set([T[0].uid])})}},
  "041":{x:{onMove:async(u,s)=>{const S=G[s];if(!S.deck.length)return;const k=(await revealTop(s,1))[0];if(!k)return;if(C[k].type==="gear"){S.hand.push(k);log(`Apprentice Smith révèle ${nm(k)} et la pioche.`,s);}else{S.deck.push(k);log(`Apprentice Smith révèle ${nm(k)} (recyclée).`,s);}}}},
  "043":{x:{run:async(s,T,ctx)=>{const b=ctx&&ctx.bf!=null?ctx.bf:await chooseBF(s,{prompt:"Emperor's Divide : quel champ de bataille ?",filter:i=>G.bfs[i].units.some(x=>x.owner===s),ai:c=>c[0]});if(b==null)return;const L=G.bfs[b].units.filter(x=>x.owner===s);for(const u of L){if(G.bfs[b].key==="vilemaw"){log(`${nm(u.k)} ne peut pas quitter Vilemaw's Lair vers la base.`,s);continue;}await moveFx(s,u,-1,"Emperor's Divide",{combat:false});}/* déplacement (pas un rappel) : les unités gardent leur état */},hyp:s=>{const r=new Set();if(G.combat)G.bfs[G.combat.b].units.filter(x=>x.owner===s).forEach(u=>r.add(u.uid));return {remove:r};}}},
  "044":{f:{preCost:/* un jeton Gold est un équipement allié valide : il retourne en main puis cesse d'exister */async(s,check)=>{const refs=allGearRefs().filter(r=>r.s===s);if(check)return refs.length>0;const r=await chooseGear(s,x=>x.s===s,"Legion Quartermaster : reprends un de tes équipements en main",false);if(!r)return false;if(r.kind==="board")gearOf(s).splice(gearOf(s).indexOf(r.g),1);else detachRef(r);if(!C[r.k].token)G[s].hand.push(r.k);log(`${nm(r.k)} ${C[r.k].token?"retourne en main et cesse d'exister":"revient en main"}.`,s);normCtrl&&normCtrl();return true;}}},
  "045":{f:{speed:"counter"}},
  "046":{x:{onPlayGear:async(g,s)=>{drawN(s,1,"Poro Snax");},gact:{label:"1 énergie + 1 Calme, épuiser, détruire : piocher 1",tap:false,cost:{e:1,p:{Ca:1}},can:g=>g.ready,run:async(g,s)=>{killGearRef({s,k:g.k,kind:"board",g},"Poro Snax");drawN(s,1,"Poro Snax");},ai:(g,s)=>G[s].hand.length<=1&&readyE(s)>=3}}},
  "047":{},
  "049":{},
  "050":{x:{acts:[{label:"1 Calme : échanger de place avec une de tes unités",speed:"action",can:(u,s)=>!u.tmp.azirA&&unitsOf(s).some(x=>x!==u)&&canPay(s,{e:0,p:{Ca:1}},false),run:async(u,s)=>{
      const t=await chooseUnit(s,{prompt:"Azir, Ascendant : choisis une de tes unités (au même endroit : échange sans déplacement).",filter:x=>x.owner===s&&x!==u,optional:true,ai:c=>strongestOf(c.filter(atBF))});if(!t)return;if(!(await pay(s,{e:0,p:{Ca:1}},false,"Azir, Ascendant")))return;u.tmp.azirA=true;
      const a=bfOf(u),b=bfOf(t);if(a!==b){moveTo(u,b);moveTo(t,a);}log(`Azir, Ascendant échange de place avec ${nm(t.k)}${a===b?" (même endroit : aucun déplacement)":""}.`,s);
      if(t.gear.length){const i=await chooseOpt(s,{title:"Azir, Ascendant",body:"Prendre un des équipements de cette unité ?",options:t.gear.map((g,i)=>({label:nm(g.k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o[0].value});if(i!=null&&i>=0){const g=t.gear.splice(i,1)[0];await attachGear(u,g.k,s,"Azir");}}
      if(a!==b&&b>=0&&!G.combat)await maybeCombat(b,s);},ai:()=>false}]}},
  "051":{},
  "052":{x:{gact:{label:"Épuiser : +3 Might à une unité",can:g=>g.ready&&allUnits().length>0,run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Heart of Dark Ice : +3 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&atBF(x)))||c.find(x=>x.owner===s)});if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might ce tour-ci.`,s);}},ai:(g,s)=>unitsOf(s).some(atBF)}}},
  "053":{f:{ambush:true},x:{onPlay:async(u,s)=>{const L=hereUnits(u).filter(x=>x.owner===s);L.forEach(x=>x.dmg=0);if(L.length)log("Janna soigne tes unités ici.",s);if(!atBF(u))return;
      const t=await chooseUnit(s,{prompt:"Janna, Savior : renvoie jusqu'à une unité ennemie d'ici dans sa base.",filter:x=>x.owner!==s&&bfOf(x)===bfOf(u),optional:true,ai:c=>strongestOf(c)});if(t)recallU(t,"Janna");}}},
  "054":{},
  "055":{f:{costFn:(k,s,e)=>Math.max(0,e-2*(G[s].holdPts||0)),powFn:(k,s,p)=>{let n=G[s].holdPts||0;const q={...p};while(n>0&&q.Ca>0){q.Ca--;n--;}return q;}}},
  "056":{},
  "058":{x:{onPlay:async(u,s)=>{await ornnLook(s);},onHold:async(u,s)=>{await ornnLook(s);}}},
  "059":{},
  "060":{},
  // ===== MIND =====
  "061":{x:{onPlay:async(u,s)=>{const S=G[s],i=S.trash.findIndex(k=>C[k].type==="gear");if(i<0)return;const L=S.trash.map((k,j)=>[k,j]).filter(([k])=>C[k].type==="gear");
      const j=await chooseOpt(s,{title:"Aspiring Engineer",body:"Reprendre un équipement de ta défausse.",options:L.map(([k,j])=>({label:nm(k),value:j})),ai:o=>o[0].value});const k=S.trash.splice(j,1)[0];S.hand.push(k);log(`Aspiring Engineer : ${nm(k)} revient en main.`,s);}}},
  "062":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Bubble Bot : redresse un autre Mech allié.",filter:x=>x.owner===s&&x!==u&&isMech(x)&&!x.ready,optional:true,ai:c=>strongestOf(c)});if(t){t.ready=true;log(`${nm(t.k)} se redresse.`,s);}}}},
  "063":{},
  "064":{},
  "065":{},
  "066":{rep:{e:2},x:SP.debuff(2,{who:"any",prompt:"Frigid Touch : −2 Might à une unité ce tour-ci."})},
  "067":{f:{extraCost:{M:1},extraLabel:"Payer 1 Esprit de plus : −2 Might à une unité"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const t=await chooseUnit(s,{prompt:"Frostcoat Cub : −2 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(t){t.mods.push(-2);log(`${nm(t.k)} −2 Might.`,s);}}}},
  "068":{},
  "069":{x:{onConquer:async(u,s)=>{addGold(s,1,"Plundering Poro");}}},
  "070":{x:{tg:[{who:"any",at:"bf",prompt:"Wages of Pain : 3 dégâts à une unité sur un champ."}],run:async(s,T)=>{spellDamage(T[0],3);addGold(s,1,"Wages of Pain");},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],3):{},aiMain:s=>bestKill(s,3)}},
  "071":{f:{entersReady:s=>unitsOf(s).some(isMech)}},
  "072":{x:{onPlay:async(u,s)=>{if(gearCount(s)>=2){u.ready=true;log("Dropboarder se redresse (2 équipements ou plus).",s);}}}},
  "073":{},
  "074":{x:{onPlay:async(u,s)=>{const r=await chooseGear(s,x=>C[x.k].e<=1,"Pickpocket : détruire un équipement à 1 énergie max ?");if(r){killGearRef(r,"Pickpocket");addGold(s,1,"Pickpocket");}}}},
  "075":{},
  "076":{f:{costFn:(k,s,e)=>unitsOf(s).some(isMech)?Math.max(0,e-2):e},x:{run:async(s)=>{mechs(s,1,-1,"Production Surge");drawN(s,1,"Production Surge");},aiMain:s=>[]}},
  "077":{rep:{e:4,p:{M:1}},x:{run:async(s)=>{const inBase=allUnits().filter(u=>!atBF(u));const gear=allGearRefs();const opts=[];if(inBase.length)opts.push({label:"4 dégâts à une unité dans une base",value:"d"});if(gear.length)opts.push({label:"Détruire un équipement",value:"g"});if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Rocket Barrage",body:"Choisis un effet.",options:opts,ai:o=>(o.find(x=>x.value==="d"&&inBase.some(u=>u.owner!==s))||o[0]).value});
      if(v==="d"){const t=await chooseUnit(s,{prompt:"Rocket Barrage : 4 dégâts à une unité dans une base.",filter:u=>!atBF(u),ai:c=>bestKill(s,4,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t)spellDamage(t,4);}
      else{const r=await gearTarget(s,"Rocket Barrage : détruire un équipement");if(r)killGearRef(r,"Rocket Barrage");}},aiMain:s=>unitsOf(ENEMY(s)).some(u=>!atBF(u)&&need(u)<=4)||allGearRefs().some(r=>r.s!==s&&!C[r.k].token)?[]:null}},
  "078":{f:{type:"gear",equip:false},x:{gact:{label:"1 rune à recycler, épuiser : ton prochain sort ce tour-ci a Repeat (égal à son coût)",cost:{e:0,p:{A:1}},can:g=>g.ready,run:async(g,s)=>{G[s].portal=true;log("Temporal Portal : ton prochain sort pourra être répété.",s);},ai:()=>false}}},
  "079":{f:{bardExtra:true}},
  "080":{rep:{e:1,p:{M:1}},x:{run:/* FAQ 168, ruling 8879 : trois unités DIFFÉRENTES au même endroit */async(s,T,ctx)=>{const got=[];
  for(let i=0;i<3;i++){const t=await chooseUnit(s,{prompt:`Bellows Breath : 1 dégât (${i+1}/3, unités différentes au même endroit).`,optional:i>0,
    filter:x=>!got.includes(x)&&(!got.length||(locate(x.uid)&&bfOf(x)===bfOf(got[0]))),
    ai:c=>{const e=c.filter(x=>x.owner!==s);const k=e.filter(x=>need(x)<=1);return k[0]||(i===0?e[0]:null)||null;}});
    if(!t)break;got.push(t);}
  for(const t of got)if(locate(t.uid))spellDamage(t,1);},
      aiMain:s=>unitsOf(ENEMY(s)).filter(u=>need(u)<=1).length>=2?[]:null}},
  "081":{x:{onPlay:async(u,s)=>{addGold(s,1,"Card Sharp");const e=ENEMY(s);const y=await yesNo(e,"Card Sharp","Prendre toi aussi un jeton Gold (l'adversaire en recevra un de plus) ?",false);if(y){addGold(e,1,"Card Sharp");addGold(s,1,"Card Sharp");}}}},
  "082":{f:{noCombatDmg:true},x:{onAttack:async(u,s,b)=>{await eqDmg(u,s,b,might(u,true),"Ezreal, Dashing");},onDefend:async(u,s,b)=>{await eqDmg(u,s,b,might(u),"Ezreal, Dashing");},
      acts:[{label:"1 Esprit : retourner à la base",speed:"action",can:(u,s)=>atBF(u)&&!G.combat&&canPay(s,{e:0,p:{M:1}},false),run:async(u,s)=>{if(await pay(s,{e:0,p:{M:1}},false,"Ezreal"))recallU(u,"Ezreal, Dashing");},ai:()=>false}]}},
  "083":{x:{gact:{label:"Épuiser : convertir des runes en énergie",speed:"reaction",can:g=>g.ready,run:async(g,s)=>{let max=0;while(max<12&&canPay(s,{e:0,p:{A:max+1}},false))max++;if(!max)return;
      const n=await chooseOpt(s,{title:"Hextech Anomaly",body:"Combien de runes recycler (autant d'énergie ajoutée) ?",options:[...Array(max).keys()].map(i=>({label:String(i+1),value:i+1})),ai:o=>o[0].value});
      if(await pay(s,{e:0,p:{A:n}},false,"Hextech Anomaly")){G[s].pool.e+=n;log(`Hextech Anomaly : +${n} énergie.`,s);}},ai:()=>false}}},
  "084":{x:{onPlay:async(u,s)=>{const r=await chooseGear(s,x=>x.s===s,"Jayce : détruire un de tes équipements ? (tu pourras jouer un équipement à 7 énergie max sans payer l'énergie ce tour-ci)");if(!r)return;killGearRef(r,"Jayce");G[s].jayceFree=true;log("Jayce : ton prochain équipement (7 énergie max) ce tour-ci ignore son coût en énergie.",s);}}},
  "085":{f:{mightFn:u=>gearCount(u.owner)}},
  "086":{x:{eq:{onHold:async(u,s)=>{addGold(s,2,"World Atlas");}}}},
  "087":{x:SP.draw(3,{label:"Premonition"})},
  "088":{x:{acts:[
      {label:"1 énergie + 1 Esprit : piocher 1",can:(u,s)=>atBF(u)&&canPay(s,{e:1,p:{M:1}},false),run:async(u,s)=>{if(await pay(s,{e:1,p:{M:1}},false,"Renata"))drawN(s,1,"Renata Glasc");},ai:(u,s)=>G[s].hand.length<=2&&readyE(s)>=4},
      {label:"4 énergie + 4 Esprit, épuiser : marquer 1 point",can:(u,s)=>u.ready&&atBF(u)&&canPay(s,{e:4,p:{M:4}},false),run:async(u,s)=>{if(!(await pay(s,{e:4,p:{M:4}},false,"Renata")))return;u.ready=false;G[s].score++;log(`Renata Glasc : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();},ai:()=>true}]}},
  "089":{x:{onHold:async(u,s)=>{mechs(s,1,-1,"Rumble, Scrapper");}}},
  "090":{},
  // ===== BODY =====
  "091":{x:{onPlay:async(u,s)=>{const v=await chooseOpt(s,{title:"Buhru Captain",body:"Piocher 1 ou se buffer ?",options:[{label:"Piocher 1",value:"d"},{label:"Se buffer (+1)",value:"b"}],ai:()=>G[s].hand.length<=2?"d":"b"});if(v==="d")drawN(s,1,"Buhru Captain");else buffUnit(u,"Buhru Captain");}}},
  "092":{},
  "093":{f:{occupied:true}},
  "094":{f:{entersReady:s=>unitsOf(s).some(u=>hasTag(u.k,"Dragon"))}},
  "095":{},"096":{},
  "098":{f:{extraCost:{},extraE:1,extraLabel:"Payer 1 énergie de plus : se buffer"},x:{onPlay:async(u,s,ctx)=>{if(ctx.extra)buffUnit(u,"Sea Monkey");}}},
  "099":{},
  "100":{},
  "101":{x:{onPlay:async(u,s)=>{for(let i=0;i<4;i++){const t=await chooseUnit(s,{prompt:`Fae Dragon : buffe une unité alliée (${i+1}/4).`,filter:x=>x.owner===s&&(!x.buff||C[x.k].multiBuff),optional:true,ai:c=>strongestOf(c)});if(!t)break;buffUnit(t,"Fae Dragon");}}}},
  "102":{},
  "103":{f:{costFn:(k,s,e)=>Math.max(0,e-2*unitsOf(s).filter(mighty).length)}},
  "104":{f:{tempGear:true}},
  "105":{f:{untargetable:true}},
  "106":{x:{run:async(s)=>{const n=unitsOf(s).filter(mighty).length;if(n)drawN(s,n,"Show of Strength");},aiMain:s=>unitsOf(s).filter(mighty).length>=2?[]:null}},
  "107":{x:{tg:[{who:"friendly",prompt:"Strike Down : choisis une unité alliée équipée.",filter:u=>u.gear.length>0},{who:"enemy",prompt:"Strike Down : choisis une unité ennemie."}],run:async(s,T)=>{const[a,t]=T;spellDamage(t,might(a));if(a.gear.length){const i=await chooseOpt(s,{title:"Strike Down",body:"Détache un équipement de cette unité.",options:a.gear.map((g,i)=>({label:nm(g.k),value:i})),ai:o=>o[o.length-1].value});const g=a.gear.splice(i,1)[0];G[s].gearFree.push(g.k);log(`${nm(g.k)} est détaché.`,s);}},
      aiMain:s=>{const a=strongestOf(unitsOf(s).filter(u=>u.gear.length));if(!a)return null;const t=bestKill(s,might(a),unitsOf(ENEMY(s)));return t?[a,t[0]]:null;}}},
  "108":{x:{eq:{onConquer:async(u,s)=>{buffUnit(u,"Warmog's Armor");}}}},
  "109":{f:{extraCost:{B:2},extraLabel:"Payer 2 Corps de plus : voler un équipement adverse"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra||!locate(u.uid))return;const r=await chooseGear(s,x=>x.s!==s&&!C[x.k].token,"Akshan : vole un équipement adverse",false);if(!r)return;
      u.akshan={k:r.k,orig:r.s};if(r.kind==="board"){gearOf(r.s).splice(gearOf(r.s).indexOf(r.g),1);gearOf(s).push(r.g);log(`Akshan vole ${nm(r.k)}.`,s);}else{detachRef(r);if(C[r.k].equip)await attachGear(u,r.k,s,"Akshan vole");else gearOf(s).push({gid:APP_RUNTIME.state.ids.next(),k:r.k,ready:true});}}}},
  "110":{},
  "111":{x:{run:async(s,T,ctx)=>{const H=G[s].hand.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit");const bfs=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s&&G.bfs[i].key!=="rockfall");if(!H.length||!bfs.length)return;
      const i=await chooseOpt(s,{title:"Here to Help",body:"Jouer une unité de ta main sur un champ que tu contrôles (3 énergie de moins) ?",options:H.map(([k,i])=>{const c=costOf(k,s);return {label:`${nm(k)} (${costLabel({e:Math.max(0,c.e-3),p:c.p})})`,value:i};}).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[G[s].hand[b.value]].might-C[G[s].hand[a.value]].might).find(x=>{const k=G[s].hand[x.value],c=costOf(k,s);return canPay(s,{e:Math.max(0,c.e-3),p:c.p},false);})?.value??-1});
      if(i==null||i<0)return;const k=G[s].hand[i];const fb=ctx?(ctx.bf!=null?ctx.bf:ctx.forceBF):null;const b=fb!=null&&G.bfs[fb]&&G.bfs[fb].ctrl===s?fb:await chooseBF(s,{prompt:"Here to Help : sur quel champ ?",filter:x=>bfs.includes(x),ai:c=>c[0]});if(b==null)return;
      const c=costOf(k,s);const cost={e:Math.max(0,c.e-3),p:c.p};if(!(await pay(s,cost,false,nm(k))))return;G[s].hand.splice(G[s].hand.indexOf(k),1);log(`Here to Help : ${nm(k)} arrive sur ${G.bfs[b].name}.`,s);await putUnit(s,k,{where:b});afterPlayed(s,k);},
      hyp:s=>{const k=G[s].hand.filter(x=>C[x].type==="unit").sort((a,b)=>C[b].might-C[a].might)[0];return k?{add:[{owner:s,m:C[k].might}]}:{};},aiMain:s=>null}},
  "112":{x:{onMove:async(u,s,dest)=>{if(dest<0)return;const t=await chooseUnit(s,{prompt:"Kato the Arm : une autre unité alliée gagne sa Might ce tour-ci.",filter:x=>x.owner===s&&x!==u,optional:true,ai:c=>strongestOf(c.filter(atBF))||null});if(t){const m=might(u);t.mods.push(m);t.tmp.deflectK=true;log(`Kato the Arm : ${nm(t.k)} +${m} Might et Deflect ce tour-ci.`,s);}}}},
  "113":{x:{onConquer:async(u,s)=>{if(u.tmp.lucianC)return;u.tmp.lucianC=true;u.ready=true;log("Lucian, Merciless se redresse.",s);}}},
  "114":{rep:{e:3},x:{tg:[{who:"friendly",prompt:"Marching Orders : choisis une unité alliée."},{who:"enemy",at:"bf",prompt:"Marching Orders : choisis une unité ennemie sur un champ."}],run:async(s,T)=>{fight(T[0],T[1],"Marching Orders");},
      aiMain:s=>{const m=strongestOf(unitsOf(s));if(!m)return null;const t=noDeflect(enemyAtBF(s),s).filter(x=>need(x)<=might(m)&&might(x)<need(m)).sort((a,b)=>might(b)-might(a))[0];return t?[m,t]:null;}}},
  "115":{x:{eq:{onHold:async(u,s)=>{if(G.over)return;G[s].score++;log(`Trinity Force : ${SAY(s,"tu marques","l'adversaire marque")} 1 point de plus !`,s);checkWin();}}}},
  "116":{x:{onConquer:async(u,s,b)=>{if(G.prevCtrl&&G.prevCtrl[b])return;const t=await chooseUnit(s,{prompt:"Yone : inflige sa Might à une unité ennemie dans une base.",filter:x=>x.owner!==s&&!atBF(x),ai:c=>bestKill(s,might(u),c)?.[0]||strongestOf(c)});if(t){spellDamage(t,might(u));checkDeaths();}}}},
  "117":{x:{gact:{label:"Épuiser : convertir de l'énergie en runes recyclées",speed:"reaction",can:g=>g.ready,run:async(g,s)=>{const max=readyE(s)+G[s].pool.e;if(!max)return;
      const n=await chooseOpt(s,{title:"Ancient Henge",body:"Combien d'énergie payer (autant de runes recyclées de n'importe quelle couleur) ?",options:[...Array(Math.min(max,12)).keys()].map(i=>({label:String(i+1),value:i+1})),ai:o=>o[0].value});
      if(await pay(s,{e:n,p:{}},false,"Ancient Henge")){G[s].pool.X=(G[s].pool.X||0)+n;log(`Ancient Henge : +${n} rune(s) recyclée(s).`,s);}},ai:()=>false}}},
  "118":{x:{eq:{onConquer:async(u,s)=>{channelN(s,1,"Boneshiver");}}}},
  "119":{},
  "120":{x:{onConquer:async(u,s)=>{const ex=G.lastExcess&&G.lastExcess.s===s?G.lastExcess.n:0;if(ex<5)return;const t=await chooseUnit(s,{prompt:`Sivir, Ambitious : ${ex} dégâts à une unité ennemie ?`,filter:x=>x.owner!==s,optional:true,ai:c=>strongestOf(c)});if(t){spellDamage(t,ex);checkDeaths();}}}},
  // ===== CHAOS =====
  "121":{},
  "123":{x:{onMove:async(u,s,dest)=>{if(dest>=0)await discardN(s,1,"Corrupt Enforcer");},onWin:async(u,s)=>{drawN(s,1,"Corrupt Enforcer");}}},
  "124":{x:{eq:{onConquer:async(u,s)=>{if(G[s].hand.length){await discardN(s,1,"Doran's Ring");drawN(s,1,"Doran's Ring");}}}}},
  "125":{x:{onMove:async(u,s,dest)=>{if(dest<0)return;const c=unitsOf(s).filter(x=>x!==u&&bfOf(x)!==dest&&(bfOf(x)<0||hasGank(x)));if(!c.length||!canPay(s,{e:0,p:{Ch:1}},false))return;
      const t=await chooseUnit(s,{prompt:"Fae Porter : payer 1 Chaos pour amener une de tes unités ici ?",filter:x=>c.includes(x),optional:true,ai:cc=>strongestOf(cc.filter(x=>x.ready))||null});if(!t||!(await pay(s,{e:0,p:{Ch:1}},false,"Fae Porter")))return;moveTo(t,dest);log(`Fae Porter amène ${nm(t.k)} sur ${G.bfs[dest].name}.`,s);}}},
  "126":{},
  "127":{},
  "128":{x:{onDefend:async(u,s,b)=>{const A=G.bfs[b].units.filter(x=>x.owner!==s);if(!A.length)return;const t=await chooseUnit(s,{prompt:"Overzealous Fan : tu peux le tuer pour renvoyer un attaquant dans sa base.",filter:x=>A.includes(x),optional:true,ai:c=>{const m=strongestOf(c);return m&&might(m)>=4?m:null;}});if(!t)return;kill(u);recallU(t,"Overzealous Fan");}}},
  "129":{rep:{e:2},x:{tg:[{who:"enemy",prompt:"Temptation : choisis une unité ennemie à déplacer."}],run:async(s,T)=>{const u=T[0],e=u.owner;const here=bfOf(u);
      const b=await chooseBF(s,{prompt:`Temptation : où déplacer ${nm(u.k)} ? (Annuler = vers sa base)`,filter:i=>i!==here&&G.bfs[i].units.some(x=>x.owner===e&&x!==u),optional:true,ai:c=>null});
      if(b==null){if(here>=0)recallU(u,"Temptation");return;}moveTo(u,b);log(`Temptation : ${nm(u.k)} est déplacée vers ${G.bfs[b].name}.`,s);},aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&might(t)>=4?[t]:null;}}},
  "130":{x:{onMove:async(u,s)=>{addGold(s,1,"Treasure Hunter");}}},
  "131":{},
  "132":{x:{onPlay:async(u,s)=>{if(!unitsOf(s).some(x=>x!==u)){log("Beast Below : aucune autre unité alliée, le déclencheur ne fait rien.",s);return;}/* q/9889 */const a=await chooseUnit(s,{prompt:"Beast Below : renvoie une autre unité alliée dans ta main.",filter:x=>x.owner===s&&x!==u,ai:c=>weakestOf(c)});if(a)bounce(a);const t=await chooseUnit(s,{prompt:"Beast Below : renvoie une unité ennemie dans la main de son propriétaire.",filter:x=>x.owner!==s,ai:c=>strongestOf(c)});if(t)bounce(t);}}},
  "134":{x:{eq:{onConquer:async(u,s)=>{addGold(s,1,"Cull");}}}},
  "135":{x:{run:async(s)=>{const r=await gearTarget(s,"Factory Recall : renvoyer un équipement en main");if(!r)return;if(r.kind==="board")gearOf(r.s).splice(gearOf(r.s).indexOf(r.g),1);else detachRef(r);if(!C[r.k].token)G[r.s].hand.push(r.k);log(`Factory Recall : ${nm(r.k)} retourne dans la main de son propriétaire.`,s);},
      aiMain:s=>allGearRefs().some(r=>r.s!==s&&r.kind==="att"&&C[r.k].e>=3)?[]:null}},
  "136":{f:{speed:"counter"}},
  "137":{x:{onMove:async(u,s,dest,from)=>{if(from>=0){u.mods.push(2);log("Harpoon Squad +2 Might.",s);}}}},
  "138":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Windsinger : renvoie une autre unité (3 Might max) d'un champ dans la main de son propriétaire.",filter:x=>x!==u&&atBF(x)&&might(x)<=3,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||null});if(t)bounce(t);}}},
  "140":{x:{onPlay:async(u,s)=>{const S=G[s];const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="spell"&&C[k].e<=3&&FX[k]&&C[k].speed!=="counter");if(!L.length)return;
      const i=await chooseOpt(s,{title:"Fizz, Trickster",body:"Lancer un sort (3 énergie max) de ta défausse sans payer son énergie ? Il sera recyclé.",options:L.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&FX[S.trash[x.value]].aiMain&&FX[S.trash[x.value]].aiMain(s))?.value??-1});
      if(i==null||i<0)return;const k=S.trash.splice(i,1)[0];await castFree(s,k,{payPower:true});S.deck.push(k);}}},
  "141":{},"142":{},
  "143":{},
  "144":{},
  "146":{},
  "147":{x:{run:async(s)=>{for(const u of allUnits())bounce(u);for(const r of allGearRefs()){if(r.kind==="board")gearOf(r.s).splice(gearOf(r.s).indexOf(r.g),1);else detachRef(r);if(!C[r.k].token)G[r.s].hand.push(r.k);}log("Downwell : toutes les unités et tous les équipements retournent en main.",s);normCtrl();},
      aiMain:s=>{const v=x=>allUnits().filter(u=>u.owner===x).reduce((n,u)=>n+C[u.k].e,0);return v(ENEMY(s))>=v(s)+10?[]:null;}}},
  "148":{x:{onWin:async(u,s)=>{if(u.tmp.dravenW||G.over)return;u.tmp.dravenW=true;G[s].score++;log(`Draven, Audacious gagne le combat : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}},
  "149":{x:{onPlay:async(u,s)=>{await discardN(s,1,"Ezreal, Prodigy");drawN(s,2,"Ezreal, Prodigy");}}},
  "150":{},
  // ===== ORDER =====
  "151":{rep:{e:2},x:{tg:[{who:"friendly",prompt:"Bonds of Strength : 1ʳᵉ unité alliée (+1)."},{who:"friendly",notSame:true,prompt:"Bonds of Strength : 2ᵉ unité alliée (+1)."}],run:async(s,T)=>{T.forEach(u=>u.mods.push(1));log(`Bonds of Strength : ${T.map(u=>nm(u.k)).join(" et ")} +1 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:1,[T[1].uid]:1}})}},
  "152":{x:{onHold:async(u,s)=>{addGold(s,2,"Eminent Benefactor");}}},
  "155":{x:{dk:(u,s)=>{addGold(s,1,"Honest Broker");}}},
  "156":{},
  "157":{x:{onPlay:async(u,s)=>{sands(s,1,bfOf(u),"Royal Guard");}}},
  "158":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Sandshifter : tue une unité ennemie avec 3 Might ou moins.",filter:x=>x.owner!==s&&might(x)<=3,ai:c=>strongestOf(c)});if(t)kill(t);}}},
  "159":{},
  "160":{x:{onPlay:async(u,s)=>{if(!allGearRefs().some(r=>r.s===s)||!allGearRefs().some(r=>r.s!==s))return;const r=await chooseGear(s,x=>x.s===s,"Zaun Punk : détruire un de tes équipements pour détruire un équipement ?");if(!r)return;killGearRef(r,"Zaun Punk");const r2=await gearTarget(s,"Zaun Punk : détruire un équipement");if(r2)killGearRef(r2,"Zaun Punk");}}},
  "162":{x:{tg:[{who:"any",at:"bf",prompt:"Blood Money : tue une unité sur un champ avec 2 Might ou moins.",filter:u=>might(u)<=2}],run:async(s,T)=>{if(!locate(T[0].uid)||!atBF(T[0])||might(T[0])>2){log("Blood Money : la cible n'est plus valide (plus de 2 Might ou partie), sans effet.",s);return;}const e=T[0].owner!==s;kill(T[0]);addGold(s,e?1:2,"Blood Money");},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)<=2));return t?[t]:null;}}},
  "164":{x:SP.kill({who:"any",at:"bf",prompt:"Drag Under : tue une unité sur un champ de bataille."})},
  "165":{x:{dk:(u,s)=>{later(async()=>{const i=await chooseTrashUnit(s,k=>C[k].e<=3&&powerCount(C[k].p)<=1&&k!=="s165","Glasc Mixologist : jouer gratuitement une unité (3 énergie max)");if(i==null)return;const k=G[s].trash.splice(i,1)[0];log(`Glasc Mixologist : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);});}}},
  "166":{x:{run:async(s)=>{G[s].rally=true;log("Rally the Troops : tes unités jouées ce tour-ci seront buffées.",s);drawN(s,1,"Rally the Troops");},aiMain:s=>G[s].hand.some(k=>C[k].type==="unit"&&C[k].e<=readyE(s)-2)?[]:null}},
  "167":{x:{dk:(u,s)=>{if(u.__mighty)drawN(s,2,"Unsung Hero");}}},
  "168":{x:{gact:{label:"Épuiser : 3 jetons Recruit",can:g=>g.ready,run:async(g,s)=>{for(let i=0;i<3;i++){const b=await chooseBF(s,{prompt:`Vanguard Armory : où placer le Recruit ${i+1}/3 ? (Annuler = ta base)`,filter:x=>G.bfs[x].ctrl===s,optional:true,ai:()=>null});recruits(s,1,b==null?-1:b,"Vanguard Armory");}},ai:()=>true}}},
  "169":{},
  "170":{x:{onAttack:async(u,s,b)=>{const top=await revealTop(s,2);if(!top.length)return;log(`Rek'Sai, Swarm Queen révèle ${top.map(nm).join(", ")}.`,s);
      const i=await chooseOpt(s,{title:"Rek'Sai, Swarm Queen",body:`Jouer une de ces cartes (en payant son coût) ? Les autres sont recyclées.`,options:top.map((k,i)=>({label:`${nm(k)} (${costLabel(costOf(k,s))})`,value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&C[top[x.value]].type==="unit"&&canPay(s,costOf(top[x.value],s),false))?.value??-1});
      let k=null;if(i!=null&&i>=0)k=top.splice(i,1)[0];G[s].deck.push(...top);if(k)await playFromReveal(s,k,{where:C[k].type==="unit"?b:-1,label:"Rek'Sai"});}}},
  "171":{},
  "172":{x:{eq:{dk:(u,s)=>{drawN(s,1,"Sacred Shears");}}}},
  "173":{f:{backline:true}},
  "174":{x:{onPlay:async(u,s)=>{addGold(s,4,"Trove Golem");}}},
  "175":{x:{onPlay:async(u,s)=>{unitsOf(s).filter(x=>x!==u).forEach(x=>x.mods.push(2));log("Undertitan : tes autres unités +2 Might ce tour-ci.",s);}}},
  "176":{f:{entersReady:s=>G[s].base.length>=2}},
  "178":{},
  "179":{x:{onMove:async(u,s,dest)=>{if(dest>=0)recruits(s,3,dest,"Corina Veraza");}}},
  "180":{},
  // ===== SIGNATURES =====
  "182":{rep:{e:1,p:{A:1}},x:{run:async(s)=>{unitsOf(s).filter(isMech).forEach(u=>u.mods.push(1));log("Danger Zone : tes Mechs +1 Might ce tour-ci.",s);},hyp:s=>{const p={};unitsOf(s).filter(isMech).forEach(u=>p[u.uid]=1);return {plus:p};}}},
  "184":{x:{tg:[{who:"friendly",prompt:"Relentless Pursuit : choisis une unité alliée à déplacer."}],run:async(s,T)=>{const u=T[0];const here=bfOf(u);const b=await chooseBF(s,{prompt:`Relentless Pursuit : où déplacer ${nm(u.k)} ? (Annuler = sa base)`,filter:i=>i!==here,optional:true,ai:c=>c.find(i=>G.bfs[i].ctrl!==s)??c[0]});
      u.tmp.pursuit=true;if(b==null)recallU(u,"Relentless Pursuit");else{moveTo(u,b);log(`Relentless Pursuit : ${nm(u.k)} va sur ${G.bfs[b].name}.`,s);}
      const refs=equipRefs(s).filter(r=>!(r.kind==="att"&&r.u===u));if(refs.length){const r=await chooseGear(s,x=>refs.some(y=>y.k===x.k&&y.kind===x.kind&&(y.u===x.u)),"Relentless Pursuit : attacher un équipement à cette unité ?");if(r){detachRef(r);await attachGear(u,r.k,s,"Relentless Pursuit");}}
      if(b!=null&&!G.combat)await maybeCombat(b,s);},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>!atBF(u)&&!u.ready));return t&&G.bfs.some(b=>!b.units.length)?[t]:null;}}},
  "186":{},
  "188":{x:{run:async(s)=>{const top=await revealTop(s,2);if(!top.length)return;log(`Void Rush révèle ${top.map(nm).join(", ")}.`,s);
      const i=await chooseOpt(s,{title:"Void Rush",body:"Bannir une carte pour la jouer (2 énergie de moins) ? Les autres vont dans ta main.",options:top.map((k,i)=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&C[top[x.value]].type==="unit")?.value??-1});
      let k=null;if(i!=null&&i>=0)k=top.splice(i,1)[0];G[s].hand.push(...top);if(top.length)log(`Void Rush : ${SAY(s,"tu pioches","l'adversaire pioche")} ${top.length} carte(s).`,s);if(k)await playFromReveal(s,k,{discE:2,label:"Void Rush"});},aiMain:s=>[]}},
  "190":{x:{eq:{onAttack:async(u,s,b)=>{G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,2));checkDeaths();},onDefend:async(u,s,b)=>{G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,2));checkDeaths();}}}},
  "191":{},
  "192":{x:{onPlayGear:async(g,s)=>{unitsOf(s).forEach(u=>u.ready=true);log("Shurelya's Requiem : tes unités se redressent.",s);}}},
  "194":{x:{tg:[{who:"any",prompt:"Counter Strike : la prochaine fois que cette unité subit des dégâts ce tour-ci, ils sont empêchés."}],run:async(s,T)=>{T[0].tmp.prevent=true;log(`${nm(T[0].k)} est protégée des prochains dégâts ce tour-ci.`,s);drawN(s,1,"Counter Strike");},
      hyp:(s,T)=>T[0].owner===s?{plus:{[T[0].uid]:3}}:{}}},
  "196":{x:{tg:[{who:"any",prompt:"Defiant Dance : unité qui gagne +2 Might."},{who:"any",notSame:true,prompt:"Defiant Dance : unité qui subit −2 Might."}],run:async(s,T)=>{T[0].mods.push(2);T[1].mods.push(-2);log(`Defiant Dance : ${nm(T[0].k)} +2, ${nm(T[1].k)} −2.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:2,[T[1].uid]:-2}})}},
  "200":{f:{banish:true},x:{tg:[{who:"friendly",prompt:"Arcane Shift : choisis une unité alliée (bannie puis rejouée)."},{who:"enemy",at:"bf",prompt:"Arcane Shift : 3 dégâts à une unité ennemie sur un champ."}],run:async(s,T)=>{const[u,t]=T;spellDamage(t,3);removeUnit(u);if(!C[u.k].token){log(`Arcane Shift : ${nm(u.k)} est bannie puis rejouée.`,s);await putUnit(u.owner,u.k);}},
      hyp:(s,T)=>killHypM(T[1],3),aiMain:s=>{const m=weakestOf(unitsOf(s).filter(u=>!C[u.k].token));const t=bestKill(s,3);return m&&t?[m,t[0]]:null;}}},
  "202":{x:{tg:[{who:"enemy",at:"bf",prompt:"Hostile Takeover : prends le contrôle d'une unité ennemie sur un champ."}],run:async(s,T)=>{const u=T[0];const b=bfOf(u);const L=locate(u.uid);L.arr.splice(L.arr.indexOf(u),1);u.stolenFrom=u.owner;u.owner=s;u.ready=true;G.bfs[b].units.push(u);
      (G.stolen=G.stolen||[]).push(u);log(`Hostile Takeover : ${nm(u.k)} passe sous ton contrôle jusqu'à la fin du tour.`,s);normCtrl();if(!G.combat)await maybeCombat(b,s);},
      hyp:(s,T)=>({remove:new Set([T[0].uid]),add:[{owner:s,m:might(T[0])}]}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)>=4));return t?[t]:null;}}},
  "204":{x:{run:async(s)=>{unitsOf(s).forEach(u=>u.ready=true);log("On the Hunt : tes unités se redressent.",s);},aiMain:s=>unitsOf(s).filter(u=>!u.ready).length>=2?[]:null}},
  "206":{f:{speed:"counter"}},
};

// ---------- Aides utilisées par les cartes ----------
async function eqDmg(u,s,b,n,label){if(n<=0)return;const t=await chooseUnit(s,{prompt:`${label} : ${n} dégâts à une unité ennemie ici.`,filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>bestKill(s,n,c)?.[0]||strongestOf(c)});if(t){spellDamage(t,n);checkDeaths();}}
async function ornnLook(s){
  const S=G[s]; const top=S.deck.splice(0,4); if(!top.length) return;
  const g=top.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="gear");
  let pick=-1;
  if(g.length) pick=await chooseOpt(s,{title:"Ornn, Blacksmith",body:`Dessus du deck : ${top.map(nm).join(", ")}. Prendre un équipement ?`,options:g.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Aucun",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0]?.value??-1});
  if(pick!=null&&pick>=0){const k=top.splice(pick,1)[0];S.hand.push(k);log(`Ornn : ${SAY(s,"tu prends","l'adversaire prend")} ${nm(k)}.`,s);}
  S.deck.push(...top);
}
SDEF["079"].x={onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const open=G.bfs.map((b,i)=>i).filter(i=>!G.bfs[i].units.length&&G.bfs[i].key!=="rockfall");if(!open.length)return;
  const b=await chooseBF(s,{prompt:"Bard, Mercurial : vers quel champ libre déplacer tes unités ?",filter:i=>open.includes(i),ai:c=>c[0]});if(b==null)return;
  const L=[];for(let i=0;i<8;i++){const t=await chooseUnit(s,{prompt:`Bard : choisis une unité à déplacer (${i+1}).`,filter:x=>x.owner===s&&bfOf(x)!==b&&!L.includes(x),optional:true,ai:c=>i<2?strongestOf(c.filter(x=>x.ready&&!atBF(x))):null});if(!t)break;L.push(t);}
  L.forEach(t=>moveTo(t,b));if(L.length){log(`Bard : ${L.map(x=>nm(x.k)).join(", ")} vont sur ${G.bfs[b].name}.`,s);await maybeCombat(b,s);}}};

// ---------- Légendes Spiritforged ----------
Object.assign(LEGS,{
  rumble:{id:"sfd-181",name:"Rumble, Mechanized Menace",champ:"Rumble",sig:"s182",doms:["F","M"],text:"Tes Mechs ont Shield (+1 Might en défense)."},
  lucian:{id:"sfd-183",name:"Lucian, Purifier",champ:"Lucian",sig:"s184",doms:["F","B"],text:"Chacun de tes équipements donne Assault à l'unité équipée (+1 Might en attaque par équipement)."},
  draven:{id:"sfd-185",name:"Draven, Glorious Executioner",champ:"Draven",sig:"s186",doms:["F","Ch"],text:"Quand tu gagnes un combat (seules tes unités restent), pioche 1."},
  reksai:{id:"sfd-187",name:"Rek'Sai, Void Burrower",champ:"Rek'Sai",sig:"s188",doms:["F","Or"],text:"Quand tu conquiers, tu peux épuiser ta Légende : révèle les 2 cartes du dessus de ton deck, tu peux en jouer une (en payant son coût), recycle le reste."},
  ornn:{id:"sfd-189",name:"Ornn, Fire Below the Mountain",champ:"Ornn",doms:["Ca","M"],text:"Épuiser : +1 rune recyclée de n'importe quelle couleur, seulement pour jouer un équipement, l'équiper ou utiliser ses capacités (utilisée automatiquement quand il te manque 1 rune à recycler pour ça).",
},
  jax:{id:"sfd-193",name:"Jax, Grandmaster at Arms",champ:"Jax",sig:"s194",doms:["Ca","B"],text:"1 énergie, épuiser : attache un de tes équipements détachés à une de tes unités. Épuiser : attache un de tes équipements déjà attachés à une autre de tes unités.",
    act:{label:"Légende (1 énergie) : attacher un équipement détaché",cost:{e:1,p:{}},can:s=>unitsOf(s).length>0&&G[s].gearFree.some(k=>C[k].equip),
      run:async s=>{const r=await chooseGear(s,x=>x.s===s&&C[x.k].equip&&x.kind==="free","Légende Jax : quel équipement détaché ?",false);if(!r)return;
        const t=await chooseUnit(s,{prompt:`Légende Jax : à quelle unité attacher ${nm(r.k)} ?`,filter:x=>x.owner===s,ai:c=>bestHolder(c)});if(!t)return;detachRef(r);await attachGear(t,r.k,s,"Légende Jax");},
      ai:s=>G[s].gearFree.some(k=>C[k].equip)&&readyE(s)>=1&&unitsOf(s).length>0},
    acts:[{label:"Légende : déplacer un équipement attaché",cost:{e:0,p:{}},can:s=>unitsOf(s).length>1&&equipRefs(s).some(r=>r.kind==="att"),
      run:async s=>{const r=await chooseGear(s,x=>x.s===s&&C[x.k].equip&&x.kind==="att","Légende Jax : quel équipement attaché ?",false);if(!r)return;
        const t=await chooseUnit(s,{prompt:`Légende Jax : à quelle autre unité attacher ${nm(r.k)} ?`,filter:x=>x.owner===s&&x!==r.u,ai:c=>bestHolder(c)});if(!t)return;detachRef(r);await attachGear(t,r.k,s,"Légende Jax");},ai:()=>false}]},
  irelia:{id:"sfd-195",name:"Irelia, Blade Dancer",champ:"Irelia",sig:"s196",doms:["Ca","Ch"],text:"Quand un de tes sorts choisit une de tes unités, tu peux épuiser ta Légende et recycler 1 rune pour la redresser. Quand tu conquiers, tu peux payer 1 énergie pour redresser ta Légende."},
  ezreal:{id:"sfd-199",name:"Ezreal, Prodigal Explorer",champ:"Ezreal",sig:"s200",doms:["M","Ch"],text:"Épuiser (Réaction) : pioche 1. Seulement si tes sorts ou capacités d'unités ont choisi des unités ou équipements ennemis au moins 2 fois ce tour-ci.",
    act:{label:"Légende : piocher 1",reaction:true,cost:{e:0,p:{}},can:s=>(G[s].chosenEnemy||0)>=2,run:s=>{drawN(s,1,"Légende Ezreal");},ai:()=>true}},
  renata:{id:"sfd-201",name:"Renata Glasc, Chem-Baroness",champ:"Renata",sig:"s202",doms:["M","Or"],text:"Quand tu tiens un champ, tu peux épuiser ta Légende pour un jeton Gold épuisé. À 5 points ou plus, tes Gold donnent aussi +1 énergie."},
  sivir:{id:"sfd-203",name:"Sivir, Battle Mistress",champ:"Sivir",sig:"s204",doms:["B","Ch"],text:"Quand tu recycles une rune, tu peux épuiser ta Légende pour un jeton Gold épuisé. Quand une ou plusieurs unités ennemies meurent, ta Légende se redresse."},
  fiora:{id:"sfd-205",name:"Fiora, Grand Duelist",champ:"Fiora",sig:"s206",doms:["B","Or"],text:"Quand une de tes unités devient Mighty (5+ Might), tu peux épuiser ta Légende pour canaliser 1 rune épuisée."},
});
Object.assign(LEG_CHAMPS,{rumble:["s026","s089"],lucian:["s028","s113"],draven:["s148"],reksai:["s029","s170"],ornn:["s058","s085"],jax:["s054","s119"],irelia:["irelia","s141"],ezreal:["s082","s149"],renata:["s088","s171"],sivir:["s120","s143"],fiora:["s110","s180"]});
LEG_CHAMPS.vex=(LEG_CHAMPS.vex||[]).concat(["s146"]);LEG_CHAMPS.rengar=(LEG_CHAMPS.rengar||[]).concat(["s025"]);LEG_CHAMPS.azir=(LEG_CHAMPS.azir||[]).concat(["s050"]);
const FORGE_ACT={label:"Forge of the Fluft : attacher un équipement",cost:{e:0,p:{}},can:s=>unitsOf(s).length>0&&equipRefs(s).length>0,
  run:async s=>{const r=await chooseGear(s,x=>x.s===s&&C[x.k].equip&&x.kind!=="board","Forge of the Fluft : quel équipement ?",false);if(!r)return;const t=await chooseUnit(s,{prompt:`Attacher ${nm(r.k)} à quelle unité ?`,filter:x=>x.owner===s&&x!==r.u,ai:c=>bestHolder(c)});if(!t)return;detachRef(r);await attachGear(t,r.k,s,"Forge of the Fluft");},
  ai:s=>G[s].gearFree.some(k=>C[k].equip)&&unitsOf(s).length>0};
function legActs(s){const L=LEGS[legendOf(s)];const a=[];if(L&&L.act)a.push(L.act);if(L&&L.acts)a.push(...L.acts);if(G&&G.bfs.some(b=>b.key==="forge"&&b.ctrl===s))a.push(FORGE_ACT);return a;}
RULES.layer("useLegend",{id:"spiritforged:474",order:20,file:"legacy/spiritforged.js",note:""},()=>async function(s,i=0){
  const a=legActs(s)[i]; if(!a||!G[s].legendReady||!a.can(s)) return false;
  if(!(await pay(s,a.cost,false,"Légende"))) return false;
  G[s].legendReady=false; if(s==="P"&&ST())G.st.legend++;
  await a.run(s); checkDeaths(); await flushLater(); render(); return true;
});

// ---------- Hooks moteur ----------
function eqHook(u,name){return u.gear.map(g=>FX[g.k]&&FX[g.k].eq&&FX[g.k].eq[name]).filter(Boolean);}
async function lastRites(u,s,snap){if(!hasEq(u,"s150"))return;const S=G[s];const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"&&(!snap||snap.includes(k))&&canPay(s,costNH(k,s),false));if(!L.length)return;
  const i=await chooseOpt(s,{title:"Last Rites",body:"Jouer une unité de ta défausse (en payant son coût) ?",options:L.map(([k,i])=>({label:`${nm(k)} (${costLabel(costNH(k,s))})`,value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[S.trash[b.value]].might-C[S.trash[a.value]].might)[0]?.value??-1});
  if(i==null||i<0)return;const k=S.trash[i];if(!(await pay(s,costNH(k,s),false,nm(k))))return;S.trash.splice(S.trash.indexOf(k),1);log(`Last Rites : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);}
async function chooseTriggers(caster,k,T,ability){
  const seen=new Set();
  for(const u of T){ if(!u||seen.has(u.uid)||!locate(u.uid)) continue; seen.add(u.uid);
    if(u.owner!==caster){if(!ability)G[caster].chosenEnemy=(G[caster].chosenEnemy||0)+1;continue;}
    if(u.k==="irelia"){u.mods.push(1);log("Irelia, Fervent +1 Might (choisie).",caster);}
    if(u.k==="s142"&&(!ability||G.casting===caster)) drawN(caster,1,"Jae Medarda");
    if(hasLeg(caster,"irelia")&&G[caster].legendReady&&!u.ready&&canPay(caster,{e:0,p:{A:1}},false)){
      if(await payMaybe(caster,{e:0,p:{A:1}},"Légende Irelia",`Épuiser ta Légende et recycler 1 rune pour redresser ${nm(u.k)} ?`,()=>bfOf(u)<0)){G[caster].legendReady=false;log(`Légende Irelia : ${nm(u.k)} se redresse.`,caster);readyU(u,caster);}}
    const wheel=gearOf(caster).find(g=>g.k==="s144"&&g.ready);
    if(wheel&&canPay(caster,{e:1,p:{}},false)&&await payMaybe(caster,{e:1,p:{}},"Spirit Wheel","Payer 1 énergie et épuiser Spirit Wheel pour piocher 1 ?",()=>G[caster].hand.length<=3)){wheel.ready=false;drawN(caster,1,"Spirit Wheel");}
  }
}
async function sfdCounter(ck,caster,k,T){
  const d=ENEMY(caster), S=G[d], c=C[k], cost=costOf(ck,d);
  if(ck==="s045"&&!T.some(u=>u.owner===d)) return false;
  if(ck==="s206"&&!unitsOf(d).length) return false;
  if(!canPay(d,cost,true)) return false;
  const body=`L'adversaire joue <b>${nm(k)}</b>${T.length?" sur "+T.map(u=>nm(u.k)).join(" et "):""}. ${c.text||""}`;
  const title=`Contrer avec ${nm(ck)} ?`; let y;
  if(d==="P") y=await pickOptionP(title,body,[{label:`Contrer avec ${nm(ck)}`,value:true},{label:"Laisser passer",value:false}]);
  else if(isRemote(d)) y=await chooseOpt(d,{title,body,options:[{label:"Contrer",value:true},{label:"Laisser passer",value:false}]});
  else y=T.some(u=>u.owner===d)||c.e>=4||(G.combat&&c.e>=2);
  if(!y||!(await pay(d,cost,true,nm(ck)))) return false;
  S.hand.splice(S.hand.indexOf(ck),1); S.trash.push(ck); afterPlayed(d,ck);
  if(d==="O") undoClear("l'adversaire a réagi");
  if(ck==="s136"){
    // Repeat 2 : se décide en jouant Hard Bargain (coût additionnel), avant que l'adversaire choisisse de payer
    let reps=1; const rc={e:G.bfs.some(b=>b.key==="marai"&&b.ctrl===d)?1:2,p:{}};
    if(canPay(d,rc,true)){let y;
      const body=`Payer ${costLabel(rc)} de plus (Repeat) ? ${SAY(caster,"Ton adversaire","L'adversaire")} devra payer 4 énergie au lieu de 2, sinon ${nm(k)} est contré.`;
      if(d==="P")y=await pickOptionP("Hard Bargain : Repeat",body,[{label:`Répéter (${costLabel(rc)})`,value:true},{label:"Non",value:false}]);
      else if(isRemote(d))y=await chooseOpt(d,{title:"Hard Bargain : Repeat",body,options:[{label:"Répéter",value:true},{label:"Non",value:false}]});
      else y=canPay(caster,{e:2,p:{}},true)&&!canPay(caster,{e:4,p:{}},true);
      if(y&&await pay(d,rc,true,"Hard Bargain (Repeat)")){reps=2;log(`${SAY(d,"Tu répètes","L'adversaire répète")} Hard Bargain (Repeat) !`,d);}}
    const need={e:2*reps,p:{}};
    if(canPay(caster,need,true)){
      const p=await yesNo(caster,"Hard Bargain",`L'adversaire joue Hard Bargain${reps>1?" (répété)":""} : payer ${need.e} énergie pour que ${nm(k)} ne soit pas contré ?`,true);
      if(p&&await pay(caster,need,true,"Hard Bargain")){log(`${SAY(caster,"Tu paies","L'adversaire paie")} ${need.e} énergie : ${nm(k)} n'est pas contré.`,caster);return false;}
    }
  }
  log(`${SAY(d,"Tu contres","L'adversaire contre")} ${nm(k)} avec ${nm(ck)} !`,d);
  if(ck==="s206"){const t=await chooseUnit(d,{prompt:`Riposte : une unité alliée gagne +${c.e} Might ce tour-ci.`,filter:x=>x.owner===d,ai:cc=>strongestOf(cc.filter(inCombat))||strongestOf(cc)});if(t){t.mods.push(c.e);log(`${nm(t.k)} +${c.e} Might.`,d);}}
  if(d==="O") toast(`${nm(ck)} ! L'adversaire contre ${nm(k)}.`);
  return true;
}
function mightyScan(){
  if(!G||!G.P) return; if(!G.mset) G.mset=new Set();
  for(const u of allUnits()){
    const m=mighty(u);
    if(m&&!G.mset.has(u.uid)){G.mset.add(u.uid);const s=u.owner;
      if(hasLeg(s,"fiora")&&G[s].legendReady&&G[s].runeDeck.length) later(async()=>{if(!G[s].legendReady)return;if(await yesNo(s,"Légende Fiora",`${nm(u.k)} devient Mighty : épuiser ta Légende pour canaliser 1 rune épuisée ?`,true)){G[s].legendReady=false;channelN(s,1,"Légende Fiora");}});
      if(!u.ready&&unitsOf(s).some(x=>x.k==="s180")) later(async()=>{if(u.ready||!locate(u.uid))return;if(await payMaybe(s,{e:0,p:{Or:1}},"Fiora, Worthy",`${nm(u.k)} devient Mighty : payer 1 Ordre pour la redresser ?`,true)){u.ready=true;log(`${nm(u.k)} se redresse.`,s);}});
    } else if(!m) G.mset.delete(u.uid);
  }
}
(function(){
  const X={...XH};
  RULES.layer("XH.might",{id:"spiritforged:543",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(u,asAtt,m)=>{
    m=__suivante(u,asAtt,m); const s=u.owner, here=hereUnits(u);
    for(const g of u.gear){const c=C[g.k];if(asAtt&&c.assaultGear)m+=c.assaultGear;if(isDefending(u)&&c.shieldGear)m+=c.shieldGear;}
    if(asAtt&&hasLeg(s,"lucian")) m+=u.gear.filter(g=>C[g.k].equip).length;
    if(isMech(u)){
      if(isDefending(u)&&hasLeg(s,"rumble")) m+=1;
      if(asAtt) m+=unitsOf(s).filter(x=>x.k==="s026").length;
      m+=unitsOf(s).filter(x=>x.k==="s089").length;
    }
    if(u.k==="s159"&&here.some(x=>x.owner===s&&x!==u)) m+=1;
    if(u.k==="s131"&&asAtt) m+=here.filter(x=>x.owner!==s).length;
    if(u.k==="s143"&&(G[s].runesSpent||0)>=2) m+=2;
    if(u.k==="s110"&&G.combat&&inCombat(u)){const bf=G.bfs[G.combat.b].units;if(bf.filter(x=>x.owner===s).length===1&&bf.filter(x=>x.owner!==s).length===1)m*=2;}
    return m;
  });
  RULES.layer("XH.gank",{id:"spiritforged:558",order:10,file:"legacy/spiritforged.js",note:""},__suivante=>u=>__suivante(u)||(isMech(u)&&unitsOf(u.owner).some(x=>x.k==="s071"))||(u.k==="s143"&&(G[u.owner].runesSpent||0)>=2)||hereUnits(u).some(x=>x.owner===u.owner&&hasEq(x,"s192")));
  RULES.layer("XH.deflect",{id:"spiritforged:559",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>u=>{let n=__suivante(u);if(u.gear.some(g=>C[g.k].deflectGear)||(isMech(u)&&unitsOf(u.owner).some(x=>x.k==="s071"))||gearOf(u.owner).some(g=>g.k==="s104")||(u.tmp&&u.tmp.deflectK))n=Math.max(n,1);return n;});
  RULES.layer("XH.cost",{id:"spiritforged:560",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(k,s,e)=>{e=__suivante(k,s,e);const c=C[k];
    if(c.costFn) e=c.costFn(k,s,e);
    if(c.type==="spell"&&G.combat){if(unitsOf(s).some(x=>x.k==="s146"&&inCombat(x)))e=Math.max(1,e-1);if(unitsOf(ENEMY(s)).some(x=>x.k==="s146"&&inCombat(x)))e+=1;}
    if(c.type==="gear"&&!c.token&&!(G[s].gearThisTurn>0)&&G.bfs.some(b=>b.key==="ornnforge"&&b.ctrl===s)) e=Math.max(0,e-1);
    return e;});
  RULES.layer("XH.played",{id:"spiritforged:565",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);const c=C[k];
    if(c.type==="gear") G[s].gearThisTurn=(G[s].gearThisTurn||0)+1;
    if(powerCount(c.p)>=2) unitsOf(s).filter(u=>u.k==="s100").forEach(()=>drawN(s,1,"Yordle Explorer"));
    if(c.type==="spell"&&G.active!==s){const g=gearOf(s).find(x=>x.k==="s063"&&x.ready);if(g)later(async()=>{if(g.ready&&await yesNo(s,"Chemtech Cask","Épuiser Chemtech Cask pour un jeton Gold ?",true)){g.ready=false;addGold(s,1,"Chemtech Cask");}});}
  });
  RULES.layer("XH.unitPlayed",{id:"spiritforged:570",order:10,file:"legacy/spiritforged.js",note:""},__suivante=>async(u,s)=>{await __suivante(u,s);
    if(isMech(u)&&!C[u.k].vision&&unitsOf(s).some(x=>x.k==="s065"&&x!==u)) await vision(s,"Forecaster");
    if(G[s].rally) buffUnit(u,"Rally the Troops");
    if(C[u.k].weaponmaster&&locate(u.uid)) await weaponmasterSFD(u,s);
  });
  RULES.layer("XH.entersReady",{id:"spiritforged:575",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(s,u)=>__suivante(s,u)||(C[u.k].token&&unitsOf(s).some(x=>x.k==="s171")));
  RULES.layer("XH.attack",{id:"spiritforged:576",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>async(att,b,A,D)=>{
    await __suivante(att,b,A,D); const dfs=ENEMY(att), bf=G.bfs[b];
    for(const u of A) for(const f of eqHook(u,"onAttack")) if(locate(u.uid)) await f(u,att,b);
    for(const u of D) for(const f of eqHook(u,"onDefend")) if(locate(u.uid)) await f(u,dfs,b);
    for(const u of unitsOf(dfs).filter(x=>x.k==="s126"&&bfOf(x)!==b)) if(await yesNo(dfs,"Loyal Pup",`Déplacer Loyal Pup sur ${bf.name} pour défendre ?`,true)){moveTo(u,b);log(`Loyal Pup rejoint la défense sur ${bf.name}.`,dfs);}
    if(bf.key==="ravenbloom"&&G[dfs].deck.length){const S=G[dfs],k=(await revealTop(dfs,1))[0];if(k)if(C[k].type==="spell"){S.hand.push(k);log(`Ravenbloom Conservatory : ${SAY(dfs,"tu révèles","l'adversaire révèle")} ${nm(k)} et la prend en main.`,dfs);}else{S.deck.push(k);log(`Ravenbloom Conservatory : ${nm(k)} révélée puis recyclée.`,dfs);}}
    checkDeaths(); render();
  });
  RULES.layer("XH.conquer",{id:"spiritforged:584",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>async(s,b)=>{
    (G[s].conqTurn=G[s].conqTurn||new Set()).add(b);
    const trSnap=[...G[s].trash]; await __suivante(s,b); const bf=G.bfs[b];
    for(const u of bf.units.filter(x=>x.owner===s)){
      for(const f of eqHook(u,"onConquer")) await f(u,s,b);
      if(hasEq(u,"s030")){if(FX[u.k]&&FX[u.k].onHold)await FX[u.k].onHold(u,s,b);for(const f of eqHook(u,"onHold"))await f(u,s,b);}
      await lastRites(u,s,trSnap);
    }
    if(bf.key==="minefield"){const S=G[s];const t=S.deck.splice(0,2);S.trash.push(...t);if(t.length)log(`Minefield : ${t.map(nm).join(", ")} ${t.length>1?"vont":"va"} à la défausse.`,s);}
    if(bf.key==="sunken"&&bf.units.some(x=>x.owner===s&&mighty(x))&&await payMaybe(s,{e:1,p:{}},"Sunken Temple","Payer 1 énergie pour piocher 1 ?",true)) drawN(s,1,"Sunken Temple");
    if(bf.key==="hoard"&&await payMaybe(s,{e:1,p:{}},"Treasure Hoard","Payer 1 énergie pour un jeton Gold ?",true)) addGold(s,1,"Treasure Hoard");
    if(bf.key==="veiled"){const r=await chooseGear(s,x=>x.s===s&&(x.kind==="att"||(x.kind==="board"&&!x.g.ready)),"Veiled Temple : redresser un équipement (un équipement attaché peut être détaché) ?");
      if(r){if(r.kind==="board"){r.g.ready=true;log(`Veiled Temple : ${nm(r.k)} se redresse.`,s);}else if(await yesNo(s,"Veiled Temple",`Détacher ${nm(r.k)} de ${nm(r.u.k)} ?`,false)){detachRef(r);G[s].gearFree.push(r.k);log(`Veiled Temple : ${nm(r.k)} est détaché.`,s);}}}
    if(hasLeg(s,"reksai")&&G[s].legendReady&&G[s].deck.length&&await yesNo(s,"Légende Rek'Sai","Épuiser ta Légende : révéler les 2 cartes du dessus et en jouer une ?",true)){
      G[s].legendReady=false;const top=await revealTop(s,2);log(`Légende Rek'Sai : ${top.map(nm).join(", ")} révélées.`,s);
      const i=await chooseOpt(s,{title:"Légende Rek'Sai",body:"Jouer une de ces cartes (en payant son coût) ? Les autres sont recyclées.",options:top.map((k,i)=>({label:`${nm(k)} (${costLabel(costOf(k,s))})`,value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&C[top[x.value]].type!=="spell"&&canPay(s,costOf(top[x.value],s),false))?.value??-1});
      let k=null;if(i!=null&&i>=0)k=top.splice(i,1)[0];G[s].deck.push(...top);if(k)await playFromReveal(s,k,{label:"Légende Rek'Sai"});}
    if(hasLeg(s,"irelia")&&!G[s].legendReady&&await payMaybe(s,{e:1,p:{}},"Légende Irelia","Payer 1 énergie pour redresser ta Légende ?",true)){G[s].legendReady=true;log("Légende Irelia se redresse.",s);}
  });
  RULES.layer("XH.hold",{id:"spiritforged:603",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>async(s,b)=>{
    await __suivante(s,b); const bf=G.bfs[b];
    for(const u of bf.units.filter(x=>x.owner===s)){
      for(const f of eqHook(u,"onHold")) await f(u,s,b);
      if(hasEq(u,"s030")){if(FX[u.k]&&FX[u.k].onConquer)await FX[u.k].onConquer(u,s,b);for(const f of eqHook(u,"onConquer"))await f(u,s,b);}
      await lastRites(u,s);
    }
    if(bf.key==="papertree"){channelN(s,1,"The Papertree");channelN(ENEMY(s),1,"The Papertree");}
    if(bf.key==="nexus"&&!G.over&&await payMaybe(s,{e:0,p:{A:4}},"Power Nexus","Recycler 4 runes pour marquer 1 point ?",true)){G[s].score++;log(`Power Nexus : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}
    if(hasLeg(s,"renata")&&G[s].legendReady&&await yesNo(s,"Légende Renata","Épuiser ta Légende pour un jeton Gold ?",true)){G[s].legendReady=false;addGold(s,1,"Légende Renata");}
  });
  RULES.layer("XH.died",{id:"spiritforged:614",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(u,lb)=>{__suivante(u,lb); const s=u.owner, e=ENEMY(s);
    if(hasLeg(e,"sivir")&&!G[e].legendReady){G[e].legendReady=true;log("Légende Sivir se redresse.",e);}
    if(u.k==="s148"&&G.combat&&lb===G.combat.b&&!G.over){G[e].score++;log(`Draven, Audacious meurt en combat : ${SAY(e,"tu marques","l'adversaire marque")} 1 point.`,e);checkWin();}
    const alt=gearOf(s).find(g=>g.k==="s169"&&g.ready);
    if(alt) later(async()=>{if(!alt.ready||!(await yesNo(s,"Altar of Memories","Une unité alliée est morte : épuiser l'autel pour piocher 1 (puis remettre 1 carte sur ton deck) ?",()=>G[s].hand.length<=3)))return;alt.ready=false;drawN(s,1,"Altar of Memories");
      const H=G[s].hand;if(!H.length)return;const i=await chooseOpt(s,{title:"Altar of Memories",body:"Quelle carte remettre sous ton deck ?",options:H.map((k,j)=>({label:nm(k),value:j})),ai:o=>o.sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});const k=H.splice(i,1)[0];const top=await chooseOpt(s,{title:"Altar of Memories",body:`Mettre ${nm(k)} sur le dessus ou sous ton deck ?`,options:[{label:"Dessus",value:true},{label:"Dessous",value:false}],ai:()=>false});if(top)G[s].deck.unshift(k);else G[s].deck.push(k);});
  });
  RULES.layer("XH.save",{id:"spiritforged:621",order:10,file:"legacy/spiritforged.js",note:""},__suivante=>u=>{
    const s=u.owner;
    if(hasEq(u,"s051")){const i=u.gear.findIndex(g=>g.k==="s051");u.gear.splice(i,1);G[s].trash.push("s051");u.dmg=0;u.ready=false;const L=locate(u.uid);if(L&&L.bf>=0){L.arr.splice(L.arr.indexOf(u),1);G[s].base.push(u);}log(`Guardian Angel se sacrifie : ${nm(u.k)} est soignée et rappelée.`,s);normCtrl();return true;}
    const sor=u.k!=="s173"&&hereUnits(u).find(x=>x.owner===s&&x.k==="s173"&&x!==u);
    if(sor&&might(u)<might(sor)){u.dmg=0;u.ready=false;const L=locate(u.uid);if(L&&L.bf>=0){L.arr.splice(L.arr.indexOf(u),1);G[s].base.push(u);}log(`Soraka sauve ${nm(u.k)} : soignée, épuisée et rappelée.`,s);normCtrl();return true;}
    return __suivante(u);
  });
  RULES.layer("XH.moved",{id:"spiritforged:628",order:10,file:"legacy/spiritforged.js",note:""},__suivante=>async(s,moved,dest)=>{await __suivante(s,moved,dest);
    for(const u of moved){const f=FX[u.k]&&FX[u.k].onMove;if(f&&locate(u.uid))await f(u,s,dest,u.tmp&&u.tmp.from);}});
  RULES.layer("XH.beginning",{id:"spiritforged:630",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>async s=>{await __suivante(s);const S=G[s];
    for(let i=S.gearFree.length-1;i>=0;i--) if(C[S.gearFree[i]].tempGear){const k=S.gearFree.splice(i,1)[0];S.trash.push(k);log(`${nm(k)} (Temporary, non attaché) est détruit.`,s);}
    for(const g of [...gearOf(s)]) if(C[g.k].tempGear) killGearRef({s,k:g.k,kind:"board",g},"Temporary");});
  RULES.layer("XH.endTurn",{id:"spiritforged:633",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>s=>{__suivante(s);
    for(const x of ["P","O"]) Object.assign(G[x],{holdPts:0,gearThisTurn:0,runesSpent:0,chosenEnemy:0,rally:false,portal:false,conqTurn:new Set(),ireliaRefund:false});
    (G.stolen||[]).forEach(u=>{const L=locate(u.uid);if(!L)return;L.arr.splice(L.arr.indexOf(u),1);u.owner=u.stolenFrom;delete u.stolenFrom;G[u.owner].base.push(u);log(`Hostile Takeover : ${nm(u.k)} retourne dans la base de son propriétaire.`,"S");});G.stolen=[];normCtrl();});
  RULES.layer("XH.fromHidden",{id:"spiritforged:636",order:10,file:"legacy/spiritforged.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);unitsOf(s).filter(u=>u.k==="s121").forEach(()=>addGold(s,1,"Black Market Broker"));});
  RULES.layer("XH.unitOptions",{id:"spiritforged:637",order:20,file:"legacy/spiritforged.js",note:""},__suivante=>(s,k,src,opts,okCost)=>{__suivante(s,k,src,opts,okCost);const c=C[k];
    if(c.playOnlyConq){opts.length=0;if(mainOK(s)){const b=costOf(k,s);if(okCost(b,false))[...(G[s].conqTurn||[])].forEach(i=>{if(G.bfs[i].ctrl===s)opts.push({label:`Jouer sur ${G.bfs[i].name} (conquis ce tour-ci) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});}return;}
    if(!mainOK(s)) return;
    const b=costOf(k,s);
    if(c.occupied&&okCost(b,false))G.bfs.forEach((bf,i)=>{if(bf.units.some(u=>u.owner!==s))opts.push({label:`Jouer sur ${bf.name} (occupé par l'ennemi) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
    if(c.bardExtra&&G[s].legendReady&&okCost(b,false))opts.push({label:`Épuiser ta Légende en plus : déplacer tes unités vers un champ libre (${costLabel(b)})`,go:async()=>{G[s].legendReady=false;return playCard(s,k,{...src,extra:true});}});
  });
})();
// Coûts : énergie supplémentaire, réductions de Puissance
(function(){
  const _co=costOf;
  costOf=function(k,s,o={}){const r=_co(k,s,o),c=C[k];if(o.extra&&c.extraE)r.e+=c.extraE;if(c.powFn&&!o.free)r.p=c.powFn(k,s,r.p);return r;};
  
  RULES.layer("applyPayment",{id:"spiritforged:650",order:10,file:"legacy/spiritforged.js",note:""},_ap=>function(s,modes,useLeg,cost,label){
    let n=0,rc=0;for(const [r,m] of modes){if(m>=1&&r.ready)n++;if(m===2)rc++;}
    _ap(s,modes,useLeg,cost,label); G[s].runesSpent=(G[s].runesSpent||0)+Math.max(n,rc);
    if(rc&&hasLeg(s,"sivir")&&G[s].legendReady) later(async()=>{if(G[s].legendReady&&await yesNo(s,"Légende Sivir","Tu as recyclé une rune : épuiser ta Légende pour un jeton Gold ?",true)){G[s].legendReady=false;addGold(s,1,"Légende Sivir");}});
  });
  
  RULES.layer("tgFilter",{id:"spiritforged:656",order:20,file:"legacy/spiritforged.js",note:""},_tg=>function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&!(C[u.k].untargetable&&u.owner!==s);});
  RULES.layer("gearBonus",{id:"spiritforged:657",order:10,file:"legacy/spiritforged.js",note:""},()=>function(u){return u.gear.reduce((n,g)=>n+(C[g.k].bonus||0)*(u.k==="s068"?2:1)+(C[g.k].brutal&&g.turn===G.turnNo?2:0),0);});
  
  RULES.layer("kill",{id:"spiritforged:659",order:10,file:"legacy/spiritforged.js",note:""},_kill=>function(u){u.__mighty=mighty(u);const gears=[...u.gear],lb=bfOf(u);_kill(u);if(locate(u.uid))return;for(const g of gears){const f=FX[g.k]&&FX[g.k].eq&&FX[g.k].eq.dk;if(f)f(u,u.owner,lb);}});
  
  RULES.layer("spellDamage",{id:"spiritforged:661",order:10,file:"legacy/spiritforged.js",note:""},_sd=>function(u,n){if(u.tmp&&u.tmp.prevent){u.tmp.prevent=false;log(`${nm(u.k)} : dégâts empêchés (Counter Strike).`,"S");return;}
    const bonus=G.casting&&unitsOf(G.casting).some(x=>hasEq(x,"s191"))?3:0;return _sd(u,n+bonus);});
  
  RULES.layer("assign",{id:"spiritforged:664",order:20,file:"legacy/spiritforged.js",note:""},_as=>function(dmg,targets,asAtt){
    const before=new Map(targets.map(t=>[t,t.dmg]));const need0=targets.reduce((n,t)=>n+Math.max(0,Math.max(1,might(t,asAtt))-t.dmg),0);
    _as(dmg,targets,asAtt);
    if(!asAtt&&G.combat) G.lastExcess={s:G.combat.att,n:Math.max(0,dmg-need0)};
    targets.forEach(t=>{if(t.tmp&&t.tmp.prevent&&t.dmg>before.get(t)){t.dmg=before.get(t);t.tmp.prevent=false;log(`${nm(t.k)} : dégâts de combat empêchés (Counter Strike).`,"S");}});
  });
  
  RULES.layer("scoreBF",{id:"spiritforged:671",order:10,file:"legacy/spiritforged.js",note:""},_sb=>function(s,b,how){
    if(G.over) return;
    if(unitsOf(ENEMY(s)).some(u=>u.k==="s060"&&atBF(u))&&!G[s].scored.has(b)){log(`Tianna Crownguard empêche ${SAY(s,"tes points","les points adverses")} sur ${G.bfs[b].name}.`,s);G[s].scored.add(b);return;}
    if(G.bfs[b].key==="monument"){const t=G[s].turns+(G.active===s&&["A","B","C"].includes(G.phase)?1:0);if(t<3&&!G[s].scored.has(b)){log(`Forgotten Monument : pas de point avant le 3ᵉ tour.`,s);G[s].scored.add(b);return;}}
    const before=G[s].score;_sb(s,b,how);if(how==="hold"&&G[s].score>before)G[s].holdPts=(G[s].holdPts||0)+1;
  });
  
  RULES.layer("updateControl",{id:"spiritforged:678",order:10,file:"legacy/spiritforged.js",note:""},_uc=>async function(b){(G.prevCtrl=G.prevCtrl||{})[b]=G.bfs[b].ctrl;return _uc(b);});
  const _mu=moveUnits;
  moveUnits=async function(s,units,dest){if(dest===-1&&allUnits().some(u=>u.k==="s014")){toast&&s==="P"&&toast("Minotaur Reckoner : les unités ne peuvent pas aller à la base.");return;}return _mu(s,units,dest);};
  
  RULES.layer("resolveCombat",{id:"spiritforged:682",order:10,file:"legacy/spiritforged.js",note:""},_rc=>async function(){
    const C0=G.combat; if(!C0) return _rc(); G.lastExcess=null;
    const b=C0.b, att=C0.att, before=[...G.bfs[b].units];
    const nod=before.filter(u=>(typeof C[u.k].noCombatDmg==="function"?C[u.k].noCombatDmg(u):C[u.k].noCombatDmg||(u.tmp&&u.tmp.noCD))&&!u.stun); nod.forEach(u=>u.stun=true);
    const hadA=before.some(u=>u.owner===att), hadD=before.some(u=>u.owner!==att);
    await _rc(); G.lastExcess=null;
    nod.forEach(u=>u.stun=false);
    if(!hadA||!hadD||G.over) return;
    const after=G.bfs[b].units.filter(u=>before.includes(u)||true);
    const aAlive=before.filter(u=>u.owner===att&&locate(u.uid)&&bfOf(u)===b), dAlive=before.filter(u=>u.owner!==att&&locate(u.uid)&&bfOf(u)===b);
    let w=null; if(aAlive.length&&!dAlive.length)w=att; else if(dAlive.length&&!aAlive.length&&!before.filter(u=>u.owner===att).some(u=>locate(u.uid)&&bfOf(u)===b))w=ENEMY(att);
    if(!w) return;
    if(hasLeg(w,"draven")) drawN(w,1,"Légende Draven");
    for(const u of (w===att?aAlive:dAlive)){const f=FX[u.k]&&FX[u.k].onWin;if(f)await f(u,w);for(const g of eqHook(u,"onWin"))await g(u,w);}
    render();
  });
  
  RULES.layer("flushLater",{id:"spiritforged:699",order:10,file:"legacy/spiritforged.js",note:""},_fl=>async function(){mightyScan();return _fl();});
  
  RULES.layer("buffUnit",{id:"spiritforged:701",order:20,file:"legacy/spiritforged.js",note:""},_bu=>function(u,label){const r=_bu(u,label);if(r&&u.k==="s047"&&!u.ready){u.ready=true;log("Simian Ancestor se redresse.",u.owner);}return r;});
  
  RULES.layer("spendBuff",{id:"spiritforged:703",order:10,file:"legacy/spiritforged.js",note:""},_sp=>function(u){const r=_sp(u);if(r)unitsOf(u.owner).filter(x=>x.k==="s101").forEach(()=>addGold(u.owner,1,"Fae Dragon"));return r;});
  
  RULES.layer("gearAct",{id:"spiritforged:705",order:10,file:"legacy/spiritforged.js",note:""},_ga=>async function(s,gid){const r=await _ga(s,gid);if(r)unitsOf(s).filter(u=>u.k==="s075").forEach(u=>{u.mods.push(1);log("Prize of Progress +1 Might.",s);});return r;});
  
  RULES.layer("counterWindow",{id:"spiritforged:707",order:10,file:"legacy/spiritforged.js",note:""},_cw=>async function(caster,k,T){
    const d=ENEMY(caster);
    for(const ck of ["s045","s206","s136"]) if(G[d].hand.includes(ck)&&await sfdCounter(ck,caster,k,T)) return true;
    if(await _cw(caster,k,T)) return true;
    await chooseTriggers(caster,k,T); return false;
  });
  
  RULES.layer("playCard",{id:"spiritforged:714",order:10,file:"legacy/spiritforged.js",note:""},_pc=>async function(s,k,o={}){const c=C[k];if(c&&c.type==="gear"&&c.equip&&o.from!=="hidden")return playEquip(s,k,o);return _pc(s,k,o);});
  
  RULES.layer("playOptionsS",{id:"spiritforged:716",order:20,file:"legacy/spiritforged.js",note:""},_po=>function(s,k,src){const o=_po(s,k,src),c=C[k];
    if(c.type==="gear"&&quickDraw(s,k)&&!mainOK(s)&&reactOK(s)&&unitsOf(s).length){const b=costOf(k,s);if(canPay(s,b,false))o.push({label:`Jouer en réaction (Quick-Draw) (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
    if(c.type==="unit"){const rf=G.bfs.find(b=>b.key==="rockfall");if(rf)for(let i=o.length-1;i>=0;i--)if(o[i].label.includes(rf.name))o.splice(i,1);}
    if(c.type==="unit"&&c.reactUnit&&!mainOK(s)&&reactOK(s)){const b=costOf(k,s);if(canPay(s,b,false)&&!o.some(x=>/base/.test(x.label)))o.push({label:`Jouer en réaction dans ta base (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
    return o;});
})();
// Légendes : plusieurs capacités, boutons et bot
(function(){
  
  VIEW.layer("legendCard",{id:"spiritforged:725",order:30,file:"legacy/spiritforged.js",note:""},_lc=>function(s){
    let h=_lc(s).replace(/<button class="btn small" id="legAct">[^<]*<\/button>/,"");
    if(s!=="P"||!G.P.legendReady||!mainOK()) return h;
    const btns=legActs("P").map((a,i)=>a.can("P")&&canPay("P",a.cost,false)?`<button class="btn small" ${i===0?'id="legAct"':`data-legi="${i}"`}>${a.label}</button>`:"").join("");
    return btns?h.replace(/<\/div>$/,btns+"</div>"):h;
  });
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-legi]");if(!b)return;e.stopPropagation();const i=+b.dataset.legi;
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"legact",i});return;}runP(()=>useLegend("P",i));},true);
  
  VIEW.layer("execGuestAction",{id:"spiritforged:734",order:30,file:"legacy/spiritforged.js",note:""},_exec=>async function(cmd,inWindow){if(cmd&&cmd.cmd==="legact"&&!inWindow)return await useLegend("O",cmd.i||0);return _exec(cmd,inWindow);});
  
  RULES.layer("XH.aiTurn",{id:"spiritforged:736",order:20,file:"legacy/spiritforged.js",note:""},_ai=>async()=>{await _ai();const s="O";
    legActs(s).forEach((a,i)=>{a.__i=i;});
    for(const a of legActs(s)){if(!G[s].legendReady)break;if(a.__i===0&&LEGS[legendOf(s)]&&LEGS[legendOf(s)].act&&a===LEGS[legendOf(s)].act)continue;if(a.can(s)&&a.ai&&a.ai(s)&&canPay(s,a.cost,false)){await useLegend(s,a.__i);await wait(300);}}
    if(G.O.gearFree.length&&unitsOf("O").length) await aiEquip();
  });
  // Boutons « Équiper » : coût réel
  
  VIEW.layer("render",{id:"spiritforged:743",order:50,file:"legacy/spiritforged.js",note:""},_r=>function(){_r();if(!G||!G.P)return;document.querySelectorAll("[data-eq]").forEach(el=>{const k=G.P.gearFree[+el.dataset.eq];if(k)el.textContent=`Équiper (${costLabel(equipCostOf(k,"P")).replace(/^0 énergie \+ /,"")})`;});});
})();

// ---------- Chargement ----------
(function loadSFD(){
  const RUNE={fury:"F",calm:"Ca",mind:"M",body:"B",chaos:"Ch",order:"Or"};
  const parseEq=full=>{const m=(full||"").match(/\[Equip\]\s*—?\s*(.*?)\s*\(/);if(!m)return null;const t=m[1];const c={e:0,p:{}};
    const e=t.match(/(\d+)\s*energy/);if(e)c.e=+e[1];
    t.replace(/(\d+)\s*(fury|calm|mind|body|chaos|order)\s*rune/g,(x,n,d)=>{c.p[RUNE[d]]=(c.p[RUNE[d]]||0)+(+n);});
    const a=t.match(/(\d+)\s*rune of any type/);if(a)c.p.A=+a[1];return c;};
  for(const [id,d] of Object.entries(SDATA)){
    if(SFD_BANNED.has(id)||d.t==="legend"||d.t==="bf") continue;
    if(SFD_EXISTING[id]){const k=SFD_EXISTING[id];if(C[k]){Object.assign(C[k],{set:"sfd",num:id,tags:d.tags,sup:C[k].sup||d.sup});if(!IMG[k])IMG[k]=d.img;}continue;}
    const def=SDEF[id]; if(!def) continue;
    const key="s"+id, T=d.txt||"", F=d.full||"";
    const doms=d.d.map(x=>DOMKEY[x]).filter(Boolean), dom=doms[0]||"A";
    const type=(def.f&&def.f.type)||d.t;
    const pw=d.p?(doms.length>1?{A:d.p}:{[dom]:d.p}):{};
    const c={name:d.n,type,dom,doms,e:d.e||0,p:pw,text:T,tags:d.tags,set:"sfd",num:id,sup:d.sup,hidden:/\[HIDDEN\]|^Hidden/i.test(T)};
    if(type==="unit") c.might=d.m!=null?d.m:0;
    if(type==="spell"){c.speed=/\[Reaction\]/.test(F)?"reaction":/\[Action\]/.test(F)?"action":"normal";}
    const kw=(re)=>{const m=T.match(re);return m?(m[1]?+m[1]:1):0;};
    const isU=type==="unit";
    if(/\[ACCELERATE\]/i.test(T)) c.acc=dom;
    if(kw(/\[DEFLECT ?(\d)?\]/i)){if(isU){c.deflect=true;c.deflectN=kw(/\[DEFLECT ?(\d)?\]/i);}else c.deflectGear=true;}
    if(/\[TANK\]|\bTANK\b/.test(T)){if(isU)c.tank=true;else c.tankGear=true;}
    if(kw(/\[SHIELD ?(\d)?\]/i)){if(isU)c.shield=kw(/\[SHIELD ?(\d)?\]/i);else c.shieldGear=kw(/\[SHIELD ?(\d)?\]/i);}
    if(kw(/\[ASSAULT ?(\d)?\]/i)){if(isU)c.assaultKw=kw(/\[ASSAULT ?(\d)?\]/i);else c.assaultGear=kw(/\[ASSAULT ?(\d)?\]/i);}
    if(/\[GANKING\]|^Ganking/i.test(T)){if(isU)c.ganking=true;else c.gankGear=true;}
    if(/\[VISION\]/i.test(T)) c.vision=true;
    if(/\[WEAPONMASTER\]/i.test(T)) c.weaponmaster=true;
    if(/\[QUICK-DRAW\]/i.test(T)) c.quickDraw=true;
    if(/TEMPORARY/i.test(T)&&type==="gear") c.tempGear=true;
    if(/\[UNIQUE\]/i.test(T)) c.unique=true;
    if(/^I enter ready\.?$/i.test(T.trim())) c.entersReady=()=>true;
    if(isU&&/^\[Reaction\]/.test(F)) c.reactUnit=true;
    if(type==="gear"&&d.bonus!=null&&!(def.f&&def.f.equip===false)){c.equip=true;c.bonus=d.bonus;c.eqCost=parseEq(F)||{e:0,p:{[dom]:1}};}
    Object.assign(c,def.f||{});
    C[key]=c;
    if(def.x){APP_RUNTIME.effects.register(key,def.x);if(def.rep)FX[key].rep=def.rep;}
    else if(type==="spell") FX[key]={run:async()=>{}};
    IMG[key]=d.img;
  }
  // Ajustements (Might des équipements, coûts supplémentaires d'équipement)
  Object.assign(C.s186||{},{bonus:3}); Object.assign(C.s024||{},{p:{}}); Object.assign(C.s150||{},{bonus:2}); Object.assign(C.s026||{},{assaultKw:0}); Object.assign(C.s131||{},{assaultKw:0});
  if(C.s178) C.s178.eqExtra=async(s,check)=>{if(check)return unitsOf(s).length>=1;const t=await chooseUnit(s,{prompt:"Blade of the Ruined King : tue une unité alliée (coût d'équipement).",filter:x=>x.owner===s,ai:c=>weakestOf(c)});if(!t)return false;kill(t);return true;};
  if(C.s150) C.s150.eqExtra=async(s,check)=>{if(check)return G[s].trash.length>=2;const S=G[s];S.deck.push(...S.trash.splice(0,2));log("Last Rites : 2 cartes de la défausse sont recyclées.",s);return true;};
  ["s190","s191","s192"].forEach(k=>{if(C[k])C[k].sigOf="ornn";});
  // Cartes existantes mises à jour avec leurs données Spiritforged
  if(C.boots){C.boots.bonus=2;C.boots.eqCost={e:0,p:{Ch:1}};}
  if(C.eye) C.eye.eqCost={e:0,p:{Or:1}};
  // Toutes les capacités Repeat (et Temporal Portal) passent par le même mécanisme
  for(const k of Object.keys(FX)) if(C[k]&&C[k].type==="spell"&&FX[k].run) withRepeat(k);
  // Légendes et champs
  for(const k of ["rumble","lucian","draven","reksai","ornn","jax","irelia","ezreal","renata","sivir","fiora","azir"]){const L=LEGS[k]||{};const id=k==="azir"?"197":L.id.slice(4);const d=SDATA[id];if(d){LEGEND_IMG[k]=LEGEND_IMG[k]||d.img;if(L.sig&&C[L.sig])C[L.sig].sigOf=k;}}
  for(const [k,id] of Object.entries(SFD_BF)){const d=SDATA[id];if(!d)continue;BFS[k]=BFS[k]||{name:d.n,eff:SFD_BF_FR[k]};BFS[k].name=d.n;if(!BF_IMG[k])BF_IMG[k]=d.img;}
})();
(function(){VIEW.layer("renderPay",{id:"spiritforged:800",order:30,file:"legacy/spiritforged.js",note:""},_rp=>function(){_rp();document.querySelectorAll("[data-paygear]").forEach(el=>{el.textContent=el.textContent.replace("undefined","rune à recycler (toutes couleurs)");});});})();

// =====================================================================
// Règles complètes (remplacent les simplifications de la 1ʳᵉ version)
// =====================================================================
// --- Paiement des équipements : la Légende Ornn fournit 1 Puissance si besoin ---
function ornnCan(s,cost){if(!hasLeg(s,"ornn")||!G[s].legendReady||!powerCount(cost.p))return false;const S=G[s];S.pool.X=(S.pool.X||0)+1;const ok=canPay(s,cost,false);S.pool.X--;return ok;}
async function payGear(s,cost,label){
  if(!canPay(s,cost,false)&&ornnCan(s,cost)){
    const S=G[s],x0=S.pool.X||0;S.legendReady=false;S.pool.X=x0+1;log("Légende Ornn : +1 rune recyclée pour cet équipement.",s);
    const ok=await pay(s,cost,false,label);if((S.pool.X||0)>x0)S.pool.X=x0;if(!ok)S.legendReady=true;return ok;
  }
  return pay(s,cost,false,label);
}
async function playBoardGear(s,k,o){
  const c=C[k],cost=costOf(k,s);
  if(!(await payGear(s,cost,nm(k)))) return false;
  takeCard(s,k,o); G[s].playedGear=true;
  const g={gid:APP_RUNTIME.state.ids.next(),k,ready:!c.entersExhausted}; gearOf(s).push(g);
  log(`${SAY(s,"Tu joues","L'adversaire joue")} ${nm(k)} (équipement posé sur le plateau).`,s);
  await APP_RUNTIME.effects.runHook(k,"onPlayGear",g,s);
  afterPlayed(s,k); checkDeaths(); await flushLater(); render(); return true;
}
RULES.layer("gearAct",{id:"spiritforged:823",order:20,file:"legacy/spiritforged.js",note:""},()=>async function(s,gid){
  const g=gearOf(s).find(x=>x.gid===gid); if(!g) return false;
  const a=FX[g.k]&&FX[g.k].gact; if(!a||!a.can(g,s)) return false;
  if(a.cost&&!(await payGear(s,a.cost,nm(g.k)))) return false;
  if(a.tap!==false) g.ready=false;
  await a.run(g,s); prizeOf(s); checkDeaths(); await flushLater(); render(); return true;
});
function prizeOf(s){unitsOf(s).filter(u=>u.k==="s075").forEach(u=>{u.mods.push(1);log("Prize of Progress +1 Might.",s);});}
(function(){
   RULES.layer("useSource",{id:"spiritforged:832",order:20,file:"legacy/spiritforged.js",note:""},_us=>function(s,g){_us(s,g);prizeOf(s);});
  
  RULES.layer("playCard",{id:"spiritforged:834",order:20,file:"legacy/spiritforged.js",note:""},_pc=>async function(s,k,o={}){const c=C[k];
    if(c&&c.type==="gear"&&!c.equip&&o.from!=="hidden") return playBoardGear(s,k,o);
    if(c&&c.type==="spell"){G.spellTargeting=true;try{return await _pc(s,k,o);}finally{G.spellTargeting=false;}}
    return _pc(s,k,o);});
   RULES.layer("counterWindow",{id:"spiritforged:838",order:20,file:"legacy/spiritforged.js",note:""},_cw=>async function(caster,k,T){G.spellTargeting=false;return _cw(caster,k,T);});
  // Options de jeu : équipements payables grâce à la Légende Ornn, Accelerate depuis la zone de champion (Rek'Sai, Breacher)
  
  RULES.layer("playOptionsS",{id:"spiritforged:841",order:30,file:"legacy/spiritforged.js",note:""},_po=>function(s,k,src){const o=_po(s,k,src),c=C[k];
    if(c.type==="gear"&&!o.length&&(mainOK(s)||(quickDraw(s,k)&&reactOK(s)))&&ornnCan(s,costOf(k,s))) o.push({label:`Jouer avec la Légende Ornn (${costLabel(costOf(k,s))})`,go:()=>playCard(s,k,{...src})});
    if(c.type==="unit"&&src.from==="champ"&&!c.acc&&mainOK(s)&&unitsOf(s).some(u=>u.k==="s029")){const a=costOf(k,s,{acc:true});if(canPay(s,a,false))o.push({label:`Jouer prête avec Accelerate (Rek'Sai, Breacher) (${costLabel(a)})`,go:()=>playCard(s,k,{...src,acc:true})});}
    return o;});
  // Coûts : Irelia (sorts qui la choisissent), Vex (Puissance), Ezreal Prodigy, Jayce, Accelerate donné
  
  RULES.layer("spellCost",{id:"spiritforged:847",order:10,file:"legacy/spiritforged.js",note:""},_sc=>function(s,k,T,o){const r=_sc(s,k,T,o);if(!(o&&o.free)&&T.some(u=>u&&u.k==="s141"&&u.owner===s)){if(r.e>0)r.e--;else r.p=reducePower(r,1).p;}return r;});
  const _co=costOf;
  costOf=function(k,s,o={}){const r=_co(k,s,o),c=C[k];
    if(r.p.undefined){const d=c.dom==="A"?"A":c.dom;r.p[d]=(r.p[d]||0)+r.p.undefined;delete r.p.undefined;}
    if(o.free) return r;
    if(c.type==="spell"&&G&&G.combat){if(unitsOf(s).some(x=>x.k==="s146"&&inCombat(x)))r.p=reducePower(r,1).p;if(unitsOf(ENEMY(s)).some(x=>x.k==="s146"&&inCombat(x)))r.p={...r.p,A:(r.p.A||0)+1};}
    if((o.extra||o.acc||o.extraF||o.legendExtra)&&unitsOf(s).some(x=>x.k==="s149")){if(o.acc||(o.extra&&c.extraE))r.e=Math.max(0,r.e-1);else r.p=reducePower(r,1).p;}
    if(c.type==="gear"&&G[s].jayceFree&&c.e<=7) r.e=0;
    return r;};
   RULES.layer("XH.played",{id:"spiritforged:856",order:30,file:"legacy/spiritforged.js",note:""},_pl=>(s,k)=>{_pl(s,k);if(C[k].type==="gear"&&G[s].jayceFree&&C[k].e<=7){G[s].jayceFree=false;log("Jayce : l'équipement a été joué sans payer son énergie.",s);}});
   RULES.layer("XH.endTurn",{id:"spiritforged:857",order:30,file:"legacy/spiritforged.js",note:""},_et=>s=>{_et(s);["P","O"].forEach(x=>{G[x].jayceFree=false;});});
  // Unités qui quittent le jeu : leurs équipements restent en jeu, détachés (un déplacement les garde attachés)
  RULES.layer("removeUnit",{id:"spiritforged:859",order:10,file:"legacy/spiritforged.js",note:"Unités qui quittent le jeu : leurs équipements restent en jeu, détachés (un déplacement les garde at"},()=>function(u){
    const L=locate(u.uid); if(L) L.arr.splice(L.arr.indexOf(u),1); G.sel.delete(u.uid);
    if(!u.gear.length&&!u.akshan) return;
    Promise.resolve().then(()=>{
      if(locate(u.uid)) return;
      if(u.gear.length){G[u.owner].gearFree.push(...u.gear.map(g=>g.k));u.gear=[];}
      if(u.akshan){const a=u.akshan;delete u.akshan;const ref=allGearRefs().find(r=>r.s===u.owner&&r.k===a.k&&r.kind!=="att");
        if(ref){if(ref.kind==="board"){gearOf(u.owner).splice(gearOf(u.owner).indexOf(ref.g),1);gearOf(a.orig).push(ref.g);}else{detachRef(ref);G[a.orig].gearFree.push(a.k);}log(`Akshan quitte le jeu : ${nm(a.k)} revient à son propriétaire.`,"S");}}
      if(G&&G.P) render();
    });
  });
  // Hostile Takeover : une unité volée qui meurt va dans la défausse de son propriétaire
   RULES.layer("kill",{id:"spiritforged:871",order:20,file:"legacy/spiritforged.js",note:"Hostile Takeover : une unité volée qui meurt va dans la défausse de son propriétaire"},_k=>function(u){if(u.stolenFrom){u.owner=u.stolenFrom;delete u.stolenFrom;}return _k(u);});
  // « Choisir » une unité avec une capacité : Spirit Wheel, Légendes Irelia et Ezreal, Ruin Runner
  
  RULES.layer("chooseUnit",{id:"spiritforged:874",order:10,file:"legacy/spiritforged.js",note:""},_cu=>async function(s,o){const f=o.filter;const u=await _cu(s,{...o,filter:x=>f(x)&&(o.noChoose||!(C[x.k].untargetable&&x.owner!==s))});if(o.noChoose)return u;
    if(u&&!G.spellTargeting&&!G.noChooseTrig&&G.P){if(u.owner!==s)G[s].chosenEnemy=(G[s].chosenEnemy||0)+1;else later(()=>chooseTriggers(s,null,[u],true));}
    return u;});
  // Équipements : effets « quand je me déplace »
   RULES.layer("XH.moved",{id:"spiritforged:878",order:20,file:"legacy/spiritforged.js",note:"Équipements : effets « quand je me déplace »"},_mv=>async(s,moved,dest)=>{await _mv(s,moved,dest);for(const u of moved)for(const f of eqHook(u,"onMove"))if(locate(u.uid))await f(u,s,dest,u.tmp&&u.tmp.from);});
  // Relentless Pursuit : « quand je conquiers, tu peux me déplacer vers ma base »
   RULES.layer("XH.conquer",{id:"spiritforged:880",order:30,file:"legacy/spiritforged.js",note:"Relentless Pursuit : « quand je conquiers, tu peux me déplacer vers ma base »"},_cq=>async(s,b)=>{await _cq(s,b);for(const u of G.bfs[b].units.filter(x=>x.owner===s&&x.tmp&&x.tmp.pursuit))if(await yesNo(s,"Relentless Pursuit",`Déplacer ${nm(u.k)} vers ta base ?`,false)){moveTo(u,-1);u.tmp.pursuit=false;log(`Relentless Pursuit : ${nm(u.k)} rentre à la base.`,s);}});
  // Tianna Crownguard : l'adversaire ne peut gagner aucun point, quelle qu'en soit la source
  const blocked=s=>G&&G.bfs&&unitsOf(ENEMY(s)).some(u=>u.k==="s060"&&atBF(u));
  function guardScore(){if(!G||!G.P)return;for(const s of ["P","O"]){const S=G[s],d=Object.getOwnPropertyDescriptor(S,"score");if(!d||d.get)continue;let cur=S.score;
    Object.defineProperty(S,"score",{enumerable:true,configurable:true,get:()=>cur,set:v=>{if(v>cur&&blocked(s)){log(`Tianna Crownguard : ${SAY(s,"tu ne peux pas","l'adversaire ne peut pas")} gagner de point.`,s);return;}cur=v;}});}}
   VIEW.layer("render",{id:"spiritforged:885",order:60,file:"legacy/spiritforged.js",note:""},_r=>function(){guardScore();_r();});
})();
// Svellsongur : l'équipement copie le texte de l'unité (ses effets déclenchés se produisent une 2ᵉ fois)
FX.s059={eq:{
  onAttack:async(u,s,b)=>{const f=FX[u.k]&&FX[u.k].onAttack;if(f){log("Svellsongur copie l'effet d'attaque.",s);await f(u,s,b);}},
  onDefend:async(u,s,b)=>{const f=FX[u.k]&&FX[u.k].onDefend;if(f){log("Svellsongur copie l'effet de défense.",s);await f(u,s,b);}},
  onConquer:async(u,s,b)=>{const f=FX[u.k]&&FX[u.k].onConquer;if(f){log("Svellsongur copie l'effet de conquête.",s);await f(u,s,b);}},
  onHold:async(u,s,b)=>{const f=FX[u.k]&&FX[u.k].onHold;if(f){log("Svellsongur copie l'effet de tenue.",s);await f(u,s,b);}},
  onMove:async(u,s,d,from)=>{const f=FX[u.k]&&FX[u.k].onMove;if(f){log("Svellsongur copie l'effet de déplacement.",s);await f(u,s,d,from);}},
  onWin:async(u,s)=>{const f=FX[u.k]&&FX[u.k].onWin;if(f)await f(u,s);},
  dk:(u,s,lb)=>{const f=FX[u.k]&&FX[u.k].dk;if(f){log("Svellsongur copie le Deathknell.",s);f(u,s,lb);}},
}};
// Les capacités activées de l'unité équipée sont aussi copiées (utilisables une 2ᵉ fois par tour)
(function(){
  
  VIEW.layer("unitHTML",{id:"spiritforged:900",order:40,file:"legacy/spiritforged.js",note:""},_uh=>function(u){let h=_uh(u);const a=FX[u.k]&&FX[u.k].acts;
    if(u.owner==="P"&&hasEq(u,"s059")&&Array.isArray(a)&&(mainOK()||reactOK())){const btns=a.map((x,i)=>x.can(u,"P")&&!(u.tmp.svell||[]).includes(i)?`<span class="ubtn" data-svell="${u.uid}:${i}">Svellsongur : ${x.label}</span>`:"").join("");if(btns)h=h.replace(/<\/div>$/,btns+"</div>");}
    return h;});
  async function svellAct(s,uid,i){const u=allUnits().find(x=>x.uid===uid);if(!u||u.owner!==s||!hasEq(u,"s059"))return;const a=FX[u.k].acts[i];if(!a||!a.can(u,s))return;(u.tmp.svell=u.tmp.svell||[]).push(i);await a.run(u,s);checkDeaths();await flushLater();render();}
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-svell]");if(!b)return;e.stopPropagation();const [uid,i]=b.dataset.svell.split(":").map(Number);
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"svell",uid,i});return;}runP(()=>svellAct("P",uid,i));},true);
   VIEW.layer("execGuestAction",{id:"spiritforged:906",order:40,file:"legacy/spiritforged.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="svell")return await svellAct("O",cmd.uid,cmd.i);if(cmd&&cmd.cmd==="zero")return await zeroAct("O");return _ex(cmd,w);});
})();
// The Zero Drive : Deathknell (bannir l'unité avec), puis rejouer les unités bannies
FX.s090={eq:{dk:(u,s)=>{if(C[u.k].token)return;const T=G[s].trash,i=T.lastIndexOf(u.k);if(i<0)return;T.splice(i,1);(G[s].zero=G[s].zero||[]).push(u.k);log(`The Zero Drive : ${nm(u.k)} est bannie avec l'équipement.`,s);}}};
const ZERO_COST={e:3,p:{M:1}};
const zeroOK=s=>G[s].gearFree.includes("s090")&&(G[s].zero||[]).length>0;
async function zeroAct(s){
  if(!zeroOK(s)||!(await payGear(s,ZERO_COST,"The Zero Drive"))) return false;
  const S=G[s];S.gearFree.splice(S.gearFree.indexOf("s090"),1);const L=S.zero;S.zero=[];
  log(`The Zero Drive est bannie : ${L.map(nm).join(", ")} ${L.length>1?"reviennent":"revient"} en jeu gratuitement.`,s);
  for(const k of L) await putUnit(s,k); checkDeaths(); await flushLater(); render(); return true;
}
(function(){
  
  VIEW.layer("render",{id:"spiritforged:920",order:70,file:"legacy/spiritforged.js",note:""},_r=>function(){_r();if(!G||!G.P)return;const host=$("gearfree");if(!host)return;let el=$("zerobtn");
    if(zeroOK("P")&&mainOK()){if(!el){el=document.createElement("button");el.id="zerobtn";el.className="btn small";host.appendChild(el);el.onclick=()=>{if(NET.on&&NET.role==="guest"){guestAct({cmd:"zero"});return;}runP(()=>zeroAct("P"));};}
      el.textContent=`The Zero Drive (${costLabel(ZERO_COST)}) : rejouer ${G.P.zero.map(nm).join(", ")}`;}
    else if(el) el.remove();});
   RULES.layer("XH.aiTurn",{id:"spiritforged:924",order:30,file:"legacy/spiritforged.js",note:""},_ai=>async()=>{await _ai();if(zeroOK("O")&&canPay("O",ZERO_COST,false))await zeroAct("O");});
})();

// --- Légende Ezreal (Prodigal Explorer) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Ezreal, Prodigal Explorer : seuls les sorts et capacités d'UNITÉS comptent (pas les équipements ni les Légendes)
(function(){
  const wrap=f=>async function(s,...a){const b=G[s].chosenEnemy||0;try{return await f.call(this,s,...a);}finally{if(G&&G[s]&&(G[s].chosenEnemy||0)>b)G[s].chosenEnemy=b;}};
  RULES.layer("gearAct",{id:"regles:86",order:40,file:"legacy/spiritforged.js",note:""},__suivante=>wrap(__suivante)); RULES.layer("useLegend",{id:"regles:86",order:60,file:"legacy/spiritforged.js",note:""},__suivante=>wrap(__suivante));
})();
