// =====================================================================
// Interactions délicates (vérifiées avec les décisions d'arbitrage)
// =====================================================================
// « Ne peut pas bouger ce tour-ci » : bloque aussi les déplacements par effet.
// Vex, Apathetic n'interdit le déplacement qu'à l'adversaire (le propriétaire de l'unité) ;
// Hunker Down et Entrenched Boar l'interdisent à tout le monde.
function canMoveBy(u,s){if(!u||!u.noMove)return true;return u.noMoveOwn?s!==u.owner:false;}
function noMoveLog(u){log(`${nm(u.k)} ne peut pas bouger ce tour-ci.`,u.owner);}
(function(){
  const _mf=moveFx;moveFx=async function(s,u,dest,label,o){if(u&&!canMoveBy(u,s)){noMoveLog(u);return;}return _mf.apply(this,arguments);};
  const _ma=moveAny;moveAny=async function(s,u,label){if(u&&!canMoveBy(u,s)){noMoveLog(u);return;}return _ma.apply(this,arguments);};
  const _mt=moveTo;moveTo=function(u,b){if(u&&!canMoveBy(u,u.owner)&&(G.active===u.owner||!u.noMoveOwn)){noMoveLog(u);return;}return _mt.apply(this,arguments);};
})();
// Deflect : choisir une unité adverse avec Deflect via une capacité coûte aussi 1 rune (les sorts le paient déjà).
(function(){const _cu=chooseUnit;chooseUnit=async function(s,o){
  if(G.spellTargeting||!o||o.noChoose||typeof o.filter!=="function")return _cu.apply(this,arguments);
  const tax=x=>x&&x.owner!==s?deflectN(x):0,f=o.filter;
  const u=await _cu(s,{...o,filter:x=>f(x)&&(!tax(x)||canPay(s,{e:0,p:{A:tax(x)}},false))});
  if(u&&tax(u)){const n=tax(u);const ok=await pay(s,{e:0,p:{A:n}},false,`Deflect (${nm(u.k)})`);if(!ok)return null;log(`Deflect : ${n} Puissance payée pour choisir ${nm(u.k)}.`,s);}
  return u;};})();
// Imperial Decree : ne tue que les unités qui subissent des dégâts APRÈS sa résolution (pas les dégâts déjà marqués)
(function(){
  const mark=(list,f)=>{const before=new Map(list.map(u=>[u,u.dmg]));const r=f();if(G&&G.decree)list.forEach(u=>{if(u&&u.dmg>before.get(u))(u.tmp=u.tmp||{}).decreeHit=true;});return r;};
  const _sd=spellDamage;spellDamage=function(u,n){return mark([u],()=>_sd.apply(this,arguments));};
  const _as=assign;assign=function(dmg,targets,asAtt){return mark(targets,()=>_as.apply(this,arguments));};
})();
// Morts simultanées : on mémorise qui était présent au moment des morts (Lonely Poro « mort seule », règle historique)
(function(){const _cd=checkDeaths;checkDeaths=function(){
  try{allUnits().forEach(u=>{if(u.tmp)u.tmp.hadPeer=false;});const dying=allUnits().filter(u=>locate(u.uid)&&lethal(u));
    G.dyingBatch=dying;for(const u of dying){(u.tmp=u.tmp||{}).dyingNow=true;const L=locate(u.uid);const arr=L?L.arr:[];(u.tmp=u.tmp||{}).hadPeer=arr.some(x=>x!==u&&x.owner===u.owner);}}catch(e){}
  try{return _cd.apply(this,arguments);}finally{G.dyingBatch=null;allUnits().forEach(u=>{if(u.tmp)u.tmp.dyingNow=false;});}};
  if(typeof FX!=="undefined"&&FX.s036&&FX.s036.dk){const _dk=FX.s036.dk;FX.s036.dk=(u,s,lb)=>{if(u.tmp&&u.tmp.hadPeer){log("Lonely Poro n'est pas mort seul : pas de pioche.",s);return;}return _dk(u,s,lb);};}
})();
// Not So Fast / Repulse contre les CAPACITÉS ennemies qui choisissent une unité alliée (les sorts étaient déjà gérés)
(function(){const _cu=chooseUnit;chooseUnit=async function(s,o){
  const u=await _cu.apply(this,arguments);
  try{
    if(!u||G.spellTargeting||u.owner===s||G.abCounterBusy||(o&&o.noChoose))return u;
    if(o&&o.prompt&&/tu dois|tue une de tes|choisis une de tes/i.test(o.prompt))return u;
    const d=u.owner,S=G[d];if(S.noSpells)return u;
    const opts=["s045","u106"].filter(ck=>S.hand.includes(ck)&&(ck!=="u106"||atBF(u))&&canPay(d,costOf(ck,d),true));
    if(!opts.length)return u;
    G.abCounterBusy=true;
    try{
      for(const ck of opts){
        const title=`Contrer avec ${nm(ck)} ?`,body=`Une capacité adverse choisit <b>${nm(u.k)}</b>. ${nm(ck)} peut la contrer.`;let y;
        if(typeof SIM!=="undefined"&&SIM)y=might(u)>=3;else if(d==="P")y=await pickOptionP(title,body,[{label:`Contrer avec ${nm(ck)}`,value:true},{label:"Laisser passer",value:false}]);
        else if(typeof isRemote==="function"&&isRemote(d))y=await chooseOpt(d,{title,body,options:[{label:"Contrer",value:true},{label:"Laisser passer",value:false}]});
        else y=might(u)>=3||(C[u.k].e||0)>=4;
        if(!y)continue;
        if(!(await pay(d,costOf(ck,d),true,nm(ck))))continue;
        S.hand.splice(S.hand.indexOf(ck),1);S.trash.push(ck);afterPlayed(d,ck);
        if(d==="O"&&typeof undoClear==="function")undoClear("l'adversaire a réagi");
        log(`${SAY(d,"Tu contres","L'adversaire contre")} la capacité qui choisit ${nm(u.k)} avec ${nm(ck)} !`,d);
        if(d==="O"&&typeof toast==="function")toast(`${nm(ck)} ! L'adversaire contre ta capacité.`);
        G.abCountered=true;return null;
      }
    }finally{G.abCounterBusy=false;}
  }catch(e){console.warn(e);}
  return u;};})();
