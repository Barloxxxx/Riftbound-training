
// =====================================================================
// Origins, 2ᵉ vague : équipements posés sur le plateau, coûts alternatifs,
// tours supplémentaires, contre-sorts, Légendes Teemo et Sett…
// =====================================================================
for(const k of ["boots","edge","doran","eye","brutal","hammer","bfsword"]) if(C[k]) C[k].equip=true;

// ---------- File d'effets différés (choix demandés après une action) ----------
const LATER=[];
function later(fn){LATER.push(fn);}
async function flushLater(){let guard=0;while(LATER.length&&guard++<30){const f=LATER.shift();try{await f();}catch(e){console.error(e);}}}
function nextAfter(s){if(G[s].extraTurn){G[s].extraTurn=false;log(`Time Warp : ${SAY(s,"tu joues","l'adversaire joue")} un tour supplémentaire !`,s);return s;}return ENEMY(s);}

// ---------- Équipements sur le plateau ----------
const gearOf=s=>G[s].gear||(G[s].gear=[]);
function allGearRefs(){ // tous les équipements en jeu : posés, attachés, libres
  const r=[];
  for(const s of ["P","O"]){
    gearOf(s).forEach(g=>r.push({s,k:g.k,kind:"board",g}));
    unitsOf(s).forEach(u=>u.gear.forEach(g=>r.push({s,k:g.k,kind:"att",u,g})));
    G[s].gearFree.forEach((k,i)=>r.push({s,k,kind:"free",i}));
  }
  return r;
}
function killGearRef(ref,label){
  const S=G[ref.s];
  if(ref.kind==="board"){S.gear.splice(S.gear.indexOf(ref.g),1);}
  else if(ref.kind==="att"){ref.u.gear.splice(ref.u.gear.indexOf(ref.g),1);}
  else {const i=S.gearFree.indexOf(ref.k);if(i>=0)S.gearFree.splice(i,1);}
  S.trash.push(ref.k);
  log(`${label?label+" : ":""}${nm(ref.k)} (${ref.s==="P"?"à toi":"adverse"}) est détruit.`,"S");
  if(ref.k==="o186") later(async()=>{drawN(ref.s,1,"Treasure Trove");channelN(ref.s,1,"Treasure Trove");});
}
async function chooseGear(s,filter,title,optional=true){
  const refs=allGearRefs().filter(filter);
  if(!refs.length) return null;
  const i=await chooseOpt(s,{title,body:"Choisis un équipement.",options:refs.map((r,i)=>({label:`${nm(r.k)} (${r.s===s?"à toi":"adverse"}${r.kind==="att"?", sur "+nm(r.u.k):r.g&&r.g.bf!=null&&r.g.bf>=0&&G.bfs[r.g.bf]?", sur "+G.bfs[r.g.bf].name:""})`,value:i})).concat(optional?[{label:"Aucun",value:-1}]:[]),
    ai:o=>{const e=o.filter(x=>x.value>=0&&refs[x.value].s!==s);return e.length?e[0].value:(optional?-1:o[0].value);}});
  return i==null||i<0?null:refs[i];
}
async function gearAct(s,gid){
  const g=gearOf(s).find(x=>x.gid===gid); if(!g) return false;
  const a=APP_RUNTIME.effects.get(g.k)&&APP_RUNTIME.effects.get(g.k).gact; if(!a||!a.can(g,s)) return false;
  if(a.cost&&!(await pay(s,a.cost,false,nm(g.k)))) return false;
  if(a.tap!==false) g.ready=false;
  await APP_RUNTIME.effects.runAction(g.k,"gact.run",g,s); checkDeaths(); await flushLater(); render(); return true;
}
// Sources de ressources (Seals, Energy Conduit) : utilisées automatiquement pour vérifier/payer
const ADD_GEAR={o040:{F:1},o081:{Ca:1},o120:{M:1},o163:{B:1},o204:{Ch:1},o245:{Or:1},o098:{e:1}};
function addSources(s){return gearOf(s).filter(g=>g.ready&&ADD_GEAR[g.k]);}
function useSource(s,g){g.ready=false;const a=ADD_GEAR[g.k];for(const [d,n] of Object.entries(a))G[s].pool[d]=(G[s].pool[d]||0)+n;log(`${nm(g.k)} : +${Object.entries(a).map(([d,n])=>n+" "+(d==="e"?"énergie":DOMLABEL[d])).join(", ")}.`,s);}
(function(){
  const _plan=planPay;
  planPay=function(s,cost,isSpell){
    const r=_plan(s,cost,isSpell); if(r||!addSources(s).length) return r;
    const S=G[s], saved={...S.pool}; addSources(s).forEach(g=>{for(const [d,n] of Object.entries(ADD_GEAR[g.k]))S.pool[d]=(S.pool[d]||0)+n;});
    const r2=_plan(s,cost,isSpell); S.pool=saved; if(r2) r2.needGear=true; return r2;
  };
  
  RULES.layer("aiPay",{id:"origins2:60",order:10,file:"legacy/origins2.js",note:""},_aiPay=>function(cost,isSpell,label){
    if(isFree(cost)) return true;
    let plan=planPay("O",cost,isSpell);
    if(plan&&plan.needGear){for(const g of addSources("O")){useSource("O",g);const p=_plan("O",cost,isSpell);if(p)break;}}
    return _aiPay(cost,isSpell,label);
  });
  
  VIEW.layer("remotePay",{id:"origins2:67",order:10,file:"legacy/origins2.js",note:""},_rp=>async function(cost,isSpell,label){
    const p=planPay("O",cost,isSpell);
    if(p&&p.needGear){for(const g of addSources("O")){useSource("O",g);if(_plan("O",cost,isSpell))break;}}
    return _rp(cost,isSpell,label);
  });
  // Fenêtre de paiement : boutons pour activer les Seals
  
  VIEW.layer("renderPay",{id:"origins2:74",order:20,file:"legacy/origins2.js",note:""},_renderPay=>function(){
    _renderPay();
    if(!G.pay||G.pay.remote) return;
    // « Annuler » : les équipements utilisés pendant ce paiement sont rendus (prêts, Gold remis) et leurs ressources retirées
    const pp=G.pay,snap=()=>{if(pp.gearSnap)return;const L=gearOf("P");pp.gearSnap={list:[...L],ready:L.map(g=>g.ready),pool:{...G.P.pool},logLen:G.log.length};};
    const pc=$("payCancel");if(pc){const oc=pc.onclick;pc.onclick=()=>{const S=pp.gearSnap;if(S){const L=gearOf("P");L.length=0;S.list.forEach((g,i)=>{g.ready=S.ready[i];L.push(g);});G.P.pool=S.pool;if(G.log.length>S.logLen)G.log.splice(0,G.log.length-S.logLen);pp.gearSnap=null;}oc&&oc();};}
    const src=addSources("P"); if(!src.length) return;
    const box=document.createElement("div"); box.className="paygear";
    box.innerHTML=`<span class="sum">Équipements de ressources :</span> `+src.map(g=>`<button class="btn small" data-paygear="${g.gid}">${nm(g.k)} : +${Object.entries(ADD_GEAR[g.k]).map(([d,n])=>n+" "+(d==="e"?"énergie":DOMLABEL[d])).join(", ")}</button>`).join(" ");
    const pr=$("mbox").querySelector(".payrunes"); if(pr) pr.after(box);
    box.querySelectorAll("[data-paygear]").forEach(el=>el.onclick=()=>{const g=gearOf("P").find(x=>x.gid===+el.dataset.paygear);if(g){snap();useSource("P",g);renderPay();}});
    const pa=$("payAuto"); if(pa){const old=pa.onclick;pa.onclick=()=>{snap();if(!planPay("P",G.pay.cost,G.pay.isSpell)||_plan("P",G.pay.cost,G.pay.isSpell)===null){for(const g of addSources("P")){useSource("P",g);if(_plan("P",G.pay.cost,G.pay.isSpell))break;}}old();};}
  });
})();

