// =====================================================================
// Extension Radiance (RAD) : Deploy (équipements posés sur un champ),
// jetons Bomb, Show Off, Disarm, « quand je deviens épuisé », 9 légendes,
// 10 champs de bataille, Neeko. Carte bannie non codée : Riven, Broken Blade.
// =====================================================================
const RAD_EXISTING={"032":"prep","107":"stranger","129":"captain"};
const RAD_BF={academy:"157",market:"158",rose:"159",vista:"160",durand:"161",hideout:"162",hunters:"163",amphi:"164",rakel:"165",ruined:"166"};
const RAD_BF_FR={
  academy:"Quand tu caches une carte ici, tu gagnes un jeton Gold épuisé.",
  market:"2 runes à recycler : pioche 1. Chaque joueur peut utiliser cette capacité une fois pendant son tour (même sans contrôler ce champ).",
  rose:"Pour chaque joueur, la première fois à chaque tour qu'une de ses unités (pas un jeton) meurt ici, il gagne un jeton Recrue 1 Might dans sa base.",
  vista:"Quand tu tiens ce champ, si ton deck de runes est vide, tu marques 1 point.",
  durand:"Quand tu défends ici, choisis une de tes unités ici : elle gagne Tank pour ce combat.",
  hideout:"Quand tu conquiers ici, la prochaine unité que tu joues ce tour-ci a Accelerate.",
  hunters:"Pour chaque joueur, la première unité ou le premier équipement qu'il joue ici pendant son tour coûte 1 énergie de moins.",
  amphi:"Les unités champion ici ont +1 Might.",
  rakel:"Pour chaque joueur, la première fois à chaque tour qu'il joue une unité ou un équipement ici, il fait Predict.",
  ruined:"Quand tu conquiers ici, tu peux défausser 1 carte et canaliser 1 rune épuisée.",
};
C.bomb={name:"Bomb",type:"gear",dom:"Ch",e:0,p:{},token:true,deploy:true,text:"Jeton équipement (Deploy). Quand il meurt : 2 dégâts à une unité ennemie ici, puis tes autres Bombs ici sont détruites."};
const RK=id=>"r"+id;
const rUnitsHere=(b,s)=>b>=0?G.bfs[b].units.filter(u=>!s||u.owner===s):[];
const gearAt=(b,s)=>(s?[s]:["P","O"]).flatMap(p=>gearOf(p).filter(g=>g.bf===b));
const hasGearAt=(b,s,k)=>b>=0&&gearOf(s).some(g=>g.bf===b&&(!k||g.k===k));
const ctrlUnits=(s,k)=>unitsOf(s).filter(u=>u.k===k);
const powSum=k=>Object.values(C[k].p||{}).reduce((a,b)=>a+b,0);
const radDmgBonus=s=>ctrlUnits(s,"r023").length;
const anyGain=(s,n,label)=>{G[s].pool.X=(G[s].pool.X||0)+n;log(`${label?label+" : ":""}+${n} rune(s) recyclée(s) (n'importe quelle couleur).`,s);};
function reduceMight(s,t,n,label){if(!t||!locate(t.uid)||n<=0)return;t.mods.push(-n);log(`${label?label+" : ":""}${nm(t.k)} −${n} Might ce tour-ci.`,s);
  if(t.owner!==s){const b=bfOf(t);for(const a of ctrlUnits(s,"r038"))if(bfOf(a)===b&&b>=0){a.mods.push(1);log("Ahri, Confident +1 Might.",s);}}}
function shieldOf(u){let n=(C[u.k].shield||0)+((u.tmp&&u.tmp.shield)||0)+u.gear.reduce((a,g)=>a+(C[g.k].shieldGear||0),0);const b=bfOf(u);if(b>=0&&hasGearAt(b,u.owner,"r044"))n+=2;return n;}