// Carte jouée depuis la face cachée : ses choix (« quand tu me joues ») se font sur le champ où elle était cachée, si possible (règle 811.1.d.2)
(function(){
  const _pc=playCard;playCard=async function(s,k,o={}){
    if(!(o&&o.from==="hidden"&&C[k]&&C[k].type!=="spell"))return _pc.apply(this,arguments);
    const prev=G.hidCtx;G.hidCtx={s,b:o.bf};
    try{return await _pc.apply(this,arguments);}finally{G.hidCtx=prev;}};
  const _cu=chooseUnit;chooseUnit=async function(s,o){
    const h=G.hidCtx;
    if(h&&h.s===s&&o&&typeof o.filter==="function"){const f=o.filter,rf=x=>f(x)&&bfOf(x)===h.b;
      if(allUnits().some(rf))return _cu.call(this,s,{...o,filter:rf});}
    return _cu.apply(this,arguments);};
})();
// Les effets différés (ex. Weaponmaster des Sand Soldiers via la Légende Azir) se résolvent tout de suite après une action du joueur
(function(){const _rp=runP;runP=async function(fn,label){return _rp.call(this,async()=>{await fn();if(typeof flushLater==="function")await flushLater();},label);};})();
// Helm of Suppression : l'augmentation de coût s'applique aussi aux sorts révélés depuis la face cachée (coût de base 0, puis augmentations)
(function(){const _co=costOf;costOf=function(k,s,o={}){const r=_co.apply(this,arguments);
  try{if(o&&o.free&&C[k]&&C[k].type==="spell"&&G&&G[ENEMY(s)]){for(const g of gearOf(ENEMY(s)))if(g.k==="v045"){r.e+=1;if(g.pw)r.p={...r.p,A:(r.p.A||0)+1};}}}catch(e){}
  return r;};})();
// Loyal Poro : « si je ne suis pas mort seul » se vérifie au moment de la mort (morts simultanées comprises)
(function(){if(typeof FX!=="undefined"&&FX.u156&&FX.u156.dk){const _dk=FX.u156.dk;FX.u156.dk=(u,s,lb)=>{if(u.tmp&&u.tmp.hadPeer){drawN(s,1,"Loyal Poro");return;}return _dk(u,s,lb);};}})();
// Une unité déjà étourdie ne peut pas l'être de nouveau : pas d'effet « quand tu étourdis » (Eclipse Herald, Légende Leona, Vex Mocking…)
(function(){const _st=stunBy;stunBy=function(s,u){if(u&&u.stun){log(`${nm(u.k)} est déjà étourdie : rien ne se passe.`,"S");return;}return _st.apply(this,arguments);};})();

// Ezreal, Prodigal Explorer : seuls les sorts et capacités d'UNITÉS comptent (pas les équipements ni les Légendes)
(function(){
  const wrap=f=>async function(s,...a){const b=G[s].chosenEnemy||0;try{return await f.call(this,s,...a);}finally{if(G&&G[s]&&(G[s].chosenEnemy||0)>b)G[s].chosenEnemy=b;}};
  gearAct=wrap(gearAct); useLegend=wrap(useLegend);
})();

// Nasus : capacités activées (unités, équipements, Légende) payées 7 énergie ou plus
(function(){
  const _p=pay; pay=function(s,cost,isSpell,label){if(G&&G.abPay&&G.abPay.s===s&&!isSpell&&cost&&(cost.e||0)>G.abPay.e)G.abPay.e=cost.e||0;return _p.apply(this,arguments);};
  const wrap=f=>async function(s,...a){const prev=G.abPay;G.abPay={s,e:0};let r;try{r=await f.call(this,s,...a);}finally{const ab=G.abPay;G.abPay=prev;if(r&&ab.e>=7&&typeof nasusTrig==="function"){nasusTrig(s);await flushLater();render();}}return r;};
  unitAct=wrap(unitAct); gearAct=wrap(gearAct); useLegend=wrap(useLegend);
})();

// Fortified Position : le Shield 2 ne dure que ce combat
(function(){const _rc=resolveCombat;resolveCombat=async function(){try{return await _rc.apply(this,arguments);}finally{if(G&&G.P)allUnits().forEach(u=>{if(u.tmp&&u.tmp.fortSh){u.tmp.shield=Math.max(0,(u.tmp.shield||0)-u.tmp.fortSh);delete u.tmp.fortSh;}});}};})();

// Durand Memorial : Tank seulement pour ce combat
(function(){const _rc=resolveCombat;resolveCombat=async function(){try{return await _rc.apply(this,arguments);}finally{if(G&&G.P)allUnits().forEach(u=>{if(u.tmp&&u.tmp.durTank){u.tmp.tank=false;delete u.tmp.durTank;}});}};})();

// Possession : l'unité volée garde son propriétaire d'origine (défausse / main du propriétaire)
(function(){const fix=u=>{if(u&&u.possFrom){u.owner=u.possFrom;delete u.possFrom;}};
  const _k=kill;kill=function(u){fix(u);return _k.apply(this,arguments);};
  const _b=bounce;bounce=function(u){fix(u);return _b.apply(this,arguments);};})();

// Vitesse des capacités activées : sans [Action]/[Reaction], uniquement pendant ta phase principale (hors combat)
(function(){const set=(k,sp,gear)=>{const f=FX[k];if(!f)return;if(gear){if(f.gact)f.gact.speed=sp;return;}if(Array.isArray(f.acts))f.acts.forEach(a=>{if(!a.speed)a.speed=sp;});};
  ["s082","s050","u194","v112","r021","o113"].forEach(k=>set(k,"action"));set("u093","reaction");
  set("s117","reaction",true);set("s083","reaction",true);})();
(function(){const _ua=unitAct;unitAct=async function(s,uid,i){const u=allUnits().find(x=>x.uid===uid);const a=u&&window.__actsOf?window.__actsOf(u,s)[i]:null;
  if(a&&s==="P"&&!(a.speed==="action"||a.speed==="reaction")&&!mainOK(s)){toast&&toast("Cette capacité n'a ni [Action] ni [Reaction] : seulement pendant ta phase principale, hors combat.");return false;}
  return _ua.apply(this,arguments);};})();
