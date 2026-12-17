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
  next=>async function(){ const r=await next.apply(this,arguments); try{if(!G.over&&G.active==="O"&&botOn("defend"))await aiDefend("O");if(!G.over&&G.active==="O"&&botOn())await aiLateConquer("O");}catch(e){console.warn(e);} return r; });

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
  // réaction peu coûteuse (Légende Shen/Mel, petit sort) qui sauve au moins une unité sans épargner d'ennemi
  if(botOn("lessloss")){
    const mineAlive=r=>c.att===s?r.attAlive:r.defAlive, foeAlive=r=>c.att===s?r.defAlive:r.attAlive, r0=simulateH(b);
    const best=aiCombatCandidates().filter(o=>o.c<=1.5).map(o=>({o,r:simulateH(b,o.hyp)}))
      .filter(x=>mineAlive(x.r)>mineAlive(r0)&&foeAlive(x.r)<=foeAlive(r0))
      .sort((x,y)=>mineAlive(y.r)-mineAlive(x.r)||x.o.c-y.o.c)[0];
    if(best){c.salvaged=true;await best.o.go();return true;}
  }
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

// 6) Plan de déplacement et d'attaque (remplace l'ancien quand botOn("moves")).
//  - Chaque attaque est vérifiée par un combat simulé (Tank, Backline, unités étourdies, dégâts déjà subis),
//    avec une marge si l'adversaire a des runes prêtes et des cartes en main (il peut réagir) ; le bot compte
//    aussi ses propres sorts de combat. Il n'attaque que s'il gagne ET garde au moins une unité.
//  - Il envoie l'équipe la plus petite qui gagne (les autres unités restent disponibles pour un autre champ).
//  - Unités avec Ganking sur un champ (sans le laisser vide) : elles peuvent aller attaquer un autre champ.
//  - Légende Miss Fortune : donne Ganking à une unité d'un champ si c'est ce qui permet de gagner une attaque.
function aiFight(att,def,b,bonusAtt,bonusDef){
  const camp=G.bfs[b].key==="warcamp"?1:0;
  const ent=(u,isAtt)=>({m:Math.max(0,might(u,isAtt))+camp,dmg:u.dmg||0,tank:hasTank(u),back:!!C[u.k].backline,stun:!!u.stun});
  const A=att.map(u=>ent(u,true)), D=def.map(u=>ent(u,false));
  const boost=(L,n)=>{if(n>0&&L.length){const t=L.reduce((a,x)=>x.m>a.m?x:a);t.m+=n;}};
  boost(A,bonusAtt||0); boost(D,bonusDef||0);
  const total=L=>L.reduce((n,e)=>n+(e.stun?0:e.m),0);
  const kills=(dmg,L)=>{let c=0;[...L].sort((x,y)=>(y.tank?1:0)-(x.tank?1:0)||(x.back?1:0)-(y.back?1:0)||(x.m-x.dmg)-(y.m-y.dmg)).forEach(e=>{const need=Math.max(1,e.m)-e.dmg;if(dmg>=need){dmg-=need;c++;}else dmg=0;});return c;};
  return {attAlive:A.length-kills(total(D),A),defAlive:D.length-kills(total(A),D)};
}
// Réglages « tenir le terrain » essayés sur le banc (tools/bot-ab.mjs, RB_AB_JS="window.AIMV_A={...}") : seul le
// nouveau bot (deck A) les utilise ; en vraie partie, AIMV_A est vide et ce sont les valeurs par défaut ci-dessous.
const AIMV_DEF={};
function aiTerrain(){return botOn("terrain")?Object.assign({},AIMV_DEF,window.AIMV_A||{}):{};}
async function aiMovesV2(s){
  const S=G[s], opp=ENEMY(s);
  const oppRunes=G[opp].runes.filter(r=>r.ready).length;
  const P=Object.assign({risk:0,trade:false},window.AIMV||{},aiTerrain()); // réglages (essais A/B : window.AIMV ; nouveau bot : AIMV_A)
  const risk=P.risk*(G[opp].hand.length?(oppRunes>=3?2:oppRunes>=1?1:0):0); // l'adversaire peut renforcer un défenseur
  const trick=(S.hand.includes("punch")&&readyE(s)>=1)?3:(S.hand.some(k=>["disc","prep","cri"].includes(k))&&readyE(s)>=2?2:0);
  const pri=b=>{const bf=G.bfs[b];return bf.ctrl===opp?2:bf.ctrl?0:1;};
  const order=[...G.bfs.keys()].sort((a,b)=>pri(b)-pri(a)||G.bfs[a].units.length-G.bfs[b].units.length);
  const free=u=>u.owner===s&&u.ready&&!u.noMove;
  const notAlone=u=>G.bfs[bfOf(u)].units.filter(x=>x.owner===s).length>1;
  for(const b of order){
    if(G.over) break;
    const bf=G.bfs[b], foes=bf.units.filter(u=>u.owner!==s);
    const base=S.base.filter(free);
    const gankers=allUnits().filter(u=>free(u)&&atBF(u)&&bfOf(u)!==b&&hasGank(u)&&notAlone(u));
    const pool=[...base,...gankers].sort((x,y)=>might(y,true)-might(x,true));
    if(!foes.length){
      if(bf.ctrl!==s&&!bf.units.some(u=>u.owner===s)&&base.length){
        let u=[...base].sort((x,y)=>might(x)-might(y)).find(x=>x.k!=="faefolk")||base[0];
        if(P.keeper){ // une unité qui résiste à l'attaque adverse du prochain tour, si possible
          const thr=G[opp].base.filter(x=>!x.noMove).reduce((n,x)=>n+might(x,true),0)+(G[opp].hand.length&&oppRunes?1:0);
          const k=[...base].sort((x,y)=>might(x)-might(y)).find(x=>might(x)>thr); if(k) u=k;
        }
        await moveUnits(s,[u],b); await wait(300);
      }
      continue;
    }
    const wins=team=>{const r=aiFight(team,foes,b,Math.max(0,trick-risk),Math.max(0,risk-trick));return r.defAlive===0&&(r.attAlive>0||(P.trade&&bf.ctrl===opp));};
    const smallest=list=>{const team=[];for(const u of list){team.push(u);if(wins(team))break;}if(!wins(team))return null;
      for(const u of [...team].sort((x,y)=>might(x,true)-might(y,true))) if(team.length>1){const t2=team.filter(x=>x!==u);if(wins(t2))team.splice(team.indexOf(u),1);}
      return team;};
    let team=pool.length?smallest(pool):null, mfUnit=null;
    if(!team&&hasLeg(s,"mf")&&S.legendReady&&LEGS.mf.act.can(s)){
      for(const u of allUnits().filter(x=>free(x)&&atBF(x)&&bfOf(x)!==b&&!hasGank(x)&&notAlone(x)).sort((x,y)=>might(y,true)-might(x,true))){
        const t=smallest([u,...pool].sort((x,y)=>might(y,true)-might(x,true)));
        if(t&&t.includes(u)){team=t;mfUnit=u;break;}
      }
    }
    if(!team) continue;
    if(mfUnit){AIPICK={u:mfUnit};try{if(!(await useLegend(s)))continue;}finally{AIPICK=null;}}
    await moveUnits(s,team,b); await wait(300);
  }
}

