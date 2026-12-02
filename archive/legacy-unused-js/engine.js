"use strict";
// ---------- Cartes ----------
// Domaines : F Fury · M Mind · Ca Calm · Ch Chaos · Or Order · B Body (et deck d'entraînement)
const C = {
  // --- Ton deck Kai'Sa ---
  cleave:{name:"Cleave",type:"spell",dom:"F",e:1,p:{},speed:"action",tgt:"friendly",text:"Action. Donne Assault 3 à une de tes unités ce tour-ci (+3 Might quand elle attaque)."},
  darius:{name:"Darius, Trifarian",type:"unit",dom:"F",e:5,p:{F:1},might:5,text:"Quand tu joues ta 2ᵉ carte du tour : +2 Might ce tour-ci et il se redresse."},
  mundo:{name:"Dr. Mundo, Expert",type:"unit",dom:"M",e:8,p:{M:2},might:6,text:"+1 Might par carte dans ta défausse. Début de ton tour : recycle 3 cartes de ta défausse."},
  star:{name:"Falling Star",type:"spell",dom:"F",e:2,p:{F:2},speed:"normal",tgt:"star",text:"Inflige 3 à une unité. Inflige 3 à une unité (même cible possible)."},
  hextech:{name:"Hextech Ray",type:"spell",dom:"F",e:1,p:{F:1},speed:"action",tgt:"enemyBF",dmg:3,text:"Action. Inflige 3 à une unité sur un champ de bataille."},
  kaisa:{name:"Kai'Sa, Survivor",type:"unit",dom:"F",e:4,p:{},might:4,acc:"F",text:"Accelerate (+1 énergie +1 Fury : arrive prête). Quand elle conquiert, pioche 1."},
  yordle:{name:"Lecturing Yordle",type:"unit",dom:"M",e:3,p:{},might:2,tank:true,text:"Tank. Quand tu le joues, pioche 1."},
  hopeful:{name:"Noxus Hopeful",type:"unit",dom:"F",e:4,p:{},might:4,legion:true,text:"Legion : coûte 2 de moins si tu as déjà joué une carte ce tour."},
  poro:{name:"Pouty Poro",type:"unit",dom:"F",e:2,p:{},might:2,deflect:true,text:"Deflect : l'adversaire doit payer 1 Puissance de plus pour le cibler."},
  raven:{name:"Ravenbloom Student",type:"unit",dom:"M",e:2,p:{},might:2,text:"Quand tu joues un sort, +1 Might ce tour-ci."},
  retreat:{name:"Retreat",type:"spell",dom:"M",e:1,p:{},speed:"reaction",tgt:"friendly",text:"Réaction. Renvoie une de tes unités dans ta main. Canalise 1 rune épuisée."},
  smoke:{name:"Smoke Screen",type:"spell",dom:"M",e:2,p:{M:1},speed:"reaction",tgt:"enemy",text:"Réaction. Une unité adverse a −4 Might ce tour-ci (minimum 1)."},
  sprite:{name:"Sprite Mother",type:"unit",dom:"M",e:4,p:{M:1},might:3,text:"Quand tu la joues, crée un Sprite 3 Might prêt, Temporaire (meurt au début de ton prochain tour)."},
  stupefy:{name:"Stupefy",type:"spell",dom:"M",e:1,p:{},speed:"reaction",tgt:"enemy",text:"Réaction. Une unité adverse a −1 Might ce tour-ci. Pioche 1."},
  watcher:{name:"Thousand-Tailed Watcher",type:"unit",dom:"M",e:7,p:{M:1},might:7,acc:"M",text:"Accelerate (+1 énergie +1 Mind). Quand tu le joues, les unités adverses ont −3 Might ce tour-ci (min. 1)."},
  seeker:{name:"Void Seeker",type:"spell",dom:"F",e:3,p:{F:1},speed:"action",tgt:"enemyBF",dmg:4,draw:1,text:"Action. Inflige 4 à une unité sur un champ de bataille. Pioche 1."},
  sentry:{name:"Watchful Sentry",type:"unit",dom:"M",e:2,p:{},might:1,deathknell:true,text:"Deathknell : quand elle meurt, pioche 1."},
  spriteTok:{name:"Sprite",type:"unit",dom:"M",e:0,p:{},might:3,token:true,temporary:true,text:"Jeton temporaire."},

  // --- Deck d'entraînement (cartes fictives) ---
  gob:{name:"Pillard gobelin",type:"unit",dom:"B",e:2,p:{},might:2,text:"Unité simple."},
  brute:{name:"Brute trapue",type:"unit",dom:"B",e:3,p:{},might:3,tank:true,text:"Tank."},
  chef:{name:"Chef de guerre",type:"unit",dom:"B",e:4,p:{},might:4,text:"Unité simple."},
  golem:{name:"Golem de pierre",type:"unit",dom:"B",e:5,p:{},might:6,text:"Unité simple."},
  titan:{name:"Titan des crêtes",type:"unit",dom:"B",e:7,p:{},might:8,text:"Unité simple."},
  coup:{name:"Coup brutal",type:"spell",dom:"B",e:2,p:{},speed:"action",text:"Action. Inflige 3 à une unité sur un champ de bataille."},
  cri:{name:"Cri de guerre",type:"spell",dom:"B",e:1,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité ce tour-ci."},

  // --- Vex (Calm / Chaos) ---
  vexA:{name:"Vex, Apathetic",type:"unit",dom:"Ch",e:4,p:{},might:4,deflect:true,text:"Deflect. Tant que Vex est sur un champ de bataille, chaque unité que TU joues est étourdie (aucun dégât en combat ce tour-ci) et ne peut pas bouger ce tour-ci."},
  paws:{name:"Steel Paws",type:"unit",dom:"Ca",e:1,p:{},might:0,deflect:true,text:"Deflect. Empower 7 : l'adversaire peut payer 7 pour lui donner +7 Might."},
  stranger:{name:"Bedeviling Stranger",type:"unit",dom:"Ch",e:2,p:{},might:2,text:"Hidden. Quand il est joué : si un champ de bataille contient 4 unités ou plus, une de tes unités qui s'y trouve retourne dans ta main."},
  eve:{name:"Evelynn, Entrancing",type:"unit",dom:"Ch",e:2,p:{},might:2,backline:true,approx:true,text:"Hidden. Backline : reçoit les dégâts de combat en dernier. (Effet de déplacement non simulé, Might approximative.)"},
  crab:{name:"Scuttle Crab",type:"unit",dom:"Ca",e:2,p:{},might:0,text:"0 Might (peut quand même conquérir et tenir). Quand il est joué, l'adversaire pioche 1. Deathknell : tu révèles ta main."},
  tide:{name:"Tideturner",type:"unit",dom:"Ch",e:2,p:{},might:2,text:"Hidden. (Effet d'échange de position non simulé.)"},
  tornado:{name:"Tornado Warrior",type:"unit",dom:"Ch",e:3,p:{},might:3,text:"Hidden. (Effet Empower non simulé.)"},
  blitz:{name:"Blitzcrank, Impassive",type:"unit",dom:"Ca",e:5,p:{},might:4,tank:true,approx:true,text:"Tank. (Grappin et retour en main non simulés, Might approximative.)"},
  irelia:{name:"Irelia, Fervent",type:"unit",dom:"Ca",e:5,p:{},might:4,deflect:true,text:"Deflect. Quand elle se redresse, +1 Might ce tour-ci."},
  heron:{name:"Astral Heron",type:"unit",dom:"Ca",e:7,p:{},might:7,text:"Si elle est sur un champ de bataille, la 2ᵉ carte jouée chaque tour par l'adversaire coûte 2 de moins."},
  boots:{name:"Boots of Swiftness",type:"gear",dom:"Ch",e:3,p:{},bonus:1,approx:true,text:"Équipement : +1 Might (bonus approximatif)."},
  edge:{name:"Edge of Night",type:"gear",dom:"Ch",e:3,p:{},bonus:2,approx:true,text:"Hidden. Équipement : +2 Might (bonus approximatif)."},
  defy:{name:"Defy",type:"spell",dom:"Ca",e:1,p:{},speed:"reaction",text:"Réaction. Contre un sort qui coûte au plus 4 énergie et au plus 1 Puissance."},
  disc:{name:"Discipline",type:"spell",dom:"Ca",e:2,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité ce tour-ci. Pioche 1."},
  rebuke:{name:"Rebuke",type:"spell",dom:"Ch",e:2,p:{},speed:"action",text:"Action. Renvoie une unité d'un champ de bataille dans la main de son propriétaire."},
  switch:{name:"Switcheroo",type:"spell",dom:"Ch",e:2,p:{},speed:"action",text:"Hidden. Action. Échange la Might de deux unités sur le même champ de bataille ce tour-ci."},
  star2:{name:"Star-Crossed",type:"spell",dom:"Ch",e:3,p:{},speed:"reaction",text:"Réaction. Renvoie une unité alliée et une unité ennemie dans la main de leur propriétaire."},
  backoff:{name:"Back Off",type:"spell",dom:"Ca",e:3,p:{},speed:"action",text:"Hidden. Action. Étourdit une unité (aucun dégât en combat ce tour-ci). Pioche 1."},

  // --- Azir (Calm / Order) ---
  azirS:{name:"Azir, Sovereign",type:"unit",dom:"Or",e:4,p:{},might:4,text:"Accelerate. Quand il attaque, tous les jetons de l'adversaire le rejoignent sur ce champ de bataille."},
  captain:{name:"Trifarian Captain",type:"unit",dom:"Or",e:2,p:{},might:1,text:"Quand il est joué : regarde les 4 cartes du dessus, prend une unité ou un équipement à 3 énergie max, recycle le reste."},
  kennen:{name:"Kennen, Keeper of Balance",type:"unit",dom:"Or",e:3,p:{},might:3,approx:true,text:"Hidden. Quand il est joué ou qu'il attaque, peut payer 2 pour étourdir une unité. (Coût et Might approximatifs.)"},
  vi:{name:"Vi, Peacekeeper",type:"unit",dom:"Or",e:5,p:{},might:5,ambush:true,text:"Ambush : peut arriver en Réaction sur un champ où l'adversaire a des unités. Quand elle attaque, étourdit une de tes unités ici."},
  sand:{name:"Sand Soldier",type:"unit",dom:"Or",e:0,p:{},might:2,token:true,text:"Jeton 2 Might. Weaponmaster : en arrivant, s'équipe gratuitement d'un équipement libre."},
  recruit:{name:"Recruit",type:"unit",dom:"Or",e:0,p:{},might:1,token:true,text:"Jeton 1 Might."},
  doran:{name:"Doran's Shield",type:"gear",dom:"Ca",e:1,p:{},bonus:1,tankGear:true,text:"Équipement : +1 Might et Tank."},
  eye:{name:"Eye of the Herald",type:"gear",dom:"Or",e:1,p:{},bonus:1,approx:true,text:"Équipement : +1 Might. Crée un jeton Recruit 1 Might. (Effet approximatif.)"},
  brutal:{name:"Brutalizer",type:"gear",dom:"Ca",e:2,p:{},bonus:1,brutal:true,text:"Équipement : +1 Might, et +2 de plus le tour où il est attaché."},
  hammer:{name:"Hand Hammer",type:"gear",dom:"Ca",e:2,p:{},bonus:1,text:"Équipement : +1 Might."},
  bfsword:{name:"B.F. Sword",type:"gear",dom:"Or",e:4,p:{},bonus:3,text:"Équipement : +3 Might."},
  prep:{name:"Battle Preparations",type:"spell",dom:"Ca",e:2,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité ce tour-ci. S'il montre un équipement, redresse 2 runes."},
  deathgrip:{name:"Deathgrip",type:"spell",dom:"Or",e:2,p:{},speed:"reaction",text:"Réaction. Tue une unité alliée et donne sa Might à une autre unité alliée ce tour-ci. Pioche 1."},
  blade:{name:"Hidden Blade",type:"spell",dom:"Or",e:2,p:{},speed:"action",text:"Hidden. Action. Tue une unité sur un champ de bataille. Son propriétaire pioche 2."},
  guards:{name:"Guards!",type:"spell",dom:"Or",e:3,p:{},speed:"normal",text:"Hidden. Crée un jeton Sand Soldier 2 Might (prêt s'il paie 1 Order de plus)."},
  arise:{name:"Arise!",type:"spell",dom:"Or",e:6,p:{},speed:"normal",text:"Crée un Sand Soldier 2 Might par équipement contrôlé, puis en redresse jusqu'à 2."},

  // --- Rengar (Fury / Body) ---
  rengarTH:{name:"Rengar, Trophy Hunter",type:"unit",dom:"B",e:5,p:{},might:6,ambush:true,anyAmbush:true,text:"Ambush, et peut même arriver sur un champ où il n'a aucune unité, du moment que tu y en as."},
  dsentry:{name:"Determined Sentry",type:"unit",dom:"B",e:1,p:{},might:1,text:"Ne peut pas retourner en base."},
  inferna:{name:"Inferna",type:"unit",dom:"F",e:2,p:{},might:1,ambush:true,assaultKw:2,text:"Ambush. Assault 2 (+2 Might en attaque)."},
  faefolk:{name:"Irresistible Faefolk",type:"unit",dom:"B",e:2,p:{},might:1,text:"Quand il va sur un champ de bataille, peut y attirer une de tes unités."},
  rookie:{name:"Pit Rookie",type:"unit",dom:"B",e:2,p:{},might:2,text:"Quand il est joué : une autre unité alliée gagne un buff +1 Might permanent."},
  grim:{name:"Grim Apothecary",type:"unit",dom:"F",e:3,p:{},might:3,ambush:true,text:"Ambush. (Effet de retour en main non simulé.)"},
  kinkou:{name:"Kinkou Initiate",type:"unit",dom:"B",e:3,p:{},might:3,text:"Quand il est joué : pioche 1 si ses autres unités totalisent 5 Might ou plus."},
  nidalee:{name:"Nidalee, Cat Form",type:"unit",dom:"B",e:3,p:{},might:4,ambush:true,text:"Ambush. Quand elle gagne un combat (elle reste sur le champ), pioche 1."},
  pyke:{name:"Pyke, Dockside Butcher",type:"unit",dom:"F",e:3,p:{},might:2,text:"Hidden, Ganking. En payant 1 Fury de plus : arrive prêt avec +2 Might ce tour-ci."},
  punch:{name:"Punch First",type:"spell",dom:"B",e:1,p:{},speed:"action",text:"Action. +5 Might à une unité ce tour-ci."},
  sabotage:{name:"Sabotage",type:"spell",dom:"B",e:1,p:{},speed:"normal",text:"Regarde ta main et recycle une de tes cartes non-unité (elle repart sous ton deck)."},
  challenge:{name:"Challenge",type:"spell",dom:"B",e:2,p:{},speed:"action",text:"Action. Une unité alliée et une unité ennemie s'infligent des dégâts égaux à leur Might."},
  thrill:{name:"Thrill of the Hunt",type:"spell",dom:"F",e:2,p:{},speed:"reaction",text:"Réaction. Bannit une unité alliée puis la rejoue gratuitement sur n'importe quel champ de bataille."}
};
const MY_DECK = {cleave:2,darius:2,mundo:1,star:3,hextech:3,kaisa:1,yordle:2,hopeful:3,poro:1,raven:3,retreat:2,smoke:2,sprite:2,stupefy:3,watcher:3,seeker:3,sentry:3};
const MY_BFS = [
  {key:"voidgate",name:"Void Gate",eff:"Les sorts infligent +1 dégât aux unités ici."},
  {key:"targon",name:"Targon's Peak",eff:"Quand tu le conquiers, 2 runes se redressent à la fin de ton tour."},
  {key:"zaun",name:"Zaun Warrens",eff:"Quand tu le conquiers, tu peux défausser 1 carte pour en piocher 1."}
];
const OPP = {
  train:{name:"Entraînement",title:"Deck d'entraînement",style:"Unités simples, deux sorts. Pour apprendre les bases.",
    legend:"Aucune Légende",legendText:"Pas de capacité.",champ:null,runes:{B:12},
    bf:{key:"plaine",name:"Plaine neutre",eff:"Sans effet."},
    list:{gob:6,brute:6,chef:5,golem:4,titan:3,coup:8,cri:8},
    tips:["Envoie tes unités conquérir tôt et garde un sort de réaction pour défendre."]},
  vex:{name:"Vex",title:"Vex, Gloomist (Calm / Chaos)",style:"Contrôle : contres, renvois en main, étourdissements, grosses menaces tardives.",
    legend:"Vex, Gloomist",legendText:"Quand l'adversaire tient un champ de bataille (Hold), il peut épuiser sa Légende pour piocher 1.",champ:"vexA",runes:{Ca:5,Ch:7},
    bf:{key:"startipped",name:"Startipped Peak",eff:"Quand tu tiens ce champ (Hold), canalise 1 rune épuisée."},
    list:{paws:3,stranger:2,eve:1,crab:3,tide:2,tornado:3,blitz:1,irelia:3,heron:3,boots:2,edge:1,defy:3,disc:3,rebuke:2,switch:2,star2:2,backoff:2,vexA:1},
    removed:"3 Zhonya's Hourglass retirés (bannis à partir du 23 novembre 2026), remplacés par 2 Back Off et 1 Vex, Apathetic.",
    source:"Base : liste Vex, Gloomist jouée en novembre 2026 (riftdecks.com).",
    tips:["Vex, Apathetic sur un champ de bataille étourdit chaque unité que tu joues : tue-la ou chasse-la en priorité (elle a Deflect, prévois 1 Puissance de plus).",
          "Defy contre les sorts à 4 énergie max et 1 Puissance max. Falling Star (2 Puissance Fury) ne peut pas être contré : garde-le pour une cible importante.",
          "Les unités de Vex sont souvent petites (Steel Paws et Scuttle Crab à 0 Might) : Hextech Ray et Falling Star font beaucoup de dégâts."]},
  azir:{name:"Azir",title:"Azir, Emperor of the Sands (Calm / Order)",style:"Jetons Sand Soldier équipés, équipements qui reviennent quand l'unité meurt.",
    legend:"Azir, Emperor of the Sands",legendText:"Ses Sand Soldiers ont Weaponmaster. 1 énergie + épuiser : crée un Sand Soldier 2 Might dans sa base, seulement s'il a joué un équipement ce tour.",champ:"azirS",runes:{Ca:6,Or:6},
    bf:{key:"warcamp",name:"Trifarian War Camp",eff:"Les unités ici ont +1 Might (dans les deux camps)."},
    list:{captain:3,kennen:1,vi:1,doran:3,eye:3,brutal:3,hammer:3,bfsword:3,defy:3,prep:1,deathgrip:1,disc:3,blade:3,backoff:2,guards:3,arise:3},
    source:"Base : liste Azir, Emperor of the Sands jouée début novembre 2026 (riftdecks.com).",
    tips:["Quand une unité équipée meurt, son équipement reste en jeu et se remet sur une autre unité : vise les unités qui portent B.F. Sword (+3).",
          "Hidden Blade tue ton unité mais te fait piocher 2 : ne joue pas tout ton jeu sur une seule unité.",
          "Trifarian War Camp donne +1 Might à toutes les unités qui s'y trouvent, les tiennes comprises.",
          "Arise! crée beaucoup de jetons en fin de partie : Thousand-Tailed Watcher (−3 Might partout) les neutralise pour un tour."]},
  rengar:{name:"Rengar",title:"Rengar, Pridestalker (Fury / Body)",style:"Agressif : unités qui arrivent par surprise (Ambush) et gros bonus de Might en combat.",
    legend:"Rengar, Pridestalker",legendText:"Chaque fois qu'il joue une unité, une de ses unités gagne +1 Might ce tour-ci.",champ:"rengarTH",runes:{F:4,B:8},
    bf:{key:"seat",name:"Seat of Power",eff:"Quand tu le conquiers, pioche 1 par autre champ de bataille que tu contrôles."},
    list:{challenge:2,darius:2,dsentry:3,grim:3,inferna:3,faefolk:3,kaisa:3,kinkou:3,nidalee:3,rookie:3,punch:3,pyke:3,sabotage:2,thrill:3},
    removed:"Champs de bataille d'origine (Emperor's Dais, Star Spring, The Arena's Greatest) remplacés : ils sont bannis.",
    source:"Base : liste Rengar, Pridestalker 2ᵉ du Regional Qualifier de Vancouver (mobalytics.gg).",
    tips:["Rengar fait arriver des unités par surprise (Ambush) quand tu attaques un champ où il a déjà des unités : garde de quoi réagir.",
          "Punch First donne +5 Might : Smoke Screen (−4) est ta meilleure réponse.",
          "Irresistible Faefolk peut attirer une de tes petites unités sur un champ pour la tuer : ne laisse pas d'unités faibles seules en base.",
          "Sabotage regarde ta main et recycle ton meilleur sort : joue tes sorts importants quand tu en as l'occasion."]}
};
const DN = {P:"Toi",O:"L'adversaire"};
const DOMLABEL = {F:"Fury",M:"Mind",Ca:"Calm",Ch:"Chaos",Or:"Order",B:"Body",A:"n'importe quelle couleur"};
const REACT_KEYS = ["defy","disc","prep","punch","backoff","switch","star2","rebuke","blade","deathgrip","challenge","thrill","cri","coup","inferna","grim","nidalee","vi","rengarTH"];

// ---------- Utilitaires ----------
const $ = id => document.getElementById(id);
const shuffle = a => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r=>setTimeout(r, reduced?60:ms));
let uidc = 0, G = null, lastOpp = "vex";
const other = s => s==="P"?"O":"P";
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),3000);}
function log(t,who="S"){G.log.unshift({t,who});}
const nm = k => C[k].name;
const isAI = s => s==="O";

