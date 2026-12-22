// =====================================================================
// Bac à sable : tu prépares une situation, tu la joues, tu recommences.
// - Accueil : expériences guidées, table vide, ou deux decks l'un contre l'autre.
// - Établi : le plateau à plat ; on touche une zone pour y poser une carte, on touche une carte pour la modifier.
// - En jeu : les vraies règles. « Recommencer » revient à la scène préparée, « Modifier » rouvre l'établi.
// - « Fin de tour » retourne le plateau : tu joues l'autre camp. En face, le bot peut répondre tout seul (réglable).
// =====================================================================
const SANDBOX={on:false,armed:false,armedUntil:0,side:"P",reagit:true};
(function(){
  const T=(fr,en)=>{const f=fr.replace(/ ([:;!?»])/g,"\u00a0$1").replace(/« /g,"«\u00a0");return typeof tl==="function"?tl(f,en):f;}; // espaces insécables : jamais un « ? » seul à la ligne
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fl=w=>w==="P"?"O":w==="O"?"P":w;
  const DOMS=["F","Ca","M","B","Ch","Or"],DCOL={F:"#e0573f",Ca:"#4fae7a",M:"#4f8fe0",B:"#e39a3b",Ch:"#a05ad8",Or:"#e7c66b"};
  const DL=d=>{const l=(typeof DOMLABEL!=="undefined"&&DOMLABEL[d])||d;return typeof trEN==="function"?trEN(l):l;};
  const norm=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const copie=g=>structuredClone(g);
  const nid=()=>APP_RUNTIME.state.ids.next();

  // ---------- Règles : le plateau tourne, le bot ne joue jamais son tour ----------
  function sbSwap(){
    const t=G.P;G.P=G.O;G.O=t;
    allUnits().forEach(u=>u.owner=fl(u.owner));
    for(const s of ["P","O"]) for(const g of [...(G[s].gear||[]),...(G[s].gearFree||[])]) if(g&&g.owner) g.owner=fl(g.owner);
    G.bfs.forEach(b=>{b.ctrl=fl(b.ctrl);b.owner=fl(b.owner);for(const h of [b.hidden,b.hidden2])if(h)h.owner=fl(h.owner);});
    G.first=fl(G.first); if(G.winner)G.winner=fl(G.winner); G.active=fl(G.active);
    if(G.combat)G.combat.att=fl(G.combat.att); if(G.prio)G.prio=fl(G.prio);
    for(const k of Object.keys(G)){const v=G[k];if(k==="P"||k==="O"||!v||typeof v!=="object"||Array.isArray(v)||v instanceof Set)continue;if("P" in v&&"O" in v){const x=v.P;v.P=v.O;v.O=x;}}
    G.sbFlip=!G.sbFlip;
    try{undoClear();}catch(e){}
  }
  window.sbSwap=sbSwap;
  const actif=()=>!!(G&&G.sandbox&&!(typeof NET!=="undefined"&&NET.on));
  RULES.layer("startTurn",{id:"sandbox:startTurn",order:47,file:"legacy/sandbox.js",note:"Bac à sable : tour de l'autre camp joué par toi"},_st=>async function(s){
    if(actif()&&s==="O"&&!G.over){ sbSwap(); toast(T("Le plateau se retourne : tu joues maintenant l'autre camp.","The board turns around: you now play the other side.")); return _st.call(this,"P"); }
    return _st.apply(this,arguments);
  });
  const muet=()=>actif()&&!SANDBOX.reagit;
  RULES.layer("aiWantsCounter",{id:"sandbox:counter",order:900,file:"legacy/sandbox.js",note:"Bac à sable : le camp d'en face ne contre que si on l'a demandé"},_c=>function(){ if(muet()) return false; return _c.apply(this,arguments); });
  RULES.layer("aiCombatResponse",{id:"sandbox:combat",order:900,file:"legacy/sandbox.js",note:"Bac à sable : le camp d'en face ne réagit que si on l'a demandé"},_c=>async function(){ if(muet()) return false; return _c.apply(this,arguments); });
  if(typeof aiShowdownResponse==="function"){ const _sd=aiShowdownResponse; aiShowdownResponse=async function(){ if(muet()) return false; return _sd.apply(this,arguments); }; }

  // ---------- Une scène = un objet court, qu'on peut enregistrer et partager ----------
  // {n:nom, bf:[clé,clé], P:{s,h,r,b,g,t,l,c,d,x,j,z}, O:{…}, u:[[unités de P],[unités de O]] par champ, k:cartes cachées}
  // s points, h main, r runes ("F" prête, "F-" épuisée), b base, g équipements, t défausse, l Légende, z Légende épuisée, c champion, d dessus du deck, x XP, j cartes jouées ce tour
  // une unité : "clé" ou [clé,{e:épuisée,d:dégâts,b:buff,m:Might ce tour,x:étourdie,a:amplifiée,q:[équipements]}]
  const carte=k=>!!(k&&Object.prototype.hasOwnProperty.call(C,k)&&C[k].name);
  function deckLabo(l){ // deck d'entraînement, avec la Légende choisie
    if(!l||!Object.prototype.hasOwnProperty.call(LEGS,l)) return "train";
    const id="labo_"+l; if(!DECKS[id]){const L=LEGS[l];DECKS[id]={...DECKS.train,name:id,title:L.name.split(",")[0],legend:l,legendName:L.name,legendText:L.text||"",aiOnly:true};}
    return id;
  }
  try{const sv=LS.get("rb_save",null);if(sv)for(const d of [sv.p,sv.o])if(typeof d==="string"&&d.startsWith("labo_"))deckLabo(d.slice(5));}catch(e){}
  const champsDe=l=>l&&typeof LEG_CHAMPS!=="undefined"&&Object.prototype.hasOwnProperty.call(LEG_CHAMPS,l)?LEG_CHAMPS[l]:[];
  const estAmpli=u=>!!(u.emp||u.pw),ampli=(u,oui)=>{if(u.k==="paws")u.emp=oui?7:0;else u.pw=oui?1:0;}; // mêmes champs que empowerUnit
  const plusM=u=>u.mods.reduce((a,b)=>a+b,0);
  function unite(x,s){
    const [k,o]=Array.isArray(x)?[x[0],x[1]||{}]:[x,{}]; if(!carte(k)||C[k].type!=="unit") return null;
    const u=mkUnit(k,s,!o.e); u.dmg=Math.max(0,+o.d||0); u.buff=o.b?1:0;if(o.m)u.mods=[o.m];if(o.x)u.stun=true;if(o.a)ampli(u,true);
    u.gear=(o.q||[]).filter(g=>carte(g)&&C[g].type==="gear").map(g=>({k:g,turn:0})); return u;
  }
  function garnir(d,neuf){
    if(typeof NET!=="undefined"&&NET.on){toast(T("Tu es dans une partie en ligne.","You're in an online game."));return false;}
    const lire=(s)=>d[s]||{};
    SANDBOX.armed=true;SANDBOX.armedUntil=Date.now()+60000;
    window.NG_FORCE={first:"P"};
    const _m=showMulligan; showMulligan=()=>{};
    try{newGame(deckLabo(lire("P").l),deckLabo(lire("O").l));}finally{showMulligan=_m;SANDBOX.armed=false;}
    closeModal(); if(typeof hideHome==="function")hideHome();
    G.gid=null; /* sans identifiant : ni classement, ni historique, ni replay */ G.sbId=nid();G.sandbox=true;G.replayed=true;G.shownEnd=true;G.sbScene=d.n||"";G.sbTable=true;
    G.first="P";G.turnNo=9;G.active="P";G.prio="P";G.phase="action";G.combat=null;G.choose=null;G.pay=null;
    for(const s of ["P","O"]){const X=G[s],o=lire(s);
      X.turns=4;X.played=o.j||0;X.xp=o.x||0;X.legendReady=!o.z;X.score=Math.min(7,Math.max(0,+o.s||0));X.scored=new Set();
      X.hand=(o.h||[]).filter(carte);X.trash=(o.t||[]).filter(carte);X.champ=champsDe(o.l).includes(o.c)?o.c:null;
      const dk=(o.d||[]).filter(carte);X.deck=[...dk,...X.deck];X.sbD=dk.length;
      X.runes=(o.r||[]).map(r=>String(r)).filter(r=>DOMS.includes(r.replace("-",""))).slice(0,12).map(r=>({dom:r.replace("-",""),ready:!r.endsWith("-")}));
      X.base=(o.b||[]).map(x=>unite(x,s)).filter(Boolean);X.gear=[];X.gearFree=[];
      for(const g of (o.g||[]).filter(carte)) poseEquip(X,g);
      resteRunes(X);}
    G.bfs=[0,1].map(i=>{const key=Object.prototype.hasOwnProperty.call(BFS,(d.bf||[])[i])?d.bf[i]:"plaine",z=(d.u||[])[i]||[];
      const p=(z[0]||[]).map(x=>unite(x,"P")).filter(Boolean),o=p.length?[]:(z[1]||[]).map(x=>unite(x,"O")).filter(Boolean);
      return {key,...BFS[key],name:key==="plaine"?(i?T("Champ de droite","Right battlefield"):T("Champ de gauche","Left battlefield")):BFS[key].name,owner:i?"O":"P",ctrl:p.length?"P":o.length?"O":null,units:[...p,...o],hidden:null};});
    for(const h of (d.k||[])){const bf=G.bfs[h[0]];if(bf&&bf.ctrl===h[1]&&carte(h[2]))bf.hidden={k:h[2],owner:h[1],turn:G.turnNo-1};}
    G.log=[];log(d.n?`${T("Bac à sable","Sandbox")} : ${d.n}`:T("Bac à sable : à toi de jouer.","Sandbox: your move."),"S");
    try{APP_RUNTIME.history.reset(false);}catch(e){}
    return true;
  }
  function poseEquip(X,k){if(C[k].equip)X.gearFree.push(k);else X.gear.push({gid:nid(),k,ready:true});}
  function resteRunes(X){const d=[...new Set(X.runes.map(r=>r.dom))],base=d.length?d:["B"];X.runeDeck=Array.from({length:Math.max(0,12-X.runes.length)},(_,i)=>base[i%base.length]);}
  function decrire(){ // l'inverse de garnir : lit la partie en cours
    const un=u=>{const o={};if(!u.ready)o.e=1;if(u.dmg)o.d=u.dmg;if(u.buff)o.b=1;if(plusM(u))o.m=plusM(u);if(u.stun)o.x=1;if(estAmpli(u))o.a=1;if(u.gear.length)o.q=u.gear.map(g=>g.k);return Object.keys(o).length?[u.k,o]:u.k;};
    const cote=s=>{const X=G[s],o={};if(X.score)o.s=X.score;if(X.hand.length)o.h=X.hand.slice();if(X.runes.length)o.r=X.runes.map(r=>r.dom+(r.ready?"":"-"));if(X.base.length)o.b=X.base.map(un);
      const g=[...X.gearFree,...(X.gear||[]).map(x=>x.k)];if(g.length)o.g=g;if(X.trash.length)o.t=X.trash.slice(0,20);const l=legendOf(s);if(l)o.l=l;if(X.champ)o.c=X.champ;if(X.sbD)o.d=X.deck.slice(0,X.sbD);if(X.xp)o.x=X.xp;if(X.played)o.j=X.played;if(!X.legendReady)o.z=1;return o;};
    const k=[];G.bfs.forEach((b,i)=>{if(b.hidden)k.push([i,b.hidden.owner,b.hidden.k]);});
    return {n:G.sbScene||"",bf:G.bfs.map(b=>b.key),P:cote("P"),O:cote("O"),u:G.bfs.map(b=>["P","O"].map(s=>b.units.filter(u=>u.owner===s).map(un))),k};
  }

  // ---------- Expériences guidées ----------
  // d : la scène ; pas : [consigne, test sur la partie] ; fin : ce qu'il fallait voir ; rate : [test, explication] ; si : la même scène, avec un changement
  const vit=(s,k)=>unitsOf(s).some(u=>u.k===k);
  const auSol=(k)=>G.P.trash.includes(k);
  const EXP=()=>[
   {id:"combat",t:T("Qui survit à un combat ?","Who survives a combat?"),v:["o232","s113"],
    s:T("Une unité de 4 attaque une unité de 3.","A 4-Might unit attacks a 3-Might unit."),
    d:{P:{b:["o232"]},u:[[[],[]],[[],["s113"]]]},
    pas:[[T("Touche Fiora dans ta base, puis le champ de droite.","Tap Fiora in your base, then the right battlefield."),()=>!!G.combat||!vit("O","s113")],
         [T("Le combat est ouvert. Personne n'ajoute de carte : touche « J'ai fini ».","The combat is open. Nobody adds a card: tap “I'm done”."),()=>!G.combat&&!vit("O","s113")&&vit("P","o232")]],
    fin:T("Les deux frappent <b>en même temps</b>. Lucian prend 4 dégâts pour 3 Might : il meurt. Fiora en prend 3 pour 4 Might : elle survit. Tu conquiers le champ : <b>1 point</b>.","Both strike <b>at the same time</b>. Lucian takes 4 damage with 3 Might: he dies. Fiora takes 3 with 4 Might: she survives. You conquer the battlefield: <b>1 point</b>."),
    si:{b:T("Et si c'était 4 contre 4 ?","What if it was 4 against 4?"),d:{P:{b:["o232"]},u:[[[],[]],[[],["o232"]]]},
      pas:[[T("Attaque le champ de droite avec Fiora, puis touche « J'ai fini ».","Attack the right battlefield with Fiora, then tap “I'm done”."),()=>!G.combat&&!vit("P","o232")&&!vit("O","o232")]],
      fin:T("Égalité : <b>les deux meurent</b>. Il ne reste personne sur le champ, donc personne ne marque.","A tie: <b>both die</b>. Nobody is left on the battlefield, so nobody scores.")}},
   {id:"tank",t:T("Peut-on ignorer un Tank ?","Can you ignore a Tank?"),v:["s127","s176"],
    s:T("Une unité de 6 attaque un Tank de 4 et une unité de 3.","A 6-Might unit attacks a 4-Might Tank and a 3-Might unit."),
    d:{P:{b:["s127"]},u:[[[],[]],[[],["s176","s113"]]]},
    pas:[[T("Attaque le champ de droite avec Master Bingwen, puis touche « J'ai fini ».","Attack the right battlefield with Master Bingwen, then tap “I'm done”."),()=>!G.combat&&!vit("O","s176")&&!vit("P","s127")]],
    fin:T("Le Tank prend les dégâts <b>en premier</b>. Sur tes 6 dégâts, 4 tuent Xin Zhao. Les 2 qui restent ne suffisent pas pour Lucian (3). En face, 4 + 3 = 7 dégâts : Bingwen (6) meurt.","The Tank takes damage <b>first</b>. Out of your 6 damage, 4 kill Xin Zhao. The 2 left aren't enough for Lucian (3). They deal 4 + 3 = 7 damage: Bingwen (6) dies."),
    si:{b:T("Et si Bingwen avait +2 Might ?","What if Bingwen had +2 Might?"),d:{P:{b:["s127"],h:["disc"],r:["Ca","Ca"]},u:[[[],[]],[[],["s176","s113"]]]},
      pas:[[T("Attaque le champ de droite avec Master Bingwen.","Attack the right battlefield with Master Bingwen."),()=>!!G.combat],
           [T("Pendant le combat, joue Discipline sur lui (+2 Might), puis touche « J'ai fini ».","During the combat, play Discipline on him (+2 Might), then tap “I'm done”."),()=>!G.combat&&vit("P","s127")&&!vit("O","s176")&&!vit("O","s113")]],
      rate:[()=>!G.combat&&!vit("P","s127"),T("Bingwen est mort : Discipline se joue <b>pendant</b> le combat, avant de passer la main.","Bingwen died: Discipline is played <b>during</b> the combat, before you pass.")],
      fin:T("8 dégâts : 4 pour le Tank, puis 4 pour Lucian. Les deux meurent. Bingwen prend 7 dégâts pour 8 Might : il survit et marque.","8 damage: 4 for the Tank, then 4 for Lucian. Both die. Bingwen takes 7 damage with 8 Might: he survives and scores.")}},
   {id:"reagir",t:T("Peut-on jouer un sort en plein combat ?","Can you cast a spell mid-combat?"),v:["disc","o232"],
    s:T("4 contre 4 : à égalité, tout le monde meurt. Sauf si…","4 against 4: on a tie, everyone dies. Unless…"),
    d:{P:{b:["o232"],h:["disc"],r:["Ca","Ca"]},u:[[[],[]],[[],["s176"]]]},
    pas:[[T("Attaque le champ de droite avec Fiora. Ne passe pas la main tout de suite.","Attack the right battlefield with Fiora. Don't pass yet."),()=>!!G.combat],
         [T("Joue Discipline sur Fiora : +2 Might.","Play Discipline on Fiora: +2 Might."),()=>auSol("disc")],
         [T("Touche « J'ai fini » : le combat se résout.","Tap “I'm done”: the combat resolves."),()=>!G.combat&&vit("P","o232")&&!vit("O","s176")]],
    rate:[()=>!G.combat&&!vit("P","o232"),T("Les deux sont mortes : 4 contre 4. Discipline se joue <b>pendant</b> le combat, avant de passer la main.","Both died: 4 against 4. Discipline is played <b>during</b> the combat, before you pass.")],
    fin:T("Discipline est une <b>Réaction</b> : elle se joue même en plein combat. Fiora passe à 6 contre 4, elle survit et tu marques. Une <b>Action</b> marche aussi pendant un combat ; un sort sans ces mots, non.","Discipline is a <b>Reaction</b>: you can play it even mid-combat. Fiora goes to 6 against 4, she survives and you score. An <b>Action</b> also works in a combat; a spell without these words doesn't.")},
   {id:"contre",t:T("Que se passe-t-il quand un sort est contré ?","What happens when a spell is countered?"),v:["defy","hextech"],
    s:T("En face, on a Defy en main et une rune pour le payer.","The other side holds Defy and a rune to pay for it."),
    d:{P:{h:["hextech"],r:["F","F"]},O:{h:["defy"],r:["Ca"]},u:[[[],[]],[[],["s113"]]]},
    pas:[[T("Joue Hextech Ray sur Lucian : 3 dégâts, de quoi le tuer.","Play Hextech Ray on Lucian: 3 damage, enough to kill him."),()=>auSol("hextech")&&vit("O","s113")&&!G.O.hand.includes("defy")]],
    fin:T("Defy a <b>contré</b> ton sort : il va à la défausse sans effet, et ce que tu as payé est perdu. Lucian est toujours là.","Defy <b>countered</b> your spell: it goes to the trash with no effect, and what you paid is lost. Lucian is still there."),
    si:{b:T("Et sans rune en face ?","What if they had no rune?"),d:{P:{h:["hextech"],r:["F","F"]},O:{h:["defy"]},u:[[[],[]],[[],["s113"]]]},
      pas:[[T("Joue encore Hextech Ray sur Lucian.","Play Hextech Ray on Lucian again."),()=>auSol("hextech")&&!vit("O","s113")]],
      fin:T("Defy coûte 1 énergie : sans rune prête, il reste en main. Avant de jouer un sort important, <b>regarde les runes prêtes d'en face</b>.","Defy costs 1 energy: with no ready rune, it stays in hand. Before casting an important spell, <b>check the other side's ready runes</b>.")}},
   {id:"runes",t:T("Épuiser ou recycler une rune ?","Exhaust or recycle a rune?"),v:["u159"],
    s:T("Un sort peut demander de l'énergie et une rune à recycler. Ce n'est pas pareil.","A spell can ask for energy and a rune to recycle. It's not the same."),
    d:{P:{h:["u159"],r:["Or","Or","Or"]},u:[[[],[]],[[],["s113"]]]},
    pas:[[T("Tu as 3 runes. Joue Soul Harvest sur Lucian : 2 énergie, et 1 rune Ordre à recycler.","You have 3 runes. Play Soul Harvest on Lucian: 2 energy, and 1 Order rune to recycle."),()=>auSol("u159")&&G.P.runes.length<3]],
    fin:T("Il t'en reste 2. <b>Énergie</b> : une rune s'épuise, elle sera prête à ton prochain tour. <b>Recycler</b> : la rune quitte la table et retourne sous ton paquet de runes. Une même rune peut faire les deux : tu l'épuises, puis tu la recycles.","You have 2 left. <b>Energy</b>: a rune is exhausted and readies on your next turn. <b>Recycle</b>: the rune leaves the table and goes to the bottom of your rune deck. One rune can do both: you exhaust it, then recycle it.")},
   {id:"equiper",t:T("Comment équiper une unité ?","How do you equip a unit?"),v:["bfsword","s113"],
    s:T("B.F. Sword donne +3 Might, mais elle se paie deux fois.","B.F. Sword gives +3 Might, but you pay for it twice."),
    d:{P:{b:["s113"],h:["bfsword"],r:["Or","Or","Or","Or","Or"]},u:[[[],[]],[[],["s176"]]]},
    pas:[[T("Joue B.F. Sword (4 énergie), puis attache-la à Lucian : ça recycle 1 rune Ordre.","Play B.F. Sword (4 energy), then attach it to Lucian: it recycles 1 Order rune."),()=>unitsOf("P").some(u=>u.gear.some(g=>g.k==="bfsword"))],
         [T("Lucian a 6 Might. Attaque le champ de droite, puis touche « J'ai fini ».","Lucian has 6 Might. Attack the right battlefield, then tap “I'm done”."),()=>!G.combat&&!vit("O","s176")&&vit("P","s113")]],
    fin:T("Un équipement se paie <b>deux fois</b> : son coût pour le jouer, puis son coût « Équiper » pour l'attacher. Lucian passe de 3 à 6 et bat Xin Zhao (4).","A piece of equipment is paid <b>twice</b>: its cost to play it, then its Equip cost to attach it. Lucian goes from 3 to 6 and beats Xin Zhao (4).")},
   {id:"tour",t:T("Une unité jouée peut-elle attaquer tout de suite ?","Can a unit attack the turn you play it?"),v:["o175"],
    s:T("Tu vas jouer les deux camps : le plateau se retourne à chaque fin de tour.","You'll play both sides: the board turns around at every end of turn."),
    d:{P:{h:["o175"],r:["Ch","Ch","Ch"]}},
    pas:[[T("Joue Shipyard Skulker. Il arrive épuisé : il ne peut pas bouger.","Play Shipyard Skulker. It arrives exhausted: it can't move."),()=>vit("P","o175")],
         [T("Finis ton tour. Le plateau se retourne : tu joues l'autre camp.","End your turn. The board turns around: you play the other side."),()=>vit("O","o175")&&G.phase==="action"],
         [T("Finis aussi ce tour-là, pour revenir à ton camp.","End that turn too, to come back to your side."),()=>vit("P","o175")&&G.phase==="action"&&unitsOf("P").some(u=>u.k==="o175"&&u.ready)],
         [T("Ton unité est prête. Envoie-la sur un champ libre (touche « J'ai fini » si le jeu te le demande).","Your unit is ready. Send it to a free battlefield (tap “I'm done” if the game asks)."),()=>!G.combat&&unitsOf("P").some(u=>u.k==="o175"&&bfOf(u)>=0)&&G.P.score>0]],
    fin:T("Une unité arrive <b>épuisée</b> : elle attend ton prochain tour pour bouger. Certaines cartes font exception, comme celles qui ont Accélération.","A unit arrives <b>exhausted</b>: it waits for your next turn to move. Some cards are exceptions, like those with Accelerate.")},
   {id:"huit",t:T("À 7 points, une conquête suffit-elle ?","At 7 points, is one conquest enough?"),v:["s113","o175"],
    s:T("Il te manque 1 point. Les deux champs sont libres.","You need 1 more point. Both battlefields are free."),
    d:{P:{s:7,b:["o175","s127"]},O:{s:5}},
    pas:[[T("Envoie Shipyard Skulker sur un champ. Regarde ton score.","Send Shipyard Skulker to a battlefield. Watch your score."),()=>!G.combat&&G.P.scored.size>=1],
         [T("Toujours 7 ! Tu as pioché à la place. Conquiers l'autre champ.","Still 7! You drew a card instead. Conquer the other battlefield."),()=>G.over&&G.winner==="P"]],
    fin:T("Pour gagner <b>en conquérant</b>, il faut avoir marqué sur <b>tous les champs</b> pendant le même tour. Sinon tu pioches 1 carte. En tenant un champ au début de ton tour, le 8ᵉ point compte normalement.","To win <b>by conquering</b>, you must have scored on <b>every battlefield</b> in the same turn. Otherwise you draw 1 card. Holding a battlefield at the start of your turn gives the 8th point normally.")},
  ];

  // ---------- Images ----------
  const mini=u=>u?`<img src="${E(imgThumb(u,400))}" alt="" loading="lazy" decoding="async" draggable="false" onerror="this.remove()">`:"";
  const art=k=>{try{return cardImg(k)||"";}catch(e){return "";}};
  const artB=b=>{try{return BF_IMG[b]?imgURL(BF_IMG[b]):"";}catch(e){return "";}};
  const artL=l=>{try{return LEGEND_IMG[l]?imgURL(LEGEND_IMG[l]):"";}catch(e){return "";}};
  const rune=d=>{try{return imgThumb(runeImg(d),200);}catch(e){return "";}};
  const zoom=u=>u?` data-zoom="${E(u)}"`:"";
  const toi=s=>s==="P"?T("Toi","You"):T("En face","Other side");

  // ---------- L'établi ----------
  let ov=null,vue="",avant=null,hist=[],feuille=null,ff={q:"",t:"",d:"",n:60},ajouts=0;
  const ZL={base:()=>T("Base","Base"),main:()=>T("Main","Hand"),def:()=>T("Défausse","Trash")};
  function fermer(){if(ov){ov.remove();ov=null;}vue="";feuille=null;document.body.classList.remove("lbouvert");}
  function ouvrir(v){if(!ov){ov=document.createElement("div");ov.id="labo";ov.setAttribute("role","dialog");ov.setAttribute("aria-label",T("Bac à sable","Sandbox"));document.body.appendChild(ov);document.body.classList.add("lbouvert");
    ov.addEventListener("click",clic);ov.addEventListener("input",e=>{if(e.target.id==="lbq"){ff.q=e.target.value;ff.n=60;grille();}});}vue=v;dessine();}
  function modifier(){ if(!actif())return;
    if(G.busy||G.combat||G.choose||G.pay){toast(T("Termine d'abord le combat ou le choix en cours.","Finish the current combat or choice first."));return;}
    avant=copie(G);hist=[];feuille=null;if(G.over){G.over=false;G.winner=null;}ouvrir("etabli"); }
  const agir=f=>{hist.push(copie(G));if(hist.length>40)hist.shift();const r=f();if(r===false)hist.pop();controle();return r;};
  function controle(){G.bfs.forEach(b=>{const w=b.units[0]&&b.units[0].owner;b.ctrl=w||null;if(b.hidden&&b.hidden.owner!==b.ctrl)b.hidden=null;});G.sel.clear();}
  function lieu(u){return bfOf(u);}

  function vignette(k,ref,o={}){
    const c=C[k],u=o.u,m=u?might(u):c.type==="unit"?c.might:null;
    return `<button class="lb-c ${u&&!u.ready?"dort":""} ${o.dos?"cachee":""}" data-lbc="${ref}"${zoom(art(k))} aria-label="${E(nm(k))}">${mini(art(k))}<em>${E(nm(k))}</em>${m!=null?`<b>${m}</b>`:""}${u&&u.dmg?`<i class="dg">−${u.dmg}</i>`:""}${u&&u.stun?`<i class="et">${T("Étourdie","Stunned")}</i>`:""}${u&&u.gear.length?`<i class="eq">+${u.gear.length}</i>`:""}${o.dos?`<i class="ca">${T("Cachée","Hidden")}</i>`:""}</button>`;}
  const plus=(z,l)=>`<button class="lb-plus" data-lbz="${z}" aria-label="${E(l)}"><span>+</span></button>`;
  function zone(id,l,h,vide){return `<section class="lb-z z-${id.split(":")[0]}"><h4>${l}</h4><div class="lb-cs">${h}${plus(id,`${T("Ajouter","Add")} : ${l}`)}${!h&&vide?`<small>${vide}</small>`:""}</div></section>`;}
  function camp(s){
    const X=G[s],n={};X.runes.forEach(r=>n[r.dom]=(n[r.dom]||0)+1);const lg=legendOf(s),ep=X.runes.filter(r=>!r.ready).length;
    return `<div class="lb-camp c-${s}"><div class="lb-res"><h3>${toi(s)}</h3>
      <div class="lb-pts"><span>${T("Points","Points")}</span><button data-lb="pt:${s}:-1" ${X.score<1?"disabled":""} aria-label="${T("Un point de moins","One point less")}">−</button><b>${X.score}</b><button data-lb="pt:${s}:1" ${X.score>6?"disabled":""} aria-label="${T("Un point de plus","One point more")}">+</button></div>
      <button class="lb-leg" data-lbz="leg:${s}"${lg?zoom(artL(lg)):""}>${lg?mini(artL(lg)):""}<span><small>${T("Légende","Legend")}</small>${lg?E(LEGS[lg].name.split(",")[0]):T("Aucune","None")}</span></button>
      <button class="lb-plusr" data-lbp="${s}">${T("Plus de réglages","More settings")}<small>${resume(s)}</small></button>
      <div class="lb-runes"><span>${T("Runes","Runes")} <b>${X.runes.length}</b>/12</span>${DOMS.map(d=>`<span class="lb-r ${n[d]?"on":""}" style="--d:${DCOL[d]}"><button data-lb="r+:${s}:${d}" aria-label="${T("Ajouter une rune","Add a rune")} ${E(DL(d))}" title="${E(DL(d))}">${mini(runeImg(d))}<b>${n[d]||0}</b></button>${n[d]?`<button class="moins" data-lb="r-:${s}:${d}" aria-label="${T("Retirer une rune","Remove a rune")} ${E(DL(d))}">−</button>`:""}</span>`).join("")}${ep?`<button class="lb-lien" data-lb="pret:${s}">${T("Tout redresser","Ready all")} (${ep})</button>`:""}</div></div>
      <div class="lb-zs">${zone("base:"+s,ZL.base(),X.base.map(u=>vignette(u.k,"u:"+u.uid,{u})).join("")+X.gearFree.map((k,i)=>vignette(k,`f:${s}:${i}`)).join("")+X.gear.map((g,i)=>vignette(g.k,`j:${s}:${i}`)).join(""),T("Unités et équipements","Units and gear"))}
      ${zone("main:"+s,ZL.main(),X.hand.map((k,i)=>vignette(k,`h:${s}:${i}`)).join(""),T("Cartes à jouer","Cards to play"))}
      ${zone("def:"+s,ZL.def(),X.trash.slice(0,12).map((k,i)=>vignette(k,`t:${s}:${i}`)).join("")+(X.trash.length>12?`<small>+${X.trash.length-12}</small>`:""))}</div></div>`;}
  function champ(i){const b=G.bfs[i],o=b.ctrl;
    const moitie=s=>{const us=b.units.filter(u=>u.owner===s),autre=b.units.some(u=>u.owner!==s),h=b.hidden&&b.hidden.owner===s?b.hidden:null;
      return `<div class="lb-mo m-${s} ${autre?"non":""}"><small>${toi(s)}</small><div class="lb-cs">${us.map(u=>vignette(u.k,"u:"+u.uid,{u})).join("")}${h?vignette(h.k,"k:"+i,{dos:1}):""}${plus(`bf:${i}:${s}`,`${T("Ajouter sur","Add to")} ${b.name}, ${toi(s)}`)}</div></div>`;};
    const u=artB(b.key);
    return `<section class="lb-bf ${o?"t-"+o:""}" style="${u?`--art:url('${E(imgThumb(u,800))}')`:""}">${moitie("O")}<button class="lb-nom" data-lbz="ter:${i}"${zoom(u)}${u?' data-wide="1"':""}><b>${E(b.name)}</b><small>${o?(o==="P"?T("Tu le tiens","You hold it"):T("Tenu en face","Held by the other side")):T("Libre","Free")} · ${T("changer","change")}</small></button>${moitie("P")}</section>`;}

  function etabli(){
    const sc=ov.querySelector(".lb-corps"),y=sc?sc.scrollTop:0;
    ov.innerHTML=`<header class="lb-tete"><button class="lb-x" data-lb="annuler" aria-label="${T("Fermer sans garder les changements","Close without keeping changes")}">✕</button><div><h2>${T("Prépare ta scène","Set up your scene")}</h2><p>${T("Touche <b>+</b> pour poser une carte, touche une carte pour la modifier.","Tap <b>+</b> to place a card, tap a card to change it.")}</p></div>
      <div class="lb-outils"><button class="btn small" data-lb="undo" ${hist.length?"":"disabled"}>↶ <span>${T("Annuler","Undo")}</span></button><button class="btn small" data-lb="vider">${T("Vider","Clear")}</button></div></header>
      <div class="lb-corps"><div class="lb-table">${camp("O")}<div class="lb-bfs">${champ(0)}${champ(1)}</div>${camp("P")}</div></div>
      <footer class="lb-pied"><button class="btn" data-lb="garder">${T("Enregistrer","Save")}</button><button class="btn" data-lb="lien">${T("Copier le lien","Copy link")}</button><button class="btn primary" data-lb="jouer">${T("Jouer la scène","Play the scene")} ▶</button></footer>
      ${feuille?`<div class="lb-voile" data-lb="ferme"></div><aside class="lb-feuille ${feuille.t}">${feuille.t==="biblio"?biblio():feuille.t==="reglages"?reglages():fiche()}</aside>`:""}`;
    const n=ov.querySelector(".lb-corps");if(n)n.scrollTop=y; if(feuille&&feuille.t==="biblio")grille();
  }

  // ---------- Plus de réglages (un camp) ----------
  function resume(s){const X=G[s],o=[];if(X.champ)o.push(nm(X.champ).split(",")[0]);if(X.sbD)o.push(`${T("deck","deck")} ${X.sbD}`);if(X.xp)o.push(`${X.xp} XP`);if(X.played)o.push(`${X.played} ${T("jouée(s)","played")}`);if(!X.legendReady)o.push(T("Légende épuisée","Legend exhausted"));
    return o.length?E(o.join(" · ")):T("Champion, deck, XP…","Champion, deck, XP…");}
  function reglages(){const s=feuille.s,X=G[s],lg=legendOf(s),B=(a,l,o="")=>`<button data-lb="${a}" ${o}>${l}</button>`;
    const pm=(a,n,max)=>`${B(`${a}:${s}:-1`,"−",(n?"":"disabled ")+`aria-label="${T("Moins","Less")}"`)}<b>${n}</b>${B(`${a}:${s}:1`,"+",(n>=max?"disabled ":"")+`aria-label="${T("Plus","More")}"`)}`;
    return `<header><h3>${T("Plus de réglages","More settings")} · ${toi(s)}</h3><button class="btn small primary" data-lb="ferme">${T("Terminé","Done")}</button></header>
      <div class="lb-l"><span>${T("Champion choisi","Chosen champion")}</span>${lg?`<div class="lb-cs">${X.champ?`<button class="lb-c" data-lbz="champ:${s}"${zoom(art(X.champ))} aria-label="${E(nm(X.champ))}">${mini(art(X.champ))}<em>${E(nm(X.champ))}</em></button>${B("sanschamp:"+s,T("Retirer","Remove"))}`:plus("champ:"+s,T("Choisir le champion","Choose the champion"))}</div>`:`<small>${T("Choisis d'abord une Légende : le champion doit aller avec elle.","Choose a Legend first: the champion must match it.")}</small>`}</div>
      ${lg?`<div class="lb-l"><span>${T("Légende","Legend")}</span>${B(`leg:${s}:1`,T("Prête","Ready"),X.legendReady?'class="on"':"")}${B(`leg:${s}:0`,T("Épuisée","Exhausted"),X.legendReady?"":'class="on"')}</div>`:""}
      <div class="lb-l"><span>${T("Prochaines cartes piochées, dans l'ordre","Next cards drawn, in order")}</span><div class="lb-cs">${plus("deck:"+s,T("Ajouter sur le deck","Add on top of the deck"))}${X.deck.slice(0,5).map((k,i)=>`<div class="lb-dk"><button class="lb-c" data-lb="dessus:${s}:${i}"${zoom(art(k))} aria-label="${E(nm(k))}, ${T("mettre en premier","put first")}">${mini(art(k))}<em>${E(nm(k))}</em><b>${i+1}</b></button>${B(`dkoff:${s}:${i}`,"✕",`aria-label="${T("Retirer du deck","Remove from the deck")} ${E(nm(k))}"`)}</div>`).join("")}</div><small>${T("<b>+</b> pose une carte sur le deck. Touche une carte pour la mettre en premier.","<b>+</b> puts a card on top of the deck. Tap a card to put it first.")}</small></div>
      <div class="lb-l"><span>${T("Runes : touche-les pour les épuiser ou les redresser","Runes: tap to exhaust or ready them")}</span>${X.runes.length?`<div class="lb-rn">${X.runes.map((r,i)=>`<button class="${r.ready?"":"ep"}" style="--d:${DCOL[r.dom]}" data-lb="rune:${s}:${i}" aria-pressed="${!r.ready}" aria-label="${E(DL(r.dom))}, ${r.ready?T("prête","ready"):T("épuisée","exhausted")}">${mini(runeImg(r.dom))}</button>`).join("")}</div>`:`<small>${T("Ajoute d'abord des runes sur le plateau.","Add runes on the board first.")}</small>`}</div>
      <div class="lb-l"><span>XP</span>${pm("xp",X.xp||0,30)}</div>
      <div class="lb-l"><span>${T("Cartes déjà jouées ce tour","Cards already played this turn")}</span>${pm("joue",X.played,9)}</div>`;}

  // ---------- Choisir une carte ----------
  const TYPES=[["unit",()=>T("Unités","Units")],["spell",()=>T("Sorts","Spells")],["gear",()=>T("Équipements","Gear")]];
  function permis(z){const a=z.split(":")[0];return a==="bf"||a==="champ"?["unit"]:a==="eq"?["gear"]:a==="base"?["unit","gear"]:["unit","spell","gear"];}
  function titreZone(z){const [a,x,s]=z.split(":");
    if(a==="bf")return `${E(G.bfs[+x].name)} · ${toi(s)}`; if(a==="ter")return T("Choisir un champ de bataille","Choose a battlefield"); if(a==="leg")return `${T("Légende","Legend")} · ${toi(x)}`; if(a==="champ")return T("Choisir le champion","Choose the champion"); if(a==="deck")return `${T("Sur le deck","On top of the deck")} · ${toi(x)}`;
    if(a==="eq")return T("Choisir un équipement","Choose gear"); return `${ZL[a]()} · ${toi(x)}`;}
  function biblio(){const z=feuille.z,p=permis(z),a=z.split(":")[0],cartes=!["ter","leg"].includes(a);
    return `<header><h3>${titreZone(z)}</h3><button class="btn small primary" data-lb="ferme">${T("Terminé","Done")}</button></header>
      <input id="lbq" type="search" autocomplete="off" placeholder="${cartes?T("Nom ou texte de la carte","Card name or text"):T("Chercher","Search")}" value="${E(ff.q)}" aria-label="${T("Chercher","Search")}">
      ${cartes?`<div class="lb-f">${p.length>1?p.map(t=>`<button data-lb="ft:${t}" class="${ff.t===t?"on":""}">${TYPES.find(x=>x[0]===t)[1]()}</button>`).join(""):""}${DOMS.map(d=>`<button class="dom ${ff.d===d?"on":""}" data-lb="fd:${d}" style="--d:${DCOL[d]}" title="${E(DL(d))}" aria-label="${E(DL(d))}"><i></i></button>`).join("")}</div>`:""}
      <div class="lb-grille"></div>`;}
  const domsDe=c=>c.doms||(c.dom?[c.dom]:[]);
  function grille(){const g=ov&&ov.querySelector(".lb-grille");if(!g)return;const z=feuille.z,a=z.split(":")[0],q=norm(ff.q.trim());let h="",n=0;
    if(a==="ter"){const L=Object.keys(BFS).filter(b=>norm(BFS[b].name+" "+(BFS[b].eff||"")).includes(q)).sort((x,y)=>(x==="plaine"?-1:y==="plaine"?1:BFS[x].name.localeCompare(BFS[y].name)));n=L.length;
      h=L.map(b=>`<button class="lb-tb" data-lbk="${b}"${zoom(artB(b))} data-wide="1">${mini(artB(b))}<span><b>${E(b==="plaine"?T("Champ neutre","Neutral battlefield"):BFS[b].name)}</b><small>${E(BFS[b].eff||"")}</small></span></button>`).join("");}
    else if(a==="leg"){const L=Object.keys(LEGS).filter(l=>norm(LEGS[l].name).includes(q)).sort((x,y)=>LEGS[x].name.localeCompare(LEGS[y].name));n=L.length;
      h=(q?"":`<button class="lb-g rien" data-lbk="">${T("Aucune","None")}</button>`)+L.map(l=>`<button class="lb-g" data-lbk="${l}"${zoom(artL(l))}>${mini(artL(l))}<em>${E(LEGS[l].name)}</em></button>`).join("");}
    else{const p=permis(z);
      const L=(a==="champ"?champsDe(legendOf(z.split(":")[1])).filter(carte):Object.keys(C)).filter(k=>{const c=C[k];if(!c||!c.name||!p.includes(c.type)||(ff.t&&p.includes(ff.t)&&c.type!==ff.t)||(ff.d&&!domsDe(c).includes(ff.d)))return false;
        if(c.token&&["main","def","eq","deck"].includes(a))return false;if(a==="eq"&&!c.equip)return false;return !q||norm(c.name+" "+(c.text||"")).includes(q);})
        .sort((x,y)=>(q?(norm(C[y].name).includes(q)-norm(C[x].name).includes(q)):0)||(!!C[x].token-!!C[y].token)||((C[x].e||0)-(C[y].e||0))||C[x].name.localeCompare(C[y].name));
      n=L.length;h=L.slice(0,ff.n).map(k=>`<button class="lb-g" data-lbk="${k}"${zoom(art(k))} aria-label="${E(C[k].name)}">${mini(art(k))}<em>${E(C[k].name)}</em></button>`).join("")+(n>ff.n?`<button class="btn lb-plusde" data-lb="suite">${T("Voir plus","Show more")} (${n-ff.n})</button>`:"");}
    g.innerHTML=n?h:`<p>${T("Aucune carte ne correspond.","No card matches.")}</p>`;}
  function pose(k){const [a,x,y]=feuille.z.split(":");
    if(a==="ter"){agir(()=>{const b=G.bfs[+x];Object.assign(b,{eff:""},BFS[k],{key:k,name:k==="plaine"?(+x?T("Champ de droite","Right battlefield"):T("Champ de gauche","Left battlefield")):BFS[k].name});});feuille=null;return dessine();}
    if(a==="leg"){agir(()=>{G[x].deckKey=deckLabo(k);if(!champsDe(k).includes(G[x].champ))G[x].champ=null;if(!k)G[x].legendReady=true;});feuille=null;return dessine();}
    if(a==="champ"){agir(()=>{G[x].champ=k;});feuille={t:"reglages",s:x};return dessine();}
    const r=agir(()=>{
      if(a==="deck"){G[x].deck.unshift(k);G[x].sbD=(G[x].sbD||0)+1;return;}
      if(a==="eq"){const L=locate(+x);if(!L)return false;L.u.gear.push({k,turn:0});return;}
      if(a==="main"){G[x].hand.push(k);return;} if(a==="def"){G[x].trash.unshift(k);return;}
      if(a==="base"){if(C[k].type==="unit")G[x].base.push(mkUnit(k,x,true));else poseEquip(G[x],k);return;}
      const b=G.bfs[+x];if(b.units.some(u=>u.owner!==y)){toast(T("Un champ n'a qu'un camp à la fois. Pose cette unité en base, puis attaque avec elle.","A battlefield holds one side at a time. Put this unit in base, then attack with it."));return false;}
      b.units.push(mkUnit(k,y,true));});
    if(r===false)return; ajouts++;
    if(a==="eq"){feuille={t:"fiche",ref:"u:"+x};return dessine();}
    // on garde la bibliothèque ouverte : le plateau change derrière, la recherche reste
    const g=ov.querySelector(".lb-grille"),y0=g.scrollTop;dessine();const g2=ov.querySelector(".lb-grille");if(g2)g2.scrollTop=y0;
    const el=[...ov.querySelectorAll("[data-lbk]")].find(e=>e.dataset.lbk===k);if(el)el.classList.add("pris");}

  // ---------- Modifier une carte ----------
  function cible(ref){const [a,x,y]=ref.split(":");
    if(a==="u"){const L=locate(+x);return L&&{k:L.u.k,u:L.u,s:L.u.owner,ou:L.bf};}
    if(a==="k"){const h=G.bfs[+x].hidden;return h&&{k:h.k,s:h.owner,cache:+x};}
    const arr={h:"hand",t:"trash",f:"gearFree",j:"gear"}[a],v=G[x][arr][+y];return v&&{k:a==="j"?v.k:v,s:x,arr,i:+y};}
  function fiche(){const c=cible(feuille.ref);if(!c)return "";const k=c.k,d=C[k],u=c.u,B=(a,l,o="")=>`<button data-lb="${a}" ${o}>${l}</button>`;let h="";
    if(u){const m=might(u);
      h+=`<div class="lb-l"><span>${T("État","State")}</span>${B("etat:1",T("Prête","Ready"),u.ready?'class="on"':"")}${B("etat:0",T("Épuisée","Exhausted"),u.ready?"":'class="on"')}</div>
      <div class="lb-l"><span>${T("Dégâts reçus","Damage taken")}</span>${B("dg:-1","−",u.dmg?"":"disabled")}<b>${u.dmg}</b>${B("dg:1","+",u.dmg>=m-1?"disabled":"")}</div>
      <div class="lb-l"><span>${T("Might en plus ou en moins, ce tour-ci","Might bonus or penalty, this turn")}</span>${B("mi:-1","−",m<=u.dmg+1||m<=1?"disabled":"")}<b>${plusM(u)>0?"+":""}${plusM(u)}</b>${B("mi:1","+",plusM(u)>=20?"disabled":"")}</div>
      <div class="lb-l"><span>${T("Étourdie","Stunned")}</span>${B("etour",u.stun?T("Oui","Yes"):T("Non","No"),u.stun?'class="on"':"")}</div>
      ${(/Amplifi/.test(d.textFR||d.text||"")||k==="paws")?`<div class="lb-l"><span>${T("Amplifiée","Empowered")}</span>${B("ampli",estAmpli(u)?T("Oui","Yes"):T("Non","No"),estAmpli(u)?'class="on"':"")}</div>`:""}
      <div class="lb-l"><span>${T("Buff (+1 Might)","Buff (+1 Might)")}</span>${B("buff",u.buff?T("Oui","Yes"):T("Non","No"),u.buff?'class="on"':"")}</div>
      <div class="lb-l"><span>${T("Équipements","Gear")}</span>${u.gear.map((g,i)=>B("deq:"+i,`${E(nm(g.k))} ✕`)).join("")}${B("equiper","+ "+T("Équiper","Equip"))}</div>
      <div class="lb-l"><span>${T("Place","Place")}</span>${B("va:-1",ZL.base(),c.ou<0?'class="on"':"")}${G.bfs.map((b,i)=>B("va:"+i,E(b.name),c.ou===i?'class="on"':"")).join("")}</div>`;}
    const bouts=[];
    if(c.arr==="hand"&&d.hidden)G.bfs.forEach((b,i)=>{if(b.ctrl===c.s&&!b.hidden)bouts.push(B("cache:"+i,`${T("Cacher sur","Hide on")} ${E(b.name)}`));});
    if(!d.token){if(c.arr!=="hand")bouts.push(B("vers:hand",T("Mettre en main","Put in hand")));if(c.arr!=="trash")bouts.push(B("vers:trash",T("Mettre à la défausse","Put in trash")));}
    if(c.arr&&c.arr!=="gearFree"&&c.arr!=="gear"&&d.type!=="spell")bouts.push(B("vers:base",T("Poser en base","Put in base")));
    bouts.push(B("double",T("Dupliquer","Duplicate")),B("camp",c.s==="P"?T("Donner au camp d'en face","Give to the other side"):T("Prendre dans ton camp","Take to your side")),B("retire",T("Retirer","Remove"),'class="rouge"'));
    return `<header><h3>${E(nm(k))}</h3><button class="btn small primary" data-lb="ferme">${T("Terminé","Done")}</button></header>
      <div class="lb-fi">${mini(art(k))}<div><p>${E(d.text||T("Pas de texte.","No text."))}</p>${h}</div></div><div class="lb-bouts">${bouts.join("")}</div>`;}
  function ote(c){if(c.u){const L=locate(c.u.uid);L.arr.splice(L.arr.indexOf(c.u),1);}else if(c.cache!=null)G.bfs[c.cache].hidden=null;else G[c.s][c.arr].splice(c.i,1);}
  function range(k,s,ou){if(ou==="base"){if(C[k].type==="unit")G[s].base.push(mkUnit(k,s,true));else poseEquip(G[s],k);}else if(ou==="trash")G[s].trash.unshift(k);else G[s].hand.push(k);}
  function surFiche(a,v){const c=cible(feuille.ref);if(!c)return;const u=c.u;let reste=true;
    if(a==="equiper"){feuille={t:"biblio",z:"eq:"+u.uid};ff={q:"",t:"",d:"",n:60};return dessine();}
    agir(()=>{
      if(a==="etat")u.ready=v==="1"; else if(a==="dg")u.dmg=Math.max(0,Math.min(might(u)-1,u.dmg+ +v)); else if(a==="buff"){u.buff=u.buff?0:1;u.dmg=Math.max(0,Math.min(might(u)-1,u.dmg));}
      else if(a==="mi"){const n=plusM(u)+ +v;u.mods=n?[n]:[];} else if(a==="etour")u.stun=!u.stun; else if(a==="ampli")ampli(u,!estAmpli(u));
      else if(a==="deq"){u.gear.splice(+v,1);u.dmg=Math.max(0,Math.min(might(u)-1,u.dmg));}
      else if(a==="va"){const i=+v;if(i===c.ou)return false;if(i>=0&&G.bfs[i].units.some(x=>x.owner!==u.owner)){toast(T("Ce champ est tenu par l'autre camp : attaque-le en jouant la scène.","The other side holds this battlefield: attack it while playing."));return false;}ote(c);(i<0?G[u.owner].base:G.bfs[i].units).push(u);}
      else{reste=false;
        if(a==="cache"){ote(c);G.bfs[+v].hidden={k:c.k,owner:c.s,turn:G.turnNo-1};}
        else if(a==="vers"){ote(c);range(c.k,c.s,v);}
        else if(a==="retire")ote(c);
        else if(a==="double"){if(u){const n=copie(u);n.uid=nid();locate(u.uid).arr.push(n);}else range(c.k,c.s,c.arr==="hand"?"hand":c.arr==="trash"?"trash":c.cache!=null?"hand":"base");}
        else if(a==="camp"){const s=fl(c.s);ote(c);if(u){u.owner=s;G[s].base.push(u);}else range(c.k,s,c.arr==="trash"?"trash":c.arr==="hand"||c.cache!=null?"hand":"base");}}
    });
    if(!reste)feuille=null;dessine();}

  // ---------- Scènes enregistrées et partage ----------
  const scenes=()=>{const a=LS.get("rb_labo",[]);return Array.isArray(a)?a:[];};
  const vues=()=>LS.get("rb_labo_vu",{})||{};
  function enregistrer(){
    const d=decrire(),n=(prompt(T("Nom de la scène","Scene name"),d.n||`${T("Ma scène","My scene")} ${scenes().length+1}`)||"").trim().slice(0,60);
    if(!n)return; d.n=n;G.sbScene=n; const a=scenes().filter(x=>x.n!==n);a.unshift(d);LS.set("rb_labo",a.slice(0,20));toast(`${T("Scène enregistrée","Scene saved")} : ${n}`);}
  const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const dec=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
  async function lien(){const u=location.origin+location.pathname+"?scene="+enc(decrire());
    try{await navigator.clipboard.writeText(u);toast(T("Lien copié : la personne qui l'ouvre arrive sur ta scène.","Link copied: whoever opens it lands on your scene."));}catch(e){prompt(T("Copie ce lien","Copy this link"),u);}}
  // une scène reçue par lien n'est jamais crue sur parole : types, longueurs et noms de cartes sont vérifiés
  const ent=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));
  function propre(d){const A=(x,n)=>Array.isArray(x)?x.slice(0,n):[],cote=o=>{o=o&&typeof o==="object"?o:{};return {s:o.s,h:A(o.h,20),r:A(o.r,12),b:A(o.b,20),g:A(o.g,12),t:A(o.t,20),l:typeof o.l==="string"?o.l:null,c:typeof o.c==="string"?o.c:null,d:A(o.d,20),x:ent(o.x,0,30),j:ent(o.j,0,9),z:!!o.z};};
    d=d&&typeof d==="object"?d:{};
    const un=x=>Array.isArray(x)?[x[0],{e:!!(x[1]||{}).e,d:+(x[1]||{}).d||0,b:!!(x[1]||{}).b,m:ent((x[1]||{}).m,-20,20),x:!!(x[1]||{}).x,a:!!(x[1]||{}).a,q:A((x[1]||{}).q,4)}]:x,P=cote(d.P),O=cote(d.O);P.b=P.b.map(un);O.b=O.b.map(un);
    return {n:String(d.n||"").replace(/[<>&"'`]/g,"").slice(0,60),bf:A(d.bf,2),P,O,u:A(d.u,2).map(z=>A(z,2).map(m=>A(m,12).map(un))),k:A(d.k,2).filter(Array.isArray)};}

  // ---------- Lancer ----------
  // dans une scène, le bot d'en face répond au niveau Difficile ; dès qu'on en sort, il reprend le niveau choisi par le joueur
  function niveau(oui){if(typeof AI_LEVEL==="undefined"||(!oui&&!SANDBOX.niv))return;SANDBOX.niv=oui;AI_LEVEL=oui?3:+APP_RUNTIME.storage.getItem("rb_ai_level")||2;}
  function partieEnCours(){let sv=null;try{sv=LS.get("rb_save",null);}catch(e){}
    const vraie=(G&&G.gid&&!G.over&&!G.sandbox&&!G.puzzle)||(!G&&sv&&!(sv.g&&/"sandbox":true/.test(sv.g)));
    return !vraie||confirm(T("Tu as une partie en cours. Ouvrir le bac à sable l'abandonne. Continuer ?","You have a game in progress. Opening the sandbox abandons it. Continue?"));}
  function lancer(d,exp){if(!partieEnCours())return false;
    if(!garnir(propre(d)))return false;
    niveau(true);SANDBOX.on=true;SANDBOX.reagit=true;SANDBOX.exp=exp||null;SANDBOX.plein=false;depart();fermer();render();return true;}
  const depart=()=>{SANDBOX.depart=copie(G);SANDBOX.gid=G.sbId;};
  function experience(id,si){const x=EXP().find(e=>e.id===id);if(!x)return;const v=si&&x.si?{...x,...x.si}:x;
    lancer({...v.d,n:si?x.si.b:x.t},{id,si:!!si,i:0,pas:v.pas,fin:v.fin,rate:si?x.si.rate:x.rate,suite:!si&&x.si?x.si.b:null});}
  function recommencer(){if(!SANDBOX.depart)return;if(G&&G.busy){toast(T("Termine ou annule le choix en cours.","Finish or cancel the current choice."));return;}
    try{closeModal();}catch(e){} setGameState(copie(SANDBOX.depart));G.sel=new Set();try{APP_RUNTIME.history.reset(false);}catch(e){} if(SANDBOX.exp){SANDBOX.exp.i=0;SANDBOX.exp.ko=false;} render();toast(T("La scène est remise en place.","The scene is reset."));}
  function autreCamp(){if(G.busy||G.combat||G.choose||G.pay){toast(T("Termine d'abord le combat ou le choix en cours.","Finish the current combat or choice first."));return;}
    sbSwap();G.active="P";G.prio="P";G.phase="action";log(T("Bac à sable : tu joues maintenant l'autre camp.","Sandbox: you now play the other side."),"S");render();}
  function jouer(){const vide=!allUnits().length&&!G.P.hand.length&&!G.O.hand.length;if(vide){toast(T("Pose au moins une carte.","Place at least one card."));return;}
    if(G.sbTable){resteRunes(G.P);resteRunes(G.O);}SANDBOX.exp=null;G.P.scored=new Set();G.O.scored=new Set();try{APP_RUNTIME.history.reset(false);}catch(e){}depart();fermer();render();}

  function clic(e){
    const z=e.target.closest("[data-lbz]"),k=e.target.closest("[data-lbk]"),c=e.target.closest("[data-lbc]"),b=e.target.closest("[data-lb]"),g=e.target.closest("[data-lbp]");
    if(g){feuille={t:"reglages",s:g.dataset.lbp};dessine();return;}
    if(k){pose(k.dataset.lbk);return;}
    if(z){feuille={t:"biblio",z:z.dataset.lbz};ff={q:"",t:"",d:"",n:60};ajouts=0;dessine();if(matchMedia("(hover:hover)").matches){const i=document.getElementById("lbq");if(i)i.focus();}return;}
    if(c){feuille={t:"fiche",ref:c.dataset.lbc};dessine();return;}
    if(!b)return;const [a,x,y]=b.dataset.lb.split(":");
    if(feuille&&feuille.t==="fiche"&&["etat","dg","buff","mi","etour","ampli","deq","equiper","va","cache","vers","double","camp","retire"].includes(a))return surFiche(a,x);
    if(a==="ferme"){feuille=feuille&&/^(champ|deck):/.test(feuille.z||"")?{t:"reglages",s:feuille.z.split(":")[1]}:null;dessine();} // le champion et le deck se choisissent depuis « Plus de réglages »
    else if(a==="xp"||a==="joue"){const c=a==="xp"?"xp":"played";agir(()=>{G[x][c]=ent((G[x][c]||0)+ +y,0,a==="xp"?30:9);});dessine();}
    else if(a==="leg"){agir(()=>{G[x].legendReady=y==="1";});dessine();}
    else if(a==="sanschamp"){agir(()=>{G[x].champ=null;});dessine();}
    else if(a==="rune"){agir(()=>{const r=G[x].runes[+y];r.ready=!r.ready;});dessine();}
    else if(a==="dessus"){agir(()=>{const X=G[x],i=+y;X.deck.unshift(...X.deck.splice(i,1));X.sbD=Math.max(X.sbD||0,i+1);});dessine();}
    else if(a==="dkoff"){agir(()=>{const X=G[x],i=+y;X.deck.splice(i,1);if(i<(X.sbD||0))X.sbD--;});dessine();}
    else if(a==="ft"||a==="fd"){const q=a==="ft"?"t":"d";ff[q]=ff[q]===x?"":x;ff.n=60;b.parentElement.querySelectorAll(a==="ft"?"button:not(.dom)":".dom").forEach(e=>e.classList.toggle("on",e.dataset.lb===`${a}:${ff[q]}`));grille();}
    else if(a==="suite"){ff.n+=60;const g=ov.querySelector(".lb-grille"),y0=g.scrollTop;grille();g.scrollTop=y0;}
    else if(a==="pt"){agir(()=>{G[x].score=Math.max(0,Math.min(7,G[x].score+ +y));});dessine();}
    else if(a==="r+"){if(G[x].runes.length>=12){toast(T("12 runes, c'est le maximum.","12 runes is the maximum."));return;}
      agir(()=>{const X=G[x],i=X.runeDeck.indexOf(y);if(i>=0)X.runeDeck.splice(i,1);else X.runeDeck.pop();X.runes.push({dom:y,ready:true});});dessine();}
    else if(a==="r-"){agir(()=>{const X=G[x],i=X.runes.findIndex(r=>r.dom===y);X.runes.splice(i,1);X.runeDeck.push(y);});dessine();}
    else if(a==="pret"){agir(()=>{G[x].runes.forEach(r=>r.ready=true);});dessine();}
    else if(a==="undo"){const g=hist.pop();if(g){setGameState(g);feuille=null;dessine();}}
    else if(a==="vider"){agir(()=>{for(const s of ["P","O"]){const X=G[s];X.base=[];X.hand=[];X.trash=[];X.gear=[];X.gearFree=[];X.score=0;X.champ=null;X.xp=0;X.played=0;X.sbD=0;X.legendReady=true;X.runeDeck=[...X.runeDeck,...X.runes.map(r=>r.dom)];X.runes=[];}G.bfs.forEach(b=>{b.units=[];b.hidden=null;b.hidden2=null;});});feuille=null;dessine();}
    else if(a==="annuler"){if(hist.length&&!confirm(T("Fermer sans garder tes changements ?","Close without keeping your changes?")))return;
      const neuf=SANDBOX.neuve;SANDBOX.neuve=false;setGameState(avant);fermer();if(neuf){quitter();return;}render();}
    else if(a==="garder")enregistrer();
    else if(a==="lien")lien();
    else if(a==="jouer"){SANDBOX.neuve=false;jouer();}
  }
  function dessine(){if(ov&&vue==="etabli")etabli();}
  function quitter(){fermer();if(G){G.over=true;G.shownEnd=true;}SANDBOX.on=false;SANDBOX.exp=null;barre();if(typeof showHome==="function"){HOME_TAB="sandbox";showHome("sandbox");}}
  document.addEventListener("keydown",e=>{if(!ov||document.querySelector("#modal.show,#mzoom.show"))return;
    if(e.key==="Escape"){if(feuille){feuille=null;dessine();}else ov.querySelector('[data-lb="annuler"]').click();}
    e.stopPropagation();},true);
  window.laboTable=()=>{if(!lancer({n:T("Ma scène","My scene")}))return;SANDBOX.neuve=true;modifier();};

  // ---------- Pendant la partie : une petite barre ----------
  function verif(){const x=SANDBOX.exp;if(!x||!actif()||G.busy||ov)return;let ch=false;
    try{while(x.i<x.pas.length&&x.pas[x.i][1]()){x.i++;ch=true;}
      const ko=x.i<x.pas.length&&!!(x.rate&&x.rate[0]());if(ko!==!!x.ko){x.ko=ko;ch=true;}
      if(x.i>=x.pas.length&&!x.vu){x.vu=true;SANDBOX.plein=true;const v=vues();v[x.id]=1;LS.set("rb_labo_vu",v);ch=true;}}catch(e){}
    if(ch)barre();}
  function barreHTML(tel){
    const x=SANDBOX.exp,fini=x&&x.i>=x.pas.length,L=EXP(),sv=x&&L[L.findIndex(e=>e.id===x.id)+1];
    const B=(a,l,c="")=>`<button class="btn small ${c}" data-la="${a}">${l}</button>`;
    const nom=E(G.sbScene||T("Deux decks","Two decks"));
    const corps=x?(fini?`<div class="lbb-fin"><b>${T("Ce qu'il fallait voir","What to take away")}</b><p>${x.fin}</p></div>`
        :x.ko?`<div class="lbb-fin ko"><b>${T("Pas tout à fait","Not quite")}</b><p>${x.rate[1]}</p></div>`
        :`<ol>${x.pas.map((p,i)=>`<li class="${i<x.i?"ok":i===x.i?"ici":""}">${p[0]}</li>`).join("")}</ol>`)
      :`<p>${G.over?(G.winner==="P"?T("Ton camp gagne. Recommence la scène pour essayer autre chose.","Your side wins. Restart the scene to try something else."):T("Le camp d'en face gagne. Recommence la scène pour essayer autre chose.","The other side wins. Restart the scene to try something else."))
        :T("Joue normalement. En fin de tour, le plateau se retourne et tu joues l'autre camp.","Play as usual. At end of turn the board turns around and you play the other side.")}</p>`;
    const suite=fini?`${x.suite?B("si",E(x.suite),"primary"):""}${sv?B("exp:"+sv.id,`${T("Suivante","Next")} : ${E(sv.t)}`,x.suite?"":"primary"):""}`:"";
    const outils=`${B("rec","↺ "+T("Recommencer","Restart"),x&&x.ko?"primary":"")}${B("mod","✎ "+T("Modifier la scène","Edit the scene"))}${x?"":B("camp","⇅ "+T("Jouer l'autre camp","Play the other side"))}${B("menu",T("Autres scènes","Other scenes"))}`;
    const rep=x?"":`<label class="lbb-rep"><input type="checkbox" data-la="rep" ${SANDBOX.reagit?"checked":""}><span>${T("En face, le bot répond avec ses cartes et ses runes","The bot answers for the other side, with its cards and runes")}</span></label>`;
    if(tel){const court=x?(fini?T("Expérience terminée","Experiment done"):x.ko?T("Pas tout à fait","Not quite"):x.pas[x.i][0]):nom;
      return `<div class="lbb-l"><button class="lbb-t" data-la="plein" aria-expanded="${!!SANDBOX.plein}">${x&&!fini&&!x.ko?`<i>${x.i+1}/${x.pas.length}</i>`:""}<span>${court}</span><u>${SANDBOX.plein?"▴":"▾"}</u></button><button class="lbb-r" data-la="rec" aria-label="${T("Recommencer la scène","Restart the scene")}">↺</button></div>${SANDBOX.plein?`<div class="lbb-c">${x?`<h3>${nom}</h3>`:""}${corps}<div class="lbb-b">${suite}${outils}</div>${rep}</div>`:""}`;}
    return `<header><small>${T("Bac à sable","Sandbox")}</small><h3>${nom}</h3></header>${corps}${suite?`<div class="lbb-b">${suite}</div>`:""}${G.combat?"":`<div class="lbb-b">${outils}</div>${rep}`}`;} // pendant un combat, seules les consignes restent
  function barre(){
    let el=document.getElementById("sbx");SANDBOX.on=actif();document.body.classList.toggle("sandbox",SANDBOX.on);
    const h=document.getElementById("home");niveau(!!(SANDBOX.on&&G.sbTable&&!G.over&&!document.body.classList.contains("athome")&&!(h&&h.classList.contains("show"))));
    if(!SANDBOX.on||G.phase==="mulligan"||ov||document.body.classList.contains("athome")||(h&&h.classList.contains("show"))){if(el){el.remove();if(!(G&&G.puzzle))document.body.classList.remove("pzon");}return;}
    if(!el){el=document.createElement("div");el.id="sbx";}
    const log=document.getElementById("rb-panel-log"),aside=log&&log.parentElement,cote=!!(aside&&innerWidth>=1000&&aside.offsetParent);
    if(cote){if(aside.firstElementChild!==el)aside.prepend(el);}else{const nav=document.getElementById("gnav"),app=document.querySelector(".app"),av=nav&&nav.parentElement===app?nav:app.firstElementChild;if(av.nextElementSibling!==el)av.after(el);}
    document.body.classList.toggle("pzon",!cote||!!G.puzzle); // sur téléphone, la barre prend une rangée du plateau (layout_fit.js)
    el.className=cote?"lbb-cote":"lbb-tel";const t=barreHTML(!cote);if(el._h!==t){el._h=t;el.innerHTML=t;}
  }
  window.sbDraw=barre;
  let mv=null;
  VIEW.layer("recordGame",{id:"sandbox:record",order:990,file:"legacy/sandbox.js",note:"Bac à sable : ni historique, ni classement"},_g=>function(){if(actif())return;return _g.apply(this,arguments);});
  VIEW.layer("render",{id:"sandbox:render",order:987,file:"legacy/sandbox.js",note:"Barre du bac à sable"},_r=>function(){
    try{ if(actif()&&REPLAY) REPLAY.saved=true; }catch(e){} // la dernière vraie partie reste celle du replay
    const r=_r.apply(this,arguments);
    try{ if(actif()){ if(!SANDBOX.depart||SANDBOX.gid!==G.sbId){ if(G.phase==="action"&&!G.busy){ depart(); } } if(!mv)mv=setTimeout(()=>{mv=null;verif();},120); } barre(); }catch(e){console.warn("bac à sable",e);}
    return r;
  });
  VIEW.layer("openModal",{id:"sandbox:modal",order:30,file:"legacy/sandbox.js",note:"Fenêtre large du choix des decks retirée"},_o=>function(){try{$("mbox").classList.remove("sbxwide");}catch(e){}return _o.apply(this,arguments);});
  new MutationObserver(()=>{try{barre();}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  addEventListener("resize",()=>{try{barre();}catch(e){}});

  // ---------- Accueil (onglet « Bac à sable ») ----------
  function accueil(){const v=vues(),sc=scenes();
    const im=k=>`<span>${mini(art(k))}</span>`;
    return `<div class="lb-acc"><h2>${T("Et si… ?","What if…?")}</h2><p class="lb-ch">${T("Prépare une situation, joue-la avec les vraies règles, puis recommence autant que tu veux. Rien ne compte dans tes statistiques.","Set up a situation, play it with the real rules, then restart as often as you like. Nothing counts in your stats.")}</p>
      <h3>${T("Expériences","Experiments")}</h3><p class="lb-ch">${T("La scène est prête : tu joues, et tu vois la règle.","The scene is ready: you play, and you see the rule.")}</p>
      <div class="lb-exp">${EXP().map(x=>`<button data-la="exp:${x.id}"><span class="lb-duo">${x.v.map(im).join("")}</span><span><b>${x.t}</b><small>${x.s}</small></span>${v[x.id]?`<i>${T("Vue","Seen")}</i>`:""}</button>`).join("")}</div>
      <h3>${T("Ta propre scène","Your own scene")}</h3>
      <div class="lb-libre"><button data-la="table"><b>${T("Table vide","Empty table")}</b><small>${T("Pose les cartes que tu veux, des deux côtés, puis joue. Pour tester un combo ou vérifier une interaction.","Place any cards on both sides, then play. To test a combo or check an interaction.")}</small></button>
      <button data-la="decks"><b>${T("Deux decks","Two decks")}</b><small>${T("Une partie entière où tu joues les deux camps, chacun ton tour.","A full game where you play both sides, turn by turn.")}</small></button></div>
      ${sc.length?`<h3>${T("Tes scènes","Your scenes")}</h3><div class="lb-sc">${sc.map((s,i)=>`<div><button data-la="sc:${i}">${E(s.n)}</button><button data-la="sx:${i}" aria-label="${T("Supprimer","Delete")} ${E(s.n)}">✕</button></div>`).join("")}</div>`:""}</div>`;}
  function poserAccueil(){try{if(HOME_TAB!=="sandbox")return;const b=document.querySelector("#home .hbody");if(b)b.innerHTML=accueil();}catch(e){}}
  VIEW.layer("drawHome",{id:"sandbox:accueil",order:960,file:"legacy/sandbox.js",note:"Accueil du bac à sable"},_d=>function(){const r=_d.apply(this,arguments);poserAccueil();return r;});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-la]");if(!b)return;const [a,x]=b.dataset.la.split(":");
    if(a==="exp")experience(x); else if(a==="si")experience(SANDBOX.exp.id,true); else if(a==="table")laboTable(); else if(a==="decks")startSandbox();
    else if(a==="sc"){const s=scenes()[+x];if(s)lancer(s);} else if(a==="sx"){const l=scenes(),s=l[+x];if(s&&confirm(`${T("Supprimer","Delete")} « ${s.n} » ?`)){l.splice(+x,1);LS.set("rb_labo",l);poserAccueil();}}
    else if(a==="rec")recommencer(); else if(a==="mod")modifier(); else if(a==="camp")autreCamp(); else if(a==="menu")quitter();
    else if(a==="plein"){SANDBOX.plein=!SANDBOX.plein;barre();} else if(a==="rep")SANDBOX.reagit=b.checked;});

  // Deux decks : la partie complète, main de départ comprise
  window.startSandbox=()=>{
    if(typeof NET!=="undefined"&&NET.on){toast(T("Tu es dans une partie en ligne.","You're in an online game."));return;}
    const pick={P:APP_RUNTIME.preferences.deck("P")||"m_kaisa",O:APP_RUNTIME.preferences.deck("O")||"m_viktor",moreP:false,moreO:false};
    if(pick.P==="random")pick.P="m_kaisa"; if(pick.O==="random")pick.O="m_viktor";
    const draw_=()=>{
      $("mbox").innerHTML=`<h2>${T("Deux decks, tu joues les deux camps","Two decks, you play both sides")}</h2>
      <p class="sum">${T("À chaque fin de tour, le plateau se retourne. Tu peux modifier la partie à tout moment.","At every end of turn, the board turns around. You can edit the game at any time.")}</p>
      <div class="sbxpick"><div><h3>${T("Ton camp (il commence)","Your side (goes first)")}</h3>${deckGridHTML("sbp",pick.P,pick.moreP)}</div>
      <div><h3>${T("Le camp d'en face","The other side")}</h3>${deckGridHTML("sbo",pick.O,pick.moreO)}</div></div>
      <div style="margin-top:12px;display:flex;gap:8px"><button class="btn primary" id="sbgo">${T("Commencer","Start")}</button><button class="btn" id="sbno">${T("Annuler","Cancel")}</button></div>`;
      document.querySelectorAll("[data-sbp]").forEach(el=>el.onclick=()=>{if(el.dataset.sbp!=="random")pick.P=el.dataset.sbp;draw_();});
      document.querySelectorAll("[data-sbo]").forEach(el=>el.onclick=()=>{if(el.dataset.sbo!=="random")pick.O=el.dataset.sbo;draw_();});
      document.querySelectorAll("[data-more]").forEach(el=>el.onclick=()=>{const a=el.dataset.more==="sbp"?"moreP":"moreO";pick[a]=!pick[a];draw_();});
      $("sbno").onclick=closeModal;
      $("sbgo").onclick=()=>{ if(!partieEnCours())return; closeModal(); if(typeof hideHome==="function")hideHome();
        SANDBOX.armed=true;SANDBOX.armedUntil=Date.now()+60000;SANDBOX.exp=null;SANDBOX.depart=null;SANDBOX.reagit=false;SANDBOX.plein=false;
        window.NG_FORCE={first:"P"}; newGame(pick.P,pick.O); SANDBOX.armed=false;
        if(G){ G.gid=null; G.sbId=nid(); G.replayed=true; G.sandbox=true; G.shownEnd=true; barre(); } /* jamais dans l'historique ni les statistiques */ };
    };
    openModal(""); $("mbox").classList.add("sbxwide"); draw_();
  };

  // Lien reçu : /?scene=…
  {const q=new URLSearchParams(location.search),t=q.get("scene");if(t){q.delete("scene");const r=q.toString();
    addEventListener("load",()=>setTimeout(()=>{try{history.replaceState(null,"",location.pathname+(r?"?"+r:"")+location.hash);}catch(e){}
      try{lancer(dec(t));}catch(e){toast(T("Ce lien de scène est abîmé.","This scene link is broken."));}},300));}}
  window.rbLabo={EXP,lancer,garnir,decrire,experience,recommencer,modifier,propre,enc,dec}; // pour les tests

  const st=document.createElement("style");st.textContent=`
#mbox.sbxwide{max-width:min(1400px,96vw)!important;width:min(1400px,96vw)!important}
.sbxpick{display:grid;gap:14px}@media (min-width:1100px){.sbxpick{grid-template-columns:1fr 1fr}}
#labo{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;background:#0b0a14;color:#eee6d2;font:400 15px/1.45 Manrope,system-ui,sans-serif}
:where(#labo,.lb-acc,#sbx) button{font:inherit;color:inherit;cursor:pointer}:where(#labo,.lb-acc) button:disabled{opacity:.35;cursor:default}
:is(#labo,.lb-acc,#sbx) :focus-visible{outline:2px solid #fff;outline-offset:2px}
:where(#labo,.lb-acc,#sbx) :is(h2,h3){font-family:Cinzel,Georgia,serif;color:#e8c674;margin:0}:where(#labo,.lb-acc) p{margin:0}:where(#labo) h4{margin:0;font-size:13px;font-weight:600;color:#cfc8dc}
#labo .btn{min-height:44px;border-radius:12px;white-space:nowrap}#labo .btn.small{min-height:40px;padding:0 14px}
.lb-tete{display:flex;align-items:center;gap:14px;padding:10px 18px;flex:none}.lb-tete h2{font-size:21px;line-height:1.2}.lb-tete p{color:#cfc8dc;font-size:14px}.lb-tete p b{color:#e8c674}.lb-tete>div:nth-child(2){flex:1;min-width:0}.lb-outils{display:flex;gap:8px}
.lb-x{width:42px;height:42px;flex:none;border-radius:12px;border:1px solid #ffffff2a;background:#ffffff10}
.lb-corps{flex:1;min-height:0;overflow:auto;padding:4px 18px 18px}.lb-table{display:grid;gap:12px;max-width:1500px;margin:auto;min-height:100%;grid-template-rows:auto minmax(250px,1fr) auto}
.lb-camp{display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px;padding:12px 14px;border-radius:16px;background:#171426}.c-P{box-shadow:inset 3px 0 #e8c674}.c-O{box-shadow:inset 3px 0 #e0794f}
.lb-res{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;align-content:start}.lb-res h3{font-size:18px;align-self:center}.c-O .lb-res h3{color:#f0a07c}
.lb-pts{display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:13px;color:#cfc8dc}.lb-pts b{font-size:19px;color:#fff;min-width:16px;text-align:center}
.lb-pts button,.lb-l button,.lb-r .moins{min-width:34px;height:34px;border-radius:9px;border:1px solid #ffffff2a;background:#ffffff0d}
.lb-leg{min-width:0;display:flex;align-items:center;gap:10px;padding:5px;border-radius:10px;border:1px solid #ffffff1f;background:#ffffff08;text-align:left}.lb-leg img{width:32px;height:44px;object-fit:cover;border-radius:4px}.lb-leg span{display:grid;line-height:1.25;padding-left:5px}.lb-leg small{color:#aaa3bb;font-size:12px}
.lb-runes{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}.lb-runes>span:first-child{width:100%;font-size:13px;color:#cfc8dc}.lb-r{display:grid;gap:4px;width:40px}.lb-r>button:first-child{position:relative;width:40px;height:54px;padding:0;border-radius:7px;border:2px solid #0000;background:#231d3d;overflow:hidden;opacity:.5}.lb-r.on>button:first-child{opacity:1;border-color:var(--d)}.lb-r img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.lb-r b{position:absolute;right:0;bottom:0;min-width:19px;background:#0b0a14;border-radius:6px 0 0;font-size:13px;line-height:19px}.lb-r .moins{min-width:0;width:40px;height:28px}
.lb-plusr{min-width:0;align-content:center;display:grid;gap:1px;font-size:14px;line-height:1.3;text-align:left;padding:7px 11px;border-radius:10px;border:1px solid #ffffff2a;background:#ffffff0d;font-weight:600}.lb-plusr small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:400;font-size:12px;color:#aaa3bb}.lb-leg span{min-width:0;overflow:hidden;text-overflow:ellipsis}.lb-plusr:hover{border-color:#e8c674}
.lb-c .et{left:0;right:0;top:40%;text-align:center;font-size:11px;padding:0;background:#6a3bb0;color:#fff;border-radius:0}
.lb-l .lb-cs{width:100%;align-items:flex-start}.lb-l .lb-c,.lb-l .lb-plus{width:72px;height:101px;padding:0;min-width:0;border-radius:6px}.lb-l .lb-plus{border:2px dashed #e8c67480}.lb-l small{color:#cfc8dc;font-size:13px}.lb-dk{display:grid;gap:5px}.lb-l .lb-dk>button+button{min-height:34px;padding:0}
.lb-rn{display:flex;flex-wrap:wrap;gap:8px}.lb-l .lb-rn button{position:relative;width:44px;height:60px;padding:0;overflow:hidden;border:2px solid var(--d);border-radius:7px}.lb-rn img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.lb-l .lb-rn .ep{rotate:14deg;filter:brightness(.45)}
.lb-lien{border:0;background:none;text-decoration:underline;text-underline-offset:3px;padding:8px 2px;font-size:13px}
.lb-zs{display:grid;grid-template-columns:1.3fr 1.3fr .8fr;gap:14px;min-width:0}.lb-z{display:grid;gap:6px;align-content:start;min-width:0}
.lb-cs{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.lb-cs>small{color:#aaa3bb}
.lb-c,.lb-plus{position:relative;width:72px;height:101px;border-radius:6px;flex:none;padding:0}.lb-c{border:0;background:#231d3d;transition:transform .15s}.lb-c:hover{transform:translateY(-3px)}.lb-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:6px}.lb-c img+em{display:none}.lb-c em{font-style:normal;font-size:11px;font-weight:700;line-height:1.2;padding:4px;display:block}
.lb-c.dort{rotate:8deg;filter:brightness(.62)}.lb-c>b,.lb-c>i{position:absolute;border-radius:7px;font:800 13px/20px Manrope,sans-serif;padding:0 6px;background:#0b0a14}.lb-c>b{right:-4px;top:-5px;color:#ffe7a8}.lb-c .dg{left:-4px;top:-5px;background:#c23b32;color:#fff}.lb-c .eq{left:-4px;bottom:-4px;color:#9fd3ff}.lb-c .ca{left:0;right:0;bottom:0;text-align:center;font-size:11px;border-radius:0 0 6px 6px}.lb-c.cachee img{filter:brightness(.5)}
.lb-plus{border:2px dashed #e8c67480;background:#e8c6740d;color:#e8c674;display:grid;place-items:center;font-size:26px}.lb-plus:hover{background:#e8c67426;border-color:#e8c674}
.lb-bfs{display:grid;grid-template-columns:1fr 1fr;gap:12px}.lb-bf{display:grid;grid-template-rows:1fr auto 1fr;border-radius:16px;overflow:hidden;background:#241c44;min-width:0;position:relative;isolation:isolate}.lb-bf::before{content:"";position:absolute;inset:-48% -30%;z-index:-1;background:linear-gradient(#0b0a1499,#0b0a1499),var(--art,none) center/cover}
.lb-bf.t-P{box-shadow:0 0 0 2px #e8c674}.lb-bf.t-O{box-shadow:0 0 0 2px #e0794f}
.lb-mo{display:grid;gap:9px;padding:10px 14px;align-content:center;min-width:0}.lb-mo>small{font-weight:700;color:#ffe7a8}.m-O>small{color:#ffbb9d}.lb-mo.non .lb-plus{opacity:.3}
.lb-nom{display:flex;justify-content:space-between;gap:10px;align-items:baseline;border:0;padding:8px 14px;background:#0b0a14c9;text-align:left}.lb-nom b{font:700 15px Cinzel,Georgia,serif;min-width:0}.lb-nom small{color:#e2dcec;text-align:right}
.lb-pied{flex:none;display:flex;justify-content:flex-end;gap:10px;padding:10px 18px calc(10px + env(safe-area-inset-bottom));background:#0b0a14;border-top:1px solid #ffffff18}
.lb-voile{position:absolute;inset:0;background:#0006}.lb-feuille{position:absolute;right:0;top:0;bottom:0;width:min(520px,100%);background:#191530;box-shadow:-16px 0 40px #000a;display:flex;flex-direction:column;gap:12px;padding:16px;animation:lb-gl .22s ease-out;box-sizing:border-box}.lb-feuille:is(.fiche,.reglages){overflow:auto}
.lb-feuille header{display:flex;align-items:center;gap:12px;justify-content:space-between}.lb-feuille h3{font-size:18px;min-width:0}#lbq{font:inherit;color:inherit;height:46px;padding:0 14px;border-radius:12px;border:1px solid #ffffff33;background:#0b0a14;flex:none;width:100%;box-sizing:border-box}
.lb-f{display:flex;flex-wrap:wrap;gap:6px}.lb-f button{height:38px;padding:0 13px;border-radius:19px;border:1px solid #ffffff2a;background:none}.lb-f .on{background:#e8c674;color:#1a1408;border-color:#e8c674}.lb-f .dom{width:38px;padding:0;display:grid;place-items:center}.lb-f .dom i{width:18px;height:18px;border-radius:50%;background:var(--d)}.lb-f .dom.on{background:#ffffff26;border-color:#fff}
.lb-grille{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px;align-content:start;grid-auto-rows:max-content;padding:2px}
.lb-g{position:relative;aspect-ratio:744/1039;border:0;border-radius:7px;background:#2a2347;padding:0;overflow:hidden}.lb-g img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.lb-g em{font-style:normal;font-size:12px;font-weight:700;padding:8px;display:block}.lb-g img+em{display:none}.lb-g:hover{box-shadow:0 0 0 2px #e8c674}.lb-g.pris{animation:lb-pris .5s}.lb-plusde{grid-column:1/-1}
.lb-tb{grid-column:1/-1;display:flex;gap:12px;align-items:center;text-align:left;border:0;border-radius:10px;background:#ffffff0a;padding:8px;min-height:64px}.lb-tb:hover{background:#ffffff1c}.lb-tb img{width:92px;height:62px;object-fit:cover;border-radius:6px;flex:none}.lb-tb span{display:grid;gap:2px}.lb-tb small{color:#cfc8dc;font-size:13px}
.lb-fi{display:grid;grid-template-columns:180px minmax(0,1fr);gap:16px;align-items:start}.lb-fi>img{width:100%;border-radius:10px}.lb-fi p{font-size:14px;color:#ddd6e6;margin-bottom:12px}
.lb-l{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:9px 0;border-top:1px solid #ffffff14}.lb-l>span{width:100%;font-size:13px;color:#aaa3bb}.lb-l button{min-width:40px;height:auto;min-height:40px;padding:4px 12px}.lb-l b{min-width:22px;text-align:center}.lb-l .on{background:#e8c674;color:#1a1408;border-color:#e8c674}
.lb-bouts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lb-bouts button{min-height:46px;border-radius:11px;border:1px solid #ffffff2a;background:#ffffff0d;padding:6px 10px}.lb-bouts .rouge{color:#ffb3a8;border-color:#c23b3288}
.lb-acc{max-width:1120px;display:grid;gap:14px;color:#eee6d2}.lb-acc h2{font-size:clamp(26px,4vw,38px)}.lb-acc h3{font-size:20px;margin-top:14px}.lb-acc .lb-ch{color:#cfc8dc;max-width:62ch;font-size:16px}
.lb-exp{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}.lb-exp button{position:relative;display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;align-items:center;text-align:left;border:1px solid #ffffff1a;border-radius:16px;background:#171426;padding:12px 14px;min-height:112px}.lb-exp button:hover,.lb-libre button:hover{border-color:#e8c674;background:#1f1a35}.lb-exp b{font-size:16.5px;line-height:1.3;display:block;text-wrap:balance}.lb-exp small,.lb-libre small{color:#cfc8dc;font-size:14px;line-height:1.4;display:block;margin-top:4px}.lb-exp i{position:absolute;right:12px;top:8px;font:700 12px Manrope,sans-serif;color:#8fe08f}
.lb-duo{display:flex;justify-content:center}.lb-duo span{width:60px;height:84px;border-radius:5px;overflow:hidden;rotate:-5deg;box-shadow:0 4px 12px #000a;background:#2a2347}.lb-duo span+span{margin-left:-18px;rotate:6deg}.lb-duo img{width:100%;height:100%;object-fit:cover}
.lb-libre{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}.lb-libre button{text-align:left;border:1px solid #e8c67466;border-radius:16px;background:#171426;padding:18px}.lb-libre b{font-size:18px;color:#e8c674}
.lb-sc{display:flex;flex-wrap:wrap;gap:10px}.lb-sc div{display:flex;border:1px solid #ffffff2a;border-radius:12px;overflow:hidden}.lb-sc button{border:0;background:#171426;min-height:44px;padding:0 14px}.lb-sc button+button{border-left:1px solid #ffffff1a;color:#cfc8dc}
#sbx{color:#eee6d2;font:400 14px/1.45 Manrope,system-ui,sans-serif;background:#171426;border:1px solid #e8c67477}#sbx p{margin:0}
#sbx.lbb-cote{border-radius:14px;padding:12px 14px;display:grid;gap:10px;margin:0 0 8px;max-height:max(240px,calc(100dvh - 370px));overflow:auto;flex:0 0 auto;order:-9}#sbx header small{color:#aaa3bb}#sbx h3{font-size:16px;line-height:1.3}
#sbx ol{list-style:none;margin:0;padding:0;display:grid;gap:8px;counter-reset:p}#sbx li{counter-increment:p;position:relative;padding-left:30px;color:#a59fb4}#sbx li::before{content:counter(p);position:absolute;left:0;top:0;width:21px;height:21px;border-radius:50%;background:#ffffff1c;text-align:center;font-weight:800;font-size:12px;line-height:21px}#sbx li.ici{color:#fff;font-weight:600}#sbx li.ici::before{background:#e8c674;color:#1a1408}#sbx li.ok::before{content:"✓";background:#3d8f55;color:#fff}
.lbb-fin b:first-child{color:#8fe08f}.lbb-fin.ko b:first-child{color:#ffb3a8}.lbb-fin>b{display:block;margin-bottom:3px}
.lbb-b{display:flex;flex-wrap:wrap;gap:6px}#sbx .lbb-b .btn{width:auto;min-height:38px;padding:5px 11px;font-size:13px;white-space:normal;text-align:left;border-radius:10px;flex:1 1 auto}
.lbb-rep{display:flex;gap:9px;align-items:flex-start;font-size:13px;color:#cfc8dc;cursor:pointer}.lbb-rep input{width:18px;height:18px;margin:1px 0 0;accent-color:#e8c674;flex:none}
#sbx.lbb-tel{position:relative;z-index:39;grid-column:1/-1;border-radius:12px;margin:0 0 4px}.lbb-l{display:flex}.lbb-t{flex:1;min-width:0;display:flex;align-items:center;gap:9px;border:0;background:none;min-height:46px;padding:5px 12px;text-align:left;line-height:1.3;font-weight:600}.lbb-t span{flex:1}.lbb-t i{font-style:normal;font-weight:800;font-size:12px;background:#e8c674;color:#1a1408;border-radius:8px;padding:2px 7px}.lbb-t u{text-decoration:none;color:#cfc8dc}.lbb-r{border:0;border-left:1px solid #ffffff1f;background:none;width:48px;font-size:19px}
.lbb-c{position:absolute;left:-1px;right:-1px;top:100%;background:#171426;border:1px solid #e8c67477;border-radius:0 0 12px 12px;box-shadow:0 14px 30px #000c;padding:4px 14px 14px;display:grid;gap:12px;max-height:60dvh;overflow:auto;border-top:1px solid #ffffff14}
@keyframes lb-gl{from{transform:translateX(60px);opacity:0}}@keyframes lb-pris{30%{box-shadow:0 0 0 4px #8fe08f;transform:scale(.94)}}
@media (max-width:1100px){.lb-camp{grid-template-columns:1fr}.lb-table{grid-template-rows:auto auto auto}}
@media (max-width:700px){.lb-tete{padding:8px 10px;gap:10px}.lb-tete h2{font-size:17px}.lb-tete p{font-size:12.5px}.lb-outils .btn span{display:none}.lb-outils{gap:5px}#labo .lb-outils .btn{padding:0 11px}.lb-corps{padding:4px 10px 14px}.lb-camp{padding:10px 12px}.lb-c,.lb-plus{width:58px;height:81px}.lb-zs{display:flex;flex-wrap:wrap;gap:10px 18px}.lb-z .lb-cs>small{display:none}.lb-r,.lb-r>button:first-child,.lb-r .moins{width:44px}.lb-nom{flex-direction:column;gap:0;padding:6px 10px}.lb-nom b{font-size:13px}.lb-nom small{text-align:left;font-size:12px}.lb-mo{padding:8px 10px}.lb-pied{padding:8px 10px calc(8px + env(safe-area-inset-bottom));gap:7px}#labo .lb-pied .btn{flex:1;padding:0 8px;font-size:13.5px}
.lb-feuille{top:auto;width:100%;height:84%;border-radius:18px 18px 0 0;animation-name:lb-mo}.lb-feuille:is(.fiche,.reglages){height:auto;max-height:88%}.lb-fi{grid-template-columns:110px minmax(0,1fr);gap:12px}.lb-grille{grid-template-columns:repeat(3,1fr)}.lb-exp{grid-template-columns:1fr}.lb-exp button{min-height:96px}}
@keyframes lb-mo{from{transform:translateY(80px);opacity:0}}
@media (prefers-reduced-motion:reduce){#labo *{animation:none!important;transition:none!important}}
body.sandbox #replayturn{display:none!important}
`;document.head.appendChild(st);
})();
