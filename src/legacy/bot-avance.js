// Bot : capacités qu'il n'utilisait jamais (relevées par tools/bot-audit.mjs → docs/BOT-AUDIT.md).
// Ce sont des choix de jeu du bot, pas des règles : tout passe par les actions légales (useLegend, playCard).
//  1) Légende Mordekaiser : bannir une carte de la défausse quand la Puissance qu'elle donne permet de jouer
//     une unité ou un équipement de la main (sinon le bot l'ignorait).
//  2) Fin de tour : une unité épuisée restée en base conquiert un champ vide (Légende Yasuo, Ride the Wind).
//  3) Combat : Légendes Kennen (Assault 2), Mel (−2 Might) et Shen (Tank) proposées comme réactions ; la
//     simulation du combat (simulateH) décide si elles changent l'issue, comme pour les sorts.

// 1) Mordekaiser, au moment où le bot place ses cartes (avant ses déplacements)
async function aiMordeLegend(s){
  const S=G[s]; if(!hasLeg(s,"morde")||!S.legendReady) return;
  const L=LEGS.morde; if(!L||!L.act||!L.act.can(s)) return;
  const want=[...new Set(S.hand)].filter(k=>(C[k].type==="unit"||C[k].type==="gear")&&!aiFailed(k)).sort((a,b)=>C[b].e-C[a].e);
  if(!want.length||want.some(k=>canPay(s,costOf(k,s),false))) return; // déjà jouable sans la Légende
  S.pool.X=(S.pool.X||0)+1;S.mordeX=(S.mordeX||0)+1;
  const k=want.find(x=>canPay(s,costOf(x,s),false));
  S.pool.X--;S.mordeX--;
  if(!k||!(await useLegend(s))) return;
  await playCard(s,k,{from:"hand"}); render();
}

// 2) Conquérir un champ vide en fin de tour avec une unité épuisée restée en base
async function aiLateConquer(s){
  for(let guard=0;guard<3&&!G.over;guard++){
    const free=G.bfs.map((b,i)=>i).filter(i=>!G.bfs[i].units.length&&G.bfs[i].ctrl!==s);
    const tired=G[s].base.filter(u=>u.owner===s&&!u.ready&&!u.noMove);
    if(!free.length||!tired.length) return;
    const u=strongestOf(tired), b=free[0];
    AIPICK={u,b};
    try{
      const L=LEGS.yasuo;
      if(hasLeg(s,"yasuo")&&G[s].legendReady&&L.act.can(s)&&canPay(s,L.act.cost,false)){ if(await useLegend(s)) continue; }
      if(G[s].hand.includes("o173")&&!aiFailed("o173")&&canPay(s,spellCost(s,"o173",[u],{}),true)){ await playCard(s,"o173",{from:"hand",T:[u]}); continue; }
    }finally{AIPICK=null;}
    return;
  }
}

RULES.layer("XH.aiTurn",{id:"bot-avance:35",order:200,file:"legacy/bot-avance.js",note:"Bot : Légende Mordekaiser pour jouer une unité ou un équipement"},
  next=>async function(){ try{await aiMordeLegend("O");}catch(e){console.warn(e);} return next.apply(this,arguments); });
RULES.layer("XH.aiEnd",{id:"bot-avance:37",order:200,file:"legacy/bot-avance.js",note:"Bot : conquérir un champ vide (Légende Yasuo, Ride the Wind)"},
  next=>async function(){ const r=await next.apply(this,arguments); try{if(!G.over&&G.active==="O")await aiLateConquer("O");}catch(e){console.warn(e);} return r; });

// 3) Légendes en combat (évaluées par la simulation du combat, comme les sorts de réaction)
RULES.layer("aiCombatCandidates",{id:"bot-avance:42",order:10,file:"legacy/bot-avance.js",note:"Bot : Légendes Kennen, Mel et Shen en combat"},
  next=>function(){
    const opts=next.apply(this,arguments);
    try{
      const s="O", b=G.combat.b, L=LEGS[legendOf(s)];
      if(!L||!L.act||!G[s].legendReady||!L.act.can(s)||!canPay(s,L.act.cost||{e:0,p:{}},false)) return opts;
      const mine=G.bfs[b].units.filter(u=>u.owner===s), foes=G.bfs[b].units.filter(u=>u.owner!==s);
      const use=pick=>async()=>{AIPICK=pick;try{return await useLegend(s);}finally{AIPICK=null;}};
      if(hasLeg(s,"kennen")&&G.combat.att===s){const t=strongestOf(mine);if(t)opts.push({c:0.3,hyp:{plus:{[t.uid]:2}},go:use({u:t})});}
      if(hasLeg(s,"mel")) for(const t of foes) opts.push({c:0.3,hyp:{plus:{[t.uid]:-2}},go:use({u:t})});
      if(hasLeg(s,"shen")&&mine.length>=2) for(const t of mine) opts.push({c:0.2,hyp:{tank:new Set([t.uid])},go:use({u:t})});
    }catch(e){console.warn(e);}
    return opts;
  });