// ---------- Deploy : équipements posés sur un champ ----------
const deployOK=(s,b)=>{const bf=G.bfs[b];return bf.ctrl===s||!bf.units.some(u=>u.owner!==s);};
async function pickDeployBF(s,k,forced){
  if(forced!=null) return forced;
  const L=G.bfs.map((b,i)=>i).filter(i=>deployOK(s,i)); if(!L.length) return null;
  if(L.length===1&&s!=="P") return L[0];
  return chooseBF(s,{prompt:`${nm(k)} (Deploy) : sur quel champ de bataille le poser ?`,filter:i=>L.includes(i),ai:c=>{const own=c.filter(i=>G.bfs[i].ctrl===s);const sc=i=>rUnitsHere(i,s).length*2+(G.bfs[i].ctrl===s?3:0)+(rUnitsHere(i,ENEMY(s)).length?1:0);return [...(own.length?own:c)].sort((a,b)=>sc(b)-sc(a))[0];}});
}
function addBomb(s,b){const g={gid:APP_RUNTIME.state.ids.next(),k:"bomb",ready:true,bf:b};gearOf(s).push(g);return g;}
async function bombs(s,n,label,b){
  if(b==null) b=await chooseBF(s,{prompt:`${label} : sur quel champ poser ${n>1?n+" jetons Bomb":"un jeton Bomb"} ?`,filter:()=>true,ai:c=>[...c].sort((x,y)=>rUnitsHere(y,ENEMY(s)).length-rUnitsHere(x,ENEMY(s)).length)[0]});
  if(b==null) return; for(let i=0;i<n;i++)addBomb(s,b);
  log(`${label} : ${n} jeton(s) Bomb sur ${G.bfs[b].name}.`,s);
}
async function bombBlast(s,b){
  if(b==null||b<0) return;
  const t=await chooseUnit(s,{prompt:"Bomb : 2 dégâts à une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>bestKill(s,2+radDmgBonus(s),c)?.[0]||strongestOf(c)});
  if(t){spellDamage(t,2+radDmgBonus(s));checkDeaths();}
  for(const g of gearOf(s).filter(x=>x.k==="bomb"&&x.bf===b)) killGearRef({s,k:"bomb",kind:"board",g},"Bomb");
}
async function moveGear(s,g,b,label){if(!gearOf(s).includes(g))return;g.bf=b;log(`${label?label+" : ":""}${nm(g.k)} est déplacé sur ${G.bfs[b].name}.`,s);const f=FX[g.k]&&FX[g.k].onGearMove;if(f)await f(g,s);}

// ---------- Show Off : révéler une carte de la main ou désigner une de tes cartes en jeu ----------
async function showOff(s,pred,label,score,selfUid){
  const cands=[...G[s].hand.map((k,i)=>({k,from:"main",i})),...unitsOf(s).filter(u=>u.uid!==selfUid).map(u=>({k:u.k,from:"jeu",u})),...gearOf(s).filter(g=>!C[g.k].token).map(g=>({k:g.k,from:"jeu"})),...unitsOf(s).flatMap(u=>u.gear.map(g=>({k:g.k,from:"jeu"})))].filter(x=>C[x.k]&&pred(x.k));
  if(!cands.length) return null;
  const seen=new Set(),uniq=cands.filter(x=>{const id=x.k+"|"+x.from+"|"+(x.u?x.u.uid:"");if(seen.has(id))return false;seen.add(id);return true;});
  const sc=x=>score?score(x.k,x):0;
  const pick=await chooseOpt(s,{title:`${label} : Show Off`,body:"Révéler une carte de ta main ou désigner une de tes cartes en jeu ?",options:uniq.map(x=>({label:`${nm(x.k)} (${x.from==="main"?"révéler de ta main":"en jeu"})`,value:x})).concat([{label:"Ne pas faire Show Off",value:null}]),ai:o=>[...o].filter(x=>x.value).sort((a,b)=>sc(b.value)-sc(a.value))[0]?.value||null});
  if(!pick) return null;
  log(`${label} : Show Off — ${nm(pick.k)} (${pick.from==="main"?"révélée de la main":"en jeu"}).`,s);
  return pick;
}

// ---------- Cartes jouables jusqu'à ta prochaine fin de tour (Runeblade Anvil, Akali) ----------
function banishPlay(s,label){const S=G[s];if(!S.deck.length)return;const k=S.deck.shift();(S.banished=S.banished||[]).push(k);(S.rban=S.rban||[]).push(k);log(`${label} : ${nm(k)} est bannie ; ${SAY(s,"tu peux","l'adversaire peut")} la jouer jusqu'à ${SAY(s,"ta","sa")} prochaine fin de tour.`,s);if(typeof banishedOwn==="function")banishedOwn(s);}
const rbanOpts=s=>[...new Set(G[s].rban||[])].filter(k=>{const c=C[k];if(c.type==="spell"){const ok=c.speed==="normal"?mainOK(s):c.speed==="action"?(mainOK(s)||(!!G.combat&&reactOK(s))):reactOK(s);return ok&&hasTargets(k,s,{})&&canPay(s,costOf(k,s),true);}return mainOK(s)&&canPay(s,costOf(k,s),false);});
// cibles choisies par le bot pour un sort joué hors de sa main ; null = le sort a besoin d'une cible et n'en a pas
const botSpellT=(s,k)=>{const f=FX[k];if(s==="P"||isRemote(s)||C[k].type!=="spell"||!f||!f.tg||!f.tg.length)return undefined;const T=f.aiMain?f.aiMain(s):null;return T&&T.length?T:null;};
async function playFromBan(s,k){const BT=botSpellT(s,k);if(BT===null)return false;const S=G[s];const i=(S.rban||[]).indexOf(k);if(i<0)return false;S.rban.splice(i,1);const j=(S.banished||[]).lastIndexOf(k);if(j>=0)S.banished.splice(j,1);S.hand.push(k);
  const r=await playCard(s,k,{from:"hand",idx:S.hand.length-1,...(BT?{T:BT}:{})});if(!r){const h=S.hand.lastIndexOf(k);if(h>=0)S.hand.splice(h,1);S.rban.push(k);(S.banished=S.banished||[]).push(k);}return r;}

// ---------- Jouer une carte en ignorant son coût ----------
async function playFree(s,k,label,{where=-1,payPower=false}={}){
  const c=C[k]; if(!c) return false;
  if(payPower&&powSum(k)>0&&!(await pay(s,{e:0,p:{...c.p}},c.type==="spell",nm(k)))) {log(`${label} : ${nm(k)} n'est pas jouée (runes non recyclées).`,s);G[s].trash.push(k);return false;}
  if(c.type==="spell"){const BT=botSpellT(s,k);if(BT===null){log(`${nm(k)} n'a pas de cible.`,s);G[s].trash.push(k);return false;}G[s].hand.push(k);const r=await playCard(s,k,{from:"hand",idx:G[s].hand.length-1,free:true,...(BT?{T:BT}:{})});if(!r){const i=G[s].hand.lastIndexOf(k);if(i>=0)G[s].hand.splice(i,1);G[s].trash.push(k);}return r;}
  log(`${label} : ${SAY(s,"tu joues","l'adversaire joue")} ${nm(k)} sans payer son coût.`,s);
  if(c.type==="unit"){await putUnit(s,k,{where});afterPlayed(s,k);checkDeaths();await flushLater();if(where>=0&&!G.combat)await maybeCombat(where,s);render();return true;}
  if(c.equip){G[s].gearFree.push(k);G[s].playedGear=true;afterPlayed(s,k);render();return true;}
  const g={gid:APP_RUNTIME.state.ids.next(),k,ready:!c.entersExhausted};
  if(c.deploy){const b=await pickDeployBF(s,k,where>=0?where:null);if(b==null){G[s].trash.push(k);return false;}g.bf=b;}
  gearOf(s).push(g);G[s].playedGear=true;if(FX[k]&&FX[k].onPlayGear)await FX[k].onPlayGear(g,s);await radDeployPlayed(s,g);afterPlayed(s,k);checkDeaths();await flushLater();render();return true;
}
// Déclencheurs « quand tu joues un équipement Deploy » (Exemplar of Demacia, champs)
async function radDeployPlayed(s,g){
  if(g.bf==null) return;
  G[s].playedToBF=true; await radPlayedHere(s,g.bf);
  if(hasLeg(s,"jarvan")&&G[s].legendReady&&canPay(s,{e:0,p:{A:1}},false)){
    const cand=unitsOf(s).filter(u=>bfOf(u)!==g.bf&&!immovableR(u));
    if(cand.length&&await yesNo(s,"Légende Jarvan IV",`Épuiser la Légende et recycler 1 rune pour déplacer une unité alliée sur ${G.bfs[g.bf].name} ?`,()=>cand.some(u=>might(u)>=3))){
      if(await pay(s,{e:0,p:{A:1}},false,"Légende Jarvan IV")){G[s].legendReady=false;const t=await chooseUnit(s,{prompt:"Légende Jarvan IV : quelle unité déplacer ?",filter:x=>cand.includes(x),ai:c=>strongestOf(c)});if(t)await moveFx(s,t,g.bf,"Légende Jarvan IV");}}
  }
}
const immovableR=u=>typeof immovable==="function"&&immovable(u,u.owner);
// Premier jeu « ici » (Hunters' Circle, Rakelstake)
async function radPlayedHere(s,b){if(b==null||b<0)return;const bf=G.bfs[b];
  if(bf.key==="rakel"&&!(G[s].rakelT===G.turnNo)){G[s].rakelT=G.turnNo;await predict(s,1,"Rakelstake");}
  if(bf.key==="hunters"&&G.active===s)G[s].huntersT=G.turnNo;}

// ---------- « Quand je deviens épuisé » ----------
const RADX={mute:0,batch:null};
function onUnitExhaust(u){
  if(RADX.mute||!G||!locate(u.uid)) return; const s=u.owner;
  if(!RADX.batch){RADX.batch={P:0,O:0};queueMicrotask(()=>{const b=RADX.batch;RADX.batch=null;for(const p of ["P","O"])if(b[p]>=3)later(async()=>{for(const x of ctrlUnits(p,"r065")){if(G[p].seraT===G.turnNo)break;if(await yesNo(p,"Seraphine, Inspiring","Trois unités ou plus épuisées en même temps : piocher 1 ?",true)){G[p].seraT=G.turnNo;drawN(p,1,"Seraphine, Inspiring");}}});});}
  RADX.batch[s]++;
  const f=FX[u.k]&&FX[u.k].onExhaust; if(f) later(()=>locate(u.uid)?f(u,s):null);
  for(const r of ctrlUnits(s,"r114")) if(r!==u){r.mods.push(1);log("Riven, Deserter +1 Might.",s);}
}
function instU(u){if(!u||u.__rx)return;let r=!!u.ready;Object.defineProperty(u,"ready",{get(){return r;},set(v){const was=r;r=!!v;if(was&&!r)onUnitExhaust(u);},enumerable:true,configurable:true});Object.defineProperty(u,"__rx",{value:true,enumerable:false,configurable:true});}
function instG(g,s){if(!g||g.__rx)return;let r=!!g.ready;Object.defineProperty(g,"ready",{get(){return r;},set(v){const was=r;r=!!v;if(was&&!r&&!RADX.mute){const f=FX[g.k]&&FX[g.k].onGearExhaust;if(f)later(()=>gearOf(s).includes(g)?f(g,s):null);}},enumerable:true,configurable:true});Object.defineProperty(g,"__rx",{value:true,enumerable:false,configurable:true});}
function instAll(){if(!G||!G.P)return;allUnits().forEach(instU);for(const s of ["P","O"])gearOf(s).forEach(g=>instG(g,s));}

// ---------- Définitions des cartes Radiance ----------
const anyAtBF=(s,n)=>bestKill(s,n)||null;
const pickEnemy=(s,prompt,filter=()=>true,ai)=>chooseUnit(s,{prompt,filter:x=>x.owner!==s&&filter(x),ai:ai||(c=>strongestOf(c))});
const pickFriend=(s,prompt,filter=()=>true,ai,optional=false)=>chooseUnit(s,{prompt,filter:x=>x.owner===s&&filter(x),optional,ai:ai||(c=>strongestOf(c))});
const RDEF={
  "001":{x:{onPlay:async(u,s)=>{await bombs(s,1,"Amateur Demolitionist");}}},
  "002":{f:{deploy:true}},
  "003":{x:{onPlay:async(u,s)=>{const a=await chooseUnit(s,{prompt:"Bilgewater Tracker : 1 dégât à une unité (1/2).",filter:()=>true,optional:true,ai:c=>bestKill(s,1,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||null});if(!a)return;spellDamage(a,1);
    const b=await chooseUnit(s,{prompt:"Bilgewater Tracker : 1 dégât à une autre unité (2/2).",filter:x=>x!==a,optional:true,ai:c=>bestKill(s,1,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||null});if(b)spellDamage(b,1);checkDeaths();}}},
  "004":{x:{tg:[{who:"any",prompt:"Brawl : la unité gagne Assault égal à sa Might ce tour-ci."}],run:async(s,T)=>{const n=might(T[0]);T[0].assault+=n;log(`${nm(T[0].k)} gagne Assault ${n}.`,s);},hyp:(s,T)=>G.combat&&G.combat.att===s&&T[0].owner===s?{plus:{[T[0].uid]:might(T[0])}}:{}}},
  "005":{f:{entersReady:s=>!!(G[s].friendDied||G[s].gearDied)}},
  "006":{x:{run:async(s)=>{const L=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].units.length);if(!L.length)return;
      const b=await chooseBF(s,{prompt:"Scorched Earth : sur quel champ répartir 5 dégâts ?",filter:i=>L.includes(i),ai:c=>[...c].sort((x,y)=>rUnitsHere(y,ENEMY(s)).length-rUnitsHere(x,ENEMY(s)).length)[0]});if(b==null)return;
      const plan={};for(let i=0;i<5;i++){const t=await chooseUnit(s,{prompt:`Scorched Earth : 1 dégât (${i+1}/5) à une unité sur ${G.bfs[b].name}.`,filter:x=>bfOf(x)===b,ai:c=>{const en=c.filter(x=>x.owner!==s);const need_=x=>need(x)-(plan[x.uid]||0);const k=en.filter(x=>need_(x)>0).sort((a,b2)=>need_(a)-need_(b2))[0];return k||en[0]||c[0];}});if(!t)break;plan[t.uid]=(plan[t.uid]||0)+1;}
      for(const [uid,n] of Object.entries(plan)){const u=allUnits().find(x=>x.uid===+uid);if(u)spellDamage(u,n);}checkDeaths();},
    aiMain:s=>G.bfs.some((b,i)=>{let n=5,k=0;for(const u of [...rUnitsHere(i,ENEMY(s))].sort((a,b2)=>need(a)-need(b2))){if(need(u)<=n){n-=need(u);k++;}}return k>=1&&rUnitsHere(i,ENEMY(s)).some(u=>might(u)>=3&&need(u)<=5);})?[]:null}},
  "007":{x:{run:async(s)=>{const L=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===ENEMY(s)&&rUnitsHere(i,ENEMY(s)).length);if(!L.length)return;const b=L.length===1?L[0]:await chooseBF(s,{prompt:"Rally for War : quel champ ennemi occupé ?",filter:i=>L.includes(i),ai:c=>c[0]});if(b==null)return;
      recruits(s,3,b,"Rally for War");later(async()=>{if(!G.combat)await maybeCombat(b,s);});},
    aiMain:s=>G.bfs.some((b,i)=>b.ctrl===ENEMY(s)&&rUnitsHere(i,ENEMY(s)).length&&rUnitsHere(i,ENEMY(s)).reduce((n,u)=>n+might(u),0)<3)?[]:null}},
  "008":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"War Scout : +2 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&atBF(x)))||u});if(t){t.mods.push(2);log(`${nm(t.k)} +2 Might.`,s);}}}},
  "009":{f:{entersReady:()=>true},x:{onPlay:async(u,s)=>{addToken(s,"mech",bfOf(u),true);log("Antagonistic Apparatus : un jeton Mech 3 Might prêt arrive.",s);}}},
  "010":{x:{tg:[{who:"any",prompt:"Forbidden Technique : redresse une unité."}],run:async(s,T)=>{readyU(T[0],s);},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>!u.ready));return t&&might(t)>=4?[t]:null;}}},
  "011":{x:{onPlay:async(u,s)=>{if(await showOff(s,k=>k==="mech"||hasTag(k,"Mech"),"Incorrigible Construct",null,u.uid)){u.ready=true;log("Incorrigible Construct entre prêt.",s);}}}},
  "012":{x:{onPlayGear:async(g,s)=>{banishPlay(s,"Runeblade Anvil");},onLeave:(s)=>banishPlay(s,"Runeblade Anvil"),
    gact:{label:"2 énergie + 1 Furie, épuiser : détruire Runeblade Anvil",cost:{e:2,p:{F:1}},can:(g)=>g.ready,run:async(g,s)=>{killGearRef({s,k:g.k,kind:"board",g},"Runeblade Anvil");},ai:()=>false}}},
  "013":{x:{run:async(s)=>{const hasU=allUnits().some(atBF),hasG=allGearRefs().length>0;
      const m=await chooseOpt(s,{title:"Lost to the Sands",body:"Choisis un effet.",options:[...(hasU?[{label:"4 dégâts à une unité sur un champ",value:1}]:[]),...(hasG?[{label:"Détruire un équipement",value:2}]:[])],ai:o=>(bestKill(s,4)?o.find(x=>x.value===1):o.find(x=>x.value===2))?.value||o[0].value});
      if(m===1){const t=await chooseUnit(s,{prompt:"Lost to the Sands : 4 dégâts à une unité sur un champ.",filter:atBF,ai:c=>bestKill(s,4,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){spellDamage(t,4);checkDeaths();}}
      else if(m===2){const r=await chooseGear(s,()=>true,"Lost to the Sands : détruire un équipement",false);if(r)killGearRef(r,"Lost to the Sands");}},
    aiMain:s=>bestKill(s,4)?[]:(allGearRefs().some(r=>r.s!==s&&!C[r.k].token)?[]:null)}},
  "014":{f:{extraCost:{},extraLabel:"Tuer une unité ou un équipement allié en plus (2 dégâts)",extraCan:s=>unitsOf(s).length>0||gearOf(s).length>0},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;
      const opts=[...unitsOf(s).filter(x=>x!==u).map(x=>({label:`${nm(x.k)} (unité)`,value:{u:x}})),...gearOf(s).map(g=>({label:`${nm(g.k)} (équipement)`,value:{g}}))];if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Shimmering Swimmer",body:"Que tuer (coût supplémentaire) ?",options:opts,ai:o=>o[0].value});if(!v)return;if(v.u)kill(v.u);else killGearRef({s,k:v.g.k,kind:"board",g:v.g},"Shimmering Swimmer");
      const t=await chooseUnit(s,{prompt:"Shimmering Swimmer : 2 dégâts à une unité.",filter:()=>true,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){spellDamage(t,2);checkDeaths();}}}},
  "015":{x:{onMove:async(u,s)=>{if(u.moves===1)anyGain(s,1,"Akali, Brash");else if(u.moves===2)banishPlay(s,"Akali, Brash");}}},
  "016":{x:{onEndTurn:(u,s)=>{const S=G[s];const n=S.runes.length;S.runeDeck.push(...S.runes.map(r=>r.dom));S.runes=[];let k=0;for(let i=0;i<4&&S.runeDeck.length;i++){S.runes.push({dom:S.runeDeck.shift(),ready:false});k++;}log(`Coalesced Energy : ${n} rune(s) recyclée(s), ${k} canalisée(s) épuisée(s).`,s);}}},
  "017":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{const opts=[...unitsOf(s).map(x=>({label:`${nm(x.k)} (unité)`,value:{u:x}})),...gearOf(s).filter(x=>x!==g).map(x=>({label:`${nm(x.k)} (équipement)`,value:{g:x}}))];if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Detonation Amplifier",body:"Tuer une autre unité ou un équipement allié pour piocher 1 ?",options:opts.concat([{label:"Non",value:null}]),ai:o=>(o.find(x=>x.value&&x.value.g&&x.value.g.k==="bomb")||o.find(x=>x.value&&x.value.u&&C[x.value.u.k].token)||o[o.length-1]).value});
      if(!v)return;if(v.u)kill(v.u);else killGearRef({s,k:v.g.k,kind:"board",g:v.g},"Detonation Amplifier");drawN(s,1,"Detonation Amplifier");}}},
  "018":{x:{onPlay:async(u,s)=>{const e=ENEMY(s);const k=G[e].deck.shift();if(!k)return;log(`Drakehound Packmaster : ${SAY(s,"tu révèles","l'adversaire révèle")} ${nm(k)} et ${SAY(s,"la joues","la joue")} gratuitement.`,s);(G[e].banished=G[e].banished||[]).push(k);
      const i=G[e].banished.lastIndexOf(k);G[e].banished.splice(i,1);await playFree(s,k,"Drakehound Packmaster");}}},
  "019":{f:{entersReady:()=>true},x:{onPlay:async(u,s)=>{unitsOf(ENEMY(s)).forEach(x=>{x.ready=true;});log("Firebrand Raider : toutes les unités ennemies se redressent.",s);}}},
  "020":{},
  "021":{f:{entersReady:()=>true},x:{acts:[{label:"Défausser 1, 1 énergie + 1 Furie : se rejouer dans ta base",speed:"action",rad:true,can:(u,s)=>(mainOK(s)||(G.combat&&reactOK(s)))&&G[s].hand.length>0&&canPay(s,{e:1,p:{F:1}},false),
      run:async(u,s)=>{if(!(await pay(s,{e:1,p:{F:1}},false,"Ekko, Revolutionary")))return;await discardN(s,1,"Ekko, Revolutionary");if(!locate(u.uid))return;removeUnit(u);log("Ekko, Revolutionary est banni puis rejoué dans la base.",s);await putUnit(s,u.k,{where:-1});afterPlayed(s,u.k);},ai:()=>false}]}},
  "022":{x:{gacts:[
      {label:"Épuiser : jeton Gold épuisé",can:g=>g.ready,run:async(g,s)=>{addGold(s,1,"Whirling Twirligig");},ai:(g,s)=>true},
      {label:"Tuer un équipement allié, épuiser : jeton Recrue",can:(g,s)=>g.ready&&gearOf(s).some(x=>x!==g),run:async(g,s)=>{const L=gearOf(s).filter(x=>x!==g);const x=await chooseOpt(s,{title:"Whirling Twirligig",body:"Quel équipement tuer ?",options:L.map(y=>({label:nm(y.k),value:y})),ai:o=>o[0].value});if(!x)return;killGearRef({s,k:x.k,kind:"board",g:x},"Whirling Twirligig");recruits(s,1,-1,"Whirling Twirligig");},ai:()=>false},
      {label:"Tuer une unité alliée, épuiser : jeton Mech 3",can:(g,s)=>g.ready&&unitsOf(s).length>0,run:async(g,s)=>{const t=await pickFriend(s,"Whirling Twirligig : tue une unité alliée.",()=>true,c=>weakestOf(c));if(!t)return;kill(t);mechs(s,1,-1,"Whirling Twirligig");},ai:(g,s)=>unitsOf(s).some(u=>u.k==="recruit"||(C[u.k].token&&might(u)<3))}]}},
  "023":{x:{onPlay:async(u,s)=>{await bombs(s,1,"Ziggs, Short-Fused");}}},
  "024":{f:{deploy:true}},
  "025":{x:{tg:[{who:"any",prompt:"Consult the Heavens : Shield 2 ce tour-ci."}],run:async(s,T)=>{T[0].tmp.shield=(T[0].tmp.shield||0)+2;log(`${nm(T[0].k)} gagne Shield 2.`,s);await predict(s,1,"Consult the Heavens");},hyp:(s,T)=>G.combat&&G.combat.att!==s&&T[0].owner===s?{plus:{[T[0].uid]:2}}:{}}},
  "026":{f:{extraCost:{},extraLabel:"Jouer prêt (ne peut pas se déplacer ce tour-ci)"},x:{onPlay:async(u,s,ctx)=>{if(ctx.extra){u.ready=true;u.noMove=true;log("Entrenched Boar entre prêt mais ne peut pas bouger ce tour-ci.",s);}}}},
  "027":{x:{acts:[{label:"Épuiser : buffer une unité (+2 si déjà buffée)",rad:true,can:(u,s)=>u.ready&&mainOK(s),run:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Iridescent Avian : buffer une unité.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&!x.buff))||strongestOf(c.filter(x=>x.owner===s))});if(!t)return;u.ready=false;if(t.buff){t.mods.push(2);log(`${nm(t.k)} est déjà buffée : +2 Might.`,s);}else buffUnit(t,"Iridescent Avian");},ai:(u,s)=>unitsOf(s).some(x=>!x.buff&&x!==u)}]}},
  "028":{x:{tg:[{who:"friendly",filter:u=>u.ready,prompt:"Ki Burst (coût) : épuise une unité alliée."},{who:"any",prompt:"Ki Burst : étourdis une unité."}],run:async(s,T)=>{T[0].ready=false;stunBy(s,T[1]);log(`${nm(T[1].k)} est étourdie.`,s);},hyp:(s,T)=>({stun:new Set([T[1].uid])})}},
  "029":{x:{tg:[{who:"friendly",filter:u=>u.ready,prompt:"Life from Stone (coût) : épuise une unité alliée."}],run:async(s,T)=>{T[0].ready=false;drawN(s,1,"Life from Stone");channelN(s,1,"Life from Stone");},aiMain:s=>{const t=unitsOf(s).find(u=>u.ready&&!atBF(u)&&might(u)<=2);return t?[t]:null;}}},
  "030":{},
  "031":{x:{onPlay:async(u,s)=>{const b=bfOf(u);if(b<0)return;const t=await chooseUnit(s,{prompt:"Stoic Ferryman : renvoyer une autre de tes unités ici dans ta base ?",filter:x=>x.owner===s&&x!==u&&bfOf(x)===b,optional:true,ai:()=>null});if(t){removeUnit(t);G[s].base.push(t);log(`${nm(t.k)} retourne dans la base.`,s);}}}},
  "033":{x:{run:async(s)=>{const dg=gearOf(s).filter(g=>C[g.k].deploy);const m=await chooseOpt(s,{title:"Command: Attack",body:"Choisis un effet.",options:[...(dg.length?[{label:"Déplacer un de tes équipements Deploy sur un champ",value:1}]:[]),{label:"Regarder les 5 cartes du dessus et piocher un équipement",value:2}],ai:o=>o[o.length-1].value});
      if(m===1){const g=await chooseOpt(s,{title:"Command: Attack",body:"Quel équipement déplacer ?",options:dg.map(x=>({label:`${nm(x.k)} (${x.bf!=null&&x.bf>=0?G.bfs[x.bf].name:"base"})`,value:x})),ai:o=>o[0].value});if(!g)return;const b=await chooseBF(s,{prompt:"Command: Attack : vers quel champ ?",filter:i=>i!==g.bf,ai:c=>c[0]});if(b!=null)await moveGear(s,g,b,"Command: Attack");}
      else{const top=G[s].deck.splice(0,5);const gi=top.findIndex(k=>C[k].type==="gear");let pick=-1;if(gi>=0){const opts=top.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="gear").map(([k,i])=>({label:nm(k),value:i}));pick=await chooseOpt(s,{title:"Command: Attack",body:`Cartes : ${top.map(nm).join(", ")}. Piocher quel équipement ?`,options:opts.concat([{label:"Aucun",value:-1}]),ai:o=>o[0].value});}
        if(pick>=0){G[s].hand.push(top[pick]);log(`Command: Attack : ${SAY(s,"tu pioches","l'adversaire pioche")} ${nm(top[pick])}.`,s);top.splice(pick,1);}G[s].deck.push(...top);log(`Command: Attack : ${top.length} carte(s) recyclée(s).`,s);}},
    aiMain:s=>G[s].hand.length<3&&G[s].deck.slice(0,5).some(k=>C[k].type==="gear")?[]:null}},
  "034":{x:{tg:[{who:"friendly",prompt:"Hunker Down : redresse une unité alliée (elle ne peut plus bouger ce tour-ci)."}],run:async(s,T)=>{readyU(T[0],s);T[0].noMove=true;drawN(s,1,"Hunker Down");}}},
  "035":{x:{onPlayGear:async(g,s)=>{const t=await pickFriend(s,"Invigorating Bloom : +3 Might à une unité alliée ce tour-ci.");if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might.`,s);}},
    gact:{label:"Épuiser une unité Mighty alliée + épuiser : piocher 1",can:(g,s)=>g.ready&&unitsOf(s).some(u=>u.ready&&mighty(u)),run:async(g,s)=>{const t=await pickFriend(s,"Invigorating Bloom : épuise une unité Mighty alliée.",u=>u.ready&&mighty(u),c=>weakestOf(c));if(!t)return;t.ready=false;drawN(s,1,"Invigorating Bloom");},ai:(g,s)=>!G.combat&&unitsOf(s).some(u=>u.ready&&mighty(u)&&!atBF(u))}}},
  "036":{},
  "037":{},
  "038":{f:{disarm:1}},
  "039":{},
  "040":{x:{onPlay:async(u,s)=>{if(!G[s].legendReady){G[s].legendReady=true;log("Heartening Soul : ta Légende se redresse.",s);}}}},
  "041":{f:{speed:"counter"}},
  "042":{f:{noCombatDmg:u=>{const b=bfOf(u);if(b<0)return true;return !(hasGearAt(b,u.owner)||rUnitsHere(b,u.owner).some(x=>x.gear.length));}}},
  "044":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{const t=await chooseUnit(s,{prompt:`Hunting Blind : déplacer une unité ennemie sur ${G.bfs[g.bf].name} ?`,filter:x=>x.owner!==s&&bfOf(x)!==g.bf,optional:true,ai:c=>{const mine=rUnitsHere(g.bf,s).reduce((n,u)=>n+might(u),0);return [...c].filter(x=>might(x)<mine).sort((a,b)=>might(b)-might(a))[0]||null;}});if(t)await moveFx(s,t,g.bf,"Hunting Blind");}}},
  "045":{x:{onAttack:async(u,s,b)=>ksDouble(u,s,b),onDefend:async(u,s,b)=>ksDouble(u,s,b)}},
  "046":{x:{gact:{label:"Épuiser : piocher 1 et canaliser 1 rune épuisée",can:g=>g.ready,run:async(g,s)=>{drawN(s,1,"Resplendent Rostrum");channelN(s,1,"Resplendent Rostrum");},ai:()=>true},
    onGearExhaust:async(g,s)=>{const t=await pickFriend(s,"Resplendent Rostrum : +3 Might à une unité alliée ce tour-ci.",()=>true,c=>strongestOf(c.filter(atBF))||strongestOf(c));if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might.`,s);}}}},
  "047":{x:{run:async(s)=>{G[s].fanfare=3;G[s].fanfareT=G.turnNo;log("Fanfare : les 3 prochaines unités jouées ce tour-ci font piocher 1.",s);},aiMain:s=>G[s].hand.filter(k=>C[k].type==="unit").length>=2&&readyE(s)>=6?[]:null}},
  "048":{x:{tg:[{who:"any",prompt:"High Note : −X Might (X = tes unités épuisées)."}],run:async(s,T)=>{const n=unitsOf(s).filter(u=>!u.ready).length;reduceMight(s,T[0],n,"High Note");},hyp:(s,T)=>({plus:{[T[0].uid]:-unitsOf(s).filter(u=>!u.ready).length}})}},
  "049":{x:{onPlay:async(u,s)=>{mechs(s,1,bfOf(u),"Industrious Mechsmith");}}},
  "050":{f:{disarm:2},x:{onPlay:async(u,s)=>{await predict(s,2,"Mysterious Chronomancer");}}},
  "051":{x:{tg:[{who:"friendly",prompt:"Parallel Convergence (coût) : renvoie une unité alliée en main."},{who:"any",at:"bf",notSame:true,prompt:"Parallel Convergence : 5 dégâts à une unité sur un champ."}],run:async(s,T)=>{bounce(T[0]);spellDamage(T[1],5);checkDeaths();},
    aiMain:s=>{const t=bestKill(s,5);const f=unitsOf(s).filter(u=>!atBF(u)&&!C[u.k].token).sort((a,b)=>C[a.k].e-C[b.k].e)[0];return t&&f&&might(t[0])>=4?[f,t[0]]:null;}}},
  "052":{f:{deploy:true}},
  "053":{x:{onExhaust:async(u,s)=>{await predict(s,1,"Strigian Oracle");}}},
  "054":{f:{disarm:1}},
  "055":{},
  "056":{x:{tg:[{who:"any",at:"bf",prompt:"Improvised Projectile : choisis l'unité ciblée sur un champ."}],run:async(s,T)=>{const refs=allGearRefs().filter(r=>r.s===s);if(!refs.length)return;const r=await chooseGear(s,x=>x.s===s,"Improvised Projectile : quel équipement allié ?",false);if(!r)return;const n=C[r.k].e||0;spellDamage(T[0],n);checkDeaths();},
    aiMain:s=>{const m=Math.max(0,...allGearRefs().filter(r=>r.s===s).map(r=>C[r.k].e||0));return m>=2?bestKill(s,m):null;}}},
  "057":{},
  "058":{x:{onPlay:async(u,s)=>{const t=await pickEnemy(s,"Riptide Mage : −3 Might à une unité ennemie ce tour-ci.");if(t)reduceMight(s,t,3,"Riptide Mage");}}},
  "059":{x:{tg:[{who:"any",prompt:"Supernova : 10 dégâts à une unité."}],run:async(s,T)=>{spellDamage(T[0],10);checkDeaths();drawN(s,2,"Supernova");},aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)),s));return t&&might(t)>=5?[t]:null;}}},
  "060":{x:{onPlay:async(u,s)=>{const so=await showOff(s,()=>true,"The Empyrean",x=>powSum(x),u.uid);if(!so)return;const n=powSum(so.k);if(n>0)await predict(s,n,"The Empyrean");drawN(s,2,"The Empyrean");}}},
  "061":{f:{preCost:(s,check)=>{if(check)return unitsOf(s).length>0;return (async()=>{const t=await pickFriend(s,"Ekko, Ingenious (coût) : renvoie une unité alliée dans ta main.",()=>true,c=>weakestOf(c));if(!t)return false;bounce(t);return true;})();}}},
  "062":{f:{deploy:true},x:{gdk:async(s)=>{drawN(s,1,"Gravity Field");}}},
  "063":{f:{disarm:1}},
  "064":{x:{gact:{label:"1 énergie, épuiser : l'adversaire devine un type",cost:{e:1,p:{}},can:g=>g.ready,run:async(g,s)=>{const S=G[s];const top=S.deck[0];if(!top)return;const o=ENEMY(s);
      const guess=await chooseOpt(o,{title:"Scrutinizing Scope",body:`${SAY(o,"Devine","L'adversaire devine")} le type de la carte du dessus du deck ${SAY(o,"adverse","de son adversaire")}.`,options:[{label:"Unité",value:"unit"},{label:"Équipement",value:"gear"},{label:"Sort",value:"spell"}],ai:()=>{const c={unit:0,gear:0,spell:0};S.deck.forEach(k=>c[C[k].type]=(c[C[k].type]||0)+1);return Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];}});
      if(C[top].type===guess){S.deck.push(S.deck.shift());log(`Scrutinizing Scope : bonne réponse (${nm(top)}), la carte est recyclée.`,s);}else{S.hand.push(S.deck.shift());log(`Scrutinizing Scope : mauvaise réponse, ${SAY(s,"tu pioches","l'adversaire pioche")} la carte du dessus.`,s);}},ai:(g,s)=>readyE(s)>=3}}},
  "065":{f:{disarm:2}},
  "066":{f:{extraCost:{},extraLabel:"Renvoyer un équipement allié en main (prêt, +Might)",extraCan:s=>gearOf(s).some(g=>!C[g.k].token)},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const L=gearOf(s).filter(g=>!C[g.k].token);if(!L.length)return;
      const g=await chooseOpt(s,{title:"Spirit of the Forge",body:"Quel équipement renvoyer dans ta main ?",options:L.map(x=>({label:`${nm(x.k)} (${C[x.k].e} énergie)`,value:x})),ai:o=>o.sort((a,b)=>C[b.value.k].e-C[a.value.k].e)[0].value});if(!g)return;
      radGearLeave(s,g);gearOf(s).splice(gearOf(s).indexOf(g),1);G[s].hand.push(g.k);u.ready=true;u.mods.push(C[g.k].e);log(`Spirit of the Forge : ${nm(g.k)} revient en main ; prêt avec +${C[g.k].e} Might.`,s);}}},
  "067":{x:{onPlay:async(u,s)=>{await predict(s,3,"Clocktower Guardian");},onHold:async(u,s)=>{await predict(s,3,"Clocktower Guardian");},
    dk:(u,s)=>later(async()=>{const S=G[s];const k=S.deck.shift();if(!k)return;log(`Deathknell de Clocktower Guardian : ${nm(k)} est bannie.`,s);if(await yesNo(s,"Clocktower Guardian",`Jouer ${nm(k)} en ignorant son coût en énergie ?`,()=>C[k].type!=="spell"||hasTargets(k,s,{})))await playFree(s,k,"Clocktower Guardian",{payPower:true});else (S.banished=S.banished||[]).push(k);})}},
  "068":{},
  "069":{},
  "070":{x:{tg:[{who:"any",prompt:"Hold 'Em : +3 Might à une unité ce tour-ci."}],run:async(s,T)=>{T[0].mods.push(3);log(`${nm(T[0].k)} +3 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:3}})}},
  "071":{f:{shieldGear:2}},
  "072":{f:{mightFn:u=>{const b=bfOf(u);return b>=0&&gearOf(u.owner).some(g=>g.bf===b&&C[g.k].deploy)?1:0;}}},
  "073":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{await armoryBuff(s);}}},
  "074":{x:{onMove:async(u,s)=>{const S=G[s];const k=S.deck.shift();if(!k)return;if(C[k].type==="unit"&&(C[k].might||0)>=5){S.hand.push(k);log(`Raving Witness révèle ${nm(k)} (Mighty) : ${SAY(s,"tu la pioches","l'adversaire la pioche")}.`,s);}else{S.deck.push(k);log(`Raving Witness révèle ${nm(k)} : recyclée.`,s);}}}},
  "075":{f:{extraCost:{},extraDisc:2,extraLabel:"Renvoyer un équipement allié en main (−2 énergie)",extraCan:s=>gearOf(s).some(g=>!C[g.k].token)},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;await returnGear(s,"Skystrike Squadron");}}},
  "076":{x:{onConquer:async(u,s)=>{anyGain(s,1,"Sneaky Zeebles");}}},
  "077":{f:{entersReady:()=>true}},
  "078":{x:{onMove:async(u,s)=>{const n=shieldOf(u);if(n<=0)return;const t=await chooseUnit(s,{prompt:`Armored Tusker : ${n} dégâts à une unité sur un champ ?`,filter:atBF,optional:true,ai:c=>bestKill(s,n,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||null});if(t){spellDamage(t,n);checkDeaths();}}}},
  "079":{x:{run:async(s)=>{[...G.P.base,...G.O.base].forEach(u=>spellDamage(u,3));checkDeaths();},aiMain:s=>{const k=p=>G[p].base.filter(u=>need(u)<=3).length;return k(ENEMY(s))>=2&&k(ENEMY(s))>k(s)?[]:null;}}},
  "080":{},
  "081":{x:{onPlay:async(u,s,ctx)=>{const t=await pickFriend(s,"Elnuk Herd : +3 Might à une unité alliée ce tour-ci.");if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might.`,s);}
      if(ctx.fromHidden&&locate(u.uid)){removeUnit(u);G[s].deck.push(u.k);log("Elnuk Herd (jouée face cachée) est recyclée.",s);}}}},
  "082":{x:{tg:[{who:"any",prompt:"Primordial Roar : choisis l'unité qui subit les dégâts."}],run:async(s,T)=>{const so=await showOff(s,k=>C[k].type==="unit","Primordial Roar",(k,x)=>x.u?might(x.u):(C[k].might||0));if(!so)return;const m=so.u&&locate(so.u.uid)?might(so.u):(C[so.k].might||0);spellDamage(T[0],m);checkDeaths();},
    aiMain:s=>{const m=Math.max(0,...G[s].hand.filter(k=>C[k].type==="unit").map(k=>C[k].might||0),...unitsOf(s).map(u=>might(u)));const t=strongestOf(noDeflect(unitsOf(ENEMY(s)),s).filter(u=>need(u)<=m));return t&&might(t)>=3?[t]:null;}}},
  "083":{x:{onPlay:async(u,s)=>{const r=await chooseGear(s,x=>(C[x.k].e||0)<=4,"Stalwart Goatherd : détruire un équipement (4 énergie max) ?");if(r)killGearRef(r,"Stalwart Goatherd");}}},
  "084":{x:{run:async(s)=>{G[ENEMY(s)].noSpells=true;log(`Cataclysm : ${SAY(ENEMY(s),"tu ne peux","l'adversaire ne peut")} plus jouer de sort ce tour-ci.`,s);
      const L=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===ENEMY(s)&&rUnitsHere(i,ENEMY(s)).length);if(!L.length)return;const t=await pickFriend(s,"Cataclysm : quelle unité alliée déplacer ?",u=>!immovableR(u));if(!t)return;
      const b=L.length===1?L[0]:await chooseBF(s,{prompt:"Cataclysm : vers quel champ ennemi occupé ?",filter:i=>L.includes(i),ai:c=>c[0]});if(b!=null)await moveFx(s,t,b,"Cataclysm");},
    aiMain:s=>{const t=strongestOf(unitsOf(s));return t&&G.bfs.some((b,i)=>b.ctrl===ENEMY(s)&&rUnitsHere(i,ENEMY(s)).length&&rUnitsHere(i,ENEMY(s)).reduce((n,u)=>n+might(u),0)<might(t,true))?[]:null;}}},
  "085":{f:{noCombatDmg:true},x:{onAttack:async(u,s,b)=>gravesBlast(u,s,b,true),onDefend:async(u,s,b)=>gravesBlast(u,s,b,false)}},
  "086":{x:{onHold:async(u,s)=>{channelN(s,1,"K'Sante, Courageous",true);}}},
  "087":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{const L=rUnitsHere(g.bf,s).filter(u=>!u.ready);if(!L.length||!canPay(s,{e:0,p:{B:1}},false))return;if(await payMaybe(s,{e:0,p:{B:1}},"Portable Portal","Payer 1 Corps pour redresser une unité ici ?",true)){const t=await pickFriend(s,"Portable Portal : redresse une unité ici.",u=>L.includes(u));if(t)readyU(t,s);}}}},
  "088":{},
  "089":{},
  "090":{},
  "091":{x:{onConquer:async(u,s,b)=>{if(gearOf(s).some(g=>g.bf===b&&C[g.k].deploy))channelN(s,1,"Jarvan IV, Martial Paragon");}}},
  "092":{},
  "093":{f:{disarm:2,entersReady:s=>unitsOf(s).length===0}},
  "094":{x:{onHold:async(u,s)=>{await bombs(s,3,"Explosimian");}}},
  "095":{x:{onPlay:async(u,s)=>{if(G.active!==s){u.temp=true;log("Momentary Companion gagne Temporary.",s);}}}},
  "096":{x:{run:async(s)=>{const t=await pickFriend(s,"Satchel Charge : quelle unité alliée déplacer ?",u=>!immovableR(u));if(t){const from=bfOf(t);const b=await chooseBF(s,{prompt:`Satchel Charge : où envoyer ${nm(t.k)} ?`,filter:i=>i!==from&&(from<0||hasGank(t)||true),optional:true,ai:c=>[...c].sort((x,y)=>(G.bfs[y].ctrl===s?0:1)-(G.bfs[x].ctrl===s?0:1))[0]});if(b!=null)await moveFx(s,t,b,"Satchel Charge");}await bombs(s,1,"Satchel Charge");},aiMain:s=>unitsOf(s).some(u=>!atBF(u))&&G.bfs.some(b=>b.ctrl!==s&&!b.units.some(u=>u.owner!==s))?[]:null}},
  "097":{f:{disarm:1}},
  "098":{x:{tg:[{who:"enemy",filter:u=>(u.moves||0)>0,prompt:"Siren's Song : déplace une unité ennemie qui s'est déplacée ce tour-ci."}],run:async(s,T)=>{const u=T[0];const from=bfOf(u);const b=await chooseOpt(s,{title:"Siren's Song",body:`Où envoyer ${nm(u.k)} ?`,options:[...(from>=0?[{label:"Dans sa base",value:-1}]:[]),...G.bfs.map((x,i)=>({label:x.name,value:i})).filter(o=>o.value!==from)],ai:o=>o[0].value});if(b!=null)await moveFx(s,u,b,"Siren's Song");},hyp:(s,T)=>({remove:new Set([T[0].uid])})}},
  "099":{x:{onPlay:async(u,s)=>{drawN(s,1,"Suave Negotiator");drawN(ENEMY(s),1,"Suave Negotiator");}}},
  "100":{x:{run:async(s,T,ctx)=>{if(G.active===s&&ctx&&ctx.fromHidden){for(let i=0;i<3;i++)gearOf(s).push({gid:APP_RUNTIME.state.ids.next(),k:"gold",ready:true});log("The Waters' Wage : 3 jetons Gold prêts.",s);}else addGold(s,1,"The Waters' Wage");},aiMain:()=>null}},
  "101":{x:{run:async(s)=>{const r=await chooseGear(s,x=>x.k!=="gold",'An Offer You Can\'t Refuse : détruire un équipement',false);if(!r)return;const o=r.s;killGearRef(r,"An Offer You Can't Refuse");addGold(o,1,"An Offer You Can't Refuse");},aiMain:s=>allGearRefs().some(r=>r.s!==s&&!C[r.k].token&&(C[r.k].e||0)>=2)?[]:null}},
  "102":{x:{run:async(s)=>{const t=await pickFriend(s,"Demon Shade : choisis une unité alliée.");if(!t)return;const open=G.bfs.map((b,i)=>i).filter(i=>!G.bfs[i].units.length);
      if(open.length){const b=open.length===1?open[0]:await chooseBF(s,{prompt:"Demon Shade : vers quel champ libre ?",filter:i=>open.includes(i),ai:c=>c[0]});if(b!=null)await moveFx(s,t,b,"Demon Shade");}
      else{t.tmp.gank=true;log(`${nm(t.k)} gagne Ganking ce tour-ci.`,s);}},aiMain:s=>G.bfs.some(b=>!b.units.length)&&unitsOf(s).some(u=>!atBF(u))?[]:null}},
  "103":{x:{onPlay:async(u,s)=>{if(await showOff(s,k=>!!C[k].hidden,"Gutter Guardian",null,u.uid))anyGain(s,1,"Gutter Guardian");}}},
  "104":{x:{acts:[{label:"Épuiser : étourdir une unité ennemie",rad:true,can:(u,s)=>u.ready&&mainOK(s)&&unitsOf(ENEMY(s)).length>0,run:async(u,s)=>{const t=await pickEnemy(s,"Pitiless Stalker : étourdis une unité ennemie.");if(!t)return;u.ready=false;stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);},ai:(u,s)=>!atBF(u)&&unitsOf(ENEMY(s)).some(x=>atBF(x)&&might(x)>=4)}]}},
  "105":{x:{onExhaust:async(u,s)=>{const canD=canPay(s,{e:0,p:{Ch:1}},false);const m=await chooseOpt(s,{title:"Reckless Innovator",body:"Choisis un effet.",options:[{label:"Jeton Gold épuisé",value:1},...(canD?[{label:"Payer 1 Chaos pour piocher 1",value:2}]:[])],ai:o=>o[0].value});
      if(m===2){if(await pay(s,{e:0,p:{Ch:1}},false,"Reckless Innovator"))drawN(s,1,"Reckless Innovator");}else addGold(s,1,"Reckless Innovator");}}},
  "106":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{if(G[s].hand.length)await discardN(s,1,"The Good Stuff");drawN(s,3,"The Good Stuff");}}},
  "108":{f:{deploy:true}},
  "109":{f:{disarm:1},x:{onHold:async(u,s,b)=>{const bf=G.bfs[b];if(bf.hidden&&bf.hidden.owner===s&&!G.over){G[s].score++;log(`Evelynn, In Control : carte face cachée ici, ${SAY(s,"tu marques","l'adversaire marque")} 1 point.`,s);checkWin();}}}},
  "110":{x:{onMove:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Lulu : la Might de base d'une autre unité devient 4 ce tour-ci ?",filter:x=>x!==u,optional:true,ai:c=>{const f=c.filter(x=>x.owner===s&&C[x.k].might<4).sort((a,b)=>C[a.k].might-C[b.k].might)[0];const e=c.filter(x=>x.owner!==s&&C[x.k].might>4).sort((a,b)=>C[b.k].might-C[a.k].might)[0];return e||f||null;}});if(t){t.tmp.baseM=4;log(`Lulu : la Might de base de ${nm(t.k)} devient 4.`,s);}}}},
  "111":{},
  "112":{x:{acts:[{label:"1 énergie, épuiser : jeton Bomb",rad:true,can:(u,s)=>u.ready&&mainOK(s)&&canPay(s,{e:1,p:{}},false),run:async(u,s)=>{if(!(await pay(s,{e:1,p:{}},false,"Ziggs, Explosive")))return;u.ready=false;await bombs(s,1,"Ziggs, Explosive");},ai:(u,s)=>!atBF(u)&&readyE(s)>=2}],
    onDefend:async(u,s)=>{const L=gearOf(s);if(!L.length)return;const g=await chooseOpt(s,{title:"Ziggs, Explosive",body:"Tuer un équipement allié pour +2 Might ?",options:L.map(x=>({label:nm(x.k),value:x})).concat([{label:"Non",value:null}]),ai:o=>(o.find(x=>x.value&&C[x.value.k].token)||o[o.length-1]).value});if(!g)return;killGearRef({s,k:g.k,kind:"board",g},"Ziggs, Explosive");u.mods.push(2);log("Ziggs, Explosive +2 Might.",s);}}},
  "113":{x:{acts:[{label:"Épuiser : l'adversaire déplace une unité ici",rad:true,can:(u,s)=>u.ready&&mainOK(s)&&atBF(u)&&unitsOf(ENEMY(s)).some(x=>bfOf(x)!==bfOf(u)),run:async(u,s)=>{const b=bfOf(u),o=ENEMY(s);u.ready=false;
      const t=await chooseUnit(o,{prompt:`Angler Wyrm : ${SAY(o,"choisis une de tes unités à déplacer","l'adversaire choisit une unité")} sur ${G.bfs[b].name}.`,filter:x=>x.owner===o&&bfOf(x)!==b,ai:c=>weakestOf(c)});if(t)await moveFx(s,t,b,"Angler Wyrm");},ai:(u,s)=>atBF(u)&&unitsOf(ENEMY(s)).some(x=>bfOf(x)!==bfOf(u)&&might(x)<might(u))}]}},
  "114":{x:{acts:[{label:"Épuiser une unité alliée : redresser une unité (1×/tour)",rad:true,can:(u,s)=>mainOK(s)&&u.tmp.rivUsed!==true&&unitsOf(s).some(x=>x.ready)&&allUnits().some(x=>!x.ready),run:async(u,s)=>{const a=await pickFriend(s,"Riven, Deserter (coût) : épuise une unité alliée.",x=>x.ready,c=>weakestOf(c));if(!a)return;u.tmp.rivUsed=true;a.ready=false;
      const t=await chooseUnit(s,{prompt:"Riven, Deserter : redresse une unité.",filter:x=>!x.ready&&x!==a,ai:c=>strongestOf(c.filter(x=>x.owner===s))||c[0]});if(t)readyU(t,s);},ai:()=>false}]}},
  "115":{x:{acts:[{label:"1 Chaos, épuiser : renvoyer une unité alliée et jouer une unité plus faible",rad:true,can:(u,s)=>u.ready&&mainOK(s)&&canPay(s,{e:0,p:{Ch:1}},false)&&unitsOf(s).some(x=>!C[x.k].token),run:async(u,s)=>{const t=await pickFriend(s,"Transpositionist : renvoie une unité alliée dans ta main.",x=>!C[x.k].token,c=>strongestOf(c));if(!t)return;if(!(await pay(s,{e:0,p:{Ch:1}},false,"Transpositionist")))return;u.ready=false;const m=might(t);bounce(t);
      const L=G[s].hand.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"&&(C[k].might||0)<m);if(!L.length)return;const i=await chooseOpt(s,{title:"Transpositionist",body:`Jouer une unité avec moins de ${m} Might sans payer son coût ?`,options:L.map(([k,i])=>({label:`${nm(k)} (${C[k].might})`,value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.sort((a,b)=>(b.value<0?-1:C[G[s].hand[b.value]].e)-(a.value<0?-1:C[G[s].hand[a.value]].e))[0].value});
      if(i!=null&&i>=0){const k=G[s].hand.splice(i,1)[0];await playFree(s,k,"Transpositionist");}},ai:()=>false}]}},
  "116":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{await posterRecruit(s);}}},
  "117":{x:{run:async(s)=>{const L=G.bfs.map((b,i)=>i).filter(i=>rUnitsHere(i,s).length);if(!L.length)return;const b=L.length===1?L[0]:await chooseBF(s,{prompt:"For Demacia! : quel champ ?",filter:i=>L.includes(i),ai:c=>G.combat&&c.includes(G.combat.b)?G.combat.b:c[0]});if(b==null)return;rUnitsHere(b,s).forEach(u=>{u.tmp.shield=(u.tmp.shield||0)+2;});log(`For Demacia! : tes unités sur ${G.bfs[b].name} gagnent Shield 2.`,s);},
    hyp:s=>{if(!G.combat||G.combat.att===s)return {};const p={};rUnitsHere(G.combat.b,s).forEach(u=>p[u.uid]=2);return {plus:p};}}},
  "118":{x:{onPlay:async(u,s)=>{const t=await pickFriend(s,"Herald of the Emperor : la Might de base d'une unité alliée devient 5 ce tour-ci.",x=>C[x.k].might<5||x===u,c=>[...c].sort((a,b)=>(C[a.k].might||0)-(C[b.k].might||0))[0]);if(t){t.tmp.baseM=5;log(`Herald of the Emperor : la Might de base de ${nm(t.k)} devient 5.`,s);}}}},
  "119":{x:{dk:(u,s)=>{const b=addToken(s,"bird",-1);log("Deathknell de Hunting Dog : un jeton Bird 1 Might (Deflect) arrive dans la base.",s);}}},
  "120":{},
  "121":{x:{tg:[{who:"friendly",prompt:"One-Two Punch : buffe une unité alliée."},{who:"enemy",prompt:"One-Two Punch : étourdis une unité ennemie."}],run:async(s,T)=>{buffUnit(T[0],"One-Two Punch");stunBy(s,T[1]);log(`${nm(T[1].k)} est étourdie.`,s);},hyp:(s,T)=>({stun:new Set([T[1].uid]),plus:{[T[0].uid]:T[0].buff?0:1}})}},
  "122":{},
  "123":{f:{tankGear:true,quickDraw:true}},
  "124":{x:{run:async(s)=>{const hasU=allUnits().some(u=>might(u)<=3),hasG=allGearRefs().length>0;const m=await chooseOpt(s,{title:"Burn Away",body:"Bannir…",options:[...(hasU?[{label:"Une unité avec 3 Might ou moins",value:1}]:[]),...(hasG?[{label:"Un équipement",value:2}]:[])],ai:o=>(unitsOf(ENEMY(s)).some(u=>might(u)<=3&&!C[u.k].token)?o.find(x=>x.value===1):o.find(x=>x.value===2))?.value||o[0].value});
      if(m===1){const t=await chooseUnit(s,{prompt:"Burn Away : bannis une unité (3 Might max).",filter:u=>might(u)<=3,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){removeUnit(t);if(!C[t.k].token)(G[t.owner].banished=G[t.owner].banished||[]).push(t.k);log(`Burn Away : ${nm(t.k)} est bannie.`,s);}}
      else if(m===2){const r=await chooseGear(s,()=>true,"Burn Away : bannir un équipement",false);if(r){killGearRef(r,"Burn Away");const T=G[r.s].trash,i=T.lastIndexOf(r.k);if(i>=0){T.splice(i,1);(G[r.s].banished=G[r.s].banished||[]).push(r.k);}}}
      if(typeof burn==="function")burn(s,2,"Burn Away");},aiMain:s=>unitsOf(ENEMY(s)).some(u=>might(u)<=3&&!C[u.k].token&&C[u.k].e>=3)||allGearRefs().some(r=>r.s!==s&&!C[r.k].token)?[]:null}},
  "125":{f:{extraCost:{},extraDisc:2,extraLabel:"Tuer une unité alliée en plus (−2 énergie)",extraCan:s=>unitsOf(s).length>0},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const t=await pickFriend(s,"Dune Devourer (coût) : tue une unité alliée.",x=>x!==u,c=>weakestOf(c));if(t)kill(t);}}},
  "126":{x:{dk:(u,s,lb)=>later(async()=>{if(lb==null||lb<0)return;const opts=[...rUnitsHere(lb).map(x=>({label:`${nm(x.k)} (${x.owner===s?"à toi":"adverse"})`,value:{u:x}})),...gearAt(lb).map(g=>({label:`${nm(g.k)} (équipement)`,value:{g}}))];if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Mournful Spirit",body:"Tuer une unité ou un équipement ici ?",options:opts.concat([{label:"Non",value:null}]),ai:o=>(o.filter(x=>x.value&&x.value.u&&x.value.u.owner!==s).sort((a,b)=>might(b.value.u)-might(a.value.u))[0]||o.find(x=>x.value&&x.value.g&&!gearOf(s).includes(x.value.g))||o[o.length-1]).value});
      if(!v)return;if(v.u){if(locate(v.u.uid))kill(v.u);}else{const p=gearOf("P").includes(v.g)?"P":"O";killGearRef({s:p,k:v.g.k,kind:"board",g:v.g},"Mournful Spirit");}checkDeaths();})}},
  "127":{x:{run:async(s)=>{const k=await showOff(s,x=>(C[x].e||0)>=7,"Rousing Display");recruits(s,k?4:2,-1,"Rousing Display");},aiMain:s=>[]}},
  "128":{f:{mightFn:u=>{const b=bfOf(u);if(b<0)return 0;const n=rUnitsHere(b,u.owner).filter(x=>x!==u).length+gearOf(u.owner).filter(g=>g.bf===b).length;return n>=2?2:0;}}},
  "130":{},
  "131":{},
  "132":{},
  "133":{x:{onAttack:async(u,s,b)=>{const t=await pickFriend(s,`Jarvan IV : déplacer une unité alliée sur ${G.bfs[b].name} ?`,x=>bfOf(x)!==b&&!immovableR(x),c=>strongestOf(c.filter(x=>x.ready))||null,true);if(t)await moveFx(s,t,b,"Jarvan IV, Royal Heir",{combat:false});}}},
  "134":{x:{run:async(s)=>{unitsOf(s).forEach(u=>{readyU(u,s);u.mods.push(3);});log("Raucous Anthem : tes unités se redressent et gagnent +3 Might.",s);},aiMain:s=>unitsOf(s).filter(u=>!u.ready).length>=3?[]:null}},
  "135":{x:{run:async(s)=>{for(let n=0;n<3;n++){const L=[...new Set(G[s].trash)].filter(k=>(C[k].type==="unit"||C[k].type==="gear")&&(C[k].e||0)<=3&&powSum(k)<=1);if(!L.length)break;
      const k=await chooseOpt(s,{title:"Remember the Fallen",body:`Carte ${n+1}/3 à jouer depuis ta défausse ?`,options:L.map(x=>({label:nm(x),value:x})).concat([{label:"Arrêter",value:null}]),ai:o=>o.filter(x=>x.value).sort((a,b)=>C[b.value].e-C[a.value].e)[0]?.value||null});if(!k)break;
      const T=G[s].trash;T.splice(T.lastIndexOf(k),1);await playFree(s,k,"Remember the Fallen");}},aiMain:s=>G[s].trash.filter(k=>(C[k].type==="unit"||C[k].type==="gear")&&(C[k].e||0)<=3&&powSum(k)<=1).length>=2?[]:null}},
  "136":{f:{deploy:true},x:{onPlayGear:async(g,s)=>{const L=rUnitsHere(g.bf);if(!L.length)return;const t=await chooseUnit(s,{prompt:"Dockside Lock-Up : bannis une unité ici.",filter:x=>L.includes(x),ai:c=>strongestOf(c.filter(x=>x.owner!==s))||weakestOf(c)});if(!t)return;removeUnit(t);if(!C[t.k].token){g.lock=t.k;(G[t.owner].banished=G[t.owner].banished||[]).push(t.k);}log(`Dockside Lock-Up : ${nm(t.k)} est bannie.`,s);}}},
  "137":{x:{onPlay:async(u,s)=>mordeKill(s),onAttack:async(u,s)=>mordeKill(s)}},
  "138":{f:{mightFn:u=>unitsOf(u.owner).filter(x=>x!==u&&!x.ready).length},x:{onPlay:async(u,s)=>{recruits(s,1,-1,"Seraphine, Not Alone");},onExhaust:async(u,s)=>{recruits(s,1,-1,"Seraphine, Not Alone");}}},
  // ===== Signatures =====
  "140":{x:{run:async(s)=>{const L=unitsOf(s).filter(u=>!C[u.k].token);let max=0;while(max<L.length&&canPay(s,{e:0,p:{A:max+1}},true))max++;if(!max)return;
      const n=await chooseOpt(s,{title:"Chronobreak",body:"Recycler combien de runes (une unité bannie puis rejouée par rune recyclée) ?",options:[...Array(max+1).keys()].map(i=>({label:`${i}`,value:i})),ai:o=>o[o.length-1].value});if(!n)return;
      if(!(await pay(s,{e:0,p:{A:n}},true,"Chronobreak")))return;
      for(let i=0;i<n;i++){const t=await pickFriend(s,`Chronobreak : unité à bannir puis rejouer (${i+1}/${n}).`,x=>L.includes(x)&&locate(x.uid),c=>strongestOf(c.filter(x=>!x.ready))||strongestOf(c));if(!t)break;const b=bfOf(t);removeUnit(t);log(`Chronobreak : ${nm(t.k)} est bannie puis rejouée.`,s);const w=b<0?-1:await chooseOpt(t.owner,{title:"Chronobreak",body:`Où rejouer ${nm(t.k)} ?`,options:[{label:`Au même endroit (${G.bfs[b].name})`,value:b},{label:"Dans ta base",value:-1}],ai:o=>o[0].value});await putUnit(t.owner,t.k,{where:w});afterPlayed(s,t.k);}
      checkDeaths();},aiMain:s=>unitsOf(s).filter(u=>!u.ready&&!C[u.k].token).length>=2&&canPay(s,{e:2,p:{A:2}},true)?[]:null}},
  "142":{x:{run:async(s)=>{const L=gearOf(s).filter(g=>g.k==="bomb");if(!L.length)return;const n=await chooseOpt(s,{title:"Hexplosive Minefield",body:"Combien de Bombs tuer ?",options:[...Array(L.length+1).keys()].map(i=>({label:`${i}`,value:i})),ai:o=>o[o.length-1].value});
      for(const g of L.slice(0,n)) if(gearOf(s).includes(g)) killGearRef({s,k:"bomb",kind:"board",g},"Hexplosive Minefield");G[s].mineEOT=(G[s].mineEOT||0)+n;if(n)log(`Hexplosive Minefield : ${n} Bomb(s) reviendront en fin de tour.`,s);},
    aiMain:s=>gearOf(s).filter(g=>g.k==="bomb").length>=2&&gearOf(s).some(g=>g.k==="bomb"&&rUnitsHere(g.bf,ENEMY(s)).length)?[]:null}},
  "144":{x:{tg:[{who:"enemy",prompt:"Realm of Death : une unité ennemie (−2 Might)."},{who:"friendly",prompt:"Realm of Death : une unité alliée (+2 Might)."}],run:async(s,T)=>{const [e,f]=T;e.mods.push(-2);f.mods.push(2);const me=might(e),mf=might(f);log(`Realm of Death : ${nm(f.k)} (${mf}) et ${nm(e.k)} (${me}) s'infligent des dégâts.`,s);spellDamage(e,mf);spellDamage(f,me);checkDeaths();},
    aiMain:s=>{const f=strongestOf(unitsOf(s));if(!f)return null;const mf=might(f)+2;const e=strongestOf(noDeflect(unitsOf(ENEMY(s)),s).filter(u=>need(u)<=mf&&Math.max(0,might(u)-2)<Math.max(1,mf)-f.dmg));return e?[e,f]:null;}}},
  "146":{f:{deploy:true,ganking:true},x:{onPlayGear:async(g,s)=>ballFx(s,g.bf),onGearMove:async(g,s)=>ballFx(s,g.bf)}},
  "148":{x:{tg:[{who:"friendly",prompt:"Ntofo Strikes : une unité alliée gagne Shield 2."},{who:"enemy",prompt:"Ntofo Strikes : l'unité ennemie qui subit les dégâts."}],run:async(s,T)=>{T[0].tmp.shield=(T[0].tmp.shield||0)+2;const n=shieldOf(T[0]);log(`${nm(T[0].k)} gagne Shield 2 (Shield ${n}).`,s);spellDamage(T[1],n);checkDeaths();},
    aiMain:s=>{const f=[...unitsOf(s)].sort((a,b)=>shieldOf(b)-shieldOf(a))[0];if(!f)return null;const t=bestKill(s,shieldOf(f)+2,unitsOf(ENEMY(s)));return t?[f,t[0]]:null;}}},
  "150":{f:{gankGear:true}},
  "152":{x:{run:async(s)=>{const modes=[{label:"2 dégâts à une unité",value:1},{label:"2 jetons Recrue 1 Might",value:2},{label:"+1 Might à jusqu'à deux unités",value:3},{label:"Regarder 2 cartes, en piocher 1, recycler l'autre",value:4}];const picked=[];
      for(let i=0;i<2;i++){const m=await chooseOpt(s,{title:"Encore",body:`Choix ${i+1}/2`,options:modes.filter(x=>!picked.includes(x.value)),ai:o=>(bestKill(s,2)&&!picked.includes(1)?o.find(x=>x.value===1):o.find(x=>x.value===(picked.includes(4)?2:4)))?.value||o[0].value});if(m==null)break;picked.push(m);}
      for(const m of picked){if(m===1){const t=await chooseUnit(s,{prompt:"Encore : 2 dégâts à une unité.",filter:()=>true,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){spellDamage(t,2);checkDeaths();}}
        else if(m===2)recruits(s,2,-1,"Encore");
        else if(m===3){for(let j=0;j<2;j++){const t=await chooseUnit(s,{prompt:`Encore : +1 Might (${j+1}/2).`,filter:()=>true,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner===s))||null});if(!t)break;t.mods.push(1);log(`${nm(t.k)} +1 Might.`,s);}}
        else if(m===4){const S=G[s];const top=S.deck.splice(0,2);if(!top.length)continue;const i=top.length===1?0:await chooseOpt(s,{title:"Encore",body:"Quelle carte piocher ?",options:top.map((k,j)=>({label:nm(k),value:j})),ai:o=>o.sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0].value});S.hand.push(top.splice(i,1)[0]);S.deck.push(...top);log(`Encore : ${SAY(s,"tu pioches","l'adversaire pioche")} 1 carte et en recycle ${top.length}.`,s);}}},aiMain:s=>[]}},
  "154":{x:{run:async(s)=>{G[s].caress=G.turnNo;log("Last Caress : la prochaine unité jouée ce tour-ci peut aller sur n'importe quel champ et sera buffée.",s);},aiMain:()=>null}},
  "156":{f:{deploy:true}},
  // ===== Neutre =====
  "167":{x:{onPlay:async(u,s)=>{const L=(G[s].neekoLegs||[]).filter(k=>LEGS[k]);if(!L.length)return;const k=await chooseOpt(s,{title:"Neeko, Blending In",body:"Quelle Légende ajouter à ta zone de Légende tant que Neeko est en jeu ?",options:L.map(x=>({label:LEGS[x].name,value:x})),ai:o=>o[0].value});if(!k)return;G[s].neeko={k,uid:u.uid,ready:true};log(`Neeko : ${SAY(s,"tu ajoutes","l'adversaire ajoute")} la Légende ${LEGS[k].name}.`,s);}}},
};
// Helpers utilisés par les définitions
async function ksDouble(u,s,b){const L=rUnitsHere(b,s).filter(x=>shieldOf(x)>0);if(!L.length)return;const t=L.length===1?L[0]:await pickFriend(s,"K'Sante, Dauntless : double le Shield d'une unité ici.",x=>L.includes(x),c=>[...c].sort((a,b2)=>shieldOf(b2)-shieldOf(a))[0]);if(!t)return;const n=shieldOf(t);t.tmp.shield=(t.tmp.shield||0)+n;log(`K'Sante, Dauntless : ${nm(t.k)} a Shield ${n*2}.`,s);}
async function gravesBlast(u,s,b,asAtt){const n=might(u,asAtt);rUnitsHere(b,ENEMY(s)).forEach(x=>spellDamage(x,n));log(`Graves, Blasting Through : ${n} dégâts à chaque unité ennemie ici.`,s);checkDeaths();}
async function armoryBuff(s){const t=await pickFriend(s,"Pillaged Armory : buffe une unité alliée.",x=>!x.buff||C[x.k].multiBuff,c=>strongestOf(c.filter(atBF))||strongestOf(c));if(t)buffUnit(t,"Pillaged Armory");}
async function posterRecruit(s){if(canPay(s,{e:1,p:{}},false)&&await payMaybe(s,{e:1,p:{}},"Concert Poster","Payer 1 énergie pour un jeton Recrue 1 Might dans ta base ?",true))recruits(s,1,-1,"Concert Poster");}
async function returnGear(s,label){const L=gearOf(s).filter(g=>!C[g.k].token);if(!L.length)return null;const g=await chooseOpt(s,{title:label,body:"Quel équipement renvoyer dans ta main ?",options:L.map(x=>({label:nm(x.k),value:x})),ai:o=>o.sort((a,b)=>C[a.value.k].e-C[b.value.k].e)[0].value});if(!g)return null;radGearLeave(s,g);gearOf(s).splice(gearOf(s).indexOf(g),1);G[s].hand.push(g.k);log(`${label} : ${nm(g.k)} revient dans ta main.`,s);return g;}
async function mordeKill(s){if(!G[s].hand.length)return;const has=allUnits().length||allGearRefs().length;if(!has)return;
  if(!(await yesNo(s,"Mordekaiser, Dominating","Défausser 1 carte pour tuer une unité ou un équipement ?",()=>unitsOf(ENEMY(s)).some(u=>might(u)>=4)&&G[s].hand.length>=2)))return;
  await discardN(s,1,"Mordekaiser, Dominating");const m=await chooseOpt(s,{title:"Mordekaiser, Dominating",body:"Tuer…",options:[...(allUnits().length?[{label:"Une unité",value:1}]:[]),...(allGearRefs().length?[{label:"Un équipement",value:2}]:[])],ai:o=>o[0].value});
  if(m===1){const t=await chooseUnit(s,{prompt:"Mordekaiser : tue une unité.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t)kill(t);}else if(m===2){const r=await chooseGear(s,()=>true,"Mordekaiser : tue un équipement",false);if(r)killGearRef(r,"Mordekaiser");}checkDeaths();}
async function ballFx(s,b){if(b==null||b<0)return;const en=rUnitsHere(b,ENEMY(s));const m=await chooseOpt(s,{title:"The Ball",body:"Choisis un effet.",options:[{label:"Piocher 1",value:1},...(en.length?[{label:"2 dégâts aux unités ennemies ici",value:2}]:[])],ai:o=>en.some(u=>need(u)<=2+radDmgBonus(s))?2:1});
  if(m===2){en.forEach(u=>spellDamage(u,2+radDmgBonus(s)));checkDeaths();}else drawN(s,1,"The Ball");}
// Un équipement quitte le plateau (Runeblade Anvil)
function radGearLeave(s,g){const f=FX[g.k]&&FX[g.k].onLeave;if(f)f(s,g);}

// ---------- Légendes Radiance ----------
const LADY_UNIT=(s)=>unitsOf(s).find(u=>u.ugear);
async function ladyChoose(s){
  if(!canPay(s,{e:1,p:{}},false)) return;
  const cur=LADY_UNIT(s);
  const L=gearOf(s).filter(g=>!C[g.k].token&&(C[g.k].e||0)>0);
  if(!L.length) return;
  const g=await chooseOpt(s,{title:"Légende Orianna",body:"Payer 1 énergie pour qu'un de tes équipements devienne une unité (Might = son coût en énergie) ?",options:L.map(x=>({label:`${nm(x.k)} (${C[x.k].e} Might)`,value:x})).concat([{label:"Non",value:null}]),ai:o=>{const b=o.filter(x=>x.value).sort((a,b2)=>C[b2.value.k].e-C[a.value.k].e)[0];return b&&C[b.value.k].e>=3&&(!cur||C[b.value.k].e>cur.ugM)?b.value:null;}});
  if(!g||!(await pay(s,{e:1,p:{}},false,"Légende Orianna"))) return;
  if(cur) ladyRevert(cur);
  const S=G[s]; S.gear.splice(S.gear.indexOf(g),1);
  const u=mkUnit(g.k,s,g.ready); u.ugear={...g}; u.ugM=C[g.k].e;
  (g.bf!=null&&g.bf>=0?G.bfs[g.bf].units:S.base).push(u); instU(u);
  log(`Légende Orianna : ${nm(g.k)} devient une unité ${u.ugM} Might.`,s);
}
function ladyRevert(u){const L=locate(u.uid);if(!L)return;const b=L.bf;L.arr.splice(L.arr.indexOf(u),1);const g={...u.ugear,ready:u.ready,bf:b>=0?b:(C[u.k].deploy?u.ugear.bf:undefined)};G[u.owner].gear.push(g);log(`${nm(u.k)} redevient un équipement.`,u.owner);}
Object.assign(LEGS,{
  ekko:{id:"rad-139",name:"Ekko, Boy Who Shattered Time",champ:"Ekko",sig:"r140",doms:["F","M"],text:"Empower : 1 énergie, épuiser. Disempower, épuiser : la prochaine unité que tu joues ce tour-ci coûte 2 énergie et 1 rune à recycler de moins, et meurt à la fin du tour.",
    act:{label:"Légende (1 énergie) : Empower",cost:{e:1,p:{}},can:s=>!G[s].lpw,run:s=>{empowerLegend(s,"Légende Ekko");},ai:s=>readyE(s)>=4&&!G[s].lpw},
    acts:[{label:"Légende : disempower, prochaine unité moins chère",cost:{e:0,p:{}},can:s=>!!G[s].lpw,run:s=>{G[s].lpw=0;G[s].ekkoNext=G.turnNo;log("Légende Ekko : la prochaine unité jouée ce tour-ci coûte 2 énergie + 1 rune à recycler de moins (elle mourra en fin de tour).",s);},ai:s=>false}]},
  ziggs:{id:"rad-141",name:"Ziggs, Hexplosives Expert",champ:"Ziggs",sig:"r142",doms:["F","Ch"],text:"1 énergie + 1 rune à recycler, épuiser : pose un jeton Bomb sur un champ de bataille.",
    act:{label:"Légende (1 énergie + 1 rune à recycler) : jeton Bomb",cost:{e:1,p:{A:1}},can:()=>true,run:async s=>{await bombs(s,1,"Légende Ziggs");},ai:s=>readyE(s)>=3}},
  morde:{id:"rad-143",name:"Mordekaiser, Iron Revenant",champ:"Mordekaiser",sig:"r144",doms:["F","Or"],text:"Réaction : bannis une unité ou un équipement de ta défausse, épuiser : +1 rune recyclée de n'importe quelle couleur, seulement pour jouer des unités ou des équipements.",
    act:{label:"Légende : bannir de la défausse, +1 rune recyclée (unités/équipements)",reaction:true,cost:{e:0,p:{}},can:s=>G[s].trash.some(k=>C[k].type==="unit"||C[k].type==="gear"),run:async s=>{const S=G[s];const L=[...new Set(S.trash)].filter(k=>C[k].type==="unit"||C[k].type==="gear");const k=L.length===1?L[0]:await chooseOpt(s,{title:"Légende Mordekaiser",body:"Quelle carte bannir de ta défausse ?",options:L.map(x=>({label:nm(x),value:x})),ai:o=>o[0].value});if(!k)return;S.trash.splice(S.trash.lastIndexOf(k),1);(S.banished=S.banished||[]).push(k);S.pool.X=(S.pool.X||0)+1;S.mordeX=(S.mordeX||0)+1;log(`Légende Mordekaiser : ${nm(k)} est bannie, +1 rune recyclée (unités/équipements).`,s);},ai:s=>false}},
  orianna:{id:"rad-145",name:"Orianna, Lady of Clockwork",champ:"Orianna",sig:"r146",doms:["Ca","M"],text:"Au début de ta phase principale, tu peux payer 1 énergie pour choisir un de tes équipements : il devient une unité dont la Might est égale à son coût en énergie, jusqu'à ce que tu en choisisses un autre."},
  ksante:{id:"rad-147",name:"K'Sante, Pride of Nazumah",champ:"K'Sante",sig:"r148",doms:["Ca","B"],text:"1 énergie, épuiser : une unité alliée a Assault égal à son Shield ce tour-ci.",
    act:{label:"Légende (1 énergie) : Assault = Shield",cost:{e:1,p:{}},can:s=>unitsOf(s).length>0,run:async s=>{const t=await pickFriend(s,"Légende K'Sante : Assault égal à son Shield ce tour-ci.",()=>true,c=>[...c].sort((a,b)=>(b.ready&&bfOf(b)<0?1:0)-(a.ready&&bfOf(a)<0?1:0)||shieldOf(b)-shieldOf(a))[0]);if(t){t.tmp.asSh=true;log(`Légende K'Sante : ${nm(t.k)} a Assault égal à son Shield.`,s);}},ai:s=>botOn()&&readyE(s)>=2&&G[s].base.some(u=>u.ready&&!u.noMove&&shieldOf(u)>0)}},
  riven:{id:"rad-149",name:"Riven, The Exile",champ:"Riven",sig:"r150",doms:["Ca","Ch"],text:"Les unités que tu joues sur des champs que tu contrôles entrent prêtes."},
  seraphine:{id:"rad-151",name:"Seraphine, Starry-Eyed Songstress",champ:"Seraphine",sig:"r152",doms:["M","Or"],text:"En coût supplémentaire d'un sort, tu peux épuiser ta Légende et trois unités alliées pour réduire son coût de 2 énergie."},
  evelynn:{id:"rad-153",name:"Evelynn, Agony's Embrace",champ:"Evelynn",sig:"r154",doms:["B","Ch"],text:"Une fois par tour, quand tu joues une carte depuis la face cachée, pioche 1. Ensuite, si ce n'est pas ton tour, défausse 1."},
  jarvan:{id:"rad-155",name:"Jarvan IV, Exemplar of Demacia",champ:"Jarvan IV",sig:"r156",doms:["B","Or"],text:"Quand tu joues un équipement Deploy, tu peux épuiser ta Légende et recycler 1 rune pour déplacer une unité alliée sur ce champ."},
});
Object.assign(LEG_CHAMPS,{ekko:["r021","r061"],ziggs:["r023","r112"],morde:["r020","r137"],orianna:["r042","r068"],ksante:["r045","r086"],riven:["r114"],seraphine:["r065","r138"],evelynn:["r090","r109"],jarvan:["r091","r133"]});

// ---------- Contre : Hush ----------
async function hushCounter(caster,k,T){const d=ENEMY(caster),ck="r041";if(!G[d].hand.includes(ck)||powSum(k)<2)return false;const cost=costOf(ck,d);if(!canPay(d,cost,true))return false;
  const body=`L'adversaire joue <b>${nm(k)}</b>.`;let y;
  if(d==="P")y=await pickOptionP("Contrer avec Hush ?",body,[{label:"Contrer avec Hush",value:true},{label:"Laisser passer",value:false}]);
  else if(isRemote(d))y=await chooseOpt(d,{title:"Hush",body,options:[{label:"Contrer",value:true},{label:"Laisser passer",value:false}]});
  else y=powSum(k)>=2&&(T.some(u=>u.owner===d)||C[k].e>=4);
  if(!y||!(await pay(d,cost,true,"Hush")))return false;
  G[d].hand.splice(G[d].hand.indexOf(ck),1);G[d].trash.push(ck);afterPlayed(d,ck);if(d==="O")undoClear("l'adversaire a réagi");
  log(`${SAY(d,"Tu contres","L'adversaire contre")} ${nm(k)} avec Hush !`,d);if(d==="O")toast(`Hush ! L'adversaire contre ${nm(k)}.`);return true;}

// ---------- Branchements sur le moteur ----------
(function(){
  // Installer les déclencheurs « quand je deviens épuisé »
   VIEW.layer("render",{id:"radiance:397",order:110,file:"legacy/radiance.js",note:"Installer les déclencheurs « quand je deviens épuisé »"},_r=>function(){instAll();_r();radRender();});
   RULES.layer("addToken",{id:"radiance:398",order:30,file:"legacy/radiance.js",note:""},_au=>function(s,k,where=-1,ready=false){
    if(C[k]&&C[k].type==="unit"&&k!=="mech"&&unitsOf(s).some(u=>u.k==="r132"&&atBF(u))){log(`Heimerdinger : un jeton Mech 3 Might remplace le jeton ${nm(k)}.`,s);k="mech";}
    const u=_au(s,k,where,ready||allUnits().some(x=>x.k==="r019"));instU(u);if(u&&!u.ready&&C[u.k]&&C[u.k].type==="unit"&&hasLeg(s,"riven")&&where>=0&&G.bfs[where]&&G.bfs[where].ctrl===s){u.ready=true;log("Légende Riven : le jeton entre prêt.",s);}return u;});
   RULES.layer("putUnit",{id:"radiance:401",order:10,file:"legacy/radiance.js",note:""},_pu=>async function(s,k,o={}){const where=o.where!=null?o.where:-1;const u0=await _pu(s,k,o);const u=u0||allUnits().filter(x=>x.k===k&&x.owner===s).pop();if(u){instU(u);
      if(o.isCard!==false){if(hasLeg(s,"riven")&&where>=0&&G.bfs[where].ctrl===s&&!u.ready){u.ready=true;log("Légende Riven : l'unité entre prête.",s);}
        if(G[s].ekkoNext===G.turnNo){u.killEOT=true;G[s].ekkoNext=0;}
        if(G[s].caress===G.turnNo){G[s].caress=0;buffUnit(u,"Last Caress");}
        if(G[s].hideoutAcc===G.turnNo&&o.ready)G[s].hideoutAcc=0;}}
    return u0;});
  // Rapide : jouer des unités avec Last Caress ou Accelerate offert (Firelights' Hideout)
   RULES.layer("XH.unitOptions",{id:"radiance:408",order:50,file:"legacy/radiance.js",note:"Rapide : jouer des unités avec Last Caress ou Accelerate offert (Firelights' Hideout)"},_uo=>(s,k,src,opts,okCost)=>{_uo(s,k,src,opts,okCost);const c=C[k];
    for(let i=opts.length-1;i>=0;i--){const o=opts[i];if(c.extraCan&&o.label.startsWith(c.extraLabel)&&!c.extraCan(s))opts.splice(i,1);}
    if(G[s].caress===G.turnNo&&(mainOK(s)||reactOK(s))){const b=costOf(k,s);if(okCost(b,false))G.bfs.forEach((bf,i)=>opts.push({label:`Last Caress : jouer sur ${bf.name} (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})}));}
    if(G[s].hideoutAcc===G.turnNo&&!c.acc&&mainOK(s)){const a=costOf(k,s,{acc:true});if(okCost(a,false))opts.push({label:`Jouer prête avec Accelerate (Firelights' Hideout) (${costLabel(a)})`,go:()=>playCard(s,k,{...src,acc:true})});}});
  // Coûts
  const _co=costOf; costOf=function(k,s,o={}){const r=_co(k,s,o),c=C[k];if(!c)return r;
    if(o.free)return r;
    if(o.extra&&c.extraDisc)r.e=Math.max(0,r.e-c.extraDisc);
    if(c.type==="unit"&&G[s]&&G[s].ekkoNext===G.turnNo){r.e=Math.max(0,r.e-2);r.p=reducePower(r,1).p;}
    if(c.type==="gear"&&!c.equip&&G[s]&&G[s].oriT!==G.turnNo&&unitsOf(s).some(u=>u.k==="r068"&&atBF(u))){r.e=Math.max(0,r.e-1);r.p=reducePower(r,1).p;}
    if(o.song)r.e=Math.max(0,r.e-2);
    return r;};
   RULES.layer("XH.cost",{id:"radiance:420",order:50,file:"legacy/radiance.js",note:""},_xc=>(k,s,e)=>{e=_xc(k,s,e);const S=G[s];
    if(k==="r122")e=Math.max(0,e-unitsOf(s).filter(u=>!u.ready).length);
    if(k==="r080")e=Math.max(0,e-2*((S.conqT===G.turnNo&&S.conqN)||0));
    if(k==="r070"&&S.playedToBF)e=Math.max(0,e-2);
    if(G.radHunt&&G.radHunt.s===s)e=Math.max(0,e-1);
    return e;});
  // Jouer : Deploy, Kai'Sa Rebel, Songstress, Jarvan (Deploy en Action), Cataclysm
   RULES.layer("playOptionsS",{id:"radiance:427",order:60,file:"legacy/radiance.js",note:"Jouer : Deploy, Kai'Sa Rebel, Songstress, Jarvan (Deploy en Action), Cataclysm"},_po=>function(s,k,src){let o=_po(s,k,src);const c=C[k];
    if(G[s].noSpells&&c.type==="spell")return [];
    if(c.type==="gear"&&c.deploy){o=o.filter(x=>!x.label.startsWith("Jouer ("));const cost=costOf(k,s);const ok=mainOK(s)||(reactOK(s)&&G.combat&&unitsOf(s).some(u=>u.k==="r091"));
      if(ok&&canPay(s,cost,false))G.bfs.forEach((bf,i)=>{if(deployOK(s,i)){const hc=bf.key==="hunters"&&G.active===s&&G[s].huntersT!==G.turnNo?{...cost,e:Math.max(0,cost.e-1)}:cost;o.push({label:`Déployer sur ${bf.name} (${costLabel(hc)})`,go:()=>playCard(s,k,{...src,deployBF:i})});}});}
    if(c.type==="spell"&&!o.some(x=>x.label.startsWith("Lancer"))&&c.speed!=="counter"&&c.speed!=="reaction"&&reactOK(s)&&G.combat&&unitsOf(s).some(u=>u.k==="r063"&&inCombat(u))&&hasTargets(k,s,{})){const b=costOf(k,s);if(canPay(s,b,true))o.push({label:`Lancer (Kai'Sa, Rebel : Réaction) (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
    if(c.type==="spell"&&hasLeg(s,"seraphine")&&G[s].legendReady&&unitsOf(s).filter(u=>u.ready).length>=3&&o.some(x=>x.label.startsWith("Lancer"))){const b=costOf(k,s,{song:true});if(canPay(s,b,true))o.push({label:`Lancer avec la Légende Seraphine (épuiser 3 unités) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,song:true})});}
    return o;});
   RULES.layer("playCard",{id:"radiance:434",order:60,file:"legacy/radiance.js",note:""},_pc=>async function(s,k,o={}){const c=C[k];
    if(c&&c.type==="spell"&&G[s].noSpells){log("Cataclysm : impossible de jouer un sort ce tour-ci.",s);return false;}
    if(o.song){if(unitsOf(s).filter(u=>u.ready).length<3||!G[s].legendReady)return false;const L=[];for(let i=0;i<3;i++){const t=await pickFriend(s,`Légende Seraphine : épuise une unité (${i+1}/3).`,u=>u.ready&&!L.includes(u),c=>weakestOf(c));if(!t)return false;L.push(t);}G[s].legendReady=false;L.forEach(u=>u.ready=false);log("Légende Seraphine : la Légende et 3 unités s'épuisent, le sort coûte 2 énergie de moins.",s);}
    let mx=0;if(c&&c.type==="spell"&&G[s].mordeX){mx=Math.min(G[s].mordeX,G[s].pool.X||0);G[s].pool.X-=mx;}
    G.radPlay={s,k,b:o.deployBF!=null?o.deployBF:(o.at!=null?o.at:(o.ambush!=null?o.ambush:(o.from==="hidden"?o.bf:null)))};
    if(G.radPlay.b!=null&&G.bfs[G.radPlay.b]&&G.bfs[G.radPlay.b].key==="hunters"&&G.active===s&&G[s].huntersT!==G.turnNo&&c&&(c.type==="unit"||c.type==="gear"))G.radHunt={s};
    let r;try{r=await _pc(s,k,o);}finally{G.radHunt=null;if(mx)G[s].pool.X=(G[s].pool.X||0)+mx;}
    if(r&&c&&c.type==="gear"&&!c.equip&&G[s].mordeX)G[s].mordeX=Math.min(G[s].mordeX,G[s].pool.X||0);
    return r;});
   RULES.layer("playBoardGear",{id:"radiance:443",order:10,file:"legacy/radiance.js",note:""},_pbg=>async function(s,k,o={}){const c=C[k];
    if(!c.deploy) return _pbg(s,k,o);
    const b=await pickDeployBF(s,k,o.deployBF);if(b==null){if(s==="P")toast("Aucun champ de bataille disponible pour ce Deploy.");return false;}
    if(G.bfs[b].key==="hunters"&&G.active===s&&G[s].huntersT!==G.turnNo)G.radHunt={s};
    let cost;try{cost=costOf(k,s);}finally{G.radHunt=null;}
    if(!(await payGear(s,cost,nm(k)))) return false;
    takeCard(s,k,o); G[s].playedGear=true;
    const g={gid:APP_RUNTIME.state.ids.next(),k,ready:!c.entersExhausted,bf:b}; gearOf(s).push(g); instG(g,s);
    log(`${SAY(s,"Tu déploies","L'adversaire déploie")} ${nm(k)} sur ${G.bfs[b].name}.`,s);
    G.radPlay={s,k,b};
    if(FX[k]&&FX[k].onPlayGear) await FX[k].onPlayGear(g,s);
    await radDeployPlayed(s,g);
    afterPlayed(s,k); checkDeaths(); await flushLater(); render(); return true;});
   RULES.layer("XH.played",{id:"radiance:456",order:70,file:"legacy/radiance.js",note:""},_ogp=>(s,k)=>{_ogp(s,k);radPlayed(s,k);});
  // Morts
   RULES.layer("XH.died",{id:"radiance:458",order:50,file:"legacy/radiance.js",note:"Morts"},_died=>(u,lb)=>{_died(u,lb);const s=u.owner,e=ENEMY(s);
    if(lb>=0&&FX[u.k]&&FX[u.k].dk){const n=gearOf(s).filter(g=>g.k==="r017"&&g.bf===lb).length;for(let i=0;i<n;i++){log("Detonation Amplifier : le Deathknell se déclenche une fois de plus.",s);FX[u.k].dk(u,s,lb);}}
    if(u.stun&&lb>=0)ctrlUnits(e,"r036").filter(r=>bfOf(r)===lb).forEach(()=>later(()=>drawN(e,1,"Storm Raptor")));
    if(ctrlUnits(s,"r131").length&&!RADX.illu){RADX.illu=true;later(async()=>{RADX.illu=false;for(const x of ctrlUnits(s,"r131")){const t=await pickFriend(s,"Demacian Illuminators : buffe une unité alliée.",y=>!y.buff||C[y.k].multiBuff,c=>strongestOf(c));if(t)buffUnit(t,"Demacian Illuminators");}});}
    if(lb>=0&&G.bfs[lb].key==="rose"&&!C[u.k].token&&G[s].roseT!==G.turnNo){G[s].roseT=G.turnNo;recruits(s,1,-1,"Black Rose Sanctum");}
    if(u.ugear){/* équipement-unité détruit */}
  });
  // Équipements détruits : Deathknell d'équipement, Bomb, jetons, Battlefield Armorer
   RULES.layer("killGearRef",{id:"radiance:466",order:30,file:"legacy/radiance.js",note:"Équipements détruits : Deathknell d'équipement, Bomb, jetons, Battlefield Armorer"},_kg=>function(ref,label){const bf=ref.g?ref.g.bf:null,k=ref.k,s=ref.s;
    _kg(ref,label);G[s].gearDied=true;
    if(C[k]&&C[k].token){const T=G[s].trash,i=T.lastIndexOf(k);if(i>=0)T.splice(i,1);}
    const amp=bf!=null&&bf>=0?gearOf(s).filter(g=>g.k==="r017"&&g.bf===bf).length:0;
    if(k==="bomb")for(let i=0;i<=amp;i++)later(()=>bombBlast(s,bf));
    const f=FX[k]&&FX[k].gdk;if(f)for(let i=0;i<=amp;i++)later(()=>f(s,bf));
    if(FX[k]&&FX[k].onLeave)FX[k].onLeave(s,ref.g);
    if(bf!=null&&bf>=0&&!C[k].token&&ctrlUnits(s,"r130").length)later(async()=>{if(!G[s].trash.includes(k))return;if(canPay(s,{e:1,p:{}},false)&&await payMaybe(s,{e:1,p:{}},"Battlefield Armorer",`Payer 1 énergie pour reprendre ${nm(k)} en main ?`,true)){const T=G[s].trash;T.splice(T.lastIndexOf(k),1);G[s].hand.push(k);log(`Battlefield Armorer : ${nm(k)} revient en main.`,s);}});
  });
  // Sauvetage de Mordekaiser, Twice Slain
   RULES.layer("XH.save",{id:"radiance:476",order:30,file:"legacy/radiance.js",note:"Sauvetage de Mordekaiser, Twice Slain"},_sv=>u=>{if(_sv(u))return true;
    if(u.k==="r020"&&u.mordeT!==G.turnNo){const o=unitsOf(u.owner).filter(x=>x!==u);let t=null;
      if(u.mordeVic===0)t=null;else if(u.mordeVic&&o.some(x=>x.uid===u.mordeVic))t=o.find(x=>x.uid===u.mordeVic);else t=[...o].sort((a,b)=>(C[a.k].token?0:1)-(C[b.k].token?0:1)||might(a)-might(b))[0]||null;
      if(t){u.mordeT=G.turnNo;kill(t);u.dmg=0;u.ready=false;const L=locate(u.uid);if(L&&L.bf>=0){L.arr.splice(L.arr.indexOf(u),1);G[u.owner].base.push(u);}log(`Mordekaiser, Twice Slain : ${nm(t.k)} meurt à sa place ; il est soigné, épuisé et rappelé.`,u.owner);return true;}}
    return false;});
  // Might
   RULES.layer("XH.might",{id:"radiance:482",order:50,file:"legacy/radiance.js",note:"Might"},_m=>(u,asAtt,m)=>{m=_m(u,asAtt,m);const s=u.owner,b=bfOf(u);
    for(const g of gearOf(s)) if(g.k==="r039") m+=2;
    if(b>=0){if(G.bfs[b].key==="amphi"&&C[u.k].sup==="Champion")m+=1;
      if(asAtt&&gearOf(s).some(g=>g.k==="r002"&&g.bf===b))m+=1;
      if(isDefending(u)){if(gearOf(s).some(g=>g.k==="r044"&&g.bf===b))m+=2;m+=u.gear.reduce((a,g)=>a+(C[g.k].shieldGear||0),0);}}
    if(asAtt&&u.tmp&&u.tmp.asSh)m+=shieldOf(u);
    return m;});
   RULES.layer("baseMight",{id:"radiance:489",order:10,file:"legacy/radiance.js",note:""},_bm=>function(u){let m=_bm(u);if(u.ugM!=null&&isNaN(m))m=u.ugM+u.buff+(u.emp||0);if(u.tmp&&u.tmp.baseM!=null)m=m-(u.ugM!=null?u.ugM:(C[u.k].might||0))+u.tmp.baseM;return m;});
   RULES.layer("XH.gank",{id:"radiance:490",order:40,file:"legacy/radiance.js",note:""},_gk=>u=>{if(_gk(u))return true;const b=bfOf(u);return b>=0&&gearOf(u.owner).some(g=>g.k==="r087"&&g.bf===b);});
   RULES.layer("XH.entersReady",{id:"radiance:491",order:40,file:"legacy/radiance.js",note:""},_er=>(s,u)=>_er(s,u)||allUnits().some(x=>x.k==="r019"));
  // Hold : Deploy détruits, The Good Stuff, Demacian Standard, Dockside Lock-Up, Cosmic Vista
   RULES.layer("XH.hold",{id:"radiance:493",order:50,file:"legacy/radiance.js",note:"Hold : Deploy détruits, The Good Stuff, Demacian Standard, Dockside Lock-Up, Cosmic Vista"},_hold=>async(s,b)=>{await _hold(s,b);const e=ENEMY(s);
    for(const g of gearOf(e).filter(x=>x.bf===b)) killGearRef({s:e,k:g.k,kind:"board",g},`${G.bfs[b].name} tenu (Deploy)`);
    for(const g of gearOf(s).filter(x=>x.bf===b&&x.k==="r106")){gearOf(s).splice(gearOf(s).indexOf(g),1);G[s].hand.push(g.k);log("The Good Stuff revient dans ta main.",s);}
    for(const g of gearOf(s).filter(x=>x.bf===b&&x.k==="r156"))if(await yesNo(s,"Demacian Standard","Le reprendre en main ?",()=>false)){gearOf(s).splice(gearOf(s).indexOf(g),1);G[s].hand.push(g.k);log("Demacian Standard revient en main.",s);}
    for(const g of gearOf(s).filter(x=>x.bf===b&&x.k==="r136"&&x.lock)){const k=g.lock;if(!(await yesNo(s,"Dockside Lock-Up",`Détruire Dockside Lock-Up pour jouer ${nm(k)} sans payer son coût ?`,true)))continue;killGearRef({s,k:g.k,kind:"board",g},"Dockside Lock-Up");const o=gearOf(e).length>=0?(G[e].banished||[]).lastIndexOf(k):-1;if(o>=0)G[e].banished.splice(o,1);else{const j=(G[s].banished||[]).lastIndexOf(k);if(j>=0)G[s].banished.splice(j,1);}await playFree(s,k,"Dockside Lock-Up");}
    if(G.bfs[b].key==="vista"&&!G[s].runeDeck.length&&!G.over){G[s].score++;log(`Cosmic Vista : ${SAY(s,"tu marques","l'adversaire marque")} 1 point (deck de runes vide).`,s);checkWin();}
  });
  // Conquête : Pillaged Armory, Concert Poster, Firelights' Hideout, Ruined Monastery, Bloodscent Swarm
   RULES.layer("XH.conquer",{id:"radiance:501",order:60,file:"legacy/radiance.js",note:"Conquête : Pillaged Armory, Concert Poster, Firelights' Hideout, Ruined Monastery, Bloodscent Swarm"},_cq=>async(s,b)=>{await _cq(s,b);const S=G[s];if(S.conqT!==G.turnNo){S.conqT=G.turnNo;S.conqN=0;}S.conqN++;
    for(const g of gearOf(s).filter(x=>x.bf===b)){if(g.k==="r073")await armoryBuff(s);if(g.k==="r116")await posterRecruit(s);}
    const bf=G.bfs[b];
    if(bf.key==="hideout"){S.hideoutAcc=G.turnNo;log("Firelights' Hideout : ta prochaine unité ce tour-ci a Accelerate.",s);}
    if(bf.key==="ruined"&&S.hand.length&&await yesNo(s,"Ruined Monastery","Défausser 1 carte pour canaliser 1 rune épuisée ?",()=>S.hand.length>=3)){await discardN(s,1,"Ruined Monastery");channelN(s,1,"Ruined Monastery");}
  });
  // Attaque : Disarm, Demacian Standard, Durand Memorial
   RULES.layer("XH.attack",{id:"radiance:508",order:50,file:"legacy/radiance.js",note:"Attaque : Disarm, Demacian Standard, Durand Memorial"},_at=>async(att,b,A,D)=>{const d=ENEMY(att);
    for(const u of A){if(!locate(u.uid))continue;let n=C[u.k].disarm||0;if(!n&&unitsOf(att).some(x=>x.k==="r055")&&(typeof isMech==="function"&&isMech(u)))n=1;if(!n)continue;
      const t=await chooseUnit(att,{prompt:`${nm(u.k)} (Disarm ${n}) : −${n} Might à une unité ennemie ici.`,filter:x=>x.owner===d&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t)reduceMight(att,t,n,`Disarm (${nm(u.k)})`);}
    if(gearOf(att).some(g=>g.k==="r156"&&g.bf===b)&&A.length){const t=A.length===1?A[0]:await pickFriend(att,"Demacian Standard : +2 Might à un attaquant.",x=>A.includes(x));if(t){t.mods.push(2);log(`Demacian Standard : ${nm(t.k)} +2 Might.`,att);}}
    if(G.bfs[b].key==="durand"&&D.length){const t=D.length===1?D[0]:await pickFriend(d,"Durand Memorial : une de tes unités ici gagne Tank.",x=>D.includes(x),c=>[...c].sort((x,y)=>might(y)-might(x))[0]);if(t){if(!t.tmp.tank)t.tmp.durTank=true;t.tmp.tank=true;log(`Durand Memorial : ${nm(t.k)} gagne Tank pour ce combat.`,d);}}
    await _at(att,b,A,D);});
  // Déplacements : Gravity Field (coût), déclencheurs onMove, The Ball, Lady
  const _mu=moveUnits; moveUnits=async function(s,units,dest){
    if(dest>=0&&gearOf(ENEMY(s)).some(g=>g.k==="r062"&&g.bf===dest)){const cost={e:1,p:{A:1}};
      if(!canPay(s,cost,false)){if(s==="P")toast("Gravity Field : il faut payer 1 énergie + 1 rune à recycler pour aller sur ce champ.");return;}
      if(!(await pay(s,cost,false,"Gravity Field")))return;}
    const r=await _mu(s,units,dest);await flushLater();render();return r;};
   RULES.layer("XH.moved",{id:"radiance:520",order:40,file:"legacy/radiance.js",note:""},_mv=>async(s,moved,dest)=>{await _mv(s,moved,dest);
    for(const u of moved){if(!locate(u.uid))continue;if(u.ugear&&u.k==="r146")await ballFx(s,dest);}
    await flushLater();});
  // Défense / victoire de combat : Blossoming Dreamroot
   RULES.layer("resolveCombat",{id:"radiance:524",order:40,file:"legacy/radiance.js",note:"Défense / victoire de combat : Blossoming Dreamroot"},_rc=>async function(){const C0=G.combat;if(!C0)return _rc();const b=C0.b,att=C0.att;await _rc();
    const L=G.bfs[b].units;const aw=L.some(u=>u.owner===att)&&!L.some(u=>u.owner!==att),dw=!L.some(u=>u.owner===att)&&L.some(u=>u.owner!==att);
    const w=aw?att:dw?ENEMY(att):null;if(w)gearOf(w).filter(g=>g.k==="r024"&&g.bf===b).forEach(()=>drawN(w,1,"Blossoming Dreamroot"));});
  // Cartes cachées : Bandle Scouts' Academy
   RULES.layer("hideCard",{id:"radiance:528",order:20,file:"legacy/radiance.js",note:"Cartes cachées : Bandle Scouts' Academy"},_hc=>async function(s,k,b,idx){const r=await _hc(s,k,b,idx);if(G.bfs[b]&&G.bfs[b].key==="academy"&&G.bfs[b].hidden&&G.bfs[b].hidden.owner===s)addGold(s,1,"Bandle Scouts' Academy");return r;});
   RULES.layer("XH.fromHidden",{id:"radiance:529",order:40,file:"legacy/radiance.js",note:""},_fh=>(s,k)=>{_fh(s,k);
    ctrlUnits(s,"r090").forEach(u=>{u.ready=true;u.mods.push(1);log("Evelynn, Consuming se redresse et gagne +1 Might.",s);});
    if(hasLeg(s,"evelynn")&&G[s].eveT!==G.turnNo){G[s].eveT=G.turnNo;later(async()=>{drawN(s,1,"Légende Evelynn");if(G.active!==s&&G[s].hand.length)await discardN(s,1,"Légende Evelynn");});}});
  // Canalisation : Seraphic Wyvern
   RULES.layer("channelN",{id:"radiance:533",order:10,file:"legacy/radiance.js",note:"Canalisation : Seraphic Wyvern"},_cn=>function(s,n,label,ready){const k=_cn(s,n,label,ready);radWyvern(s);return k;});
  RULES.layer("XH.channeled",{id:"radiance:534",order:10,file:"legacy/radiance.js",note:""},()=>(s)=>radWyvern(s));
  // Pioche : Zero Point Inflection
   RULES.layer("draw",{id:"radiance:536",order:30,file:"legacy/radiance.js",note:"Pioche : Zero Point Inflection"},_dr=>function(s,silent){const before=G[s].hand.length;const r=_dr(s,silent);const S=G[s];
    if(S.hand.length>before&&before>=9&&!RADX.zpi){const g=gearOf(s).find(x=>x.k==="r069");if(g){RADX.zpi=true;later(async()=>{RADX.zpi=false;if(!gearOf(s).includes(g))return;const n=S.hand.length;S.trash.push(...S.hand);S.hand=[];log(`Zero Point Inflection : ${SAY(s,"tu défausses","l'adversaire défausse")} ${n} cartes.`,s);killGearRef({s,k:g.k,kind:"board",g},"Zero Point Inflection");const e=ENEMY(s);if(!G.over){G[e].score++;log(`Zero Point Inflection : ${SAY(e,"tu marques","l'adversaire marque")} 1 point.`,e);checkWin();}});}}
    return r;});
  // Début de tour : Mechanical Bandit, Firebrand Raider, Lady of Clockwork
   RULES.layer("startTurn",{id:"radiance:540",order:10,file:"legacy/radiance.js",note:"Début de tour : Mechanical Bandit, Firebrand Raider, Lady of Clockwork"},_st=>async function(s){
    const raider=allUnits().some(u=>u.k==="r019");const snap=raider&&G?unitsOf(s).filter(u=>!u.ready):[];
    if(raider){RADX.raider={s,snap};}
    return _st(s);});
   RULES.layer("XH.beginning",{id:"radiance:544",order:50,file:"legacy/radiance.js",note:""},_bg=>async s=>{
    if(RADX.raider&&RADX.raider.s===s){RADX.mute++;RADX.raider.snap.forEach(u=>{u.ready=false;});RADX.mute--;log("Firebrand Raider : les unités ne se redressent pas pendant la phase de réveil.",s);RADX.raider=null;}
    await _bg(s);
    for(const g of gearOf(s).filter(x=>x.k==="r111")){const S=G[s],E=G[ENEMY(s)];const a=S.deck[0],b=E.deck[0];if(!a)continue;const ea=C[a].e||0,eb=b?(C[b].e||0):99;log(`Mechanical Bandit : révélés ${nm(a)}${b?" et "+nm(b):""}.`,s);if(ea<=eb){S.hand.push(S.deck.shift());log(`Mechanical Bandit : ${SAY(s,"tu pioches","l'adversaire pioche")} ${nm(a)}.`,s);}else S.deck.push(S.deck.shift());if(b&&eb<ea){}else if(b){E.deck.push(E.deck.shift());}}
    if(hasLeg(s,"orianna")) await ladyChoose(s);
  });
  // Fin de tour
   RULES.layer("XH.endTurn",{id:"radiance:551",order:60,file:"legacy/radiance.js",note:"Fin de tour"},_et=>s=>{_et(s);
    for(const g of gearOf(s).filter(x=>x.k==="r052"&&x.bf!=null&&G.bfs[x.bf].ctrl===s)) addGold(s,1,"Resource Extractor");
    if(G[s].mineEOT){const n=G[s].mineEOT;G[s].mineEOT=0;const b=[...G.bfs.keys()].sort((x,y)=>rUnitsHere(y,ENEMY(s)).length-rUnitsHere(x,ENEMY(s)).length)[0];for(let i=0;i<n;i++)addBomb(s,b);log(`Hexplosive Minefield : ${n} Bomb(s) sur ${G.bfs[b].name}.`,s);}
    for(const p of ["P","O"]) for(const u of unitsOf(p).filter(x=>x.killEOT)){log(`${nm(u.k)} meurt (Légende Ekko).`,p);kill(u);}
    G[s].rban=[];
    for(const p of ["P","O"]) Object.assign(G[p],{noSpells:false,playedToBF:false,gearDied:false,fanfare:0,mordeX:0,bmktT:G[p].bmktT});
  });
  // Contres
   RULES.layer("counterWindow",{id:"radiance:559",order:50,file:"legacy/radiance.js",note:"Contres"},_cw=>async function(caster,k,T){if(G[ENEMY(caster)].noSpells)return false;if(await hushCounter(caster,k,T))return true;return _cw(caster,k,T);});
  // Actions d'unité : vider la file des déclencheurs
   RULES.layer("unitAct",{id:"radiance:561",order:20,file:"legacy/radiance.js",note:"Actions d'unité : vider la file des déclencheurs"},_ua=>async function(s,uid,i){const r=await _ua(s,uid,i);await flushLater();render();return r;});
})();
function radWyvern(s){const n=ctrlUnits(s,"r092").length;if(!n||RADX.wyv)return;RADX.wyv=true;for(let i=0;i<n;i++)if(G[s].runeDeck.length){channelExhausted(s);log("Seraphic Wyvern : 1 rune de plus canalisée (épuisée).",s);}RADX.wyv=false;}
// Après chaque carte jouée
function radPlayed(s,k){const c=C[k];if(!c)return;const S=G[s];
  if(G.radPlay&&G.radPlay.k===k&&G.radPlay.b!=null&&(c.type==="unit"||c.type==="gear")){S.playedToBF=true;const b=G.radPlay.b;later(()=>radPlayedHere(s,b));}
  if(G.radPlay&&G.radPlay.k===k&&c.type==="gear"&&!c.equip&&unitsOf(s).some(u=>u.k==="r068"&&atBF(u)))S.oriT=G.turnNo;
  G.radPlay=null;
  for(const g of gearOf(s).filter(x=>x.k==="r069")) later(()=>{if(gearOf(s).includes(g))drawN(s,2,"Zero Point Inflection");});
  if(c.type==="unit"){for(const g of gearOf(s).filter(x=>x.k==="r039"))killGearRef({s,k:g.k,kind:"board",g},"Ephemeral Ward");
    if(S.fanfare>0){S.fanfare--;later(()=>drawN(s,1,"Fanfare"));}}
  if((c.e||0)>=7){
    ctrlUnits(s,"r030").forEach(u=>{if(!u.ready){u.ready=true;log("Sanctum Conservator se redresse.",s);}});
    if(S.trash.includes("r010"))later(async()=>{if(!S.trash.includes("r010")||!canPay(s,{e:1,p:{F:2}},true))return;if(!(await yesNo(s,"Forbidden Technique","Jouer Forbidden Technique depuis ta défausse (1 énergie + 2 Furie) ? Elle sera bannie.",()=>unitsOf(s).some(u=>!u.ready&&might(u)>=4))))return;
      if(!(await pay(s,{e:1,p:{F:2}},true,"Forbidden Technique")))return;S.trash.splice(S.trash.lastIndexOf("r010"),1);const t=await chooseUnit(s,{prompt:"Forbidden Technique : redresse une unité.",filter:()=>true,ai:c2=>strongestOf(c2.filter(x=>x.owner===s&&!x.ready))||c2[0]});if(t)readyU(t,s);(S.banished=S.banished||[]).push("r010");log("Forbidden Technique est bannie.",s);afterPlayed(s,"r010");});
    if(S.trash.includes("r120"))later(async()=>{if(!S.trash.includes("r120")||!canPay(s,{e:0,p:{Or:1}},false))return;if(!(await yesNo(s,"Meticulous Restorationist","Jouer Meticulous Restorationist depuis ta défausse pour 1 Ordre ?",true)))return;if(!(await pay(s,{e:0,p:{Or:1}},false,"Meticulous Restorationist")))return;S.trash.splice(S.trash.lastIndexOf("r120"),1);await putUnit(s,"r120",{where:-1});afterPlayed(s,"r120");log(`${SAY(s,"Tu joues","L'adversaire joue")} Meticulous Restorationist depuis la défausse.`,s);});
  }
  for(const g of ctrlUnits(s,"r057")) later(async()=>{const e=c.e||0;if(e===C.r057.might&&g.tmp.baseM==null)return;if(await yesNo(s,"Piltovan Guidebot",`Sa Might de base devient ${e} ce tour-ci ?`,()=>e>(g.tmp.baseM!=null?g.tmp.baseM:C.r057.might))){g.tmp.baseM=e;log(`Piltovan Guidebot : Might de base ${e}.`,s);}});
  if(c.type==="unit"){const shr=gearOf(s).filter(x=>x.k==="r089"&&x.ready);if(shr.length)later(()=>{const u=allUnits().filter(x=>x.k===k&&x.owner===s).pop();if(!u)return;const m=might(u);if(allUnits().every(x=>x===u||might(x)<m)){const g=shr.find(x=>x.ready);if(g){g.ready=false;drawN(s,1,"Titanic Shrine");}}});}
}

// ---------- Affichage : équipements Deploy sur les champs, cartes bannies jouables, Black Market, Neeko ----------
function radRender(){
  if(!G||!G.P) return;
  const secs=document.querySelectorAll("#bfs section.bf");
  secs.forEach((sec,i)=>{let el=sec.querySelector(".rdeploy");const L=gearAt(i);
    if(!L.length&&G.bfs[i].key!=="market"){if(el)el.remove();return;}
    if(!el){el=document.createElement("div");el.className="rdeploy bgear";const h=sec.querySelector(".bfhead");h.after(el);}
    const chips=L.map(g=>{const s=gearOf("P").includes(g)?"P":"O";const acts=s==="P"?gearActs(g).map((a,j)=>a.can(g,"P")&&mainOK()&&(!a.cost||canPay("P",a.cost,false))?` <button class="btn small" ${j===0?`data-gact="${g.gid}"`:`data-gacti="${g.gid}:${j}"`}>${a.label}</button>`:"").join(""):"";
      return `<span class="gchip ${g.ready?"":"ex"} ${s==="P"?"mine":"theirs"}" data-gk="${g.k}" data-zoom="${cardImg(g.k)||""}">${nm(g.k)}${s==="P"?"":" (adverse)"}${g.lock?" ("+nm(g.lock)+")":""}${acts}</span>`;}).join(" ");
    const mk=G.bfs[i].key==="market"&&mainOK()&&G.P.bmktT!==G.turnNo&&canPay("P",{e:0,p:{A:2}},false)?` <button class="btn small" data-bmkt="1">Black Market : 2 runes à recycler → piocher 1</button>`:"";
    el.innerHTML=(L.length?`<span class="sum">Équipements Deploy :</span> ${chips}`:"")+mk;});
  for(const s of ["P","O"]){const el=document.getElementById("bgear"+s);if(!el)continue;el.querySelectorAll(".gchip").forEach(ch=>{});}
  const host=$("gearfree");if(!host)return;let el=$("rbanplay");const L=rbanOpts("P");
  if(L.length){if(!el){el=document.createElement("div");el.id="rbanplay";el.className="bgear";host.after(el);}el.innerHTML=`<span class="sum">Cartes bannies jouables :</span> `+L.map(k=>`<button class="btn small" data-rban="${k}">${nm(k)} (${costLabel(costOf(k,"P"))})</button>`).join(" ");}
  else if(el) el.remove();
  let ne=$("rneeko");const N=neekoOn("P");
  if(N){G.P.lctx="n";const btns=neekoActs("P").map((a,j)=>a.can("P")&&(a.noExhaust||N.ready)&&(a.reaction?(mainOK()||reactOK()):mainOK())&&canPay("P",actCost(a,"P"),false)?` <button class="btn small" data-rneeko="${j}">${a.label}</button>`:"").join("");G.P.lctx=null;
    if(!ne){ne=document.createElement("div");ne.id="rneeko";ne.className="bgear";host.after(ne);}ne.innerHTML=`<span class="sum">Légende ajoutée par Neeko : <b>${LEGS[N.k].name}</b>${N.ready?"":" (épuisée)"} — ${LEGS[N.k].text||""}</span>${btns}`;}
  else if(ne) ne.remove();
}
async function blackMarket(s){if(G[s].bmktT===G.turnNo||G.active!==s||!G.bfs.some(b=>b.key==="market"))return;if(!(await pay(s,{e:0,p:{A:2}},false,"Black Market")))return;G[s].bmktT=G.turnNo;drawN(s,1,"Black Market");render();}
(function(){
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-rban],[data-bmkt],[data-rneeko]");if(!t)return;e.stopPropagation();
    if(t.dataset.rban){const k=t.dataset.rban;if(NET.on&&NET.role==="guest"){guestAct({cmd:"rban",k});return;}runP(()=>playFromBan("P",k));}
    else if(t.dataset.bmkt){if(NET.on&&NET.role==="guest"){guestAct({cmd:"bmkt"});return;}runP(()=>blackMarket("P"));}
    else{const i=+t.dataset.rneeko||0;if(NET.on&&NET.role==="guest"){guestAct({cmd:"rneeko",i});return;}runP(()=>neekoAct("P",i));}},true);
   VIEW.layer("execGuestAction",{id:"radiance:608",order:80,file:"legacy/radiance.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="rban")return await playFromBan("O",cmd.k);if(cmd&&cmd.cmd==="bmkt")return await blackMarket("O");if(cmd&&cmd.cmd==="rneeko")return await neekoAct("O",cmd.i||0);return _ex(cmd,w);});
  // Neeko : légendes supplémentaires fixées en début de partie
   VIEW.layer("newGame",{id:"radiance:610",order:10,file:"legacy/radiance.js",note:"Neeko : légendes supplémentaires fixées en début de partie"},_ng=>function(pk,ok){const r=_ng(pk,ok);try{for(const s of ["P","O"]){const D=DECKS[G[s].deckKey];if(!D)continue;const has=(D.list&&D.list.r167)||(G[s].deck||[]).includes("r167")||(G[s].hand||[]).includes("r167");if(!has)continue;
      const own=legendOf(s);const pool=Object.keys(LEGS).filter(k=>k!==own&&LEGS[k].champ!==LEGS[own].champ).sort(()=>Math.random()-.5);const pick=[];if(D.neeko&&D.neeko.length)pick.push(...D.neeko.filter(k=>LEGS[k]).slice(0,3));for(const k of (D.custom&&!D.neeko_auto?[]:pool)){if(pick.length>=3)break;if(!pick.some(x=>LEGS[x].champ===LEGS[k].champ))pick.push(k);}G[s].neekoLegs=pick;}}catch(e){}return r;});
  // bot
   RULES.layer("XH.aiTurn",{id:"radiance:613",order:60,file:"legacy/radiance.js",note:"bot"},_ai=>async()=>{await _ai();const s="O";
    for(const u of [...unitsOf(s)]){const L=(FX[u.k]&&FX[u.k].acts)||[];if(!Array.isArray(L))continue;for(let i=0;i<L.length;i++){const a=L[i];if(a.rad&&locate(u.uid)&&a.can(u,s)&&a.ai&&a.ai(u,s)){await unitAct(s,u.uid,i);await wait(250);}}}
    if(G.bfs.some(b=>b.key==="market")&&readyE(s)>=4&&G[s].hand.length<=2&&canPay(s,{e:0,p:{A:2}},false))await blackMarket(s);
    for(const k of [...new Set(rbanOpts(s))]){if(C[k].type==="spell"&&!(FX[k]&&FX[k].aiMain&&FX[k].aiMain(s)))continue;if(costOf(k,s).e<=readyE(s)){await playFromBan(s,k);await wait(250);}}
  });
})();

// ---------- Chargement ----------
(function loadRAD(){
  const DM={fury:"F",calm:"Ca",mind:"M",body:"B",chaos:"Ch",order:"Or"};
  const imgOf=x=>{const [h,sz]=x.split(":");return `${h}-${sz||"744x1039"}.png`;};
  for(const [id,r] of Object.entries(RRAW)){
    const [n,sub,type,sup,doms0,e,p,m,mb,txt,eff,tags,img]=r;
    if(type==="legend"||type==="bf") continue;
    const name=sub?`${n}, ${sub}`:n;
    if(RAD_EXISTING[id]){const k=RAD_EXISTING[id];if(C[k]){Object.assign(C[k],{set:"rad",num:id});IMG[k]=IMG[k]||imgOf(img);}continue;}
    const def=RDEF[id]; if(!def) continue;
    const key="r"+id, doms=doms0.split("|").map(d=>DM[d]).filter(Boolean), dom=doms[0]||"A";
    const pw=p?(doms.length>1||!doms.length?{A:p}:{[dom]:p}):{};
    const full=txt+(eff?" "+eff:"")+(mb?` (+${mb} Might)`:"");
    const c={name,type,dom,doms,e:e||0,p:pw,text:full,tags:tags?tags.split("|"):[],set:"rad",num:id,sup:sup==="signature"?"Signature":sup==="champion"?"Champion":"",hidden:/^\[Hidden\]/.test(txt)};
    if(!doms.length){c.doms=[];c.neutral=true;}
    if(type==="unit"){c.might=m||0;
      if(/\[Accelerate\]/.test(txt))c.acc=dom; const dm=txt.match(/\[Deflect ?(\d)?\]/);if(dm){c.deflect=true;c.deflectN=dm[1]?+dm[1]:1;}
      if(/\[Tank\]/.test(txt))c.tank=true; const sh=txt.match(/\[Shield ?(\d)?\]/);if(sh)c.shield=sh[1]?+sh[1]:1; const as=txt.match(/\[Assault ?(\d)?\]/);if(as)c.assaultKw=as[1]?+as[1]:1;
      if(/\[Ganking\]/.test(txt))c.ganking=true; if(/\[Ambush\]/.test(txt))c.ambush=true; if(/\[Weaponmaster\]/.test(txt))c.weaponmaster=true; if(/^\[Vision\]/.test(txt))c.vision=true;
      const da=txt.match(/\[Disarm ?(\d)?\]/);if(da)c.disarm=da[1]?+da[1]:1;
      const dk=/\[Deathknell\]/.test(txt);if(dk)c.dkText=true;}
    if(type==="spell") c.speed=/\[Reaction\]/.test(txt.slice(0,40))?"reaction":/\[Action\]/.test(txt.slice(0,40))?"action":"normal";
    if(type==="gear"){if(/Equipment/.test(tags)){c.equip=true;c.bonus=mb||0;}if(/^\[Deploy\]/.test(txt))c.deploy=true;}
    Object.assign(c,def.f||{});
    C[key]=c; if(def.x){FX[key]=def.x;} else if(type==="spell") FX[key]={run:async()=>{}};
    IMG[key]=imgOf(img);
  }
  const off=(k,o)=>{if(C[k])Object.assign(C[k],o);};
  off("r021",{assaultKw:1}); off("r065",{disarm:2}); off("r055",{disarm:0}); off("r097",{disarm:1});
  off("r071",{eqCost:{e:1,p:{}},bonus:0}); off("r123",{eqCost:{e:1,p:{}},bonus:1}); off("r150",{eqCost:{e:0,p:{A:1}},bonus:3});
  off("r041",{speed:"counter"});
  // Tokens Bird de Hunting Dog : Deflect déjà présent sur C.bird
  for(const k of ["ekko","ziggs","morde","orianna","ksante","riven","seraphine","evelynn","jarvan"]){const L=LEGS[k],r=RRAW[L.id.slice(4)];if(r){LEGEND_IMG[k]=imgOf(r[12]);if(L.sig&&C[L.sig])C[L.sig].sigOf=k;}}
  for(const [k,id] of Object.entries(RAD_BF)){const r=RRAW[id];BFS[k]={name:r[0],eff:RAD_BF_FR[k]};BF_IMG[k]=imgOf(r[12]);}
  for(const k of Object.keys(FX)) if(C[k]&&C[k].type==="spell"&&FX[k].run&&C[k].set==="rad"&&typeof withRepeat==="function") withRepeat(k);
})();

// =====================================================================
// Fidélité : règles complètes des cas particuliers
// =====================================================================
// Tideturner : échange de place avec une unité alliée
FX.tide=Object.assign(FX.tide||{},{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Tideturner : choisir une unité alliée pour échanger vos emplacements ?",filter:x=>x.owner===s&&x!==u&&bfOf(x)!==bfOf(u),optional:true,ai:c=>{const b=bfOf(u);return b>=0?c.find(x=>bfOf(x)<0&&might(x)>might(u))||null:null;}});
  if(!t)return;const a=bfOf(u),b=bfOf(t);
  // Vex, Apathetic : les deux déclenchements ont lieu en même temps. Si le joueur actif joue Tideturner, Vex se résout d'abord :
  // Tideturner est étourdie et ne peut plus bouger, mais l'autre unité va quand même à l'emplacement d'origine de Tideturner.
  // Si Tideturner est jouée pendant le tour adverse, l'échange se fait avant l'étourdissement.
  const uCan=!(u.noMove&&G.active===s),tCan=!t.noMove;
  if(!uCan&&!tCan){log(`Tideturner : ni Tideturner ni ${nm(t.k)} ne peuvent bouger ce tour-ci (Vex, Apathetic).`,s);return;}
  if(uCan){const La=locate(u.uid);La.arr.splice(La.arr.indexOf(u),1);(b>=0?G.bfs[b].units:G[s].base).push(u);}
  if(tCan){const Lb=locate(t.uid);Lb.arr.splice(Lb.arr.indexOf(t),1);(a>=0?G.bfs[a].units:G[s].base).push(t);}
  log(uCan&&tCan?`Tideturner : échange de place avec ${nm(t.k)}.`:uCan?`Tideturner va à l'emplacement de ${nm(t.k)}, qui ne peut pas bouger ce tour-ci.`:`Tideturner est étourdie par Vex, Apathetic et ne bouge pas, mais ${nm(t.k)} va à son emplacement d'origine.`,s);normCtrl();for(const x of [a,b])if(x>=0&&!G.combat)await maybeCombat(x,s);}});
if(C.prep&&FX.prep&&FX.prep.tg) FX.prep.tg[0]={...FX.prep.tg[0],who:"any",prompt:"Battle Preparations : +2 Might à une unité ce tour-ci."};

// Légendes : Neeko (deuxième Légende) et Heartening Soul (capacité donnée aux Légendes)
function instLeg(S){if(!S||S.__lr)return;let main=S.legendReady!==false;Object.defineProperty(S,"legendReady",{get(){return S.lctx==="n"&&S.neeko?!!S.neeko.ready:main;},set(v){if(S.lctx==="n"&&S.neeko)S.neeko.ready=!!v;else main=!!v;},enumerable:true,configurable:true});Object.defineProperty(S,"__lr",{value:1,enumerable:false,configurable:true});}
const neekoOn=s=>{const N=G[s].neeko;return N&&allUnits().some(u=>u.uid===N.uid)?N:null;};
const heartAct={label:"Épuiser : +3 Might à une unité (Heartening Soul)",cost:{e:0,p:{}},heart:true,can:s=>allUnits().length>0&&unitsOf(s).some(u=>u.k==="r040"),run:async s=>{const t=await chooseUnit(s,{prompt:"Heartening Soul : +3 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&atBF(x)))||strongestOf(c.filter(x=>x.owner===s))});if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might.`,s);}},ai:s=>!!G.combat};
function neekoActs(s){const N=neekoOn(s);if(!N)return [];const L=LEGS[N.k];const a=[];if(L.act)a.push(L.act);if(L.acts)a.push(...L.acts);if(unitsOf(s).some(u=>u.k==="r040"))a.push(heartAct);return a;}
async function neekoAct(s,i=0){const N=neekoOn(s);if(!N)return;const a=neekoActs(s)[i];if(!a)return;G[s].lctx="n";try{if(!a.can(s))return;if(!a.noExhaust&&!N.ready)return;if(!(await pay(s,actCost(a,s),false,"Légende (Neeko)")))return;if(!a.noExhaust)N.ready=false;await a.run(s);}finally{G[s].lctx=null;}checkDeaths();await flushLater();render();}
(function(){
   RULES.layer("legActs",{id:"radiance:680",order:20,file:"legacy/radiance.js",note:""},_la=>function(s){const a=_la(s);if(unitsOf(s).some(u=>u.k==="r040")&&!a.includes(heartAct))a.push(heartAct);return a;});
   RULES.layer("useLegend",{id:"radiance:681",order:50,file:"legacy/radiance.js",note:""},_ul=>async function(s,i){G[s].lctx=null;return _ul(s,i);});
   VIEW.layer("legendCard",{id:"radiance:682",order:60,file:"legacy/radiance.js",note:""},_lc=>function(s){if(G&&G[s])G[s].lctx=null;return _lc(s);});
   RULES.layer("startTurn",{id:"radiance:683",order:20,file:"legacy/radiance.js",note:""},_st=>async function(s){if(G&&G[s]){G[s].lctx=null;if(G[s].neeko)G[s].neeko.ready=true;}return _st(s);});
   RULES.layer("XH.aiTurn",{id:"radiance:684",order:70,file:"legacy/radiance.js",note:""},_ai=>async()=>{G.O.lctx=null;await _ai();G.O.lctx=null;const s="O";const L=neekoActs(s);for(let i=0;i<L.length;i++){const N=neekoOn(s);if(!N)break;const a=L[i];G[s].lctx="n";const ok=a.can(s)&&(a.noExhaust||N.ready)&&a.ai&&a.ai(s)&&canPay(s,actCost(a,s),false);G[s].lctx=null;if(ok){await neekoAct(s,i);await wait(250);}}});
   RULES.layer("XH.beginning",{id:"radiance:685",order:60,file:"legacy/radiance.js",note:""},_bg=>async s=>{await _bg(s);const N=neekoOn(s);if(N&&LEGS[N.k].beginning){G[s].lctx="n";try{await LEGS[N.k].beginning(s);}finally{G[s].lctx=null;}}});
   VIEW.layer("newGame",{id:"radiance:686",order:20,file:"legacy/radiance.js",note:""},_ng=>function(pk,ok){const r=_ng(pk,ok);if(G){instLeg(G.P);instLeg(G.O);}return r;});
   VIEW.layer("render",{id:"radiance:687",order:120,file:"legacy/radiance.js",note:""},_r=>function(){if(G&&G.P){instLeg(G.P);instLeg(G.O);G.P.lctx=null;G.O.lctx=null;}_r();});
})();

// Watchful Curator : les équipements de son contrôleur ont Deflect
(function(){
  const curated=(r,s)=>r&&r.s!==s&&unitsOf(r.s).some(u=>u.k==="r037");
   RULES.layer("chooseGear",{id:"radiance:693",order:10,file:"legacy/radiance.js",note:""},_cg=>async function(s,filter,title,optional=true){
    const ok=canPay(s,{e:0,p:{A:1}},false);
    const r=await _cg(s,x=>filter(x)&&(!curated(x,s)||ok),title,optional);
    if(r&&curated(r,s)){if(!(await pay(s,{e:0,p:{A:1}},false,"Deflect (Watchful Curator)")))return null;}
    return r;});
})();

// Blade of the Exile : Équiper en payant 1 Puissance OU en épuisant une unité alliée
(function(){
   RULES.layer("equipCostOf",{id:"radiance:702",order:20,file:"legacy/radiance.js",note:""},_ec=>function(gk,s,t){const r=_ec(gk,s,t);if(gk==="r150"&&G&&G[s]&&!canPay(s,r,false)&&unitsOf(s).some(u=>u.ready))return {e:0,p:{}};return r;});
   RULES.layer("equipFrom",{id:"radiance:703",order:10,file:"legacy/radiance.js",note:""},_ef=>async function(s,r,t,o={}){
    if(r.k!=="r150"||o.free)return _ef(s,r,t,o);
    const canP=canPay(s,{e:0,p:{A:1}},false),canX=unitsOf(s).some(u=>u.ready);
    if(!canP&&!canX)return false;
    const m=canP&&canX?await chooseOpt(s,{title:"Blade of the Exile",body:"Coût d'Équiper ?",options:[{label:"Recycler 1 rune",value:"p"},{label:"Épuiser une unité alliée",value:"x"}],ai:o=>unitsOf(s).some(u=>u.ready&&!atBF(u)&&u!==t)?"x":"p"}):(canP?"p":"x");
    if(!m)return false;
    if(m==="x"){const u=await pickFriend(s,"Blade of the Exile (coût) : épuise une unité alliée.",x=>x.ready,c=>weakestOf(c.filter(x=>x!==t))||weakestOf(c));if(!u)return false;u.ready=false;return _ef(s,r,t,{...o,free:true});}
    const sv=C.r150.eqCost;C.r150.eqCost={e:0,p:{A:1}};try{return await _ef(s,r,t,o);}finally{C.r150.eqCost=sv;}});
})();

// Bushwhack Trap : une carte cachée supplémentaire sur ce champ
(function(){
  const trapOK=(s,b)=>G.bfs[b].ctrl===s&&gearOf(s).some(g=>g.k==="r108"&&g.bf===b);
  async function hide2(s,k,b,idx){const bf=G.bfs[b];const first=bf.hidden;bf.hidden=null;try{await hideCard(s,k,b,idx);}finally{bf.hidden2=bf.hidden;bf.hidden=first;}render();}
  const promote=()=>{if(!G||!G.bfs)return;G.bfs.forEach(bf=>{if(!bf.hidden&&bf.hidden2){bf.hidden=bf.hidden2;bf.hidden2=null;}});};
   RULES.layer("playOptionsS",{id:"radiance:718",order:70,file:"legacy/radiance.js",note:""},_po=>function(s,k,src){const o=_po(s,k,src);const c=C[k];
    if(c&&c.hidden&&mainOK(s)&&src.from!=="hidden"&&canPay(s,XH.hideCost(s),false))G.bfs.forEach((bf,i)=>{if(bf.hidden&&!bf.hidden2&&trapOK(s,i))o.push({label:`Cacher une 2ᵉ carte sur ${bf.name} (Bushwhack Trap) (${isFree(XH.hideCost(s))?"gratuit":costLabel(XH.hideCost(s)).replace("0 énergie + ","")})`,go:()=>hide2(s,k,i,src.idx)});});
    return o;});
   RULES.layer("normCtrl",{id:"radiance:721",order:10,file:"legacy/radiance.js",note:""},_nc=>function(){_nc();promote();G.bfs.forEach(bf=>{const h=bf.hidden2;if(h&&bf.ctrl!==h.owner){G[h.owner].trash.push(h.k);bf.hidden2=null;log(`${SAY(h.owner,"Tu perds","L'adversaire perd")} sa 2ᵉ carte cachée sur ${bf.name}.`,h.owner);}});});
   VIEW.layer("render",{id:"radiance:722",order:130,file:"legacy/radiance.js",note:""},_r=>function(){promote();_r();if(!G||!G.P)return;
    document.querySelectorAll("#bfs section.bf").forEach((sec,i)=>{const h=G.bfs[i].hidden2;let el=sec.querySelector(".rhid2");if(!h){if(el)el.remove();return;}
      if(!el){el=document.createElement("button");el.className="facedown rhid2";const a=sec.querySelector(".facedown:not(.rhid2)")||sec.querySelector(".bfhead");a.after(el);}
      el.classList.toggle("mine",h.owner==="P");el.dataset.hid2=i;el.innerHTML=`<span class="cardback"></span><span><b>${h.owner==="P"?"Ta 2ᵉ carte cachée : "+nm(h.k):"2ᵉ carte cachée de l'adversaire"}</b>${h.owner==="P"&&canFlip({...G.bfs[i],hidden:h},"P")?"<br>Clique pour la jouer gratuitement.":""}</span>`;});});
  async function flip2(s,b){const bf=G.bfs[b];if(!bf||!bf.hidden2||bf.hidden2.owner!==s)return;const t=bf.hidden;bf.hidden=bf.hidden2;bf.hidden2=t;if(s==="P")return clickHidden(b);if(canFlip(bf,s)&&reactOK(s))await playCard(s,bf.hidden.k,{from:"hidden",bf:b});}
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-hid2]");if(!t)return;e.stopPropagation();const b=+t.dataset.hid2;const h=G.bfs[b].hidden2;if(!h||h.owner!=="P"){toast("Carte cachée de l'adversaire.");return;}
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"flip2",b});return;}flip2("P",b);},true);
   VIEW.layer("execGuestAction",{id:"radiance:729",order:90,file:"legacy/radiance.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="flip2")return await flip2("O",cmd.b);if(cmd&&cmd.cmd==="mvic"){const u=unitsOf("O").find(x=>x.uid===cmd.uid);if(u)u.mordeVic=cmd.v;return true;}return _ex(cmd,w);});
   VIEW.layer("guestView",{id:"radiance:730",order:10,file:"legacy/radiance.js",note:""},_gv=>function(){const g=_gv();(g.bfs||[]).forEach(bf=>{if(bf.hidden2){bf.hidden2.owner=bf.hidden2.owner==="P"?"O":"P";if(bf.hidden2.owner==="O")bf.hidden2.k="back";}});return g;});
  // bot : 2ᵉ carte cachée
   RULES.layer("XH.aiTurn",{id:"radiance:732",order:80,file:"legacy/radiance.js",note:"bot : 2ᵉ carte cachée"},_ai=>async()=>{await _ai();const s="O";for(let b=0;b<G.bfs.length;b++){const bf=G.bfs[b];if(!bf.hidden||bf.hidden2||!trapOK(s,b)||!canPay(s,XH.hideCost(s),false))continue;const k=HIDE_PRIO.find(x=>G[s].hand.includes(x)&&C[x].hidden)||G[s].hand.find(x=>C[x].hidden);if(k)await hide2(s,k,b);}});
  // Evelynn, In Control : une 2ᵉ carte cachée compte aussi
  const f=FX.r109;if(f){const oh=f.onHold;f.onHold=async(u,s,b)=>{const bf=G.bfs[b];if(!(bf.hidden&&bf.hidden.owner===s)&&bf.hidden2&&bf.hidden2.owner===s&&!G.over){G[s].score++;log(`Evelynn, In Control : carte face cachée ici, ${SAY(s,"tu marques","l'adversaire marque")} 1 point.`,s);checkWin();return;}return oh(u,s,b);};}
})();

// Mordekaiser, Twice Slain : choix de l'unité sacrifiée (bouton sur l'unité)
(function(){
   VIEW.layer("unitHTML",{id:"radiance:739",order:80,file:"legacy/radiance.js",note:""},_uh=>function(u){let h=_uh(u);if(u.k!=="r020"||u.owner!=="P"||!G)return h;const o=unitsOf("P").filter(x=>x!==u);const v=u.mordeVic===0?"aucune":(o.find(x=>x.uid===u.mordeVic)?nm(o.find(x=>x.uid===u.mordeVic).k):"la plus faible");
    return h.replace(/<\/div>$/,`<span class="ubtn" data-mvic="${u.uid}">Si je meurs, sacrifier : ${v}</span></div>`);});
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-mvic]");if(!t)return;e.stopPropagation();const u=allUnits().find(x=>x.uid===+t.dataset.mvic);if(!u)return;
    const o=unitsOf("P").filter(x=>x!==u).map(x=>x.uid);const seq=[undefined,...o,0];const i=seq.indexOf(u.mordeVic);const v=seq[(i+1)%seq.length];u.mordeVic=v;
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"mvic",uid:u.uid,v});}render();},true);
})();

// Hexplosive Minefield : le champ des Bombs est choisi en fin de tour
async function placeMine(s){const n=G[s].mineEOT;if(!n)return;const b=await chooseBF(s,{prompt:`Hexplosive Minefield : sur quel champ poser ${n} Bomb(s) ?`,filter:()=>true,ai:c=>[...c].sort((x,y)=>rUnitsHere(y,ENEMY(s)).length-rUnitsHere(x,ENEMY(s)).length)[0]});if(b==null)return;G[s].mineEOT=0;for(let i=0;i<n;i++)addBomb(s,b);log(`Hexplosive Minefield : ${n} Bomb(s) sur ${G.bfs[b].name}.`,s);render();}
(function(){
   RULES.layer("playerEndTurn",{id:"radiance:749",order:20,file:"legacy/radiance.js",note:""},_pe=>async function(){if(!(NET.on&&NET.role==="guest")&&G&&G.P.mineEOT&&mainOK()&&!G.choose&&!G.pay)await placeMine("P");return _pe();});
   VIEW.layer("execGuestAction",{id:"radiance:750",order:100,file:"legacy/radiance.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="end"&&G.O.mineEOT&&mainOK("O"))await placeMine("O");return _ex(cmd,w);});
})();

// =====================================================================
// Errata officiels (Origins, Spiritforged, Unleashed, Vendetta)
// =====================================================================
// Dragon's Rage : « Déplace une unité ennemie. Ensuite, choisis une autre unité ennemie à sa destination » (seulement si elle a bougé)
if(FX.o258) FX.o258.run=async(s,T)=>{const u=T[0];if(!locate(u.uid))return;const from=bfOf(u);
  const opts=[...G.bfs.map((b,i)=>({label:b.name,value:i})).filter(o=>o.value!==from),...(from>=0?[{label:"Sa base",value:-1}]:[])];
  const dest=await chooseOpt(s,{title:"Dragon's Rage",body:`Où déplacer ${nm(u.k)} ?`,options:opts,ai:o=>{const sc=v=>(v>=0?G.bfs[v].units:G[u.owner].base).filter(x=>x.owner!==s&&x!==u).reduce((n,x)=>Math.max(n,might(x)),0);return [...o].sort((a,b)=>sc(b.value)-sc(a.value))[0].value;}});
  if(dest==null)return;await moveFx(s,u,dest,"Dragon's Rage",{combat:false});if(bfOf(u)!==dest&&!(dest<0&&bfOf(u)<0))return;
  const t=await chooseUnit(s,{prompt:"Dragon's Rage : choisis une autre unité ennemie au même endroit.",filter:x=>x.owner!==s&&x!==u&&bfOf(x)===bfOf(u)&&(bfOf(x)>=0||G[x.owner].base.includes(x)&&G[u.owner].base.includes(u)),ai:c=>strongestOf(c)});
  if(t){const a=might(u),b=might(t);spellDamage(t,a);spellDamage(u,b);log(`Dragon's Rage : ${nm(u.k)} et ${nm(t.k)} s'infligent leurs Might.`,s);checkDeaths();}
  normCtrl();if(dest>=0&&!G.combat&&locate(u.uid))await maybeCombat(dest,u.owner);};
// Diana, Lunari : quand un combat commence ici, payer 1 énergie : Predict, puis révéler la carte du dessus ; si c'est un sort, la piocher
(function(){RULES.layer("XH.attack",{id:"radiance:765",order:60,file:"legacy/radiance.js",note:"Diana, Lunari : quand un combat commence ici, payer 1 énergie : Predict, puis révéler la carte du de"},_at=>async(att,b,A,D)=>{
  for(const u of [...G.bfs[b].units].filter(x=>x.k==="u079")){const s=u.owner;if(!canPay(s,{e:1,p:{}},false))continue;
    if(!(await payMaybe(s,{e:1,p:{}},"Diana, Lunari","Payer 1 énergie : Predict, puis révéler la carte du dessus (pioche-la si c'est un sort) ?",true)))continue;
    await predict(s,1,"Diana, Lunari");const k=G[s].deck[0];if(!k)continue;
    if(C[k].type==="spell"){G[s].hand.push(G[s].deck.shift());log(`Diana, Lunari révèle ${nm(k)} (sort) : ${SAY(s,"tu la pioches","l'adversaire la pioche")}.`,s);}else log(`Diana, Lunari révèle ${nm(k)}.`,s);}
  return _at(att,b,A,D);});})();
// Honeyfruit : Réaction, épuiser : +1 Puissance (niveau 6 : +1 énergie et +1 Puissance)
(function(){if(!C.u049)return;Object.defineProperty(ADD_GEAR,"u049",{get(){const s=G&&G._srcSide;return s&&typeof lvl==="function"&&lvl(s,6)?{e:1,X:1}:{X:1};},enumerable:true,configurable:true});
  RULES.layer("addSources",{id:"radiance:773",order:10,file:"legacy/radiance.js",note:""},_as=>function(s){if(G)G._srcSide=s;return _as(s);});
  RULES.layer("useSource",{id:"radiance:774",order:30,file:"legacy/radiance.js",note:""},_us=>function(s,g){if(G)G._srcSide=s;return _us(s,g);});})();

// --- Durand Memorial (champ de bataille) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Durand Memorial : Tank seulement pour ce combat
(function(){RULES.layer("resolveCombat",{id:"regles:100",order:80,file:"legacy/radiance.js",note:"Durand Memorial : Tank seulement pour ce combat"},_rc=>async function(){try{return await _rc.apply(this,arguments);}finally{if(G&&G.P)allUnits().forEach(u=>{if(u.tmp&&u.tmp.durTank){u.tmp.tank=false;delete u.tmp.durTank;}});}});})();
// --- Ahri, Confident (r038) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Ahri, Confident (q/12945, q/13112) : +1 pour chaque réduction de Might qui a RÉELLEMENT lieu (une unité déjà à son minimum ne compte pas)
RULES.layer("reduceMight",{id:"regles:132",order:10,file:"legacy/radiance.js",note:"Ahri, Confident (q/12945, q/13112) : +1 pour chaque réduction de Might qui a RÉELLEMENT lieu (une un"},()=>function(s,t,n,label){if(!t||!locate(t.uid)||n<=0)return;const before=might(t);t.mods.push(-n);log(`${label?label+" : ":""}${nm(t.k)} −${n} Might ce tour-ci.`,s);
  if(t.owner!==s&&might(t)<before){const b=bfOf(t);for(const a of ctrlUnits(s,"r038"))if(bfOf(a)===b&&b>=0){a.mods.push(1);log("Ahri, Confident +1 Might.",s);}}});
// --- Dockside Lock-Up (r136) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Dockside Lock-Up (q/13016) : la carte bannie se joue dans ta base OU sur un champ de bataille que tu contrôles, au choix
(function(){RULES.layer("playFree",{id:"regles:135",order:10,file:"legacy/radiance.js",note:"Dockside Lock-Up (q/13016) : la carte bannie se joue dans ta base OU sur un champ de bataille que tu"},_pf=>async function(s,k,label,opt={}){if(label==="Dockside Lock-Up"&&C[k]&&C[k].type==="unit"&&(opt.where==null||opt.where===-1)){
    const ctl=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);if(ctl.length){const w=await chooseOpt(s,{title:"Dockside Lock-Up",body:`Où jouer ${nm(k)} ?`,options:[{label:"Dans ta base",value:-1}].concat(ctl.map(i=>({label:G.bfs[i].name,value:i}))),ai:o=>o[0].value});opt={...opt,where:w==null?-1:w};}}
  return _pf.call(this,s,k,label,opt);});})();