// ===== Audit RiftJudge Origins (fin) + Spiritforged =====
// Sorts dont une partie « choisir » exige une cible supplémentaire (ex. Zenith Blade : il faut une unité alliée, même si le déplacement est facultatif)
(function(){const _ht=hasTargets;hasTargets=function(k,s,ctx){const f=FX[k];if(f&&f.need&&!f.need(s,ctx))return false;return _ht.apply(this,arguments);};
  if(FX.o262)FX.o262.need=s=>unitsOf(s).length>0;
  // Last Stand : on ajoute la Might actuelle à la résolution ; une Might négative ajoute 0
  if(FX.o069){FX.o069.run=async(s,T)=>{const u=T[0];if(!locate(u.uid))return;u.mods.push(Math.max(0,might(u)));u.lastStand=true;log(`${nm(u.k)} voit sa Might doublée ce tour-ci (Temporary).`,s);};}
  // Minotaur Reckoner : bloque aussi les déplacements vers la base par effet (les rappels, qui ne sont pas des déplacements, fonctionnent)
  const _mf=moveFx;moveFx=async function(s,u,dest,label,o){if(dest===-1&&allUnits().some(x=>x.k==="s014")){log(`${label?label+" : ":""}${nm(u.k)} ne peut pas aller à la base (Minotaur Reckoner).`,s);return;}return _mf.apply(this,arguments);};
  // Beast Below : sans autre unité alliée, le déclencheur n'est pas mis sur la chaîne (rien ne se passe)
  if(FX.s132){const _op=FX.s132.onPlay;FX.s132.onPlay=async(u,s,ctx)=>{if(!unitsOf(s).some(x=>x!==u)){log("Beast Below : aucune autre unité alliée, le déclencheur ne fait rien.",s);return;}return _op(u,s,ctx);};}
  // Legion Quartermaster : un jeton Gold est un équipement allié valide pour le coût (il retourne en main puis cesse d'exister)
  if(C.s044&&C.s044.preCost){C.s044.preCost=async(s,check)=>{const refs=allGearRefs().filter(r=>r.s===s);if(check)return refs.length>0;const r=await chooseGear(s,x=>x.s===s,"Legion Quartermaster : reprends un de tes équipements en main",false);if(!r)return false;if(r.kind==="board")gearOf(s).splice(gearOf(s).indexOf(r.g),1);else detachRef(r);if(!C[r.k].token)G[s].hand.push(r.k);log(`${nm(r.k)} ${C[r.k].token?"retourne en main et cesse d'exister":"revient en main"}.`,s);normCtrl&&normCtrl();return true;};}
})();
// Sun Disc : Legion exige une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; un Sun Disc joué ce tour-ci ne se compte pas
(function(){const _et=XH.endTurn;XH.endTurn=s=>{_et(s);["P","O"].forEach(x=>gearOf(x).forEach(g=>g.old=true));};
  if(FX.o021&&FX.o021.gact){FX.o021.gact.can=(g,s)=>g.ready&&(G[s].played-(g.old?0:1))>=1;}})();
// Meditation : épuiser une unité alliée prête est un coût additionnel facultatif, choisi en jouant le sort (pas à la résolution)
(function(){if(!C.o048||!FX.o048)return;
  C.o048.preCost=async(s,check)=>{if(check)return true;G[s].medit=false;if(!unitsOf(s).some(u=>u.ready))return true;
    const t=await chooseUnit(s,{prompt:"Meditation (coût additionnel facultatif) : épuiser une unité alliée prête pour piocher 2 ? (Annuler = piocher 1)",filter:u=>u.owner===s&&u.ready,optional:true,noChoose:true,ai:cc=>G.active!==s?weakestOf(cc):null});
    if(t){t.ready=false;G[s].medit=true;log(`Meditation : ${nm(t.k)} est épuisée (coût additionnel).`,s);}return true;};
  FX.o048.run=async s=>{const n=G[s].medit?2:1;G[s].medit=false;drawN(s,n,"Meditation");};})();
// Divine Judgment (ruling RiftJudge 5977) : chaque joueur, dans l'ordre du tour, choisit 2 unités, 2 équipements, 2 runes parmi TOUT ce qui est en jeu
// (il doit prendre chez l'adversaire s'il n'en a pas assez) et 2 cartes de sa main ; tout le reste est recyclé (jetons compris). Les cartes cachées ne sont pas concernées.
(function(){if(!FX.o244)return;
  const ownerOf=u=>u.possFrom||u.stolenFrom||u.owner;
  const key=r=>r.g||("free:"+r.s+":"+r.i);
  FX.o244.run=async s=>{const KU=new Set(),KG=new Set(),KR=new Set(),KH={P:[],O:[]};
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
    log("Divine Judgment : chaque joueur a gardé 2 unités, 2 équipements, 2 runes et 2 cartes en main ; le reste est recyclé.",s);normCtrl();};})();
// Emplacement des cibles au moment où le sort est joué (avant les réactions) : sert aux sorts qui se résolvent « à ce champ de bataille »
(function(){const _cw=counterWindow;counterWindow=async function(caster,k,T){if(Array.isArray(T))T.castBf=T.map(u=>u?bfOf(u):null);return _cw.apply(this,arguments);};
  // Crescent Strike (q/11113) : si la cible a quitté le champ choisi, elle ne subit rien, mais les autres ennemis de ce champ subissent quand même 1
  if(FX.u072)FX.u072.run=async(s,T)=>{const u=T[0];const b=T.castBf&&T.castBf[0]!=null?T.castBf[0]:bfOf(u);if(b==null||b<0||!G.bfs[b])return;
    const here=locate(u.uid)&&bfOf(u)===b;if(here)spellDamage(u,4);G.bfs[b].units.filter(x=>x.owner!==s&&x!==u).forEach(x=>spellDamage(x,1));};
  // Death from Below (q/10865) : si la cible n'est plus sur un champ de bataille à la résolution, rien ne se passe (et pas de rejeu depuis la défausse)
  if(FX.u186){const _r=FX.u186.run;FX.u186.run=async(s,T,ctx)=>{const u=T[0];if(!u||!locate(u.uid)||!atBF(u)){log("Death from Below : la cible n'est plus sur un champ de bataille, sans effet.",s);return;}return _r(s,T,ctx);};}
})();
// Stare Down (q/10370) : on choisit n'importe quel champ de bataille (même sans ennemi) ; c'est un vrai déplacement vers la base ; le gain d'XP a toujours lieu
(function(){if(!FX.u107)return;FX.u107.run=async s=>{const u=await chooseUnit(s,{prompt:"Stare Down : choisis une unité alliée.",filter:x=>x.owner===s,ai:c=>strongestOf(c)});
  if(u){const b=await chooseBF(s,{prompt:"Stare Down : quel champ de bataille ?",filter:()=>true,ai:c=>c.slice().sort((a,b2)=>G.bfs[b2].units.filter(x=>x.owner!==s&&might(x)<might(u)).length-G.bfs[a].units.filter(x=>x.owner!==s&&might(x)<might(u)).length)[0]});
    if(b!=null){const m=might(u);for(const x of G.bfs[b].units.filter(x=>x.owner!==s&&might(x)<m))await moveFx(s,x,-1,"Stare Down",{combat:false});}}
  gainXP(s,1,"Stare Down");};})();