// ---------- Mise en place ----------
function showOpponentPicker(){
  openModal(`<h2>Choisis ton adversaire</h2><p>Les decks sont tirés de listes de tournoi récentes, sans aucune carte bannie (y compris la vague du 23 novembre 2026).</p>
  <div class="oppgrid">${Object.entries(OPP).map(([k,o])=>`<button class="oppcard ${k===lastOpp?"on":""}" data-opp="${k}"><b>${o.title}</b><span>${o.style}</span></button>`).join("")}</div>`);
  document.querySelectorAll("[data-opp]").forEach(el=>el.onclick=()=>{lastOpp=el.dataset.opp;closeModal();newGame(lastOpp);});
}
function newGame(oppKey){
  const mk = list => shuffle(Object.entries(list).flatMap(([k,n])=>Array(n).fill(k)));
  const D=OPP[oppKey];
  const bfKey = MY_BFS[Math.floor(Math.random()*3)].key;
  const first = Math.random()<.5?"P":"O";
  const myRunes = shuffle(Array(6).fill("F").concat(Array(6).fill("M")));
  const opRunes = shuffle(Object.entries(D.runes).flatMap(([d,n])=>Array(n).fill(d)));
  const bf = MY_BFS.find(b=>b.key===bfKey);
  G = {
    opp:oppKey, first, active:first, turnNo:0, phase:"mulligan", over:false,
    P:{deck:mk(MY_DECK),hand:[],trash:[],runeDeck:myRunes,runes:[],base:[],score:0,pool:{e:0,F:0,M:0,L:0},legendReady:true,champ:"kaisa",played:0,scored:new Set(),turns:0,targon:false},
    O:{deck:mk(D.list),hand:[],trash:[],runeDeck:opRunes,runes:[],base:[],score:0,played:0,scored:new Set(),turns:0,champ:D.champ,legendReady:true,gearFree:[],playedGear:false,heronUsed:false},
    bfs:[{key:bf.key,name:bf.name,eff:bf.eff,owner:"P",ctrl:null,units:[]},{key:D.bf.key,name:D.bf.name,eff:D.bf.eff,owner:"O",ctrl:null,units:[]}],
    combat:null, targeting:null, sel:new Set(), log:[]
  };
  for(let i=0;i<4;i++){draw("P",true);draw("O",true);}
  log(`Partie contre ${D.title}. Ton champ : ${bf.name}. ${first==="P"?"Tu commences.":"L'adversaire commence."}`);
  render();
  showMulligan();
}
function draw(s,silent){
  const S=G[s];
  if(!S.deck.length){
    if(!S.trash.length) return;
    S.deck=shuffle(S.trash.filter(k=>!C[k].token)); S.trash=[];
    G[other(s)].score++; log(`${DN[s]} n'a plus de cartes : la défausse est remélangée et ${s==="P"?"l'adversaire gagne":"tu gagnes"} 1 point (burn out).`,"S");
    checkWin();
  }
  const k=S.deck.shift(); if(k) S.hand.push(k);
  if(!silent && s==="P" && k) log(`Tu pioches ${nm(k)}.`,"P");
  if(!silent && s==="O" && k) log(`L'adversaire pioche 1 carte.`,"O");
}
function mkUnit(k,owner,ready){return {uid:++uidc,k,owner,ready:!!ready,dmg:0,mods:[],assault:0,stun:false,noMove:false,buff:0,emp:0,gear:[]};}
function allUnits(){return [...G.P.base,...G.O.base,...G.bfs.flatMap(b=>b.units)];}
function locate(uid){
  for(const s of ["P","O"]){const i=G[s].base.findIndex(u=>u.uid===uid); if(i>=0) return {u:G[s].base[i],arr:G[s].base,bf:-1};}
  for(let b=0;b<G.bfs.length;b++){const i=G.bfs[b].units.findIndex(u=>u.uid===uid); if(i>=0) return {u:G.bfs[b].units[i],arr:G.bfs[b].units,bf:b};}
  return null;
}
function unitsOf(s){return allUnits().filter(u=>u.owner===s);}
function atBF(u){const L=locate(u.uid);return L&&L.bf>=0;}
function hasTank(u){return !!C[u.k].tank || u.gear.some(g=>C[g.k].tankGear);}
function gearBonus(u){return u.gear.reduce((s,g)=>s+C[g.k].bonus+(C[g.k].brutal&&g.turn===G.turnNo?2:0),0);}
function baseMight(u){
  let m=C[u.k].might+u.buff+u.emp+gearBonus(u);
  if(u.k==="mundo") m+=G[u.owner].trash.length;
  const L=locate(u.uid); if(L&&L.bf>=0&&G.bfs[L.bf].key==="warcamp") m+=1;
  return m;
}
function might(u,asAttacker){
  const b=baseMight(u); let pos=0,neg=0;
  u.mods.forEach(x=>{if(x>0)pos+=x;else neg+=x;});
  let m=b+pos+neg;
  if(neg<0) m=Math.max(m,Math.min(1,b+pos));
  if(asAttacker) m+=u.assault+(C[u.k].assaultKw||0);
  return Math.max(0,m);
}
function isAttacking(u){if(!G.combat)return false;const L=locate(u.uid);return L&&L.bf===G.combat.b&&u.owner===G.combat.att;}
function mightCtx(u){return might(u,isAttacking(u));}
function lethal(u){return u.dmg>0 && u.dmg>=Math.max(1,mightCtx(u));}

