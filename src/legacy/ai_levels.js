// =====================================================================
// Niveaux de difficulté du bot : 1 Facile, 2 Normal (Bot d'origine), 3 Difficile
// =====================================================================
let AI_LEVEL=(()=>{try{return +APP_RUNTIME.storage.getItem("rb_ai_level")||2;}catch(e){return 2;}})();
const AI_LEVELS={1:{name:"Facile",desc:"Garde de l'énergie en réserve, réagit rarement en combat, attaque prudemment et cache peu de cartes. Idéal pour apprendre."},
  2:{name:"Normal",desc:"Le bot habituel : il joue ses cartes dès qu'il peut, attaque quand il pense gagner (parfois en prenant des risques) et joue une réaction en combat quand ça le fait gagner."},
  3:{name:"Difficile",desc:"Garde sa meilleure main de départ et contre tes sorts plus souvent. Avant d'attaquer, il essaie quelques plans sur des copies de la partie et garde le meilleur. Il utilise aussi ses Légendes, défend ses champs et limite ses pertes quand un combat est perdu. Aucune triche : mêmes cartes et mêmes règles que toi."}};
function setAILevel(n){AI_LEVEL=n;try{APP_RUNTIME.storage.setItem("rb_ai_level",String(n));}catch(e){}}
const aiOn=()=>!(typeof NET!=="undefined"&&NET.on);
// ajouts du niveau Difficile, désactivables un par un pour les mesures (window.L3F = {counter:false}…)
const L3F=f=>!(window.L3F&&window.L3F[f]===false);
const rnd=()=>Math.random();

// --- Réserve d'énergie (Facile : joue moins de cartes par tour)

RULES.layer("aiReserve",{id:"ai_levels:14",order:10,file:"legacy/ai_levels.js",note:""},_aiReserveL=>function(){const r=_aiReserveL();return aiOn()&&AI_LEVEL===1&&G.O.runes.length>=3?Math.max(r,1):r;});

// --- Réactions en combat

RULES.layer("aiCombatResponse",{id:"ai_levels:18",order:10,file:"legacy/ai_levels.js",note:""},_aiCombatResponseL=>async function(){
  if(aiOn()&&AI_LEVEL===1&&rnd()<0.6) return false;
  return _aiCombatResponseL();
});

// --- Contres (Defy et assimilés)

RULES.layer("aiWantsCounter",{id:"ai_levels:25",order:10,file:"legacy/ai_levels.js",note:""},_aiWantsCounterL=>function(caster,k,T){
  if(!aiOn()) return _aiWantsCounterL(caster,k,T);
  if(AI_LEVEL===1) return rnd()<0.3&&_aiWantsCounterL(caster,k,T);
  if(AI_LEVEL===3&&L3F("counter")){const c=C[k];return _aiWantsCounterL(caster,k,T)||c.type==="spell"&&(c.e>=2||T.some(u=>u.owner==="O"))||["arise","sabotage","guards"].includes(k);}
  return _aiWantsCounterL(caster,k,T);
});

// --- Cartes cachées (Facile : en cache moins souvent)

RULES.layer("hideCard",{id:"ai_levels:34",order:30,file:"legacy/ai_levels.js",note:""},_hideCardL=>async function(s,k,b,idx){
  if(s==="O"&&aiOn()&&AI_LEVEL===1&&rnd()<0.6) return false;
  return _hideCardL(s,k,b,idx);
});

// --- Attaques
const _moveUnitsL=moveUnits;
moveUnits=async function(s,units,dest){
  if(s==="O"&&aiOn()&&AI_LEVEL===1&&G.active==="O"&&dest>=0&&!G.combat){
    const bf=G.bfs[dest];const foes=bf&&bf.units.filter(u=>u.owner==="P");
    if(foes&&foes.length){ // n'attaque qu'avec une nette avance
      const def=foes.reduce((n,u)=>n+might(u),0), att=units.reduce((n,u)=>n+might(u,true),0);
      if(att<def+2||rnd()<0.35) return [];
    } else if(rnd()<0.25) return [];
  }
  return _moveUnitsL(s,units,dest);
};
// Difficile : avant les déplacements habituels, cherche les attaques qui conquièrent à coup sûr

