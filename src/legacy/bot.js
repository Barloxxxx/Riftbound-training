// Bot : toutes ses décisions (hors choix propres à une carte, écrits dans la définition de la carte).
// Sorti de engine2.js en phase 4d, code inchangé. Chargé juste après engine2.js.
// Couches posées ailleurs (niveaux de difficulté, mode expert…) : voir docs/BOT.md (node tools/bot-index.mjs).
// Règle : le bot ne réimplémente pas les règles ; il choisit parmi les actions légales.

// ---------- Choix imposé par le bot à une capacité qu'il déclenche ----------
// {u: unité, b: champ} : les choix « ai » de certaines cartes (Légendes Yasuo, Shen, Mel ; Ride the Wind) le
// respectent, pour que la capacité vise ce que le bot a évalué (voir bot-avance.js).
let AIPICK=null;
// ---------- Essai A/B : nouveau bot contre ancien bot ----------
// En simulation avec SIM.abtest (tools/bot-ab.mjs), seul le deck A (camp actif quand SIM.flip est vrai) utilise
// les nouveautés du bot ; le deck B joue comme avant. Partout ailleurs (vraie partie), toujours vrai.
// botOn("nom") : avec SIM.abfeat = "nom", seule cette nouveauté est réservée au deck A (les autres : les deux camps).
// Niveaux : Facile et Normal jouent comme le bot d'origine ; Difficile et Expert ont toutes les nouveautés.
function botOn(f){if(typeof AI_LEVEL!=="undefined"&&AI_LEVEL<3&&!(typeof NET!=="undefined"&&NET.on))return false;
  if(!(typeof SIM!=="undefined"&&SIM&&SIM.abtest))return true;if(SIM.abfeat&&f!==SIM.abfeat)return true;return !!SIM.flip;}
// ---------- Cartes que le bot préfère cacher (ordre = priorité) ----------
const HIDE_PRIO=window.RiftboundAIConstants.HIDE_PRIO;

// ---------- Carte que le bot a déjà tenté de jouer sans succès ce tour ----------
const aiFailed=k=>{try{return !!(G&&G.aiFail&&G.aiFail.t===G.turnNo&&G.aiFail.s.has(k));}catch(e){return false;}};

// ---------- Contre (Defy) : le bot veut-il contrer ce sort ? ----------
function aiWantsCounter(caster,k,T){
  if(T.some(u=>u.owner==="O")) return true;
  if(G.combat&&["cleave","punch","disc","prep","cri","switch","deathgrip","thrill"].includes(k)) return true;
  return ["arise","sabotage","guards"].includes(k)&&Math.random()<.5;
}

// ---------- Équipement : le bot attache ses équipements libres ----------
async function aiEquip(){
  const O=G.O;
  for(let i=O.gearFree.length-1;i>=0;i--){
    const gk=O.gearFree[i], cost={e:0,p:{[C[gk].dom]:1}};
    const tgt=unitsOf("O").sort((a,b)=>(atBF(b)?1:0)-(atBF(a)?1:0)||might(b)-might(a))[0];
    if(!tgt||!canPay("O",cost,false)) continue;
    aiPay(cost,false,`Équiper ${nm(gk)}`); O.gearFree.splice(i,1); tgt.gear.push({k:gk,turn:G.turnNo});
    log(`L'adversaire équipe ${nm(gk)} sur ${nm(tgt.k)} (+${C[gk].bonus} Might).`,"O");
  }
}