// ---------- Paiement (joueur) ----------
function costOf(k,s,acc){
  const c=C[k]; let e=c.e; const p={...c.p};
  if(c.legion && G[s].played>=1) e=Math.max(0,e-2);
  if(acc){e+=1;p[c.acc]=(p[c.acc]||0)+1;}
  return {e,p};
}
function payPlan(cost,isSpell){
  const P=G.P, ready=P.runes.filter(r=>r.ready);
  const needE=Math.max(0,cost.e-P.pool.e);
  if(ready.length<needE) return null;
  let legend = isSpell && P.legendReady;
  const plan={exhaust:[],recycle:[],legend:false};
  const needDoms=Object.keys(cost.p).filter(d=>d!=="A"&&cost.p[d]>0);
  const order=[...ready].sort((a,b)=>(needDoms.includes(b.dom)?1:0)-(needDoms.includes(a.dom)?1:0));
  plan.exhaust=order.slice(0,needE);
  const used=new Set();
  const pref=(a,b)=>(plan.exhaust.includes(b)||!b.ready?1:0)-(plan.exhaust.includes(a)||!a.ready?1:0);
  for(const d of needDoms){
    let n=cost.p[d]-(P.pool[d]||0);
    while(n>0){
      if(legend){legend=false;plan.legend=true;n--;continue;}
      const cand=P.runes.filter(r=>r.dom===d&&!used.has(r)).sort(pref);
      if(!cand.length) return null;
      used.add(cand[0]); plan.recycle.push(cand[0]); n--;
    }
  }
  let nA=(cost.p.A||0);
  while(nA>0){
    if(legend){legend=false;plan.legend=true;nA--;continue;}
    const cand=P.runes.filter(r=>!used.has(r)).sort(pref);
    if(!cand.length) return null;
    used.add(cand[0]); plan.recycle.push(cand[0]); nA--;
  }
  return plan;
}
const DOMN={F:"Fury (rouge)",M:"Mind (bleue)"};
function requestPay(cost,isSpell,label,onDone,onCancel){
  G.pay={cost,isSpell,label,onDone,onCancel,modes:new Map(),legend:false};
  renderPay();
}
function tally(){
  const P=G.P,pay=G.pay,cost=pay.cost;
  let e=P.pool.e; const pw={F:P.pool.F||0,M:P.pool.M||0}; const warn=new Set();
  const needA=cost.p.A||0;
  for(const [r,m] of pay.modes){
    if(m>=1&&r.ready) e++;
    if(m===2){pw[r.dom]++; if(!(cost.p[r.dom]>0)&&!needA) warn.add(`Tu recycles une rune ${DOMN[r.dom]}, mais cette carte ne demande pas de Puissance ${r.dom==="F"?"Fury":"Mind"} : ce recyclage ne sert à rien.`);}
  }
  const anyP=(pay.isSpell?(P.pool.L||0):0)+(pay.legend?1:0);
  let defSpec=0,surplus=0; const show={};
  for(const d of ["F","M"]){const need=cost.p[d]||0; defSpec+=Math.max(0,need-pw[d]); surplus+=Math.max(0,pw[d]-need); show[d]=pw[d];}
  const defA=Math.max(0,needA-surplus);
  show.A=Math.min(needA,surplus);
  const deficit=defSpec+defA;
  const ok=e>=cost.e && deficit<=anyP;
  if(e>cost.e) warn.add(`Tu génères ${e-cost.e} énergie de trop : elle restera dans ta réserve jusqu'à la fin du tour.`);
  return {e,show,ok,warn:[...warn],anyP,deficit};
}
function renderPay(){
  const P=G.P,pay=G.pay,cost=pay.cost,t=tally();
  const runes=P.runes.map((r,i)=>{
    const m=pay.modes.get(r)||0;
    const st=m===0?(r.ready?"Non utilisée":"Déjà épuisée"):m===1?"Épuisée : +1 énergie":(r.ready?"Épuisée + recyclée : +1 énergie, +1 "+(r.dom==="F"?"Fury":"Mind"):"Recyclée : +1 "+(r.dom==="F"?"Fury":"Mind"));
    return `<button class="prune m${m}" data-pr="${i}"><span class="rune ${r.dom} ${r.ready?"":"ex"}">${r.dom}</span><span class="st">${st}</span></button>`;}).join("");
  const covered=t.deficit<=t.anyP;
  const needs=[`<span class="need ${t.e>=cost.e?"ok":""}">Énergie ${Math.min(t.e,99)} / ${cost.e}</span>`]
    .concat(Object.keys(cost.p).filter(d=>cost.p[d]>0).map(d=>`<span class="need ${(t.show[d]>=cost.p[d]||covered)?"ok":""}">${DOMLABEL[d]} ${t.show[d]} / ${cost.p[d]}</span>`));
  if(t.anyP) needs.push(`<span class="need ok">+${t.anyP} Puissance Légende</span>`);
  const hasP=Object.values(cost.p).some(n=>n>0);
  const legend=pay.isSpell&&hasP&&P.legendReady
    ?`<button class="legbtn ${pay.legend?"on":""}" id="payLeg">${pay.legend?"✓ Légende Kai'Sa utilisée":"Utiliser la Légende Kai'Sa"} : +1 Puissance de n'importe quelle couleur (sorts uniquement)</button>`
    :(!pay.isSpell&&hasP?`<p class="runekey">La Légende Kai'Sa ne paie que les sorts : pour une unité, il faut recycler une rune de la bonne couleur.</p>`:"");
  openModal(`<h2>Payer ${pay.label}</h2>
  <p>Coût : <b>${cost.e} énergie</b>${Object.entries(cost.p).filter(([,n])=>n>0).map(([d,n])=>` + <b>${n} Puissance ${d==="F"?"Fury (rouge)":d==="M"?"Mind (bleue)":"de n'importe quelle couleur (Deflect de la cible)"}</b>`).join("")}.</p>
  <p class="runekey">Clique une rune. 1er clic : tu l'<b>épuises</b> (+1 énergie, n'importe quelle couleur). 2ᵉ clic : tu la <b>recycles</b> (+1 Puissance de <b>sa</b> couleur, elle repart sous ton deck de runes). 3ᵉ clic : annuler. Rayée = déjà épuisée.</p>
  <div class="payrunes">${runes||'<span class="sum">Aucune rune</span>'}</div>
  ${legend}
  <div class="payline">${needs.join("")}</div>
  ${t.warn.map(w=>`<p class="warn">${w}</p>`).join("")}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
    <button class="btn" id="payAuto">Remplir automatiquement</button>
    <button class="btn" id="payCancel">Annuler</button>
    <button class="btn primary" id="payOk" ${t.ok?"":"disabled"}>Payer</button>
  </div>`);
  document.querySelectorAll("[data-pr]").forEach(el=>el.onclick=()=>{
    const r=P.runes[+el.dataset.pr]; let m=pay.modes.get(r)||0;
    m = r.ready ? (m+1)%3 : (m===2?0:2);
    if(m) pay.modes.set(r,m); else pay.modes.delete(r);
    renderPay();
  });
  const lb=$("payLeg"); if(lb) lb.onclick=()=>{pay.legend=!pay.legend;renderPay();};
  $("payAuto").onclick=()=>{
    const plan=payPlan(cost,pay.isSpell); if(!plan){toast("Pas assez de runes.");return;}
    pay.modes=new Map(); plan.exhaust.forEach(r=>pay.modes.set(r,1)); plan.recycle.forEach(r=>pay.modes.set(r,2)); pay.legend=plan.legend; renderPay();
  };
  $("payCancel").onclick=()=>{const c=pay.onCancel;G.pay=null;closeModal();if(c)c();render();};
  $("payOk").onclick=()=>{ if(!tally().ok) return; applyPay(); const d=pay.onDone; G.pay=null; closeModal(); d(); };
}
function applyPay(){
  const P=G.P,pay=G.pay,cost=pay.cost; const ex={F:0,M:0}, rc={F:0,M:0};
  for(const [r,m] of pay.modes){
    if(m>=1&&r.ready){r.ready=false;P.pool.e++;ex[r.dom]++;}
    if(m===2){P.runes.splice(P.runes.indexOf(r),1);P.runeDeck.push(r.dom);P.pool[r.dom]=(P.pool[r.dom]||0)+1;rc[r.dom]++;}
  }
  if(pay.legend){P.legendReady=false;P.pool.L=(P.pool.L||0)+1;}
  P.pool.e-=cost.e;
  for(const d of ["F","M"]){let n=cost.p[d]||0;const t=Math.min(n,P.pool[d]||0);P.pool[d]-=t;n-=t;if(n>0)P.pool.L-=n;}
  let nA=cost.p.A||0;
  for(const d of ["F","M"]){const t=Math.min(nA,P.pool[d]||0);P.pool[d]-=t;nA-=t;}
  if(nA>0)P.pool.L-=nA;
  const fmt=o=>[o.F?`${o.F} Fury`:"",o.M?`${o.M} Mind`:""].filter(Boolean).join(" + ");
  const bits=[];
  if(fmt(ex)) bits.push(`épuisée(s) : ${fmt(ex)}`);
  if(fmt(rc)) bits.push(`recyclée(s) : ${fmt(rc)}`);
  if(pay.legend) bits.push("Légende Kai'Sa utilisée");
  log(`Paiement de ${pay.label} — ${bits.join(" · ")||"réserve utilisée"}.`,"S");
}
// IA : elle ne paie que l'énergie (simplification)
function oppEnergy(){return G.O.runes.filter(r=>r.ready).length;}
function oppPay(n){let k=n;G.O.runes.forEach(r=>{if(k>0&&r.ready){r.ready=false;k--;}});}

