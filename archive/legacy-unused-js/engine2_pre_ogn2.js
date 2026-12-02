"use strict";
// =====================================================================
//  Riftbound – moteur symétrique : chaque deck jouable par toi ou par l'IA
// =====================================================================
const DOMS=["F","M","Ca","Ch","Or","B"];
const DOMLABEL={F:"Fury",M:"Mind",Ca:"Calm",Ch:"Chaos",Or:"Order",B:"Body",A:"n'importe quelle couleur"};
const DOMCOLOR={F:"rouge",M:"bleue",Ca:"verte",Ch:"violette",Or:"jaune",B:"orange"};

// ---------- Cartes ----------
const C = {
  // --- Kai'Sa (Fury / Mind) ---
  cleave:{name:"Cleave",type:"spell",dom:"F",e:1,p:{},speed:"action",text:"Action. Donne Assault 3 à une unité alliée ce tour-ci (+3 Might quand elle attaque)."},
  darius:{name:"Darius, Trifarian",type:"unit",dom:"F",e:5,p:{F:1},might:5,text:"Quand tu joues ta 2ᵉ carte du tour : +2 Might ce tour-ci et il se redresse."},
  mundo:{name:"Dr. Mundo, Expert",type:"unit",dom:"M",e:8,p:{M:2},might:6,text:"+1 Might par carte dans ta défausse. Début de ton tour : recycle 3 cartes de ta défausse."},
  star:{name:"Falling Star",type:"spell",dom:"F",e:2,p:{F:2},speed:"normal",text:"Inflige 3 à une unité. Inflige 3 à une unité (même cible possible)."},
  hextech:{name:"Hextech Ray",type:"spell",dom:"F",e:1,p:{F:1},speed:"action",text:"Action. Inflige 3 à une unité sur un champ de bataille."},
  kaisa:{name:"Kai'Sa, Survivor",type:"unit",dom:"F",e:4,p:{},might:4,acc:"F",text:"Accelerate (+1 énergie +1 Fury : arrive prête). Quand elle conquiert, pioche 1."},
  yordle:{name:"Lecturing Yordle",type:"unit",dom:"M",e:3,p:{},might:2,tank:true,text:"Tank. Quand tu le joues, pioche 1."},
  hopeful:{name:"Noxus Hopeful",type:"unit",dom:"F",e:4,p:{},might:4,legion:true,text:"Legion : coûte 2 de moins si tu as déjà joué une carte ce tour."},
  poro:{name:"Pouty Poro",type:"unit",dom:"F",e:2,p:{},might:2,deflect:true,text:"Deflect : l'adversaire paie 1 Puissance de plus pour le cibler."},
  raven:{name:"Ravenbloom Student",type:"unit",dom:"M",e:2,p:{},might:2,text:"Quand tu joues un sort, +1 Might ce tour-ci."},
  retreat:{name:"Retreat",type:"spell",dom:"M",e:1,p:{},speed:"reaction",text:"Réaction. Renvoie une unité alliée dans ta main. Tu canalises 1 rune épuisée."},
  smoke:{name:"Smoke Screen",type:"spell",dom:"M",e:2,p:{M:1},speed:"reaction",text:"Réaction. Une unité ennemie a −4 Might ce tour-ci (minimum 1)."},
  sprite:{name:"Sprite Mother",type:"unit",dom:"M",e:4,p:{M:1},might:3,text:"Quand tu la joues, crée un Sprite 3 Might prêt, Temporaire (meurt au début de ton prochain tour)."},
  stupefy:{name:"Stupefy",type:"spell",dom:"M",e:1,p:{},speed:"reaction",text:"Réaction. Une unité ennemie a −1 Might ce tour-ci. Pioche 1."},
  watcher:{name:"Thousand-Tailed Watcher",type:"unit",dom:"M",e:7,p:{M:1},might:7,acc:"M",text:"Accelerate (+1 énergie +1 Mind). Quand tu le joues, les unités ennemies ont −3 Might ce tour-ci (min. 1)."},
  seeker:{name:"Void Seeker",type:"spell",dom:"F",e:3,p:{F:1},speed:"action",text:"Action. Inflige 4 à une unité sur un champ de bataille. Pioche 1."},
  sentry:{name:"Watchful Sentry",type:"unit",dom:"M",e:2,p:{},might:1,deathknell:true,text:"Deathknell : quand elle meurt, pioche 1."},
  spriteTok:{name:"Sprite",type:"unit",dom:"M",e:0,p:{},might:3,token:true,temporary:true,text:"Jeton temporaire."},
  // --- Entraînement (cartes fictives) ---
  gob:{name:"Pillard gobelin",type:"unit",dom:"B",e:2,p:{},might:2,text:"Unité simple."},
  brute:{name:"Brute trapue",type:"unit",dom:"B",e:3,p:{},might:3,tank:true,text:"Tank."},
  chef:{name:"Chef de guerre",type:"unit",dom:"B",e:4,p:{},might:4,text:"Unité simple."},
  golem:{name:"Golem de pierre",type:"unit",dom:"B",e:5,p:{},might:6,text:"Unité simple."},
  titan:{name:"Titan des crêtes",type:"unit",dom:"B",e:7,p:{},might:8,text:"Unité simple."},
  coup:{name:"Coup brutal",type:"spell",dom:"B",e:2,p:{},speed:"action",text:"Action. Inflige 3 à une unité sur un champ de bataille."},
  cri:{name:"Cri de guerre",type:"spell",dom:"B",e:1,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité alliée ce tour-ci."},
  // --- Vex (Calm / Chaos) ---
  vexA:{name:"Vex, Apathetic",type:"unit",dom:"Ch",e:4,p:{},might:4,deflect:true,text:"Deflect. Tant que Vex est sur un champ de bataille, chaque unité que l'adversaire joue est étourdie (aucun dégât en combat ce tour-ci) et ne peut pas bouger ce tour-ci."},
  paws:{name:"Steel Paws",type:"unit",dom:"Ca",e:1,p:{},might:0,deflect:true,text:"Deflect. Empower 7 : paie 7 énergie pour lui donner +7 Might (une fois)."},
  stranger:{name:"Bedeviling Stranger",type:"unit",dom:"Ch",e:2,p:{},might:2,hidden:true,text:"Hidden. Quand il est joué : choisis un champ de bataille ; s'il y a 4 unités ou plus, tu peux renvoyer une unité ennemie qui s'y trouve dans la main de son propriétaire."},
  eve:{name:"Evelynn, Entrancing",type:"unit",dom:"Ch",e:2,p:{},might:2,backline:true,hidden:true,text:"Hidden. Backline : reçoit les dégâts de combat en dernier. Révélée depuis la face cachée pendant ton tour : tu peux attirer une unité ennemie sur son champ. (Might approximative.)"},
  crab:{name:"Scuttle Crab",type:"unit",dom:"Ca",e:2,p:{},might:0,text:"0 Might (peut quand même conquérir et tenir). Quand tu le joues, pioche 1. Deathknell : l'adversaire révèle sa main."},
  tide:{name:"Tideturner",type:"unit",dom:"Ch",e:2,p:{},might:2,hidden:true,text:"Hidden. (Effet d'échange de position non simulé.)"},
  tornado:{name:"Tornado Warrior",type:"unit",dom:"Ch",e:3,p:{},might:3,hidden:true,text:"Hidden. Révélé depuis la face cachée : un de tes Steel Paws sur ce champ est Empowered (+7) jusqu'à la fin du tour."},
  blitz:{name:"Blitzcrank, Impassive",type:"unit",dom:"Ca",e:5,p:{Ca:1},might:5,tank:true,text:"Tank. (Quand il est joué sur un champ de bataille, il peut y attirer une unité ennemie ; quand il tient un champ, il retourne en main — ces deux effets ne sont pas simulés.)"},
  irelia:{name:"Irelia, Fervent",type:"unit",dom:"Ca",e:5,p:{},might:4,deflect:true,text:"Deflect. Quand elle se redresse, +1 Might ce tour-ci."},
  heron:{name:"Astral Heron",type:"unit",dom:"Ca",e:7,p:{},might:7,text:"Si elle est sur un champ de bataille, ta 2ᵉ carte de chaque tour coûte 2 énergie de moins."},
  boots:{name:"Boots of Swiftness",type:"gear",dom:"Ch",e:3,p:{},bonus:2,gankGear:true,text:"Équipement : +2 Might et Ganking (l\'unité peut aller d\'un champ de bataille à un autre). Équiper : 1 Puissance Chaos."},
  edge:{name:"Edge of Night",type:"gear",dom:"Ch",e:3,p:{},bonus:2,hidden:true,text:"Hidden. Équipement : +2 Might. Révélé depuis la face cachée : s'attache gratuitement à une unité alliée sur ce champ."},
  defy:{name:"Defy",type:"spell",dom:"Ca",e:1,p:{Ca:1},speed:"counter",text:"Réaction. Contre un sort qui coûte au plus 4 énergie et au plus 1 Puissance. (Proposé automatiquement quand l'adversaire lance un sort.)"},
  disc:{name:"Discipline",type:"spell",dom:"Ca",e:2,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité alliée ce tour-ci. Pioche 1."},
  rebuke:{name:"Rebuke",type:"spell",dom:"Ch",e:2,p:{Ch:2},speed:"action",text:"Action. Renvoie une unité d'un champ de bataille dans la main de son propriétaire."},
  switch:{name:"Switcheroo",type:"spell",dom:"Ch",e:2,p:{Ch:2},speed:"action",hidden:true,text:"Hidden. Action. Échange la Might de deux unités sur le même champ de bataille ce tour-ci."},
  star2:{name:"Star-Crossed",type:"spell",dom:"Ch",e:3,p:{Ch:1},speed:"reaction",text:"Réaction. Renvoie une unité alliée et une unité ennemie dans la main de leur propriétaire."},
  backoff:{name:"Back Off",type:"spell",dom:"Ca",e:3,p:{},speed:"action",hidden:true,text:"Hidden. Action. Étourdit une unité (aucun dégât en combat ce tour-ci). Pioche 1 s'il est joué depuis la main."},
  // --- Azir (Calm / Order) ---
  azirS:{name:"Azir, Sovereign",type:"unit",dom:"Or",e:4,p:{},might:4,acc:"Or",text:"Accelerate (+1 énergie +1 Order). Quand il attaque, tes jetons peuvent le rejoindre sur ce champ de bataille."},
  captain:{name:"Trifarian Captain",type:"unit",dom:"Or",e:2,p:{},might:1,text:"Quand tu le joues : regarde les 4 cartes du dessus, prends-en une (unité ou équipement à 3 énergie max), recycle le reste."},
  kennen:{name:"Kennen, Keeper of Balance",type:"unit",dom:"Or",e:3,p:{},might:2,hidden:true,text:"Hidden. Quand tu le joues ou qu\'il attaque, tu peux payer 2 énergie pour étourdir une unité. +2 Might tant qu\'une unité ennemie étourdie est sur son champ."},
  vi:{name:"Vi, Peacekeeper",type:"unit",dom:"Or",e:5,p:{Or:1},might:5,ambush:true,text:"Ambush : peut arriver en Réaction sur un champ où tu as des unités. Quand elle attaque, étourdit une unité ennemie ici."},
  sand:{name:"Sand Soldier",type:"unit",dom:"Or",e:0,p:{},might:2,token:true,text:"Jeton 2 Might. Weaponmaster : en arrivant, s'équipe gratuitement d'un de tes équipements libres."},
  recruit:{name:"Recruit",type:"unit",dom:"Or",e:0,p:{},might:1,token:true,text:"Jeton 1 Might."},
  doran:{name:"Doran's Shield",type:"gear",dom:"Ca",e:1,p:{},bonus:1,tankGear:true,text:"Équipement : +1 Might et Tank. Équiper : 1 Puissance Calm."},
  eye:{name:"Eye of the Herald",type:"gear",dom:"Or",e:1,p:{},bonus:1,approx:true,text:"Équipement : +1 Might (bonus approximatif). Quand l\'unité équipée se déplace, un jeton Recruit 1 Might arrive au même endroit. Équiper : 1 Puissance Order."},
  brutal:{name:"Brutalizer",type:"gear",dom:"Ca",e:2,p:{},bonus:1,brutal:true,text:"Équipement : +1 Might, et +2 de plus le tour où il est attaché. Équiper : 1 Puissance Calm."},
  hammer:{name:"Hand Hammer",type:"gear",dom:"Ca",e:2,p:{},bonus:1,text:"Équipement : +1 Might. Équiper : 1 Puissance Calm."},
  bfsword:{name:"B.F. Sword",type:"gear",dom:"Or",e:4,p:{},bonus:3,text:"Équipement : +3 Might. Équiper : 1 Puissance Order."},
  prep:{name:"Battle Preparations",type:"spell",dom:"Ca",e:2,p:{},speed:"reaction",text:"Réaction. +2 Might à une unité alliée ce tour-ci. Si tu as un équipement, redresse 2 runes."},
  deathgrip:{name:"Deathgrip",type:"spell",dom:"Or",e:2,p:{},speed:"reaction",text:"Réaction. Tue une unité alliée et donne sa Might à une autre unité alliée ce tour-ci. Pioche 1."},
  blade:{name:"Hidden Blade",type:"spell",dom:"Or",e:2,p:{Or:1},speed:"action",hidden:true,text:"Hidden. Action. Tue une unité sur un champ de bataille. Son propriétaire pioche 2."},
  guards:{name:"Guards!",type:"spell",dom:"Or",e:3,p:{},speed:"normal",hidden:true,text:"Hidden. Crée un jeton Sand Soldier 2 Might (tu peux payer 1 Order pour le redresser)."},
  arise:{name:"Arise!",type:"spell",dom:"Or",e:6,p:{Or:1},speed:"normal",text:"Crée un Sand Soldier 2 Might par équipement que tu contrôles, puis en redresse jusqu'à 2."},
  // --- Rengar (Fury / Body) ---
  rengarTH:{name:"Rengar, Trophy Hunter",type:"unit",dom:"B",e:5,p:{B:1},might:6,ambush:true,anyAmbush:true,text:"Ambush, et peut même arriver sur un champ où il y a des unités ennemies sans que tu y en aies."},
  dsentry:{name:"Determined Sentry",type:"unit",dom:"B",e:1,p:{},might:1,noBase:true,text:"Ne peut pas retourner en base."},
  inferna:{name:"Inferna",type:"unit",dom:"F",e:2,p:{},might:1,ambush:true,assaultKw:2,text:"Ambush. Assault 2 (+2 Might en attaque)."},
  faefolk:{name:"Irresistible Faefolk",type:"unit",dom:"B",e:2,p:{},might:1,text:"Quand il va sur un champ de bataille, tu peux y attirer une unité ennemie."},
  rookie:{name:"Pit Rookie",type:"unit",dom:"B",e:2,p:{},might:2,text:"Quand tu le joues : une autre unité alliée gagne un buff +1 Might permanent (si elle n'en a pas)."},
  grim:{name:"Grim Apothecary",type:"unit",dom:"F",e:3,p:{},might:3,ambush:true,text:"Ambush. Quand tu le joues, tu peux renvoyer une unité alliée d'un champ de bataille dans ta main."},
  kinkou:{name:"Kinkou Initiate",type:"unit",dom:"B",e:3,p:{},might:3,text:"Quand tu le joues : pioche 1 si tes autres unités totalisent 5 Might ou plus."},
  nidalee:{name:"Nidalee, Cat Form",type:"unit",dom:"B",e:3,p:{B:1},might:4,ambush:true,text:"Ambush. Quand elle gagne un combat (elle reste sur le champ), pioche 1."},
  pyke:{name:"Pyke, Dockside Butcher",type:"unit",dom:"F",e:3,p:{},might:2,hidden:true,ganking:true,text:"Hidden, Ganking (peut aller d'un champ à un autre). En payant 1 Fury de plus : arrive prêt avec +2 Might ce tour-ci."},
  punch:{name:"Punch First",type:"spell",dom:"B",e:1,p:{B:2},speed:"action",text:"Action. +5 Might à une unité alliée ce tour-ci."},
  sabotage:{name:"Sabotage",type:"spell",dom:"B",e:1,p:{B:1},speed:"normal",text:"L'adversaire révèle sa main ; choisis une carte non-unité et recycle-la (sous son deck)."},
  challenge:{name:"Challenge",type:"spell",dom:"B",e:2,p:{B:1},speed:"action",text:"Action. Une unité alliée et une unité ennemie s'infligent des dégâts égaux à leur Might."},
  thrill:{name:"Thrill of the Hunt",type:"spell",dom:"F",e:2,p:{B:1},speed:"reaction",text:"Réaction. Bannit une unité alliée puis rejoue-la gratuitement sur n'importe quel champ de bataille."}
};

// ---------- Decks ----------
const BFS={
  voidgate:{name:"Void Gate",eff:"Les sorts infligent +1 dégât aux unités ici."},
  targon:{name:"Targon's Peak",eff:"Quand tu le conquiers, 2 runes se redressent à la fin du tour."},
  zaun:{name:"Zaun Warrens",eff:"Quand tu le conquiers, défausse 1 carte puis pioche 1."},
  startipped:{name:"Startipped Peak",eff:"Quand tu tiens ce champ (Hold), canalise 1 rune épuisée."},
  fortified:{name:"Fortified Position",eff:"Quand tu défends ici, une de tes unités gagne Shield 2 pour ce combat (+2 Might)."},
  warcamp:{name:"Trifarian War Camp",eff:"Les unités ici ont +1 Might (dans les deux camps)."},
  hall:{name:"Hall of Legends",eff:"Quand tu le conquiers, tu peux payer 1 énergie pour redresser ta Légende."},
  seat:{name:"Seat of Power",eff:"Quand tu le conquiers, pioche 1 par autre champ de bataille que tu contrôles."},
  plaine:{name:"Plaine neutre",eff:"Sans effet."}
};
const DECKS={
  kaisa:{name:"Kai'Sa",title:"Kai'Sa, Daughter of the Void (Fury / Mind)",legend:"kaisa",legendName:"Kai'Sa, Daughter of the Void",
    legendText:"Une fois par tour, même pendant le tour adverse : +1 Puissance de n'importe quelle couleur, uniquement pour payer un sort.",champ:"kaisa",runes:{F:6,M:6},bfs:["voidgate","targon","zaun"],
    list:{cleave:2,darius:2,mundo:1,star:3,hextech:3,kaisa:1,yordle:2,hopeful:3,poro:1,raven:3,retreat:2,smoke:2,sprite:2,stupefy:3,watcher:3,seeker:3,sentry:3},
    style:"Ton deck : contrôle avec beaucoup de sorts qui retirent les unités adverses.",source:"Ta liste.",
    howTo:["Ta Légende paie la Puissance d'un sort par tour : utilise-la à chaque tour.","Hextech Ray, Void Seeker et Falling Star nettoient les champs avant d'attaquer.","Joue une carte pas chère avant Noxus Hopeful (Legion) ou Darius (2ᵉ carte).","Kai'Sa, Survivor pioche une carte à chaque conquête."],
    vs:["Ses sorts de retrait (Hextech Ray, Void Seeker, Falling Star) tuent les petites unités : attaque avec plusieurs unités à la fois.","Smoke Screen (−4) et Stupefy (−1) se jouent en réaction pendant tes combats.","Thousand-Tailed Watcher donne −3 Might à toutes tes unités le tour où il arrive."]},
  vex:{name:"Vex",title:"Vex, Gloomist (Calm / Chaos)",legend:"vex",legendName:"Vex, Gloomist",
    legendText:"Quand tu tiens un champ de bataille (Hold), tu peux épuiser ta Légende pour piocher 1.",champ:"vexA",runes:{Ca:5,Ch:7},bfs:["startipped","fortified","targon"],
    list:{paws:3,stranger:2,eve:1,crab:3,tide:2,tornado:3,blitz:1,irelia:3,heron:3,boots:2,edge:1,defy:3,disc:3,rebuke:2,switch:2,star2:2,backoff:2,vexA:1},
    style:"Contrôle : contres, renvois en main, étourdissements, grosses menaces tardives.",
    removed:"3 Zhonya's Hourglass retirés (bannis à partir du 23 novembre 2026), remplacés par 2 Back Off et 1 Vex, Apathetic.",
    source:"Base : liste Vex, Gloomist jouée en novembre 2026 (riftdecks.com).",
    howTo:["Pose Vex, Apathetic sur un champ de bataille : chaque unité que l'adversaire joue sera étourdie et immobile ce tour-là.","Cache Back Off, Switcheroo ou Evelynn sur les champs que tu tiens : tu pourras les jouer gratuitement en réaction.","Garde Defy pour contrer un sort important (4 énergie et 1 Puissance max).","Tenir des champs fait piocher grâce à ta Légende."],
    vs:["Vex, Apathetic sur un champ étourdit chaque unité que tu joues : retire-la en priorité (Deflect : 1 Puissance de plus pour la cibler).","Defy contre les sorts à 4 énergie et 1 Puissance max : un sort à 2 Puissance (Falling Star) ne peut pas être contré.","Ses petites unités (Steel Paws et Scuttle Crab à 0 Might) meurent facilement, mais Steel Paws peut devenir 7 avec Empower."]},
  azir:{name:"Azir",title:"Azir, Emperor of the Sands (Calm / Order)",legend:"azir",legendName:"Azir, Emperor of the Sands",
    legendText:"Tes Sand Soldiers ont Weaponmaster. 1 énergie + épuiser : crée un Sand Soldier 2 Might dans ta base, seulement si tu as joué un équipement ce tour-ci.",champ:"azirS",runes:{Ca:6,Or:6},bfs:["warcamp","hall","seat"],
    list:{captain:3,kennen:1,vi:1,doran:3,eye:3,brutal:3,hammer:3,bfsword:3,defy:3,prep:1,deathgrip:1,disc:3,blade:3,backoff:2,guards:3,arise:3},
    style:"Jetons Sand Soldier équipés ; les équipements restent en jeu quand l'unité meurt.",
    source:"Base : liste Azir, Emperor of the Sands jouée début novembre 2026 (riftdecks.com).",
    howTo:["Tour 1-2 : joue un équipement à 1 énergie puis active ta Légende (1 énergie) : le Sand Soldier s'équipe gratuitement.","Les équipements libres restent dans ta base : équipe-les (1 Puissance de leur couleur) sur tes unités.","Arise! crée un Sand Soldier par équipement : garde-le pour quand tu en as 3 ou plus.","Quand Azir attaque, tes jetons peuvent le rejoindre."],
    vs:["Quand une de ses unités équipées meurt, l'équipement reste en jeu et passe sur une autre unité : vise celles qui portent B.F. Sword (+3).","Hidden Blade tue ton unité mais te fait piocher 2.","Trifarian War Camp donne +1 Might aux unités qui s'y trouvent, dans les deux camps.","Arise! crée beaucoup de jetons en fin de partie."]},
  rengar:{name:"Rengar",title:"Rengar, Pridestalker (Fury / Body)",legend:"rengar",legendName:"Rengar, Pridestalker",
    legendText:"Chaque fois que tu joues une unité, une unité gagne +1 Might ce tour-ci.",champ:"rengarTH",runes:{F:4,B:8},bfs:["seat","warcamp","targon"],
    list:{challenge:2,darius:2,dsentry:3,grim:3,inferna:3,faefolk:3,kaisa:3,kinkou:3,nidalee:3,rookie:3,punch:3,pyke:3,sabotage:2,thrill:3},
    style:"Agressif : unités qui surgissent en combat (Ambush) et gros bonus de Might.",
    removed:"Champs de bataille d'origine (Emperor's Dais, Star Spring, The Arena's Greatest) bannis : remplacés.",
    source:"Base : liste Rengar, Pridestalker 2ᵉ du Regional Qualifier de Vancouver (mobalytics.gg).",
    howTo:["Ta Légende donne +1 Might à chaque unité jouée : joue tes unités avant d'attaquer.","Garde Inferna, Nidalee, Grim Apothecary et Rengar pour les faire surgir (Ambush) pendant un combat.","Punch First (+5) gagne presque n'importe quel combat.","Sabotage regarde la main adverse et recycle son meilleur sort."],
    vs:["Rengar fait surgir des unités (Ambush) quand tu attaques un champ où il a des unités.","Punch First donne +5 Might : garde une réponse (−Might, étourdissement, renvoi).","Irresistible Faefolk peut attirer une de tes petites unités sur un champ pour la tuer.","Sabotage regarde ta main et recycle ton meilleur sort."]},
  train:{name:"Entraînement",title:"Deck d'entraînement",legend:null,legendName:"Aucune Légende",legendText:"Pas de capacité.",champ:null,runes:{B:12},bfs:["plaine"],aiOnly:true,
    list:{gob:6,brute:6,chef:5,golem:4,titan:3,coup:8,cri:8},style:"Unités simples, deux sorts. Pour apprendre les bases.",
    howTo:[],vs:["Envoie tes unités conquérir tôt et garde un sort de réaction pour défendre."]}
};
const DN={P:"Toi",O:"L'adversaire"};
const HIDE_PRIO=["blade","backoff","switch","pyke","kennen","eve","guards","edge","stranger","tornado","tide"];

// ---------- Utilitaires ----------
const $ = id => document.getElementById(id);
const shuffle = a => {for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r=>setTimeout(r, reduced?60:ms));
let uidc=0, G=null, lastP="kaisa", lastO="vex";
const NET={on:false,role:null};
const isRemote=s=>NET.on&&NET.role==="host"&&s==="O";
const ENEMY = s => s==="P"?"O":"P";
const nm = k => C[k].name;
const who = s => s==="P"?"tu":"l'adversaire";
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("show"),3200);}
function log(t,w="S",g){const e={t,who:w};if(g)e.g=g;G.log.unshift(e);}
const emptyPool=()=>({e:0,L:0,F:0,M:0,Ca:0,Ch:0,Or:0,B:0});
const legendOf = s => DECKS[G[s].deckKey].legend;
const powerCount = p => Object.values(p||{}).reduce((a,b)=>a+b,0);