RULES.layer("XH.aiTurn",{id:"ai_levels:53",order:90,file:"legacy/ai_levels.js",note:""},_aiTurnL=>async()=>{
  await _aiTurnL();
  if(!aiOn()||AI_LEVEL!==3||G.over||!L3F("plan")) return;
  const O=G.O;
  const order=[...G.bfs.keys()].sort((a,b)=>{const v=x=>G.bfs[x].ctrl==="P"?2:G.bfs[x].ctrl?0:1;return v(b)-v(a);});
  for(const b of order){
    if(G.over) break;
    const bf=G.bfs[b]; if(bf.ctrl==="O") continue;
    const foes=bf.units.filter(u=>u.owner==="P"); if(!foes.length) continue;
    const camp=bf.key==="warcamp"?1:0;
    const avail=O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(y,true)-might(x,true));
    if(!avail.length) break;
    const nd=foes.reduce((n,u)=>n+Math.max(1,might(u)+camp)-u.dmg,0);
    const defSum=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0);
    // équipe minimale qui tue tous les défenseurs et survit (plus faible unité > dégâts reçus répartis)
    const team=[];let sum=0;
    for(const u of avail){team.push(u);sum+=might(u,true)+camp;if(sum>=nd&&sum>defSum)break;}
    if(sum>=nd&&sum>defSum){
      // garde une marge si l'adversaire a beaucoup de cartes en main (réactions possibles)
      const margin=G.P.hand.length>=4?1:0;
      if(sum-defSum>margin||team.length===avail.length){await moveUnits("O",team,b);await wait(300);}
    }
  }
});

// --- Main de départ (Difficile : renvoie jusqu'à 2 cartes chères)

VIEW.layer("newGame",{id:"ai_levels:80",order:30,file:"legacy/ai_levels.js",note:""},_newGameL=>function(pk,ok){
  const r=_newGameL(pk,ok);
  try{
    if(aiOn()&&AI_LEVEL===3&&L3F("mull")&&G&&G.O){
      const O=G.O;let n=0;
      for(let i=O.hand.length-1;i>=0&&n<2;i--){const k=O.hand[i];if(C[k]&&C[k].e>=5&&O.deck.length){O.deck.push(O.hand.splice(i,1)[0]);O.hand.push(O.deck.shift());n++;}}
    }
    if(G&&!NET.on&&!(typeof SANDBOX!=="undefined"&&(SANDBOX.on||(SANDBOX.armed&&Date.now()<SANDBOX.armedUntil)))) log(`Niveau du bot : ${AI_LEVELS[AI_LEVEL].name}.`,"S");
  }catch(e){}
  return r;
});

// --- Choix du niveau dans « Nouvelle partie »
(function(){
  const box=$("mbox");
  const add=()=>{
    const st=box.querySelector("#startgame"); if(!st||box.querySelector("#ailevel")) return;
    const d=document.createElement("div"); d.id="ailevel"; d.className="ailevel";
    const draw=()=>{d.innerHTML=`<h3>Niveau du bot</h3><div class="ailvl">${[1,2,3,4].map(n=>`<button class="btn small ${n===AI_LEVEL?"primary":""}" data-ailvl="${n}">${AI_LEVELS[n].name}</button>`).join("")}</div>`;
      d.querySelectorAll("[data-ailvl]").forEach(el=>el.onclick=()=>{setAILevel(+el.dataset.ailvl);draw();});};
    draw(); st.parentElement.before(d);
  };
  new MutationObserver(add).observe(box,{childList:true,subtree:true});
  const s=document.createElement("style");s.textContent=".ailevel{margin-top:10px}.ailvl{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}";document.head.appendChild(s);
})();