// ---------- Règles générales ----------
function canAct(speed){
  if(G.over||G.phase==="mulligan") return false;
  if(G.active==="P" && G.phase==="action"){
    if(G.combat) return speed==="action"||speed==="reaction";
    return true;
  }
  if(G.active==="O" && G.combat) return speed==="action"||speed==="reaction";
  return false;
}
function cardSpeed(k){return C[k].type==="unit"?"normal":C[k].speed;}
function validTargets(k){
  const t=C[k].tgt, res=[];
  allUnits().forEach(u=>{
    const L=locate(u.uid);
    if(t==="friendly" && u.owner==="P") res.push(u);
    if(t==="enemy" && u.owner==="O") res.push(u);
    if(t==="enemyBF" && u.owner==="O" && L.bf>=0) res.push(u);
    if(t==="star" && u.owner==="O") res.push(u);
  });
  return res;
}
function playable(k){
  if(!canAct(cardSpeed(k))) return false;
  const c=C[k];
  if(c.tgt && !validTargets(k).length) return false;
  return !!payPlan(costOf(k,"P",false),c.type==="spell");
}
function scoreBF(s,b,how){
  const S=G[s], bf=G.bfs[b];
  if(S.scored.has(b)) return;
  if(S.score===7 && how==="conquer"){
    const all=G.bfs.every((_,i)=>i===b||S.scored.has(i));
    S.scored.add(b);
    if(!all){log(`${DN[s]} ${s==="P"?"conquiers":"conquiert"} ${bf.name}, mais le 8ᵉ point par conquête exige d'avoir marqué sur tous les champs ce tour-ci : ${s==="P"?"tu pioches":"il pioche"} 1 carte à la place.`,s);draw(s);return;}
  }
  S.scored.add(b); S.score++;
  log(`${DN[s]} ${s==="P"?"marques":"marque"} 1 point (${how==="hold"?"Hold":"Conquête"} sur ${bf.name}).`,s);
  if(how==="hold"){
    if(bf.key==="startipped" && S.runeDeck.length){S.runes.push({dom:S.runeDeck.shift(),ready:false});log(`Startipped Peak : ${s==="P"?"tu canalises":"l'adversaire canalise"} 1 rune épuisée.`,s);}
    if(s==="O" && G.opp==="vex" && G.O.legendReady){G.O.legendReady=false;draw("O",true);log("Légende Vex, Gloomist : l'adversaire tient un champ et pioche 1.","O");}
  }
  checkWin();
}
function checkWin(){for(const s of ["P","O"]) if(G[s].score>=8 && !G.over){G.over=true;G.winner=s;}}
function updateControl(b){
  const bf=G.bfs[b];
  const owners=new Set(bf.units.map(u=>u.owner));
  if(owners.size!==1) return;
  const s=[...owners][0];
  if(bf.ctrl===s) return;
  bf.ctrl=s; scoreBF(s,b,"conquer");
  bf.units.filter(u=>u.owner===s&&u.k==="kaisa").forEach(()=>{log(`Kai'Sa conquiert : ${s==="P"?"tu pioches":"l'adversaire pioche"} 1 carte.`,s);draw(s,true);});
  if(bf.key==="targon" && s==="P"){G.P.targon=true;log("Targon's Peak : 2 runes se redresseront à la fin de ton tour.","P");}
  if(bf.key==="zaun" && s==="P" && G.P.hand.length) G.pendingZaun=true;
  if(bf.key==="seat"){const n=G.bfs.filter((x,i)=>i!==b&&x.ctrl===s).length; for(let i=0;i<n;i++) draw(s,true); if(n) log(`Seat of Power : ${s==="P"?"tu pioches":"l'adversaire pioche"} ${n} carte(s).`,s);}
}
function detachGear(u){if(u.owner==="O"&&u.gear.length){G.O.gearFree.push(...u.gear.map(g=>g.k));u.gear=[];}}
function removeUnit(u){const L=locate(u.uid); if(L) L.arr.splice(L.arr.indexOf(u),1); G.sel.delete(u.uid); detachGear(u);}
function kill(u){
  removeUnit(u);
  if(!C[u.k].token) G[u.owner].trash.push(u.k);
  log(`${nm(u.k)} (${u.owner==="P"?"à toi":"adverse"}) meurt.`,"S");
  if(C[u.k].deathknell){log(`Deathknell de Watchful Sentry : ${u.owner==="P"?"tu pioches":"l'adversaire pioche"} 1.`,u.owner);draw(u.owner,true);}
  if(u.k==="crab" && u.owner==="O") log(`Deathknell de Scuttle Crab : tu révèles ta main à l'adversaire (${G.P.hand.map(nm).join(", ")||"vide"}).`,"O");
}
function bounce(u){
  removeUnit(u);
  if(!C[u.k].token) G[u.owner].hand.push(u.k);
  log(`${nm(u.k)} retourne dans la main de ${u.owner==="P"?"son propriétaire (toi)":"l'adversaire"}.`,"S");
}
function checkDeaths(){let d=false;for(const u of allUnits()){if(lethal(u)){kill(u);d=true;}}return d;}
function dealSpellDamage(u,n){
  const L=locate(u.uid); if(!L) return;
  let d=n; if(L.bf>=0 && G.bfs[L.bf].key==="voidgate"){d++;}
  u.dmg+=d; log(`${nm(u.k)} subit ${d} dégâts${d>n?" (+1 Void Gate)":""}.`,"S");
}
function afterPlayed(s,k){
  const S=G[s]; S.played++;
  if(C[k].type==="spell") unitsOf(s).filter(u=>u.k==="raven").forEach(u=>{u.mods.push(1);log("Ravenbloom Student gagne +1 Might.",s);});
  if(S.played===2) unitsOf(s).filter(u=>u.k==="darius").forEach(u=>{u.mods.push(2);u.ready=true;log(`Darius (${s==="P"?"à toi":"adverse"}) : 2ᵉ carte du tour, +2 Might et il se redresse !`,s);});
}
function vexAtBF(){return G.O.base.concat(G.bfs.flatMap(b=>b.units)).some(u=>u.owner==="O"&&u.k==="vexA"&&atBF(u));}

// ---------- Actions du joueur ----------
function clickCard(idx,fromChamp){
  if(G.targeting) return;
  const k=fromChamp?G.P.champ:G.P.hand[idx];
  const c=C[k];
  if(!canAct(cardSpeed(k))){toast(c.type==="unit"||c.speed==="normal"?"Cette carte se joue seulement pendant ton tour, hors combat.":"Pas le bon moment pour jouer cette carte.");return;}
  if(c.tgt && !validTargets(k).length){toast("Aucune cible valide pour cette carte.");return;}
  const cost=costOf(k,"P",false);
  if(!payPlan(cost,c.type==="spell")){toast("Pas assez de runes pour payer cette carte.");return;}
  if(c.type==="unit"){
    const accCost=c.acc?costOf(k,"P",true):null;
    if(accCost && payPlan(accCost,false)){
      openModal(`<h2>${c.name}</h2><p>Accelerate : paie 1 énergie et 1 ${c.acc==="F"?"Fury":"Mind"} de plus pour qu'elle arrive <b>prête</b> (elle peut bouger tout de suite).</p>
      ${vexAtBF()?`<p class="warn">Attention : Vex, Apathetic est sur un champ de bataille, ton unité sera étourdie et ne pourra pas bouger ce tour-ci.</p>`:""}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="accNo">Jouer épuisée (${cost.e} énergie)</button><button class="btn primary" id="accYes">Jouer prête avec Accelerate</button></div>`);
      $("accNo").onclick=()=>{closeModal();playUnit(idx,fromChamp,false);};
      $("accYes").onclick=()=>{closeModal();playUnit(idx,fromChamp,true);};
      return;
    }
    playUnit(idx,fromChamp,false);return;
  }
  if(c.tgt){G.targeting={idx,k,picks:[],need:c.tgt==="star"?2:1};render();return;}
}
function playUnit(idx,fromChamp,acc){
  const k=fromChamp?G.P.champ:G.P.hand[idx];
  requestPay(costOf(k,"P",acc),false,nm(k),()=>finishUnit(idx,fromChamp,acc,k));
}
function finishUnit(idx,fromChamp,acc,k){
  if(fromChamp) G.P.champ=null; else G.P.hand.splice(idx,1);
  const u=mkUnit(k,"P",acc); G.P.base.push(u);
  log(`Tu joues ${nm(k)}${acc?" avec Accelerate (prête)":" dans ta base (épuisée)"}.`,"P");
  const vex=vexAtBF();
  if(vex){u.stun=true;u.noMove=true;log(`Vex, Apathetic : ${nm(k)} est étourdie et ne peut pas bouger ce tour-ci.`,"O");}
  if(k==="yordle"){draw("P");}
  if(k==="sprite"){const t=mkUnit("spriteTok","P",true);G.P.base.push(t);log("Un Sprite 3 Might prêt apparaît dans ta base.","P");if(vex){t.stun=true;t.noMove=true;log("Vex, Apathetic étourdit aussi le Sprite.","O");}}
  if(k==="watcher"){unitsOf("O").forEach(x=>x.mods.push(-3));log("Thousand-Tailed Watcher : unités adverses −3 Might ce tour-ci.","P");checkDeaths();}
  afterPlayed("P",k);
  render();
}
function spellCostWithDeflect(k,picks){
  const cost=costOf(k,"P",false);
  const n=[...new Set(picks)].map(id=>allUnits().find(x=>x.uid===id)).filter(u=>u&&u.owner==="O"&&C[u.k].deflect).length;
  if(n) cost.p={...cost.p,A:(cost.p.A||0)+n};
  return cost;
}
function pickTarget(uid){
  const T=G.targeting; const u=allUnits().find(x=>x.uid===uid);
  if(!validTargets(T.k).includes(u)) return;
  T.picks.push(uid);
  if(T.picks.length<T.need){render();return;}
  const k=T.k, cost=spellCostWithDeflect(k,T.picks);
  if(!payPlan(cost,true)){toast(cost.p.A?"Cette cible a Deflect : il te faut 1 Puissance de plus, et tu n'en as pas assez.":"Pas assez de runes.");G.targeting=null;render();return;}
  render();
  requestPay(cost,true,nm(k),()=>{G.targeting=null;resolveSpell(T,cost);},()=>{G.targeting=null;});
}
function aiWantsCounter(k,tg){
  const O=G.O;
  if(!O.hand.includes("defy")||oppEnergy()<1) return false;
  const c=C[k], pw=Object.values(c.p).reduce((a,b)=>a+b,0)+(tg.some(u=>u&&u.owner==="O"&&C[u.k].deflect)?1:0);
  if(c.e>4||pw>1) return false;
  if((k==="hextech"||k==="seeker")&&tg[0]){const L=locate(tg[0].uid);const d=c.dmg+(L&&L.bf>=0&&G.bfs[L.bf].key==="voidgate"?1:0);return d>=might(tg[0])-tg[0].dmg;}
  if(G.combat&&["smoke","cleave","stupefy","retreat"].includes(k)) return true;
  return false;
}
function resolveSpell(T){
  const k=T.k, c=C[k];
  G.P.hand.splice(T.idx,1);
  log(`Tu joues ${c.name}.`,"P");
  const tg=T.picks.map(id=>allUnits().find(x=>x.uid===id));
  if(aiWantsCounter(k,tg)){
    oppPay(1); G.O.hand.splice(G.O.hand.indexOf("defy"),1); G.O.trash.push("defy");
    log(`L'adversaire contre ${c.name} avec Defy ! Ton sort n'a aucun effet.`,"O");
    toast(`Defy ! L'adversaire contre ${c.name}.`);
    G.P.trash.push(k); afterPlayed("P",k); render(); return;
  }
  if(k==="hextech"||k==="seeker"){dealSpellDamage(tg[0],c.dmg);}
  if(k==="star"){tg.forEach(x=>{if(x&&locate(x.uid))dealSpellDamage(x,3);});}
  if(k==="smoke"){tg[0].mods.push(-4);log(`${nm(tg[0].k)} : −4 Might ce tour-ci.`,"S");}
  if(k==="stupefy"){tg[0].mods.push(-1);log(`${nm(tg[0].k)} : −1 Might ce tour-ci.`,"S");}
  if(k==="cleave"){tg[0].assault+=3;log(`${nm(tg[0].k)} gagne Assault 3 ce tour-ci.`,"S");}
  if(k==="retreat"){
    bounce(tg[0]);
    if(G.P.runeDeck.length){G.P.runes.push({dom:G.P.runeDeck.shift(),ready:false});}
    log("Retreat : tu canalises 1 rune (épuisée).","P");
  }
  G.P.trash.push(k);
  checkDeaths();
  if(c.draw||k==="stupefy") draw("P");
  afterPlayed("P",k);
  render();
}
function clickUnit(uid){
  if(G.targeting){pickTarget(uid);return;}
  const L=locate(uid); const u=L.u;
  if(u.owner!=="P"){toast(`${nm(u.k)} : ${might(u)} Might${u.gear.length?` (avec ${u.gear.map(g=>nm(g.k)).join(", ")})`:""}. ${C[u.k].text}`);return;}
  if(!(G.active==="P"&&G.phase==="action"&&!G.combat&&!G.over)){toast("Tu ne peux déplacer tes unités que pendant ton tour, hors combat.");return;}
  if(u.noMove){toast("Vex l'a étourdie : cette unité ne peut pas bouger ce tour-ci.");return;}
  if(!u.ready){toast("Cette unité est épuisée : elle ne peut pas bouger ce tour-ci.");return;}
  if(G.sel.has(uid)) G.sel.delete(uid); else G.sel.add(uid);
  render();
}
function moveSelected(dest){
  const moved=[];
  for(const uid of [...G.sel]){
    const L=locate(uid); if(!L) continue;
    if(dest===-1 && L.bf<0) continue;
    if(dest>=0 && L.bf>=0) continue;
    L.arr.splice(L.arr.indexOf(L.u),1); L.u.ready=false;
    (dest===-1?G.P.base:G.bfs[dest].units).push(L.u); moved.push(nm(L.u.k));
  }
  G.sel.clear();
  if(!moved.length) return;
  log(`Tu déplaces ${moved.join(", ")} vers ${dest===-1?"ta base":G.bfs[dest].name}.`,"P");
  if(dest>=0) arrive(dest,"P"); else render();
}
function arrive(b,s){
  const bf=G.bfs[b];
  if(bf.units.some(u=>u.owner!==s)){return startCombat(b,s);}
  updateControl(b);render();if(G.pendingZaun) zaunPrompt();
  return Promise.resolve();
}
function normCtrl(){G.bfs.forEach(bf=>{if(!bf.units.length) bf.ctrl=null;});}

