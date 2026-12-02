// Règles générales vérifiées avec les décisions d'arbitrage (auparavant tricky.js).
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
(function(){const _ua=unitAct;unitAct=async function(s,uid,i){const u=allUnits().find(x=>x.uid===uid);const a=u&&window.__actsOf?window.__actsOf(u,s)[i]:null;
  if(a&&s==="P"&&!(a.speed==="action"||a.speed==="reaction")&&!mainOK(s)){toast&&toast("Cette capacité n'a ni [Action] ni [Reaction] : seulement pendant ta phase principale, hors combat.");return false;}
  return _ua.apply(this,arguments);};})();
// ===== Audit RiftJudge Origins (fin) + Spiritforged =====
// Sorts dont une partie « choisir » exige une cible supplémentaire (ex. Zenith Blade : il faut une unité alliée, même si le déplacement est facultatif)
(function(){const _ht=hasTargets;hasTargets=function(k,s,ctx){const f=FX[k];if(f&&f.need&&!f.need(s,ctx))return false;return _ht.apply(this,arguments);};
  // Minotaur Reckoner : bloque aussi les déplacements vers la base par effet (les rappels, qui ne sont pas des déplacements, fonctionnent)
  const _mf=moveFx;moveFx=async function(s,u,dest,label,o){if(dest===-1&&allUnits().some(x=>x.k==="s014")){log(`${label?label+" : ":""}${nm(u.k)} ne peut pas aller à la base (Minotaur Reckoner).`,s);return;}return _mf.apply(this,arguments);};
})();
// Sun Disc : Legion exige une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; un Sun Disc joué ce tour-ci ne se compte pas
(function(){const _et=XH.endTurn;XH.endTurn=s=>{_et(s);["P","O"].forEach(x=>gearOf(x).forEach(g=>g.old=true));};})();
// Emplacement des cibles au moment où le sort est joué (avant les réactions) : sert aux sorts qui se résolvent « à ce champ de bataille »
(function(){const _cw=counterWindow;counterWindow=async function(caster,k,T){if(Array.isArray(T))T.castBf=T.map(u=>u?bfOf(u):null);return _cw.apply(this,arguments);};
})();
// ===== Audit RiftJudge Vendetta =====
(function(){
  // Restrictions de ciblage qui dépendent d'une cible déjà choisie (filterP(u,picks))
  const _tg=tgFilter;tgFilter=function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&(!spec.filterP||spec.filterP(u,picks||[]));};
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
(function(){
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