// ---------- Combat : réactions du bot (sorts, Ambush, cartes cachées) ----------
// Candidats de réaction du bot pendant un combat
function aiCombatCandidates(){
  const b=G.combat.b, O=G.O, bf=G.bfs[b], oAtt=G.combat.att==="O", opts=[];
  const here=bf.units;
  const enumT=(k,ctx)=>{
    const f=FX[k]; if(!f.tg) return [[]];
    const res=[];
    const c1=here.filter(tgFilter(f.tg[0],"O",[],ctx)).filter(u=>!(u.owner==="P"&&deflectN(u)));
    for(const a of c1){
      if(f.tg.length===1){res.push([a]);continue;}
      for(const b2 of here.filter(tgFilter(f.tg[1],"O",[a],ctx)).filter(u=>!(u.owner==="P"&&deflectN(u)))) res.push([a,b2]);
    }
    if(k==="thrill") return O.base.filter(u=>u.owner==="O").map(u=>[u]);
    return res;
  };
  const rb=hasLeg("O","rengar")?1:0, camp=bf.key==="warcamp"?1:0;
  for(const k of [...new Set(O.hand)]){
    const c=C[k];
    if(c.type==="spell"&&(c.speed==="reaction"||c.speed==="action")&&FX[k]&&(FX[k].hyp||k==="thrill")){
      for(const T of enumT(k,{})){
        const cost=spellCost("O",k,T,{}); if(!canPay("O",cost,true)) continue;
        const hyp=k==="thrill"?{add:[{owner:"O",m:might(T[0])+camp+rb}]}:FX[k].hyp("O",T);
        opts.push({c:cost.e+powerCount(cost.p)+(FX[k].hypCost||0),hyp,go:()=>playCard("O",k,{from:"hand",T,forceBF:b})});
      }
    }
    if(c.type==="unit"&&c.ambush&&(here.some(u=>u.owner==="O")||c.anyAmbush)){
      const cost=costOf(k,"O"); if(!canPay("O",cost,false)) continue;
      opts.push({c:cost.e+0.1,hyp:{add:[{owner:"O",m:c.might+(oAtt?(c.assaultKw||0):0)+camp+rb}]},go:()=>playCard("O",k,{from:"hand",ambush:b})});
    }
  }
  if(O.champ&&C[O.champ].ambush){const k=O.champ,cost=costOf(k,"O");if(canPay("O",cost,false)&&(here.some(u=>u.owner==="O")||C[k].anyAmbush))opts.push({c:cost.e+0.1,hyp:{add:[{owner:"O",m:C[k].might+camp+rb}]},go:()=>playCard("O",k,{from:"champ",ambush:b})});}
  if(canFlip(bf,"O")){
    const k=bf.hidden.k, c=C[k], ctx={bf:b,fromHidden:true};
    if(c.type==="unit"){let m=c.might+(oAtt?(c.assaultKw||0):0)+camp+rb;const ex=k==="pyke"&&canPay("O",{e:0,p:{F:1}},false);if(ex)m+=2;opts.push({c:0.05,hyp:{add:[{owner:"O",m}]},go:()=>playCard("O",k,{from:"hidden",bf:b,extraF:ex})});}
    else if(c.type==="spell"&&FX[k].hyp){for(const T of enumT(k,ctx)) opts.push({c:0.05+(FX[k].hypCost||0),hyp:FX[k].hyp("O",T),go:()=>playCard("O",k,{from:"hidden",bf:b,T})});}
    else if(k==="guards") opts.push({c:0.05,hyp:{add:[{owner:"O",m:2+camp}]},go:()=>playCard("O",k,{from:"hidden",bf:b})});
    else if(k==="edge"){const t=strongestOf(here.filter(u=>u.owner==="O"));if(t)opts.push({c:0.05,hyp:{plus:{[t.uid]:2}},go:()=>playCard("O",k,{from:"hidden",bf:b})});}
  }
  return opts;
}
async function aiCombatResponse(){
  const b=G.combat.b;
  if(goodFor("O",simulateH(b))) return false;
  const opts=aiCombatCandidates().filter(o=>goodFor("O",simulateH(b,o.hyp))).sort((a,c)=>a.c-c.c);
  if(!opts.length) return false;
  await opts[0].go(); return true;
}