// ---------- Combat ----------
function combatSides(b){
  const bf=G.bfs[b], a=G.combat?G.combat.att:null;
  return {att:bf.units.filter(u=>u.owner===a),def:bf.units.filter(u=>u.owner!==a)};
}
function startCombat(b,att){
  let done; const p=new Promise(r=>done=r);
  G.combat={b,att,done,aiActs:0};
  log(`⚔ Combat sur ${G.bfs[b].name} ! ${att==="P"?"Tu attaques.":"L'adversaire attaque."}`,"S");
  render(); return p;
}
function sortForDamage(list,mf){
  return [...list].sort((a,b)=>(hasTank(b)?1:0)-(hasTank(a)?1:0)||(C[a.k].backline?1:0)-(C[b.k].backline?1:0)||(mf(a)-a.dmg)-(mf(b)-b.dmg));
}
function assign(dmg,targets,asAtt){
  const mf=u=>Math.max(1,might(u,asAtt));
  const list=sortForDamage(targets,mf);
  for(const t of list){ if(dmg<=0) break; const need=Math.max(0,mf(t)-t.dmg); const d=Math.min(need,dmg); t.dmg+=d; dmg-=d; }
  if(dmg>0&&list.length) list[list.length-1].dmg+=dmg;
}
// Simulation : hyp = {plus:{uid:n}, remove:Set, stun:Set, add:[{owner,m}], swap:[uidA,uidB]}
function simulateH(b,hyp){
  hyp=hyp||{};
  const att=G.combat.att, bf=G.bfs[b];
  let ent=bf.units.filter(u=>!(hyp.remove&&hyp.remove.has(u.uid))).map(u=>{
    const isA=u.owner===att;
    return {uid:u.uid,owner:u.owner,m:might(u,isA)+((hyp.plus&&hyp.plus[u.uid])||0),dmg:u.dmg,tank:hasTank(u),back:!!C[u.k].backline,stun:u.stun||(hyp.stun&&hyp.stun.has(u.uid))};
  });
  (hyp.add||[]).forEach(a=>ent.push({uid:-1,owner:a.owner,m:a.m,dmg:0,tank:false,back:false,stun:false}));
  if(hyp.swap){const A=ent.find(e=>e.uid===hyp.swap[0]),B=ent.find(e=>e.uid===hyp.swap[1]); if(A&&B){const t=A.m;A.m=B.m;B.m=t;}}
  const A=ent.filter(e=>e.owner===att), D=ent.filter(e=>e.owner!==att);
  const sum=l=>l.reduce((s,e)=>s+(e.stun?0:e.m),0);
  const kill=(dmg,l)=>{let n=0;[...l].sort((x,y)=>(y.tank?1:0)-(x.tank?1:0)||(x.back?1:0)-(y.back?1:0)||(x.m-x.dmg)-(y.m-y.dmg)).forEach(e=>{const need=Math.max(1,e.m)-e.dmg;if(dmg>=need){dmg-=need;n++;}else dmg=0;});return n;};
  const defKilled=kill(sum(A),D), attKilled=kill(sum(D),A);
  return {attAlive:A.length-attKilled, defAlive:D.length-defKilled};
}
function aiGood(sim){return G.combat.att==="O"? (sim.defAlive===0&&sim.attAlive>0) : (sim.defAlive>0);}
function aiReserveTarget(list){return list.filter(u=>!C[u.k].deflect).sort((x,y)=>might(y)-might(x))[0];}
function aiCombatOptions(){
  const b=G.combat.b, O=G.O, bf=G.bfs[b], en=oppEnergy(), oAtt=G.combat.att==="O";
  const mine=bf.units.filter(u=>u.owner==="O"), foes=bf.units.filter(u=>u.owner==="P");
  const has=k=>O.hand.includes(k);
  const opts=[];
  const spend=(k,c)=>{oppPay(c);O.hand.splice(O.hand.indexOf(k),1);if(C[k].type==="spell")O.trash.push(k);O.played++;};
  const strongest=[...mine].sort((x,y)=>might(y)-might(x))[0];
  const weakest=[...mine].sort((x,y)=>might(x)-might(y))[0];
  const bigFoe=aiReserveTarget(foes);
  const rengarBonus=G.opp==="rengar"?1:0;
  if(strongest){
    for(const [k,n,c] of [["cri",2,1],["disc",2,2],["prep",2,2],["punch",5,1]]){
      if(has(k)&&en>=c) opts.push({c,hyp:{plus:{[strongest.uid]:n}},go:()=>{spend(k,c);strongest.mods.push(n);log(`L'adversaire réagit : ${nm(k)}, ${nm(strongest.k)} +${n} Might.`,"O");if(k==="disc")draw("O",true);}});
    }
  }
  if(bigFoe){
    if(has("backoff")&&en>=3) opts.push({c:3,hyp:{stun:new Set([bigFoe.uid])},go:()=>{spend("backoff",3);bigFoe.stun=true;draw("O",true);log(`L'adversaire réagit : Back Off étourdit ${nm(bigFoe.k)} (aucun dégât ce combat).`,"O");}});
    if(has("rebuke")&&en>=2) opts.push({c:2,hyp:{remove:new Set([bigFoe.uid])},go:()=>{spend("rebuke",2);log("L'adversaire réagit : Rebuke.","O");bounce(bigFoe);}});
    if(has("blade")&&en>=2) opts.push({c:2.5,hyp:{remove:new Set([bigFoe.uid])},go:()=>{spend("blade",2);log(`L'adversaire réagit : Hidden Blade tue ${nm(bigFoe.k)} (tu pioches 2).`,"O");kill(bigFoe);draw("P",true);draw("P",true);}});
    if(has("coup")&&en>=2&&3+(bf.key==="voidgate"?1:0)>=might(bigFoe)-bigFoe.dmg) opts.push({c:2,hyp:{remove:new Set([bigFoe.uid])},go:()=>{spend("coup",2);log(`L'adversaire réagit : Coup brutal sur ${nm(bigFoe.k)}.`,"O");dealSpellDamage(bigFoe,3);checkDeaths();}});
    if(has("switch")&&en>=2&&weakest&&might(weakest)<might(bigFoe)) opts.push({c:2,hyp:{swap:[weakest.uid,bigFoe.uid]},go:()=>{spend("switch",2);const a=might(weakest),d=might(bigFoe);weakest.mods.push(d-a);bigFoe.mods.push(a-d);log(`L'adversaire réagit : Switcheroo échange la Might de ${nm(weakest.k)} et ${nm(bigFoe.k)}.`,"O");}});
    if(has("star2")&&en>=3&&weakest) opts.push({c:3,hyp:{remove:new Set([bigFoe.uid,weakest.uid])},go:()=>{spend("star2",3);log("L'adversaire réagit : Star-Crossed.","O");bounce(weakest);bounce(bigFoe);}});
    if(has("challenge")&&en>=2&&strongest&&might(strongest)>=might(bigFoe)-bigFoe.dmg){
      const dies=might(bigFoe)>=might(strongest)-strongest.dmg;
      opts.push({c:2,hyp:{remove:new Set(dies?[bigFoe.uid,strongest.uid]:[bigFoe.uid])},go:()=>{spend("challenge",2);log(`L'adversaire réagit : Challenge entre ${nm(strongest.k)} et ${nm(bigFoe.k)}.`,"O");const a=might(strongest),d=might(bigFoe);bigFoe.dmg+=a;strongest.dmg+=d;checkDeaths();}});
    }
  }
  if(has("deathgrip")&&en>=2&&mine.length>=2&&weakest&&strongest&&weakest!==strongest){
    const g=might(weakest);
    opts.push({c:2,hyp:{remove:new Set([weakest.uid]),plus:{[strongest.uid]:g}},go:()=>{spend("deathgrip",2);log(`L'adversaire réagit : Deathgrip sacrifie ${nm(weakest.k)} pour donner +${g} à ${nm(strongest.k)}.`,"O");kill(weakest);strongest.mods.push(g);draw("O",true);}});
  }
  // Ambush : unités qui arrivent pendant le combat
  const amb=[...new Set(O.hand.filter(k=>C[k].ambush))].concat(O.champ&&C[O.champ].ambush?[O.champ]:[]);
  for(const k of amb){
    if(!(mine.length||C[k].anyAmbush)) continue;
    const c=C[k].e; if(en<c) continue;
    const m=C[k].might+(oAtt?(C[k].assaultKw||0):0)+(bf.key==="warcamp"?1:0)+rengarBonus;
    opts.push({c:c+0.1,hyp:{add:[{owner:"O",m}]},go:()=>{
      oppPay(c); if(O.champ===k&&!O.hand.includes(k)) O.champ=null; else O.hand.splice(O.hand.indexOf(k),1);
      const u=mkUnit(k,"O",false); bf.units.push(u); O.played++;
      log(`Ambush ! L'adversaire fait surgir ${nm(k)} (${C[k].might} Might) sur ${bf.name}.`,"O");
      if(rengarBonus){u.mods.push(1);log(`Légende Rengar : ${nm(k)} +1 Might ce tour-ci.`,"O");}
      afterPlayed("O",k);
    }});
  }
  if(has("thrill")&&en>=2){
    const cand=O.base.filter(u=>!C[u.k].token).sort((x,y)=>might(y)-might(x))[0];
    if(cand) opts.push({c:2,hyp:{add:[{owner:"O",m:might(cand)+(bf.key==="warcamp"?1:0)+rengarBonus}]},go:()=>{spend("thrill",2);removeUnit(cand);const u=mkUnit(cand.k,"O",false);bf.units.push(u);log(`L'adversaire réagit : Thrill of the Hunt fait bondir ${nm(cand.k)} sur ${bf.name}.`,"O");if(rengarBonus)u.mods.push(1);}});
  }
  return opts;
}
function aiCombatResponse(){
  if(aiGood(simulateH(G.combat.b))) return false;
  const opts=aiCombatOptions().filter(o=>aiGood(simulateH(G.combat.b,o.hyp))).sort((a,b)=>a.c-b.c);
  if(!opts.length) return false;
  opts[0].go(); return true;
}
function onResolveClick(){
  if(!G.combat) return;
  const {att,def}=combatSides(G.combat.b);
  if(att.length&&def.length&&G.combat.aiActs<3){
    if(aiCombatResponse()){G.combat.aiActs++;toast("L'adversaire a réagi ! Tu peux répondre, puis repasser la main.");render();return;}
  }
  resolveCombat();
}
function resolveCombat(){
  const C0=G.combat, b=C0.b, bf=G.bfs[b];
  const {att,def}=combatSides(b);
  if(att.length&&def.length){
    const aSum=att.reduce((s,u)=>s+(u.stun?0:might(u,true)),0), dSum=def.reduce((s,u)=>s+(u.stun?0:might(u,false)),0);
    log(`Combat : attaquants ${aSum} Might contre défenseurs ${dSum} Might.`,"S");
    assign(aSum,def,false); assign(dSum,att,true);
    checkDeaths();
  }
  bf.units.forEach(u=>u.dmg=0);
  const {att:a2,def:d2}=combatSides(b);
  G.combat=null;
  if(a2.length&&d2.length){
    a2.forEach(u=>{bf.units.splice(bf.units.indexOf(u),1);G[u.owner].base.push(u);});
    log("Les deux camps survivent : les attaquants retournent dans leur base.","S");
  } else if(a2.length){ updateControl(b); }
  else if(d2.length && bf.ctrl!==d2[0].owner){ bf.ctrl=d2[0].owner; }
  bf.units.filter(u=>u.k==="nidalee").forEach(u=>{draw(u.owner,true);log(`Nidalee gagne le combat : ${u.owner==="P"?"tu pioches":"l'adversaire pioche"} 1.`,u.owner);});
  render();
  if(G.pendingZaun) zaunPrompt();
  C0.done();
}
function zaunPrompt(){
  G.pendingZaun=false;
  openModal(`<h2>Zaun Warrens</h2><p>Tu peux défausser une carte pour en piocher une.</p><div class="hand">${G.P.hand.map((k,i)=>cardHTML(k,`data-z="${i}"`,"")).join("")}</div><button class="btn" id="zskip">Ne rien défausser</button>`);
  document.querySelectorAll("[data-z]").forEach(el=>el.onclick=()=>{const i=+el.dataset.z;const k=G.P.hand.splice(i,1)[0];G.P.trash.push(k);log(`Zaun Warrens : tu défausses ${nm(k)}.`,"P");draw("P");closeModal();render();});
  $("zskip").onclick=()=>{closeModal();};
}