// ---------- Mise en place ----------
function showDeckPicker(){
  const pick={P:lastP,O:lastO};
  const draw_=()=>{
    $("mbox").innerHTML=`<h2>Nouvelle partie</h2>
    <p>Les decks viennent de listes de tournoi récentes, sans aucune carte bannie (y compris la vague du 23 novembre 2026).</p>
    <h3>Ton deck</h3><div class="oppgrid">${Object.entries(DECKS).filter(([,d])=>!d.aiOnly).map(([k,d])=>`<button class="oppcard ${k===pick.P?"on":""}" data-pp="${k}"><b>${d.title}</b><span>${d.style}</span></button>`).join("")}<button class="oppcard ${pick.P==="random"?"on":""}" data-pp="random"><b>🎲 Aléatoire</b><span>Deck tiré au sort au lancement de la partie.</span></button></div>
    <h3>Ton adversaire</h3><div class="oppgrid">${Object.entries(DECKS).map(([k,d])=>`<button class="oppcard ${k===pick.O?"on":""}" data-po="${k}"><b>${d.title}</b><span>${k==="kaisa"?"Contrôle avec beaucoup de sorts de retrait.":d.style}</span></button>`).join("")}<button class="oppcard ${pick.O==="random"?"on":""}" data-po="random"><b>🎲 Aléatoire</b><span>Deck tiré au sort au lancement de la partie.</span></button></div>
    <div style="margin-top:12px"><button class="btn primary" id="startgame">Lancer la partie</button></div>`;
    document.querySelectorAll("[data-pp]").forEach(el=>el.onclick=()=>{pick.P=el.dataset.pp;draw_();});
    document.querySelectorAll("[data-po]").forEach(el=>el.onclick=()=>{pick.O=el.dataset.po;draw_();});
    $("startgame").onclick=()=>{lastP=pick.P;lastO=pick.O;closeModal();
      const any=a=>a[Math.floor(Math.random()*a.length)];
      const realP=pick.P==="random"?any(Object.keys(DECKS).filter(k=>!DECKS[k].aiOnly&&k!=="train")):pick.P;
      const realO=pick.O==="random"?any(Object.keys(DECKS).filter(k=>k!=="train")):pick.O;
      newGame(realP,realO);
      if(pick.P==="random"||pick.O==="random") toast(`🎲 Tirage : tu joues ${DECKS[realP].title}, l'adversaire joue ${DECKS[realO].title}.`);};
  };
  openModal(""); draw_();
}
function mkSide(deckKey){
  const D=DECKS[deckKey];
  const mk = list => shuffle(Object.entries(list).flatMap(([k,n])=>Array(n).fill(k)));
  return {deckKey,deck:mk(D.list),hand:[],trash:[],runeDeck:shuffle(Object.entries(D.runes).flatMap(([d,n])=>Array(n).fill(d))),runes:[],base:[],score:0,
    pool:emptyPool(),legendReady:true,champ:D.champ,played:0,scored:new Set(),turns:0,gearFree:[],playedGear:false,heronUsed:false,targon:false};
}
function newStats(){return {turns:0,idleRunes:[],missedUnits:[],idleBase:[],noBF:0,att:0,attWon:0,attLost:0,attBounce:0,def:0,defWon:0,defLost:0,killed:0,lost:0,hold:0,conq:0,oHold:0,oConq:0,fail8:0,legend:0,hidePlaced:0,hideFlip:0,hideLost:0,react:0,ambush:0,burn:0,oBurn:0,bigHand:0,scoreLine:[],maxBehind:0,firstScoreTurn:null,oFirstScoreTurn:null,azirMissed:0};}
const ST=()=>G&&G.st;
function newGame(pk,ok){
  const first=Math.random()<.5?"P":"O";
  const pb=DECKS[pk].bfs[Math.floor(Math.random()*DECKS[pk].bfs.length)];
  const obList=DECKS[ok].bfs.filter(b=>b!==pb); const ob=(obList.length?obList:DECKS[ok].bfs)[Math.floor(Math.random()*(obList.length||1))];
  G={first,active:first,turnNo:0,phase:"mulligan",over:false,P:mkSide(pk),O:mkSide(ok),
     bfs:[{key:pb,...BFS[pb],owner:"P",ctrl:null,units:[],hidden:null},{key:ob,...BFS[ob],owner:"O",ctrl:null,units:[],hidden:null}],
     combat:null,choose:null,pay:null,sel:new Set(),log:[],busy:false,st:newStats()};
  for(let i=0;i<4;i++){draw("P",true);draw("O",true);}
  log(`Partie : ${DECKS[pk].title} (toi) contre ${DECKS[ok].title}. Champs : ${BFS[pb].name} (à toi) et ${BFS[ob].name}. ${first==="P"?"Tu commences.":"L'adversaire commence."}`);
  UNDO=[];UNDO_EPOCH++;
  render(); showMulligan();
}
function draw(s,silent){
  const S=G[s]; if(s==="P"&&G.phase==="action") undoClear("tu as pioché une carte");
  if(!S.deck.length){
    if(!S.trash.length) return;
    S.deck=shuffle(S.trash.filter(k=>!C[k].token)); S.trash=[];
    if(G.over) return; G[ENEMY(s)].score++; if(ST()){s==="P"?G.st.burn++:G.st.oBurn++;} checkWin(); log(`${s==="P"?"Tu n'as":"L'adversaire n'a"} plus de cartes : la défausse est remélangée et ${s==="P"?"l'adversaire gagne":"tu gagnes"} 1 point (burn out).`,"S");
    checkWin();
  }
  const k=S.deck.shift(); if(!k) return;
  S.hand.push(k);
  if(!silent) log(s==="P"?`Tu pioches ${nm(k)}.`:"L'adversaire pioche 1 carte.",s,s==="P"?"L'adversaire pioche 1 carte.":`Tu pioches ${nm(k)}.`);
}

// ---------- Unités ----------
function mkUnit(k,owner,ready){return {uid:++uidc,k,owner,ready:!!ready,dmg:0,mods:[],assault:0,stun:false,noMove:false,buff:0,emp:0,gear:[],tmp:{},moves:0};}
function allUnits(){return [...G.P.base,...G.O.base,...G.bfs.flatMap(b=>b.units)];}
function unitsOf(s){return allUnits().filter(u=>u.owner===s);}
function locate(uid){
  for(const s of ["P","O"]){const i=G[s].base.findIndex(u=>u.uid===uid); if(i>=0) return {u:G[s].base[i],arr:G[s].base,bf:-1};}
  for(let b=0;b<G.bfs.length;b++){const i=G.bfs[b].units.findIndex(u=>u.uid===uid); if(i>=0) return {u:G.bfs[b].units[i],arr:G.bfs[b].units,bf:b};}
  return null;
}
const bfOf = u => {const L=locate(u.uid);return L?L.bf:-1;};
const atBF = u => bfOf(u)>=0;
function hasGank(u){return !!C[u.k].ganking || u.gear.some(g=>C[g.k].gankGear) || XH.gank(u);}
function hasTank(u){return !!C[u.k].tank || u.gear.some(g=>C[g.k].tankGear) || !!(u.tmp&&u.tmp.tank) || XH.tank(u);}
function gearBonus(u){return u.gear.reduce((s,g)=>s+C[g.k].bonus+(C[g.k].brutal&&g.turn===G.turnNo?2:0),0);}
function baseMight(u){
  let m=C[u.k].might+u.buff+u.emp+gearBonus(u)+(u.buff&&G[u.owner].buffBonus?1:0)+(C[u.k].mightFn?C[u.k].mightFn(u):0);
  if(u.k==="mundo") m+=G[u.owner].trash.length;
  const b=bfOf(u); if(b>=0&&G.bfs[b].key==="warcamp") m+=1;
  return m;
}
function might(u,asAtt){
  const b=baseMight(u); let pos=0,neg=0;
  u.mods.forEach(x=>{if(x>0)pos+=x;else neg+=x;});
  let m=b+pos+neg; if(neg<0) m=Math.max(m,Math.min(1,b+pos));
  if(asAtt) m+=u.assault+(C[u.k].assaultKw||0);
  if(u.k==="kennen"&&atBF(u)&&G.bfs[bfOf(u)].units.some(x=>x.owner!==u.owner&&x.stun)) m+=2;
  m=XH.might(u,asAtt,m);
  return Math.max(0,m);
}
function isAttacking(u){return !!G.combat&&bfOf(u)===G.combat.b&&u.owner===G.combat.att;}
const mightCtx = u => might(u,isAttacking(u));
const need = u => Math.max(1,mightCtx(u))-u.dmg;
function lethal(u){if(XH.immune(u)){u.dmg=0;return false;}return u.dmg>0&&(u.dmg>=Math.max(1,mightCtx(u))||G.decree||(u.tmp&&u.tmp.guill));}
function vexAtBF(s){return unitsOf(s).some(u=>u.k==="vexA"&&atBF(u));}
function heronActive(s){return unitsOf(s).some(u=>u.k==="heron"&&atBF(u));}
function sideEquipCount(s){return unitsOf(s).reduce((n,u)=>n+u.gear.length,0)+G[s].gearFree.length;}