// ===== Audit RiftJudge Vendetta =====
(function(){
  // Restrictions de ciblage qui dépendent d'une cible déjà choisie (filterP(u,picks))
  const _tg=tgFilter;tgFilter=function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&(!spec.filterP||spec.filterP(u,picks||[]));};
  // Public Execution (q/12199) : l'ennemi doit déjà avoir moins de Might que l'allié choisi pour que le sort soit jouable
  if(FX.v154&&FX.v154.tg&&FX.v154.tg[1])FX.v154.tg[1].filterP=(u,p)=>!!p[0]&&might(u)<might(p[0]);
  // Renekton, Brute (q/11768, q/12423) : il faut PASSER de moins de 10 à 10 ou plus ; rester au-dessus ne déclenche rien
  if(FX.v092&&FX.v092.acts&&FX.v092.acts[0]){FX.v092.acts[0].run=async(u,s)=>{if(!(await pay(s,{e:1,p:{}},false,"Renekton")))return;const before=might(u);u.mods.push(1);log("Renekton +1 Might.",s);if(before<10&&might(u)>=10&&!isEmpU(u))await empowerUnit(u,s,"Renekton");};}
  // Twilight Shroud (q/11926) : jouée en réponse, le sort ennemi qui ciblait l'unité la rate à la résolution
  for(const [k,f] of Object.entries(FX)){if(!f||!f.tg||f.tg.length!==1||typeof f.run!=="function"||C[k]&&C[k].type!=="spell")continue;const _r=f.run;
    f.run=async function(s,T,ctx){const u=T&&T[0];if(u&&u.owner!==s&&u.tmp&&u.tmp.shroud){log(`${nm(k)} : ${nm(u.k)} ne peut plus être choisie (Twilight Shroud), le sort la rate.`,s);return;}return _r.apply(this,arguments);};}
})();
// ===== Audit RiftJudge Radiance =====
// Ahri, Confident (q/12945, q/13112) : +1 pour chaque réduction de Might qui a RÉELLEMENT lieu (une unité déjà à son minimum ne compte pas)
reduceMight=function(s,t,n,label){if(!t||!locate(t.uid)||n<=0)return;const before=might(t);t.mods.push(-n);log(`${label?label+" : ":""}${nm(t.k)} −${n} Might ce tour-ci.`,s);
  if(t.owner!==s&&might(t)<before){const b=bfOf(t);for(const a of ctrlUnits(s,"r038"))if(bfOf(a)===b&&b>=0){a.mods.push(1);log("Ahri, Confident +1 Might.",s);}}};
// Dockside Lock-Up (q/13016) : la carte bannie se joue dans ta base OU sur un champ de bataille que tu contrôles, au choix
(function(){const _pf=playFree;playFree=async function(s,k,label,opt={}){if(label==="Dockside Lock-Up"&&C[k]&&C[k].type==="unit"&&(opt.where==null||opt.where===-1)){
    const ctl=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);if(ctl.length){const w=await chooseOpt(s,{title:"Dockside Lock-Up",body:`Où jouer ${nm(k)} ?`,options:[{label:"Dans ta base",value:-1}].concat(ctl.map(i=>({label:G.bfs[i].name,value:i}))),ai:o=>o[0].value});opt={...opt,where:w==null?-1:w};}}
  return _pf.call(this,s,k,label,opt);};})();
// Determined Sentry (« I can't move to base ») : bloque aussi les déplacements vers la base par effet ; un rappel (recall) n'est pas un déplacement
(function(){const _mf=moveFx;moveFx=async function(s,u,dest,label,o){if(dest===-1&&u&&C[u.k]&&C[u.k].noBase){log(`${label?label+" : ":""}${nm(u.k)} ne peut pas aller à la base.`,s);return;}return _mf.apply(this,arguments);};})();
// Crumbling Sands (FAQ #11661, #11957, les plus récentes) : « a joué un autre sort » = un sort finalisé sur la chaîne ce tour-ci, même s'il a ensuite été contré
(function(){const _cw=counterWindow;counterWindow=async function(caster,k,T){const r=await _cw.apply(this,arguments);if(C[k]&&C[k].type==="spell")G[caster].spellsFin=(G[caster].spellsFin||0)+1;return r;};})();
// Lotus Trap + Ki Barrier (q/11748) : le contrôleur de l'unité choisit l'ordre des deux effets de remplacement.
// Le choix est demandé dès que l'unité a les deux effets ; « Ki d'abord » = la prévention s'applique avant le doublement.
(function(){
  const ask=async u=>{if(!u||!u.tmp||!u.tmp.double||!(u.tmp.ki>0)||u.tmp.kiAsked)return;u.tmp.kiAsked=true;
    const v=await chooseOpt(u.owner,{title:"Lotus Trap + Ki Barrier",body:`${nm(u.k)} a les deux effets. Dans quel ordre s'appliquent-ils quand elle subit des dégâts ?`,options:[{label:"Ki Barrier d'abord (empêcher, puis doubler le reste)",value:true},{label:"Lotus Trap d'abord (doubler, puis empêcher)",value:false}],ai:()=>true});
    u.tmp.kiFirst=v!==false;log(`${nm(u.k)} : ${u.tmp.kiFirst?"Ki Barrier":"Lotus Trap"} s'appliquera en premier.`,u.owner);};
  for(const k of ["u013","v126"])if(FX[k]){const _r=FX[k].run;FX[k].run=async function(s,T){const r=await _r.apply(this,arguments);await ask(T&&T[0]);return r;};}
  // Dégâts de sorts : par défaut Ki d'abord ; si Lotus d'abord, on double puis on empêche
  const _sd=spellDamage;spellDamage=function(u,n){if(u&&u.tmp&&u.tmp.double&&u.tmp.ki>0&&u.tmp.kiFirst===false){let m=n*2;const a=Math.min(u.tmp.ki,m);u.tmp.ki-=a;m-=a;if(a)log(`Ki Barrier : ${a} dégât(s) empêché(s) (après doublement).`,"S");if(m<=0)return;u.tmp.double=false;try{return _sd(u,m);}finally{u.tmp.double=true;}}return _sd(u,n);};
  // Dégâts de combat : le moteur applique Lotus puis Ki ; si Ki d'abord, on recalcule
  const _as=assign;assign=function(dmg,targets,asAtt){const pre=new Map(targets.map(t=>[t,{d:t.dmg,ki:(t.tmp&&t.tmp.ki)||0}]));const r=_as(dmg,targets,asAtt);
    targets.forEach(t=>{const p=pre.get(t);if(!t.tmp||!t.tmp.double||!(p.ki>0)||t.tmp.kiFirst===false)return;const kiUsed=p.ki-(t.tmp.ki||0);const doubled=(t.dmg-p.d)+kiUsed;if(doubled<=0)return;const raw=Math.ceil(doubled/2);const a=Math.min(p.ki,raw);t.dmg=p.d+(raw-a)*2;t.tmp.ki=p.ki-a;});return r;};
})();
// Shadowblade Lurker (q/11999) : jouée depuis la défausse, elle ne se compte pas elle-même
(function(){if(C.v096){C.v096.costFn=(k,s,e)=>Math.max(0,e-2*Math.max(0,G[s].trash.filter(x=>x==="v096").length-(G.__fromTrash?1:0)));}
  const _lr=lastRites;lastRites=async function(){G.__fromTrash=true;try{return await _lr.apply(this,arguments);}finally{G.__fromTrash=false;}};})();