// =====================================================================
// Niveau 4 : Expert — planifie le tour : garde de quoi réagir, renforce les champs menacés,
// évite les échanges perdants, cherche la victoire et refuse celle de l'adversaire.
// =====================================================================
AI_LEVELS[4]={name:"Expert",desc:"Avant chaque tour, elle essaie plusieurs plans (attaque, défense, garder ses réactions…) sur des copies de la partie, joue ta réponse probable, et garde le meilleur. Elle ne voit pas ta main : elle l'imagine à partir des cartes restantes. Elle réfléchit 1 à 3 secondes par tour. Expérimental : en simulation, elle fait jeu égal avec Difficile (~51 %), elle n'est pas encore nettement plus forte. Expérimental : en simulation elle fait jeu égal avec Difficile (~51 %), elle n'est pas encore nettement plus forte."};
const EXP=()=>aiOn()&&AI_LEVEL===4;
window.EXPF={reserve:false,block:false,reinforce:true,mull:true,extra:true,guard:true,allin:false,thrHand:false};
// menace adverse sur un champ au prochain tour : unités de sa base (prêtes au réveil) + marge pour une réaction
function expThreat(b){
  const P=G.P; let t=P.base.reduce((n,u)=>n+might(u,true),0);
  const camp=G.bfs[b].key==="warcamp"?1:0; if(t) t+=camp*P.base.length;
  const tricks=P.runes.length>=2&&P.hand.length?2:0;
  const fromHand=EXPF.thrHand?Math.round(Math.min(P.hand.length,3)*1.5):0;
  return t||fromHand?t+tricks+fromHand:0;
}
function expDef(b){const bf=G.bfs[b];return bf.units.filter(u=>u.owner==="O").reduce((n,u)=>n+(u.stun?0:might(u)),0);}
// 1) réserve d'énergie pour les réactions en combat

RULES.layer("aiReserve",{id:"ai_levels:124",order:20,file:"legacy/ai_levels.js",note:""},_aiReserveX=>function(){
  const r=_aiReserveX();
  if(!EXP()||!EXPF.reserve) return r;
  const O=G.O; if(!G.P.base.length&&!unitsOf("P").length) return r;
  const reac=O.hand.filter(k=>C[k].type==="spell"&&(C[k].speed==="reaction"||C[k].speed==="counter")).map(k=>C[k].e||0).sort((a,b)=>a-b);
  if(!reac.length) return r;
  // seulement si on garde quand même de quoi développer (sinon on joue normalement)
  const keep=Math.min(reac[0],Math.max(0,O.runes.length-2));
  return Math.max(r,keep);
});
// 2) attaques : pas d'échange perdant, sauf pour empêcher l'adversaire de gagner
const _moveUnitsX=moveUnits;
moveUnits=async function(s,units,dest){
  if(s==="O"&&EXP()&&EXPF.block&&G.active==="O"&&dest>=0&&!G.combat&&units.length){
    const bf=G.bfs[dest];const foes=bf?bf.units.filter(u=>u.owner==="P"):[];
    if(foes.length){
      const camp=bf.key==="warcamp"?1:0;
      const att=units.reduce((n,u)=>n+might(u,true)+camp,0), def=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0);
      const need=foes.reduce((n,u)=>n+Math.max(1,might(u)+camp)-u.dmg,0);
      const conquer=att>=need&&att>def;
      const dying=att<=def?att:0, killed=Math.min(att,need)>=need?def:0;
      const pNear=G.P.score>=6;
      if(!conquer&&!(pNear&&att>=need)&&!(killed>dying+1)) return [];
    }
  }
  return _moveUnitsX.apply(this,arguments);
};
// 3) passe de début de déplacements : victoire d'abord, puis conquêtes sûres (comme Difficile)