// ---------- Tour du bot : sorts, développement, déplacements, cartes cachées ----------
// ---------- bot ----------
const REACT_KEYS=window.RiftboundEngineConstants.REACT_KEYS;
function aiReserve(){const O=G.O;return (O.runes.length>=4&&O.hand.some(k=>REACT_KEYS.includes(k)))?2:0;}
const readyE = s => G[s].runes.filter(r=>r.ready).length;
// Plan de cartes choisi par la réflexion Expert pour ce tour (expert.js) : cartes gardées en main, ordre, mana gardé
function aiPol(){return G&&G.expPol&&G.expPol.t===G.turnNo&&G.active==="O"?G.expPol:null;}
function aiPolSkip(k){const p=aiPol();return !!p&&(!!p.none||!!(p.skip&&p.skip.includes(k)));}
async function runAI(){
  const O=G.O;
  const step=async()=>{render();await wait(600);};
  // Evelynn cachée : révélée pendant son tour pour attirer une unité
  for(let b=0;b<G.bfs.length&&!G.over;b++){
    const bf=G.bfs[b];
    if(canFlip(bf,"O")&&bf.hidden.k==="eve"){
      const mine=bf.units.filter(x=>x.owner==="O").reduce((n,x)=>n+might(x),0)+2;
      if(unitsOf("P").some(x=>bfOf(x)!==b&&might(x)<mine)){await playCard("O","eve",{from:"hidden",bf:b});await step();}
    }
  }
  // Sorts hors combat
  const pol=aiPol();
  const spells=async()=>{
  let acted=true, guard=0;
  while(acted&&!G.over&&guard++<12){
    acted=false;
    for(const k of [...new Set(O.hand)]){
      const f=FX[k]; if(!f||!f.aiMain&&k!=="sabotage"||aiFailed(k)||aiPolSkip(k)) continue;
      if(C[k].speed==="counter") continue;
      let T=null;
      if(k==="sabotage"){if(!G.P.hand.some(x=>C[x].type!=="unit"))continue;T=[];}
      else T=f.aiMain("O");
      if(!T) continue;
      const cost=spellCost("O",k,T,{}); if(!canPay("O",cost,true)) continue;
      await playCard("O",k,{from:"hand",T}); acted=true; await step(); break;
    }
  }
  };
  if(!(pol&&pol.spellsLast)) await spells();
  // Développement
  let placed=true, guard=0;
  while(placed&&!G.over&&guard++<20){
    placed=false;
    const reserve=pol&&pol.res!=null?pol.res:aiReserve(), en=readyE("O");
    const cands=O.hand.filter(k=>C[k].type==="unit").concat(O.champ&&!O.hand.includes(O.champ)?[O.champ]:[]).filter(k=>!aiPolSkip(k)).sort((a,b)=>pol&&pol.cheap?C[a].e-C[b].e:C[b].e-C[a].e);
    if(O.hand.includes("arise")&&!aiFailed("arise")&&sideEquipCount("O")>=3&&canPay("O",costOf("arise","O"),true)){await playCard("O","arise",{from:"hand"});placed=true;await step();continue;}
    for(const k of cands){
      if(aiFailed(k)) continue;
      if(k==="pyke"&&G.bfs.some(x=>x.ctrl==="O"&&canHideAt(x))&&O.hand.filter(x=>x==="pyke").length<2) continue;
      if((k==="darius"||k==="hopeful")&&O.played===0&&cands.some(x=>x!==k&&C[x].e<=2)) continue;
      const from=O.hand.includes(k)?"hand":"champ";
      const base=costOf(k,"O");
      if(base.e>en-reserve||!canPay("O",base,false)) continue;
      let acc=false; let extraF=false;
      if(C[k].acc&&canPay("O",costOf(k,"O",{acc:true}),false)&&costOf(k,"O",{acc:true}).e<=en-reserve) acc=true;
      if(k==="pyke"&&canPay("O",costOf(k,"O",{extraF:true}),false)) extraF=true;
      await playCard("O",k,{from,acc,extraF}); placed=true; await step(); break;
    }
    if(placed) continue;
    for(const k of O.hand.filter(x=>C[x].type==="gear"&&!aiFailed(x)&&!aiPolSkip(x)&&!(C[x].deploy&&typeof deployOK==="function"&&!G.bfs.some((b,i)=>deployOK("O",i))))){
      const viaLegend=hasLeg("O","azir")&&O.legendReady&&readyE("O")-reserve>=C[k].e+1;
      if(C[k].e<=readyE("O")-reserve&&(unitsOf("O").length||viaLegend)&&canPay("O",costOf(k,"O"),false)){await playCard("O",k,{from:"hand"});placed=true;await step();break;}
    }
    if(placed) continue;
    if(O.hand.includes("guards")&&!aiFailed("guards")&&canPay("O",costOf("guards","O"),true)&&C.guards.e<=readyE("O")-reserve&&!G.bfs.some(x=>x.ctrl==="O"&&canHideAt(x))){await playCard("O","guards",{from:"hand"});placed=true;await step();continue;}
    if(hasLeg("O","azir")&&O.playedGear&&O.legendReady&&canPay("O",{e:1,p:{}},false)){aiPay({e:1,p:{}},false,"Légende Azir");O.legendReady=false;await putUnit("O","sand",{isCard:false});log("Légende Azir : un Sand Soldier 2 Might arrive dans sa base.","O");placed=true;await step();continue;}
    if(O.gearFree.length&&unitsOf("O").length){const before=O.gearFree.length;await aiEquip();if(O.gearFree.length<before){placed=true;await step();}}
  }
  if(pol&&pol.spellsLast&&!G.over) await spells();
  const paws=unitsOf("O").find(u=>u.k==="paws"&&!u.emp);
  if(paws&&canPay("O",{e:7,p:{}},false)&&readyE("O")>=7){aiPay({e:7,p:{}},false,"Empower");paws.emp=7;log("Steel Paws est Empowered : +7 Might.","O");await step();}
  await XH.aiTurn();
  // Déplacements et attaques (nouveau plan : aiMovesV2 dans bot-avance.js ; l'ancien reste pour les essais A/B)
  if(botOn("moves")&&typeof aiMovesV2==="function") await aiMovesV2("O");
  else{
  const prio=[...G.bfs.keys()].sort((a,b)=>(G.bfs[b].ctrl==="P"?2:G.bfs[b].ctrl?0:1)-(G.bfs[a].ctrl==="P"?2:G.bfs[a].ctrl?0:1));
  for(const b of prio){
    if(G.over) break;
    const bf=G.bfs[b];
    const avail=O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(x)-might(y));
    if(!avail.length) break;
    const foes=bf.units.filter(u=>u.owner==="P"); const camp=bf.key==="warcamp"?1:0;
    if(!foes.length){
      if(bf.ctrl!=="O"&&!bf.units.some(u=>u.owner==="O")){const u=avail.find(x=>x.k!=="faefolk")||avail[0];await moveUnits("O",[u],b);await step();}
      continue;
    }
    const nd=foes.reduce((n,u)=>n+Math.max(1,might(u)+camp)-u.dmg,0);
    const defSum=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0);
    const trick=(O.hand.includes("punch")&&readyE("O")>=1)?5:((O.hand.some(k=>["disc","prep","cri"].includes(k)))&&readyE("O")>=2?2:0);
    const team=[];let sum=0;
    for(const u of [...avail].sort((x,y)=>might(y,true)-might(x,true))){if(sum>=nd&&sum>defSum)break;team.push(u);sum+=might(u,true)+camp;}
    if(sum+trick>=nd&&sum+trick>0){await moveUnits("O",team,b);await wait(300);}
  }
  }
  if(XH.aiEnd&&!G.over) await XH.aiEnd();
  // Cacher des cartes en fin de tour
  for(let b=0;b<G.bfs.length&&!G.over;b++){
    normCtrl(); const bf=G.bfs[b];
    if(bf.ctrl!=="O"||!canHideAt(bf)||!canPay("O",{e:0,p:{A:1}},false)) continue;
    const k=HIDE_PRIO.find(x=>O.hand.includes(x)&&C[x].hidden); if(!k) break;
    await hideCard("O",k,b); await step();
  }
  if(G.over){render();return;}
  endTurn("O"); G.phase="end"; render(); await wait(250);
  await startTurn(nextAfter("O"));
}
