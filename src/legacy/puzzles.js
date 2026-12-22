// =====================================================================
// Puzzles : situations fixes à résoudre en un seul tour
// =====================================================================
const PUZZLES=[
 {id:"q1",title:"Pas de demi-mesure",diff:"Facile",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Au Sud, Lucian (3) défend. <b>L'adversaire a Discipline en main</b> (+2 Might à une de ses unités, en réaction) et 2 runes pour la payer.",
  score:[7,6],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s113"]]}],
  base:["o232","s176"],hand:["stupefy","star"],runes:["M"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Fiora seule (4 contre 3) semble suffire… mais compte avec sa Discipline. Et regarde ce que coûte vraiment Falling Star.",
  sol:["Falling Star est un leurre : il faut 2 runes Furie à recycler et tu n'as qu'une rune d'Esprit.","Envoie Fiora ET Xin Zhao au Sud : 8 contre 3. Même avec Discipline (5), Lucian meurt et une de tes unités survit.","Tu conquiers le Sud : 8ᵉ point. (Avec Fiora seule, Discipline la bat : 4 contre 5, et Stupefy ne fait qu'égaliser.)"]},
 {id:"q2",title:"L'appât",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 6 points).",
  intro:"Au Sud, Horns of the Dragon (6, Tank). <b>L'adversaire a Defy en main</b> (il contre un sort qui coûte au plus 4 énergie et 1 rune à recycler) et une rune de Calme pour le payer. Il ne pourra contrer qu'une fois, mais c'est lui qui choisit quel sort.",
  score:[6,6],bfs:[{name:"Champ du Nord",ctrl:null,units:[]},{name:"Champ du Sud",ctrl:"O",units:[["O","v118"]]}],
  base:["o232","s113"],hand:["cleave","stupefy","disc"],runes:["F","M","Ca","Ca"],oHand:["defy"],oRunes:["Ca"],
  hint:"Cleave (+3 en attaque) suffit à Fiora pour battre le dragon : 7 contre 6. Mais si l'adversaire garde Defy pour lui ? Compte ce qu'il te reste quand chacun de tes trois sorts est contré.",
  sol:["Envoie Lucian sur le Nord, libre : 7 points.","Envoie Fiora au Sud contre Horns of the Dragon.","Lance d'abord Stupefy sur le dragon : c'est l'appât. S'il le contre avec Defy, Cleave sur Fiora suffit : 7 contre 6.","S'il laisse passer, le dragon tombe à 5. Joue Cleave sur Fiora : 7 contre 5.","S'il gardait Defy pour Cleave, réponds avec Discipline : 6 contre 5. Quoi qu'il contre, Fiora survit et conquiert : 8ᵉ point."]},
 {id:"q3",title:"Diviser pour régner",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci : l'adversaire est à 7 points, tu n'auras pas d'autre tour.",
  intro:"Il tient les deux champs : Lucian (3) au Nord, Xin Zhao (4) au Sud. <b>Il a Smoke Screen en main</b> (−4 Might à une unité, en réaction) et 2 runes d'Esprit.",
  score:[6,7],bfs:[{name:"Champ du Nord",ctrl:"O",units:[["O","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"]]}],
  base:["s127","o232","s176"],hand:["disc"],runes:["Ca","Ca"],oHand:["smoke"],oRunes:["M","M"],
  hint:"Smoke Screen retire 4 Might à UNE unité. Un combat mené par une seule grosse unité est fragile ; un combat à deux résiste mieux. Et il n'a qu'un seul Smoke Screen.",
  sol:["Envoie Fiora et Xin Zhao ensemble au Sud : 8 contre 4. Smoke Screen sur l'une d'elles ne sauve pas Xin Zhao adverse : tu conquiers. 7 points.","Envoie Master Bingwen au Nord contre Lucian et passe la main : Smoke Screen tombe sur lui (2 contre 3).","Réponds avec Discipline (4 contre 3) : tu conquiers le Nord, 8ᵉ point.","(Le piège : Master Bingwen seul contre Xin Zhao. Après Smoke Screen et Discipline, c'est 4 contre 4 : tout le monde meurt.)"]},
 {id:"q4",title:"La bonne cible",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Au Sud : Xin Zhao (4, Tank) et Lucian (3). Tu n'as que Fiora. <b>L'adversaire a Discipline en main</b> et 2 runes. Ta main est pleine… mais tout ne sert pas.",
  score:[7,6],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s176"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"],["O","s113"]]}],
  base:["o232"],hand:["star","u159","v072"],runes:["Or","Or","B","B"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Falling Star demande 2 runes Furie à recycler : tu n'en as pas. Soul Harvest tue une unité de 3 Might ou moins sur un champ de bataille, avant même le combat.",
  sol:["Falling Star est un leurre : aucune rune de Furie.","Joue Soul Harvest sur Lucian (3) au Sud : il meurt.","Envoie Fiora au Sud et joue Guttural Roar sur elle : 6 contre 4. Discipline ne ferait qu'égaliser (6 contre 6) : l'adversaire ne réagit pas.","Tu conquiers le Sud : 8ᵉ point."]},
 {id:"q5",title:"Accélération",diff:"Moyen",deck:"m_kaisa",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Ta base est vide, mais Kai'Sa, Survivor attend dans ta zone de champion. Le Sud est gardé par Xin Zhao (4). <b>L'adversaire a Stupefy en main</b> (−1 Might) et 1 rune.",
  score:[7,7],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s176"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"]]}],
  base:[],champ:"kaisa",hand:["o232","disc"],runes:["F","F","F","M","M","Ca","Ca"],oHand:["stupefy"],oRunes:["M"],
  hint:"Une unité jouée normalement arrive épuisée et ne peut pas se déplacer ce tour-ci : Fiora ne t'aidera pas. Kai'Sa a Accelerate… et 4 contre 4, ce n'est pas assez.",
  sol:["Joue Kai'Sa depuis ta zone de champion avec Accelerate (5 énergie + 1 Furie) : elle arrive prête. Garde 2 runes.","Envoie-la au Sud contre Xin Zhao (4 contre 4).","Joue Discipline sur Kai'Sa (6 contre 4). Stupefy ne ferait plus que 5 contre 4 : tu conquiers, 8ᵉ point."]},
 {id:"q6",title:"Tout ou rien",diff:"Difficile",deck:"train",
  goal:"Gagne la partie ce tour-ci : l'adversaire est à 7 points.",
  intro:"Nord : Lucian (3). Sud : Horns of the Dragon (6, Tank). <b>L'adversaire a Defy et Smoke Screen en main</b>, et 3 runes : il peut jouer les deux.",
  score:[6,7],bfs:[{name:"Champ du Nord",ctrl:"O",units:[["O","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","v118"]]}],
  base:["s127","o232","s176"],hand:["cleave","stupefy","disc"],runes:["F","M","Ca","Ca"],oHand:["defy","smoke"],oRunes:["Ca","M","M"],
  hint:"Ses deux réponses ne servent qu'une fois chacune. Master Bingwen (6) a de la marge contre Lucian, pas contre le dragon. Et deux unités résistent mieux qu'une à un −4.",
  sol:["Envoie Master Bingwen au Nord contre Lucian : 6 contre 3. S'il joue Smoke Screen (2 contre 3), réponds avec Cleave ; s'il contre Cleave avec Defy, joue Discipline (4 contre 3). Tu conquiers : 7 points.","Envoie Fiora et Xin Zhao ensemble au Sud : 8 contre 6. Sans réaction, le dragon meurt et une de tes unités survit.","S'il a gardé Smoke Screen pour ce combat, ton unité tombe à 1 (5 contre 6). Joue Stupefy sur le dragon, puis Cleave sur ton autre unité.","S'il contre l'un des deux avec Defy, il n'a plus rien : Cleave seul donne 8 contre 6, et sinon Discipline donne 7 contre 5. Le dragon meurt, une unité survit : 8ᵉ point !","(Le piège : Bingwen seul au Sud. Si l'adversaire garde Defy pour Cleave, Smoke Screen suffit à te battre.)"]},
 {id:"q7",title:"Embuscade",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Au Sud, Xin Zhao (4, Tank) défend. <b>L'adversaire a Discipline en main</b> (+2 Might à une de ses unités, en réaction) et 2 runes pour la payer. Tu n'as que 2 runes : tu ne pourras jouer qu'une seule de tes deux cartes.",
  score:[7,6],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"]]}],
  base:["o232"],hand:["inferna","hextech"],runes:["F","F"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Hextech Ray affaiblit Xin Zhao… mais Fiora mourra avec lui. Une unité jouée dans ta base arrive épuisée. Relis Inferna : Ambush.",
  sol:["Ne joue rien avant le combat : Hextech Ray (3 dégâts) laisserait Fiora et Xin Zhao s'entretuer, et Inferna arriverait épuisée dans ta base.","Envoie Fiora seule au Sud (4 contre 4).","Pendant le combat, joue Inferna en Ambush directement au Sud : elle attaque avec Assault 2 (3 Might). 7 contre 4.","Même avec Discipline (7 contre 6), Xin Zhao meurt et une de tes deux unités survit : tu conquiers, 8ᵉ point."]},
 {id:"q8",title:"Coup double",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Sud).",
  intro:"Au Nord, Master Bingwen (6). Tu n'as que Fiora (4) et Watchful Sentry (1). En main : Hextech Ray (3 dégâts) et Back Off (étourdit une unité : elle n'inflige aucun dégât de combat ce tour-ci). <b>L'adversaire a Discipline</b> et 2 runes.",
  score:[7,6],scored:[1],bfs:[{name:"Champ du Nord",ctrl:"O",units:[["O","s127"]]},{name:"Champ du Sud",ctrl:"P",units:[["P","s113"]]}],
  base:["o232","sentry"],hand:["hextech","backoff"],runes:["F","F","Ca","Ca","Ca"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Avec Hextech Ray, Master Bingwen meurt… mais il emporte tes deux unités. Avec Back Off seul, tes unités survivent… et lui aussi. Et attention à quand tu étourdis : il a une réponse.",
  sol:["Joue Hextech Ray sur Master Bingwen : 3 dégâts.","Envoie Fiora et Sentry au Nord : 5 Might contre 6, mais il a déjà 3 dégâts : il mourra.","Pendant le combat, joue Back Off sur Master Bingwen : il n'inflige aucun dégât. Discipline ne le sauve pas (8 dégâts contre 8).","Tes deux unités survivent, il meurt : tu conquiers le Nord, 8ᵉ point."]},
 {id:"q9",title:"Légion",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Au Sud, Xin Zhao (4, Tank). Tu as Fiora (4) et Watchful Sentry (1). <b>L'adversaire a Discipline</b> et 2 runes. Tu as juste de quoi jouer tes deux cartes.",
  score:[7,6],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"]]}],
  base:["o232","sentry"],hand:["o016","hextech"],runes:["F","F","F","F","F"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Dangerous Duo a Legion : son bonus ne marche que si tu as déjà joué une autre carte ce tour-ci. L'ordre compte.",
  sol:["Joue d'abord Hextech Ray sur Xin Zhao (3 dégâts) : c'est surtout ta « première carte » du tour.","Joue ensuite Dangerous Duo : Legion est active, donne +2 Might à Fiora (6).","Envoie Fiora et Sentry au Sud : 7 contre 4. Avec Discipline, Xin Zhao passe à 6 mais il a déjà 3 dégâts : il meurt.","Il n'inflige que 6 dégâts à tes 7 points de Might : une unité survit, tu conquiers. (Dans l'autre ordre, Duo n'a pas son bonus et le combat finit à égalité.)"]},
 {id:"q10",title:"Mort utile",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 7 points et tu as déjà marqué en tenant le Nord).",
  intro:"Au Sud : Xin Zhao (4, Tank) et Lucian (3). Tu as Fiora (4) et Kog'Maw, Caustic (1). Ta main contient Discipline, avec 2 runes pour la payer.",
  score:[7,6],scored:[0],bfs:[{name:"Champ du Nord",ctrl:"P",units:[["P","s113"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"],["O","s113"]]}],
  base:["o232","o190"],hand:["disc"],runes:["Ca","Ca"],oHand:[],oRunes:[],
  hint:"Kog'Maw ne fait pas peur en combat… mais relis son Deathknell. Et rien n'oblige tes deux unités à attaquer ensemble.",
  sol:["Envoie Kog'Maw seul au Sud. Il meurt au combat.","Son Deathknell inflige 4 à toutes les unités du Sud : Xin Zhao (4) et Lucian (3) meurent. Le Sud est vide.","Envoie Fiora au Sud : pas d'ennemi, tu conquiers. 8ᵉ point.","(Le piège : attaquer à deux avec Discipline sur Fiora. 7 contre 7, tout le monde meurt.)"]},
 {id:"q11",title:"Deux fronts",diff:"Moyen",deck:"train",
  goal:"Gagne la partie ce tour-ci (tu as 6 points, tu n'as encore marqué nulle part).",
  intro:"Le Nord est à l'adversaire mais vide. Au Sud, Lucian (3). <b>L'adversaire a Discipline</b> et 2 runes. Tu as Fiora (4), Watchful Sentry (1) et ta propre Discipline.",
  score:[6,6],bfs:[{name:"Champ du Nord",ctrl:"O",units:[]},{name:"Champ du Sud",ctrl:"O",units:[["O","s113"]]}],
  base:["o232","sentry"],hand:["disc"],runes:["Ca","Ca"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Il te faut deux points ce tour-ci, donc deux conquêtes. Une unité minuscule suffit pour un champ vide.",
  sol:["Envoie Watchful Sentry au Nord, vide : Conquête, 7 points.","Envoie Fiora au Sud (4 contre 3). L'adversaire joue Discipline : 4 contre 5.","Réponds avec ta Discipline : 6 contre 5. Lucian meurt, Fiora survit : tu conquiers le Sud. Tu as déjà marqué au Nord ce tour-ci, donc ce 8ᵉ point compte.","(Envoyer les deux unités au Sud ne rapporte qu'un point.)"]},
 {id:"q12",title:"Chacun sa place",diff:"Difficile",deck:"train",
  goal:"Gagne la partie ce tour-ci : l'adversaire est à 7 points, tu en as 6 et tu n'as encore marqué nulle part.",
  intro:"Nord : Daring Poro (2). Sud : Xin Zhao (4, Tank). Tu as Fiora (4), Watchful Sentry (1) et Kog'Maw, Caustic (1), plus Discipline. <b>L'adversaire a aussi Discipline</b> et 2 runes.",
  score:[6,7],bfs:[{name:"Champ du Nord",ctrl:"O",units:[["O","o210"]]},{name:"Champ du Sud",ctrl:"O",units:[["O","s176"]]}],
  base:["o232","sentry","o190"],hand:["disc"],runes:["Ca","Ca"],oHand:["disc"],oRunes:["Ca","Ca"],
  hint:"Il te faut deux conquêtes, et chaque Discipline ne sert qu'une fois. Le Deathknell de Kog'Maw (4 dégâts à tout son champ) tue n'importe laquelle des deux unités adverses… mais il faut ensuite quelqu'un pour prendre le champ vidé. Contre qui Fiora a-t-elle le plus de marge ?",
  sol:["Envoie Kog'Maw seul au Sud. Il meurt ; son Deathknell inflige 4 à Xin Zhao (4) : il meurt. Le Sud est vide.","Envoie Sentry au Sud : Conquête, 7 points.","Envoie Fiora au Nord contre Daring Poro (4 contre 2). Si l'adversaire joue Discipline (4 contre 4), réponds avec la tienne : 6 contre 4.","Fiora survit et conquiert le Nord : 8ᵉ point.","(Les pièges : Kog'Maw au Nord laisse Fiora face à Xin Zhao, où les deux Discipline finissent en égalité 6 contre 6 ; Fiora et Sentry ensemble au Sud ne laissent personne pour le Nord.)"]}
];
function pzSolved(){try{return JSON.parse(APP_RUNTIME.storage.getItem("rb_puzzles")||"{}");}catch(e){return {};}}
function pzMark(id){const s=pzSolved();s[id]=Date.now();try{APP_RUNTIME.storage.setItem("rb_puzzles",JSON.stringify(s));}catch(e){}}
// trois cartes du puzzle (unités puis main), sans rien dire de la solution
function pzCards(p){return [...new Set([...p.base.slice(0,2),...p.hand,...p.base])].filter(k=>IMG[k]).slice(0,3).map(k=>`<i><img src="${imgThumb(cardImg(k),160)}" alt="" loading="lazy" onerror="this.remove()"></i>`).join("");}
async function pzShare(pz){
  const txt=tl(`Puzzle Riftbound « ${pz.title} » : résolu ! À toi de trouver le coup gagnant.`,`Riftbound puzzle "${typeof trEN==="function"?trEN(pz.title):pz.title}": solved! Your turn to find the winning play.`)+`\nhttps://riftboundtraining.com/?puzzle=${pz.id}`;
  try{if(navigator.share&&matchMedia("(hover:none)").matches){await navigator.share({text:txt});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  try{await navigator.clipboard.writeText(txt);toast(tl("Résultat copié : colle-le où tu veux.","Result copied: paste it anywhere."));}catch(e){prompt(tl("Copie ton résultat :","Copy your result:"),txt);}
}
function showPuzzles(){
  const S=pzSolved();
  openModal(`<h2>Puzzles</h2><p class="sum">Une situation, un seul tour pour atteindre l'objectif. Tu connais les cartes de l'adversaire : anticipe ses réactions, méfie-toi des fausses bonnes idées dans ta main. Tu peux recommencer autant que tu veux, demander un indice ou voir la solution.</p>
   <div class="pzlist">${PUZZLES.map((p,i)=>`<button class="pzitem ${S[p.id]?"done":""}" data-pz="${i}"><em aria-hidden="true">${i+1}</em><span class="pzcards" aria-hidden="true">${pzCards(p)}</span><b>${S[p.id]?"✓ ":""}${i+1}. ${p.title}</b><span class="pzdiff ${p.diff}">${p.diff}</span><span class="sum">${p.goal}</span></button>`).join("")}</div>
   <p class="sum">${Object.keys(S).filter(k=>PUZZLES.some(p=>p.id===k)).length}/${PUZZLES.length} résolus.</p><button class="btn" id="pzclose">Fermer</button>`);
  document.querySelectorAll("[data-pz]").forEach(el=>el.onclick=()=>{closeModal();startPuzzle(+el.dataset.pz);});
  $("pzclose").onclick=closeModal;
}
function startPuzzle(i){
  const pz=PUZZLES[i]; if(!pz) return;
  if(typeof NET!=="undefined"&&NET.on){toast("Termine d'abord ta partie en ligne.");return;}
  newGame(pz.deck,"train"); closeModal();
  const P=G.P,O=G.O;
  G.gid=null; G.shownEnd=true; G.first="P"; G.turnNo=9; G.active="P"; G.phase="action"; G.combat=null; G.choose=null; G.pay=null;
  P.turns=4; O.turns=4; P.played=0; O.played=0; P.legendReady=true; O.legendReady=true;
  P.hand=[...pz.hand]; P.trash=[]; P.champ=pz.champ||null; P.score=pz.score[0]; P.scored=new Set(pz.scored||[]);
  P.base=pz.base.map(k=>mkUnit(k,"P",true)); P.runes=pz.runes.map(d=>({dom:d,ready:true})); P.gear=[]; P.gearFree=[]; P.runeDeck=[];
  O.hand=[...(pz.oHand||[])]; O.trash=[]; O.champ=null; O.score=pz.score[1]; O.base=(pz.oBase||[]).map(k=>mkUnit(k,"O",true)); O.runes=(pz.oRunes||[]).map(d=>({dom:d,ready:true})); O.gear=[]; O.gearFree=[]; O.runeDeck=[];
  if(typeof AI_LEVEL!=="undefined"){if(window.PZ_LV==null)window.PZ_LV=AI_LEVEL;AI_LEVEL=3;} if(typeof AI_PERS!=="undefined"){if(window.PZ_PERS==null)window.PZ_PERS=AI_PERS;AI_PERS="eq";}
  G.bfs=pz.bfs.map((b,j)=>({key:"plaine",...BFS.plaine,name:b.name,owner:j?"O":"P",ctrl:b.ctrl,units:b.units.map(([w,k])=>mkUnit(k,w,true)),hidden:b.hidden?{k:b.hidden[1],owner:b.hidden[0],turn:G.turnNo-1}:null}));
  G.st=newStats(); G.log=[]; G.puzzle={i,id:pz.id,done:false};
  log(`Puzzle « ${pz.title} » : ${pz.goal}`,"S");
  APP_RUNTIME.history.reset(false);
  if(typeof REPLAY!=="undefined"&&typeof rpNew==="function"){rpNew();rpSnap("Début du puzzle.","S");}
  render(); pzBanner();
  openModal(`<h2>${pz.title} <span class="pzdiff ${pz.diff}">${pz.diff}</span></h2><p><b>Objectif :</b> ${pz.goal}</p><p>${pz.intro}</p><p class="sum">Tu joues normalement (cartes, déplacements, réactions pendant les combats). Quand tu cliques « Finir mon tour », le puzzle est vérifié. Le bouton ↶ Annuler marche aussi.</p><button class="btn primary" id="pzgo">C'est parti</button>`);
  $("pzgo").onclick=closeModal;
}
function pzBanner(){
  let b=$("pzbanner");
  document.body.classList.toggle("pzon",!!(G&&G.puzzle)); // layout_fit.js : une rangée de plus
  if(!G||!G.puzzle){if(b)b.remove();return;}
  const pz=PUZZLES[G.puzzle.i];
  if(!b){b=document.createElement("div");b.id="pzbanner";b.className="pzbanner";const nav=$("gnav");(nav||document.querySelector(".app")).after(b);}
  b.innerHTML=`<b>${pz.title}</b><span>${pz.goal}</span><button class="btn small" id="pzhint">Indice</button><button class="btn small" id="pzsol">Solution</button><button class="btn small" id="pzretry">↺ Recommencer</button><button class="btn small" id="pzlist">Tous les puzzles</button>`;
  $("pzhint").onclick=()=>openModal(`<h2>Indice</h2><p>${pz.hint}</p><button class="btn" id="pzx">Fermer</button>`)||($("pzx").onclick=closeModal);
  $("pzsol").onclick=()=>{openModal(`<h2>Solution</h2><ol>${pz.sol.map(s=>`<li>${s}</li>`).join("")}</ol><div style="display:flex;gap:8px"><button class="btn primary" id="pzsr">Recommencer pour l'essayer</button><button class="btn" id="pzx">Fermer</button></div>`);$("pzx").onclick=closeModal;$("pzsr").onclick=()=>startPuzzle(G.puzzle.i);};
  $("pzretry").onclick=()=>startPuzzle(G.puzzle.i);
  $("pzlist").onclick=showPuzzles;
}
function pzResult(ok){
  const i=G.puzzle.i,pz=PUZZLES[i]; G.puzzle.done=true;
  if(ok) pzMark(pz.id);
  const next=PUZZLES[i+1];
  openModal(`<h2>${ok?"✓ Puzzle réussi !":"✗ Pas encore…"}</h2><p>${ok?`Bravo, tu as résolu « ${pz.title} ».`:`L'objectif n'est pas atteint : ${pz.goal}`}</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${ok&&next?`<button class="btn primary" id="pznext">Puzzle suivant : ${next.title}</button>`:""}<button class="btn ${ok?"":"primary"}" id="pzr2">↺ Recommencer</button>${ok?`<button class="btn" id="pzshare">${tl("Partager mon résultat","Share my result")}</button>`:`<button class="btn" id="pzh2">Indice</button><button class="btn" id="pzs2">Solution</button>`}<button class="btn" id="pzl2">Tous les puzzles</button>${typeof showReplay==="function"&&REPLAY?`<button class="btn" id="pzrv">Revoir</button>`:""}</div>`);
  if($("pznext"))$("pznext").onclick=()=>startPuzzle(i+1);
  $("pzr2").onclick=()=>startPuzzle(i);
  if($("pzshare"))$("pzshare").onclick=()=>pzShare(pz);
  if($("pzh2"))$("pzh2").onclick=()=>$("pzhint").click();
  if($("pzs2"))$("pzs2").onclick=()=>$("pzsol").click();
  $("pzl2").onclick=showPuzzles;
  if($("pzrv"))$("pzrv").onclick=()=>showReplay(REPLAY);
}
// vérification : victoire immédiate, ou fin de tour sans victoire

RULES.layer("playerEndTurn",{id:"puzzles:146",order:30,file:"legacy/puzzles.js",note:""},_petPZ=>async function(){
  if(G&&G.puzzle&&!G.puzzle.done){
    if(G.active!=="P"||G.phase!=="action"||G.combat||G.choose||G.pay||G.busy) return;
    pzResult(false); return;
  }
  if(G&&G.puzzle&&G.puzzle.done){startPuzzle(G.puzzle.i);return;}
  return _petPZ.apply(this,arguments);
});
$("endturn").onclick=()=>playerEndTurn();

VIEW.layer("render",{id:"puzzles:156",order:160,file:"legacy/puzzles.js",note:""},_renderPZ=>function(){
  const r=_renderPZ.apply(this,arguments);
  try{
    if(G&&G.puzzle&&!G.puzzle.done&&G.over&&G.winner==="P"&&!G.combat){pzResult(true);}
    pzBanner();
  }catch(e){}
  return r;
});
// quitter un puzzle en lançant une vraie partie : le bandeau disparaît (G.puzzle absent)
// accueil : carte « Puzzles »
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"puzzles:166",order:20,file:"legacy/puzzles.js",note:"accueil : carte « Puzzles »"},_dhPZ=>function(){const r=_dhPZ.apply(this,arguments);try{
  const grid=document.querySelector("#home .hgrid");
  if(grid&&!$("hpz")){const S=pzSolved();const n=PUZZLES.filter(p=>S[p.id]).length;const b=document.createElement("button");b.className="hcardx";b.id="hpz";b.innerHTML=`${hico("pz")}<b>Puzzles</b><span>Un tour pour gagner : ${n}/${PUZZLES.length} résolus.</span>`;b.onclick=()=>{hideHome();showPuzzles();};const ref=$("hdeck");ref?ref.before(b):grid.appendChild(b);}
}catch(e){}return r;});}
(function(){const s=document.createElement("style");s.textContent=`
.pzlist{display:grid;gap:8px;margin:10px 0}.pzitem{display:flex;flex-direction:column;gap:3px;text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:var(--ink);cursor:pointer;font:inherit}
.pzitem:hover{border-color:var(--gold)}.pzitem.done{border-color:#3f7a4f}.pzitem b{font-family:var(--display);color:var(--gold)}
.pzlist{grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.pzitem{position:relative;overflow:hidden;padding:12px 14px 14px;border-radius:16px;border-color:#a06eff66;background:linear-gradient(160deg,#3a2370,#170e2c 75%)}
.pzitem:hover{border-color:#a06eff}.pzitem b{color:#f5f3ee;font-size:16px}.pzitem .sum{color:#cfc8e0}
.pzitem em{position:absolute;right:10px;top:4px;font:800 60px/1 var(--body-font,system-ui),sans-serif;color:#a06eff33;font-style:normal}
.pzcards{display:flex;justify-content:center;height:92px;margin:6px 0 10px;position:relative}
.pzcards i{width:64px;height:90px;margin:0 -9px;border-radius:6px;overflow:hidden;box-shadow:0 6px 16px #000a;background:#241a48}
.pzcards i:first-child{transform:rotate(-8deg)}.pzcards i:last-child{transform:rotate(8deg)}.pzcards img{width:100%;height:100%;object-fit:cover}
@media(max-width:700px){.pzlist{grid-template-columns:1fr 1fr;gap:10px}.pzitem{padding:10px 11px 12px}.pzitem b{font-size:14px}}
.pzdiff{display:inline-block;font-size:11px;padding:1px 8px;border-radius:20px;border:1px solid var(--line);width:max-content;font-family:inherit}
.pzdiff.Facile{color:#7fd08f;border-color:#3f7a4f}.pzdiff.Moyen{color:#e0b860;border-color:#8a6d2f}.pzdiff.Difficile{color:#e07a7a;border-color:#8a3f3f}
.pzbanner{grid-column:1/-1;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 12px;margin-bottom:6px;border-radius:12px;background:linear-gradient(90deg,rgba(200,162,74,.18),transparent);border:1px solid var(--gold)}
.pzbanner span{flex:1;min-width:200px}.pzbanner .btn{width:auto!important}`;document.head.appendChild(s);})();
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none"&&typeof drawHome==="function")drawHome();}catch(e){}

// en quittant les puzzles, on rend au bot son niveau et sa personnalité

VIEW.layer("newGame",{id:"puzzles:181",order:70,file:"legacy/puzzles.js",note:""},_ngPZL=>function(){if(window.PZ_LV!=null){AI_LEVEL=window.PZ_LV;window.PZ_LV=null;}if(window.PZ_PERS!=null){AI_PERS=window.PZ_PERS;window.PZ_PERS=null;}return _ngPZL.apply(this,arguments);});

// Lien direct vers un puzzle : /?puzzle=q10 (ou 10)
(function(){const q=new URLSearchParams(location.search),n=+(/^q?(\d+)$/i.exec(q.get("puzzle")||"")||[])[1];if(!n||!PUZZLES[n-1])return;
  addEventListener("load",()=>setTimeout(()=>{
    q.delete("puzzle");const r=q.toString();try{history.replaceState(null,"",location.pathname+(r?"?"+r:"")+location.hash);}catch(e){}
    if(typeof hideHome==="function")hideHome();startPuzzle(n-1);},0));})();