// ---------- Coûts et paiement ----------
function costOf(k,s,o={}){
  const c=C[k], S=G[s]; let e=c.e; let p={...c.p};
  if(o.free) {e=0;p={};}
  else {
    if(c.legion&&S.played>=1) e=Math.max(0,e-2);
    if(S.played===1&&!S.heronUsed&&heronActive(s)){e=Math.max(0,e-2);let r=2;for(const d of Object.keys(p)){while(r>0&&p[d]>0){p[d]--;r--;}}}
  }
  if(!o.free) e=XH.cost(k,s,e);
  if(o.acc){e+=1;p[c.acc]=(p[c.acc]||0)+1;}
  if(o.extra&&c.extraCost){for(const [d,n] of Object.entries(c.extraCost))p[d]=(p[d]||0)+n;}
  if(o.extraF){p.F=(p.F||0)+1;}
  return {e,p};
}
function planPay(s,cost,isSpell){
  const S=G[s], ready=S.runes.filter(r=>r.ready);
  const needE=Math.max(0,cost.e-S.pool.e);
  if(ready.length<needE) return null;
  let anyAvail=isSpell?(S.pool.L||0):0;
  let legend=isSpell&&legendOf(s)==="kaisa"&&S.legendReady;
  const plan={exhaust:[],recycle:[],legend:false};
  const needDoms=Object.keys(cost.p).filter(d=>d!=="A"&&cost.p[d]>0);
  plan.exhaust=[...ready].sort((a,b)=>(needDoms.includes(b.dom)?1:0)-(needDoms.includes(a.dom)?1:0)).slice(0,needE);
  const used=new Set();
  const pref=(a,b)=>(plan.exhaust.includes(b)||!b.ready?1:0)-(plan.exhaust.includes(a)||!a.ready?1:0);
  const takeAny=()=>{if(anyAvail>0){anyAvail--;return true;} if(legend){legend=false;plan.legend=true;return true;} return false;};
  for(const d of needDoms){
    let n=cost.p[d]-(S.pool[d]||0);
    while(n>0){
      if(takeAny()){n--;continue;}
      const cand=S.runes.filter(r=>r.dom===d&&!used.has(r)).sort(pref);
      if(!cand.length) return null;
      used.add(cand[0]); plan.recycle.push(cand[0]); n--;
    }
  }
  let nA=cost.p.A||0;
  const spare=DOMS.reduce((t,d)=>t+Math.max(0,(S.pool[d]||0)-(cost.p[d]||0)),0); nA=Math.max(0,nA-spare);
  while(nA>0){
    if(takeAny()){nA--;continue;}
    const cand=S.runes.filter(r=>!used.has(r)).sort(pref);
    if(!cand.length) return null;
    used.add(cand[0]); plan.recycle.push(cand[0]); nA--;
  }
  return plan;
}
const canPay=(s,cost,isSpell)=>!!planPay(s,cost,isSpell);
const isFree=cost=>cost.e===0&&powerCount(cost.p)===0;
function applyPayment(s,modes,useLegend,cost,label){
  const S=G[s]; const ex={},rc={};
  for(const [r,m] of modes){
    if(m>=1&&r.ready){r.ready=false;S.pool.e++;ex[r.dom]=(ex[r.dom]||0)+1;}
    if(m===2){S.runes.splice(S.runes.indexOf(r),1);S.runeDeck.push(r.dom);S.pool[r.dom]=(S.pool[r.dom]||0)+1;rc[r.dom]=(rc[r.dom]||0)+1;}
  }
  if(useLegend){S.legendReady=false;S.pool.L=(S.pool.L||0)+1;if(s==="P"&&ST())G.st.legend++;}
  S.pool.e-=cost.e;
  for(const d of DOMS){let n=cost.p[d]||0;const t=Math.min(n,S.pool[d]||0);S.pool[d]-=t;n-=t;if(n>0)S.pool.L-=n;}
  let nA=cost.p.A||0; for(const d of DOMS){const t=Math.min(nA,S.pool[d]||0);S.pool[d]-=t;nA-=t;} if(nA>0)S.pool.L-=nA;
  const fmt=o=>Object.entries(o).map(([d,n])=>`${n} ${DOMLABEL[d]}`).join(" + ");
  const bits=[]; if(Object.keys(ex).length) bits.push(`épuisée(s) : ${fmt(ex)}`); if(Object.keys(rc).length) bits.push(`recyclée(s) : ${fmt(rc)}`); if(useLegend) bits.push("Légende Kai'Sa utilisée");
  if(s==="P"||bits.length) log(`${s==="P"?"Paiement":"L'adversaire paie"} ${label} — ${bits.join(" · ")||"réserve utilisée"}.`,"S");
}
function aiPay(cost,isSpell,label){
  if(isFree(cost)) return true;
  const plan=planPay("O",cost,isSpell); if(!plan) return false;
  const modes=new Map(); plan.exhaust.forEach(r=>modes.set(r,1)); plan.recycle.forEach(r=>modes.set(r,2));
  applyPayment("O",modes,plan.legend,cost,label); return true;
}
function pay(s,cost,isSpell,label){
  if(isFree(cost)) return Promise.resolve(true);
  if(isRemote(s)) return remotePay(cost,isSpell,label);
  if(s==="O") return Promise.resolve(aiPay(cost,isSpell,label));
  return new Promise(res=>{G.pay={cost,isSpell,label,res,modes:new Map(),legend:false};renderPay();});
}
function tally(s="P",pay_=G.pay){
  const P=G[s],cost=pay_.cost;
  let e=P.pool.e; const pw={}; DOMS.forEach(d=>pw[d]=P.pool[d]||0); const warn=new Set(); const needA=cost.p.A||0;
  for(const [r,m] of pay_.modes){
    if(m>=1&&r.ready) e++;
    if(m===2){pw[r.dom]++; if(!(cost.p[r.dom]>0)&&!needA) warn.add(`Tu recycles une rune ${DOMLABEL[r.dom]} (${DOMCOLOR[r.dom]}), mais cette carte ne demande pas de Puissance ${DOMLABEL[r.dom]} : ce recyclage ne sert à rien.`);}
  }
  const anyP=(pay_.isSpell?(P.pool.L||0):0)+(pay_.legend?1:0);
  let defSpec=0,surplus=0; const show={};
  DOMS.forEach(d=>{const n=cost.p[d]||0; defSpec+=Math.max(0,n-pw[d]); surplus+=Math.max(0,pw[d]-n); show[d]=pw[d];});
  show.A=Math.min(needA,surplus);
  const deficit=defSpec+Math.max(0,needA-surplus);
  if(e>cost.e) warn.add(`Tu génères ${e-cost.e} énergie de trop : elle restera dans ta réserve jusqu'à la fin du tour.`);
  return {e,show,ok:e>=cost.e&&deficit<=anyP,warn:[...warn],anyP,deficit};
}
function renderPay(){
  const P=G.P,pp=G.pay,cost=pp.cost,t=tally();
  const runes=P.runes.map((r,i)=>{const m=pp.modes.get(r)||0;
    const st=m===0?(r.ready?"Non utilisée":"Déjà épuisée"):m===1?"Épuisée : +1 énergie":(r.ready?`Épuisée + recyclée : +1 énergie, +1 ${DOMLABEL[r.dom]}`:`Recyclée : +1 ${DOMLABEL[r.dom]}`);
    return `<button class="prune m${m}" data-pr="${i}"><span class="rune ${r.dom} ${r.ready?"":"ex"}">${r.dom}</span><span class="st">${st}</span></button>`;}).join("");
  const covered=t.deficit<=t.anyP;
  const needs=[`<span class="need ${t.e>=cost.e?"ok":""}">Énergie ${t.e} / ${cost.e}</span>`].concat(Object.keys(cost.p).filter(d=>cost.p[d]>0).map(d=>`<span class="need ${(t.show[d]>=cost.p[d]||covered)?"ok":""}">${DOMLABEL[d]} ${t.show[d]} / ${cost.p[d]}</span>`));
  if(t.anyP) needs.push(`<span class="need ok">+${t.anyP} Puissance Légende</span>`);
  const hasP=powerCount(cost.p)>0;
  const legend=pp.isSpell&&hasP&&legendOf("P")==="kaisa"&&P.legendReady?`<button class="legbtn ${pp.legend?"on":""}" id="payLeg">${pp.legend?"✓ Légende Kai'Sa utilisée":"Utiliser la Légende Kai'Sa"} : +1 Puissance de n'importe quelle couleur (sorts uniquement)</button>`:"";
  openModal(`<h2>Payer ${pp.label}</h2>
  <p>Coût : <b>${cost.e} énergie</b>${Object.entries(cost.p).filter(([,n])=>n>0).map(([d,n])=>` + <b>${n} Puissance ${d==="A"?"de n'importe quelle couleur":DOMLABEL[d]+" ("+DOMCOLOR[d]+")"}</b>`).join("")}.</p>
  <p class="runekey">1er clic sur une rune : tu l'<b>épuises</b> (+1 énergie, n'importe quelle couleur). 2ᵉ clic : tu la <b>recycles</b> (+1 Puissance de <b>sa</b> couleur, elle repart sous ton deck de runes). 3ᵉ clic : annuler. Couchée et grisée = déjà épuisée.</p>
  <div class="payrunes">${runes||'<span class="sum">Aucune rune</span>'}</div>${legend}
  <div class="payline">${needs.join("")}</div>${t.warn.map(w=>`<p class="warn">${w}</p>`).join("")}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" id="payAuto">Remplir automatiquement</button><button class="btn" id="payCancel">Annuler</button><button class="btn primary" id="payOk" ${t.ok?"":"disabled"}>Payer</button></div>`);
  document.querySelectorAll("[data-pr]").forEach(el=>el.onclick=()=>{const r=P.runes[+el.dataset.pr];let m=pp.modes.get(r)||0;m=r.ready?(m+1)%3:(m===2?0:2);if(m)pp.modes.set(r,m);else pp.modes.delete(r);renderPay();});
  const lb=$("payLeg"); if(lb) lb.onclick=()=>{pp.legend=!pp.legend;renderPay();};
  $("payAuto").onclick=()=>{const plan=planPay("P",cost,pp.isSpell);if(!plan){toast("Pas assez de runes.");return;}pp.modes=new Map();plan.exhaust.forEach(r=>pp.modes.set(r,1));plan.recycle.forEach(r=>pp.modes.set(r,2));pp.legend=plan.legend;renderPay();};
  $("payCancel").onclick=()=>{const r=pp.res;G.pay=null;closeModal();render();r(false);};
  if(pp.remote){$("payOk").onclick=()=>{if(!tally().ok)return;const r=pp.res,out={modes:[...pp.modes].map(([x,m])=>[G.P.runes.indexOf(x),m]),legend:!!pp.legend};G.pay=null;closeModal();render();r(out);};return;}
  $("payOk").onclick=()=>{if(!tally().ok)return;applyPayment("P",pp.modes,pp.legend,cost,pp.label);const r=pp.res;G.pay=null;closeModal();render();r(true);};
}

// ---------- Choix (joueur : interface ; IA : heuristique) ----------
function pickUnitP(prompt,filter,optional){return new Promise(res=>{G.choose={kind:"unit",prompt,filter,optional,res};render();});}
function pickBFP(prompt,filter,optional){return new Promise(res=>{G.choose={kind:"bf",prompt,filter,optional,res};render();});}
function pickOptionP(title,body,options){
  return new Promise(res=>{
    openModal(`<h2>${title}</h2>${body?`<p>${body}</p>`:""}<div class="optlist">${options.map((o,i)=>`<button class="btn ${i===0?"primary":""}" data-opt="${i}" ${o.disabled?"disabled":""}>${o.label}</button>`).join("")}</div>`);
    document.querySelectorAll("[data-opt]").forEach(el=>el.onclick=()=>{closeModal();res(options[+el.dataset.opt].value);});
  });
}
async function chooseUnit(s,{prompt,filter,optional=false,ai}){
  const c=allUnits().filter(filter); if(!c.length) return null;
  if(isRemote(s)){const id=await askRemote({kind:"unit",prompt,uids:c.map(u=>u.uid),optional});return id==null?null:(allUnits().find(u=>u.uid===id)||null);}
  if(s==="O") return ai?ai(c):c[0];
  const u=await pickUnitP(prompt,filter,optional); return u;
}
async function chooseBF(s,{prompt,filter,optional=false,ai}){
  const c=G.bfs.map((_,i)=>i).filter(filter); if(!c.length) return null;
  if(isRemote(s)){const b=await askRemote({kind:"bf",prompt,bfs:c,optional});return b==null?null:b;}
  if(s==="O") return ai?ai(c):c[0];
  return await pickBFP(prompt,filter,optional);
}
async function chooseOpt(s,{title,body,options,ai}){
  if(isRemote(s)){const i=await askRemote({kind:"opt",title,body,options:options.map(o=>o.label)});return options[i>=0&&i<options.length?i:0].value;}
  if(s==="O") return ai?ai(options):options[0].value;
  return await pickOptionP(title,body,options);
}
const strongestOf = l => [...l].sort((a,b)=>might(b)-might(a))[0];
const weakestOf = l => [...l].sort((a,b)=>might(a)-might(b))[0];
const noDeflect = (l,s) => l.filter(u=>u.owner===s||!deflectN(u));
function deflectN(u){return XH.deflect(u);}

// ---------- Effets génériques ----------
function removeUnit(u){const L=locate(u.uid); if(L) L.arr.splice(L.arr.indexOf(u),1); G.sel.delete(u.uid); if(u.gear.length){G[u.owner].gearFree.push(...u.gear.map(g=>g.k));u.gear=[];}}
function kill(u){
  const lastBF=bfOf(u); removeUnit(u); if(!C[u.k].token) G[u.owner].trash.push(u.k);
  log(`${nm(u.k)} (${u.owner==="P"?"à toi":"adverse"}) meurt.`,"S");
  if(C[u.k].deathknell){draw(u.owner,true);log(`Deathknell de Watchful Sentry : ${who(u.owner)} ${u.owner==="P"?"pioches":"pioche"} 1.`,u.owner);}
  XH.died(u,lastBF);
  if(u.k==="crab"){const e=ENEMY(u.owner);log(`Deathknell de Scuttle Crab : ${e==="P"?"tu révèles ta main":"l'adversaire révèle sa main"} (${G[e].hand.map(nm).join(", ")||"vide"}).`,u.owner);}
}
function bounce(u){removeUnit(u); if(!C[u.k].token) G[u.owner].hand.push(u.k); log(`${nm(u.k)} retourne dans la main de ${u.owner==="P"?"son propriétaire (toi)":"l'adversaire"}.`,"S");}
function checkDeaths(){for(const u of allUnits()) if(lethal(u)) kill(u);}
function spellDamage(u,n){const b=bfOf(u); if(b===-2) return; if(G.noSpellDmg){log(`${nm(u.k)} : dégâts des sorts empêchés (Unyielding Spirit).`,"S");return;} let d=n+(G.spellBonus||0); if(b>=0&&G.bfs[b].key==="voidgate") d++; u.dmg+=d; log(`${nm(u.k)} subit ${d} dégâts${d>n?" (+1 Void Gate)":""}.`,"S");}
const vg = u => (bfOf(u)>=0&&G.bfs[bfOf(u)].key==="voidgate")?1:0;
function channelExhausted(s){const S=G[s]; if(S.runeDeck.length) S.runes.push({dom:S.runeDeck.shift(),ready:false});}
function afterPlayed(s,k){
  const S=G[s]; S.played++; XH.played(s,k);
  if(S.played===2&&heronActive(s)&&!S.heronUsed){/* la réduction a été consommée par la 2ᵉ carte */}
  if(C[k].type==="spell") unitsOf(s).filter(u=>u.k==="raven").forEach(u=>{u.mods.push(1);log("Ravenbloom Student gagne +1 Might.",s);});
  if(S.played===2) unitsOf(s).filter(u=>u.k==="darius").forEach(u=>{u.mods.push(2);u.ready=true;log(`Darius (${s==="P"?"à toi":"adverse"}) : 2ᵉ carte du tour, +2 Might et il se redresse !`,s);});
}
function weaponmaster(u){
  const S=G[u.owner]; if(!S.gearFree.length) return;
  const i=S.gearFree.map((k,j)=>[C[k].bonus,j]).sort((a,b)=>b[0]-a[0])[0][1];
  const gk=S.gearFree.splice(i,1)[0]; u.gear.push({k:gk,turn:G.turnNo});
  log(`Weaponmaster : le Sand Soldier s'équipe gratuitement de ${nm(gk)}.`,u.owner);
}
async function legendRengar(s){
  if(legendOf(s)!=="rengar") return;
  const t=await chooseUnit(s,{prompt:"Légende Rengar : choisis une unité qui gagne +1 Might ce tour-ci.",filter:u=>true,ai:c=>strongestOf(c.filter(u=>u.owner==="O"))||c[0]});
  if(t){t.mods.push(1);if(s==="P"&&ST())G.st.legend++;log(`Légende Rengar : ${nm(t.k)} +1 Might ce tour-ci.`,s);}
}
// Place une unité en jeu (carte ou jeton)
async function putUnit(s,k,{where=-1,ready=false,fromHidden=false,extraF=false,extra=false,isCard=true}={}){
  const u=mkUnit(k,s,ready);
  if(XH.entersReady(s,u)) u.ready=true;
  (where>=0?G.bfs[where].units:G[s].base).push(u);
  if(vexAtBF(ENEMY(s))){u.stun=true;u.noMove=true;log(`Vex, Apathetic : ${nm(k)} est étourdie et ne peut pas bouger ce tour-ci.`,ENEMY(s));}
  if(k==="sand") weaponmaster(u);
  if(FX[k]&&FX[k].onPlay) await FX[k].onPlay(u,s,{fromHidden,extraF,extra});
  if(isCard) await XH.unitPlayed(u,s);
  if(isCard) await legendRengar(s);
  render(); return u;
}

