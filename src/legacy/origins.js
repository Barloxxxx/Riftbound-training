
// =====================================================================
// Extension Origins : cartes, légendes, champs de bataille et moteur d'effets génériques
// (données officielles en anglais : ODATA, généré depuis riftboundfrance.fr)
// =====================================================================
const DOMKEY={Fury:"F",Calm:"Ca",Mind:"M",Body:"B",Chaos:"Ch",Order:"Or"};
const SAY=(s,a,b)=>s==="P"?a:b;          // phrase côté joueur / côté adversaire
const mighty=u=>might(u)>=5;
const hereUnits=u=>{const b=bfOf(u);return b>=0?G.bfs[b].units:G[u.owner].base;};
const isDefending=u=>!!G.combat&&bfOf(u)===G.combat.b&&u.owner!==G.combat.att;
const inCombat=u=>!!G.combat&&!G.combat.sd&&bfOf(u)===G.combat.b; // un showdown sans combat n'est pas un combat
const hasTag=(k,t)=>(C[k].tags||[]).includes(t);

function cleanText(t){
  if(!t) return "";
  return t.replace(/:rb_might:/g,"Might").replace(/:rb_rune_rainbow:/g,"[A]").replace(/:rb_exhaust:/g,"[↷]")
    .replace(/:rb_energy_(\d+):/g,typeof isEN==="function"&&isEN()?"[$1]":"$1 énergie").replace(/:rb_rune_(\w+):/g,(m,d)=>"["+d[0].toUpperCase()+d.slice(1)+"]")
    .replace(/\\u0026gt;/g,"").replace(/&#x27;/g,"'").replace(/\)(?=[A-Z\[])/g,") ");
}

// ---------- Petites briques d'effets ----------
function addToken(s,k,where=-1,ready=false){const u=mkUnit(k,s,ready);(where>=0?G.bfs[where].units:G[s].base).push(u);return u;}
function recruits(s,n,where=-1,label=""){for(let i=0;i<n;i++)addToken(s,"recruit",where);log(`${label?label+" : ":""}${n} jeton(s) Recruit 1 Might ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
function drawN(s,n,label){for(let i=0;i<n;i++)draw(s,true);log(`${label?label+" : ":""}${SAY(s,"tu pioches","l'adversaire pioche")} ${n}.`,s,`${label?label+" : ":""}${SAY(s,"l'adversaire pioche","tu pioches")} ${n}.`);}
function channelN(s,n,label,ready){let k=0;for(let i=0;i<n;i++){if(G[s].runeDeck.length){channelExhausted(s);if(ready)G[s].runes[G[s].runes.length-1].ready=true;k++;}}if(k)log(`${label?label+" : ":""}${SAY(s,"tu canalises","l'adversaire canalise")} ${k} rune(s) ${ready?"prête(s)":"épuisée(s)"}.`,s);return k;}
function buffUnit(u,label){if(C[u.k].multiBuff)u.buff++;else if(!u.buff)u.buff=1;else return false;log(`${label?label+" : ":""}${nm(u.k)} reçoit un buff (+1 Might).`,u.owner);return true;}
function spendBuff(u){if(!u.buff)return false;u.buff--;return true;}
function stunBy(s,u){
  u.stun=true;
  if(u.owner!==s){
    unitsOf(s).filter(x=>x.k==="o059").forEach(x=>{x.ready=true;x.mods.push(1);log("Eclipse Herald se redresse et gagne +1 Might.",s);});
    if(hasLeg(s,"leona")&&!G[s].leonaThis){G[s].leonaThis=true;setTimeout(()=>{G[s].leonaThis=false;},0);const t=strongestOf(unitsOf(s).filter(x=>!x.buff));if(t)buffUnit(t,"Légende Leona");}
  }
}
function fight(a,b,label){const x=might(a),y=might(b);spellDamage(b,x);spellDamage(a,y);log(`${label} : ${nm(a.k)} (${x}) et ${nm(b.k)} (${y}) s'infligent leurs dégâts.`,"S");}
async function discardN(s,n,label){
  const pe=G.discEv;G.discEv=new Set();try{
  for(let i=0;i<n&&G[s].hand.length;i++){
    const H=G[s].hand;
    const j=await chooseOpt(s,{title:label||"Défausser",body:`Défausse 1 carte (${i+1}/${n}).`,options:H.map((k,x)=>({label:nm(k),value:x})),ai:o=>o.map(x=>x.value).sort((a,b)=>C[H[a]].e-C[H[b]].e)[0]});
    await discardCard(s,j==null?0:j,label);
  }
  }finally{G.discEv=pe;}
}
async function discardCard(s,i,label){
  const S=G[s]; const k=S.hand.splice(i,1)[0]; if(!k) return; S.trash.push(k); S.discarded=true;
  log(`${label?label+" : ":""}${SAY(s,"tu défausses "+nm(k),"l'adversaire défausse "+nm(k))}.`,s);
  if(!(G.discEv&&G.discEv.has(s))){if(G.discEv)G.discEv.add(s);unitsOf(s).filter(u=>u.k==="o202").forEach(u=>{u.ready=true;u.mods.push(1);log("Jinx, Rebel se redresse et gagne +1 Might.",s);});} // une seule fois par défausse (même de plusieurs cartes)
  if(k==="o006"&&canPay(s,{e:0,p:{F:1}},false)){
    const y=await chooseOpt(s,{title:"Flame Chompers",body:"Payer 1 Furie pour la jouer depuis la défausse ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});
    if(y&&await pay(s,{e:0,p:{F:1}},false,"Flame Chompers")){S.trash.splice(S.trash.lastIndexOf(k),1);log("Flame Chompers surgit de la défausse !",s);await putUnit(s,k);}
  }
}
async function chooseTrashUnit(s,filter,title){
  const T=G[s].trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"&&(!filter||filter(k)));
  if(!T.length) return null;
  const i=await chooseOpt(s,{title,body:"Choisis une unité de ta défausse.",options:T.map(([k,i])=>({label:`${nm(k)} (${C[k].e} énergie, ${C[k].might} Might)`,value:i})).concat([{label:"Aucune",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[G[s].trash[b.value]].might-C[G[s].trash[a.value]].might)[0]?.value??-1});
  return i==null||i<0?null:i;
}
async function vision(s,label){
  const S=G[s]; if(!S.deck.length) return; const k=S.deck[0];
  const y=await chooseOpt(s,{title:label||"Vision",body:`Dessus de ton deck : <b>${nm(k)}</b>. Le recycler sous le deck ?`,options:[{label:"Le garder",value:false},{label:"Le recycler",value:true}],ai:()=>C[k].e>=7});
  if(y){S.deck.push(S.deck.shift());log(`${label||"Vision"} : ${SAY(s,"tu recycles le dessus de ton deck","l'adversaire recycle le dessus de son deck")}.`,s);}
}
function killHypM(u,n){return killHyp(u,n+vg(u));}
const enemyAtBF=s=>unitsOf(ENEMY(s)).filter(atBF);
function bestKill(s,n,pool){const t=strongestOf(noDeflect(pool||enemyAtBF(s),s).filter(u=>need(u)<=n+vg(u)));return t?[t]:null;}

// ---------- Fabriques de sorts ----------
const SP={
  dmg:(n,o={})=>({tg:[{who:o.who||"any",at:o.at===undefined?"bf":o.at,prompt:o.prompt||`Choisis une unité (${n} dégâts).`}],
    run:async(s,T,ctx)=>{const u=T[0];const alive=()=>!!locate(u.uid);spellDamage(u,n);if(o.then)await o.then(s,T,ctx,alive);},
    hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],n):{}, aiMain:o.noAI?null:s=>bestKill(s,n,o.at===null?unitsOf(ENEMY(s)):null)}),
  pump:(n,o={})=>({tg:[{who:o.who||"friendly",prompt:o.prompt||`Choisis une unité (+${n} Might ce tour-ci).`}],
    run:async(s,T)=>{T[0].mods.push(n);log(`${nm(T[0].k)} +${n} Might ce tour-ci.`,s);if(o.draw)drawN(s,o.draw);if(o.then)await o.then(s,T);},hyp:(s,T)=>({plus:{[T[0].uid]:n}})}),
  debuff:(n,o={})=>({tg:[{who:o.who||"enemy",prompt:o.prompt||`Choisis une unité (−${n} Might ce tour-ci, minimum 1).`}],
    run:async(s,T)=>{if(locate(T[0].uid))minus1(T[0],n);log(`${nm(T[0].k)} −${n} Might ce tour-ci (minimum 1).`,s);if(o.draw)drawN(s,o.draw);},hyp:(s,T)=>({plus:{[T[0].uid]:-n}})}),
  stun:(o={})=>({tg:[{who:o.who||"enemy",at:o.at,prompt:o.prompt||"Choisis une unité à étourdir."}],run:async(s,T)=>{stunBy(s,T[0]);log(`${nm(T[0].k)} est étourdie ce tour-ci.`,s);},hyp:(s,T)=>({stun:new Set([T[0].uid])})}),
  kill:(o={})=>({tg:[{who:o.who||"enemy",at:o.at,prompt:o.prompt||"Choisis une unité à tuer."}],run:async(s,T)=>{kill(T[0]);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),
    aiMain:s=>{const t=strongestOf(noDeflect(o.at==="bf"?enemyAtBF(s):unitsOf(ENEMY(s)),s).filter(u=>might(u)>=4||C[u.k].e>=4));return t?[t]:null;}}),
  bounce:(o={})=>({tg:[{who:o.who||"any",at:o.at,prompt:o.prompt||"Choisis une unité à renvoyer en main.",filter:o.filter}],run:async(s,T)=>{bounce(T[0]);},hyp:(s,T)=>({remove:new Set([T[0].uid])})}),
  draw:(n,o={})=>({run:async(s,T,ctx)=>{if(o.pre)await o.pre(s,ctx);drawN(s,n,o.label);},aiMain:s=>G[s].hand.length<=4?[]:null}),
};
// tgFilter ne connaît pas "filter" : on l'ajoute
(function(){RULES.layer("tgFilter",{id:"origins:85",order:10,file:"legacy/origins.js",note:"tgFilter ne connaît pas \"filter\" : on l'ajoute"},_tg=>function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&(!spec.filter||spec.filter(u,s));});})();

// ---------- Définitions des cartes Origins ----------
// clé = "o"+numéro ; f = mots-clés / propriétés ; x = effets (FX)
const ODEF={
  // ===== FURY =====
  "001":{f:{acc:"F"}},
  "003":{f:{assaultKw:2},x:{onPlay:async(u,s)=>{await discardN(s,1,"Chemtech Enforcer");}}},
  "006":{f:{}},
  "010":{f:{acc:"F"}},
  "011":{f:{}},
  "015":{f:{}},
  "016":{f:{},x:{onPlay:async(u,s)=>{if(G[s].played<1)return;const t=await chooseUnit(s,{prompt:"Dangerous Duo (Legion) : choisis une unité qui gagne +2 Might ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s))});if(t){t.mods.push(2);log(`${nm(t.k)} +2 Might ce tour-ci.`,s);}}}},
  "018":{f:{}},
  "019":{f:{}},
  "020":{f:{},x:{onPlay:async(u,s)=>{if(G[s].played<1)return;await discardN(s,2,"Scrapyard Champion");drawN(s,2,"Scrapyard Champion");}}},
  "028":{f:{mightFn:u=>G[u.owner].score}},
  "030":{f:{acc:"F",assaultKw:2},x:{onPlay:async(u,s)=>{await discardN(s,2,"Jinx, Demolitionist");}}},
  "031":{f:{},x:{onPlay:async(u,s)=>{G[s].spellDisc=5;log("Raging Firebrand : ton prochain sort ce tour-ci coûte 5 énergie de moins.",s);}}},
  "035":{f:{assaultKw:3,entersReady:s=>G.bfs.some(b=>b.ctrl===ENEMY(s))},x:{onConquer:async(u,s)=>{if(!canPay(s,{e:1,p:{}},false))return;const y=await chooseOpt(s,{title:"Vayne, Hunter",body:"Payer 1 énergie pour la renvoyer dans ta main ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>false});if(y&&await pay(s,{e:1,p:{}},false,"Vayne"))bounce(u);}}},
  "036":{f:{ganking:true},x:{acts:[{label:"Recycler 1 carte de la défausse : +1 Might",can:(u,s)=>G[s].trash.length>0,run:async(u,s)=>{const S=G[s];S.deck.push(S.trash.shift());u.mods.push(1);log("Vi, Destructive : 1 carte recyclée, +1 Might ce tour-ci.",s);}}]}},
  "038":{f:{},x:{onPlay:async(u,s)=>{const n=unitsOf(s).filter(mighty).length;if(n)drawN(s,n,"Kadregrin");}}},
  "041":{f:{deflect:true,deflectN:2},x:{onAttack:async(u,s,b)=>{for(let i=0;i<5;i++){const t=await chooseUnit(s,{prompt:`Volibear, Furious : 1 dégât sur une unité ennemie ici (${i+1}/5).`,filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>c.sort((a,b2)=>need(a)-need(b2))[0]});if(!t)break;spellDamage(t,1);}checkDeaths();}}},
  // ===== CALM =====
  "044":{f:{extraCost:{Ca:1},extraLabel:"Payer 1 Calme de plus : pioche 1"},x:{onPlay:async(u,s,ctx)=>{if(ctx.extra)drawN(s,1,"Clockwork Keeper");}}},
  "046":{f:{speed:"reaction"},x:{tg:[{who:"friendly",prompt:"En Garde : choisis une unité alliée."}],run:async(s,T)=>{const u=T[0];const alone=hereUnits(u).filter(x=>x.owner===s).length===1;u.mods.push(alone?2:1);log(`${nm(u.k)} +${alone?2:1} Might ce tour-ci.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:hereUnits(T[0]).filter(x=>x.owner===s).length===1?2:1}})}},
  "047":{f:{speed:"action"},x:{run:async(s)=>{drawN(s,1,"Find Your Center");channelN(s,1,"Find Your Center");},aiMain:s=>[]}},
  "048":{f:{speed:"reaction",preCost:/* coût additionnel facultatif choisi en jouant le sort ; le bot épuise de préférence une unité déjà sur un champ, sans Ganking */async(s,check)=>{if(check)return true;G[s].medit=false;if(!unitsOf(s).some(u=>u.ready))return true;
    const t=await chooseUnit(s,{prompt:"Meditation (coût additionnel facultatif) : épuiser une unité alliée prête pour piocher 2 ? (Annuler = piocher 1)",filter:u=>u.owner===s&&u.ready,optional:true,noChoose:true,
      ai:cc=>{const idle=cc.filter(u=>bfOf(u)>=0&&!hasGank(u));if(idle.length)return weakestOf(idle);return G.active!==s?weakestOf(cc):null;}});
    if(t){t.ready=false;G[s].medit=true;log(`Meditation : ${nm(t.k)} est épuisée (coût additionnel).`,s);}return true;}},x:{run:async s=>{const n=G[s].medit?2:1;G[s].medit=false;drawN(s,n,"Meditation");},aiMain:s=>G[s].hand.length<=3?[]:null}},
  "049":{f:{}},
  "050":{f:{speed:"action"},x:SP.stun({who:"any"})},
  "051":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Solari Shieldbearer : choisis une unité à étourdir.",filter:x=>x!==u,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "052":{f:{shield:1}},
  "053":{f:{speed:"action",hidden:true},x:{tg:[{who:"friendly",prompt:"Stand United : choisis une unité alliée à buffer."}],run:async(s,T)=>{buffUnit(T[0],"Stand United");G[s].buffBonus=true;log("Stand United : les buffs donnent +1 Might de plus à tes unités ce tour-ci.",s);},hyp:(s,T)=>({plus:{[T[0].uid]:T[0].buff?1:2}})}},
  "054":{f:{shield:1,tank:true}},
  "055":{f:{}},
  "057":{f:{speed:"action",hidden:true},x:{tg:[{who:"any",prompt:"Block : choisis une unité (Shield 3 et Tank ce tour-ci)."}],run:async(s,T)=>{T[0].tmp.shield=(T[0].tmp.shield||0)+3;T[0].tmp.tank=true;log(`${nm(T[0].k)} gagne Shield 3 et Tank ce tour-ci.`,s);},hyp:(s,T)=>isDefending(T[0])?{plus:{[T[0].uid]:3}}:{}}},
  "059":{f:{}},
  "061":{f:{},x:{onPlay:async(u,s)=>{if(unitsOf(s).some(x=>x!==u&&hasTag(x.k,"Poro"))){buffUnit(u,"Poro Herder");drawN(s,1,"Poro Herder");}}}},
  "062":{f:{},x:{run:async(s)=>{const S=G[s];const top=S.deck.splice(0,5);const ok=top.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit");
      const i=ok.length?await chooseOpt(s,{title:"Reinforce",body:`Dessus du deck : ${top.map(nm).join(", ")}. Choisis une unité à jouer (5 énergie de moins).`,options:ok.map(([k,i])=>({label:`${nm(k)} (${Math.max(0,C[k].e-5)} énergie)`,value:i})).concat([{label:"Aucune",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0]?.value??-1}):-1;
      let k=null;if(i>=0){k=top.splice(i,1)[0];}S.deck.push(...top);
      if(k){const c=costOf(k,s);const cost={e:Math.max(0,c.e-5),p:c.p};log(`Reinforce : ${nm(k)} est bannie.`,s);if(await pay(s,cost,false,nm(k))){log(`Reinforce : ${nm(k)} est jouée.`,s);await putUnit(s,k);afterPlayed(s,k);}else{(S.banished=S.banished||[]).push(k);}}},aiMain:s=>[]}},
  "064":{f:{speed:"counter"}},
  "065":{f:{}},
  "066":{f:{},x:{onHold:async(u,s)=>{if(G.over)return;G[s].score++;log(`Ahri, Alluring tient : ${SAY(s,"tu marques","l'adversaire marque")} 1 point de plus !`,s);checkWin();}}},
  "068":{f:{backline:true},x:{acts:[{label:"Épuiser : dégâts = sa Might à une unité sur un champ",can:(u,s)=>u.ready&&atBF(u)&&G.bfs.some(b=>b.units.length),run:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Caitlyn : choisis une unité sur un champ de bataille.",filter:x=>atBF(x)&&x!==u,optional:true,ai:c=>bestKill(s,might(u),c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))});if(!t)return;u.ready=false;spellDamage(t,might(u));checkDeaths();},ai:(u,s)=>u.ready&&atBF(u)&&enemyAtBF(s).length>0}]}},
  "069":{f:{speed:"action"},x:{tg:[{who:"friendly",prompt:"Last Stand : choisis une unité alliée (Might doublée, elle mourra au début de ton prochain tour)."}],run:async(s,T)=>{const u=T[0];if(!locate(u.uid))return;u.mods.push(Math.max(0,might(u)));u.lastStand=true;log(`${nm(u.k)} voit sa Might doublée ce tour-ci (Temporary).`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:might(T[0])}}),hypCost:2}},
  "071":{f:{},x:{run:async(s)=>{const e=ENEMY(s);const c=await chooseOpt(e,{title:"Party Favors",body:"L'adversaire joue Party Favors : choisis Cartes (chacun pioche 1) ou Runes (chacun canalise 1 rune épuisée).",options:[{label:"Cartes",value:"c"},{label:"Runes",value:"r"}],ai:()=>"r"});
      if(c==="c"){drawN(s,1,"Party Favors");drawN(e,1,"Party Favors");}else{channelN(s,1,"Party Favors");channelN(e,1,"Party Favors");}},aiMain:s=>[]}},
  "073":{f:{},x:{onEndTurn:(u,s)=>{if(G.active!==s||!atBF(u))return;let n=0;G[s].runes.forEach(r=>{if(!r.ready&&n<4){r.ready=true;n++;}});if(n)log(`Sona : ${n} rune(s) se redressent.`,s);}}},
  "074":{f:{shield:1,tank:true}},
  "075":{f:{acc:"Ca"},x:{dk:(u,s)=>{channelN(s,2,"Tasty Faefolk");drawN(s,1,"Tasty Faefolk");}}},
  "076":{f:{},x:{onAttack:async(u,s,b)=>{const t=await chooseUnit(s,{prompt:"Yasuo attaque : inflige des dégâts égaux à sa Might à une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>bestKill(s,might(u,true),c)?.[0]||strongestOf(c)});if(t){spellDamage(t,might(u,true));checkDeaths();}}}},
  "078":{f:{shield:1,multiBuff:true},x:{acts:[{label:"Épuiser : se buffer (+1)",can:(u,s)=>u.ready,run:async(u,s)=>{u.ready=false;buffUnit(u,"Lee Sin");},ai:(u,s)=>u.ready&&atBF(u)}]}},
  "079":{f:{entersReady:s=>G[ENEMY(s)].score>=5}},
  "082":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Whiteflame Protector : choisis une unité (+8 Might ce tour-ci).",filter:()=>true,ai:c=>u});if(t){t.mods.push(8);log(`${nm(t.k)} +8 Might ce tour-ci.`,s);}}}},
  // ===== MIND =====
  "083":{f:{speed:"reaction",hidden:true},x:SP.draw(2,{label:"Consult the Past"})},
  "084":{f:{}},
  "085":{f:{speed:"action"},x:SP.dmg(6)},
  "086":{f:{vision:true,shield:1}},
  "088":{f:{}},
  "091":{f:{}},
  "092":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Riptide Rex : 6 dégâts à une unité ennemie sur un champ de bataille.",filter:x=>x.owner!==s&&atBF(x),ai:c=>strongestOf(c)});if(t){spellDamage(t,6);checkDeaths();}}}},
  "094":{f:{speed:"action",hidden:true},x:{run:async(s,T,ctx)=>{const b=ctx.bf!=null?ctx.bf:-1;const u=addToken(s,"spriteTok",b,true);log(`Sprite Call : un Sprite 3 Might prêt (Temporary) arrive${b>=0?" sur "+G.bfs[b].name:""}.`,s);if(b>=0&&!G.combat)await maybeCombat(b,s);},hypAdd:()=>3,aiMain:s=>[]}},
  "097":{f:{hidden:true},x:{onPlay:async(u,s,ctx)=>{const t=await chooseUnit(s,{prompt:"Blastcone Fae : choisis une unité (−2 Might ce tour-ci).",filter:x=>!ctx.fromHidden||bfOf(x)===bfOf(u),optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(t){minus1(t,2);log(`${nm(t.k)} −2 Might ce tour-ci (minimum 1).`,s);}}}},
  "100":{f:{vision:true}},
  "102":{f:{speed:"action"},x:{tg:[{who:"friendly",prompt:"Portal Rescue : choisis une unité alliée à rejouer dans sa base."}],run:async(s,T)=>{const u=T[0];removeUnit(u);if(C[u.k].token)return;log(`Portal Rescue : ${nm(u.k)} est bannie puis rejouée.`,s);await putUnit(u.owner,u.k);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),hypCost:3}},
  "105":{f:{},x:{tg:[{who:"any",prompt:tl("Singularity : 1ʳᵉ unité (6 dégâts).","Singularity: 1st unit (6 damage).")}],run:async(s,T)=>{const L=T.slice(0,2);
    /* « jusqu'à 2 unités », n'importe lesquelles : la 2ᵉ est facultative */
    if(L.length<2){const t=await chooseUnit(s,{prompt:tl("Singularity : 2ᵉ unité (6 dégâts), facultative.","Singularity: 2nd unit (6 damage), optional."),skip:tl("Valider (1 seule unité)","Confirm (1 unit only)"),filter:x=>!L.includes(x),optional:true,ai:c=>noDeflect(c.filter(x=>x.owner!==s),s).sort((a,b)=>might(b)-might(a))[0]||null});if(t)L.push(t);}
    L.forEach(u=>{if(locate(u.uid))spellDamage(u,6);});},aiMain:s=>{const e=noDeflect(unitsOf(ENEMY(s)),s).sort((a,b)=>might(b)-might(a));return e.length>=2?[e[0],e[1]]:null;}}},
  "108":{f:{speed:"reaction"},x:{tg:[{who:"friendly",prompt:"Convergent Mutation : choisis l'unité qui grandit."},{who:"friendly",notSame:true,prompt:"Convergent Mutation : choisis l'unité de référence."}],run:async(s,T)=>{const d=might(T[1])-might(T[0]);if(d>0){T[0].mods.push(d);log(`${nm(T[0].k)} passe à ${might(T[0])} Might ce tour-ci.`,s);}},hyp:(s,T)=>({plus:{[T[0].uid]:Math.max(0,might(T[1])-might(T[0]))}})}},
  "114":{f:{},x:SP.draw(4,{label:"Progress Day"})},
  "116":{f:{acc:"M"}},
  "117":{f:{}},
  "118":{f:{}},
  "119":{f:{},x:{onAttack:async(u,s,b)=>{await ahriInq(u,s,b);},onDefend:async(u,s,b)=>{await ahriInq(u,s,b);}}},
  "123":{f:{},x:{run:async(s)=>{unitsOf(s).forEach(u=>u.ready=false);allUnits().filter(atBF).forEach(u=>spellDamage(u,12));},aiMain:s=>{const e=enemyAtBF(s).reduce((n,u)=>n+C[u.k].e,0),m=unitsOf(s).filter(atBF).reduce((n,u)=>n+C[u.k].e,0);return e>=m+8?[]:null;}}},
  // ===== BODY =====
  "125":{f:{}},
  "127":{f:{speed:"reaction"},x:{run:async(s)=>{if(!G.combat)return;G.bfs[G.combat.b].units.filter(u=>u.owner!==s).forEach(u=>spellDamage(u,2));},hyp:s=>{const d={};if(G.combat)G.bfs[G.combat.b].units.filter(u=>u.owner!==s).forEach(u=>d[u.uid]=2);return {dmg:d};}}},
  "129":{f:{speed:"action"},x:{run:async(s)=>{G[s].unitsReady=true;log("Confront : tes unités jouées ce tour-ci arrivent prêtes.",s);drawN(s,1,"Confront");},aiMain:s=>G[s].hand.some(k=>C[k].type==="unit"&&C[k].e<=readyE(s)-2)?[]:null}},
  "130":{f:{},x:{onAttack:async(u,s,b)=>{const t=await chooseUnit(s,{prompt:"Crackshot Corsair : 1 dégât à une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>c.sort((a,b2)=>need(a)-need(b2))[0]});if(t){spellDamage(t,1);checkDeaths();}}}},
  "131":{f:{},x:{onAttack:async(u,s,b)=>{if(G.bfs[b].units.some(x=>x.owner!==s&&x.ready)){u.mods.push(2);log("Dune Drake +2 Might.",s);}}}},
  "132":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"First Mate : choisis une autre unité à redresser.",filter:x=>x!==u&&!x.ready,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner===s))});if(t){t.ready=true;log(`${nm(t.k)} se redresse.`,s);}}}},
  "133":{f:{speed:"reaction"},x:{run:async(s)=>{allUnits().filter(atBF).forEach(u=>spellDamage(u,1));},hyp:s=>{const d={};if(G.combat)G.bfs[G.combat.b].units.forEach(u=>d[u.uid]=1);return {dmg:d};}}},
  "134":{f:{},x:{run:async(s)=>{if(!channelN(s,1,"Mobilize"))drawN(s,1,"Mobilize");},aiMain:s=>[]}},
  "135":{f:{hidden:true}},
  "137":{f:{tank:true},x:{onPlay:async(u,s)=>{channelN(s,1,"Stormclaw Ursine");}}},
  "138":{f:{},x:{run:async(s)=>{if(channelN(s,2,"Catalyst of Aeons")<2)drawN(s,1,"Catalyst of Aeons");},aiMain:s=>[]}},
  "139":{f:{}},
  "140":{f:{}},
  "141":{f:{},x:{onPlay:async(u,s)=>{for(let i=0;i<2;i++){const t=await chooseUnit(s,{prompt:`Kinkou Monk : choisis une autre unité alliée à buffer (${i+1}/2).`,filter:x=>x.owner===s&&x!==u&&(!x.buff||C[x.k].multiBuff),optional:true,ai:c=>strongestOf(c)});if(!t)break;buffUnit(t,"Kinkou Monk");}}}},
  "142":{f:{}},
  "144":{f:{speed:"reaction"},x:SP.draw(2,{label:"Spoils of War"})},
  "145":{f:{speed:"reaction"},x:{run:async(s)=>{G.noSpellDmg=true;log("Unyielding Spirit : plus aucun dégât de sort ou d'effet ce tour-ci.",s);}}},
  "147":{f:{},x:{onPlay:async(u,s)=>{const c=unitsOf(s).filter(x=>x!==u&&x.buff);if(!c.length)return;const t=await chooseUnit(s,{prompt:"Wildclaw Shaman : tu peux dépenser le buff d'une unité alliée pour la buffer et la redresser.",filter:x=>x.owner===s&&x!==u&&x.buff,optional:true,ai:cc=>cc[0]});if(t){spendBuff(t);buffUnit(u,"Wildclaw Shaman");u.ready=true;}}}},
  "148":{f:{},x:{onAttack:async(u,s,b)=>{G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,3));checkDeaths();}}},
  "149":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Carnivorous Snapvine : choisis une unité ennemie sur un champ de bataille (combat singulier).",filter:x=>x.owner!==s&&atBF(x),optional:true,ai:c=>c.filter(x=>might(x)<=6&&might(x)<6).sort((a,b)=>might(b)-might(a))[0]||null});if(t){fight(u,t,"Carnivorous Snapvine");checkDeaths();}}}},
  "151":{f:{acc:"B"}},
  "153":{f:{speed:"action"},x:{run:async(s)=>{for(const u of unitsOf(s))if(u.buff&&!u.ready){spendBuff(u);u.ready=true;}unitsOf(s).forEach(u=>buffUnit(u));log("Overt Operation : unités redressées et buffées.",s);},aiMain:s=>unitsOf(s).length>=3?[]:null}},
  "154":{f:{speed:"action"},x:SP.pump(7,{who:"any"})},
  "155":{f:{deflect:true},x:{onConquer:async(u,s)=>{const c=await chooseOpt(s,{title:"Qiyana",body:"Qiyana conquiert : pioche 1 ou canalise 1 rune épuisée ?",options:[{label:"Piocher 1",value:"d"},{label:"Canaliser 1 rune",value:"r"}],ai:()=>G[s].runes.length<8?"r":"d"});if(c==="d")drawN(s,1,"Qiyana");else channelN(s,1,"Qiyana");}}},
  "158":{f:{shield:3,tank:true}},
  "159":{f:{entersReady:()=>true},x:{onAttack:async(u,s,b)=>{G.bfs[b].units.filter(x=>x.owner!==s&&x.dmg>0).forEach(x=>{log(`Warwick achève ${nm(x.k)}.`,s);kill(x);});}}},
  "161":{f:{deflect:true}},
  "162":{f:{acc:"B",ganking:true}},
  "164":{f:{},x:{onPlay:async(u,s)=>{buffUnit(u,"Sett");},onConquer:async(u,s)=>{buffUnit(u,"Sett");},acts:[{label:"Dépenser son buff : +4 Might",can:u=>u.buff>0,run:async(u,s)=>{spendBuff(u);u.mods.push(4);log("Sett dépense son buff : +4 Might ce tour-ci.",s);},ai:u=>u.buff>0&&inCombat(u)}]}},
  // ===== CHAOS =====
  "165":{f:{},x:{onPlay:async(u,s)=>{const i=await chooseTrashUnit(s,null,"Cemetery Attendant : reprendre en main");if(i!=null){const k=G[s].trash.splice(i,1)[0];G[s].hand.push(k);log(`Cemetery Attendant : ${nm(k)} revient en main.`,s);}}}},
  "167":{f:{}},
  "169":{f:{speed:"reaction"},x:SP.bounce({at:"bf",filter:u=>might(u)<=3,prompt:"Gust : choisis une unité sur un champ de bataille avec 3 Might ou moins."})},
  "170":{f:{speed:"action"},x:{run:async(s)=>{const i=await chooseTrashUnit(s,null,"Morbid Return");if(i!=null){const k=G[s].trash.splice(i,1)[0];G[s].hand.push(k);log(`Morbid Return : ${nm(k)} revient en main.`,s);}},aiMain:s=>G[s].trash.some(k=>C[k].type==="unit"&&C[k].e>=4)?[]:null}},
  "171":{f:{vision:true}},
  "173":{f:{speed:"action"},x:{tg:[{who:"friendly",prompt:"Ride the Wind : choisis une unité alliée à déplacer et redresser."}],run:async(s,T)=>{const u=T[0];if(!locate(u.uid))return;const here=bfOf(u);const b=await chooseBF(s,{prompt:"Ride the Wind : où l'envoyer ? (Annuler = vers sa base)",filter:i=>i!==here,optional:here>=0,ai:c=>AIPICK&&c.includes(AIPICK.b)?AIPICK.b:c[0]});const dest=b==null?-1:b;
      if(dest!==here)await moveFx(s,u,dest,"Ride the Wind",{combat:false});readyU(u,s);if(dest>=0&&bfOf(u)===dest&&!G.combat)await maybeCombat(dest,u.owner);}}},
  "174":{f:{vision:true,openBF:true}},
  "175":{f:{}},
  "176":{f:{openBF:true}},
  "180":{f:{},x:{run:async(s)=>{const U=allUnits().filter(atBF),Gr=allGearRefs().filter(r=>r.kind!=="free");let mode=U.length?"u":"g";if(U.length&&Gr.length)mode=await chooseOpt(s,{title:"Fading Memories",body:"Donner Temporary à une unité sur un champ de bataille ou à un équipement ?",options:[{label:"Une unité",value:"u"},{label:"Un équipement",value:"g"}],ai:()=>"u"});
    if(mode==="u"&&U.length){const t=await chooseUnit(s,{prompt:"Fading Memories : choisis une unité sur un champ de bataille (Temporary).",filter:atBF,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){t.lastStand=true;log(`${nm(t.k)} devient Temporary : elle mourra au début du prochain tour de son contrôleur.`,s);}}
    else if(Gr.length){const r=await chooseGear(s,x=>x.kind!=="free","Fading Memories : donner Temporary à un équipement");if(r&&r.g){r.g.temp=true;log(`Fading Memories : ${nm(r.k)} devient Temporary.`,s);}}},aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&might(t)>=4?[]:null;}}},
  "185":{f:{}},
  "187":{f:{},x:{run:async(s)=>{for(const p of [ENEMY(s),s]){const t=await chooseUnit(p,{prompt:"Whirlwind : tu peux renvoyer une unité dans la main de son propriétaire.",filter:()=>true,optional:true,noChoose:true,ai:c=>strongestOf(c.filter(x=>x.owner!==p))});if(t)bounce(t);}},aiMain:s=>enemyAtBF(s).some(u=>C[u.k].e>=5)?[]:null}},
  "188":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Zaunite Bouncer : renvoie une autre unité d'un champ de bataille dans la main de son propriétaire.",filter:x=>x!==u&&atBF(x),ai:c=>strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t)bounce(t);}}},
  "189":{f:{ganking:true}},
  "190":{f:{},x:{dk:(u,s,lb)=>{if(lb==null||lb<0){log("Kog'Maw meurt hors d'un champ de bataille : pas de dégâts.",s);return;}const L=G.bfs[lb].units;[...L].forEach(x=>spellDamage(x,4));log("Kog'Maw : 4 dégâts à toutes les unités de son champ de bataille.",s);checkDeaths();}}},
  "191":{f:{tank:true},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Maddened Marauder : renvoie une unité d'un champ de bataille dans sa base.",filter:x=>atBF(x),ai:c=>strongestOf(c.filter(x=>x.owner!==s))||weakestOf(c)});if(t)await moveFx(s,t,-1,"Maddened Marauder");}}},
  "192":{f:{},x:{onPlay:async(u,s)=>{const e=ENEMY(s),H=G[e].hand;if(!H.length)return;if(s==="P")undoClear("la main adverse a été révélée");log(`Mindsplitter : main révélée (${H.map(nm).join(", ")}).`,s);const i=await chooseOpt(s,{title:"Mindsplitter",body:"Choisis la carte que l'adversaire défausse.",options:H.map((k,i)=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});await discardCard(e,i,"Mindsplitter");}}},
  "193":{f:{openBF:true}},
  "196":{f:{},x:{onPlay:async(u,s)=>{const i=await chooseTrashUnit(s,k=>canPay(s,{e:0,p:C[k].p},false),"Soulgorger : jouer une unité de ta défausse (sans payer l'énergie)");if(i==null)return;const k=G[s].trash[i];if(await pay(s,{e:0,p:C[k].p},false,nm(k))){G[s].trash.splice(i,1);log(`Soulgorger : ${nm(k)} revient en jeu.`,s);await putUnit(s,k);}}}},
  "197":{f:{hidden:true},x:{onPlay:async(u,s)=>{u.mods.push(3);log("Teemo, Scout +3 Might ce tour-ci.",s);}}},
  "198":{f:{},x:{run:async(s)=>{const i=await chooseTrashUnit(s,k=>canPay(s,{e:0,p:C[k].p},false),"The Harrowing");if(i==null)return;const k=G[s].trash[i];if(await pay(s,{e:0,p:C[k].p},false,nm(k))){G[s].trash.splice(i,1);log(`The Harrowing : ${nm(k)} revient en jeu.`,s);await putUnit(s,k);}},aiMain:s=>G[s].trash.some(k=>C[k].type==="unit"&&C[k].e>=6)?[]:null}},
  "200":{f:{},x:{onAttack:async(u,s,b)=>{const S=G[s];if(!S.runeDeck.length)return;const d=S.runeDeck.shift();S.runeDeck.push(d);log(`Twisted Fate révèle une rune ${DOMLABEL[d]}.`,s);const en=G.bfs[b].units.filter(x=>x.owner!==s);
      if(d==="F"&&en.length){const t=strongestOf(en);spellDamage(t,2);en.filter(x=>x!==t).forEach(x=>spellDamage(x,1));checkDeaths();}
      else if(d==="M")drawN(s,1,"Twisted Fate");
      else if(d==="Or"&&en.length){const t=strongestOf(en);stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "201":{f:{},x:{run:async(s)=>{for(const p of [s,ENEMY(s)]){const pe=G.discEv;G.discEv=new Set();try{while(G[p].hand.length)await discardCard(p,0);}finally{G.discEv=pe;}for(let i=0;i<4;i++)draw(p,true);}log("Invert Timelines : chaque joueur défausse sa main et pioche 4.",s);},aiMain:s=>G[s].hand.length<=2&&G[ENEMY(s)].hand.length>=4?[]:null}},
  "202":{f:{}},
  "203":{f:{speed:"action"},x:{tg:[{who:"enemy",at:"bf",prompt:"Possession : choisis une unité ennemie sur un champ de bataille à voler."}],run:async(s,T)=>{const u=T[0];{const L=locate(u.uid);if(!L)return;L.arr.splice(L.arr.indexOf(u),1);G.sel.delete(u.uid);}if(!u.possFrom&&!u.stolenFrom)u.possFrom=u.owner;u.owner=s;G[s].base.push(u);log(`Possession : ${nm(u.k)} passe sous ton contrôle et est rappelée dans ta base.`,s);normCtrl();},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)>=5));return t?[t]:null;}}},
  "205":{f:{ganking:true}},
  // ===== ORDER =====
  "206":{f:{speed:"reaction"},x:{tg:[{who:"friendly",prompt:"Back to Back : 1ʳᵉ unité alliée (+2)."},{who:"friendly",notSame:true,prompt:"Back to Back : 2ᵉ unité alliée (+2)."}],run:async(s,T)=>{T.forEach(u=>u.mods.push(2));log(`Back to Back : ${T.map(u=>nm(u.k)).join(" et ")} +2 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:2,[T[1].uid]:2}})}},
  "208":{f:{preCost:async(s,check)=>{if(check)return unitsOf(s).length>0;const t=await chooseUnit(s,{prompt:"Cruel Patron : tue une unité alliée (coût supplémentaire).",filter:x=>x.owner===s,ai:c=>weakestOf(c)});if(!t)return false;kill(t);return true;}}},
  "209":{f:{},x:{run:async(s)=>{for(const p of [s,ENEMY(s)]){const t=await chooseUnit(p,{prompt:"Cull the Weak : tue une de tes unités.",filter:x=>x.owner===p,ai:c=>weakestOf(c)});if(t)kill(t);}},aiMain:s=>{const m=weakestOf(unitsOf(s)),e=weakestOf(unitsOf(ENEMY(s)));return e&&(!m||C[m.k].token||might(e)>might(m)+1)?[]:null;}}},
  "210":{f:{assaultKw:1}},
  "211":{f:{},x:{onPlay:async(u,s)=>{recruits(s,1,bfOf(u),"Faithful Manufactor");}}},
  "215":{f:{assaultKw:1}},
  "216":{f:{},x:{dk:(u,s)=>{channelN(s,1,"Soaring Scout");}}},
  "217":{f:{},x:{onPlay:async(u,s)=>{if(G[s].played>=1)buffUnit(u,"Trifarian Gloryseeker");}}},
  "218":{f:{},x:{onPlay:async(u,s)=>{if(G[s].played>=1)recruits(s,2,bfOf(u),"Vanguard Captain");}}},
  "219":{f:{}},
  "220":{f:{speed:"action",hidden:true},x:{tg:[{who:"friendly",at:"bf",prompt:"Facebreaker : choisis une unité alliée sur un champ."},{who:"enemy",at:"same",prompt:"Facebreaker : choisis une unité ennemie au même endroit."}],run:async(s,T)=>{stunBy(s,T[0]);stunBy(s,T[1]);log(`Facebreaker : ${nm(T[0].k)} et ${nm(T[1].k)} sont étourdies.`,s);},hyp:(s,T)=>({stun:new Set([T[0].uid,T[1].uid])})}},
  "221":{f:{speed:"action"},x:{run:async(s)=>{G.decree=true;log("Imperial Decree : jusqu'à la fin du tour, toute unité qui subit des dégâts meurt (les dégâts déjà subis ne comptent pas).",s);},hyp:()=>({decree:true})}}, /* bot : évalué en combat par simulateH */
  "222":{f:{}},
  "223":{f:{},x:{onPlay:async(u,s)=>{buffUnit(u,"Peak Guardian");if(atBF(u))hereUnits(u).filter(x=>x.owner===s&&x!==u).forEach(x=>buffUnit(x,"Peak Guardian"));}}},
  "225":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Solari Chief : choisis une unité ennemie (tuée si étourdie, sinon étourdie).",filter:x=>x.owner!==s,ai:c=>c.find(x=>x.stun)||strongestOf(c)});if(!t)return;if(t.stun){log(`Solari Chief exécute ${nm(t.k)}.`,s);kill(t);}else{stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "226":{f:{},x:{onPlay:async(u,s)=>{const i=await chooseTrashUnit(s,k=>C[k].e<=3&&powerCount(C[k].p)<=1,"Spectral Matron (unité à 3 énergie max)");if(i==null)return;const k=G[s].trash.splice(i,1)[0];log(`Spectral Matron : ${nm(k)} revient en jeu gratuitement.`,s);await putUnit(s,k);}}},
  "229":{f:{},x:SP.kill({who:"any"})},
  "230":{f:{},x:{onPlay:async(u,s)=>{let n=0;for(const x of unitsOf(s)){if(!x.buff)continue;const y=await chooseOpt(s,{title:"Albus Ferros",body:`Dépenser le buff de ${nm(x.k)} pour canaliser 1 rune épuisée ?`,options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});if(y){spendBuff(x);n++;}}if(n)channelN(s,n,"Albus Ferros");}}},
  "232":{f:{}},
  "233":{f:{speed:"action"},x:{run:async(s)=>{unitsOf(s).forEach(u=>u.mods.push(5));log("Grand Strategem : tes unités +5 Might ce tour-ci.",s);},hyp:s=>{const p={};unitsOf(s).forEach(u=>p[u.uid]=5);return {plus:p};},hypCost:3}},
  "234":{f:{},x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Harnessed Dragon : tue une unité ennemie.",filter:x=>x.owner!==s,ai:c=>strongestOf(c)});if(t)kill(t);}}},
  "236":{f:{}},
  "237":{f:{},x:{run:async(s)=>{const e=ENEMY(s);const t=await chooseUnit(e,{prompt:"King's Edict : choisis une de tes unités, elle meurt.",filter:x=>x.owner===e,noChoose:true,ai:c=>weakestOf(c)});if(t)kill(t);},aiMain:s=>unitsOf(ENEMY(s)).length===1&&might(unitsOf(ENEMY(s))[0])>=5?[]:null}},
  "238":{f:{shield:1},x:{onAttack:async(u,s,b)=>{const t=await chooseUnit(s,{prompt:"Leona attaque : étourdis une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "239":{f:{},x:{dk:(u,s)=>{recruits(s,3,-1,"Machine Evangel");}}},
  "240":{f:{tank:true}},
  "241":{f:{shield:2,tank:true,reactUnit:true}},
  "243":{f:{},x:{onPlay:async(u,s)=>{if(G[s].played>=1){u.ready=true;log("Darius, Executioner (Legion) se redresse.",s);}}}},
  "246":{f:{}},
  // ===== SIGNATURES =====
  "248":{f:{},x:{run:async(s)=>{for(let i=0;i<6;i++){const t=await chooseUnit(s,{prompt:`Icathian Rain : 2 dégâts à une unité (${i+1}/6).`,filter:()=>true,ai:c=>{const e=c.filter(x=>x.owner!==s&&need(x)>0);return e.sort((a,b)=>need(a)-need(b))[0]||c.find(x=>x.owner!==s)||c[0];}});if(!t)break;spellDamage(t,2);checkDeaths();}},aiMain:s=>unitsOf(ENEMY(s)).length?[]:null}},
  "250":{f:{},x:{run:async(s)=>{const u=await chooseUnit(s,{prompt:"Stormbringer : choisis une unité alliée dans ta base.",filter:x=>x.owner===s&&bfOf(x)<0,ai:c=>strongestOf(c)});if(!u)return;const b=await chooseBF(s,{prompt:"Stormbringer : quel champ de bataille ?",filter:i=>G.bfs[i].units.some(x=>x.owner!==s),ai:c=>c[0]});if(b==null)return;const m=might(u);G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,m));checkDeaths();removeUnit(u);G.bfs[b].units.push(u);log(`Stormbringer : ${nm(u.k)} frappe ${G.bfs[b].name} (${m} dégâts) et s'y installe.`,s);if(!G.combat)await maybeCombat(b,s);},aiMain:s=>G[s].base.length&&G.bfs.some(b=>b.units.some(x=>x.owner!==s))?[]:null}},
  "252":{f:{},x:SP.dmg(5,{at:null,who:"any",prompt:"Super Mega Death Rocket! : 5 dégâts à une unité."})},
  "254":{f:{speed:"action"},x:{tg:[{who:"any",prompt:"Noxian Guillotine : choisis une unité."}],run:async(s,T)=>{if(G[s].played>=1){log(`Noxian Guillotine (Legion) : ${nm(T[0].k)} est exécutée.`,s);kill(T[0]);}else{T[0].tmp.guill=true;log(`Noxian Guillotine : ${nm(T[0].k)} mourra la prochaine fois qu'elle subira des dégâts ce tour-ci.`,s);}},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>G[s].played>=1?(strongestOf(noDeflect(unitsOf(ENEMY(s)),s))?[strongestOf(noDeflect(unitsOf(ENEMY(s)),s))]:null):null}},
  "256":{f:{speed:"action",hidden:true},x:{run:async(s,T,ctx)=>{const b=ctx.bf!=null?ctx.bf:await chooseBF(s,{prompt:"Fox-Fire : quel champ de bataille ?",filter:i=>G.bfs[i].units.length>0,ai:c=>c[0]});if(b==null)return;let left=4;while(left>0){const t=await chooseUnit(s,{prompt:`Fox-Fire : tue une unité (Might restante ${left}).`,filter:x=>bfOf(x)===b&&might(x)<=left,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(!t)break;left-=might(t);kill(t);}},aiMain:s=>{for(let i=0;i<G.bfs.length;i++){const e=G.bfs[i].units.filter(x=>x.owner!==s);if(e.length&&e.some(x=>might(x)<=4&&might(x)>=2))return [];}return null;}}},
  "258":{f:{},x:{tg:[{who:"enemy",prompt:"Dragon's Rage : choisis l'unité ennemie à déplacer."}],run:async(s,T)=>{const u=T[0];if(!locate(u.uid))return;const here=bfOf(u);const b=await chooseBF(s,{prompt:"Dragon's Rage : où la déplacer ? (Annuler = vers sa base)",filter:i=>i!==here,optional:true,ai:c=>c.find(i=>G.bfs[i].units.some(x=>x.owner!==s))??null});const dest=b==null?-1:b;if(dest===here){log("Dragon's Rage : l'unité doit changer d'emplacement, rien ne se passe.",s);return;}await moveFx(s,u,dest,"Dragon's Rage",{combat:false});if(bfOf(u)!==dest)return;if(!locate(u.uid))return;const t=await chooseUnit(s,{prompt:"Dragon's Rage : choisis une autre unité ennemie au même endroit.",filter:x=>x.owner!==s&&x!==u&&bfOf(x)===bfOf(u),ai:c=>c[0]});if(t){fight(u,t,"Dragon's Rage");checkDeaths();}normCtrl();const d=bfOf(u);if(locate(u.uid)&&d>=0&&!G.combat)await maybeCombat(d,u.owner);}}},
  "260":{f:{speed:"action"},x:{tg:[{who:"friendly",prompt:"Last Breath : choisis une unité alliée (elle se redresse)."},{who:"enemy",at:"bf",prompt:"Last Breath : choisis une unité ennemie sur un champ de bataille."}],run:async(s,T)=>{T[0].ready=true;spellDamage(T[1],might(T[0]));},hyp:(s,T)=>killHypM(T[1],might(T[0])),aiMain:s=>{const m=strongestOf(unitsOf(s));if(!m)return null;const t=bestKill(s,might(m));return t?[m,t[0]]:null;}}},
  "262":{f:{speed:"action"},x:{need:s=>unitsOf(s).length>0/* q/5998 : injouable sans unité alliée */,tg:[{who:"enemy",at:"bf",prompt:"Zenith Blade : choisis une unité ennemie à étourdir."}],run:async(s,T)=>{stunBy(s,T[0]);log(`${nm(T[0].k)} est étourdie.`,s);const b=bfOf(T[0]);const u=await chooseUnit(s,{prompt:"Zenith Blade : tu peux déplacer une unité alliée sur ce champ.",filter:x=>x.owner===s&&bfOf(x)!==b,optional:true,ai:c=>strongestOf(c.filter(x=>x.ready))});if(u)await moveFx(s,u,b,"Zenith Blade");},hyp:(s,T)=>({stun:new Set([T[0].uid])})}},
  "266":{f:{speed:"reaction"},x:{run:async(s)=>{const b=await chooseBF(s,{prompt:"Siphon Power : quel champ de bataille ?",filter:()=>true,ai:c=>G.combat&&c.includes(G.combat.b)?G.combat.b:c[0]});if(b==null)return;G.bfs[b].units.forEach(u=>{if(u.owner===s)u.mods.push(1);});G.bfs[b].units.forEach(u=>{if(u.owner!==s)minus1(u,1);});log(`Siphon Power sur ${G.bfs[b].name}.`,s);},hyp:s=>{const p={};if(G.combat)G.bfs[G.combat.b].units.forEach(u=>p[u.uid]=u.owner===s?1:-1);return {plus:p};}}},
  "268":{f:{speed:"action"},x:{run:async(s)=>{let max=0;while(canPay(s,{e:0,p:{A:max+1}},false))max++;if(!max)return;const n=await chooseOpt(s,{title:"Bullet Time",body:"Combien de runes recycler (dégâts à toutes les unités ennemies d'un champ) ?",options:[...Array(max).keys()].map(i=>({label:`${i+1}`,value:i+1})),ai:o=>o[o.length-1].value});const b=await chooseBF(s,{prompt:"Bullet Time : quel champ de bataille ?",filter:i=>G.bfs[i].units.some(x=>x.owner!==s),ai:c=>c[0]});if(b==null||!(await pay(s,{e:0,p:{A:n}},false,"Bullet Time")))return;G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,n));},aiMain:s=>G.bfs.some(b=>b.units.filter(x=>x.owner!==s).length>=2)?[]:null}},
};
// Effets passifs liés aux numéros
function ahriInq(u,s,b){return (async()=>{const t=await chooseUnit(s,{prompt:"Ahri, Inquisitive : −2 Might à une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t){minus1(t,2);log(`${nm(t.k)} −2 Might ce tour-ci (minimum 1).`,s);}})();}

// Cartes Origins déjà présentes dans le simulateur (même carte, autre clé)
const OGN_EXISTING={"004":"cleave","009":"hextech","012":"hopeful","013":"poro","024":"seeker","027":"darius","029":"star","039":"kaisa","045":"defy","058":"disc","067":"blitz","087":"yordle","093":"smoke","095":"stupefy","096":"sentry","103":"raven","104":"retreat","106":"sprite","109":"mundo","116":"watcher","128":"challenge","136":"rookie","156":"sabotage","172":"rebuke","199":"tide","213":"blade"};
// Interdites en tournoi (liste de bannissement Riot)
const OGN_BANNED=new Set(["026","110","168","177","182","183","077","160","194","195","242"]);

// ---------- Légendes Origins ----------
const LEGS={
  kaisa:{id:"ogn-247",champ:"Kai'Sa",sig:"o248",doms:["F","M"]},
  jinx:{id:"ogn-251",name:"Jinx, Loose Cannon",champ:"Jinx",sig:"o252",doms:["F","Ch"],text:"Au début de ton tour (phase de début), pioche 1 si tu as 1 carte ou moins en main.",
    beginning:s=>{if(G[s].hand.length<=1)drawN(s,1,"Légende Jinx");}},
  darius:{id:"ogn-253",name:"Darius, Hand of Noxus",champ:"Darius",sig:"o254",doms:["F","Or"],text:"Épuiser : +1 énergie (Legion : seulement si tu as déjà joué une carte ce tour-ci).",
    act:{label:"Légende : +1 énergie",reaction:true,cost:{e:0,p:{}},can:s=>G[s].played>=1,run:s=>{G[s].pool.e+=1;log(`Légende Darius : +1 énergie en réserve.`,s);},ai:s=>G[s].hand.some(k=>C[k].type==="unit"&&costOf(k,s).e===readyE(s)+G[s].pool.e+1)}},
  ahri:{id:"ogn-255",name:"Ahri, Nine-Tailed Fox",champ:"Ahri",sig:"o256",doms:["Ca","M"],text:"Quand une unité ennemie attaque un champ que tu contrôles, elle a −1 Might ce tour-ci (minimum 1)."},
  leesin:{id:"ogn-257",name:"Lee Sin, Blind Monk",champ:"Lee Sin",sig:"o258",doms:["Ca","B"],text:"1 énergie, épuiser : buffe une unité alliée (+1 Might).",
    act:{label:"Légende (1 énergie) : buffer une unité",cost:{e:1,p:{}},can:s=>unitsOf(s).some(u=>!u.buff||C[u.k].multiBuff),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Lee Sin : choisis une unité alliée à buffer.",filter:x=>x.owner===s&&(!x.buff||C[x.k].multiBuff),ai:c=>strongestOf(c)});if(t)buffUnit(t,"Légende Lee Sin");},ai:s=>readyE(s)>=1&&unitsOf(s).some(u=>!u.buff)}},
  yasuo:{id:"ogn-259",name:"Yasuo, Unforgiven",champ:"Yasuo",sig:"o260",doms:["Ca","Ch"],text:"2 énergie, épuiser : déplace une unité alliée vers ou depuis sa base.",
    act:{label:"Légende (2 énergie) : déplacer une unité",cost:{e:2,p:{}},can:s=>unitsOf(s).length>0,run:async s=>{const u=await chooseUnit(s,{prompt:"Légende Yasuo : choisis une unité alliée.",filter:x=>x.owner===s,ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:strongestOf(c.filter(x=>bfOf(x)<0))});if(!u)return;if(bfOf(u)>=0){await moveFx(s,u,-1,"Légende Yasuo");return;}const b=await chooseBF(s,{prompt:"Légende Yasuo : vers quel champ ?",filter:()=>true,ai:c=>AIPICK&&c.includes(AIPICK.b)?AIPICK.b:c[0]});if(b==null)return;await moveFx(s,u,b,"Légende Yasuo",{combat:!G.combat});},ai:s=>false}},
  leona:{id:"ogn-261",name:"Leona, Radiant Dawn",champ:"Leona",sig:"o262",doms:["Ca","Or"],text:"Quand tu étourdis une ou plusieurs unités ennemies, buffe une unité alliée."},
  viktor:{id:"ogn-265",name:"Viktor, Herald of the Arcane",champ:"Viktor",sig:"o266",doms:["M","Or"],text:"1 énergie, épuiser : un jeton Recruit 1 Might dans ta base.",
    act:{label:"Légende (1 énergie) : jeton Recruit",cost:{e:1,p:{}},can:()=>true,run:s=>{recruits(s,1,-1,"Légende Viktor");},ai:s=>readyE(s)>=1}},
  mf:{id:"ogn-267",name:"Miss Fortune, Bounty Hunter",champ:"Miss Fortune",sig:"o268",doms:["B","Ch"],text:"Épuiser : donne Ganking à une unité ce tour-ci.",
    act:{label:"Légende : donner Ganking",cost:{e:0,p:{}},can:s=>unitsOf(s).length>0,run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Miss Fortune : quelle unité gagne Ganking ce tour-ci ?",filter:x=>x.owner===s,ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:c[0]});if(t){t.tmp.gank=true;log(`${nm(t.k)} gagne Ganking ce tour-ci.`,s);}},ai:s=>false}},
  volibear:{id:"ogn-249",name:"Volibear, Relentless Storm",champ:"Volibear",sig:"o250",doms:["F","B"],text:"Quand tu joues une unité Mighty (5+ Might), tu peux épuiser ta Légende pour canaliser 1 rune épuisée."},
};
// Champions de chaque légende (cartes « Champion » d'Origins + déjà existantes)
const LEG_CHAMPS={kaisa:["kaisa"],jinx:["o030","o202"],darius:["darius","o243"],ahri:["o066","o119"],leesin:["o078","o151"],yasuo:["o076","o205"],leona:["o079","o238"],viktor:["o117","o246"],mf:["o162","o193"],volibear:["o041","o158"],vex:["vexA"],azir:["azirS"],rengar:["rengarTH"]};

// ---------- Champs de bataille Origins ----------
const OGN_BF={altar:"275",grove:"280",navori:"283",windswept:"297",vilemaw:"295",plaza:"293",sigil:"287",monastery:"282",backalley:"277"};
const OGN_BF_FR={altar:"Quand tu tiens ce champ : un jeton Recruit 1 Might dans ta base.",grove:"Quand tu tiens ce champ : pioche 1.",navori:"Quand tu tiens ce champ : buffe une unité ici.",windswept:"Les unités ici ont Ganking.",vilemaw:"Les unités ne peuvent pas aller d'ici vers la base.",plaza:"Quand tu tiens ce champ avec 7 unités ou plus ici, tu gagnes la partie.",sigil:"Quand tu conquiers ici, tu dois recycler une de tes runes.",monastery:"Quand tu conquiers ici, tu peux dépenser un buff pour piocher 1.",backalley:"Quand une unité quitte ce champ, elle gagne +1 Might ce tour-ci."};

// ---------- Hooks appelés par le moteur ----------
const XH={
  tank:u=>false,
  gank:u=>!!(u.tmp&&u.tmp.gank)||(u.k==="o019"&&G[u.owner].discarded)||(u.k==="o125"&&u.buff>0)||(u.k==="o232"&&mighty(u))||(bfOf(u)>=0&&G.bfs[bfOf(u)].key==="windswept"),
  deflect:u=>{let n=C[u.k].deflect?(C[u.k].deflectN||1):0;if(u.k==="o232"&&mighty(u))n=Math.max(n,1);return n;},
  might:(u,asAtt,m)=>{
    const loc=hereUnits(u), mine=loc.filter(x=>x.owner===u.owner&&x!==u);
    if(asAtt){
      if(mine.some(x=>x.k==="o015")) m+=1;
      if(u.k==="o019"&&G[u.owner].discarded) m+=1;
      if(u.k==="o150") m+=1;
    }
    if(isDefending(u)){
      m+=(C[u.k].shield||0)+((u.tmp&&u.tmp.shield)||0);
      if(mine.some(x=>x.k==="o074")) m+=1;
      if(u.k==="o232"&&C[u.k].might+u.buff>=5) m+=1;
    }
    if(u.k==="o055"&&inCombat(u)&&mine.filter(x=>inCombat(x)).length===0) m+=2;
    if(u.k==="o065"&&u.buff) m+=1;
    if(u.buff&&atBF(u)&&mine.some(x=>x.k==="o151")) m+=2;
    if(u.k==="o240") m+=loc.filter(x=>x.owner===u.owner&&x.buff).length;
    if(atBF(u)&&mine.some(x=>x.k==="o243")) m+=1;
    if(u.stun&&loc.some(x=>x.owner!==u.owner&&x.k==="o079")) m=Math.max(Math.min(m,1),m-8);
    return m;
  },
  immune:u=>u.k==="o189"&&u.moves>=2,
  died:(u,lb)=>{
    const s=u.owner; G[ENEMY(s)].enemyDied=true;
    if(FX[u.k]&&FX[u.k].dk){const n=(unitsOf(s).some(x=>x.k==="o236")||(G.dyingBatch||[]).some(x=>x.k==="o236"&&x.owner===s))?2:1;for(let i=0;i<n;i++)FX[u.k].dk(u,s,lb);}
    if(!G[s].friendDied){G[s].friendDied=true;unitsOf(s).filter(x=>x.k==="o118").forEach(()=>drawN(s,1,"Wraith of Echoes"));}
    if(u.k!=="recruit") unitsOf(s).filter(x=>x.k==="o246"&&!(x.tmp&&x.tmp.dyingNow)).forEach(()=>recruits(s,1,-1,"Viktor, Leader"));
  },
  conquer:async(s,b)=>{
    for(const u of [...G.bfs[b].units.filter(x=>x.owner===s)]) if(FX[u.k]&&FX[u.k].onConquer) await FX[u.k].onConquer(u,s,b);
    const bf=G.bfs[b];
    if(bf.key==="sigil"&&G[s].runes.length){const S=G[s];const r=S.runes.find(x=>!x.ready)||S.runes[0];S.runes.splice(S.runes.indexOf(r),1);S.runeDeck.push(r.dom);log(`Sigil of the Storm : ${SAY(s,"tu recycles","l'adversaire recycle")} une rune ${DOMLABEL[r.dom]}.`,s);}
    if(bf.key==="monastery"&&unitsOf(s).some(x=>x.buff)){const t=await chooseUnit(s,{prompt:"Monastery of Hirana : dépenser le buff d'une de tes unités pour piocher 1 ?",filter:x=>x.owner===s&&x.buff>0,optional:true,noTrig:true,ai:c=>[...c].sort((a,b)=>might(a)-might(b))[0]});if(t){spendBuff(t);drawN(s,1,"Monastery of Hirana");}}
    const S=G[s], i=S.trash.indexOf("o252");
    if(i>=0&&S.hand.length){const y=await chooseOpt(s,{title:"Super Mega Death Rocket!",body:"Défausser 1 carte pour reprendre la roquette en main ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});if(y){await discardN(s,1,"Super Mega Death Rocket!");const j=S.trash.indexOf("o252");if(j>=0){S.trash.splice(j,1);S.hand.push("o252");log("Super Mega Death Rocket! revient en main.",s);}}}
  },
  hold:async(s,b)=>{
    const bf=G.bfs[b];
    for(const u of bf.units.filter(x=>x.owner===s)) if(FX[u.k]&&FX[u.k].onHold) await FX[u.k].onHold(u,s,b);
    if(bf.key==="altar") recruits(s,1,-1,"Altar to Unity");
    if(bf.key==="grove") drawN(s,1,"Grove of the God-Willow");
    if(bf.key==="navori"&&bf.units.length){const t=await chooseUnit(s,{prompt:"Navori Fighting Pit : buffe une unité ici.",filter:x=>bfOf(x)===b,ai:c=>strongestOf(c.filter(x=>x.owner===s&&(!x.buff||C[x.k].multiBuff)))||c[0]});if(t)buffUnit(t,"Navori Fighting Pit");}
    if(bf.key==="plaza"&&bf.units.filter(x=>x.owner===s).length>=7&&!G.over){G.over=true;G.winner=s;log("The Grand Plaza : 7 unités, victoire !",s);}
  },
  beginning:async s=>{
    unitsOf(s).filter(u=>u.lastStand).forEach(u=>{log(`${nm(u.k)} (Temporary) meurt.`,s);kill(u);});
    const L=LEGS[legendOf(s)]; if(L&&L.beginning) L.beginning(s);
    for(const u of unitsOf(s)) if(FX[u.k]&&FX[u.k].onBeginning) await FX[u.k].onBeginning(u,s);
  },
  endTurn:s=>{for(const u of unitsOf(s)) if(FX[u.k]&&FX[u.k].onEndTurn) FX[u.k].onEndTurn(u,s);},
  attack:async(att,b,A,D)=>{
    const dfs=ENEMY(att), bf=G.bfs[b];
    if(hasLeg(dfs,"ahri")&&bf.ctrl===dfs){A.forEach(u=>minus1(u,1));log("Légende Ahri : les attaquants ont −1 Might ce tour-ci.",dfs);}
    for(const u of A) if(FX[u.k]&&FX[u.k].onAttack&&locate(u.uid)) await FX[u.k].onAttack(u,att,b);
    for(const u of D) if(FX[u.k]&&FX[u.k].onDefend&&locate(u.uid)) await FX[u.k].onDefend(u,dfs,b);
    checkDeaths(); render();
  },
  played:(s,k)=>{
    const S=G[s], c=C[k];
    if(c.type==="spell"&&S.spellDisc) S.spellDisc=0;
    if(c.type==="unit") unitsOf(s).filter(u=>u.k==="o139"&&u.k!==k).forEach(u=>buffUnit(u,"Cithria"));
    if(c.type==="gear") unitsOf(s).filter(u=>u.k==="o091").forEach(u=>{u.ready=true;});
    if(G.active!==s) unitsOf(s).filter(u=>u.k==="o117").forEach(()=>recruits(s,1,-1,"Viktor, Innovator"));
  },
  entersReady:(s,u)=>G[s].unitsReady||(C[u.k].entersReady&&C[u.k].entersReady(s))||unitsOf(s).some(x=>x.k==="o011"),
  unitPlayed:async(u,s)=>{
    if(C[u.k].vision||(unitsOf(s).some(x=>x.k==="o100"&&x!==u))) await vision(s,`Vision (${nm(u.k)})`);
    if(hasLeg(s,"volibear")&&G[s].legendReady&&mighty(u)&&G[s].runeDeck.length){const y=await chooseOpt(s,{title:"Légende Volibear",body:"Unité Mighty jouée : épuiser ta Légende pour canaliser 1 rune épuisée ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});if(y){G[s].legendReady=false;channelN(s,1,"Légende Volibear");}}
  },
  cost:(k,s,e)=>{
    const c=C[k], S=G[s];
    if(c.type==="spell"){
      if(S.spellDisc) e=Math.max(0,e-S.spellDisc);
      const ap=unitsOf(s).filter(u=>u.k==="o084"&&atBF(u)).length; for(let i=0;i<ap;i++) if(e>1) e--;
    }
    if(hasTag(k,"Dragon")){const h=unitsOf(s).filter(u=>u.k==="o140").length;for(let i=0;i<h;i++)e=Math.max(1,e-2);}
    if(k==="o047"&&G[ENEMY(s)].score>=5) e=Math.max(0,e-2);
    if(k==="o144"&&S.enemyDied) e=Math.max(0,e-2);
    return e;
  },
  unitOptions:(s,k,src,opts,okCost)=>{
    const c=C[k];
    if(k==="o208"&&!unitsOf(s).length){opts.length=0;return;}
    if(mainOK(s)){
      const b=costOf(k,s);
      if(c.extraCost){const a=costOf(k,s,{extra:true});if(okCost(a,false))opts.push({label:`${c.extraLabel} (${costLabel(a)})`,go:()=>playCard(s,k,{...src,extra:true})});}
      if(okCost(b,false)&&(c.openBF||unitsOf(s).some(u=>u.k==="o193")))G.bfs.forEach((bf,i)=>{if(!bf.units.length)opts.push({label:`Jouer sur ${bf.name} (champ libre) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
      if(okCost(b,false)&&k==="o161")G.bfs.forEach((bf,i)=>{if(bf.units.some(u=>u.owner!==s))opts.push({label:`Jouer sur ${bf.name} (occupé par l'ennemi) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
    } else if(c.reactUnit&&reactOK(s)){const b=costOf(k,s);if(okCost(b,false))opts.push({label:`Jouer en réaction dans ta base (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
  },
  fromHidden:(s,k)=>{unitsOf(s).filter(u=>u.k==="o167").forEach(u=>{u.mods.push(2);log("Ember Monk +2 Might.",s);});},
  moved:async(s,moved,dest)=>{
    for(const u of moved){
      const from=u.tmp&&u.tmp.from;
      if(from!=null&&from>=0&&G.bfs[from].key==="backalley"){u.mods.push(1);log(`Back-Alley Bar : ${nm(u.k)} +1 Might.`,s);}
      if(u.k==="o222"&&dest>=0) recruits(s,1,dest,"Noxian Drummer");
      if(u.k==="o185"){if(G[s].hand.length)await discardN(s,1,"Traveling Merchant");drawN(s,1,"Traveling Merchant");} // main vide : on pioche quand même
      if(u.k==="o162"&&u.moves===1){const U=allUnits().filter(x=>x!==u&&!x.ready),Gr=gearOf(s).filter(g=>!g.ready),Rn=G[s].runes.filter(r=>!r.ready),legEx=!!legendOf(s)&&!G[s].legendReady;
        const opts=U.map((x,i)=>({label:`Unité : ${nm(x.k)}${x.owner!==s?" (ennemie)":""}`,value:"u"+i})).concat(Gr.map((g,i)=>({label:`Équipement : ${nm(g.k)}`,value:"g"+i}))).concat(legEx?[{label:"Ta Légende",value:"L"}]:[]).concat(Rn.length?[{label:"Une rune épuisée",value:"r"}]:[]);
        if(opts.length){const v=await chooseOpt(s,{title:"Miss Fortune, Captain",body:"Premier déplacement du tour : tu peux redresser quelque chose d'autre qui est épuisé.",options:opts.concat([{label:"Rien",value:null}]),ai:o=>{const bu=strongestOf(U.filter(x=>x.owner===s));if(bu)return "u"+U.indexOf(bu);if(legEx&&legActs(s).length)return "L";return Rn.length?"r":null;}});
          if(v){if(v[0]==="u"){const t=U[+v.slice(1)];if(locate(t.uid)){t.ready=true;log(`${nm(t.k)} se redresse.`,s);}}else if(v[0]==="g"){Gr[+v.slice(1)].ready=true;log(`${nm(Gr[+v.slice(1)].k)} se redresse.`,s);}else if(v==="L"){G[s].legendReady=true;log("Miss Fortune, Captain : ta Légende se redresse.",s);}else{Rn[0].ready=true;log("Miss Fortune, Captain : une rune se redresse.",s);}}}}
      if(u.k==="o205"&&u.moves===3&&!G.over){G[s].score++;log(`Yasuo, Windrider se déplace pour la 3ᵉ fois : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}
    }
    if(dest>=0) unitsOf(ENEMY(s)).filter(v=>v.k==="o158"&&bfOf(v)!==dest).forEach(()=>drawN(ENEMY(s),1,"Volibear, Imposing"));
  },
  windWall:async(caster,k,T)=>{
    const d=ENEMY(caster), cost=costOf("o064",d); if(!canPay(d,cost,true)) return false;
    let y;
    if(d==="P") y=await pickOptionP("Contrer avec Wind Wall ?",`L'adversaire joue <b>${nm(k)}</b>. ${C[k].text}`,[{label:"Contrer avec Wind Wall",value:true},{label:"Laisser passer",value:false}]);
    else if(isRemote(d)) y=await chooseOpt(d,{title:"Contrer avec Wind Wall ?",body:`L'adversaire joue <b>${nm(k)}</b>.`,options:[{label:"Contrer",value:true},{label:"Laisser passer",value:false}]});
    else y=C[k].e>=4||T.some(u=>u.owner===d&&might(u)>=4);
    if(!y||!(await pay(d,cost,true,"Wind Wall"))) return false;
    const S=G[d]; S.hand.splice(S.hand.indexOf("o064"),1); S.trash.push("o064"); afterPlayed(d,"o064");
    log(`${SAY(d,"Tu contres","L'adversaire contre")} ${nm(k)} avec Wind Wall !`,d); return true;
  },
  aiTurn:async()=>{
    const s="O";
    const L=LEGS[legendOf(s)];
    if(L&&L.act&&G[s].legendReady&&L.act.can(s)&&L.act.ai(s)&&canPay(s,L.act.cost,false)){await useLegend(s);await wait(400);}
    for(const u of unitsOf(s)){const a=FX[u.k]&&FX[u.k].acts;if(!Array.isArray(a))continue;for(let i=0;i<a.length;i++)if(a[i].ai&&a[i].can(u,s)&&a[i].ai(u,s)){await a[i].run(u,s);checkDeaths();render();await wait(300);}}
  },
};

// ---------- Activations (légendes, unités) ----------
async function useLegend(s){
  const L=LEGS[legendOf(s)]; if(!L||!L.act||!G[s].legendReady||!L.act.can(s)) return false;
  if(!(await pay(s,L.act.cost,false,"Légende"))) return false;
  G[s].legendReady=false; if(s==="P"&&ST())G.st.legend++;
  await L.act.run(s); checkDeaths(); render(); return true;
}
async function unitAct(s,uid,i){
  const u=allUnits().find(x=>x.uid===uid); if(!u||u.owner!==s) return false;
  const a=FX[u.k]&&FX[u.k].acts&&FX[u.k].acts[i]; if(!a||!a.can(u,s)) return false;
  await a.run(u,s); checkDeaths(); render(); return true;
}
(function(){
  
  VIEW.layer("unitHTML",{id:"origins:444",order:20,file:"legacy/origins.js",note:""},_unitHTML=>function(u){
    let h=_unitHTML(u); const a=FX[u.k]&&FX[u.k].acts;
    if(Array.isArray(a)&&u.owner==="P"&&(mainOK()||reactOK())){
      const btns=a.map((x,i)=>x.can(u,"P")?`<span class="ubtn" data-uact="${u.uid}:${i}">${x.label}</span>`:"").join("");
      if(btns) h=h.replace(/<\/div>$/,btns+"</div>");
    }
    return h;
  });
  
  VIEW.layer("legendCard",{id:"origins:453",order:20,file:"legacy/origins.js",note:""},_legendCard=>function(s){
    let h=_legendCard(s); const L=LEGS[legendOf(s)];
    if(s==="P"&&L&&L.act&&G.P.legendReady&&L.act.can("P")&&mainOK()&&canPay("P",L.act.cost,false)) h=h.replace(/<\/div>$/,`<button class="btn small" id="legAct">${L.act.label}</button></div>`);
    return h;
  });
  document.addEventListener("click",e=>{
    const ua=e.target.closest&&e.target.closest("[data-uact]");
    if(ua){e.stopPropagation();const [uid,i]=ua.dataset.uact.split(":").map(Number);if(NET.on&&NET.role==="guest"){guestAct({cmd:"uact",uid,i});return;}runP(()=>unitAct("P",uid,i));return;}
    if(e.target.id==="legAct"){if(NET.on&&NET.role==="guest"){guestAct({cmd:"legact"});return;}runP(()=>useLegend("P"));}
  },true);
  // Commandes de l'ami (mode en ligne)
  
  VIEW.layer("execGuestAction",{id:"origins:465",order:10,file:"legacy/origins.js",note:""},_exec=>async function(cmd,inWindow){
    if(cmd&&cmd.cmd==="legact"&&!inWindow) return await useLegend("O");
    if(cmd&&cmd.cmd==="uact") return await unitAct("O",cmd.uid,cmd.i);
    return _exec(cmd,inWindow);
  });
})();

// ---------- Chargement des cartes depuis les données ----------
(function loadOrigins(){
  for(const [id,d] of Object.entries(ODATA)){
    const key=OGN_EXISTING[id]||("o"+id);
    if(OGN_EXISTING[id]){C[key].set="ogn";C[key].num=id;C[key].tags=d.tags;C[key].sup=d.sup;C[key].rar=d.rar;if(!IMG[key])IMG[key]=d.img;continue;}
    const def=ODEF[id]; if(!def) continue;
    const doms=d.d.map(x=>DOMKEY[x]).filter(Boolean), dom=doms[0]||"A";
    const type=d.t==="unit"?"unit":d.t==="spell"?"spell":"gear";
    const pw=d.p?(doms.length>1?{A:d.p}:{[dom]:d.p}):{};
    const txt=cleanText(d.txt);
    let speed="normal"; if(/\[Reaction\]/.test(d.txt||""))speed="reaction"; else if(/\[Action\]/.test(d.txt||""))speed="action";
    C[key]=Object.assign({name:d.n,type,dom,doms,e:d.e||0,p:pw,might:d.m!=null?d.m:undefined,text:txt,tags:d.tags,set:"ogn",num:id,sup:d.sup,rar:d.rar,hidden:/\[Hidden\]/.test(d.txt||"")},
      type==="spell"?{speed}:{}, def.f||{});
    if(def.f&&def.f.speed) C[key].speed=def.f.speed;
    if(def.x) APP_RUNTIME.effects.register(key,def.x);
    if(type==="spell"&&!APP_RUNTIME.effects.has(key)) APP_RUNTIME.effects.register(key,{run:async()=>{}});
    IMG[key]=d.img;
  }
  // Légendes : visuels + textes
  for(const [k,L] of Object.entries(LEGS)){const d=ODATA[L.id.slice(4)];if(d){LEGEND_IMG[k]=d.img;L.name=L.name||d.n;L.textEN=cleanText(d.txt);}}
  // Champs de bataille
  for(const [k,id] of Object.entries(OGN_BF)){const d=ODATA[id];if(!d)continue;BFS[k]={name:d.n,eff:OGN_BF_FR[k]};BF_IMG[k]=d.img;}
})();

// --- Imperial Decree (o221) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Imperial Decree : ne tue que les unités qui subissent des dégâts APRÈS sa résolution (pas les dégâts déjà marqués)
(function(){
  const mark=(list,f)=>{const before=new Map(list.map(u=>[u,u.dmg]));const r=f();if(G&&G.decree)list.forEach(u=>{if(u&&u.dmg>before.get(u))(u.tmp=u.tmp||{}).decreeHit=true;});return r;};
  RULES.layer("spellDamage",{id:"regles:25",order:40,file:"legacy/origins.js",note:""},_sd=>function(u,n){return mark([u],()=>_sd.apply(this,arguments));});
  RULES.layer("assign",{id:"regles:26",order:40,file:"legacy/origins.js",note:""},_as=>function(dmg,targets,asAtt){return mark(targets,()=>_as.apply(this,arguments));});
})();
// --- Possession (o203) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Possession : l'unité volée garde son propriétaire d'origine (défausse / main du propriétaire)
(function(){const fix=u=>{if(u&&u.possFrom){u.owner=u.possFrom;delete u.possFrom;}};
  RULES.layer("kill",{id:"regles:104",order:50,file:"legacy/origins.js",note:""},_k=>function(u){fix(u);return _k.apply(this,arguments);});
  RULES.layer("bounce",{id:"regles:105",order:40,file:"legacy/origins.js",note:""},_b=>function(u){fix(u);return _b.apply(this,arguments);});})();