// ===== Showdowns hors combat =====
// Règles : quand des unités arrivent sur un champ de bataille que leur joueur ne contrôle pas et où il n'y a pas d'ennemi,
// un showdown s'ouvre : chacun peut encore jouer des cartes Action/Réaction avant la conquête. Ce n'est pas un combat :
// pas de « quand j'attaque » (q/11830), pas de dégâts de combat. Si un adversaire arrive pendant le showdown, le combat commence.
(function(){
  async function showdownStart(b){ // « When a showdown begins here » (Diana, Lunari : se déclenche aussi sur un champ ouvert, q/10430)
    for(const u of [...G.bfs[b].units].filter(x=>x.k==="u079")){const s=u.owner;if(!canPay(s,{e:1,p:{}},false))continue;
      if(!(await payMaybe(s,{e:1,p:{}},"Diana, Lunari","Payer 1 énergie : Predict, puis révéler la carte du dessus (pioche-la si c'est un sort) ?",true)))continue;
      await predict(s,1,"Diana, Lunari");const k=G[s].deck[0];if(!k)continue;
      if(C[k].type==="spell"){G[s].hand.push(G[s].deck.shift());log(`Diana, Lunari révèle ${nm(k)} (sort) : ${SAY(s,"tu la pioches","l'adversaire la pioche")}.`,s);}else log(`Diana, Lunari révèle ${nm(k)}.`,s);}}
  window.startShowdown=async function(b,s){let done;const p=new Promise(r=>done=r);G.combat={b,att:s,done,aiActs:0,sd:true};G.prio="P";undoClear&&undoClear("un showdown a eu lieu");
    log(`Showdown sur ${G.bfs[b].name} : ${s==="P"?"tu":"l'adversaire"} va conquérir, chacun peut encore jouer des cartes Action ou Réaction.`,"S");render();await showdownStart(b);render();return {done:p};};
  // Le joueur peut-il répondre ? (sinon on passe automatiquement)
  const pCanRespond=b=>{const P=G.P;const h=G.bfs[b].hidden;if(h&&(Array.isArray(h)?h:[h]).some(x=>x&&x.owner==="P"))return true;
    return P.hand.some(k=>{const c=C[k];if(!c||c.type!=="spell"||!(c.speed==="action"||c.speed==="reaction"))return false;try{return canPay("P",costOf(k,"P"),true)&&(!FX[k]||!FX[k].tg||hasTargets(k,"P",{}));}catch(e){return false;}});};
  window.aiShowdownResponse=async function(){const b=G.combat.b,oAtt=G.combat.att==="O";const ok=sim=>oAtt?sim.attAlive>0:sim.attAlive===0;
    if(ok(simulateH(b)))return false;const opts=aiCombatCandidates().filter(o=>!(o.hyp&&o.hyp.add)).filter(o=>ok(simulateH(b,o.hyp))).sort((a,c)=>a.c-c.c);
    if(!opts.length)return false;await opts[0].go();return true;};
  const _mc=maybeCombat;maybeCombat=async function(b,s){const bf=G.bfs[b];
    if(!G.combat&&!G.over&&bf&&bf.units.some(u=>u.owner===s)&&!bf.units.some(u=>u.owner!==s)&&bf.ctrl!==s){
      if(typeof TUL!=="undefined"&&TUL)return _mc.apply(this,arguments); // tutoriel : conquête directe, comme le scénario l'explique
      const r=await startShowdown(b,s);
      // Si tu n'as rien à jouer, on passe pour toi ; le bot garde sa chance de réagir.
      if(G.combat&&G.combat.sd&&!(typeof NET!=="undefined"&&NET.on)&&!pCanRespond(b)){
        if(s==="P"&&!(typeof SIM!=="undefined"&&SIM)){if(G.combat.aiActs<4&&await aiShowdownResponse()){if(G.combat)G.combat.aiActs++;}}
        if(G.combat&&G.combat.sd&&!(s==="P"&&G.combat.aiActs>0&&pCanRespond(b)))await resolveCombat();}
      if(G.active==="O")await r.done;return;}
    return _mc.apply(this,arguments);};
  const _rc=resolveCombat;resolveCombat=async function(){const C0=G.combat;if(!C0||!C0.sd)return _rc.apply(this,arguments);
    const b=C0.b,bf=G.bfs[b];G.combat=null;G.prio=G.active;
    const mine=bf.units.filter(u=>u.owner===C0.att),theirs=bf.units.filter(u=>u.owner!==C0.att);
    if(mine.length&&theirs.length){log(`Le showdown sur ${bf.name} devient un combat.`,"S");const r=await startCombat(b,C0.att);r.done.then(()=>C0.done());if(G.active==="O")await r.done;return;}
    await updateControl(b);await flushLater();render();C0.done();};
})();
// ===== Rulings cités dans le journal =====
// Quand une ligne du journal correspond à un ruling appliqué, on ajoute un lien « ruling » vers RiftJudge.
const RULING_REFS=[
  [/ne peut pas aller à la base \(Minotaur Reckoner\)/,"https://app.riftjudge.com/questions/11984"],
  [/^Beast Below : aucune autre unité alliée/,"https://app.riftjudge.com/questions/9889"],
  [/voit sa Might doublée ce tour-ci/,"https://app.riftjudge.com/rules/core/376.3.b"],
  [/^Divine Judgment : chaque joueur a gardé/,"https://app.riftjudge.com/rulings/5977/does-divine-judgment-force-you-to-choose-your-opponents-unitsgear-if-you-dont-ha"],
  [/^Death from Below : la cible n'est plus/,"https://app.riftjudge.com/questions/10865"],
  [/\(Twilight Shroud\), le sort la rate/,"https://app.riftjudge.com/questions/11926"],
  [/^Ahri, Confident \+1 Might/,"https://app.riftjudge.com/questions/12945"],
  [/s'appliquera en premier\.$|Ki Barrier : .*\(après doublement\)/,"https://app.riftjudge.com/questions/11748"],
  [/^Showdown sur .*Action ou Réaction\.$/,"https://app.riftjudge.com/questions/11830"],
  [/^Diana, Lunari révèle/,"https://app.riftjudge.com/questions/10430"],
  [/^Azir, Ascendant échange .*même endroit/,"https://app.riftjudge.com/questions/7548"],
  [/^Meditation : .*\(coût additionnel\)/,"https://app.riftjudge.com/questions?page=106"],
];
(function(){const _log=log;log=function(t,w,g){let r=_log.apply(this,arguments);try{if(typeof t==="string"&&G&&G.log&&G.log[0]&&G.log[0].t===t){const m=RULING_REFS.find(([re])=>re.test(t));
  if(m)G.log[0].t=t+` <a class="rjr" href="${m[1]}" target="_blank" rel="noopener" title="Voir le ruling sur RiftJudge">ruling</a>`;}}catch(e){}return r;};
  try{const st=document.createElement("style");st.textContent="#log a.rjr{font-size:.78em;margin-left:.35em;color:var(--gold,#d8b25a);text-decoration:underline dotted}";document.head.appendChild(st);}catch(e){}})();
// ===== Rejouer le tour =====
// Au début de ta phase d'action, on garde une copie de la partie. Le bouton « Rejouer le tour » y revient
// (ton tour en cours, ou ton dernier tour si la partie est finie). Les cartes à piocher restent dans le même ordre.
// Désactivé en ligne, en partie chronométrée, dans le tutoriel et les défis. Une partie rejouée ne compte pas dans les statistiques.
(function(){
  const blocked=()=>(typeof NET!=="undefined"&&NET.on)||(typeof SIM!=="undefined"&&SIM)||(typeof TUL!=="undefined"&&TUL)||(G&&G.puzzle)||(typeof CHRONO!=="undefined"&&CHRONO.on);
  const _st=startTurn;startTurn=async function(s){const r=await _st.apply(this,arguments);
    if(s==="P"&&G&&!G.over&&G.active==="P"&&G.phase==="action"&&!blocked())APP_RUNTIME.history.captureTurn();
    return r;};
  window.canReplayTurn=()=>APP_RUNTIME.history.canReplayTurn(typeof ANA!=="undefined"&&ANA.busy);
  window.replayTurn=function(){if(!canReplayTurn())return;if(!G.over&&!confirm("Revenir au début de ton tour ? Tout ce que tu as fait ce tour-ci sera annulé."))return;
    if(!APP_RUNTIME.history.replayTurn(typeof ANA!=="undefined"&&ANA.busy))return;
    try{closeModal();}catch(e){}log("⟲ Tour rejoué : retour au début de ton tour (cette partie ne compte plus dans tes statistiques).","S");toast("⟲ Retour au début de ton tour");render();};
  const _r=render;render=function(){const r=_r.apply(this,arguments);try{const b=$("replayturn");if(b){b.onclick=replayTurn;b.disabled=!canReplayTurn();b.style.display=blocked()?"none":"";}}catch(e){}return r;};
})();
// ===== bot : meilleurs choix sur les cartes récentes =====
(function(){
  // Meditation : sur son propre tour, le bot épuise de préférence une unité déjà sur un champ de bataille et sans Ganking
  // (elle ne pouvait plus se déplacer et une unité épuisée défend quand même) ; sinon une unité faible pendant le tour adverse.
  if(C.o048&&C.o048.preCost){C.o048.preCost=async(s,check)=>{if(check)return true;G[s].medit=false;if(!unitsOf(s).some(u=>u.ready))return true;
    const t=await chooseUnit(s,{prompt:"Meditation (coût additionnel facultatif) : épuiser une unité alliée prête pour piocher 2 ? (Annuler = piocher 1)",filter:u=>u.owner===s&&u.ready,optional:true,noChoose:true,
      ai:cc=>{const idle=cc.filter(u=>bfOf(u)>=0&&!hasGank(u));if(idle.length)return weakestOf(idle);return G.active!==s?weakestOf(cc):null;}});
    if(t){t.ready=false;G[s].medit=true;log(`Meditation : ${nm(t.k)} est épuisée (coût additionnel).`,s);}return true;};}
  // Dockside Lock-Up : le bot place l'unité sur le champ qu'il contrôle le plus menacé (unités adverses prêtes qui peuvent y aller), sinon dans sa base
  const _pf=playFree;playFree=async function(s,k,label,opt={}){if(label==="Dockside Lock-Up"&&s==="O"&&C[k]&&C[k].type==="unit"&&(opt.where==null||opt.where===-1)){
      const ctl=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);const threat=unitsOf("P").filter(u=>u.ready&&bfOf(u)<0).reduce((n,u)=>n+might(u),0);
      if(ctl.length&&threat>0){const mine=i=>G.bfs[i].units.filter(u=>u.owner===s).reduce((n,u)=>n+might(u),0);const best=ctl.slice().sort((a,b)=>mine(a)-mine(b))[0];
        if(mine(best)<=threat){opt={...opt,where:best};return _pf.call(this,s,k,label,opt);}}
      opt={...opt,where:-1};}
    return _pf.call(this,s,k,label,opt);};
  // Divine Judgment : le bot garde ses équipements les plus chers et, forcée de choisir chez l'adversaire, ses moins chers ; elle garde ses runes prêtes d'abord
  const _co=chooseOpt;chooseOpt=async function(s,o){if(o&&o.title==="Divine Judgment"&&s==="O"&&/^Rune à garder/.test(o.body||"")){const ready=o.options.findIndex(x=>/à toi, prête/.test(x.label));if(ready>=0)return _co.call(this,s,{...o,ai:()=>o.options[ready].value});}
    return _co.apply(this,arguments);};
  const _cg=chooseGear;chooseGear=async function(s,filter,title,optional){if(s==="O"&&/^Divine Judgment : équipement à garder/.test(title||"")){const refs=allGearRefs().filter(filter);if(!refs.length)return null;
      const own=refs.filter(r=>r.s===s);const pick=own.length?own.sort((a,b)=>C[b.k].e-C[a.k].e)[0]:refs.sort((a,b)=>C[a.k].e-C[b.k].e)[0];
      const i=await _co(s,{title,body:"Choisis un équipement.",options:refs.map((r,i)=>({label:nm(r.k),value:i})),ai:()=>refs.indexOf(pick)});return i==null||i<0?null:refs[i];}
    return _cg.apply(this,arguments);};
})();
// ===== Import de liste : formats des sites de decks =====
// Accepte les en-têtes sans « : » ou avec un nombre (« Main Deck (39) »), « 3x Nom », « Nom x3 », les codes de carte (OGN-123),
// les noms séparés par « - » au lieu de « , », les puces et les lignes vides.
(function(){const _imp=importDeck;
  const norm=x=>String(x||"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/\s+/g," ").trim();
  const HEADS=[[/^(legends?|légendes?|legendes?)$/,"Legend"],[/^(champions?|chosen champion|champion units?)$/,"Champion"],[/^(main ?deck|main|deck|cards|cartes|deck principal)$/,"MainDeck"],[/^(battlefields?|champs? de bataille)$/,"Battlefields"],[/^(runes?|rune deck)$/,"Runes"],[/^(sideboard|side ?deck|side)$/,"Sideboard"],[/^(neeko|additional legends?|légendes? (de neeko|supplémentaires))$/,"Neeko"]];
  const headOf=l=>{const m=l.match(/^\s*([A-Za-zÀ-ÿ' ]+)(?:[(\[]\s*\d+\s*[)\]])?\s*:?\s*(.*)$/);if(!m)return null;const h=HEADS.find(([re])=>re.test(norm(m[1])));if(!h)return null;
    if(!/:/.test(l)&&m[2]&&!/^\d/.test(m[2]))return null;return [h[1],m[2]];};
  const known=new Set();for(const k of Object.keys(C))if(C[k]&&C[k].set&&!C[k].token)known.add(norm(C[k].name));for(const L of Object.values(LEGS))known.add(norm(L.name));for(const b of Object.values(BFS))known.add(norm(b.name));
  const fixName=raw=>{let t=raw.trim();const code=(t.match(/\b([A-Z]{3}-(?:R|SP)?\d{1,3})[a-z*]?\b/)||[])[1];
    if(code){const L=Object.values(LEGS).find(x=>x&&x.id&&x.id.toUpperCase()===code);if(L)return L.name;if(typeof RB_CODES!=="undefined"&&RB_CODES[code])return RB_CODES[code][0];}
    t=t.replace(/\s*[(\[][^)\]]*[)\]]\s*$/,"").replace(/^[A-Z]{3}-\d{1,3}[a-z*]?\s+/,"").trim();
    if(!known.has(norm(t))){const h=t.replace(/\s+[-–—]\s+/,", ");if(known.has(norm(h)))return h;}return t;};
  const cardLine=l=>{let t=l.replace(/^\s*[-*•·]\s+/,"").trim();if(!t||/^(#|\/\/)/.test(t))return null;let n=1,m;
    if((m=t.match(/^(\d+)\s*[x×]?\s+(.+)$/i)))[n,t]=[+m[1],m[2]];else if((m=t.match(/^(.+?)\s*[x×]\s*(\d+)$/i)))[n,t]=[+m[2],m[1]];
    return `${n} ${fixName(t)}`;};
  importDeck=function(txt){const s=String(txt||"");if(/^[A-Za-z2-7]{16,}$/.test(s.trim()))return _imp.apply(this,arguments);
    const out=[];let cur=null;
    for(const raw of s.replace(/\r/g,"").replace(/^﻿/,"").split("\n")){const l=raw.replace(/\t/g," ");if(!l.trim())continue;
      const h=headOf(l);if(h){cur=h[0];out.push(cur+":");if(h[1].trim())for(const part of (cur==="Battlefields"||cur==="Neeko"?h[1].split(/\s*[,/]\s*(?=\S)/):h[1].split(/,\s*(?=\d+\s)/))){const c=cardLine(part);if(c)out.push(c);}continue;}
      if(!cur)continue;const c=cardLine(l);if(c)out.push(c);}
    return _imp.call(this,out.length?out.join("\n"):s);};
})();
// ===== Puzzles : pas de decklist ni de guide des couleurs, bouton « Quitter le puzzle » =====
function pzQuit(){if(!G)return;G.puzzle=null;G.over=true;G.shownEnd=true;G.replayed=true;try{closeModal();}catch(e){}try{pzBanner();}catch(e){}try{render();}catch(e){}if(typeof showHome==="function")showHome("play");}
(function(){
  const _r=render;render=function(){const r=_r.apply(this,arguments);try{const pz=!!(G&&G.puzzle);
    document.querySelectorAll("#rfmydl,.rfmydl2,#rfcolors,#mydecklist").forEach(el=>{el.style.display=pz?"none":"";});
    let q=$("pzquit");const et=$("endturn");
    if(pz&&et&&!q){q=document.createElement("button");q.id="pzquit";q.className="btn";q.textContent="Quitter le puzzle";q.onclick=()=>pzQuit();et.insertAdjacentElement("afterend",q);}
    if(!pz&&q)q.remove();}catch(e){}return r;};
  const _pr=pzResult;pzResult=function(ok){const r=_pr.apply(this,arguments);try{const box=document.querySelector("#mbox div[style*='flex']");if(box&&!$("pzq2")){const b=document.createElement("button");b.className="btn";b.id="pzq2";b.textContent="Quitter le puzzle";b.onclick=()=>pzQuit();box.appendChild(b);}}catch(e){}return r;};
})();
// ===== Tutoriel : vrai dos de carte dans les animations d'explication (au lieu des rayures) =====
(function(){try{const b=window.RB_BACK;if(!b)return;const st=document.createElement("style");
  st.textContent=`body .ts-pile i,body .ts-card.back,body .ts-card.facedown{background:url("${b}") center/66% no-repeat,radial-gradient(circle at 50% 45%,#2a2140,#14111f 62%,#0b0a12)!important;border:1px solid #b8893a!important}`;
  document.head.appendChild(st);}catch(e){}})();
// Tutoriel : le projecteur suit sa cible quand le plateau bouge (unité déplacée, boutons qui apparaissent)
setInterval(()=>{try{if(typeof TUL!=="undefined"&&TUL&&typeof tuSpotRefresh==="function")tuSpotRefresh();}catch(e){}},300);
// Fin de leçon : fermer la fenêtre « Leçon terminée » ramène toujours à l'accueil (on ne peut plus continuer la partie d'exemple)
(function(){const _cm=closeModal;closeModal=function(){const r=_cm.apply(this,arguments);if(window.__tuEnd){window.__tuEnd=false;if(typeof showHome==="function")setTimeout(()=>showHome(),0);}return r;};})();
// ===== Replay : bouton plein écran =====
(function(){
  const lab=()=>document.fullscreenElement?"Quitter le plein écran":"⛶ Plein écran";
  const add=()=>{const top=document.querySelector("#rp2 .r2top");if(!top||document.getElementById("r2full"))return;
    const b=document.createElement("button");b.id="r2full";b.type="button";b.className="r2full";b.textContent=lab();b.title="Plein écran (touche F)";
    b.onclick=e=>{e.stopPropagation();if(typeof rbToggleFull==="function")rbToggleFull();};top.appendChild(b);};
  new MutationObserver(()=>{if(document.getElementById("rp2"))add();}).observe(document.body,{childList:true});
  document.addEventListener("fullscreenchange",()=>{const b=document.getElementById("r2full");if(b)b.textContent=lab();});
  document.addEventListener("keydown",e=>{if(document.getElementById("rp2")&&(e.key==="f"||e.key==="F")&&!/input|textarea|select/i.test((e.target&&e.target.tagName)||"")){e.preventDefault();if(typeof rbToggleFull==="function")rbToggleFull();}});
  const st=document.createElement("style");st.textContent="#rp2 .r2full{margin-left:8px;padding:6px 12px;border-radius:9px;border:1px solid rgba(216,178,90,.5);background:rgba(216,178,90,.12);color:#f1dca5;white-space:nowrap;min-height:36px}#rp2 .r2full:hover{background:rgba(216,178,90,.22)}@media(max-width:700px){#rp2 .r2full{padding:5px 8px;font-size:12px}}";document.head.appendChild(st);
})();

// Puzzles : aucune pioche (deck vide, pas de burn out) pour ne pas fausser la solution
(function(){const _sp=startPuzzle;startPuzzle=function(){const r=_sp.apply(this,arguments);try{if(G&&G.puzzle){G.P.deck=[];G.O.deck=[];}}catch(e){}return r;};
  const _dr=draw;draw=function(s){if(G&&G.puzzle)return;return _dr.apply(this,arguments);};
  const _dn=drawN;drawN=function(s,n,label){if(G&&G.puzzle){log(`${label?label+" : ":""}pas de pioche en puzzle.`,s);return;}return _dn.apply(this,arguments);};
  if(typeof window!=="undefined"){window.startPuzzle=startPuzzle;}})();

// Export des 54 decks du jeu (liste texte + code de deck) dans un fichier
function exportAllDecks(){
  const keys=Object.keys(DECKS).filter(k=>DECKS[k].meta);
  const parts=[];let n=0;
  for(const k of keys){const D=DECKS[k];try{
    const d={legend:D.legend,champ:D.champ,list:typeof D.list==="string"?JSON.parse(D.list):D.list,bfs:D.bfs||[],runes:D.runes||{},neeko:D.neeko||[]};
    let code="";try{if(typeof deckToCode==="function")code=deckToCode(d);}catch(e){}
    parts.push(`=== ${D.title||D.name||k} ===\n${code?`Code : ${code}\n`:""}${exportDeck(d)}`);n++;
  }catch(e){console.warn("export",k,e);}}
  const txt=`Riftbound Entraînement — ${n} decks (${new Date().toLocaleDateString("fr-FR")})\n\n`+parts.join("\n\n")+"\n";
  try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.download="riftbound-decks.txt";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}catch(e){}
  openModal(`<h2>Export des ${n} decks</h2><p class="sum">Le fichier riftbound-decks.txt est téléchargé. Si le téléchargement ne marche pas (téléphone), copie le texte ci-dessous.</p><textarea readonly id="expall" style="width:100%;min-height:45vh;font-size:12px">${txt.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="expcopy">Copier</button><button class="btn" id="expback">Retour</button></div>`);
  $("expcopy").onclick=()=>{const t=$("expall");t.select();try{navigator.clipboard.writeText(t.value);}catch(e){document.execCommand("copy");}toast("Decks copiés !");};
  $("expback").onclick=()=>showDeckManager();
  return n;
}
(function(){const _sdm=showDeckManager;showDeckManager=function(){const r=_sdm.apply(this,arguments);try{const h=document.querySelector("#mbox>h2");if(h&&!$("expallbtn")){const b=document.createElement("button");b.className="btn small";b.id="expallbtn";b.textContent=`Exporter les ${Object.keys(DECKS).filter(k=>DECKS[k].meta).length} decks du jeu`;b.style.margin="0 0 8px";b.onclick=exportAllDecks;h.after(b);}}catch(e){}return r;};})();

// Jouer une unité directement sur un champ de bataille que tu contrôles (FAQ 7438, ruling 4240)
(function(){const _uo=XH.unitOptions;XH.unitOptions=(s,k,src,opts,okCost)=>{_uo(s,k,src,opts,okCost);try{
  if(!mainOK(s)||!opts.some(o=>/^Jouer dans ta base/.test(o.label)))return;
  const b=costOf(k,s);if(!okCost(b,false))return;
  G.bfs.forEach((bf,i)=>{if(bf.ctrl===s&&bf.units.some(u=>u.owner===s)&&!bf.units.some(u=>u.owner!==s)&&!opts.some(o=>o.label.includes("sur "+bf.name)))
    opts.push({label:`Jouer sur ${bf.name} (champ contrôlé) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
}catch(e){console.warn(e);}};})();
// Blitzcrank : l'unité attirée conteste le champ, son contrôleur devient l'attaquant (FAQ 8267, 8117, 5394)
(function(){const f=FX.blitz;if(!f)return;f.onPlay=async(u,s)=>{
  const b=bfOf(u);if(b<0)return;
  const t=await chooseUnit(s,{prompt:"Blitzcrank : tu peux attirer une unité ennemie ici.",optional:true,filter:x=>x.owner!==s&&bfOf(x)!==b,
    ai:c=>{const my=G.bfs[b].units.filter(x=>x.owner===s).reduce((a,x)=>a+might(x),0);const ok=c.filter(x=>might(x)<my);return ok.length?strongestOf(ok):null;}});
  if(!t||!locate(u.uid)||bfOf(u)!==b)return;
  await moveFx(s,t,b,"Blitzcrank attire");};})();
// Bellows Breath : jusqu'à trois unités DIFFÉRENTES au même endroit (FAQ 168, ruling 8879) — une même unité ne peut pas être choisie deux fois dans une exécution
(function(){const f=FX.s080;if(!f)return;f.run=async(s,T,ctx)=>{const got=[];
  for(let i=0;i<3;i++){const t=await chooseUnit(s,{prompt:`Bellows Breath : 1 dégât (${i+1}/3, unités différentes au même endroit).`,optional:i>0,
    filter:x=>!got.includes(x)&&(!got.length||(locate(x.uid)&&bfOf(x)===bfOf(got[0]))),
    ai:c=>{const e=c.filter(x=>x.owner!==s);const k=e.filter(x=>need(x)<=1);return k[0]||(i===0?e[0]:null)||null;}});
    if(!t)break;got.push(t);}
  for(const t of got)if(locate(t.uid))spellDamage(t,1);};})();