// ---------- Effets des cartes ----------
// tg : étapes de ciblage {who:'enemy'|'friendly'|'any', at:'bf'|'same'|undefined, notSame, prompt}
// hyp : modification simulée pour l'IA en combat ; aiMain : cible choisie par l'IA hors combat
const killHyp = (u,dmg) => need(u)<=dmg?{remove:new Set([u.uid])}:{dmg:{[u.uid]:dmg}};
const FX={
  cleave:{tg:[{who:"friendly",prompt:"Cleave : choisis l'unité alliée qui gagne Assault 3."}],run:async(s,T)=>{T[0].assault+=3;log(`${nm(T[0].k)} gagne Assault 3 ce tour-ci.`,s);},hyp:(s,T)=>G.combat&&G.combat.att===s?{plus:{[T[0].uid]:3}}:{}},
  hextech:{tg:[{who:"enemy",at:"bf",prompt:"Hextech Ray : choisis une unité ennemie sur un champ de bataille."}],run:async(s,T)=>{spellDamage(T[0],3);},hyp:(s,T)=>killHyp(T[0],3+vg(T[0])),
    aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)).filter(atBF),s).filter(u=>need(u)<=3+vg(u)));return t?[t]:null;}},
  seeker:{tg:[{who:"enemy",at:"bf",prompt:"Void Seeker : choisis une unité ennemie sur un champ de bataille."}],run:async(s,T)=>{spellDamage(T[0],4);draw(s);},hyp:(s,T)=>killHyp(T[0],4+vg(T[0])),
    aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)).filter(atBF),s).filter(u=>need(u)<=4+vg(u)&&might(u)>=3));return t?[t]:null;}},
  coup:{tg:[{who:"enemy",at:"bf",prompt:"Coup brutal : choisis une unité ennemie."}],run:async(s,T)=>{spellDamage(T[0],3);},hyp:(s,T)=>killHyp(T[0],3+vg(T[0])),
    aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)).filter(atBF),s).filter(u=>need(u)<=3+vg(u)));return t?[t]:null;}},
  star:{tg:[{who:"enemy",prompt:"Falling Star : choisis la 1ʳᵉ cible (3 dégâts)."},{who:"enemy",prompt:"Falling Star : choisis la 2ᵉ cible (3 dégâts, la même possible)."}],
    run:async(s,T)=>{T.forEach(u=>{if(locate(u.uid))spellDamage(u,3);});},
    aiMain:s=>{const en=noDeflect(unitsOf(ENEMY(s)),s);let best=null,score=0;
      for(const a of en)for(const b of en){const k=a===b?(need(a)<=6+2*vg(a)?1:0):((need(a)<=3+vg(a)?1:0)+(need(b)<=3+vg(b)?1:0));const sc=k*10+(a===b?might(a):might(a)+might(b))/10;if(k&&sc>score){score=sc;best=[a,b];}}
      return best;}},
  smoke:{tg:[{who:"enemy",prompt:"Smoke Screen : choisis une unité ennemie (−4 Might)."}],run:async(s,T)=>{T[0].mods.push(-4);log(`${nm(T[0].k)} : −4 Might ce tour-ci.`,"S");},hyp:(s,T)=>({plus:{[T[0].uid]:-4}})},
  stupefy:{tg:[{who:"enemy",prompt:"Stupefy : choisis une unité ennemie (−1 Might)."}],run:async(s,T)=>{T[0].mods.push(-1);log(`${nm(T[0].k)} : −1 Might ce tour-ci.`,"S");draw(s);},hyp:(s,T)=>({plus:{[T[0].uid]:-1}})},
  retreat:{tg:[{who:"friendly",prompt:"Retreat : choisis une unité alliée à renvoyer dans ta main."}],run:async(s,T)=>{bounce(T[0]);channelExhausted(s);log(`Retreat : ${who(s)} ${s==="P"?"canalises":"canalise"} 1 rune épuisée.`,s);}},
  cri:{tg:[{who:"friendly",prompt:"Cri de guerre : choisis une unité alliée (+2)."}],run:async(s,T)=>{T[0].mods.push(2);log(`${nm(T[0].k)} +2 Might ce tour-ci.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:2}})},
  disc:{tg:[{who:"friendly",prompt:"Discipline : choisis une unité alliée (+2)."}],run:async(s,T)=>{T[0].mods.push(2);log(`${nm(T[0].k)} +2 Might ce tour-ci.`,s);draw(s);},hyp:(s,T)=>({plus:{[T[0].uid]:2}})},
  punch:{tg:[{who:"friendly",prompt:"Punch First : choisis une unité alliée (+5)."}],run:async(s,T)=>{T[0].mods.push(5);log(`${nm(T[0].k)} +5 Might ce tour-ci.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:5}})},
  prep:{tg:[{who:"friendly",prompt:"Battle Preparations : choisis une unité alliée (+2)."}],run:async(s,T)=>{T[0].mods.push(2);log(`${nm(T[0].k)} +2 Might ce tour-ci.`,s);
      if(sideEquipCount(s)||G[s].hand.some(k=>C[k].type==="gear")){let n=0;G[s].runes.forEach(r=>{if(!r.ready&&n<2){r.ready=true;n++;}});if(n)log(`Battle Preparations : ${n} rune(s) se redressent.`,s);}},hyp:(s,T)=>({plus:{[T[0].uid]:2}})},
  rebuke:{tg:[{who:"any",at:"bf",prompt:"Rebuke : choisis une unité sur un champ de bataille à renvoyer en main."}],run:async(s,T)=>{bounce(T[0]);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),
    aiMain:s=>{if(G[s].runes.filter(r=>r.ready).length<4)return null;const t=noDeflect(unitsOf(ENEMY(s)).filter(atBF),s).filter(u=>C[u.k].e>=4&&!C[u.k].token).sort((a,b)=>C[b.k].e-C[a.k].e)[0];return t?[t]:null;}},
  switch:{tg:[{who:"any",at:"bf",prompt:"Switcheroo : choisis la 1ʳᵉ unité (sur un champ de bataille)."},{who:"any",at:"same",notSame:true,prompt:"Switcheroo : choisis la 2ᵉ unité, sur le même champ."}],
    run:async(s,T)=>{const a=might(T[0]),b=might(T[1]);T[0].mods.push(b-a);T[1].mods.push(a-b);log(`Switcheroo : ${nm(T[0].k)} et ${nm(T[1].k)} échangent leur Might (${a} ↔ ${b}).`,s);},hyp:(s,T)=>({swap:[T[0].uid,T[1].uid]})},
  star2:{tg:[{who:"friendly",prompt:"Star-Crossed : choisis une unité alliée à renvoyer."},{who:"enemy",prompt:"Star-Crossed : choisis une unité ennemie à renvoyer."}],run:async(s,T)=>{bounce(T[0]);bounce(T[1]);},hyp:(s,T)=>({remove:new Set([T[0].uid,T[1].uid])})},
  backoff:{tg:[{who:"enemy",prompt:"Back Off : choisis une unité ennemie à étourdir."}],run:async(s,T,ctx)=>{stunBy(s,T[0]);log(`${nm(T[0].k)} est étourdie (aucun dégât en combat ce tour-ci).`,s);if(!ctx.fromHidden)draw(s);},hyp:(s,T)=>({stun:new Set([T[0].uid])})},
  deathgrip:{tg:[{who:"friendly",prompt:"Deathgrip : choisis l'unité alliée à sacrifier."},{who:"friendly",notSame:true,prompt:"Deathgrip : choisis l'unité alliée qui reçoit sa Might."}],
    run:async(s,T)=>{const g=might(T[0]);kill(T[0]);T[1].mods.push(g);log(`Deathgrip : ${nm(T[1].k)} +${g} Might ce tour-ci.`,s);draw(s);},hyp:(s,T)=>({remove:new Set([T[0].uid]),plus:{[T[1].uid]:might(T[0])}})},
  blade:{tg:[{who:"any",at:"bf",prompt:"Hidden Blade : choisis une unité sur un champ de bataille à tuer (son propriétaire pioche 2)."}],run:async(s,T)=>{const o=T[0].owner;kill(T[0]);draw(o,true);draw(o,true);log(`Hidden Blade : ${o==="P"?"tu pioches":"l'adversaire pioche"} 2 cartes.`,o);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),hypCost:0.5,
    aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)).filter(atBF),s).filter(u=>might(u)>=4));return t?[t]:null;}},
  challenge:{tg:[{who:"friendly",prompt:"Challenge : choisis ton unité."},{who:"enemy",prompt:"Challenge : choisis l'unité ennemie."}],
    run:async(s,T)=>{const a=might(T[0]),b=might(T[1]);T[1].dmg+=a;T[0].dmg+=b;log(`Challenge : ${nm(T[0].k)} (${a}) et ${nm(T[1].k)} (${b}) s'infligent leurs dégâts.`,s);},
    hyp:(s,T)=>{const r=new Set();if(might(T[0])>=need(T[1]))r.add(T[1].uid);if(might(T[1])>=need(T[0]))r.add(T[0].uid);return {remove:r};},
    aiMain:s=>{const mine=unitsOf(s).sort((a,b)=>might(b)-might(a));for(const f of noDeflect(unitsOf(ENEMY(s)),s).sort((a,b)=>might(b)-might(a))){const a=mine.find(m=>might(m)>=need(f)&&might(f)<need(m));if(a)return [a,f];}return null;}},
  thrill:{tg:[{who:"friendly",prompt:"Thrill of the Hunt : choisis une unité alliée à faire bondir."}],
    run:async(s,T,ctx)=>{const u=T[0];const b=ctx.forceBF!=null?ctx.forceBF:await chooseBF(s,{prompt:`Thrill of the Hunt : sur quel champ de bataille rejouer ${nm(u.k)} ?`,filter:()=>true,ai:c=>c[0]});
      if(b==null) return; removeUnit(u); log(`Thrill of the Hunt : ${nm(u.k)} est bannie puis rejouée sur ${G.bfs[b].name}.`,s);
      await putUnit(s,u.k,{where:b}); await maybeCombat(b,s);}},
  guards:{run:async(s,T,ctx)=>{const u=await putUnit(s,"sand",{where:ctx.bf!=null?ctx.bf:-1,isCard:false});log(`Guards! : un Sand Soldier arrive${ctx.bf!=null?" sur "+G.bfs[ctx.bf].name:""}.`,s);
      const c={e:0,p:{Or:1}}; if(canPay(s,c,false)){const y=await chooseOpt(s,{title:"Guards!",body:"Payer 1 Puissance Order pour redresser le Sand Soldier ?",options:[{label:"Oui, le redresser",value:true},{label:"Non",value:false}],ai:()=>true});if(y&&await pay(s,c,false,"Guards! (redresser)")){u.ready=true;}}},
    hypAdd:(s,b)=>2+(G.bfs[b].key==="warcamp"?1:0)},
  arise:{run:async(s)=>{const n=sideEquipCount(s);log(`Arise! : ${n} Sand Soldier(s).`,s);for(let i=0;i<n;i++){const u=await putUnit(s,"sand",{isCard:false});if(i<2)u.ready=true;}}},
  sabotage:{run:async(s)=>{if(s==="P")undoClear("la main adverse a été révélée");const e=ENEMY(s),H=G[e].hand;log(`Sabotage : ${e==="P"?"tu révèles ta main":"l'adversaire révèle sa main"} (${H.map(nm).join(", ")||"vide"}).`,s);
      const idx=H.map((k,i)=>[k,i]).filter(([k])=>C[k].type!=="unit");if(!idx.length)return;
      const prio=["seeker","star","smoke","hextech","blade","defy","punch","arise","stupefy","disc","backoff","switch","star2","retreat","cleave"];
      const pick=await chooseOpt(s,{title:"Sabotage",body:`Main adverse : ${H.map(nm).join(", ")}. Choisis une carte non-unité à recycler sous son deck.`,options:idx.map(([k,i])=>({label:nm(k),value:i})),ai:o=>{for(const p of prio){const f=o.find(x=>H[x.value]===p);if(f)return f.value;}return o[0].value;}});
      if(pick==null)return;const k=H.splice(pick,1)[0];G[e].deck.push(k);log(`Sabotage : ${nm(k)} est recyclé sous le deck ${e==="P"?"de ton deck":"adverse"}.`,s);}},
  // --- Unités : effets à l'arrivée ---
  yordle:{onPlay:async(u,s)=>{draw(s);}},
  sprite:{onPlay:async(u,s)=>{const L=locate(u.uid);const t=await putUnit(s,"spriteTok",{where:L.bf,ready:true,isCard:false});log("Un Sprite 3 Might prêt apparaît.",s);}},
  watcher:{onPlay:async(u,s)=>{unitsOf(ENEMY(s)).forEach(x=>x.mods.push(-3));log("Thousand-Tailed Watcher : unités ennemies −3 Might ce tour-ci.",s);checkDeaths();}},
  crab:{onPlay:async(u,s)=>{draw(s,true);log(`Scuttle Crab : ${who(s)} ${s==="P"?"pioches":"pioche"} 1.`,s);}},
  rookie:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Pit Rookie : choisis une autre unité alliée qui gagne un buff +1 Might.",filter:x=>x.owner===s&&x!==u&&!x.buff,ai:c=>strongestOf(c)});if(t){t.buff=1;log(`Pit Rookie : ${nm(t.k)} gagne un buff +1 Might.`,s);}}},
  kinkou:{onPlay:async(u,s)=>{const tot=unitsOf(s).filter(x=>x!==u).reduce((n,x)=>n+might(x),0);if(tot>=5){draw(s,true);log(`Kinkou Initiate : ${who(s)} ${s==="P"?"pioches":"pioche"} 1.`,s);}}},
  captain:{onPlay:async(u,s)=>{if(s==="P")undoClear("tu as regardé le dessus de ton deck");const S=G[s];const top=S.deck.splice(0,4);const ok=top.map((k,i)=>[k,i]).filter(([k])=>(C[k].type==="unit"||C[k].type==="gear")&&C[k].e<=3);
      let pick=null;if(ok.length) pick=await chooseOpt(s,{title:"Trifarian Captain",body:`Cartes du dessus : ${top.map(nm).join(", ")}. Prends une unité ou un équipement à 3 énergie max.`,options:ok.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Ne rien prendre",value:null}]),ai:o=>o[0].value});
      if(pick!=null){S.hand.push(top[pick]);log(`Trifarian Captain : ${s==="P"?"tu prends "+nm(top[pick]):"l'adversaire prend une carte"}.`,s,`Trifarian Captain : ${s==="P"?"l'adversaire prend une carte":"tu prends "+nm(top[pick])}.`);top.splice(pick,1);}S.deck.push(...top);}},
  stranger:{onPlay:async(u,s,ctx)=>{const here=bfOf(u);
      const b=await chooseBF(s,{prompt:"Bedeviling Stranger : choisis un champ de bataille (effet si 4 unités ou plus).",filter:i=>(!ctx.fromHidden||i===here)&&G.bfs[i].units.length>=4&&G.bfs[i].units.some(x=>x.owner!==s),optional:true,ai:c=>c[0]});
      if(b==null) return;const t=await chooseUnit(s,{prompt:"Bedeviling Stranger : choisis l'unité ennemie à renvoyer en main.",filter:x=>x.owner!==s&&bfOf(x)===b,optional:true,ai:c=>strongestOf(noDeflect(c,s))});if(t)bounce(t);}},
  kennen:{onPlay:async(u,s,ctx)=>{await kennenStun(u,s,ctx.fromHidden?bfOf(u):null);}},
  grim:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Grim Apothecary : tu peux renvoyer une unité alliée d'un champ de bataille dans ta main (Annuler pour ne rien faire).",filter:x=>x.owner===s&&x!==u&&atBF(x),optional:true,ai:()=>null});if(t)bounce(t);}},
  pyke:{onPlay:async(u,s,ctx)=>{if(ctx.extraF){u.ready=true;u.mods.push(2);log("Pyke : coût additionnel payé, il arrive prêt avec +2 Might ce tour-ci.",s);}}},
  tornado:{onPlay:async(u,s,ctx)=>{if(!ctx.fromHidden)return;const p=unitsOf(s).find(x=>x.k==="paws"&&bfOf(x)===bfOf(u)&&!x.emp);if(p){p.mods.push(7);log("Tornado Warrior : Steel Paws est Empowered (+7) jusqu'à la fin du tour.",s);}}},
  eve:{onPlay:async(u,s,ctx)=>{if(!ctx.fromHidden||G.active!==s||G.combat)return;const b=bfOf(u);
      const t=await chooseUnit(s,{prompt:"Evelynn : tu peux attirer une unité ennemie sur son champ (Annuler pour ne rien faire).",filter:x=>x.owner!==s&&bfOf(x)!==b,optional:true,
        ai:c=>{const mine=G.bfs[b].units.filter(x=>x.owner===s).reduce((n,x)=>n+might(x),0);return strongestOf(c.filter(x=>might(x)<mine))||null;}});
      if(t){removeUnit(t);G.bfs[b].units.push(t);log(`Evelynn attire ${nm(t.k)} sur ${G.bfs[b].name} !`,s);G.pendingCombat={b,att:t.owner};}}}
};
async function kennenStun(u,s,onlyBF){
  if(!canPay(s,{e:2,p:{}},false)) return;
  const t=await chooseUnit(s,{prompt:"Kennen : payer 2 énergie pour étourdir une unité ? (Annuler pour ne rien faire)",filter:x=>x.owner!==s&&(onlyBF==null||bfOf(x)===onlyBF),optional:true,ai:c=>strongestOf(noDeflect(c.filter(atBF),s))});
  if(!t) return; if(!await pay(s,{e:2,p:{}},false,"Kennen")) return; stunBy(s,t); log(`Kennen étourdit ${nm(t.k)} ce tour-ci.`,s);
}

// ---------- Ciblage ----------
function tgFilter(spec,s,picks,ctx){
  return u=>{
    if(spec.who==="enemy"&&u.owner===s) return false;
    if(spec.who==="friendly"&&u.owner!==s) return false;
    const b=bfOf(u);
    if((spec.at==="bf"||spec.at==="same")&&b<0) return false;
    if(spec.at==="same"&&picks.length&&b!==bfOf(picks[0])) return false;
    if(spec.notSame&&picks.includes(u)) return false;
    if(ctx&&ctx.bf!=null&&b!==ctx.bf) return false;
    return true;
  };
}
function hasTargets(k,s,ctx){
  const f=FX[k]; if(!f||!f.tg) return true;
  const first=allUnits().filter(tgFilter(f.tg[0],s,[],ctx));
  if(!first.length) return false;
  if(f.tg.length>1) return first.some(a=>allUnits().some(tgFilter(f.tg[1],s,[a],ctx)));
  return true;
}
function spellCost(s,k,T,o){const c=costOf(k,s,o);const n=[...new Set(T)].filter(u=>u&&u.owner!==s).reduce((a,u)=>a+deflectN(u),0);if(n)c.p={...c.p,A:(c.p.A||0)+n};return c;}

// ---------- Jouer une carte (toi ou l'IA) ----------
// o : {from:'hand'|'champ'|'hidden', idx, bf, acc, extraF, T, ambush}
function takeCard(s,k,o){
  const S=G[s];
  if(o.from==="hidden"){G.bfs[o.bf].hidden=null;return;}
  if(o.from==="champ"){S.champ=null;return;}
  const i=(s==="P"&&o.idx!=null&&S.hand[o.idx]===k)?o.idx:S.hand.indexOf(k);
  S.hand.splice(i,1);
}
async function playCard(s,k,o={}){
  const c=C[k], fromHidden=o.from==="hidden";
  const ctx={fromHidden,bf:fromHidden?o.bf:null,forceBF:o.forceBF};
  if(fromHidden) XH.fromHidden(s,k);
  if(s==="P"&&ST()){if(fromHidden)G.st.hideFlip++;else if(G.combat&&c.type==="spell")G.st.react++;if(o.ambush!=null)G.st.ambush++;}
  if(c.type==="spell"){
    let T=o.T||[];
    if((s==="P"||isRemote(s))&&FX[k]&&FX[k].tg){
      T=[];
      for(const spec of FX[k].tg){
        const u=s==="P"?await pickUnitP(spec.prompt,tgFilter(spec,s,T,ctx),true):await chooseUnit(s,{prompt:spec.prompt,filter:tgFilter(spec,s,T,ctx),optional:true});
        if(!u){render();return false;}
        T.push(u);
      }
    }
    const cost=spellCost(s,k,T,{free:fromHidden});
    if(!(await pay(s,cost,true,nm(k)))){render();return false;}
    takeCard(s,k,o);
    log(`${s==="P"?"Tu joues":"L'adversaire joue"} ${nm(k)}${fromHidden?" (révélée depuis la face cachée, gratuite)":""}${T.length?" sur "+T.map(u=>nm(u.k)).join(" et "):""}.`,s);
    if(await counterWindow(s,k,T)){G[s].trash.push(k);afterPlayed(s,k);render();return true;}
    if(T.some(u=>!locate(u.uid))){log(`${nm(k)} n'a plus de cible valide.`,"S");}
    else await FX[k].run(s,T,ctx);
    G[s].trash.push(k); afterPlayed(s,k); checkDeaths(); render(); return true;
  }
  if(c.type==="gear"){
    const cost=costOf(k,s,{free:fromHidden});
    if(!(await pay(s,cost,false,nm(k)))) return false;
    takeCard(s,k,o); G[s].playedGear=true;
    log(`${s==="P"?"Tu joues":"L'adversaire joue"} ${nm(k)}${fromHidden?" (révélé depuis la face cachée)":""}.`,s);
    if(fromHidden&&k==="edge"){
      const t=await chooseUnit(s,{prompt:"Edge of Night : choisis une unité alliée sur ce champ.",filter:x=>x.owner===s&&bfOf(x)===o.bf,ai:c2=>strongestOf(c2)});
      if(t){t.gear.push({k,turn:G.turnNo});log(`Edge of Night s'attache gratuitement à ${nm(t.k)}.`,s);} else G[s].gearFree.push(k);
    } else {
      G[s].gearFree.push(k);
      if(isRemote(s)){ if(unitsOf(s).length&&canPay(s,{e:0,p:{[c.dom]:1}},false)&&await chooseOpt(s,{title:nm(k),body:`Équiper ${nm(k)} maintenant ? (coût : 1 Puissance ${DOMLABEL[c.dom]})`,options:[{label:"Choisir l'unité à équiper",value:true},{label:"Plus tard",value:false}]})) await equipSide(s,G[s].gearFree.length-1); }
      else if(s==="O") await aiEquip(); else if(unitsOf("P").length&&canPay("P",{e:0,p:{[c.dom]:1}},false)){
        const y=await pickOptionP(nm(k),`Équiper ${nm(k)} maintenant ? (coût : 1 Puissance ${DOMLABEL[c.dom]})`,[{label:"Choisir l'unité à équiper",value:true},{label:"Plus tard",value:false}]);
        if(y) await equipP(G.P.gearFree.length-1);
      }
    }
    afterPlayed(s,k); render(); return true;
  }
  // unité
  const cost=costOf(k,s,{free:fromHidden,acc:o.acc,extraF:o.extraF,extra:o.extra});
  if(C[k].preCost&&!C[k].preCost(s,true)) return false;
  if(!(await pay(s,cost,false,nm(k)))) return false;
  if(C[k].preCost&&!(await C[k].preCost(s))) return false;
  takeCard(s,k,o);
  const where=fromHidden?o.bf:(o.at!=null?o.at:(o.ambush!=null?o.ambush:-1));
  log(`${s==="P"?"Tu joues":"L'adversaire joue"} ${nm(k)}${fromHidden?" (révélée depuis la face cachée, gratuite)":o.at!=null?" sur "+G.bfs[o.at].name:o.ambush!=null?" en Ambush sur "+G.bfs[o.ambush].name:o.acc?" avec Accelerate (prête)":""}${where<0&&!o.acc?(s==="P"?" dans ta base":" dans sa base"):""}.`,s);
  await putUnit(s,k,{where,ready:!!o.acc,fromHidden,extraF:o.extraF,extra:o.extra});
  afterPlayed(s,k); checkDeaths(); render();
  if(G.pendingCombat){const pc=G.pendingCombat;G.pendingCombat=null;await beginCombat(pc.b,pc.att);}
  else if(where>=0&&!G.combat) await maybeCombat(where,s);
  return true;
}
// Fenêtre de contre (Defy)
function aiWantsCounter(caster,k,T){
  if(T.some(u=>u.owner==="O")) return true;
  if(G.combat&&["cleave","punch","disc","prep","cri","switch","deathgrip","thrill"].includes(k)) return true;
  return ["arise","sabotage","guards"].includes(k)&&Math.random()<.5;
}
async function counterWindow(caster,k,T){
  const d=ENEMY(caster), S=G[d], c=C[k];
  if(S.hand.includes("o064")&&await XH.windWall(caster,k,T)) return true;
  if(!S.hand.includes("defy")) return false;
  const pw=powerCount(c.p)+T.filter(u=>u.owner!==caster).reduce((a,u)=>a+deflectN(u),0);
  if(c.e>4||pw>1) return false;
  const cost=costOf("defy",d);
  if(!canPay(d,cost,true)) return false;
  if(isRemote(d)){ const y=await chooseOpt(d,{title:"Contrer avec Defy ?",body:`L'adversaire joue <b>${c.name}</b>${T.length?" sur "+T.map(u=>nm(u.k)).join(" et "):""}. ${c.text}`,options:[{label:"Contrer avec Defy",value:true},{label:"Laisser passer",value:false}]}); if(!y||!(await pay(d,cost,true,"Defy"))) return false; }
  else if(d==="O"){ if(!aiWantsCounter(caster,k,T)) return false; aiPay(cost,true,"Defy"); }
  else{
    const y=await pickOptionP("Contrer avec Defy ?",`L'adversaire joue <b>${c.name}</b>${T.length?" sur "+T.map(u=>nm(u.k)).join(" et "):""}. ${c.text}`,[{label:"Contrer avec Defy",value:true},{label:"Laisser passer",value:false}]);
    if(!y||!(await pay("P",cost,true,"Defy"))) return false;
  }
  S.hand.splice(S.hand.indexOf("defy"),1); S.trash.push("defy"); afterPlayed(d,"defy");
  log(`${d==="P"?"Tu contres":"L'adversaire contre"} ${c.name} avec Defy ! Le sort n'a aucun effet.`,d);
  if(d==="O"){toast(`Defy ! L'adversaire contre ${c.name}.`);undoClear("l'adversaire a réagi");}
  return true;
}
// Cacher une carte (Hidden)
async function hideCard(s,k,b,idx){
  if(!(await pay(s,{e:0,p:{A:1}},false,`Hidden (${s==="P"?nm(k):"carte cachée"})`))) return false;
  takeCard(s,k,{from:"hand",idx});
  G.bfs[b].hidden={k,owner:s,turn:G.turnNo}; if(s==="P"&&ST())G.st.hidePlaced++;
  log(s==="P"?`Tu caches ${nm(k)} face cachée sur ${G.bfs[b].name}. Tu pourras la jouer gratuitement en réaction à partir du prochain tour.`:`L'adversaire cache une carte face cachée sur ${G.bfs[b].name} (Hidden).`,s,s==="P"?`L'adversaire cache une carte face cachée sur ${G.bfs[b].name} (Hidden).`:`Tu caches ${nm(k)} face cachée sur ${G.bfs[b].name}. Tu pourras la jouer gratuitement en réaction à partir du prochain tour.`);
  render(); return true;
}
function canFlip(bf,s){return bf.hidden&&bf.hidden.owner===s&&G.turnNo>bf.hidden.turn&&!bf.units.some(u=>u.owner!==s&&u.k==="o018");}
// Équiper (joueur)
async function equipSide(s,i,t){
  const gk=G[s].gearFree[i]; if(!gk) return;
  if(!t) t=await chooseUnit(s,{prompt:`Choisis l'unité qui reçoit ${nm(gk)}.`,filter:u=>u.owner===s,optional:true});
  if(!t||t.owner!==s) return;
  if(!(await pay(s,{e:0,p:{[C[gk].dom]:1}},false,`Équiper ${nm(gk)}`))) return;
  const j=G[s].gearFree.indexOf(gk); G[s].gearFree.splice(j,1);
  t.gear.push({k:gk,turn:G.turnNo}); log(`${s==="P"?"Tu équipes":"L'adversaire équipe"} ${nm(gk)} sur ${nm(t.k)} (+${C[gk].bonus} Might${C[gk].tankGear?", Tank":""}${C[gk].brutal?", +2 ce tour-ci":""}).`,s); render();
}
async function equipP(i){
  const gk=G.P.gearFree[i];
  const t=await pickUnitP(`Choisis l'unité qui reçoit ${nm(gk)}.`,u=>u.owner==="P",true);
  if(!t){render();return;}
  if(!(await pay("P",{e:0,p:{[C[gk].dom]:1}},false,`Équiper ${nm(gk)}`))) return;
  const j=G.P.gearFree.indexOf(gk); G.P.gearFree.splice(j,1);
  t.gear.push({k:gk,turn:G.turnNo}); log(`Tu équipes ${nm(gk)} sur ${nm(t.k)} (+${C[gk].bonus} Might${C[gk].tankGear?", Tank":""}${C[gk].brutal?", +2 ce tour-ci":""}).`,"P"); render();
}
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

// ---------- Contrôle, score ----------
function normCtrl(){
  G.bfs.forEach(bf=>{
    if(!bf.units.length) bf.ctrl=null;
    if(bf.hidden&&bf.ctrl!==bf.hidden.owner){if(bf.hidden.owner==="P"&&ST())G.st.hideLost++;G[bf.hidden.owner].trash.push(bf.hidden.k);log(`${bf.hidden.owner==="O"?"L'adversaire perd":"Tu perds"} le contrôle de ${bf.name} : la carte cachée (${nm(bf.hidden.k)}) part à la défausse.`,"S");bf.hidden=null;}
  });
}
function scoreBF(s,b,how){
  const S=G[s], bf=G.bfs[b];
  if(G.over||S.scored.has(b)) return;
  if(S.score===7&&how==="conquer"){
    const all=G.bfs.every((_,i)=>i===b||S.scored.has(i)); S.scored.add(b); if(!all&&s==="P"&&ST()) G.st.fail8++;
    if(!all){log(`${s==="P"?"Tu conquiers":"L'adversaire conquiert"} ${bf.name}, mais le 8ᵉ point par conquête exige d'avoir marqué sur tous les champs ce tour-ci : ${s==="P"?"tu pioches":"il pioche"} 1 carte à la place.`,s);draw(s);return;}
  }
  S.scored.add(b); S.score++; if(ST()){const t=Math.ceil(G.turnNo/2);if(s==="P"){how==="hold"?G.st.hold++:G.st.conq++;if(G.st.firstScoreTurn==null)G.st.firstScoreTurn=t;}else{how==="hold"?G.st.oHold++:G.st.oConq++;if(G.st.oFirstScoreTurn==null)G.st.oFirstScoreTurn=t;}G.st.maxBehind=Math.max(G.st.maxBehind,G.O.score-G.P.score);} checkWin();
  log(`${s==="P"?"Tu marques":"L'adversaire marque"} 1 point (${how==="hold"?"Hold":"Conquête"} sur ${bf.name}).`,s);
  if(how==="hold"){
    if(bf.key==="startipped"){channelExhausted(s);log(`Startipped Peak : ${s==="P"?"tu canalises":"l'adversaire canalise"} 1 rune épuisée.`,s);}
    if(legendOf(s)==="vex"&&S.legendReady){S.legendReady=false;if(s==="P"&&ST())G.st.legend++;draw(s,true);log(`Légende Vex, Gloomist : ${s==="P"?"tu tiens un champ et pioches":"l'adversaire tient un champ et pioche"} 1.`,s);}
  }
  checkWin();
}
function checkWin(){for(const s of ["P","O"]) if(G[s].score>=8&&!G.over){G.over=true;G.winner=s;}}
async function updateControl(b){
  const bf=G.bfs[b]; const owners=new Set(bf.units.map(u=>u.owner));
  if(owners.size!==1) return;
  const s=[...owners][0]; if(bf.ctrl===s) return;
  bf.ctrl=s; scoreBF(s,b,"conquer");
  await XH.conquer(s,b);
  bf.units.filter(u=>u.owner===s&&u.k==="kaisa").forEach(()=>{draw(s,true);log(`Kai'Sa conquiert : ${s==="P"?"tu pioches":"l'adversaire pioche"} 1 carte.`,s);});
  if(bf.key==="targon"){G[s].targon=true;log("Targon's Peak : 2 runes se redresseront à la fin du tour.",s);}
  if(bf.key==="seat"){const n=G.bfs.filter((x,i)=>i!==b&&x.ctrl===s).length;for(let i=0;i<n;i++)draw(s,true);if(n)log(`Seat of Power : ${s==="P"?"tu pioches":"l'adversaire pioche"} ${n} carte(s).`,s);}
  if(bf.key==="hall"&&!G[s].legendReady&&legendOf(s)&&canPay(s,{e:1,p:{}},false)){
    const y=await chooseOpt(s,{title:"Hall of Legends",body:"Payer 1 énergie pour redresser ta Légende ?",options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});
    if(y&&await pay(s,{e:1,p:{}},false,"Hall of Legends")){G[s].legendReady=true;log("Hall of Legends : la Légende se redresse.",s);}
  }
  if(bf.key==="zaun"&&G[s].hand.length){
    const H=G[s].hand;
    const i=await chooseOpt(s,{title:"Zaun Warrens",body:"Défausse 1 carte, puis pioche 1.",options:H.map((k,j)=>({label:nm(k),value:j})),ai:o=>o.map(x=>x.value).sort((a,b)=>C[H[b]].e-C[H[a]].e)[0]});
    const k=H.splice(i,1)[0]; G[s].trash.push(k); log(`Zaun Warrens : ${s==="P"?"tu défausses "+nm(k):"l'adversaire défausse "+nm(k)} et pioche 1.`,s); draw(s,true);
  }
}

// ---------- Déplacements et combat ----------
async function maybeCombat(b,s){
  const bf=G.bfs[b];
  if(G.combat){render();return;}
  if(bf.units.some(u=>u.owner!==s)&&bf.units.some(u=>u.owner===s)) await beginCombat(b,s);
  else {await updateControl(b);render();}
}
// Pendant le tour de l'IA, on attend la fin du combat ; pendant ton tour, la fenêtre de combat reste ouverte.
async function beginCombat(b,att){const r=await startCombat(b,att); if(G.active==="O") await r.done;}
async function moveUnits(s,units,dest){
  const moved=[];
  for(const u of units){
    const L=locate(u.uid); if(!L) continue;
    if(dest===-1&&(L.bf<0||C[u.k].noBase)) continue;
    if(dest>=0&&L.bf>=0&&(!hasGank(u)||L.bf===dest)) continue;
    if(dest===-1&&L.bf>=0&&G.bfs[L.bf].key==="vilemaw") continue;
    L.arr.splice(L.arr.indexOf(u),1); u.ready=false; u.moves=(u.moves||0)+1; (u.tmp=u.tmp||{}).from=L.bf;
    (dest===-1?G[s].base:G.bfs[dest].units).push(u); moved.push(u);
  }
  if(!moved.length) return;
  log(`${s==="P"?"Tu déplaces":"L'adversaire déplace"} ${moved.map(u=>nm(u.k)).join(", ")} vers ${dest===-1?(s==="P"?"ta base":"sa base"):G.bfs[dest].name}.`,s);
  // Eye of the Herald : quand l'unité équipée se déplace, un jeton Recruit arrive au même endroit
  for(const u of moved) for(const g of u.gear) if(g.k==="eye"){await putUnit(s,"recruit",{where:dest,isCard:false});log(`Eye of the Herald : un jeton Recruit 1 Might arrive ${dest===-1?"en base":"sur "+G.bfs[dest].name}.`,s);}
  await XH.moved(s,moved,dest);
  if(dest<0){render();return;}
  // Irresistible Faefolk : attirer une unité ennemie
  for(const u of moved.filter(x=>x.k==="faefolk")){
    const mineM=G.bfs[dest].units.filter(x=>x.owner===s).reduce((n,x)=>n+might(x,true),0);
    const t=await chooseUnit(s,{prompt:"Irresistible Faefolk : tu peux attirer une unité ennemie sur ce champ (Annuler pour ne rien faire).",filter:x=>x.owner!==s&&bfOf(x)!==dest,optional:true,ai:c=>weakestOf(c.filter(x=>might(x)<mineM))||null});
    if(t){removeUnit(t);G.bfs[dest].units.push(t);log(`Irresistible Faefolk attire ${nm(t.k)} sur ${G.bfs[dest].name} !`,s);}
  }
  await maybeCombat(dest,s);
}
function combatSides(b){const bf=G.bfs[b],a=G.combat?G.combat.att:null;return {att:bf.units.filter(u=>u.owner===a),def:bf.units.filter(u=>u.owner!==a)};}
async function startCombat(b,att){
  let done; const p=new Promise(r=>done=r);
  G.combat={b,att,done,aiActs:0}; G.prio="P"; undoClear("un combat a eu lieu");
  log(`⚔ Combat sur ${G.bfs[b].name} ! ${att==="P"?"Tu attaques.":"L'adversaire attaque."}`,"S");
  render();
  const bf=G.bfs[b], {att:A,def:D}=combatSides(b), dfs=ENEMY(att);
  // déclencheurs d'attaque
  for(const u of A){
    if(u.k==="vi"){const t=await chooseUnit(att,{prompt:"Vi attaque : choisis une unité ennemie ici à étourdir.",filter:x=>x.owner===dfs&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t){stunBy(att,t);log(`Vi attaque : ${nm(t.k)} est étourdie.`,att);}}
    if(u.k==="kennen") await kennenStun(u,att,b);
    if(u.k==="azirS"){const toks=unitsOf(att).filter(x=>C[x.k].token&&bfOf(x)!==b);
      if(toks.length){const y=await chooseOpt(att,{title:"Azir attaque",body:`Déplacer tes ${toks.length} jeton(s) sur ${bf.name} pour qu'ils rejoignent l'attaque ?`,options:[{label:"Oui",value:true},{label:"Non",value:false}],ai:()=>true});
        if(y){toks.forEach(t=>{removeUnit(t);bf.units.push(t);});log(`Azir attaque : ${toks.length} jeton(s) le rejoignent.`,att);}}}
  }
  await XH.attack(att,b,A,D);
  if(bf.key==="fortified"&&D.length){const t=strongestOf(bf.units.filter(x=>x.owner===dfs));if(t){t.mods.push(2);log(`Fortified Position : ${nm(t.k)} gagne Shield 2 (+2 Might en défense).`,dfs);}}
  render(); return {done:p};
}
function sortForDamage(list,mf){return [...list].sort((a,b)=>(hasTank(b)?1:0)-(hasTank(a)?1:0)||(C[a.k].backline?1:0)-(C[b.k].backline?1:0)||(mf(a)-a.dmg)-(mf(b)-b.dmg));}
function assign(dmg,targets,asAtt){
  const mf=u=>Math.max(1,might(u,asAtt));
  const list=sortForDamage(targets,mf);
  for(const t of list){if(dmg<=0)break;const n=Math.max(0,mf(t)-t.dmg);const d=Math.min(n,dmg);t.dmg+=d;dmg-=d;}
  if(dmg>0&&list.length) list[list.length-1].dmg+=dmg;
}
// hyp = {plus, dmg, remove:Set, stun:Set, add:[{owner,m}], swap:[a,b]}
function simulateH(b,hyp){
  hyp=hyp||{}; const att=G.combat.att, bf=G.bfs[b];
  let ent=bf.units.filter(u=>!(hyp.remove&&hyp.remove.has(u.uid))).map(u=>{
    const isA=u.owner===att; let m=might(u,isA); const pl=(hyp.plus&&hyp.plus[u.uid])||0;
    m=pl<0?Math.max(m+pl,Math.min(1,m)):m+pl;
    return {uid:u.uid,owner:u.owner,m,dmg:u.dmg+((hyp.dmg&&hyp.dmg[u.uid])||0),tank:hasTank(u),back:!!C[u.k].backline,stun:u.stun||(hyp.stun&&hyp.stun.has(u.uid))};
  });
  (hyp.add||[]).forEach(a=>ent.push({uid:-1,owner:a.owner,m:a.m,dmg:0,tank:false,back:false,stun:false}));
  if(hyp.swap){const A=ent.find(e=>e.uid===hyp.swap[0]),B=ent.find(e=>e.uid===hyp.swap[1]);if(A&&B){const t=A.m;A.m=B.m;B.m=t;}}
  ent=ent.filter(e=>e.dmg<Math.max(1,e.m));
  const A=ent.filter(e=>e.owner===att), D=ent.filter(e=>e.owner!==att);
  const sum=l=>l.reduce((s,e)=>s+(e.stun?0:e.m),0);
  const kill=(dmg,l)=>{let n=0;[...l].sort((x,y)=>(y.tank?1:0)-(x.tank?1:0)||(x.back?1:0)-(y.back?1:0)||(x.m-x.dmg)-(y.m-y.dmg)).forEach(e=>{const nd=Math.max(1,e.m)-e.dmg;if(dmg>=nd){dmg-=nd;n++;}else dmg=0;});return n;};
  return {attAlive:A.length-kill(sum(D),A),defAlive:D.length-kill(sum(A),D)};
}
function goodFor(s,sim){return G.combat.att===s?(sim.defAlive===0&&sim.attAlive>0):(sim.defAlive>0);}
// Candidats de réaction de l'IA pendant un combat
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
  const rb=legendOf("O")==="rengar"?1:0, camp=bf.key==="warcamp"?1:0;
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
async function onResolveClick(){
  if(!G.combat||G.busy) return;
  G.busy=true; render();
  try{
    const {att,def}=combatSides(G.combat.b);
    if(NET.on){
      if(att.length&&def.length&&G.combat.aiActs<8){
        G.prio="O"; render();
        const acted=await remoteWindow();
        if(acted&&G.combat){G.combat.aiActs++;G.prio="P";toast("Ton ami a réagi ! Tu peux répondre, puis repasser la main.");G.busy=false;render();return;}
      }
      G.busy=false; if(G.combat) await resolveCombat(); return;
    }
    if(att.length&&def.length&&G.combat.aiActs<4){
      if(await aiCombatResponse()){if(G.combat){G.combat.aiActs++;toast("L'adversaire a réagi ! Tu peux répondre, puis repasser la main.");}G.busy=false;render();return;}
    }
    G.busy=false; if(G.combat) await resolveCombat();
  } finally {G.busy=false;render();}
}
async function resolveCombat(){
  const C0=G.combat,b=C0.b,bf=G.bfs[b];
  const {att,def}=combatSides(b);
  if(att.length&&def.length){
    const aSum=att.reduce((s,u)=>s+(u.stun?0:might(u,true)),0), dSum=def.reduce((s,u)=>s+(u.stun?0:might(u,false)),0);
    log(`Combat : attaquants ${aSum} Might contre défenseurs ${dSum} Might.`,"S");
    assign(aSum,def,false); assign(dSum,att,true); checkDeaths();
  }
  bf.units.forEach(u=>u.dmg=0);
  const {att:a2,def:d2}=combatSides(b);
  if(ST()){const pa=C0.att==="P",before=[...att,...def],after=new Set([...a2,...d2]);
    before.filter(u=>!after.has(u)&&!C[u.k].token).forEach(u=>{u.owner==="P"?G.st.lost++:G.st.killed++;});
    if(pa){G.st.att++;if(a2.length&&!d2.length)G.st.attWon++;else if(!a2.length)G.st.attLost++;else G.st.attBounce++;}
    else if(def.length){G.st.def++;if(d2.length&&!a2.length)G.st.defWon++;else if(!d2.length)G.st.defLost++;}}
  G.combat=null; G.prio=G.active;
  if(a2.length&&d2.length){a2.forEach(u=>{bf.units.splice(bf.units.indexOf(u),1);G[u.owner].base.push(u);});log("Les deux camps survivent : les attaquants retournent dans leur base.","S");}
  else if(a2.length) await updateControl(b);
  else if(d2.length&&bf.ctrl!==d2[0].owner) bf.ctrl=d2[0].owner;
  bf.units.filter(u=>u.k==="nidalee").forEach(u=>{draw(u.owner,true);log(`Nidalee gagne le combat : ${u.owner==="P"?"tu pioches":"l'adversaire pioche"} 1.`,u.owner);});
  render(); C0.done();
}

// ---------- Tours ----------
async function startTurn(s){
  if(G.over){render();return;}
  G.active=s; G.turnNo++; const S=G[s]; undoClear(); G.undoWhy=null;
  G.P.scored.clear(); G.O.scored.clear(); G.P.played=0; G.O.played=0; G.sel.clear();
  log(`— Tour ${Math.ceil(G.turnNo/2)} : ${s==="P"?"à toi":"à l'adversaire"} —`,"S");
  G.phase="A"; S.runes.forEach(r=>r.ready=true);
  unitsOf(s).forEach(u=>{if(!u.ready&&u.k==="irelia")u.mods.push(1);u.ready=true;});
  S.legendReady=true; S.playedGear=false; S.heronUsed=false;
  render(); await wait(300);
  G.phase="B";
  unitsOf(s).filter(u=>C[u.k].temporary).forEach(u=>{removeUnit(u);log("Le Sprite temporaire disparaît.","S");});
  await XH.beginning(s);
  unitsOf(s).filter(u=>u.k==="mundo").forEach(()=>{const n=Math.min(3,S.trash.length);S.deck.push(...S.trash.splice(0,n));log(`Dr. Mundo recycle ${n} carte(s) de la défausse.`,s);});
  normCtrl();
  for(let i=0;i<G.bfs.length;i++){const bf=G.bfs[i];if(bf.ctrl===s&&bf.units.some(u=>u.owner===s)){scoreBF(s,i,"hold");if(!G.over)await XH.hold(s,i);}}
  if(G.over){render();return;}
  render(); await wait(300);
  G.phase="C";
  const n=(S.turns===0&&G.first!==s)?3:2;
  for(let i=0;i<n&&S.runeDeck.length;i++) S.runes.push({dom:S.runeDeck.shift(),ready:true});
  log(`${s==="P"?"Tu canalises":"L'adversaire canalise"} ${n} runes.`,s);
  render(); await wait(300);
  G.phase="D"; draw(s); S.turns++;
  if(G.over){render();return;}
  render(); await wait(200);
  G.phase="action"; G.prio=s; render();
  if(s==="O") await (NET.on?remoteTurn():runAI());
}
function endTurn(s){
  XH.endTurn(s);
  allUnits().forEach(u=>{u.dmg=0;u.mods=[];u.assault=0;u.stun=false;u.noMove=false;u.tmp={};u.moves=0;});
  G.decree=false;G.noSpellDmg=false;G.spellBonus=0;["P","O"].forEach(x=>Object.assign(G[x],{discarded:false,spellDisc:0,unitsReady:false,enemyDied:false,buffBonus:false,friendDied:false,nextReady:false}));
  ["P","O"].forEach(x=>{G[x].pool=emptyPool();});
  ["P","O"].forEach(x=>{if(G[x].targon){let k=0;G[x].runes.forEach(r=>{if(!r.ready&&k<2){r.ready=true;k++;}});G[x].targon=false;log(`Targon's Peak : 2 runes ${x==="P"?"à toi":"adverses"} se redressent.`,x);}});
}
function recordEndTurnP(){
  const st=G.st,P=G.P,t=Math.ceil(G.turnNo/2); st.turns++;
  const ready=P.runes.filter(r=>r.ready).length;
  const missed=P.hand.filter((k,i)=>(C[k].type==="gear"||(C[k].type==="unit"&&!C[k].ambush))&&playOptionsP(k,{from:"hand",idx:i}).some(o=>o.label.startsWith("Jouer")));
  if(P.champ&&playOptionsP(P.champ,{from:"champ"}).some(o=>o.label.startsWith("Jouer"))) missed.push(P.champ);
  if(missed.length) st.missedUnits.push({t,cards:missed.map(nm)});
  else if(ready>=3) st.idleRunes.push({t,n:ready});
  const idle=P.base.filter(u=>u.ready&&!u.noMove);
  if(idle.length&&G.bfs.some(bf=>bf.ctrl!=="P")) st.idleBase.push({t,cards:idle.map(u=>nm(u.k))});
  if(!G.bfs.some(bf=>bf.ctrl==="P")&&t>=2) st.noBF++;
  if(P.hand.length>=7) st.bigHand++;
  if(legendOf("P")==="azir"&&P.legendReady&&P.gearFree.length===0&&P.playedGear) st.azirMissed++;
  st.scoreLine.push([t,P.score,G.O.score]);
}
function reviewHTML(){
  const st=G.st,P=G.P,O=G.O,D=DECKS[P.deckKey],won=G.winner==="P";
  const good=[],bad=[],tips=[];
  const pl=(n,w)=>`${n} ${w}${n>1?"s":""}`;
  const turnsList=a=>a.slice(0,4).map(x=>"T"+x.t).join(", ")+(a.length>4?"…":"");
  // Points
  if(st.hold>=2) good.push(`Tu as marqué ${pl(st.hold,"point")} en <b>tenant</b> tes champs (Hold) : c'est la source de points la plus régulière.`);
  if(st.conq>=3) good.push(`${pl(st.conq,"conquête")} : tu as su mettre la pression sur les champs adverses.`);
  if(st.hold+st.conq<=2&&!won) bad.push(`Tu n'as marqué que ${pl(st.hold+st.conq,"point")} sur les champs de bataille. Envoie tes unités sur les champs plus tôt : une unité en base ne rapporte rien.`);
  if(st.oHold>=3) bad.push(`L'adversaire a marqué ${pl(st.oHold,"point")} en <b>tenant</b> ses champs sans être dérangé. Conteste ses champs (même avec une petite unité) pour l'empêcher de marquer à chaque début de tour.`);
  if(st.firstScoreTurn!=null&&st.oFirstScoreTurn!=null&&st.firstScoreTurn<st.oFirstScoreTurn) good.push(`Tu as marqué en premier (tour ${st.firstScoreTurn}) : bon départ.`);
  else if(st.oFirstScoreTurn!=null&&(st.firstScoreTurn==null||st.firstScoreTurn>st.oFirstScoreTurn+1)) bad.push(`L'adversaire a marqué dès le tour ${st.oFirstScoreTurn}, toi ${st.firstScoreTurn==null?"jamais":"au tour "+st.firstScoreTurn}. Pose des unités et occupe un champ dès les premiers tours.`);
  if(st.fail8) bad.push(`À 7 points, tu as conquis un champ sans avoir marqué sur <b>tous</b> les champs ce tour-là : pas de 8ᵉ point, juste une pioche. Pour finir, tiens un champ en début de tour, ou conquiers les deux champs le même tour.`);
  // Ressources
  if(st.missedUnits.length) bad.push(`Tu as fini ${pl(st.missedUnits.length,"tour")} (${turnsList(st.missedUnits)}) avec une unité ou un équipement jouable encore en main (par exemple ${[...new Set(st.missedUnits.flatMap(x=>x.cards))].slice(0,3).join(", ")}). Une unité en main ne fait rien : pose-la, sauf si tu gardes volontairement l'énergie pour une réaction.`);
  else if(st.turns>=3) good.push("Tu as bien utilisé ton énergie : tu n'as jamais fini un tour avec une unité jouable en main.");
  if(st.idleRunes.length>=2) tips.push(`${pl(st.idleRunes.length,"tour")} terminé(s) avec 3 runes ou plus non utilisées (${turnsList(st.idleRunes)}). Si c'était pour garder un sort de réaction, très bien ; sinon c'est du tempo perdu.`);
  if(st.idleBase.length>=2) bad.push(`Tes unités prêtes sont restées en base à la fin de ${pl(st.idleBase.length,"tour")} (${turnsList(st.idleBase)}) alors qu'un champ n'était pas à toi. Déplace-les pour conquérir ou contester.`);
  if(st.noBF>=3) bad.push(`Pendant ${pl(st.noBF,"tour")}, tu ne contrôlais aucun champ de bataille. Sans champ, pas de Hold, et l'adversaire marque tranquillement.`);
  if(st.bigHand>=2) tips.push("Tu as souvent fini avec 7 cartes ou plus en main : tu peux te permettre de jouer plus agressivement.");
  // Combats
  if(st.att){
    if(st.attWon>=Math.max(1,st.att*0.6)) good.push(`Attaques réussies : ${st.attWon} sur ${st.att}. Tu choisis bien tes combats.`);
    if(st.attLost>=2&&st.attLost>=st.att*0.4) bad.push(`${pl(st.attLost,"attaque")} sur ${st.att} se sont soldées par la mort de tous tes attaquants. Avant d'attaquer, compare les Might et pense aux réactions adverses (sorts, Ambush, cartes cachées).`);
  } else if(st.turns>=4) bad.push("Tu n'as jamais attaqué. Les conquêtes rapportent des points et empêchent l'adversaire de tenir ses champs.");
  if(st.def>=2){ if(st.defWon>=st.def*0.6) good.push(`Défense solide : tu as repoussé ${st.defWon} attaque(s) sur ${st.def}.`); else if(st.defLost>=2) bad.push(`Tu as perdu ${st.defLost} défense(s) sur ${st.def}. Garde un sort de réaction ou une unité Ambush pour défendre tes champs.`);}
  if(st.killed>st.lost+2) good.push(`Échanges favorables : ${st.killed} unités adverses détruites contre ${st.lost} pour toi.`);
  else if(st.lost>st.killed+2) bad.push(`Échanges défavorables : ${st.lost} de tes unités détruites contre ${st.killed} adverses. Évite d'envoyer des petites unités seules face à plus fort.`);
  if(st.react>=2) good.push(`Tu as joué ${pl(st.react,"sort")} pendant les combats : bonne utilisation des réactions.`);
  if(st.ambush) good.push(`${st.ambush} unité${st.ambush>1?"s":""} jouée${st.ambush>1?"s":""} en Ambush : l'effet de surprise est la force de ce type d'unité.`);
  // Légende / Hidden
  const lg=legendOf("P");
  if(lg&&lg!=="rengar"){ if(st.legend>=Math.max(2,st.turns*0.4)) good.push(`Légende utilisée ${st.legend} fois : tu en tires bien profit.`);
    else if(st.turns>=4) bad.push(`${st.legend?`Légende utilisée seulement ${st.legend} fois en ${st.turns} tours.`:`Tu n'as jamais profité de ta Légende en ${st.turns} tours.`} ${lg==="kaisa"?"Elle paie la Puissance d'un sort par tour : pense au bouton Légende dans la fenêtre de paiement.":lg==="azir"?"Après avoir joué un équipement, active-la (1 énergie) pour créer un Sand Soldier.":lg==="rengar"?"Elle donne +1 Might à chaque unité jouée.":"Elle te fait piocher quand tu tiens un champ : garde des unités sur tes champs."}`);}
  if(st.hidePlaced){ if(st.hideFlip) good.push(`Cartes cachées : ${st.hidePlaced} posée(s), ${st.hideFlip} révélée(s) au bon moment.`);
    if(st.hideLost) bad.push(`${pl(st.hideLost,"carte cachée")} perdue(s) parce que tu as perdu le contrôle du champ. Ne cache une carte que sur un champ que tu peux garder.`);}
  else if(Object.keys(D.list).some(k=>C[k].hidden)&&st.turns>=4) tips.push("Ton deck a des cartes Hidden et tu n'en as caché aucune : pour 1 Puissance, elles deviennent gratuites et jouables en réaction au tour suivant.");
  if(st.burn) bad.push(`Tu as vidé ton deck ${pl(st.burn,"fois")} : 1 point offert à l'adversaire à chaque fois.`);
  if(st.maxBehind>=3&&won) good.push(`Belle remontée : tu as été mené de ${st.maxBehind} points avant de gagner.`);
  if(!good.length) good.push("Tu as terminé la partie : chaque game fait progresser ! Rejoue le même matchup pour appliquer les conseils ci-dessous.");
  if(!bad.length) bad.push("Rien de grave à signaler : continue comme ça, et essaie un matchup plus difficile.");
  const deckTip=(D.howTo||[]).slice(0,2), vsTip=(DECKS[O.deckKey].vs||[]).slice(0,2);
  const line=st.scoreLine.map(([t,p,o])=>`<span class="pill">T${t} : ${p}-${o}</span>`).join(" ");
  const li=a=>a.map(x=>`<li>${x}</li>`).join("");
  return `<div class="review">
   <p class="sum">Stats : ${st.turns} tours · ${st.hold} Hold + ${st.conq} conquêtes · attaques ${st.attWon}/${st.att} gagnées · défenses ${st.defWon}/${st.def} · unités détruites ${st.killed} / perdues ${st.lost} ${legendOf("P")&&legendOf("P")!=="rengar"?` · Légende ×${st.legend}`:""}${st.hidePlaced?` · Hidden ${st.hideFlip}/${st.hidePlaced}`:""}</p>
   <h3>✅ Ce que tu as bien fait</h3><ul>${li(good)}</ul>
   <h3>⚠️ À améliorer</h3><ul>${li(bad)}</ul>
   ${tips.length?`<h3>💡 Petits conseils</h3><ul>${li(tips)}</ul>`:""}
   ${deckTip.length?`<h3>Rappels pour ${D.title}</h3><ul>${li(deckTip)}</ul>`:""}
   ${vsTip.length?`<h3>Face à ${DECKS[O.deckKey].title}</h3><ul>${li(vsTip)}</ul>`:""}
   <details><summary>Évolution du score (fin de tes tours)</summary><p>${line||"—"}</p></details></div>`;
}
async function playerEndTurn(){
  if(G.active!=="P"||G.phase!=="action"||G.combat||G.choose||G.pay||G.busy||G.over) return;
  recordEndTurnP();
  endTurn("P"); G.phase="end"; render(); await wait(250);
  await startTurn("O");
}

// ---------- IA ----------
const REACT_KEYS=["defy","disc","prep","punch","backoff","switch","star2","rebuke","blade","deathgrip","challenge","thrill","cri","coup","smoke","stupefy","hextech","seeker","cleave","inferna","grim","nidalee","vi","rengarTH"];
function aiReserve(){const O=G.O;return (O.runes.length>=4&&O.hand.some(k=>REACT_KEYS.includes(k)))?2:0;}
const readyE = s => G[s].runes.filter(r=>r.ready).length;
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
  let acted=true, guard=0;
  while(acted&&!G.over&&guard++<12){
    acted=false;
    for(const k of [...new Set(O.hand)]){
      const f=FX[k]; if(!f||!f.aiMain&&k!=="sabotage") continue;
      if(C[k].speed==="counter") continue;
      let T=null;
      if(k==="sabotage"){if(!G.P.hand.some(x=>C[x].type!=="unit"))continue;T=[];}
      else T=f.aiMain("O");
      if(!T) continue;
      const cost=spellCost("O",k,T,{}); if(!canPay("O",cost,true)) continue;
      await playCard("O",k,{from:"hand",T}); acted=true; await step(); break;
    }
  }
  // Développement
  let placed=true; guard=0;
  while(placed&&!G.over&&guard++<20){
    placed=false;
    const reserve=aiReserve(), en=readyE("O");
    const cands=O.hand.filter(k=>C[k].type==="unit").concat(O.champ&&!O.hand.includes(O.champ)?[O.champ]:[]).sort((a,b)=>C[b].e-C[a].e);
    if(O.hand.includes("arise")&&sideEquipCount("O")>=3&&canPay("O",costOf("arise","O"),true)){await playCard("O","arise",{from:"hand"});placed=true;await step();continue;}
    for(const k of cands){
      if(k==="pyke"&&G.bfs.some(x=>x.ctrl==="O"&&!x.hidden)&&O.hand.filter(x=>x==="pyke").length<2) continue;
      if((k==="darius"||k==="hopeful")&&O.played===0&&cands.some(x=>x!==k&&C[x].e<=2)) continue;
      const from=O.hand.includes(k)?"hand":"champ";
      const base=costOf(k,"O");
      if(base.e>en-reserve||!canPay("O",base,false)) continue;
      let acc=false, extraF=false;
      if(C[k].acc&&canPay("O",costOf(k,"O",{acc:true}),false)&&costOf(k,"O",{acc:true}).e<=en-reserve) acc=true;
      if(k==="pyke"&&canPay("O",costOf(k,"O",{extraF:true}),false)) extraF=true;
      await playCard("O",k,{from,acc,extraF}); placed=true; await step(); break;
    }
    if(placed) continue;
    for(const k of O.hand.filter(x=>C[x].type==="gear")){
      const viaLegend=legendOf("O")==="azir"&&O.legendReady&&readyE("O")-reserve>=C[k].e+1;
      if(C[k].e<=readyE("O")-reserve&&(unitsOf("O").length||viaLegend)&&canPay("O",costOf(k,"O"),false)){await playCard("O",k,{from:"hand"});placed=true;await step();break;}
    }
    if(placed) continue;
    if(O.hand.includes("guards")&&canPay("O",costOf("guards","O"),true)&&C.guards.e<=readyE("O")-reserve&&!G.bfs.some(x=>x.ctrl==="O"&&!x.hidden)){await playCard("O","guards",{from:"hand"});placed=true;await step();continue;}
    if(legendOf("O")==="azir"&&O.playedGear&&O.legendReady&&canPay("O",{e:1,p:{}},false)){aiPay({e:1,p:{}},false,"Légende Azir");O.legendReady=false;await putUnit("O","sand",{isCard:false});log("Légende Azir : un Sand Soldier 2 Might arrive dans sa base.","O");placed=true;await step();continue;}
    if(O.gearFree.length&&unitsOf("O").length){const before=O.gearFree.length;await aiEquip();if(O.gearFree.length<before){placed=true;await step();}}
  }
  const paws=unitsOf("O").find(u=>u.k==="paws"&&!u.emp);
  if(paws&&canPay("O",{e:7,p:{}},false)&&readyE("O")>=7){aiPay({e:7,p:{}},false,"Empower");paws.emp=7;log("Steel Paws est Empowered : +7 Might.","O");await step();}
  await XH.aiTurn();
  // Déplacements et attaques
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
  // Cacher des cartes en fin de tour
  for(let b=0;b<G.bfs.length&&!G.over;b++){
    normCtrl(); const bf=G.bfs[b];
    if(bf.ctrl!=="O"||bf.hidden||!canPay("O",{e:0,p:{A:1}},false)) continue;
    const k=HIDE_PRIO.find(x=>O.hand.includes(x)&&C[x].hidden); if(!k) break;
    await hideCard("O",k,b); await step();
  }
  if(G.over){render();return;}
  endTurn("O"); G.phase="end"; render(); await wait(250);
  await startTurn("P");
}

// ---------- Actions du joueur (interface) ----------
function mainOK(s="P"){return G.active===s&&G.phase==="action"&&!G.combat&&!G.over&&(!NET.on||G.prio===s);}
function reactOK(s="P"){return !G.over&&G.phase!=="mulligan"&&(!NET.on||G.prio===s)&&((G.active===s&&G.phase==="action")||!!G.combat);}
function costLabel(c){return `${c.e} énergie${Object.entries(c.p).filter(([,n])=>n>0).map(([d,n])=>` + ${n} ${DOMLABEL[d]}`).join("")}`;}
function playOptionsP(k,src){return playOptionsS("P",k,src);}
function playOptionsS(s,k,src){
  const c=C[k], opts=[], S=G[s];
  const okCost=(cost,isSpell)=>canPay(s,cost,isSpell);
  if(c.type==="unit"){
    if(mainOK(s)){
      const b=costOf(k,s); if(okCost(b,false)) opts.push({label:`Jouer dans ta base (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});
      if(c.acc){const a=costOf(k,s,{acc:true}); if(okCost(a,false)) opts.push({label:`Jouer prête avec Accelerate (${costLabel(a)})`,go:()=>playCard(s,k,{...src,acc:true})});}
      if(k==="pyke"){const a=costOf(k,s,{extraF:true}); if(okCost(a,false)) opts.push({label:`Payer 1 Fury de plus : prêt avec +2 Might (${costLabel(a)})`,go:()=>playCard(s,k,{...src,extraF:true})});}
    }
    XH.unitOptions(s,k,src,opts,okCost);
    if(c.ambush&&reactOK(s)){
      const b=costOf(k,s);
      G.bfs.forEach((bf,i)=>{if((bf.units.some(u=>u.owner===s)||(c.anyAmbush&&bf.units.some(u=>u.owner===ENEMY(s))))&&okCost(b,false)) opts.push({label:`Ambush : jouer sur ${bf.name} (${costLabel(b)})`,go:()=>playCard(s,k,{...src,ambush:i})});});
    }
  } else if(c.type==="gear"){
    if(mainOK(s)){const b=costOf(k,s); if(okCost(b,false)) opts.push({label:`Jouer (${costLabel(b)}), il arrive dans ta base`,go:()=>playCard(s,k,{...src})});}
  } else if(c.speed!=="counter"){
    const ok=c.speed==="normal"?mainOK(s):reactOK(s);
    if(ok&&hasTargets(k,s,{})){const b=costOf(k,s); if(okCost(b,true)) opts.push({label:`Lancer (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
  }
  if(c.hidden&&mainOK(s)&&src.from!=="hidden"&&canPay(s,{e:0,p:{A:1}},false))
    G.bfs.forEach((bf,i)=>{if(bf.ctrl===s&&!bf.hidden) opts.push({label:`Cacher face cachée sur ${bf.name} (1 Puissance de n'importe quelle couleur)`,go:()=>hideCard(s,k,i,src.idx)});});
  return opts;
}
function whyNot(k){
  const c=C[k];
  if(c.speed==="counter") return "Defy se joue quand l'adversaire lance un sort : une fenêtre te le proposera.";
  if(G.active!=="P"&&!G.combat) return "C'est le tour adverse : tu pourras réagir pendant ses combats.";
  if(c.type!=="spell"||c.speed==="normal") return G.combat?"Pendant un combat, seuls les sorts Action/Réaction et les unités Ambush se jouent.":"Pas assez de runes pour jouer cette carte.";
  if(!hasTargets(k,"P",{})) return "Aucune cible valide pour ce sort.";
  return "Pas assez de runes pour jouer cette carte.";
}
// ---------- Retour en arrière (annuler) ----------
let UNDO=[], UNDO_EPOCH=0;
const stateSig=()=>JSON.stringify(G,(k,v)=>v instanceof Set?[...v]:(k==="busy"||k==="sel"?undefined:v));
function undoClear(why){if(UNDO.length&&why)G.undoWhy=why;UNDO=[];UNDO_EPOCH++;}
function canUndo(){return !NET.on&&UNDO.length>0&&mainOK()&&!G.busy&&!G.choose&&!G.pay;}
function undoP(){
  if(!canUndo()) return;
  const snap=UNDO.pop(); const keepLog=G.log.length;
  G=structuredClone(snap.g); G.busy=false; G.sel=new Set();
  toast(`↶ Action annulée : ${snap.label}`); render();
}
async function runP(fn,label){
  if(G.busy)return;
  const undoable=!NET.on&&mainOK()&&!G.over;
  let snap=null,sig=null,ep=UNDO_EPOCH;
  if(undoable){const g=structuredClone({...G,busy:false,sel:new Set()});snap={g,label:label||"dernière action"};sig=stateSig();}
  G.busy=true;render();
  try{await fn();}finally{
    G.busy=false;
    if(snap&&ep===UNDO_EPOCH&&!G.over&&!G.combat&&stateSig()!==sig){UNDO.push(snap);if(UNDO.length>30)UNDO.shift();}
    render();}
}
async function clickCard(idx,fromChamp){
  if(G.choose||G.pay||G.busy) return;
  const k=fromChamp?G.P.champ:G.P.hand[idx];
  const opts=playOptionsP(k,fromChamp?{from:"champ"}:{from:"hand",idx});
  if(!opts.length){toast(whyNot(k));return;}
  if(opts.length===1){runP(opts[0].go,`${nm(k)} — ${opts[0].label}`);return;}
  const i=await pickOptionP(nm(k),C[k].text,opts.map((o,j)=>({label:o.label,value:j})).concat([{label:"Annuler",value:-1}]));
  if(i>=0) runP(opts[i].go,`${nm(k)} — ${opts[i].label}`);
}
async function clickHidden(b){
  const bf=G.bfs[b]; if(G.choose||G.pay||G.busy) return;
  if(!canFlip(bf,"P")){toast("Carte posée ce tour-ci : tu pourras la jouer à partir du prochain tour.");return;}
  if(!reactOK()){toast("Tu peux la jouer pendant ton tour ou pendant un combat.");return;}
  const k=bf.hidden.k, c=C[k];
  if(c.type==="spell"&&FX[k].tg&&!hasTargets(k,"P",{bf:b})){toast("Aucune cible valide sur ce champ pour cette carte.");return;}
  let extraF=false;
  if(k==="pyke"&&canPay("P",{e:0,p:{F:1}},false)) extraF=await pickOptionP("Pyke",`Payer 1 Fury de plus pour qu'il arrive prêt avec +2 Might ?`,[{label:"Oui",value:true},{label:"Non",value:false}]);
  runP(()=>playCard("P",k,{from:"hidden",bf:b,extraF}));
}
function clickUnit(uid){
  const L=locate(uid); if(!L) return; const u=L.u;
  if(G.choose&&G.choose.kind==="unit"){if(G.choose.filter(u)){const r=G.choose.res;G.choose=null;r(u);render();}else toast("Cette unité n'est pas une cible valide (les cibles valides sont entourées en rouge).");return;}
  if(G.pay||G.busy) return;
  if(u.owner!=="P"){toast(`${nm(u.k)} : ${might(u)} Might${u.gear.length?` (avec ${u.gear.map(g=>nm(g.k)).join(", ")})`:""}. ${C[u.k].text}`);return;}
  if(!mainOK()){toast("Tu ne peux déplacer tes unités que pendant ton tour, hors combat.");return;}
  if(u.noMove){toast("Étourdie par Vex : cette unité ne peut pas bouger ce tour-ci.");return;}
  if(!u.ready){toast("Cette unité est épuisée : elle ne peut pas bouger ce tour-ci.");return;}
  if(G.sel.has(uid)) G.sel.delete(uid); else G.sel.add(uid);
  render();
}
function moveSelP(dest){
  const units=[...G.sel].map(id=>locate(id)).filter(Boolean).map(L=>L.u); G.sel.clear();
  runP(()=>moveUnits("P",units,dest),`déplacement de ${units.map(u=>nm(u.k)).join(", ")}`);
}
async function activateAzir(){
  if(!(legendOf("P")==="azir"&&G.P.legendReady&&G.P.playedGear&&mainOK())) return;
  runP(async()=>{if(!(await pay("P",{e:1,p:{}},false,"Légende Azir")))return;G.P.legendReady=false;G.st.legend++;await putUnit("P","sand",{isCard:false});log("Légende Azir : un Sand Soldier 2 Might arrive dans ta base.","P");});
}
async function empowerP(uid){
  const u=allUnits().find(x=>x.uid===uid); if(!u||u.emp||!mainOK()) return;
  runP(async()=>{if(!(await pay("P",{e:7,p:{}},false,"Empower 7")))return;u.emp=7;log("Steel Paws est Empowered : +7 Might.","P");});
}

// ---------- Mulligan, fenêtres ----------
function openModal(h){$("mbox").innerHTML=h;$("modal").classList.add("show");}
function closeModal(){$("modal").classList.remove("show");}
let mullPick=new Set();
function showMulligan(){
  mullPick=new Set();
  const draw_=()=>{
    $("mbox").innerHTML=`<h2>Ta main de départ</h2><p>Toi : <b>${DECKS[G.P.deckKey].title}</b> · Adversaire : <b>${DECKS[G.O.deckKey].title}</b>. Clique jusqu'à <b>2 cartes</b> à renvoyer sous ton deck (tu en repioches autant). Conseil : garde les cartes peu chères.</p>
    <div class="hand">${G.P.hand.map((k,i)=>cardHTML(k,`data-m="${i}"`,mullPick.has(i)?"pick":"")).join("")}</div>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="mok">${mullPick.size?`Changer ${mullPick.size} carte(s)`:"Garder cette main"}</button></div>`;
    document.querySelectorAll("[data-m]").forEach(el=>el.onclick=()=>{const i=+el.dataset.m;if(mullPick.has(i))mullPick.delete(i);else if(mullPick.size<2)mullPick.add(i);draw_();});
    $("mok").onclick=()=>{
      const out=[...mullPick].sort((a,b)=>b-a).map(i=>G.P.hand.splice(i,1)[0]);
      out.forEach(()=>draw("P",true)); G.P.deck.push(...out);
      log(out.length?`Mulligan : tu renvoies ${out.map(nm).join(", ")}.`:"Tu gardes ta main.","P",out.length?`Mulligan : l'adversaire renvoie ${out.length} carte(s).`:"L'adversaire garde sa main.");
      closeModal();
      if(NET.on){remoteMulligan().then(()=>startTurn(G.first));return;}
      const oo=[];for(let i=G.O.hand.length-1;i>=0&&oo.length<2;i--) if(C[G.O.hand[i]].e>=5) oo.push(G.O.hand.splice(i,1)[0]);
      oo.forEach(()=>draw("O",true)); G.O.deck.push(...oo);
      startTurn(G.first);
    };
  };
  openModal(""); draw_();
}
function showDecklist(dk,mine){
  const D=DECKS[dk];
  const groups={unit:"Unités",gear:"Équipements",spell:"Sorts"};
  const rows=t=>Object.entries(D.list).filter(([k])=>C[k].type===t).map(([k,n])=>`<tr><td class="num">${n}</td><td><b>${nm(k)}</b>${C[k].approx?' <span class="approx">approx.</span>':""}<br><span class="tx">${C[k].text}</span></td><td class="num">${C[k].e}${powerCount(C[k].p)?" + "+Object.entries(C[k].p).map(([d,x])=>x+" "+DOMLABEL[d]).join(" "):""}</td><td class="num">${C[k].might??(C[k].bonus!=null?"+"+C[k].bonus:"")}</td></tr>`).join("");
  openModal(`<h2>${mine?"Ton deck : ":""}${D.title}</h2>
  <p><b>Légende :</b> ${D.legendName}. ${D.legendText}</p>
  ${D.champ?`<p><b>Champion choisi :</b> ${nm(D.champ)}. ${C[D.champ].text}</p>`:""}
  <p><b>Champs de bataille :</b> ${D.bfs.map(b=>`${BFS[b].name} (${BFS[b].eff})`).join(" · ")}</p>
  ${D.removed?`<p class="runekey">${D.removed}</p>`:""}${D.source?`<p class="runekey">${D.source} Coûts (énergie + Puissance) et Might vérifiés sur riftboundfrance.fr ; seuls les bonus des équipements marqués « approx. » et quelques effets complexes sont simplifiés.</p>`:""}
  <p class="runekey"><b>Hidden :</b> pendant ton tour, paie 1 Puissance pour poser une carte Hidden face cachée sur un champ de bataille que tu contrôles (une seule par champ). À partir du tour suivant, joue-la gratuitement en réaction : une unité arrive sur ce champ, et les effets ne visent que ce champ. Si tu perds le contrôle du champ, la carte part à la défausse.</p>
  ${D.howTo.length?`<h3>Comment jouer ce deck</h3><ul>${D.howTo.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}
  <h3>Comment le battre</h3><ul>${D.vs.map(t=>`<li>${t}</li>`).join("")}</ul>
  ${Object.entries(groups).map(([t,l])=>rows(t)?`<h3>${l}</h3><table class="dl"><thead><tr><th>Nb</th><th>Carte</th><th>Coût</th><th>Might</th></tr></thead><tbody>${rows(t)}</tbody></table>`:"").join("")}
  <button class="btn primary" id="dlclose" style="margin-top:10px">Fermer</button>`);
  $("dlclose").onclick=closeModal;
}

// ---------- Conseils ----------
function hints(){
  const h=[], P=G.P, O=G.O, pd=G.P.deckKey;
  if(G.over) return [G.winner==="P"?"Victoire ! Clique « Nouvelle partie » pour rejouer ou changer de decks.":"Défaite. Regarde la decklist adverse pour anticiper ses réactions."];
  if(G.phase==="mulligan") return ["Choisis ta main de départ."];
  if(G.choose) return [G.choose.prompt];
  if(G.combat){
    const sim=simulateH(G.combat.b), meAtt=G.combat.att==="P";
    h.push(meAtt?(sim.defAlive===0&&sim.attAlive>0?"Avec les Might actuelles, tu gagnes ce combat et tu conquiers le champ.":"Pour l'instant tu ne tues pas tous les défenseurs : un sort ou une unité en Ambush peut changer l'issue."):(sim.defAlive>0?"Pour l'instant tu tiens le champ.":"Tu perds ce combat si tu ne fais rien : joue un sort de réaction, une unité en Ambush ou ta carte cachée."));
    if(canFlip(G.bfs[G.combat.b],"O")) h.push("Attention : l'adversaire a une carte cachée sur ce champ, il peut la jouer gratuitement.");
    if(canFlip(G.bfs[G.combat.b],"P")) h.push("Tu as une carte cachée sur ce champ : clique-la pour la jouer gratuitement.");
    if(O.hand.length&&G.O.deckKey!=="train") h.push(`L'adversaire a ${O.hand.length} carte(s) en main et ${readyE("O")} rune(s) prêtes : il peut encore réagir.`);
    return h.slice(0,4);
  }
  if(G.active!=="P") return ["Tour adverse. S'il attaque un de tes champs, tu pourras réagir avec tes sorts Action/Réaction, tes unités Ambush ou tes cartes cachées."];
  G.bfs.forEach(bf=>{if(bf.hidden&&bf.hidden.owner==="O") h.push(`L'adversaire a une carte cachée sur ${bf.name}. Si tu y attaques, elle peut surgir gratuitement. Prends-lui le champ pour la détruire.`);});
  if(vexAtBF("O")) h.push("Vex, Apathetic est sur un champ de bataille : chaque unité que tu joues sera étourdie et ne pourra pas bouger ce tour-ci.");
  if(legendOf("P")==="kaisa"&&P.legendReady&&P.hand.some(k=>C[k].type==="spell"&&powerCount(C[k].p))) h.push("Ta Légende est prête : quand tu paies un sort avec un coût de couleur, clique « Utiliser la Légende ».");
  if(legendOf("P")==="azir"&&P.legendReady&&P.hand.some(k=>C[k].type==="gear")) h.push("Joue un équipement, puis active ta Légende (1 énergie) : le Sand Soldier s'équipera gratuitement.");
  if(legendOf("P")==="azir"&&P.legendReady&&P.playedGear) h.push("Tu as joué un équipement ce tour-ci : clique « Activer » sur ta Légende pour créer un Sand Soldier.");
  if(P.gearFree.length&&unitsOf("P").length) h.push("Tu as des équipements libres : clique « Équiper » (1 Puissance de leur couleur).");
  const hidable=P.hand.filter(k=>C[k].hidden);
  if(hidable.length&&G.bfs.some(bf=>bf.ctrl==="P"&&!bf.hidden)) h.push(`Tu peux cacher ${nm(hidable[0])} sur un champ que tu contrôles (clique la carte → « Cacher »).`);
  if(P.played===0&&(P.hand.includes("hopeful")||P.hand.includes("darius"))) h.push("Joue d'abord une carte pas chère : Noxus Hopeful coûtera 2 de moins et Darius se redressera avec +2 Might s'il est ta 2ᵉ carte.");
  const readyBase=P.base.filter(u=>u.ready&&!u.noMove);
  G.bfs.forEach(bf=>{if(readyBase.length&&!bf.units.some(u=>u.owner==="O")&&bf.ctrl!=="P") h.push(`${bf.name} est libre : sélectionne une unité prête puis « Envoyer la sélection ici » pour conquérir (+1 point).`);});
  if(!h.length) h.push("Joue tes cartes, déplace tes unités, puis clique « Finir mon tour ».");
  return h.slice(0,4);
}

// ---------- Rendu ----------
function cardHTML(k,attrs,cls){
  const c=C[k], cost=G?costOf(k,"P"):{e:c.e,p:c.p};
  const pw=Object.entries(cost.p).flatMap(([d,n])=>Array(n).fill(`<span class="p ${d}" title="${DOMLABEL[d]}"></span>`)).join("");
  const sp=c.type==="unit"?("Unité"+(c.ambush?" · Ambush":"")):c.type==="gear"?"Équipement":c.speed==="reaction"||c.speed==="counter"?"Sort · Réaction":c.speed==="action"?"Sort · Action":"Sort";
  return `<button class="hcard ${c.dom} ${cls}" ${attrs}><span class="cost"><span class="e">${cost.e}</span>${pw}</span>${c.might!=null?`<span class="mt">${c.might}</span>`:""}<span class="nm">${c.name}</span><span class="ty">${sp}${c.hidden?" · Hidden":""}</span><span class="tx">${c.text}</span></button>`;
}
function unitHTML(u){
  const isA=isAttacking(u), m=might(u,isA), base=C[u.k].might;
  const tags=[hasTank(u)?"Tank":"",deflectN(u)?"Deflect":"",C[u.k].backline?"Backline":"",hasGank(u)?"Ganking":"",C[u.k].temporary?"Temporaire":"",C[u.k].token?"Jeton":"",u.assault?`Assault +${u.assault}`:"",u.stun?"ÉTOURDIE":"",u.buff?`Buff +${u.buff}`:"",u.emp?"Empowered":""].filter(Boolean).join(" · ");
  const gear=u.gear.length?`<span class="gear">${u.gear.map(g=>nm(g.k)).join(", ")}</span>`:"";
  const tgt=G.choose&&G.choose.kind==="unit"&&G.choose.filter(u);
  const cls=[C[u.k].dom,u.ready?"":"ex",G.sel.has(u.uid)?"sel":"",tgt?"tgt":"",u.stun?"stun":""].join(" ");
  const emp=u.owner==="P"&&u.k==="paws"&&!u.emp&&mainOK()?`<span class="ubtn" data-emp="${u.uid}">Empower (7)</span>`:"";
  return `<div class="unitwrap"><button class="unit ${cls}" data-u="${u.uid}" title="${nm(u.k)} — ${C[u.k].text}"><span class="n">${nm(u.k)}</span><span class="tags">${u.ready?"Prête":"Épuisée"}${tags?" · "+tags:""}</span>${gear}${u.dmg?`<span class="dmg">${u.dmg} dég.</span>`:""}<span class="m ${m>base?"up":m<base?"down":""}">${m}</span></button>${emp}</div>`;
}
function legendCard(s){
  const S=G[s], D=DECKS[S.deckKey];
  const azirBtn=s==="P"&&D.legend==="azir"&&S.legendReady&&S.playedGear&&mainOK()?`<button class="btn small" id="azirAct">Activer (1 énergie) : Sand Soldier</button>`:"";
  const st=D.legend&&D.legend!=="rengar"?`<div class="st" style="color:${S.legendReady?"var(--good)":"var(--muted)"}">${S.legendReady?"Prête":"Épuisée ce tour"}</div>`:"";
  return `<div class="lcard ${s==="O"?"op":""} ${S.legendReady||!D.legend?"":"used"}"><b>${D.legendName}</b>${D.legendText}${st}${azirBtn}</div>`;
}
function render(){
  if(!G) return;
  normCtrl();
  const P=G.P,O=G.O;
  $("sP").textContent=P.score; $("sO").textContent=O.score;
  $("phasebar").innerHTML=[["A","Réveil"],["B","Début"],["C","Canalisation"],["D","Pioche"],["action","Action"]].map(([k,l])=>`<span class="ph ${G.phase===k?"on":""}">${l}</span>`).join("");
  $("turninfo").textContent=G.phase==="mulligan"?"Mulligan":`Tour ${Math.max(1,Math.ceil(G.turnNo/2))} · ${G.active==="P"?"à toi":"à l'adversaire"}`;
  $("optitle").textContent=`Adversaire · ${DECKS[O.deckKey].title}`;
  $("mytitle").textContent=`Ton camp · ${DECKS[P.deckKey].title}`;
  $("opmeta").innerHTML=`<span class="pill">Main : ${O.hand.length}</span><span class="pill">Deck : ${O.deck.length}</span><span class="pill">Défausse : ${O.trash.length}</span>${O.gearFree.length?`<span class="pill" title="${O.gearFree.map(nm).join(", ")}">Équipements libres : ${O.gearFree.length}</span>`:""}`;
  $("mymeta").innerHTML=`<span class="pill">Deck : ${P.deck.length}</span><span class="pill" title="${P.trash.map(nm).join(", ")}">Défausse : ${P.trash.length}</span><span class="pill">Runes en réserve : ${P.runeDeck.length}</span>`;
  $("oplegend").innerHTML=legendCard("O")+(O.champ?`<div class="lcard op"><b>Champion : ${nm(O.champ)}</b>${C[O.champ].text}<div class="st">${C[O.champ].e} énergie · ${C[O.champ].might} Might</div></div>`:"");
  $("obase").innerHTML=O.base.map(unitHTML).join("")||'<span class="sum">Vide</span>';
  $("pbase").innerHTML=P.base.map(unitHTML).join("")||'<span class="sum">Vide</span>';
  $("orunes").innerHTML=O.runes.map(r=>`<span class="rune ${r.dom} ${r.ready?"":"ex"}" title="Rune ${DOMLABEL[r.dom]} ${r.ready?"prête":"épuisée"}">${r.dom}</span>`).join("")||'<span class="sum">Aucune</span>';
  $("prunes").innerHTML=P.runes.map(r=>`<span class="rune ${r.dom} ${r.ready?"":"ex"}" title="Rune ${DOMLABEL[r.dom]} ${r.ready?"prête":"épuisée"}">${r.dom}</span>`).join("")||'<span class="sum">Aucune rune</span>';
  const doms=[...new Set(Object.keys(DECKS[P.deckKey].runes))];
  const pl=P.pool, poolTxt=["e",...DOMS,"L"].filter(d=>pl[d]).map(d=>d==="e"?`${pl.e} énergie`:d==="L"?`${pl.L} Puissance Légende`:`${pl[d]} ${DOMLABEL[d]}`).join(" · ");
  $("pool").innerHTML=`<span class="runekey">${doms.map(d=>`${DOMLABEL[d]} = ${DOMCOLOR[d]}`).join(" · ")} · Couchée et grisée = épuisée</span>${poolTxt?` · <b>Réserve : ${poolTxt}</b>`:""}`;
  $("gearfree").innerHTML=P.gearFree.length?`<span class="sum">Tes équipements libres (dans ta base) :</span> ${P.gearFree.map((k,i)=>`<span class="gchip">${nm(k)} (+${C[k].bonus})${mainOK()&&unitsOf("P").length?` <button class="btn small" data-eq="${i}">Équiper (1 ${DOMLABEL[C[k].dom]})</button>`:""}</span>`).join(" ")}`:"";
  const selLocs=[...G.sel].map(id=>locate(id)).filter(Boolean);
  const selBase=selLocs.some(L=>L.bf<0), selBF=selLocs.some(L=>L.bf>=0), selGank=selLocs.some(L=>L.bf>=0&&hasGank(L.u));
  const chooseBFmode=G.choose&&G.choose.kind==="bf";
  $("bfs").innerHTML=G.bfs.map((bf,i)=>{
    const op=bf.units.filter(u=>u.owner==="O"), me=bf.units.filter(u=>u.owner==="P");
    const sm=a=>a.reduce((n,u)=>n+(u.stun&&G.combat&&G.combat.b===i?0:might(u,isAttacking(u))),0);
    const hid=bf.hidden?`<button class="facedown ${bf.hidden.owner==="P"?"mine":""}" data-hid="${i}" title="Carte Hidden posée face cachée"><span class="cardback"></span><span><b>${bf.hidden.owner==="O"?"Carte cachée de l'adversaire":"Ta carte cachée : "+nm(bf.hidden.k)}</b><br>${canFlip(bf,bf.hidden.owner)?(bf.hidden.owner==="P"?"Clique pour la jouer gratuitement (réaction).":"Peut être jouée gratuitement, en réaction, à tout moment."):"Posée ce tour-ci : jouable à partir du prochain tour."}</span></button>`:"";
    const canDest=(selBase||(selGank))&&!chooseBFmode;
    return `<section class="bf ${bf.ctrl?"ctrl-"+bf.ctrl:""} ${G.combat&&G.combat.b===i?"combat":""}" aria-label="${bf.name}">
      <div class="bfhead"><div><div class="bfname">${bf.name} <span class="owner">${bf.owner==="P"?"(ton champ)":"(champ adverse)"}</span></div><div class="bfeff">${bf.eff}</div></div>
      <span class="ctrl ${bf.ctrl||"N"}">${bf.ctrl==="P"?"Contrôlé par toi":bf.ctrl==="O"?"Contrôlé par l'adversaire":"Libre"}</span></div>${hid}
      <div class="lane op">${op.map(unitHTML).join("")}<span class="sum">${op.length?`Adversaire : ${sm(op)} Might`:"Aucune unité adverse"}</span></div>
      <div class="lane me">${me.map(unitHTML).join("")}<span class="sum">${me.length?`Toi : ${sm(me)} Might`:"Aucune de tes unités"}</span></div>
      <button class="btn primary dest ${canDest?"show":""}" data-dest="${i}">Envoyer la sélection ici</button>
      ${chooseBFmode&&G.choose.filter(i)?`<button class="btn primary" data-pickbf="${i}">Choisir ce champ</button>`:""}
    </section>`;}).join("");
  $("toBase").classList.toggle("show",selBF);
  $("legend").innerHTML=legendCard("P")+(P.champ?cardHTML(P.champ,`data-champ="1"`,"champ "+(playOptionsP(P.champ,{from:"champ"}).length?"ok":"no")):(DECKS[P.deckKey].champ?`<div class="lcard used"><b>Zone de champion</b>${nm(DECKS[P.deckKey].champ)} a été joué.</div>`:""));
  $("hand").innerHTML=P.hand.map((k,i)=>cardHTML(k,`data-h="${i}"`,playOptionsP(k,{from:"hand",idx:i}).length?"ok":"no")).join("")||'<span class="sum">Main vide</span>';
  const ch=G.choose; $("tgtbar").classList.toggle("show",!!ch);
  if(ch){$("tgttext").textContent=ch.prompt;$("tgtcancel").style.display=ch.optional?"":"none";}
  const cb=$("combatbox");
  if(G.combat){
    const {att,def}=combatSides(G.combat.b), bf=G.bfs[G.combat.b];
    const a=att.reduce((n,u)=>n+(u.stun?0:might(u,true)),0), d=def.reduce((n,u)=>n+(u.stun?0:might(u,false)),0);
    cb.style.display="";
    cb.innerHTML=`<h3>⚔ Combat sur ${bf.name}</h3><p>${G.combat.att==="P"?"Tu attaques":"L'adversaire attaque"} : <b>${a}</b> Might contre <b>${d}</b> en défense${[...att,...def].some(u=>u.stun)?" (les unités étourdies n'infligent aucun dégât)":""}.</p>
    <p>${G.combat.aiActs?`L'adversaire a réagi ${G.combat.aiActs} fois. Tu peux répondre à nouveau.`:"Tu peux jouer des sorts Action/Réaction, des unités Ambush ou ta carte cachée."}</p>
    <button class="btn primary" id="resolve" ${G.busy||G.choose||G.pay?"disabled":""}>J'ai fini : passer la main</button><p class="runekey">Si l'adversaire ne réagit pas, le combat se résout.</p>`;
    $("resolve").onclick=onResolveClick;
  } else cb.style.display="none";
  $("endturn").disabled=!(mainOK()&&!G.choose&&!G.pay&&!G.busy);
  const ub=$("undo"); if(ub){ub.disabled=!canUndo();ub.title=UNDO.length?`Annuler : ${UNDO[UNDO.length-1].label}`:(G.undoWhy?`Impossible d'annuler plus loin : ${G.undoWhy}.`:"Rien à annuler");ub.textContent=`↶ Annuler${UNDO.length?" ("+UNDO.length+")":""}`;}
  $("hints").innerHTML=hints().map(t=>`<p>${t}</p>`).join("");
  $("log").innerHTML=G.log.slice(0,160).map(l=>`<div class="${l.who}">${l.t}</div>`).join("");
  document.querySelectorAll("[data-u]").forEach(el=>el.onclick=()=>clickUnit(+el.dataset.u));
  document.querySelectorAll("#hand [data-h]").forEach(el=>el.onclick=()=>clickCard(+el.dataset.h,false));
  const chp=document.querySelector("[data-champ]"); if(chp) chp.onclick=()=>clickCard(0,true);
  document.querySelectorAll("[data-dest]").forEach(el=>el.onclick=()=>moveSelP(+el.dataset.dest));
  document.querySelectorAll("[data-pickbf]").forEach(el=>el.onclick=()=>{const r=G.choose.res;G.choose=null;r(+el.dataset.pickbf);render();});
  document.querySelectorAll("[data-hid]").forEach(el=>el.onclick=()=>{const b=+el.dataset.hid;if(G.bfs[b].hidden&&G.bfs[b].hidden.owner==="P")clickHidden(b);else toast("Carte cachée de l'adversaire : tu ne sais pas ce que c'est. Prends-lui le champ pour la détruire.");});
  document.querySelectorAll("[data-eq]").forEach(el=>el.onclick=()=>runP(()=>equipP(+el.dataset.eq),"équipement"));
  document.querySelectorAll("[data-emp]").forEach(el=>el.onclick=(e)=>{e.stopPropagation();empowerP(+el.dataset.emp);});
  const az=$("azirAct"); if(az) az.onclick=activateAzir;
  if(G.over&&!$("modal").classList.contains("show")&&!G.shownEnd){
    G.shownEnd=true;
    if(NET.on){netEndModal();return;}
    openModal(`<h2>${G.winner==="P"?"Victoire !":"Défaite"}</h2><p>Score final : toi ${P.score} – ${O.score} ${DECKS[O.deckKey].title}.</p>${reviewHTML()}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="again">Rejouer le même matchup</button><button class="btn" id="pick">Changer de decks</button></div>`);
    $("again").onclick=()=>{closeModal();newGame(P.deckKey,O.deckKey);};
    $("pick").onclick=()=>showDeckPicker();
  }
}
$("toBase").onclick=()=>moveSelP(-1);
$("endturn").onclick=playerEndTurn;
$("undo").onclick=undoP;
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();undoP();}});
$("newgame").onclick=()=>{if(G&&G.active==="O"&&G.phase==="action"&&!G.over){toast("Attends la fin du tour adverse.");return;}showDeckPicker();};
$("decklist").onclick=()=>{if(G)showDecklist(G.O.deckKey,false);};
$("mydecklist").onclick=()=>{if(G)showDecklist(G.P.deckKey,true);};
$("tgtcancel").onclick=()=>{if(G&&G.choose&&G.choose.optional){const r=G.choose.res;G.choose=null;r(null);render();}};
document.addEventListener("keydown",e=>{if(e.key!=="Escape"||!G)return;if(G.pay){$("payCancel").click();return;}if(G.choose&&G.choose.optional){$("tgtcancel").click();}});
showDeckPicker();