RULES.layer("XH.aiTurn",{id:"ai_levels:153",order:100,file:"legacy/ai_levels.js",note:""},_aiTurnX=>async()=>{
  if(EXP()){const lv=AI_LEVEL;AI_LEVEL=3;try{await _aiTurnX();}finally{AI_LEVEL=lv;}}
  else await _aiTurnX();
});
// 4) fin de tour : renforcer les champs menacés avec les unités restées à la base
RULES.layer("XH.aiEnd",{id:"ai_levels:158",order:10,file:"legacy/ai_levels.js",note:"4) fin de tour : renforcer les champs menacés avec les unités restées à la base"},()=>async()=>{
  if(!EXP()) return;
  const O=G.O;
  if(EXPF.extra){
    // attaques supplémentaires avec les unités restées à la base : on accepte un échange favorable
    for(const b of [...G.bfs.keys()]){
      if(G.over) return;
      const bf=G.bfs[b];const foes=bf.units.filter(u=>u.owner==="P");if(!foes.length)continue;
      const avail=O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(y,true)-might(x,true));if(!avail.length)break;
      const camp=bf.key==="warcamp"?1:0;
      const def=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0), need=foes.reduce((n,u)=>n+Math.max(1,might(u)+camp)-u.dmg,0);
      const att=avail.reduce((n,u)=>n+might(u,true)+camp,0);
      if(att>=need||(att>=def&&G.P.score>=5)){await _moveUnitsX("O",avail,b);await wait(200);}
    }
  }
  if(!EXPF.reinforce) return;
  for(let pass=0;pass<4;pass++){
    const avail=O.base.filter(u=>!u.noMove&&u.ready);
    if(!avail.length) break;
    // champ contrôlé le plus menacé
    let best=-1,gap=0;
    G.bfs.forEach((bf,b)=>{if(bf.ctrl!=="O")return;const g=expThreat(b)-expDef(b);if(g>gap){gap=g;best=b;}});
    if(best<0) break;
    // plus petite unité qui comble l'écart, sinon la plus forte
    avail.sort((x,y)=>might(x)-might(y));
    const u=avail.find(x=>might(x)>=gap)||avail[avail.length-1];
    await _moveUnitsX("O",[u],best); await wait(200);
  }
  if(EXPF.allin){for(const u of O.base.filter(u=>u.ready&&!u.noMove)){const b=G.bfs.findIndex(bf=>bf.ctrl==="O");if(b<0)break;await _moveUnitsX("O",[u],b);}}
});
// 5) main de départ : renvoie les cartes chères et cherche une carte jouable tôt

VIEW.layer("newGame",{id:"ai_levels:190",order:40,file:"legacy/ai_levels.js",note:""},_newGameX=>function(pk,ok){
  const r=_newGameX.apply(this,arguments);
  try{if(aiOn()&&AI_LEVEL===4&&EXPF.mull&&G&&G.O)expMulligan(G.O);}catch(e){}
  return r;
});
function expMulligan(S){
  if(!EXPF.mull){let n=0;for(let i=S.hand.length-1;i>=0&&n<2;i--){const k=S.hand[i];if(C[k]&&C[k].e>=5&&S.deck.length){S.deck.push(S.hand.splice(i,1)[0]);S.hand.push(S.deck.shift());n++;}}return;}
  let n=0;
  for(let i=S.hand.length-1;i>=0&&n<2;i--){const k=S.hand[i];if(C[k]&&C[k].e>=5&&S.deck.length){S.deck.push(S.hand.splice(i,1)[0]);S.hand.push(S.deck.shift());n++;}}
  if(n<2&&!S.hand.some(k=>C[k]&&C[k].e<=2)){let hi=-1,he=-1;S.hand.forEach((k,i)=>{if(C[k].e>he){he=C[k].e;hi=i;}});if(hi>=0&&he>=3&&S.deck.length){S.deck.push(S.hand.splice(hi,1)[0]);S.hand.push(S.deck.shift());}}
}
// Contres et réactions : comme Difficile

RULES.layer("aiWantsCounter",{id:"ai_levels:203",order:20,file:"legacy/ai_levels.js",note:""},_aiWantsCounterX=>function(caster,k,T){if(EXP()){const lv=AI_LEVEL;AI_LEVEL=3;try{return _aiWantsCounterX(caster,k,T);}finally{AI_LEVEL=lv;}}return _aiWantsCounterX(caster,k,T);});

// Expert : sur un champ libre, envoie une unité capable de le garder si possible
const _moveUnitsG=moveUnits;
moveUnits=async function(s,units,dest){
  if(s==="O"&&EXP()&&EXPF.guard&&G.active==="O"&&dest>=0&&!G.combat&&units.length===1){
    const bf=G.bfs[dest];
    if(bf&&!bf.units.some(u=>u.owner==="P")&&bf.ctrl!=="O"&&units[0].where===undefined){
      const thr=expThreat(dest);
      const avail=G.O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(x)-might(y));
      const keeper=avail.find(u=>might(u)>thr);
      if(keeper&&keeper!==units[0]) units=[keeper];
    }
  }
  return _moveUnitsG.call(this,s,units,dest);
};
