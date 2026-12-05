// =====================================================================
// Guide des termes du jeu : bases, mots-clés des unités, des sorts et des équipements.
// Chaque terme a une explication en français et, si possible, une carte d'exemple survolable.
// =====================================================================
const GUIDE=[
 // [catégorie, terme tel qu'écrit sur les cartes, nom anglais / précision, explication, motif pour trouver une carte d'exemple]
 ["Bases","Énergie","Energy","Le chiffre dans le rond en haut à gauche d'une carte. Tu la paies en épuisant des runes, de n'importe quelle couleur.",null],
 ["Bases","Recycler une rune","Power","Les symboles colorés sous le coût. Pour chacun, tu dois recycler une rune de cette couleur (la remettre sous ton deck de runes). Sur les cartes : « recycle 1 rune Esprit ».",/recycl\w* \d+ runes?/i],
 ["Bases","Épuiser / Préparer","Exhaust / Ready","Une carte épuisée est couchée : une unité ne peut plus bouger, une rune ne donne plus d'énergie. Tout se prépare (se redresse) au début de ton tour (phase de réveil).",/prépare/i],
 ["Bases","Canaliser","Channel","Prendre une rune de ton deck de runes et la poser devant toi. 2 par tour ; le joueur qui commence en second en canalise 3 à son tout premier tour.",/canalis|channel/i],
 ["Bases","Recycler une carte","Recycle","Mettre une carte sous ton deck (ou une rune sous ton deck de runes) : elle n'est pas perdue, elle reviendra plus tard.",/recycle (cette carte|le reste|\d+ cartes?)/i],
 ["Bases","Might","Force","La force d'une unité : les dégâts qu'elle inflige en combat et ceux qu'elle encaisse avant d'être éliminée.",null],
 ["Bases","Base","Base","La zone devant toi où arrivent tes unités jouées. Elles en partent pour aller sur les champs de bataille.",null],
 ["Bases","Champ de bataille","Battlefield","Les lieux au centre de la table, chacun avec un effet. On s'y bat pour marquer des points.",null],
 ["Bases","Conquérir","Conquer","Prendre le contrôle d'un champ que tu ne contrôlais pas : +1 point (une seule fois par champ et par tour).",/\bconquer|conquiers/i],
 ["Bases","Occuper","Hold","Au début de ton tour, chaque champ que tu contrôles te rapporte 1 point. Les effets « Quand j'occupe » se déclenchent à ce moment-là.",/\bhold|occupe/i],
 ["Bases","Le 8ᵉ point","Final point","À 7 points, une Conquête ne donne le 8ᵉ point que si tu as déjà marqué sur tous les champs ce tour-ci ; sinon tu pioches 1 carte. Occuper donne toujours le point.",null],
 ["Bases","Combat et affrontement","Combat / Showdown","Quand des unités des deux joueurs sont sur le même champ, il y a combat. Avant les dégâts, chacun peut jouer des sorts Action ou Réaction (l'affrontement). Puis chaque camp inflige sa Might totale.",null],
 ["Bases","Éliminer","Kill","Envoyer une unité ou un équipement à la défausse (on disait « tuer » ou « détruire »).",/élimin/i],
 ["Bases","Défausse / Bannir","Trash / Banish","Les cartes jouées, défaussées ou éliminées vont à la défausse. Une carte bannie quitte la partie.",/banish|bannis/i],
 ["Bases","Burn out","Deck vide","Si tu dois piocher avec un deck vide, ta défausse est remélangée pour former un nouveau deck et l'adversaire marque 1 point.",null],
 ["Bases","Jeton","Token","Une carte créée par un effet (Recrue, Oiseau, Sprite, Or…). Elle n'est pas dans ton deck et disparaît si elle quitte le jeu.",/token|jeton/i],
 ["Bases","Buff","Bonus de Might","Un bonus permanent de +1 Might posé sur une unité. Une unité ne peut en avoir qu'un à la fois.",/\[Buff\]|buff/i],
 ["Bases","Étourdir","Stun","Une unité étourdie n'inflige pas de dégâts de combat ce tour-ci.",/stun|étourdi/i],
 ["Bases","Puissante","Mighty","Une unité est Puissante quand elle a 5 Might ou plus. Certains effets ne marchent qu'avec elles.",/mighty|puissante/i],
 ["Bases","Légende","Legend","Ton personnage, posé à côté de toi toute la partie. Ses 2 couleurs fixent celles de ton deck et elle a une compétence spéciale.",null],
 ["Bases","Champion","Chosen Champion","Une unité liée à ta Légende, rangée à part : tu peux la jouer quand tu veux, comme si elle était dans ta main.",null],
 ["Bases","Signature","Signature","Cartes propres à une Légende : 3 maximum au total dans ton deck.",null],
 ["Bases","Unique","Unique","Une seule carte de ce nom dans ton deck.",/\bunique\b/i],
 // ----- unités
 ["Unités","Accélération","Accelerate","Tu peux payer 1 énergie en plus et recycler 1 rune de sa couleur : l'unité arrive préparée au lieu d'épuisée, et peut attaquer tout de suite.",/accélération|accelerate/i],
 ["Unités","Assaut","Assault","+1 Might (ou +N avec Assaut N) quand elle attaque.",/assaut|assault/i],
 ["Unités","Bouclier","Shield","+1 Might (ou +N avec Bouclier N) quand elle défend.",/bouclier|shield/i],
 ["Unités","Tank","Tank","Elle reçoit les dégâts de combat en premier : elle protège les autres.",/\btank\b/i],
 ["Unités","Arrière-ligne","Backline","Elle reçoit les dégâts de combat en dernier.",/arrière-ligne|backline/i],
 ["Unités","Protection","Deflect","L'adversaire doit recycler 1 rune de plus (n'importe quelle couleur) pour la cibler avec un sort ou une compétence.",/\bprotection\b|deflect/i],
 ["Unités","Gank","Ganking","Elle peut se déplacer directement d'un champ de bataille à un autre (sans repasser par la base).",/\bgank|ganking/i],
 ["Unités","Embuscade","Ambush","Tu peux la jouer en Réaction, directement sur un champ de bataille où tu as déjà des unités. Parfait pour surprendre un attaquant.",/embuscade|ambush/i],
 ["Unités","Caché","Hidden","Recycle 1 rune (n'importe quelle couleur) pour la poser face cachée sur un champ que tu contrôles. À partir de ton prochain tour, tu peux la révéler et la jouer pour 0 énergie, même en Réaction. Si tu perds le champ, elle est perdue.",/caché|hidden/i],
 ["Unités","Légion","Legion","Son effet ne marche que si tu as déjà joué une autre carte ce tour-ci : pense à l'ordre dans lequel tu joues.",/légion|legion/i],
 ["Unités","Agonie","Deathknell","Son effet se déclenche quand elle est éliminée.",/agonie|deathknell/i],
 ["Unités","Vision","Vision","Quand tu la joues, regarde la carte du dessus de ton deck ; tu peux la recycler (la mettre dessous).",/vision/i],
 ["Unités","Chasse","Hunt","Quand elle conquiert ou occupe un champ, tu gagnes de l'XP (Chasse 2 = 2 XP).",/chasse|hunt/i],
 ["Unités","XP et Niveau","Experience / Level","L'XP s'accumule pendant la partie. « Niveau N » : un bonus actif tant que tu as au moins N XP. Certaines cartes dépensent de l'XP.",/\blevel|niveau/i],
 ["Unités","Temporaire","Temporary","Elle est éliminée au début de ta prochaine phase de départ, avant le score.",/temporary|temporaire/i],
 ["Unités","Expert en armes","Weaponmaster","Quand tu la joues, tu peux lui attacher un de tes équipements en recyclant 1 rune de moins.",/expert en armes|weaponmaster/i],
 ["Unités","Dévoiler","Show Off","En jouant la carte, tu peux montrer une carte de ta main (ou choisir une autre unité alliée) qui remplit la condition indiquée. Si tu le fais, tu obtiens le bonus écrit sur la carte.",/dévoil|show ?off/i],
 ["Unités","Désarmement","Disarm","Quand elle attaque, une unité ennemie ici a −N Might ce tour-ci (Désarmement 2 = −2).",/désarmement|disarm/i],
 ["Unités","Amplification","Empower","Tu peux payer son coût d'Amplification pour la rendre « Amplifiée » : ça débloque un bonus écrit sur la carte. Désamplifier retire cet état.",/amplifi|empower/i],
 // ----- sorts
 ["Sorts","Sort normal","Spell","Se joue seulement pendant ton tour, quand aucun combat n'est en cours.",null],
 ["Sorts","Action","Action","Se joue pendant ton tour, et aussi pendant un affrontement (même celui lancé par l'adversaire).",/\baction\b/i],
 ["Sorts","Réaction","Reaction","Se joue n'importe quand : pendant le tour adverse, pendant un combat, ou en réponse à un sort.",/reaction|réaction/i],
 ["Sorts","Contre","Counter","Un sort qui en annule un autre (par exemple Defy). Le simulateur te le propose quand l'adversaire joue un sort.",/counter|contre (un|le|ce) sort/i],
 ["Sorts","Répétition","Repeat","Tu peux payer le coût de Répétition en plus pour refaire l'effet une seconde fois.",/répétition|repeat/i],
 ["Sorts","Prédiction","Predict","Regarde la ou les cartes du dessus de ton deck ; tu peux les recycler.",/prédiction|predict/i],
 ["Sorts","Flux","Flow","Tu peux la jouer depuis ta défausse en payant son coût de Flux.",/\bflux\b|\bflow\b/i],
 ["Bases","Bannir","Banish","Retirer une carte du jeu pour toute la partie : elle ne va pas dans la défausse.",/bann/i],
 ["Sorts","Brûler","Burn","Mettre la ou les cartes du dessus d'un deck directement dans la défausse (Brûler 2 = 2 cartes).",/brûler|\bburn\b/i],
 // ----- équipements
 ["Équipements","Équipement","Gear","Une carte qui reste en jeu. Certains s'attachent à une unité et lui donnent un bonus ; elle les emporte partout.",null],
 ["Équipements","Équiper","Equip","Le coût à payer pour attacher l'équipement à une de tes unités (souvent « recycle 1 rune »).",/équiper|equip/i],
 ["Équipements","Dégainer","Quick-Draw","Se joue comme une Réaction et s'attache tout de suite à une de tes unités.",/dégainer|quick-draw/i],
 ["Équipements","Déploiement","Deploy","Se pose sur un champ de bataille, pas dans ta base. Si l'adversaire occupe ce champ, l'équipement est éliminé.",/déploiement|\bdeploy/i],
];
function guideExample(re){
  if(!re) return null;
  const okU=u=>u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u))?u:null;
  for(const k of Object.keys(C)){const c=C[k];if(!c||c.token)continue;const t=(c.text||"")+" "+((typeof FR_TXT!=="undefined"&&FR_TXT[k])||"");
    if(re.test(t)){const u=okU(typeof IMG!=="undefined"&&IMG[k]?cardImg(k):null);if(u)return {k,u};}}
  return null;
}
let GUIDE_EX=null;
function showGlossary(start){
  if(!GUIDE_EX) GUIDE_EX=GUIDE.map(g=>guideExample(g[4]));
  const cats=["Tout",...new Set(GUIDE.map(g=>g[0]))];
  let cat="Tout", q=typeof start==="string"?start:"";
  const norm=t=>t.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
  const draw=()=>{
    const list=GUIDE.map((g,i)=>[g,i]).filter(([g])=>(cat==="Tout"||g[0]===cat)&&(!q||norm(g[1]+" "+g[2]+" "+g[3]).includes(norm(q))));
    $("glist").innerHTML=list.length?list.map(([g,i])=>{const ex=GUIDE_EX[i];return `<div class="glent"><div class="glh"><b>${g[1]}</b>${g[2]&&g[2]!==g[1]?`<span>(${g[2]})</span>`:""}<em>${g[0]}</em></div><p>${g[3]}</p>${ex?`<span class="glex" data-zoom="${ex.u}">Exemple : ${esc(nm(ex.k))}</span>`:""}</div>`;}).join(""):`<p class="sum">Aucun terme ne correspond.</p>`;
    document.querySelectorAll("[data-glc]").forEach(b=>b.classList.toggle("primary",b.dataset.glc===cat));
  };
  openModal(`<h2>Guide des termes</h2>
    <p class="sum">Les mots-clés sont écrits en anglais sur les cartes : voici ce qu'ils veulent dire. Survole « Exemple » pour voir une carte qui l'utilise (sur téléphone : appui long).</p>
    <div class="glbar"><input id="glq" type="search" placeholder="Chercher un terme (ex. Hidden, Legion, Accelerate…)" value="${esc(q)}">${cats.map(c=>`<button class="btn small" data-glc="${c}">${c}</button>`).join("")}</div>
    <div class="glgrid" id="glist"></div>
    <div class="b3row"><button class="btn" id="tuglb">◀ Apprendre à jouer</button><button class="btn primary" id="tuglc">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  $("glq").oninput=e=>{q=e.target.value;draw();};
  document.querySelectorAll("[data-glc]").forEach(b=>b.onclick=()=>{cat=b.dataset.glc;draw();});
  $("tuglb").onclick=()=>showTutoHub(); $("tuglc").onclick=()=>closeModal();
  draw(); setTimeout(()=>{const i=$("glq");if(i&&matchMedia("(hover:hover)").matches)i.focus();},50);
}
(function(){
  // bouton « Guide des termes » dans le panneau Actions en partie
  
  VIEW.layer("render",{id:"guide:100",order:260,file:"legacy/guide.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{const m=document.querySelector(".rfmore");if(m&&!$("rfguide")){const b=document.createElement("button");b.id="rfguide";b.className="btn small";b.textContent="Guide des termes";b.onclick=()=>showGlossary();m.appendChild(b);}}catch(e){}return r;});
  const css=`
.glbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0}
.glbar input{flex:1 1 260px;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);font:inherit}
.glgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;max-height:58vh;overflow:auto;padding:2px}
.glent{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.glh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.glh b{font-family:var(--display);font-size:17px;color:var(--gold)}.glh span{font-size:12.5px;color:var(--muted);font-style:italic}
.glh em{margin-left:auto;font-style:normal;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#77748a}
.glent p{margin:0;font-size:14px;line-height:1.45}
.glex{align-self:flex-start;font-size:12.5px;color:var(--gold);border-bottom:1px dotted rgba(216,178,90,.6);cursor:help}
`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