// ---------- Tours ----------
async function startTurn(s){
  if(G.over){render();return;}
  G.active=s; G.turnNo++; const S=G[s];
  G.P.scored.clear(); G.O.scored.clear(); G.P.played=0; G.O.played=0; G.sel.clear();
  log(`— Tour ${Math.ceil(G.turnNo/2)} : ${s==="P"?"à toi":"à l'adversaire"} —`,"S");
  G.phase="A"; S.runes.forEach(r=>r.ready=true);
  unitsOf(s).forEach(u=>{if(!u.ready&&u.k==="irelia"){u.mods.push(1);} u.ready=true;});
  S.legendReady=true; if(s==="O"){G.O.playedGear=false;G.O.heronUsed=false;}
  render(); await wait(350);
  G.phase="B";
  unitsOf(s).filter(u=>C[u.k].temporary).forEach(u=>{removeUnit(u);log("Le Sprite temporaire disparaît.","S");});
  unitsOf(s).filter(u=>u.k==="mundo").forEach(()=>{const n=Math.min(3,S.trash.length);S.deck.push(...S.trash.splice(0,n));log(`Dr. Mundo recycle ${n} carte(s) de ta défausse.`,"P");});
  normCtrl();
  G.bfs.forEach((bf,i)=>{if(bf.ctrl===s && bf.units.some(u=>u.owner===s)) scoreBF(s,i,"hold");});
  if(G.over){render();return;}
  render(); await wait(350);
  G.phase="C";
  const n=(S.turns===0 && G.first!==s)?3:2;
  for(let i=0;i<n&&S.runeDeck.length;i++) S.runes.push({dom:S.runeDeck.shift(),ready:true});
  log(`${DN[s]} ${s==="P"?"canalises":"canalise"} ${n} runes.`,s);
  render(); await wait(350);
  G.phase="D"; draw(s); S.turns++;
  if(G.over){render();return;}
  render(); await wait(250);
  G.phase="action";
  render();
  if(s==="O") await runAI();
}
function endTurn(s){
  allUnits().forEach(u=>{u.dmg=0;u.mods=[];u.assault=0;u.stun=false;u.noMove=false;});
  G.P.pool={e:0,F:0,M:0,L:0};
  if(s==="P" && G.P.targon){let k=0;G.P.runes.forEach(r=>{if(!r.ready&&k<2){r.ready=true;k++;}});G.P.targon=false;log("Targon's Peak : 2 runes se redressent (utiles pour réagir pendant le tour adverse).","P");}
}
async function playerEndTurn(){
  if(G.active!=="P"||G.phase!=="action"||G.combat||G.targeting||G.over) return;
  endTurn("P"); G.phase="end"; render(); await wait(300);
  await startTurn("O");
}

// ---------- IA adverse ----------
function heronActive(){return unitsOf("O").some(u=>u.k==="heron"&&atBF(u));}
function oCost(k){let e=C[k].e; if(G.O.played===1&&!G.O.heronUsed&&heronActive()) e=Math.max(0,e-2); return e;}
function oPlayCard(k,extra){ // retire la carte de la main/zone champion et paie
  const O=G.O, c=oCost(k)+(extra||0);
  oppPay(c); if(G.O.played===1&&heronActive()&&!O.heronUsed){O.heronUsed=true;log("Astral Heron : cette carte coûte 2 de moins à l'adversaire.","O");}
  if(O.champ===k && !O.hand.includes(k)) O.champ=null; else O.hand.splice(O.hand.indexOf(k),1);
}
function equipBest(gk,free){
  const O=G.O;
  const tgt=unitsOf("O").sort((a,b)=>(atBF(b)?1:0)-(atBF(a)?1:0)||might(b)-might(a))[0];
  if(!tgt){O.gearFree.push(gk);return false;}
  if(!free){ if(oppEnergy()<1){O.gearFree.push(gk);return false;} oppPay(1); }
  tgt.gear.push({k:gk,turn:G.turnNo});
  log(`L'adversaire équipe ${nm(gk)} sur ${nm(tgt.k)} (+${C[gk].bonus} Might${C[gk].tankGear?", Tank":""}${C[gk].brutal?", +2 ce tour-ci":""}).`,"O");
  return true;
}
function makeSand(ready){
  const O=G.O, u=mkUnit("sand","O",ready); O.base.push(u);
  if(O.gearFree.length){const gk=O.gearFree.shift();u.gear.push({k:gk,turn:G.turnNo});log(`Weaponmaster : le Sand Soldier s'équipe de ${nm(gk)}.`,"O");}
  return u;
}
function onOPlayUnit(u){
  const O=G.O, k=u.k;
  if(G.opp==="rengar"){const t=unitsOf("O").sort((a,b)=>(b.ready?1:0)-(a.ready?1:0)||might(b)-might(a))[0];if(t){t.mods.push(1);log(`Légende Rengar : ${nm(t.k)} +1 Might ce tour-ci.`,"O");}}
  if(k==="crab"){draw("O",true);log("Scuttle Crab : l'adversaire pioche 1.","O");}
  if(k==="rookie"){const t=unitsOf("O").filter(x=>x!==u&&!x.buff).sort((a,b)=>might(b)-might(a))[0];if(t){t.buff=1;log(`Pit Rookie : ${nm(t.k)} gagne un buff +1 Might.`,"O");}}
  if(k==="kinkou"){const tot=unitsOf("O").filter(x=>x!==u).reduce((s,x)=>s+might(x),0);if(tot>=5){draw("O",true);log("Kinkou Initiate : l'adversaire pioche 1.","O");}}
  if(k==="captain"){const top=O.deck.splice(0,4);const i=top.findIndex(x=>(C[x].type==="unit"||C[x].type==="gear")&&C[x].e<=3);if(i>=0){O.hand.push(top.splice(i,1)[0]);log("Trifarian Captain : l'adversaire ajoute une carte à sa main.","O");}O.deck.push(...top);}
  if(k==="stranger"){for(const bf of G.bfs){if(bf.units.length>=4){const t=aiReserveTarget(bf.units.filter(x=>x.owner==="P"));if(t){log("Bedeviling Stranger : il y a 4 unités ou plus sur le champ.","O");bounce(t);break;}}}}
  if(k==="kennen"&&oppEnergy()>=2){const t=aiReserveTarget(unitsOf("P").filter(atBF));if(t){oppPay(2);t.stun=true;log(`Kennen étourdit ${nm(t.k)} ce tour-ci.`,"O");}}
  afterPlayed("O",k);
}
function aiPlayableUnits(){
  const O=G.O; const list=O.hand.filter(k=>C[k].type==="unit");
  if(O.champ&&!list.includes(O.champ)) list.push(O.champ);
  return list;
}
async function runAI(){
  const O=G.O, P=G.P;
  const step=async()=>{render();await wait(650);};
  const has=k=>O.hand.includes(k);
  const hasReact=()=>O.hand.some(k=>REACT_KEYS.includes(k));
  // 1. Sabotage
  while(has("sabotage")&&oppEnergy()>=1&&!G.over){
    const prio=["seeker","star","smoke","hextech","stupefy","retreat","cleave"];
    const pick=prio.find(k=>P.hand.includes(k));
    oPlayCard("sabotage"); O.trash.push("sabotage");
    log(`L'adversaire joue Sabotage et regarde ta main : ${P.hand.map(nm).join(", ")||"vide"}.`,"O");
    if(pick){P.hand.splice(P.hand.indexOf(pick),1);P.deck.push(pick);log(`Sabotage : ${nm(pick)} est recyclé sous ton deck.`,"O");}
    afterPlayed("O","sabotage"); await step();
  }
  // 2. Retrait de tes unités sur les champs de bataille
  let acted=true;
  while(acted&&!G.over){
    acted=false;
    const foesBF=unitsOf("P").filter(atBF).filter(u=>!C[u.k].deflect);
    const en=oppEnergy();
    const coupT=foesBF.filter(u=>{const L=locate(u.uid);return 3+(G.bfs[L.bf].key==="voidgate"?1:0)>=might(u)-u.dmg;}).sort((a,b)=>might(b)-might(a))[0];
    if(has("coup")&&en>=2&&coupT){oPlayCard("coup");O.trash.push("coup");log(`L'adversaire joue Coup brutal sur ${nm(coupT.k)}.`,"O");dealSpellDamage(coupT,3);checkDeaths();afterPlayed("O","coup");acted=true;await step();continue;}
    const big=foesBF.filter(u=>might(u)>=4).sort((a,b)=>might(b)-might(a))[0];
    if(has("blade")&&en>=2&&big){oPlayCard("blade");O.trash.push("blade");log(`L'adversaire joue Hidden Blade et tue ${nm(big.k)} (tu pioches 2).`,"O");kill(big);draw("P",true);draw("P",true);afterPlayed("O","blade");acted=true;await step();continue;}
    const exp=foesBF.filter(u=>C[u.k].e>=4&&!C[u.k].token).sort((a,b)=>C[b.k].e-C[a.k].e)[0];
    if(has("rebuke")&&en>=4&&exp){oPlayCard("rebuke");O.trash.push("rebuke");log("L'adversaire joue Rebuke.","O");bounce(exp);afterPlayed("O","rebuke");acted=true;await step();continue;}
    if(has("challenge")&&en>=3){
      const mine=unitsOf("O").sort((a,b)=>might(b)-might(a));
      const foes=unitsOf("P").filter(u=>!C[u.k].deflect).sort((a,b)=>might(b)-might(a));
      let pair=null;
      for(const f of foes){const a=mine.find(m=>might(m)>=might(f)-f.dmg&&might(f)<might(m)-m.dmg);if(a){pair=[a,f];break;}}
      if(pair){const [a,f]=pair;oPlayCard("challenge");O.trash.push("challenge");log(`L'adversaire joue Challenge : ${nm(a.k)} contre ${nm(f.k)}.`,"O");const ma=might(a),mf=might(f);f.dmg+=ma;a.dmg+=mf;checkDeaths();afterPlayed("O","challenge");acted=true;await step();continue;}
    }
  }
  // 3. Développement : unités, équipements, jetons
  let placed=true;
  while(placed && !G.over){
    placed=false;
    const reserve=(O.runes.length>=4&&hasReact())?2:0;
    const en=oppEnergy();
    const units=aiPlayableUnits().sort((a,b)=>C[b].e-C[a].e);
    const gears=O.hand.filter(k=>C[k].type==="gear").sort((a,b)=>C[b].e-C[a].e);
    const tokenSpells=["arise","guards"].filter(has);
    // Arise! dès qu'il y a au moins 3 équipements
    const equipCount=unitsOf("O").reduce((s,u)=>s+u.gear.length,0)+O.gearFree.length;
    if(has("arise")&&en-reserve>=oCost("arise")&&equipCount>=3){
      oPlayCard("arise");O.trash.push("arise");
      log(`L'adversaire joue Arise! : ${equipCount} Sand Soldiers.`,"O");
      for(let i=0;i<equipCount;i++) makeSand(i<2);
      afterPlayed("O","arise");placed=true;await step();continue;
    }
    for(const k of units){
      let extra=0, ready=false;
      if(k==="pyke"&&oCost(k)+1<=en-reserve){extra=1;ready=true;}
      if((k==="kaisa"||k==="azirS")&&oCost(k)+1<=en-reserve&&en>=6){extra=1;ready=true;}
      if(oCost(k)+extra<=en-reserve || (oCost(k)<=en-reserve)){
        if(oCost(k)+extra>en-reserve){extra=0;ready=false;}
        oPlayCard(k,extra);
        const u=mkUnit(k,"O",ready); O.base.push(u);
        if(k==="pyke"&&ready){u.mods.push(2);}
        log(`L'adversaire joue ${nm(k)} (${C[k].might} Might)${ready?", prêt":""}.`,"O");
        onOPlayUnit(u); placed=true; await step(); break;
      }
    }
    if(placed) continue;
    for(const k of gears){
      if(oCost(k)<=en-reserve&&unitsOf("O").length){
        oPlayCard(k); O.playedGear=true;
        log(`L'adversaire joue ${nm(k)}.`,"O");
        if(k==="eye"){O.base.push(mkUnit("recruit","O",false));log("Eye of the Herald : un jeton Recruit 1 Might arrive.","O");}
        equipBest(k,false); afterPlayed("O",k); placed=true; await step(); break;
      }
    }
    if(placed) continue;
    if(has("guards")&&oCost("guards")<=en-reserve){
      oPlayCard("guards");O.trash.push("guards");const rdy=oppEnergy()>=1;if(rdy)oppPay(1);
      makeSand(rdy);log(`L'adversaire joue Guards! : un Sand Soldier${rdy?" prêt":""} arrive.`,"O");afterPlayed("O","guards");placed=true;await step();continue;
    }
    if(G.opp==="azir"&&O.playedGear&&O.legendReady&&oppEnergy()>=1){
      oppPay(1);O.legendReady=false;makeSand(false);log("Légende Azir : un Sand Soldier 2 Might arrive dans sa base.","O");placed=true;await step();continue;
    }
    if(O.gearFree.length&&unitsOf("O").length&&oppEnergy()-reserve>=1){
      equipBest(O.gearFree.shift(),false);placed=true;await step();continue;
    }
  }
  // Steel Paws : Empower 7
  const paws=unitsOf("O").find(u=>u.k==="paws"&&!u.emp);
  if(paws&&oppEnergy()>=7){oppPay(7);paws.emp=7;log("Steel Paws est Empowered : +7 Might.","O");await step();}
  // 4. Déplacements et attaques
  const prio=[...G.bfs.keys()].sort((a,b)=>(G.bfs[b].ctrl==="P"?2:G.bfs[b].ctrl?0:1)-(G.bfs[a].ctrl==="P"?2:G.bfs[a].ctrl?0:1));
  for(const b of prio){
    if(G.over) break;
    const bf=G.bfs[b];
    const avail=O.base.filter(u=>u.ready).sort((x,y)=>might(x)-might(y));
    if(!avail.length) break;
    const foes=bf.units.filter(u=>u.owner==="P");
    const camp=bf.key==="warcamp"?1:0;
    if(!foes.length){
      if(bf.ctrl!=="O" && !bf.units.some(u=>u.owner==="O")){
        const u=avail.find(x=>x.k!=="faefolk")||avail[0]; O.base.splice(O.base.indexOf(u),1); u.ready=false; bf.units.push(u);
        log(`L'adversaire envoie ${nm(u.k)} sur ${bf.name}.`,"O"); updateControl(b); await step();
      }
      continue;
    }
    const need=foes.reduce((s,u)=>s+Math.max(1,might(u)+camp)-u.dmg,0);
    const defSum=foes.reduce((s,u)=>s+(u.stun?0:might(u)+camp),0);
    const trick=(has("punch")&&oppEnergy()>=1)?5:((has("disc")||has("prep")||has("cri"))&&oppEnergy()>=2?2:0);
    const team=[];let sum=0;
    for(const u of [...avail].sort((x,y)=>might(y,true)-might(x,true))){ if(sum>=need&&sum>defSum) break; team.push(u); sum+=might(u,true)+camp; }
    if(sum+trick>=need && sum+trick>0){
      team.forEach(u=>{O.base.splice(O.base.indexOf(u),1);u.ready=false;bf.units.push(u);});
      log(`L'adversaire attaque ${bf.name} avec ${team.map(u=>nm(u.k)).join(", ")}.`,"O");
      if(team.some(u=>u.k==="azirS")){const toks=unitsOf("O").filter(u=>C[u.k].token&&!bf.units.includes(u));toks.forEach(t=>{removeUnit(t);bf.units.push(t);});if(toks.length)log(`Azir attaque : ${toks.length} jeton(s) le rejoignent.`,"O");}
      if(team.some(u=>u.k==="vi")){const t=aiReserveTarget(foes);if(t){t.stun=true;log(`Vi attaque : ${nm(t.k)} est étourdie.`,"O");}}
      if(team.some(u=>u.k==="kennen")&&oppEnergy()>=2){const t=aiReserveTarget(foes.filter(f=>!f.stun));if(t){oppPay(2);t.stun=true;log(`Kennen attaque : ${nm(t.k)} est étourdie.`,"O");}}
      if(team.some(u=>u.k==="faefolk")){const pull=P.base.filter(u=>!u.noMove).sort((x,y)=>might(x)-might(y))[0];if(pull){removeUnit(pull);bf.units.push(pull);log(`Irresistible Faefolk attire ${nm(pull.k)} sur ${bf.name} !`,"O");}}
      await startCombat(b,"O");
      await wait(400);
    }
  }
  // Faefolk : attirer une unité isolée
  const fae=O.base.find(u=>u.k==="faefolk"&&u.ready);
  const weakP=P.base.filter(u=>might(u)<=1).sort((x,y)=>might(x)-might(y))[0];
  if(fae&&weakP&&!G.over){
    const b=G.bfs.findIndex(bf=>!bf.units.some(u=>u.owner==="P"));
    if(b>=0){
      const bf=G.bfs[b]; removeUnit(fae); fae.ready=false; bf.units.push(fae);
      removeUnit(weakP); bf.units.push(weakP);
      log(`Irresistible Faefolk va sur ${bf.name} et y attire ${nm(weakP.k)} !`,"O");
      await startCombat(b,"O"); await wait(400);
    }
  }
  if(G.over){render();return;}
  endTurn("O"); G.phase="end"; render(); await wait(300);
  await startTurn("P");
}

