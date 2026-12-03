// =====================================================================
// Guide des termes du jeu : bases, mots-clés des unités, des sorts et des équipements.
// Chaque terme a une explication en français et, si possible, une carte d'exemple survolable.
// =====================================================================
const GUIDE=[
 // [catégorie, terme tel qu'écrit sur les cartes, traduction / précision, explication, motif pour trouver une carte d'exemple]
 ["Bases","Énergie","Energy","Le chiffre dans le rond en haut à gauche d'une carte. Tu la paies en épuisant des runes, de n'importe quelle couleur.",null],
 ["Bases","Puissance","Power","Les symboles colorés sous le coût. Elle doit venir de runes de cette couleur : tu les recycles pour l'obtenir.",null],
 ["Bases","Épuiser / Redresser","Exhaust / Ready","Une carte épuisée est couchée : une unité ne peut plus bouger, une rune ne donne plus d'énergie. Tout se redresse au début de ton tour (phase Réveil).",null],
 ["Bases","Canaliser","Channel","Poser des runes du dessus de ton paquet de runes. 2 par tour ; le joueur qui commence en second en canalise 3 à son tout premier tour.",null],
 ["Bases","Recycler","Recycle","Remettre une carte (ou une rune) sous son paquet. Recycler une rune te donne 1 Puissance de sa couleur.",null],
 ["Bases","Might","Force","La force d'une unité : les dégâts qu'elle inflige en combat et ceux qu'elle encaisse avant de mourir.",null],
 ["Bases","Base","Base","La zone devant toi où arrivent tes unités jouées. Elles en partent pour aller sur les champs de bataille.",null],
 ["Bases","Champ de bataille","Battlefield","Les lieux au centre de la table, chacun avec un effet. On s'y bat pour marquer des points.",null],
 ["Bases","Conquérir","Conquer","Prendre le contrôle d'un champ que tu ne contrôlais pas : +1 point (une seule fois par champ et par tour).",/\bconquer|conquiers/i],
 ["Bases","Tenir","Hold","Au début de ton tour, chaque champ que tu contrôles te rapporte 1 point.",/\bhold|tiens\b/i],
 ["Bases","Le 8ᵉ point","Final point","À 7 points, une Conquête ne donne le 8ᵉ point que si tu as déjà marqué sur tous les champs ce tour-ci ; sinon tu pioches 1 carte. Tenir donne toujours le point.",null],
 ["Bases","Combat et affrontement","Combat / Showdown","Quand des unités des deux joueurs sont sur le même champ, il y a combat. Avant les dégâts, chacun peut jouer des sorts Action ou Réaction (l'affrontement). Puis chaque camp inflige sa Might totale.",null],
 ["Bases","Défausse / Bannir","Trash / Banish","Les cartes jouées, défaussées ou mortes vont à la défausse. Une carte bannie quitte la partie.",/banish|bannis/i],
 ["Bases","Burn out","Deck vide","Si tu dois piocher avec un deck vide, ta défausse est remélangée pour former un nouveau deck et l'adversaire marque 1 point.",null],
 ["Bases","Jeton","Token","Une carte créée par un effet (Recrue, Oiseau, Sprite…). Elle n'est pas dans ton deck et disparaît si elle quitte le jeu.",/token|jeton/i],
 ["Bases","Buff","Bonus de Might","Un bonus permanent de +1 Might posé sur une unité. Une unité ne peut en avoir qu'un à la fois.",/\[Buff\]|buff/i],
 ["Bases","Étourdir","Stun","Une unité étourdie n'inflige pas de dégâts de combat ce tour-ci.",/stun|étourdi/i],
 ["Bases","Mighty","Puissante","Une unité est Mighty quand elle a 5 Might ou plus. Certains effets ne marchent qu'avec elles.",/mighty|puissante/i],
 ["Bases","Légende","Legend","Ton personnage, posé à côté de toi toute la partie. Ses 2 couleurs fixent celles de ton deck et elle a une capacité spéciale.",null],
 ["Bases","Champion","Chosen Champion","Une unité liée à ta Légende, rangée à part : tu peux la jouer quand tu veux, comme si elle était dans ta main.",null],
 ["Bases","Signature","Signature","Cartes propres à une Légende : 3 maximum au total dans ton deck.",null],
 ["Bases","Unique","Unique","Une seule carte de ce nom dans ton deck.",null],
 // ----- unités
 ["Unités","Accelerate","Accélération","Tu peux payer 1 énergie + 1 Puissance de sa couleur en plus : l'unité arrive prête au lieu d'épuisée, et peut attaquer tout de suite.",/accelerate/i],
 ["Unités","Assault","Assaut","+1 Might (ou +N avec Assault N) quand elle attaque.",/assault/i],
 ["Unités","Shield","Bouclier","+1 Might (ou +N avec Shield N) quand elle défend.",/shield/i],
 ["Unités","Tank","Tank","Elle reçoit les dégâts de combat en premier : elle protège les autres.",/\btank\b/i],
 ["Unités","Backline","Arrière-ligne","Elle reçoit les dégâts de combat en dernier.",/backline/i],
 ["Unités","Deflect","Déviation","L'adversaire doit payer 1 Puissance de n'importe quelle couleur en plus pour la cibler avec un sort ou une capacité.",/deflect/i],
 ["Unités","Ganking","Embuscade de lane","Elle peut se déplacer directement d'un champ de bataille à un autre (sans repasser par la base).",/ganking/i],
 ["Unités","Ambush","Embuscade","Tu peux la jouer en Réaction, directement sur un champ de bataille où tu as déjà des unités. Parfait pour surprendre un attaquant.",/ambush/i],
 ["Unités","Hidden","Cachée","Pour 1 Puissance (n'importe quelle couleur), pose-la face cachée sur un champ que tu contrôles. À partir de ton prochain tour, tu peux la révéler et la jouer pour 0 énergie, même en Réaction. Si tu perds le champ, elle est perdue.",/hidden/i],
 ["Unités","Legion","Légion","Son effet ne marche que si tu as déjà joué une autre carte ce tour-ci : pense à l'ordre dans lequel tu joues.",/legion/i],
 ["Unités","Deathknell","Glas","Son effet se déclenche quand elle meurt.",/deathknell/i],
 ["Unités","Vision","Vision","Quand tu la joues, regarde la carte du dessus de ton deck ; tu peux la recycler (la mettre dessous).",/vision/i],
 ["Unités","Hunt","Chasse","Quand elle conquiert ou tient un champ, tu gagnes de l'XP (Hunt 2 = 2 XP).",/hunt/i],
 ["Unités","XP et Niveau","Experience / Level","L'XP s'accumule pendant la partie. « Niveau N » : un bonus actif tant que tu as au moins N XP. Certaines cartes dépensent de l'XP.",/\blevel|niveau/i],
 ["Unités","Temporary","Temporaire","Elle meurt au début de ta prochaine phase de Début, avant le score.",/temporary|temporaire/i],
 ["Unités","Weaponmaster","Maître d'armes","Quand tu la joues, tu peux lui attacher un de tes équipements en payant 1 Puissance de moins.",/weaponmaster/i],
 ["Unités","Show Off","Exhiber","En jouant la carte, tu peux révéler une carte de ta main (ou choisir une autre unité alliée) qui remplit la condition indiquée. Si tu le fais, tu obtiens le bonus écrit sur la carte.",/show ?off/i],
 ["Unités","Disarm","Désarmer","Quand elle attaque, l'unité ennemie ciblée a −N Might ce tour-ci (Disarm 2 = −2).",/disarm/i],
 ["Unités","Disempower","Désactiver","Retire l'état « Empowered » d'une unité : elle perd le bonus débloqué.",/disempower/i],
 ["Unités","Empower","Renforcement","Tu peux payer son coût d'Empower pour la rendre « Empowered » : ça débloque un bonus écrit sur la carte.",/empower/i],
 // ----- sorts
 ["Sorts","Sort normal","Spell","Se joue seulement pendant ton tour, quand aucun combat n'est en cours.",null],
 ["Sorts","Action","Action","Se joue pendant ton tour, et aussi pendant un combat (même celui lancé par l'adversaire).",/\baction\b/i],
 ["Sorts","Réaction","Reaction","Se joue n'importe quand : pendant le tour adverse, pendant un combat, ou en réponse à un sort.",/reaction|réaction/i],
 ["Sorts","Contre","Counter","Un sort qui en annule un autre (par exemple Defy). Le simulateur te le propose quand l'adversaire joue un sort.",/counter|contre/i],
 ["Sorts","Repeat","Répétition","Tu peux payer le coût de Repeat en plus pour refaire l'effet une seconde fois.",/repeat/i],
 ["Sorts","Predict","Prédiction","Regarde la ou les cartes du dessus de ton deck ; tu peux les recycler.",/predict/i],
 ["Sorts","Flow","Flux","Tu peux la jouer depuis ta défausse en payant son coût de Flow.",/\bflow\b/i],
 ["Bases","Recycler","Recycle","Mettre une carte sous ton deck (ou une rune sous ton deck de runes) : elle n'est pas perdue, elle reviendra plus tard.",/recycl/i],
 ["Bases","Bannir","Banish","Retirer une carte du jeu pour toute la partie : elle ne va pas dans la défausse.",/bann/i],
 ["Bases","Canaliser","Channel","Prendre une rune de ton deck de runes et la poser devant toi (2 par tour, plus avec certains effets).",/canalis|channel/i],
 ["Sorts","Burn","Brûler","Mettre la ou les cartes du dessus d'un deck directement dans la défausse (Burn 2 = 2 cartes).",/\bburn\b/i],
 // ----- équipements
 ["Équipements","Équipement","Gear","Une carte qui reste en jeu. Certains s'attachent à une unité et lui donnent un bonus ; elle les emporte partout.",null],
 ["Équipements","Equip","Équiper","Le coût à payer pour attacher l'équipement à une de tes unités.",/equip|équiper/i],
 ["Équipements","Quick-Draw","Dégainer","Se joue comme une Réaction et s'attache tout de suite à une de tes unités.",/quick-draw/i],
 ["Équipements","Deploy","Déployer","Se pose sur un champ de bataille, pas dans ta base. Si l'adversaire tient ce champ, l'équipement est détruit.",/\bdeploy/i],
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
    $("glist").innerHTML=list.length?list.map(([g,i])=>{const ex=GUIDE_EX[i];return `<div class="glent"><div class="glh"><b>${g[1]}</b>${g[2]&&g[2]!==g[1]?`<span>${g[2]}</span>`:""}<em>${g[0]}</em></div><p>${g[3]}</p>${ex?`<span class="glex" data-zoom="${ex.u}">Exemple : ${esc(nm(ex.k))}</span>`:""}</div>`;}).join(""):`<p class="sum">Aucun terme ne correspond.</p>`;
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