// ---------- Définitions ----------
const ODEF2={
  "002":{f:{altCosts:s=>G[s].hand.length>1?[{label:"Défausser 1 carte : −2 énergie",alt:{disc:2,discard:1}}]:[]}},
  "005":{f:{speed:"action"},x:SP.dmg(3,{then:async(s,T)=>{if(lethal(T[0]))later(async()=>drawN(s,1,"Disintegrate"));}})},
  "008":{f:{speed:"action"},x:{tg:[{who:"any",at:"bf",prompt:"Get Excited! : choisis une unité sur un champ de bataille."}],run:async(s,T)=>{const H=G[s].hand;if(!H.length)return;const i=await chooseOpt(s,{title:"Get Excited!",body:"Défausse 1 carte : ses dégâts = son coût en énergie.",options:H.map((k,j)=>({label:`${nm(k)} (${C[k].e} énergie)`,value:j})),ai:o=>o.sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});const k=H[i];await discardCard(s,i,"Get Excited!");spellDamage(T[0],C[k].e);},aiMain:s=>{const m=Math.max(0,...G[s].hand.filter(k=>k!=="o008").map(k=>C[k].e));return bestKill(s,m);}}},
  "014":{f:{speed:"action"},x:SP.dmg(5)},
  "017":{f:{entersExhausted:true},x:{gact:{label:"Épuiser : 2 dégâts à une unité sur un champ",can:g=>g.ready&&allUnits().some(atBF),run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Iron Ballista : 2 dégâts à une unité sur un champ de bataille.",filter:atBF,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||c.find(x=>x.owner!==s)||c[0]});if(t)spellDamage(t,2);},ai:(g,s)=>!!bestKill(s,2)}}},
  "021":{f:{},x:{gact:{label:"Épuiser (Legion) : ta prochaine unité arrive prête",can:(g,s)=>g.ready&&(G[s].played-(g.old?0:1))>=1/* Legion : une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; g.old posé par XH.endTurn (regles.js) */,run:async(g,s)=>{G[s].nextReady=true;log("Sun Disc : ta prochaine unité ce tour-ci arrive prête.",s);},ai:(g,s)=>G[s].hand.some(k=>C[k].type==="unit"&&canPay(s,costOf(k,s),false))}}},
  "022":{f:{speed:"action"},x:{run:async(s)=>{allGearRefs().forEach(r=>killGearRef(r,"Thermo Beam"));},aiMain:s=>allGearRefs().filter(r=>r.s!==s).length>=2+allGearRefs().filter(r=>r.s===s).length?[]:null}},
  "023":{f:{},x:{gact:{label:"Défausser 1, épuiser : protéger une unité alliée",can:(g,s)=>g.ready&&G[s].hand.length>0&&unitsOf(s).length>0,run:async(g,s)=>{await discardN(s,1,"Unlicensed Armory");const t=await chooseUnit(s,{prompt:"Unlicensed Armory : quelle unité alliée protéger ce tour-ci ?",filter:x=>x.owner===s,ai:c=>strongestOf(c)});if(t){t.tmp.armory=true;log(`${nm(t.k)} : si elle doit mourir ce tour-ci, tu pourras payer 1 Furie pour la sauver.`,s);}},ai:()=>false}}},
  "025":{f:{speed:"action"},x:{run:async(s)=>{const e=ENEMY(s),D=G[e].deck;if(!D.length)return;const k=D.shift();log(`Blind Fury : l'adversaire révèle ${nm(k)}.`,s);await playStolen(s,k);},aiMain:s=>[]}},
  "032":{f:{},x:{gact:{label:"Épuiser : ton prochain sort inflige +1 dégât",can:g=>g.ready,run:async(g,s)=>{G[s].tome=true;log("Ravenborn Tome : ton prochain sort inflige 1 dégât bonus.",s);},ai:(g,s)=>G[s].hand.some(k=>C[k].type==="spell"&&FX[k]&&FX[k].aiMain&&canPay(s,costOf(k,s),true))}}},
  "033":{f:{speed:"reaction"},x:{tg:[{who:"enemy",prompt:"Shakedown : choisis une unité ennemie."}],run:async(s,T)=>{const u=T[0],e=u.owner;const c=await chooseOpt(e,{title:"Shakedown",body:`${nm(u.k)} va subir 6 dégâts, sauf si tu laisses l'adversaire piocher 2 cartes.`,options:[{label:"Laisser piocher 2",value:"d"},{label:"Subir 6 dégâts",value:"x"}],ai:()=>need(u)<=6&&C[u.k].e>=3?"d":"x"});if(c==="d")drawN(s,2,"Shakedown");else spellDamage(u,6);},hyp:(s,T)=>killHypM(T[0],6)}},
  "034":{f:{},x:{onConquer:async(u,s,b)=>{if(u.tmp.excess>=5&&!G.over){G[s].score++;log(`Tryndamere : 5 dégâts en excès ou plus, ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}}},
  "037":{f:{assaultKw:2}},
  "040":{f:{}},"081":{f:{}},"120":{f:{}},"163":{f:{}},"204":{f:{}},"245":{f:{}},"098":{f:{}},
  "043":{f:{},x:{tg:[{who:"enemy",prompt:"Charm : choisis une unité ennemie à déplacer."}],run:async(s,T)=>{await moveAny(s,T[0],"Charm");},aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&might(t)>=4?[t]:null;}}},
  "056":{f:{},x:{onConquer:async(u,s)=>{const r=await chooseGear(s,()=>true,"Adaptatron : détruire un équipement ?");if(r){killGearRef(r,"Adaptatron");buffUnit(u,"Adaptatron");}}}},
  "060":{f:{}},
  "063":{f:{},x:{onPlayGear:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Spirit's Refuge : choisis une unité alliée à buffer.",filter:x=>x.owner===s&&!x.buff,optional:true,ai:c=>strongestOf(c)});if(t)buffUnit(t,"Spirit's Refuge");}}},
  "070":{f:{}},
  "072":{f:{}},
  "080":{f:{speed:"counter"}},
  "090":{f:{},x:{gact:{label:"Épuiser : −1 Might à une unité",can:g=>g.ready&&allUnits().length>0,run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Orb of Regret : −1 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:strongestOf(c.filter(x=>x.owner!==s))});if(t){minus1(t,1);log(`${nm(t.k)} −1 Might (minimum 1).`,s);}},ai:()=>false}}},
  "099":{f:{},x:{gact:{label:"Recycler 3 de la défausse, 1 énergie, épuiser : piocher 1",cost:{e:1,p:{}},can:(g,s)=>g.ready&&G[s].trash.length>=3,run:async(g,s)=>{const S=G[s];S.deck.push(...S.trash.splice(0,3));recycled(s);drawN(s,1,"Garbage Grabber");},ai:(g,s)=>readyE(s)>=3&&G[s].trash.length>=3}}},
  "101":{f:{}},
  "107":{f:{},x:{onAttack:async(u,s,b)=>{const H=G[s].hand.map((k,i)=>[k,i]).filter(([k])=>C[k].hidden);if(!H.length||!canPay(s,{e:0,p:{M:1}},false))return;
      const i=await chooseOpt(s,{title:"Ava Achiever",body:"Payer 1 Esprit pour jouer gratuitement une carte Hidden de ta main ?",options:H.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&C[G[s].hand[x.value]].type==="unit")?.value??-1});
      if(i==null||i<0||!(await pay(s,{e:0,p:{M:1}},false,"Ava Achiever")))return;const k=G[s].hand[i];
      if(C[k].type==="unit"){G[s].hand.splice(i,1);log(`Ava Achiever : ${nm(k)} rejoint l'attaque !`,s);await putUnit(s,k,{where:b,fromHidden:true});}
      else await playCard(s,k,{from:"hand",idx:i,free:true,forceBF:b});}}},
  "111":{f:{}},
  "112":{f:{ganking:true},x:{onConquer:async(u,s)=>{const S=G[s];const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="spell"&&C[k].e<S.score&&FX[k]);if(!L.length)return;
      const i=await chooseOpt(s,{title:"Kai'Sa, Evolutionary",body:"Lancer un sort de ta défausse sans payer son énergie (il sera recyclé ensuite) ?",options:L.map(([k,i])=>({label:`${nm(k)} (${C[k].e} énergie)`,value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.find(x=>x.value>=0&&FX[S.trash[x.value]].aiMain&&FX[S.trash[x.value]].aiMain(s))?.value??-1});
      if(i==null||i<0)return;const k=S.trash.splice(i,1)[0];await castFree(s,k,{payPower:true});S.deck.push(k);recycled(s);}}},
  "113":{f:{},x:{acts:[{label:"Tuer une unité ou un équipement allié, épuiser : +2 runes recyclées (toutes couleurs)",speed:"action",can:(u,s)=>u.ready&&(unitsOf(s).some(x=>x!==u)||gearOf(s).length>0),run:async(u,s)=>{const U=unitsOf(s).filter(x=>x!==u),Gr=gearOf(s);const opts=U.map((x,i)=>({label:`Unité : ${nm(x.k)}`,value:"u"+i})).concat(Gr.map((g,i)=>({label:`Équipement : ${nm(g.k)}`,value:"g"+i}))).concat([{label:"Annuler",value:null}]);const v=await chooseOpt(s,{title:"Malzahar, Fanatic",body:"Tuer quelle unité ou quel équipement allié ?",options:opts,ai:o=>o.find(x=>x.value&&x.value[0]==="g")?.value??o[0].value});if(v==null)return;if(v[0]==="u"){const t=U[+v.slice(1)];if(!locate(t.uid))return;kill(t);}else{const g=Gr[+v.slice(1)];killGearRef({s,kind:"board",g,k:g.k},"Malzahar");}u.ready=false;G[s].pool.X=(G[s].pool.X||0)+2;log("Malzahar : +2 runes recyclées de n'importe quelle couleur.",s);checkDeaths();},ai:()=>false}]}},
  "115":{f:{},x:{run:async(s)=>{const picks={};for(const p of [s,ENEMY(s)]){const D=G[p].deck;const top=D.splice(0,5);if(!top.length)continue;const i=await chooseOpt(p,{title:"Promising Future",body:`Dessus du deck : ${top.map(nm).join(", ")}. Choisis la carte que tu joueras gratuitement (énergie).`,options:top.map((k,i)=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0].value});picks[p]=top.splice(i,1)[0];D.push(...top);}
      for(const p of [ENEMY(s),s]) if(picks[p]) await playStolen(p,picks[p],true);},aiMain:s=>[]}},
  "121":{f:{hidden:true},x:{onDefend:async(u,s,b)=>{const t=await chooseUnit(s,{prompt:"Teemo, Strategist : choisis une unité ennemie ici.",filter:x=>x.owner!==s&&bfOf(x)===b,ai:c=>c.sort((a,b2)=>need(a)-need(b2))[0]});if(!t)return;const S=G[s];const top=S.deck.splice(0,5);const n=top.filter(k=>C[k].hidden).length;log(`Teemo révèle ${top.map(nm).join(", ")} : ${n} carte(s) Hidden.`,s);S.deck.push(...top);recycled(s);if(n){spellDamage(t,n);checkDeaths();}}}},
  "122":{f:{banish:true},x:{run:async(s)=>{G[s].extraTurn=true;log(`Time Warp : ${SAY(s,"tu joueras","l'adversaire jouera")} un tour supplémentaire.`,s);},aiMain:s=>[]}},
  "124":{f:{},x:{gact:{label:"Épuiser : buffer une unité alliée épuisée",can:(g,s)=>g.ready&&unitsOf(s).some(u=>!u.ready&&(!u.buff||C[u.k].multiBuff)),run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Arena Bar : buffe une unité alliée épuisée.",filter:x=>x.owner===s&&!x.ready&&(!x.buff||C[x.k].multiBuff),ai:c=>strongestOf(c)});if(t)buffUnit(t,"Arena Bar");},ai:(g,s)=>true}}},
  "143":{f:{}},
  "146":{f:{speed:"action",buffFree:true},x:{tg:[{who:"any",prompt:"Wallop : choisis une unité à redresser."}],run:async(s,T)=>{readyU(T[0],s);},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>!u.ready&&bfOf(u)<0));return t?[t]:null;}}},
  "150":{f:{acc:"B",altCosts:s=>{const n=Math.min(2,unitsOf(s).reduce((a,u)=>a+u.buff,0));return [...Array(n).keys()].map(i=>({label:`Dépenser ${i+1} buff(s) : −${i+1} Corps`,alt:{pw:["B",i+1],buffs:i+1}}));}}},
  "152":{f:{}},
  "157":{f:{},x:{acts:(u,s)=>{const used=u.tmp.udyr||[];return [
      {id:"d",label:"Buff → 2 dégâts à une unité sur un champ",run:async()=>{const t=await chooseUnit(s,{prompt:"Udyr : 2 dégâts à une unité sur un champ.",filter:atBF,ai:c=>bestKill(s,2,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))});if(t)spellDamage(t,2);}},
      {id:"s",label:"Buff → étourdir une unité sur un champ",run:async()=>{const t=await chooseUnit(s,{prompt:"Udyr : étourdis une unité sur un champ.",filter:atBF,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}},
      {id:"r",label:"Buff → se redresser",run:async()=>{readyU(u,s);}},
      {id:"g",label:"Buff → Ganking ce tour-ci",run:async()=>{u.tmp.gank=true;log("Udyr gagne Ganking.",s);}}]
      .filter(o=>!used.includes(o.id)).map(o=>({label:o.label,can:()=>u.buff>0,run:async()=>{spendBuff(u);(u.tmp.udyr=u.tmp.udyr||[]).push(o.id);await o.run();},ai:()=>o.id==="s"&&inCombat(u)}));}}},
  "178":{f:{},x:{dk:(u,s)=>{later(async()=>{await discardN(s,2,"Undercover Agent");drawN(s,2,"Undercover Agent");});}}},
  "179":{f:{speed:"action"},x:{run:async(s)=>{for(const p of [s,ENEMY(s)]){const r=await chooseGear(p,x=>x.s===p,"Acceptable Losses : détruis un de tes équipements",false);if(r)killGearRef(r,"Acceptable Losses");}},aiMain:s=>allGearRefs().some(r=>r.s!==s)&&!allGearRefs().some(r=>r.s===s)?[]:null}},
  "181":{f:{},x:{gact:{label:"Épuiser : reprendre en main une unité, un équipement ou une carte cachée",can:(g,s)=>g.ready&&(unitsOf(s).length||gearOf(s).length>1||G.bfs.some(b=>b.hidden&&b.hidden.owner===s)),run:async(g,s)=>{
      const opts=[...unitsOf(s).map(u=>({label:`Unité : ${nm(u.k)}`,value:{u}})),...gearOf(s).filter(x=>x!==g).map(x=>({label:`Équipement : ${nm(x.k)}`,value:{g:x}})),...G.bfs.map((b,i)=>b.hidden&&b.hidden.owner===s?{label:`Carte cachée sur ${b.name}`,value:{b:i}}:null).filter(Boolean)];
      const v=await chooseOpt(s,{title:"Pack of Wonders",body:"Que reprends-tu en main ?",options:opts.concat([{label:"Rien",value:null}]),ai:o=>null});if(!v)return;
      if(v.u)bounce(v.u);else if(v.g){gearOf(s).splice(gearOf(s).indexOf(v.g),1);G[s].hand.push(v.g.k);log(`${nm(v.g.k)} revient en main.`,s);}else{const b=G.bfs[v.b];G[s].hand.push(b.hidden.k);b.hidden=null;log("Une carte cachée revient en main.",s);}},ai:()=>false}}},
  "184":{f:{},x:{gact:{label:"1 énergie, épuiser : rappeler une unité alliée à sa base",cost:{e:1,p:{}},can:(g,s)=>g.ready&&unitsOf(s).some(atBF),run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"The Syren : renvoie une unité alliée d'un champ à sa base.",filter:x=>x.owner===s&&atBF(x),ai:c=>weakestOf(c)});if(t)await moveFx(s,t,-1,"The Syren");},ai:()=>false}}},
  "186":{f:{},x:{gact:{label:"1 Chaos, épuiser : détruire (pioche 1 + 1 rune)",cost:{e:0,p:{Ch:1}},can:g=>g.ready,run:async(g,s)=>{killGearRef({s,k:g.k,kind:"board",g},"Treasure Trove");},ai:(g,s)=>G[s].hand.length<=2}}},
  "207":{f:{speed:"reaction",buffFree:true},x:SP.pump(3,{who:"any"})},
  "212":{f:{},x:{onPlayGear:async(g,s)=>{recruits(s,1,-1,"Forge of the Future");},gact:{label:"Détruire : recycler jusqu'à 4 cartes des défausses",tap:false,can:()=>true,run:async(g,s)=>{killGearRef({s,k:g.k,kind:"board",g},"Forge of the Future");let n=0;
    /* « jusqu'à 4 cartes des défausses » : le joueur choisit lesquelles (le bot prend la défausse adverse) */
    for(;n<4;){const L=[];for(const p of [ENEMY(s),s])G[p].trash.forEach((k,j)=>L.push({p,k,j}));if(!L.length)break;
      const c=await chooseOpt(s,{title:"Forge of the Future",body:tl(`Carte ${n+1}/4 à recycler (sous le deck de son propriétaire) ?`,`Card ${n+1}/4 to recycle (to the bottom of its owner's deck)?`),options:L.map((x,i)=>({label:`${nm(x.k)} (${x.p===s?tl("à toi","yours"):tl("adverse","opponent's")})`,value:i})).concat([{label:tl("Arrêter","Stop"),value:-1}]),ai:o=>{const i=L.findIndex(x=>x.p!==s);return i<0?-1:i;}});
      if(c==null||c<0)break;const x=L[c];G[x.p].deck.push(G[x.p].trash.splice(x.j,1)[0]);n++;}log(`Forge of the Future : ${n} carte(s) recyclée(s).`,s);recycled(s);},ai:()=>false}}},
  "224":{f:{speed:"action"},x:{run:async(s)=>{const r=await chooseGear(s,()=>true,"Salvage : détruire un équipement ?");if(r)killGearRef(r,"Salvage");drawN(s,1,"Salvage");},aiMain:s=>[]}},
  "227":{f:{}},
  "228":{f:{}},
  "231":{f:{deflect:true,ganking:true,altCosts:s=>{const n=Math.min(4,unitsOf(s).length);return [...Array(n).keys()].map(i=>({label:`Tuer ${i+1} unité(s) alliée(s) : −${i+1} Ordre`,alt:{pw:["Or",i+1],kills:i+1}}));}}},
  "235":{f:{vision:true}},
  "244":{f:{},x:{run:(()=>{
// Divine Judgment (ruling RiftJudge 5977) : chaque joueur, dans l'ordre du tour, choisit 2 unités, 2 équipements, 2 runes parmi TOUT ce qui est en jeu
// (il doit prendre chez l'adversaire s'il n'en a pas assez) et 2 cartes de sa main ; tout le reste est recyclé (jetons compris). Les cartes cachées ne sont pas concernées.
const ownerOf=u=>u.possFrom||u.stolenFrom||u.owner;
  const key=r=>r.g||("free:"+r.s+":"+r.i);
return async s=>{const KU=new Set(),KG=new Set(),KR=new Set(),KH={P:[],O:[]};
    const runeRefs=()=>["P","O"].flatMap(p=>G[p].runes.map(r=>({p,r})));
    for(const p of [s,ENEMY(s)]){
      for(let i=0;i<2;i++){const own=unitsOf(p).filter(u=>!KU.has(u));const pool=own.length?own:allUnits().filter(u=>!KU.has(u));if(!pool.length)break;
        const u=await chooseUnit(p,{prompt:`Divine Judgment : unité à garder (${i+1}/2)${own.length?"":" — tu n'en as plus : choisis chez l'adversaire"}.`,filter:x=>pool.includes(x),noChoose:true,ai:c=>c.some(x=>x.owner===p)?strongestOf(c.filter(x=>x.owner===p)):weakestOf(c)});if(!u)break;KU.add(u);}
      for(let i=0;i<2;i++){const all=allGearRefs().filter(r=>!KG.has(key(r)));const own=all.filter(r=>r.s===p);const pool=own.length?own:all;if(!pool.length)break;
        const r=await chooseGear(p,x=>pool.some(y=>key(y)===key(x)),`Divine Judgment : équipement à garder (${i+1}/2)${own.length?"":" — chez l'adversaire"}`,false);if(!r)break;KG.add(key(r));}
      for(let i=0;i<2;i++){const all=runeRefs().filter(x=>!KR.has(x.r));const own=all.filter(x=>x.p===p);const pool=own.length?own:all;if(!pool.length)break;
        const j=await chooseOpt(p,{title:"Divine Judgment",body:`Rune à garder (${i+1}/2)${own.length?"":" — chez l'adversaire"}.`,options:pool.map((x,j)=>({label:`${x.r.dom} (${x.p===p?"à toi":"adverse"}, ${x.r.ready?"prête":"épuisée"})`,value:j})),ai:o=>o[0].value});KR.add(pool[j==null?0:j].r);}
      const H=G[p].hand;for(let i=0;i<2&&KH[p].length<H.length;i++){const opts=H.map((k,j)=>({label:nm(k),value:j})).filter(o=>!KH[p].includes(o.value));
        const j=await chooseOpt(p,{title:"Divine Judgment",body:`Carte de ta main à garder (${i+1}/2).`,options:opts,ai:o=>o.slice().sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});KH[p].push(j==null?opts[0].value:j);}
    }
    for(const r of allGearRefs().filter(r=>!KG.has(key(r))).reverse()){killGearRef(r);const t=G[r.s].trash,i=t.lastIndexOf(r.k);if(i>=0){const k=t.splice(i,1)[0];if(!C[k].token)G[r.s].deck.push(k);}}
    for(const u of allUnits().filter(u=>!KU.has(u))){const o=ownerOf(u);removeUnit(u);if(!C[u.k].token)G[o].deck.push(u.k);}
    for(const p of ["P","O"]){const S=G[p];S.runes.filter(r=>!KR.has(r)).forEach(r=>S.runeDeck.push(r.dom));S.runes=S.runes.filter(r=>KR.has(r));
      const keep=KH[p].map(j=>S.hand[j]);const rest=S.hand.filter((k,j)=>!KH[p].includes(j));S.deck.push(...rest);S.hand=keep;}
    log("Divine Judgment : chaque joueur a gardé 2 unités, 2 équipements, 2 runes et 2 cartes en main ; le reste est recyclé.",s);normCtrl();};})(),aiMain:s=>allUnits().filter(u=>u.owner!==s).length>=4&&unitsOf(s).length<=2?[]:null}},
  "264":{f:{},x:{run:async(s)=>{const S=G[s];for(let n=0;n<2;n++){const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>C[k].hidden);if(!L.length)break;const i=await chooseOpt(s,{title:"Guerilla Warfare",body:`Reprendre une carte Hidden de ta défausse (${n+1}/2) ?`,options:L.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Stop",value:-1}]),ai:o=>o[0].value});if(i==null||i<0)break;S.hand.push(S.trash.splice(i,1)[0]);}S.freeHide=true;log("Guerilla Warfare : tu peux cacher des cartes gratuitement ce tour-ci.",s);},aiMain:s=>G[s].trash.some(k=>C[k].hidden)?[]:null}},
  "270":{f:{},x:{run:async(s)=>{const u=await chooseUnit(s,{prompt:"Showstopper : choisis une unité alliée dans ta base.",filter:x=>x.owner===s&&bfOf(x)<0,ai:c=>strongestOf(c)});if(!u)return;buffUnit(u,"Showstopper");const b=await chooseBF(s,{prompt:"Showstopper : vers quel champ de bataille ?",filter:()=>true,ai:c=>c.find(i=>G.bfs[i].ctrl!==s)??c[0]});if(b==null)return;removeUnit(u);G.bfs[b].units.push(u);u.moves++;log(`${nm(u.k)} entre en scène sur ${G.bfs[b].name}.`,s);if(!G.combat)await maybeCombat(b,s);},aiMain:s=>G[s].base.length?[]:null}},
};
// Légendes Teemo et Sett
Object.assign(LEGS,{
  teemo:{id:"ogn-263",name:"Teemo, Swift Scout",champ:"Teemo",sig:"o264",doms:["M","Ch"],text:"Tu peux payer 1 énergie au lieu de 1 rune à recycler pour cacher une carte. 1 énergie, épuiser : reprends en main un Teemo de ta zone de champion ou du plateau.",
    act:{label:"Légende (1 énergie) : reprendre un Teemo",cost:{e:1,p:{}},can:s=>unitsOf(s).some(u=>hasTag(u.k,"Teemo")),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Teemo : quel Teemo reprendre en main ?",filter:x=>x.owner===s&&hasTag(x.k,"Teemo"),ai:c=>c[0]});if(t)bounce(t);},ai:()=>false}},
  sett:{id:"ogn-269",name:"Sett, The Boss",champ:"Sett",sig:"o270",doms:["B","Or"],text:"Si une de tes unités buffées devait mourir, tu peux recycler 1 rune, épuiser ta Légende et dépenser son buff pour la soigner, l'épuiser et la rappeler à ta base. Quand tu conquiers, ta Légende se redresse."},
});
LEG_CHAMPS.teemo=["o197","o121"]; LEG_CHAMPS.sett=["o164","o240"];

// ---------- Helpers ----------
function readyU(u,s){if(u.ready)return;if(u.owner!==s&&unitsOf(ENEMY(u.owner)).some(x=>x.k==="o070"&&atBF(x)))return;u.ready=true;log(`${nm(u.k)} se redresse.`,s);
  if(u.owner===s&&gearOf(s).some(g=>g.k==="o143")){u.mods.push(1);log("Pirate's Haven : +1 Might.",s);}}
function recycled(s){unitsOf(s).filter(x=>x.k==="o235").forEach(()=>{const t=strongestOf(unitsOf(s).filter(u=>!u.buff));if(t)buffUnit(t,"Karma");});}
async function moveAny(s,u,label){
  const here=bfOf(u);
  const b=await chooseBF(s,{prompt:`${label} : où déplacer ${nm(u.k)} ? (Annuler = vers sa base)`,filter:i=>i!==here,optional:true,ai:c=>null});
  removeUnit(u); u.moves++;
  if(b==null){G[u.owner].base.push(u);log(`${label} : ${nm(u.k)} est renvoyée dans sa base.`,s);normCtrl();return;}
  G.bfs[b].units.push(u);log(`${label} : ${nm(u.k)} est déplacée vers ${G.bfs[b].name}.`,s);normCtrl();
  if(!G.combat) await maybeCombat(b,u.owner);
}
async function castFree(s,k,{payPower=true}={}){
  const f=FX[k]; let T=[];
  if(f&&f.tg){
    if(s==="O"&&!isRemote(s)){T=f.aiMain?f.aiMain(s):null;if(!T){log(`${nm(k)} n'a pas de cible.`,s);return;}}
    else for(const spec of f.tg){const u=await chooseUnit(s,{prompt:spec.prompt,filter:tgFilter(spec,s,T,{}),optional:true,ai:c=>c[0]});if(!u)return;T.push(u);}
  }
  if(payPower&&powerCount(C[k].p)&&!(await pay(s,{e:0,p:C[k].p},true,nm(k)))) return;
  log(`${SAY(s,"Tu lances","L'adversaire lance")} ${nm(k)} gratuitement.`,s);
  XH.preSpell(s,k); if(f&&f.run) await APP_RUNTIME.effects.run(k,s,T,{}); checkDeaths(); await XH.postSpell(s,k);
}
async function playStolen(s,k,ownCard){ // joue une carte (la sienne ou volée) sans payer l'énergie
  const c=C[k]; if(!c){return;}
  if(c.type==="unit"){log(`${nm(k)} est jouée gratuitement par ${SAY(s,"toi","l'adversaire")}.`,s);await putUnit(s,k);}
  else if(c.type==="spell"){await castFree(s,k,{payPower:ownCard});G[s].trash.push(k);}
  else {if(c.equip)G[s].gearFree.push(k);else gearOf(s).push({gid:APP_RUNTIME.state.ids.next(),k,ready:!c.entersExhausted});log(`${nm(k)} arrive en jeu pour ${SAY(s,"toi","l'adversaire")}.`,s);}
}
// (divineKeep, ancienne version de Divine Judgment, supprimée : voir la définition de o244)

// ---------- Hooks supplémentaires ----------
Object.assign(XH,{
  save:u=>{
    const s=u.owner;
    const rescue=label=>{u.dmg=0;u.ready=false;const L=locate(u.uid);if(L){L.arr.splice(L.arr.indexOf(u),1);G[s].base.push(u);}log(`${label} : ${nm(u.k)} est sauvée et rappelée à la base.`,s);normCtrl();return true;};
    const autoPay=cost=>{const plan=planPay(s,cost,false);if(!plan)return false;const m=new Map();plan.exhaust.forEach(r=>m.set(r,1));plan.recycle.forEach(r=>m.set(r,2));applyPayment(s,m,plan.legend,cost,"sauvetage");return true;};
    if(u.tmp&&u.tmp.armory&&autoPay({e:0,p:{F:1}})){u.tmp.armory=false;return rescue("Unlicensed Armory");}
    if(hasLeg(s,"sett")&&G[s].legendReady&&u.buff&&autoPay({e:0,p:{A:1}})){G[s].legendReady=false;spendBuff(u);return rescue("Légende Sett");}
    return false;
  },
  preSpell:(s,k)=>{if(G[s].tome){G[s].tome=false;G.spellBonus=1;}G.casting=s;G.spellKills=0;},
  postSpell:async(s,k)=>{G.spellBonus=0;G.casting=null;
    if(G.spellKills>0){const S=G[s];for(let i=S.trash.length-1;i>=0;i--){if(S.trash[i]!=="o037"||!canPay(s,{e:1,p:{F:1}},false))continue;const y=await chooseOpt(s,{title:"Immortal Phoenix",body:"Ton sort a tué une unité : payer 1 énergie + 1 Furie pour rejouer Immortal Phoenix depuis ta défausse ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});if(y&&await pay(s,{e:1,p:{F:1}},false,"Immortal Phoenix")){S.trash.splice(i,1);log("Immortal Phoenix renaît de ses cendres !",s);await putUnit(s,"o037");}}}
    G.spellKills=0;},
  spendBuffCost:async s=>{const t=await chooseUnit(s,{prompt:"Choisis l'unité alliée dont tu dépenses le buff.",filter:x=>x.owner===s&&x.buff>0,ai:c=>weakestOf(c)});if(!t)return false;spendBuff(t);log(`${nm(t.k)} dépense son buff.`,s);return true;},
  altCost:async(s,k,alt)=>{
    if(alt.discard){await discardN(s,alt.discard,nm(k));}
    if(alt.buffs){for(let i=0;i<alt.buffs;i++){if(!(await XH.spendBuffCost(s)))return false;}}
    if(alt.kills){for(let i=0;i<alt.kills;i++){const t=await chooseUnit(s,{prompt:`${nm(k)} : tue une unité alliée (${i+1}/${alt.kills}).`,filter:x=>x.owner===s,ai:c=>weakestOf(c)});if(!t)return false;kill(t);}}
    return true;
  },
  hideCost:s=>G[s].freeHide?{e:0,p:{}}:(hasLeg(s,"teemo")&&!canPay(s,{e:0,p:{A:1}},false)?{e:1,p:{}}:{e:0,p:{A:1}}),
  reversal:async(caster,k,T)=>{
    const d=ENEMY(caster), cost=costOf("o080",d); if(!canPay(d,cost,true)) return false;
    let y; const body=`L'adversaire joue <b>${nm(k)}</b>. Mystic Reversal : en prendre le contrôle (tu choisis de nouvelles cibles) ?`;
    if(d==="P") y=await pickOptionP("Mystic Reversal ?",body,[{label:"Voler le sort",value:true},{label:"Laisser passer",value:false}]);
    else if(isRemote(d)) y=await chooseOpt(d,{title:"Mystic Reversal ?",body,options:[{label:"Voler le sort",value:true},{label:"Laisser passer",value:false}]});
    else y=C[k].e>=4&&FX[k]&&(!FX[k].tg||!!(FX[k].aiMain&&FX[k].aiMain(d)));
    if(!y||!(await pay(d,cost,true,"Mystic Reversal"))) return false;
    const S=G[d]; S.hand.splice(S.hand.indexOf("o080"),1); S.trash.push("o080"); afterPlayed(d,"o080");
    log(`${SAY(d,"Tu voles","L'adversaire vole")} ${nm(k)} avec Mystic Reversal !`,d);
    await castFree(d,k,{payPower:false}); return true;
  },
});
// Hooks existants complétés
(function(){
  const X={...XH};
  RULES.layer("XH.might",{id:"origins2:252",order:10,file:"legacy/origins2.js",note:""},__suivante=>(u,asAtt,m)=>__suivante(u,asAtt,m));
  // Mask of Foresight : déclenché quand l'unité devient attaquante/défenseuse seule (valeur figée, +1 par Mask)
  {RULES.layer("XH.attack",{id:"origins2:254",order:10,file:"legacy/origins2.js",note:"Mask of Foresight : déclenché quand l'unité devient attaquante/défenseuse seule (valeur figée, +1 pa"},_at=>async(att,b,A,D)=>{for(const [side,L] of [[att,A],[ENEMY(att),D]]){const n=gearOf(side).filter(g=>g.k==="o060").length;if(n&&L&&L.length===1&&locate(L[0].uid)){L[0].mods.push(n);log(`Mask of Foresight : ${nm(L[0].k)} est seule, +${n} Might ce tour-ci.`,side);}}return _at(att,b,A,D);});}
  RULES.layer("XH.deflect",{id:"origins2:255",order:10,file:"legacy/origins2.js",note:""},__suivante=>u=>{const n=__suivante(u);return n||(u.buff&&gearOf(u.owner).some(g=>g.k==="o063")?1:0);});
  RULES.layer("XH.died",{id:"origins2:256",order:10,file:"legacy/origins2.js",note:""},__suivante=>(u,lb)=>{__suivante(u,lb);const s=u.owner;
    if(G.casting) G.spellKills=(G.spellKills||0)+1; // tuer sa propre unité avec son propre sort compte aussi (Immortal Phoenix)
    if(u.buff&&gearOf(s).some(g=>g.k==="o228")){const t=strongestOf(unitsOf(s).filter(x=>!x.buff));if(t)buffUnit(t,"Vanguard Helm");}
    if(u.stun){const e=ENEMY(s),g=gearOf(e).find(x=>x.k==="o072"&&x.ready);if(g){g.ready=false;drawN(e,1,"Solari Shrine");}}});
  RULES.layer("XH.beginning",{id:"origins2:260",order:10,file:"legacy/origins2.js",note:""},__suivante=>async s=>{await __suivante(s);if(gearOf(s).some(g=>g.k==="o101")&&G.bfs.some(b=>b.hidden&&b.hidden.owner===s))drawN(s,1,"Mushroom Pouch");});
  RULES.layer("XH.conquer",{id:"origins2:261",order:10,file:"legacy/origins2.js",note:""},__suivante=>async(s,b)=>{await __suivante(s,b);if(hasLeg(s,"sett")&&!G[s].legendReady){G[s].legendReady=true;log("Légende Sett : elle se redresse.",s);}
    const bf=G.bfs[b];
    if(bf.key==="candlelit"&&G[s].deck.length){const S=G[s];const top=S.deck.slice(0,2);for(const k of top){const y=await chooseOpt(s,{title:"The Candlelit Sanctum",body:`Recycler ${nm(k)} (dessus de ton deck) ?`,options:[{label:"Le garder",value:false},{label:"Le recycler",value:true}],ai:()=>C[k].e>=7});if(y){S.deck.splice(S.deck.indexOf(k),1);S.deck.push(k);recycled(s);}}}});
  RULES.layer("XH.hold",{id:"origins2:264",order:10,file:"legacy/origins2.js",note:""},__suivante=>async(s,b)=>{await __suivante(s,b);const bf=G.bfs[b];
    if(bf.key==="reckoner") for(const u of bf.units.filter(x=>x.owner===s)){if(!locate(u.uid))continue;if(FX[u.k]&&FX[u.k].onConquer) await FX[u.k].onConquer(u,s,b);if(typeof eqHook==="function")for(const f of eqHook(u,"onConquer"))await f(u,s,b);}
    if(bf.key==="tomb"){const S=G[s],ck=DECKS[S.deckKey].champ;const i=S.trash.indexOf(ck);if(i>=0&&!S.champ){S.trash.splice(i,1);S.champ=ck;log(`Hallowed Tomb : ${nm(ck)} retourne dans ta zone de champion.`,s);}}});
  RULES.layer("XH.entersReady",{id:"origins2:267",order:10,file:"legacy/origins2.js",note:""},__suivante=>(s,u)=>{if(G[s].nextReady){G[s].nextReady=false;return true;}return __suivante(s,u);});
  RULES.layer("XH.cost",{id:"origins2:268",order:10,file:"legacy/origins2.js",note:""},__suivante=>(k,s,e)=>{e=__suivante(k,s,e);if(k==="o014")e=Math.max(0,e-Math.max(0,...unitsOf(s).map(u=>might(u))));return e;});
  RULES.layer("XH.unitOptions",{id:"origins2:269",order:10,file:"legacy/origins2.js",note:""},__suivante=>(s,k,src,opts,okCost)=>{__suivante(s,k,src,opts,okCost);const c=C[k];
    if(c.altCosts&&mainOK(s))for(const a of c.altCosts(s)){const b=costOf(k,s,{alt:a.alt});if(okCost(b,false))opts.push({label:`${a.label} (${costLabel(b)})`,go:()=>playCard(s,k,{...src,alt:a.alt})});}
    // Mageseeker Warden : l'adversaire ne peut jouer ses unités que dans sa base
    if(unitsOf(ENEMY(s)).some(u=>u.k==="o070"&&atBF(u))){for(let i=opts.length-1;i>=0;i--)if(!/dans ta base/.test(opts[i].label))opts.splice(i,1);}});
  RULES.layer("XH.played",{id:"origins2:273",order:10,file:"legacy/origins2.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);});
  RULES.layer("XH.endTurn",{id:"origins2:274",order:10,file:"legacy/origins2.js",note:""},__suivante=>s=>{__suivante(s);["P","O"].forEach(x=>{G[x].freeHide=false;G[x].tome=false;});});
  // Combat : dégâts en excès (Tryndamere)
  
  RULES.layer("assign",{id:"origins2:277",order:10,file:"legacy/origins2.js",note:""},_assign=>function(dmg,targets,asAtt){const need0=targets.reduce((n,t)=>n+Math.max(0,Math.max(1,might(t,asAtt))-t.dmg),0);_assign(dmg,targets,asAtt);
    if(!asAtt&&G.combat){const ex=Math.max(0,dmg-need0);allUnits().filter(u=>u.owner===G.combat.att&&bfOf(u)===G.combat.b&&u.k==="o034").forEach(u=>u.tmp.excess=ex);}});
  // Mistfall : redresser une unité buffée
  
  RULES.layer("buffUnit",{id:"origins2:281",order:10,file:"legacy/origins2.js",note:""},_buff=>function(u,label){const r=_buff(u,label);if(r&&!u.ready){const s=u.owner,g=gearOf(s).find(x=>x.k==="o152"&&x.ready);if(g)later(async()=>{if(u.ready||!locate(u.uid)||!g.ready||!canPay(s,{e:0,p:{B:1}},false))return;const y=await chooseOpt(s,{title:"Mistfall",body:`Payer 1 Corps et épuiser Mistfall pour redresser ${nm(u.k)} ?`,options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});if(y&&await pay(s,{e:0,p:{B:1}},false,"Mistfall")){g.ready=false;readyU(u,s);}});}return r;});
  // Options de jeu : sorts gratuits en dépensant un buff
  
  RULES.layer("playOptionsS",{id:"origins2:284",order:10,file:"legacy/origins2.js",note:""},_po=>function(s,k,src){const o=_po(s,k,src);const c=C[k];
    if(c.type==="spell"&&c.buffFree&&unitsOf(s).some(u=>u.buff>0)){const ok=c.speed==="normal"?mainOK(s):reactOK(s);if(ok&&hasTargets(k,s,{}))o.push({label:"Dépenser un buff : gratuit",go:()=>playCard(s,k,{...src,free:true,spendBuff:true})});}
    if(c.type==="gear"&&!c.equip&&mainOK(s)){/* déjà géré : « Jouer » */}
    return o;});
  // Unités : capacités sous forme de fonction (Udyr) + Heimerdinger
  const actsOf=(u,s)=>{const a=FX[u.k]&&FX[u.k].acts;let l=typeof a==="function"?a(u,s):(a||[]);
    if(u.k==="o111"){
      const L=LEGS[legendOf(s)];
      if(L&&L.act) l=l.concat([{label:`(Heimer) ${L.act.label}`,speed:L.act.speed,can:()=>u.ready&&L.act.can(s)&&canPay(s,L.act.cost,false),run:async()=>{if(!(await pay(s,L.act.cost,false,"Heimerdinger")))return;u.ready=false;await L.act.run(s);}}]);
      gearOf(s).forEach(g=>{const ga=FX[g.k]&&FX[g.k].gact;if(ga&&ga.tap!==false)l.push({label:`(Heimer) ${ga.label}`,speed:ga.speed,can:()=>u.ready&&ga.can({...g,ready:true},s),run:async()=>{if(ga.cost&&!(await pay(s,ga.cost,false,"Heimerdinger")))return;u.ready=false;await ga.run(g,s);}});});
      unitsOf(s).filter(x=>x!==u&&FX[x.k]&&Array.isArray(FX[x.k].acts)).forEach(x=>FX[x.k].acts.forEach(a2=>{if(/Épuiser/.test(a2.label))l.push({label:`(Heimer) ${a2.label}`,speed:a2.speed,can:()=>a2.can(u,s),run:()=>a2.run(u,s)});}));
    }
    return l;};
  window.__actsOf=actsOf;
  RULES.layer("unitAct",{id:"origins2:298",order:10,file:"legacy/origins2.js",note:""},()=>async function(s,uid,i){const u=allUnits().find(x=>x.uid===uid);if(!u||u.owner!==s)return false;const a=actsOf(u,s)[i];if(!a||!a.can(u,s))return false;await a.run(u,s);checkDeaths();await flushLater();render();return true;});
  
  VIEW.layer("unitHTML",{id:"origins2:300",order:30,file:"legacy/origins2.js",note:""},_uh=>function(u){
    let h=_uh(u).replace(/<span class="ubtn" data-uact="[^"]*">[^<]*<\/span>/g,"");
    if(u.owner==="P"&&(mainOK()||reactOK())){const btns=actsOf(u,"P").map((x,i)=>x.can(u,"P")&&((x.speed==="action"||x.speed==="reaction")?(mainOK()||reactOK()):mainOK())?`<span class="ubtn" data-uact="${u.uid}:${i}">${x.label}</span>`:"").join("");if(btns)h=h.replace(/<\/div>$/,btns+"</div>");}
    return h;});
   RULES.layer("useLegend",{id:"origins2:304",order:10,file:"legacy/origins2.js",note:""},_ul=>async s=>{const r=await _ul(s);await flushLater();render();return r;});
  // bot : activations d'unités (fonction) et d'équipements
  
  RULES.layer("XH.aiTurn",{id:"origins2:307",order:10,file:"legacy/origins2.js",note:""},_ai=>async()=>{await _ai();const s="O";
    for(const g of [...gearOf(s)]){const a=FX[g.k]&&FX[g.k].gact;if(a&&a.can(g,s)&&a.ai&&a.ai(g,s)&&(!a.cost||canPay(s,a.cost,false))){await gearAct(s,g.gid);await wait(300);}}
    for(const u of unitsOf(s)){const a=FX[u.k]&&FX[u.k].acts;if(typeof a!=="function")continue;const l=a(u,s);for(let i=0;i<l.length;i++)if(l[i].ai&&l[i].ai()&&l[i].can()){await l[i].run();checkDeaths();render();await wait(300);break;}}
  });
})();

// ---------- Affichage des équipements posés ----------
(function(){
  
  VIEW.layer("render",{id:"origins2:316",order:40,file:"legacy/origins2.js",note:""},_render3=>function(){
    _render3(); if(!G) return;
    for(const [s,anchor] of [["P","gearfree"],["O","obase"]]){
      const host=$(anchor); if(!host) continue;
      let el=document.getElementById("bgear"+s);
      if(!el){el=document.createElement("div");el.id="bgear"+s;el.className="bgear";(s==="P"?host:host.parentElement).after(el);}
      const L=gearOf(s);
      el.innerHTML=L.length?`<span class="sum">${s==="P"?"Tes équipements en jeu":"Équipements adverses en jeu"} :</span> `+L.map(g=>{const a=FX[g.k]&&FX[g.k].gact;const u=cardImg(g.k);
        const ok=s==="P"&&a&&a.can(g,"P")&&((a.speed==="reaction"||a.speed==="action")?(mainOK()||reactOK()):mainOK())&&(!a.cost||canPay("P",a.cost,false));
        return `<span class="gchip ${g.ready?"":"ex"}" data-zoom="${u||""}">${nm(g.k)}${g.ready?"":" (épuisé)"}${ok?` <button class="btn small" data-gact="${g.gid}">${a.label}</button>`:""}</span>`;}).join(" "):"";
    }
  });
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-gact]");if(!b)return;e.stopPropagation();const gid=+b.dataset.gact;
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"gact",gid});return;}runP(()=>gearAct("P",gid));},true);
  
  VIEW.layer("execGuestAction",{id:"origins2:331",order:20,file:"legacy/origins2.js",note:""},_exec=>async function(cmd,inWindow){if(cmd&&cmd.cmd==="gact")return await gearAct("O",cmd.gid);return _exec(cmd,inWindow);});
})();

// ---------- Chargement ----------
(function(){
  for(const [id,def] of Object.entries(ODEF2)) ODEF[id]=def;
  for(const [id,d] of Object.entries(ODATA)){
    if(!ODEF2[id]||OGN_EXISTING[id]) continue;
    const key="o"+id, def=ODEF2[id];
    const doms=d.d.map(x=>DOMKEY[x]).filter(Boolean), dom=doms[0]||"A";
    const type=d.t==="unit"?"unit":d.t==="spell"?"spell":"gear";
    const pw=d.p?(doms.length>1?{A:d.p}:{[dom]:d.p}):{};
    let speed="normal"; if(/\[Reaction\]/.test(d.txt||""))speed="reaction"; else if(/\[Action\]/.test(d.txt||""))speed="action";
    C[key]=Object.assign({name:d.n,type,dom,doms,e:d.e||0,p:pw,might:d.m!=null?d.m:undefined,text:cleanText(d.txt),tags:d.tags,set:"ogn",num:id,sup:d.sup,rar:d.rar,hidden:/\[Hidden\]/.test(d.txt||"")},type==="spell"?{speed}:{},def.f||{});
    if(def.f&&def.f.speed) C[key].speed=def.f.speed;
    if(def.x) APP_RUNTIME.effects.register(key,def.x); else if(type==="spell") APP_RUNTIME.effects.register(key,{run:async()=>{}});
    IMG[key]=d.img;
  }
  for(const k of ["teemo","sett"]){const L=LEGS[k],d=ODATA[L.id.slice(4)];if(d){LEGEND_IMG[k]=d.img;}}
  if(C.o264) C.o264.sigOf="teemo"; if(C.o270) C.o270.sigOf="sett";
  const BF2={tomb:"281",reckoner:"286",candlelit:"291"},FR2={tomb:"Quand tu tiens ce champ : ton champion revient de ta défausse dans ta zone de champion (si elle est vide).",reckoner:"Quand tu tiens ce champ : les effets de conquête de tes unités ici se déclenchent.",candlelit:"Quand tu conquiers ici : regarde les 2 cartes du dessus de ton deck, tu peux en recycler."};
  for(const [k,id] of Object.entries(BF2)){const d=ODATA[id];if(!d)continue;BFS[k]={name:d.n,eff:FR2[k]};BF_IMG[k]=d.img;}
})();

// --- Sun Disc (o021) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Sun Disc : Legion exige une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; un Sun Disc joué ce tour-ci ne se compte pas
(function(){RULES.layer("XH.endTurn",{id:"regles:118",order:70,file:"legacy/origins2.js",note:"Sun Disc : Legion exige une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; un Sun Disc joué ce tour-"},_et=>s=>{_et(s);["P","O"].forEach(x=>gearOf(x).forEach(g=>g.old=true));});})();