// ---------- Mulligan ----------
let mullPick=new Set();
function showMulligan(){
  mullPick=new Set();
  const draw_=()=>{
    $("mbox").innerHTML=`<h2>Ta main de départ</h2><p>Adversaire : <b>${OPP[G.opp].title}</b>. Clique jusqu'à <b>2 cartes</b> à renvoyer sous ton deck (tu en repioches autant), puis confirme. Conseil : garde les cartes à 1–3 d'énergie, renvoie les cartes chères.</p>
    <div class="hand">${G.P.hand.map((k,i)=>cardHTML(k,`data-m="${i}"`,mullPick.has(i)?"pick":"")).join("")}</div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="mok">${mullPick.size?`Changer ${mullPick.size} carte(s)`:"Garder cette main"}</button></div>`;
    document.querySelectorAll("[data-m]").forEach(el=>el.onclick=()=>{const i=+el.dataset.m; if(mullPick.has(i))mullPick.delete(i); else if(mullPick.size<2)mullPick.add(i); draw_();});
    $("mok").onclick=()=>{
      const out=[...mullPick].sort((a,b)=>b-a).map(i=>G.P.hand.splice(i,1)[0]);
      out.forEach(()=>draw("P",true)); G.P.deck.push(...out);
      log(out.length?`Mulligan : tu renvoies ${out.map(nm).join(", ")}.`:"Tu gardes ta main.","P");
      const oo=[];for(let i=G.O.hand.length-1;i>=0&&oo.length<2;i--) if(C[G.O.hand[i]].e>=5) oo.push(G.O.hand.splice(i,1)[0]);
      oo.forEach(()=>draw("O",true)); G.O.deck.push(...oo);
      closeModal(); startTurn(G.first);
    };
  };
  openModal(""); draw_();
}
function openModal(h){$("mbox").innerHTML=h;$("modal").classList.add("show");}
function closeModal(){$("modal").classList.remove("show");}
function showDecklist(){
  const D=OPP[G.opp];
  const groups={unit:"Unités",gear:"Équipements",spell:"Sorts"};
  const rows=t=>Object.entries(D.list).filter(([k])=>C[k].type===t).map(([k,n])=>`<tr><td class="num">${n}</td><td><b>${nm(k)}</b>${C[k].approx?' <span class="approx">approx.</span>':""}<br><span class="tx">${C[k].text}</span></td><td class="num">${C[k].e}</td><td class="num">${C[k].might??(C[k].bonus!=null?"+"+C[k].bonus:"")}</td></tr>`).join("");
  openModal(`<h2>${D.title}</h2>
  <p><b>Légende :</b> ${D.legend}. ${D.legendText}</p>
  ${D.champ?`<p><b>Champion choisi :</b> ${nm(D.champ)}. ${C[D.champ].text}</p>`:""}
  <p><b>Champ de bataille :</b> ${D.bf.name}. ${D.bf.eff}</p>
  ${D.removed?`<p class="runekey">${D.removed}</p>`:""}${D.source?`<p class="runekey">${D.source} Dans la simulation, l'adversaire ne paie que l'énergie et certains effets complexes sont simplifiés.</p>`:""}
  <h3>Comment jouer ce matchup avec Kai'Sa</h3><ul>${D.tips.map(t=>`<li>${t}</li>`).join("")}</ul>
  ${Object.entries(groups).map(([t,l])=>rows(t)?`<h3>${l}</h3><table class="dl"><thead><tr><th>Nb</th><th>Carte</th><th>Énergie</th><th>Might</th></tr></thead><tbody>${rows(t)}</tbody></table>`:"").join("")}
  <button class="btn primary" id="dlclose" style="margin-top:10px">Fermer</button>`);
  $("dlclose").onclick=closeModal;
}

// ---------- Conseils ----------
function hints(){
  const h=[], P=G.P, O=G.O;
  if(G.over) return [G.winner==="P"?"Victoire ! Clique « Nouvelle partie » pour rejouer ou changer d'adversaire.":"Défaite. Rejoue : regarde la decklist adverse pour anticiper ses réactions."];
  if(G.phase==="mulligan") return ["Choisis ta main de départ."];
  if(G.combat){
    const s=simulateH(G.combat.b);
    if(G.combat.att==="P") h.push(s.defAlive===0&&s.attAlive>0?"Avec les Might actuelles, tu gagnes ce combat et tu conquiers le champ.":"Pour l'instant tu ne tues pas tous les défenseurs : un sort (Hextech Ray, Cleave, Smoke Screen…) peut changer l'issue.");
    else h.push(s.defAlive>0?"Pour l'instant tu tiens le champ.":"Tu perds ce combat si tu ne fais rien : Smoke Screen (−4), Stupefy (−1), Hextech Ray ou Void Seeker peuvent sauver le champ. Retreat sauve une unité.");
    if(G.opp!=="train"&&O.hand.length) h.push(`L'adversaire a ${O.hand.length} carte(s) en main et ${oppEnergy()} rune(s) prêtes : il peut encore réagir (${G.opp==="rengar"?"Ambush, Punch First…":G.opp==="azir"?"Discipline, Hidden Blade, Vi en Ambush…":"Discipline, Back Off, Rebuke, Defy…"}).`);
    h.push("Ta Légende Kai'Sa peut payer 1 Puissance d'un sort, même pendant le tour adverse.");
    return h;
  }
  if(G.active!=="P") return ["Tour adverse. Si l'adversaire attaque un de tes champs, tu pourras réagir avec tes sorts Action/Réaction."];
  if(G.targeting) return ["Clique la cible du sort (unités entourées en rouge)."];
  if(vexAtBF()) h.push("Vex, Apathetic est sur un champ de bataille : chaque unité que tu joues sera étourdie et ne pourra pas bouger ce tour-ci. Retire Vex d'abord (Hextech Ray, Void Seeker), en payant 1 Puissance de plus à cause de Deflect.");
  if(G.opp==="vex"&&O.hand.length&&oppEnergy()>=1&&P.hand.some(k=>["hextech","seeker","smoke"].includes(k))) h.push("Vex peut avoir Defy (contre un sort ≤ 4 énergie et ≤ 1 Puissance). Falling Star, avec 2 Puissance, ne peut pas être contré.");
  if(P.legendReady && P.hand.some(k=>C[k].type==="spell"&&Object.keys(C[k].p).length)) h.push("Ta Légende est prête : quand tu paies un sort avec un coût de couleur, clique « Utiliser la Légende » au lieu de recycler une rune.");
  if(P.played===0 && (P.hand.includes("hopeful")||P.hand.includes("darius"))) h.push("Joue d'abord une carte pas chère : Noxus Hopeful coûtera 2 de moins et Darius se redressera avec +2 Might s'il est ta 2ᵉ carte.");
  const readyBase=P.base.filter(u=>u.ready&&!u.noMove);
  G.bfs.forEach(bf=>{
    const foes=bf.units.filter(u=>u.owner==="O");
    if(readyBase.length && !foes.length && bf.ctrl!=="P") h.push(`${bf.name} est libre : sélectionne une unité prête puis « Envoyer ici » pour conquérir (+1 point).`);
    if(foes.length && P.hand.some(k=>k==="hextech"||k==="seeker")) h.push(`Il y a ${foes.map(u=>nm(u.k)).join(", ")} sur ${bf.name} : Hextech Ray / Void Seeker peuvent nettoyer le champ avant d'attaquer${bf.key==="voidgate"?" (+1 dégât grâce à Void Gate)":""}.`);
  });
  if(P.champ && playable(P.champ)) h.push("Tu peux jouer Kai'Sa, Survivor depuis ta zone de champion.");
  if(!h.length) h.push("Joue tes cartes, déplace tes unités, puis clique « Finir mon tour ».");
  return h.slice(0,4);
}

