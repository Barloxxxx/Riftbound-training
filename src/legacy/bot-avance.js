// Bot : capacités qu'il n'utilisait jamais (relevées par tools/bot-audit.mjs → docs/BOT-AUDIT.md).
// Ce sont des choix de jeu du bot, pas des règles : tout passe par les actions légales (useLegend, playCard).
//  1) Légende Mordekaiser : bannir une carte de la défausse quand la Puissance qu'elle donne permet de jouer
//     une unité ou un équipement de la main (sinon le bot l'ignorait).
//  2) Fin de tour : une unité épuisée restée en base conquiert un champ vide (Légende Yasuo, Ride the Wind).
//  3) Combat : Légendes Kennen (Assault 2), Mel (−2 Might) et Shen (Tank) proposées comme réactions ; la
//     simulation du combat (simulateH) décide si elles changent l'issue, comme pour les sorts.
//  4) Platewyrm Egg : l'énergie qui manque pour jouer une carte.
//  5) Combat perdu : sauver ce qui peut l'être (Sacrifice, Retreat, Légende Pyke, Emperor's Divide).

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
  next=>async function(){ try{if(botOn()){await aiMordeLegend("O");await aiEnergyGear("O");}}catch(e){console.warn(e);} return next.apply(this,arguments); });
RULES.layer("XH.aiEnd",{id:"bot-avance:37",order:200,file:"legacy/bot-avance.js",note:"Bot : conquérir un champ vide (Légende Yasuo, Ride the Wind)"},
  next=>async function(){ const r=await next.apply(this,arguments); try{if(!G.over&&G.active==="O"&&botOn())await aiLateConquer("O");}catch(e){console.warn(e);} return r; });

// 4) Ressource en plus avant de jouer : Platewyrm Egg (épuiser : +1 énergie, +2 si Empowered) quand il manque
//    juste cette énergie pour jouer une unité ou un équipement de la main.
async function aiEnergyGear(s){
  for(const g of [...gearOf(s)]){
    if(g.k!=="v075"||!g.ready) continue;
    const n=g.pw?2:1, S=G[s];
    const want=[...new Set(S.hand)].filter(k=>(C[k].type==="unit"||C[k].type==="gear")&&!aiFailed(k)).sort((a,b)=>C[b].e-C[a].e);
    if(!want.length||want.some(k=>canPay(s,costOf(k,s),false))) continue;
    S.pool.e+=n; const k=want.find(x=>canPay(s,costOf(x,s),false)); S.pool.e-=n;
    if(!k) continue;
    await gearAct(s,g.gid); await playCard(s,k,{from:"hand"}); render();
  }
}

// 5) Combat perdu : limiter les pertes. Une unité du bot va mourir et la retirer ne change ni l'issue du combat
//    ni les pertes adverses : Sacrifice (si elle est Mighty : piocher 2), Légende Pyke ou Retreat (la reprendre
//    en main), Emperor's Divide (ramener toutes ses unités du combat en base).
function aiDoomed(s){
  const b=G.combat.b, sAtt=G.combat.att===s;
  const mine=G.bfs[b].units.filter(u=>u.owner===s), foes=G.bfs[b].units.filter(u=>u.owner!==s);
  let dmg=foes.reduce((n,u)=>n+(u.stun?0:might(u,!sAtt)),0);
  const out=[];
  for(const u of sortForDamage(mine,x=>Math.max(1,might(x,sAtt)))){const need=Math.max(1,might(u,sAtt))-u.dmg;if(dmg>=need){dmg-=need;out.push(u);}else dmg=0;}
  return out;
}
function aiHarmless(s,uids){ // retirer ces unités ne change ni l'issue ni les pertes adverses
  const b=G.combat.b, foeAlive=r=>G.combat.att===s?r.defAlive:r.attAlive;
  const r0=simulateH(b), r1=simulateH(b,{remove:new Set(uids)});
  return goodFor(s,r0)===goodFor(s,r1)&&foeAlive(r0)===foeAlive(r1);
}
async function aiCombatSalvage(s){
  const c=G.combat; if(!c||c.salvaged) return false;
  const b=c.b, doomed=aiDoomed(s).filter(u=>locate(u.uid)); if(!doomed.length) return false;
  const hand=G[s].hand, spellOk=(k,T)=>hand.includes(k)&&!aiFailed(k)&&canPay(s,spellCost(s,k,T,{}),true);
  const go=async(pick,fn)=>{c.salvaged=true;AIPICK=pick;try{await fn();}finally{AIPICK=null;}return true;};
  const big=[...doomed].sort((x,y)=>C[y.k].e-C[x.k].e);
  const sac=big.find(u=>mighty(u)&&aiHarmless(s,[u.uid]));
  if(sac&&spellOk("u173",[])) return go({u:sac},()=>playCard(s,"u173",{from:"hand",forceBF:b}));
  const keep=big.find(u=>!C[u.k].token&&C[u.k].e>=2&&aiHarmless(s,[u.uid]));
  if(keep){
    const L=LEGS.pyke;
    if(hasLeg(s,"pyke")&&G[s].legendReady&&L.act.can(s)&&canPay(s,L.act.cost,false)) return go({u:keep},()=>useLegend(s));
    if(spellOk("retreat",[keep])) return go({u:keep},()=>playCard(s,"retreat",{from:"hand",T:[keep],forceBF:b}));
  }
  const mine=G.bfs[b].units.filter(u=>u.owner===s);
  const lost=doomed.filter(u=>!C[u.k].token).reduce((n,u)=>n+C[u.k].e,0);
  if(C.s043&&lost>=C.s043.e+2&&spellOk("s043",[])&&aiHarmless(s,mine.map(u=>u.uid))) return go(null,()=>playCard(s,"s043",{from:"hand",forceBF:b}));
  return false;
}
RULES.layer("aiCombatResponse",{id:"bot-avance:80",order:200,file:"legacy/bot-avance.js",note:"Bot : combat perdu, limiter les pertes (Sacrifice, Retreat, Légende Pyke, Emperor's Divide)"},
  next=>async function(){ const r=await next.apply(this,arguments); if(r||!botOn()) return r; try{return await aiCombatSalvage("O");}catch(e){console.warn(e);return false;} });

// 3) Légendes en combat (évaluées par la simulation du combat, comme les sorts de réaction)
RULES.layer("aiCombatCandidates",{id:"bot-avance:42",order:10,file:"legacy/bot-avance.js",note:"Bot : Légendes Kennen, Mel et Shen en combat"},
  next=>function(){
    const opts=next.apply(this,arguments);
    if(!botOn()) return opts;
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