// 7) Fin de tour : défendre ses champs. Si toutes les unités adverses (prêtes au prochain tour) prenaient un
//    champ que le bot tient, il y envoie le plus petit groupe d'unités restées en base qui l'empêche.
//    (Avant, seul le niveau Expert renforçait ses champs : les unités restaient en base.)
async function aiDefend(s){
  const S=G[s], opp=ENEMY(s);
  const threat=b=>allUnits().filter(u=>u.owner===opp&&(bfOf(u)<0||(bfOf(u)!==b&&hasGank(u)))&&!u.noMove);
  const mine=G.bfs.map((bf,i)=>i).filter(i=>G.bfs[i].ctrl===s&&!G.bfs[i].units.some(u=>u.owner===opp));
  const extra=G[opp].hand.length?1:0; // il peut aussi jouer une unité ou un sort
  const T=aiTerrain();
  const lost=(b,def)=>{const att=threat(b);if(!att.length)return false;const r=aiFight(att,def,b,extra,0);return r.defAlive===0&&r.attAlive>0;};
  for(const b of mine.sort((x,y)=>(G.bfs[x].units.length)-(G.bfs[y].units.length))){
    if(G.over) return;
    const here=G.bfs[b].units.filter(u=>u.owner===s);
    if(!lost(b,here)) continue;
    const pool=S.base.filter(u=>u.owner===s&&u.ready&&!u.noMove).sort((x,y)=>might(y)-might(x));
    const team=[];let ok=false;
    for(const u of pool){team.push(u);if(!lost(b,[...here,...team])){ok=true;break;}}
    if(!ok&&T.defTrade){ // impossible à tenir : défendre quand même si l'adversaire y perd plus que nous
      const att=threat(b);const r=aiFight(att,[...here,...pool],b,extra,0);
      const lostOpp=att.length-r.attAlive, lostMe=here.length+pool.length-r.defAlive;
      if(pool.length&&lostOpp>lostMe){await moveUnits(s,pool,b);await wait(250);}
      continue;
    }
    if(!ok) continue; // impossible à tenir : on garde les unités pour attaquer plus tard
    for(const u of [...team].sort((x,y)=>might(x)-might(y))) if(team.length>1){const t2=team.filter(x=>x!==u);if(!lost(b,[...here,...t2]))team.splice(team.indexOf(u),1);}
    await moveUnits(s,team,b); await wait(250);
  }
  // Course aux points : si tenir ses champs jusqu'à son prochain tour suffit pour gagner (le 8ᵉ point vient de
  // l'Occupation), toutes les unités restées en base vont défendre, d'abord là où la menace est la plus forte.
  if(T.race&&!G.over){
    const held=G.bfs.map((bf,i)=>i).filter(i=>G.bfs[i].ctrl===s&&!G.bfs[i].units.some(u=>u.owner===opp));
    if(held.length&&S.score+held.length>=8){
      for(const u of S.base.filter(u=>u.owner===s&&u.ready&&!u.noMove).sort((x,y)=>might(y)-might(x))){
        if(G.over) return;
        const gap=b=>threat(b).reduce((n,x)=>n+might(x,true),0)-G.bfs[b].units.filter(x=>x.owner===s).reduce((n,x)=>n+might(x),0);
        const b=[...held].sort((x,y)=>gap(y)-gap(x))[0]; if(gap(b)<=-2) break;
        await moveUnits(s,[u],b); await wait(200);
      }
    }
  }
}

// 3) Légendes en combat (évaluées par la simulation du combat, comme les sorts de réaction)
RULES.layer("aiCombatCandidates",{id:"bot-avance:42",order:10,file:"legacy/bot-avance.js",note:"Bot : Légendes Kennen, Mel et Shen en combat"},
  next=>function(){
    const opts=next.apply(this,arguments);
    if(!botOn()) return opts;
    try{ // Orb of Regret (épuiser : −1 Might à une unité) : gratuit, utile en combat
      const s="O", b=G.combat.b;
      for(const g of gearOf(s).filter(x=>x.k==="o090"&&x.ready))
        for(const t of G.bfs[b].units.filter(u=>u.owner!==s&&might(u)>1))
          opts.push({c:0.1,hyp:{plus:{[t.uid]:-1}},go:async()=>{AIPICK={u:t};try{return await gearAct(s,g.gid);}finally{AIPICK=null;}}});
    }catch(e){console.warn(e);}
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