// ---------- Rendu ----------
function cardHTML(k,attrs,cls){
  const c=C[k], cost=costOf(k,"P",false);
  const pw=Object.entries(c.p).flatMap(([d,n])=>Array(n).fill(`<span class="p ${d}" title="${DOMLABEL[d]}"></span>`)).join("");
  const sp=c.type==="unit"?"Unité":c.type==="gear"?"Équipement":c.speed==="reaction"?"Sort · Réaction":c.speed==="action"?"Sort · Action":"Sort";
  return `<button class="hcard ${c.dom} ${cls}" ${attrs}><span class="cost"><span class="e">${cost.e}</span>${pw}</span>${c.might!=null?`<span class="mt">${c.might}</span>`:""}<span class="nm">${c.name}</span><span class="ty">${sp}</span><span class="tx">${c.text}</span></button>`;
}
function unitHTML(u){
  const isA=isAttacking(u), m=might(u,isA), base=C[u.k].might;
  const tags=[hasTank(u)?"Tank":"",C[u.k].deflect?"Deflect":"",C[u.k].backline?"Backline":"",C[u.k].temporary?"Temporaire":"",C[u.k].token?"Jeton":"",u.assault?`Assault +${u.assault}`:"",u.stun?"ÉTOURDIE":"",u.buff?`Buff +${u.buff}`:"",u.emp?"Empowered":""].filter(Boolean).join(" · ");
  const gear=u.gear.length?`<span class="gear">${u.gear.map(g=>nm(g.k)).join(", ")}</span>`:"";
  const tgt=G.targeting && validTargets(G.targeting.k).includes(u);
  const cls=[C[u.k].dom,u.ready?"":"ex",G.sel.has(u.uid)?"sel":"",tgt?"tgt":"",u.stun?"stun":""].join(" ");
  return `<button class="unit ${cls}" data-u="${u.uid}" title="${nm(u.k)} — ${C[u.k].text}"><span class="n">${nm(u.k)}</span><span class="tags">${u.ready?"Prête":"Épuisée"}${tags?" · "+tags:""}</span>${gear}${u.dmg?`<span class="dmg">${u.dmg} dég.</span>`:""}<span class="m ${m>base?"up":m<base?"down":""}">${m}</span></button>`;
}
function render(){
  normCtrl();
  const P=G.P,O=G.O,D=OPP[G.opp];
  $("sP").textContent=P.score; $("sO").textContent=O.score;
  const phs=[["A","Réveil"],["B","Début"],["C","Canalisation"],["D","Pioche"],["action","Action"]];
  $("phasebar").innerHTML=phs.map(([k,l])=>`<span class="ph ${G.phase===k?"on":""}">${l}</span>`).join("");
  $("turninfo").textContent=G.phase==="mulligan"?"Mulligan":`Tour ${Math.max(1,Math.ceil(G.turnNo/2))} · ${G.active==="P"?"à toi":"à l'adversaire"}`;
  $("optitle").textContent=`Adversaire · ${D.title}`;
  $("opmeta").innerHTML=`<span class="pill">Main : ${O.hand.length}</span><span class="pill">Deck : ${O.deck.length}</span><span class="pill">Défausse : ${O.trash.length}</span>${O.gearFree.length?`<span class="pill">Équipements libres : ${O.gearFree.length}</span>`:""}`;
  $("mymeta").innerHTML=`<span class="pill">Deck : ${P.deck.length}</span><span class="pill" title="${P.trash.map(nm).join(", ")}">Défausse : ${P.trash.length}</span><span class="pill">Runes en réserve : ${P.runeDeck.length}</span>`;
  $("oplegend").innerHTML=`<div class="lcard op ${O.legendReady?"":"used"}"><b>${D.legend}</b>${D.legendText}${G.opp!=="train"&&G.opp!=="rengar"?`<div class="st">${O.legendReady?"Prête":"Utilisée ce tour"}</div>`:""}</div>`+(O.champ?`<div class="lcard op"><b>Champion : ${nm(O.champ)}</b>${C[O.champ].text}<div class="st">${C[O.champ].e} énergie · ${C[O.champ].might} Might</div></div>`:"");
  $("obase").innerHTML=O.base.map(unitHTML).join("")||'<span class="sum">Vide</span>';
  $("pbase").innerHTML=P.base.map(unitHTML).join("")||'<span class="sum">Vide</span>';
  $("orunes").innerHTML=O.runes.map(r=>`<span class="rune ${r.dom} ${r.ready?"":"ex"}" title="Rune ${DOMLABEL[r.dom]} ${r.ready?"prête":"épuisée"}"></span>`).join("")||'<span class="sum">Aucune</span>';
  $("prunes").innerHTML=P.runes.map(r=>`<span class="rune ${r.dom} ${r.ready?"":"ex"}" title="${r.dom==="F"?"Rune Fury":"Rune Mind"} ${r.ready?"prête":"épuisée"}">${r.dom}</span>`).join("")||'<span class="sum">Aucune rune</span>';
  const pl=P.pool; $("pool").innerHTML=`<span class="runekey">Rouge = Fury · Bleue = Mind · Rayée = épuisée</span>`+((pl.e||pl.F||pl.M||pl.L)?` · <b>Réserve : ${pl.e} énergie${pl.F?` · ${pl.F} Fury`:""}${pl.M?` · ${pl.M} Mind`:""}${pl.L?` · ${pl.L} Puissance Légende`:""}</b>`:"");
  const selLocs=[...G.sel].map(id=>locate(id)).filter(Boolean);
  const selInBase=selLocs.some(L=>L.bf<0), selInBF=selLocs.some(L=>L.bf>=0);
  $("bfs").innerHTML=G.bfs.map((bf,i)=>{
    const op=bf.units.filter(u=>u.owner==="O"), me=bf.units.filter(u=>u.owner==="P");
    const sm=a=>a.reduce((s,u)=>s+(u.stun&&G.combat&&G.combat.b===i?0:might(u,isAttacking(u))),0);
    return `<section class="bf ${bf.ctrl?"ctrl-"+bf.ctrl:""} ${G.combat&&G.combat.b===i?"combat":""}" aria-label="${bf.name}">
      <div class="bfhead"><div><div class="bfname">${bf.name} <span class="owner">${bf.owner==="P"?"(ton champ)":"(champ adverse)"}</span></div><div class="bfeff">${bf.eff}</div></div>
      <span class="ctrl ${bf.ctrl||"N"}">${bf.ctrl==="P"?"Contrôlé par toi":bf.ctrl==="O"?"Contrôlé par l'adversaire":"Libre"}</span></div>
      <div class="lane op">${op.map(unitHTML).join("")}<span class="sum">${op.length?`Adversaire : ${sm(op)} Might`:"Aucune unité adverse"}</span></div>
      <div class="lane me">${me.map(unitHTML).join("")}<span class="sum">${me.length?`Toi : ${sm(me)} Might`:"Aucune de tes unités"}</span></div>
      <button class="btn primary dest ${selInBase?"show":""}" data-dest="${i}">Envoyer la sélection ici</button>
    </section>`;}).join("");
  $("toBase").classList.toggle("show",selInBF);
  $("legend").innerHTML=`<div class="lcard ${P.legendReady?"":"used"}"><b>Kai'Sa, Daughter of the Void</b>Légende · +1 Puissance de n'importe quelle couleur pour un sort, une fois par tour (même pendant le tour adverse). Bouton « Utiliser la Légende » dans la fenêtre de paiement d'un sort.<div class="st" style="color:${P.legendReady?"var(--good)":"var(--muted)"}">${P.legendReady?"Prête":"Utilisée ce tour"}</div></div>`+
    (P.champ?cardHTML(P.champ,`data-champ="1"`,"champ "+(playable(P.champ)?"ok":"no")):`<div class="lcard used"><b>Zone de champion</b>Kai'Sa, Survivor a été jouée.</div>`);
  $("hand").innerHTML=P.hand.map((k,i)=>cardHTML(k,`data-h="${i}"`,playable(k)?"ok":"no")).join("")||'<span class="sum">Main vide</span>';
  const T=G.targeting; $("tgtbar").classList.toggle("show",!!T);
  if(T) $("tgttext").textContent=`${nm(T.k)} : choisis ${T.need>1?`la cible n°${T.picks.length+1} sur ${T.need}`:"une cible"}.`;
  const cb=$("combatbox");
  if(G.combat){
    const {att,def}=combatSides(G.combat.b), bf=G.bfs[G.combat.b];
    const a=att.reduce((s,u)=>s+(u.stun?0:might(u,true)),0), d=def.reduce((s,u)=>s+(u.stun?0:might(u,false)),0);
    cb.style.display="";
    cb.innerHTML=`<h3>⚔ Combat sur ${bf.name}</h3><p>${G.combat.att==="P"?"Tu attaques":"L'adversaire attaque"} : <b>${a}</b> Might contre <b>${d}</b> en défense${[...att,...def].some(u=>u.stun)?" (les unités étourdies n'infligent aucun dégât)":""}.</p>
    <p>${G.combat.aiActs?`L'adversaire a réagi ${G.combat.aiActs} fois. Tu peux répondre à nouveau.`:"Tu peux d'abord jouer des sorts Action ou Réaction (cartes en surbrillance)."}</p>
    <button class="btn primary" id="resolve">J'ai fini : passer la main</button><p class="runekey">Si l'adversaire ne réagit pas, le combat se résout.</p>`;
    $("resolve").onclick=onResolveClick;
  } else cb.style.display="none";
  $("endturn").disabled=!(G.active==="P"&&G.phase==="action"&&!G.combat&&!G.targeting&&!G.over);
  $("hints").innerHTML=hints().map(t=>`<p>${t}</p>`).join("");
  $("log").innerHTML=G.log.slice(0,150).map(l=>`<div class="${l.who}">${l.t}</div>`).join("");
  document.querySelectorAll("[data-u]").forEach(el=>el.onclick=()=>clickUnit(+el.dataset.u));
  document.querySelectorAll("#hand [data-h]").forEach(el=>el.onclick=()=>clickCard(+el.dataset.h,false));
  const ch=document.querySelector("[data-champ]"); if(ch) ch.onclick=()=>clickCard(0,true);
  document.querySelectorAll("[data-dest]").forEach(el=>el.onclick=()=>moveSelected(+el.dataset.dest));
  if(G.over && !$("modal").classList.contains("show") && !G.shownEnd){
    G.shownEnd=true;
    openModal(`<h2>${G.winner==="P"?"Victoire !":"Défaite"}</h2><p>Score final : toi ${P.score} – ${O.score} ${D.title}.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="again">Rejouer contre ${D.name}</button><button class="btn" id="pick">Changer d'adversaire</button></div>`);
    $("again").onclick=()=>{closeModal();newGame(G.opp);};
    $("pick").onclick=()=>{showOpponentPicker();};
  }
}
$("toBase").onclick=()=>moveSelected(-1);
$("endturn").onclick=playerEndTurn;
$("newgame").onclick=()=>{if(G&&G.active==="O"&&G.phase==="action"&&!G.over){toast("Attends la fin du tour adverse.");return;}showOpponentPicker();};
$("decklist").onclick=()=>{if(G)showDecklist();};
$("tgtcancel").onclick=()=>{G.targeting=null;render();};
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!G)return; if(G.pay){$("payCancel").click();return;} if(G.targeting){G.targeting=null;render();}});
showOpponentPicker();
