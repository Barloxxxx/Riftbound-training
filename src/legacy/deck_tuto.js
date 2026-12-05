// =====================================================================
// Didacticiel « Construire son deck » : scènes animées + parcours guidé
// dans le constructeur
// =====================================================================
const DOMI={F:"",M:"",Ca:"",Ch:"",Or:"",B:""};
// champ de bataille illustré (paysage)
function tsBF(id,k,x,y,w=110){const u=typeof BF_IMG!=="undefined"&&BF_IMG[k]?imgURL(BF_IMG[k]):null;const ok=tsImgOK(u);const n=(typeof BFS!=="undefined"&&BFS[k]&&BFS[k].name)||k;
  return tsEl(id,"ts-bfc"+(ok?" art":""),`${ok?`<img src="${u}" alt="" onerror="this.parentNode.classList.remove('art');this.remove()">`:""}<b>${n}</b>`,x,y,`width:${w}px;height:${Math.round(w*744/1038)}px`);}
const DECK_SCENES=[
 {id:"d_ingr",title:"Les ingrédients d'un deck",
  caps:["Une Légende : ton personnage, avec une capacité spéciale et 2 couleurs.","Un champion lié à ta Légende, toujours disponible pendant la partie.","Un deck de 40 cartes, champion compris.","12 runes, aux couleurs de ta Légende.","3 champs de bataille : à chaque partie, un des tiens est en jeu."],
  build(){
    tsPic("leg",tsLegURL("kaisa"),"Kai'Sa (Légende)",20,40,96);tsC("leg","dim");
    tsCard("ch","kaisa",130,40,{w:96});tsC("ch","dim");
    tsPile("dk","Deck principal",252,62,0,72);tsC("dk","dim");
    tsZone("rz","12 runes",350,8,350,140,"me");tsC("rz","dim");
    tsZone("bz","3 champs de bataille",350,166,350,140,"me");tsC("bz","dim");
    return [[400,0,()=>{tsC("leg","glow","dim");}],
      [2500,1,()=>{tsC("leg","","glow");tsC("ch","glow","dim");}],
      [2500,2,()=>{tsC("ch","","glow");tsC("dk","glow","dim");let n=0;const it=setInterval(()=>{n+=2;tsPileN("dk",Math.min(40,n));if(n>=40)clearInterval(it);},50);TS.timers.push(it);}],
      [2700,3,()=>{tsC("dk","","glow");tsC("rz","","dim");for(let i=0;i<12;i++){const d=i<6?"F":"M";tsLater(i*90,()=>{const p=tsSlot("rz",i%6,6,{w:34,gap:16,top:16});tsRune("r"+i,d,p.x,i<6?28:88,34);tsC("r"+i,"pop");});}}],
      [2700,4,()=>{tsC("bz","","dim");["voidgate","zaun","targon"].forEach((k,i)=>tsLater(i*350,()=>{tsBF("b"+i,k,362+i*112,196,104);tsC("b"+i,"pop");}));}]];
  }},
 {id:"d_coul",title:"Les couleurs : ta Légende décide",
  caps:["Chaque Légende a 2 couleurs. Kai'Sa : Furie et Esprit.","La couleur d'une carte se lit dans ses runes à recycler (les symboles sous le chiffre) et sa bordure.","Ton deck ne peut contenir que des cartes de ces 2 couleurs.","Une carte d'une autre couleur est refusée : le constructeur ne la propose même pas."],
  build(){
    tsPic("leg",tsLegURL("kaisa"),"Kai'Sa (Légende)",24,40,100);
    tsEl("doms","ts-pool2",`<span class="pp d-F">Furie</span><span class="pp d-M">Esprit</span>`,24,196);tsC("doms","dim");
    tsPile("dk","Ton deck",610,120,12,64);
    tsCard("c1","star",450,10,{w:58});tsCard("c2","sentry",530,10,{w:58});tsCard("c3","o232",610,10,{w:58});
    return [[400,0,()=>{tsC("leg","glow");tsC("doms","","dim");}],
      [2400,1,()=>{tsC("leg","","glow");tsLens("L","star",160,60,140);tsLater(450,()=>tsRing("L","power","<b>Furie</b> : la couleur<br>de la carte",{cls:"red"}));}],
      [3200,2,()=>{tsLensOff("L");tsArrowEl("c1","dk");tsMv("c1",614,126);tsLater(700,()=>{tsPopOn("dk","✓ Furie","good",-16);tsC("c1","gone");tsPileN("dk",13);});tsLater(1300,()=>{tsArrowEl("c2","dk");tsMv("c2",614,126);});tsLater(2000,()=>{tsPopOn("dk","✓ Esprit","good",-16);tsC("c2","gone");tsPileN("dk",14);});}],
      [3000,3,()=>{tsMv("c3",540,130);tsLater(800,()=>{tsPopOn("c3","✗ Ordre : refusée","bad",-16);tsC("c3","hit");});tsLater(1600,()=>{tsMv("c3",610,10);tsC("c3","dim");});}]];
  }},
 {id:"d_lim",title:"Combien d'exemplaires ?",
  caps:["3 exemplaires maximum d'une même carte (champion compris).","Une carte « Unique » : 1 seul exemplaire.","Les cartes « Signature » de ta Légende : 3 au total maximum, toutes confondues."],
  build(){
    tsPile("dk","Ton deck",600,110,20,64);
    for(let i=0;i<4;i++)tsCard("s"+i,"star",60+i*80,40,{w:62});
    tsEl("u","ts-lab a","Unique : ×1",80,230);tsEl("g","ts-lab r","Signature : ×3 au total",240,230);tsC("u","dim");tsC("g","dim");
    return [[400,0,()=>{for(let i=0;i<3;i++)tsLater(i*700,()=>{tsMv("s"+i,605+i*3,114+i*3);tsPopOn("dk","×"+(i+1),"good",-16);tsPileN("dk",21+i);});}],
      [2600,null,()=>{tsMv("s3",510,114);tsLater(700,()=>{tsPopOn("s3","✗ 4ᵉ exemplaire","bad",-16);tsC("s3","hit");});tsLater(1400,()=>{tsMv("s3",300,40);tsC("s3","dim");});}],
      [2600,1,()=>{tsC("u","glow","dim");}],[2400,2,()=>{tsC("u","","glow");tsC("g","glow","dim");}]];
  }},
 {id:"d_equi",title:"Un deck équilibré",
  caps:["Environ 20 à 24 unités : ce sont elles qui prennent et gardent les champs.","Une dizaine de sorts pour gagner les combats et réagir au tour adverse.","Beaucoup de cartes à 2-3 énergie pour bien démarrer, quelques grosses (5-6) pour finir la partie.","Quelques équipements si ta Légende les aime. Et garde des réactions : c'est ce qui surprend."],
  build(){
    const piles=[["pu","Unités","s113",60],["ps","Sorts","disc",290],["pg","Équipements","s095",520]];
    piles.forEach(([id,lab,k,x])=>{tsEl(id+"l","ts-lab",lab+` <b id="${id}n">0</b>`,x,8);for(let i=0;i<3;i++){tsCard(id+i,k,x+i*14,44+i*6,{w:66});tsC(id+i,"dim");}});
    const cnt=(id,n)=>{let v=0;for(let i=0;i<3;i++)tsC(id+i,"","dim");tsC(id+"l","glow");const it=setInterval(()=>{v++;const e=document.getElementById(id+"n");if(e)e.textContent=v;if(v>=n){clearInterval(it);tsC(id+"l","","glow");}},70);TS.timers.push(it);};
    const bars=[1,4,5,4,2,1,1];
    return [[400,0,()=>cnt("pu",22)],[2700,1,()=>cnt("ps",12)],
      [2700,2,()=>{bars.forEach((h,i)=>{tsEl("cb"+i,"ts-cbar",`<i style="height:0px"></i><span>${i+1}${i===6?"+":""}</span>`,170+i*52,180);tsLater(80+i*90,()=>{const e=tsE("cb"+i);const b=e&&e.querySelector("i");if(b)b.style.height=(h*22)+"px";});});tsLater(1200,()=>tsPop("La plupart à 2-3 énergie",360,160,"ctr gold long"));}],
      [2900,3,()=>cnt("pg",5)]];
  }},
 {id:"d_runes",title:"Runes et champs de bataille",
  caps:["Répartis tes 12 runes selon tes cartes : 6/6, ou 7/5 si une couleur domine.","Une carte qui demande 2 runes Furie à recycler a besoin d'assez de runes Furie.","Choisis 3 champs de bataille qui servent ton plan (bonus en attaque si tu es agressif, pioche si tu contrôles…).","En BO3, garde aussi jusqu'à 10 cartes de sideboard pour t'adapter à l'adversaire."],
  build(){
    for(let i=0;i<12;i++)tsRune("r"+i,i<6?"F":"M",48+i*52,14,36);
    tsCard("c","star",48,110,{w:62});tsC("c","dim");
    ["voidgate","zaun","targon"].forEach((k,i)=>{tsBF("b"+i,k,200+i*130,130,118);tsC("b"+i,"dim");});
    tsPile("sb","Sideboard",620,230,10,48);tsC("sb","dim");
    return [[400,0,()=>{tsLater(300,()=>{const e=tsE("r6");if(e){e.remove();}tsRune("r6","F",48+6*52,14,36);tsC("r6","pop glow");tsPop("7 Furie / 5 Esprit",360,72,"ctr gold");});}],
      [2700,1,()=>{tsC("r6","","glow");tsC("c","glow","dim");for(let i=0;i<7;i++)tsC("r"+i,"glow");}],
      [2700,2,()=>{tsC("c","","glow");for(let i=0;i<7;i++)tsC("r"+i,"","glow");[0,1,2].forEach(i=>tsLater(i*300,()=>tsC("b"+i,"glow","dim")));}],
      [2700,3,()=>{[0,1,2].forEach(i=>tsC("b"+i,"","glow"));tsC("sb","glow","dim");}]];
  }}
];
// les noms affichés dans ces scènes


// ---------------- Parcours guidé dans le constructeur ----------------
let TUD=null;
const dSum=d=>Object.values(d.list).reduce((a,b)=>a+b,0)+(d.champ?1:0);
const dRunes=d=>Object.values(d.runes).reduce((a,b)=>a+b,0);
const DSTEPS=[
 {say:()=>"Bienvenue dans le <b>constructeur</b> ! Un deck Riftbound, c'est : <b>1 Légende</b>, <b>1 champion</b>, <b>40 cartes</b> (champion compris), <b>12 runes</b> et <b>3 champs de bataille</b>. On le construit ensemble.",target:".dbhead"},
 {say:()=>"<b>Choisis ta Légende</b> (en haut à gauche). Pour débuter, une Légende agressive comme <b>Jinx</b> ou <b>Darius</b> est simple à jouer.",target:".leggrid",auto:true,check:()=>TUD.flags.leg},
 {say:()=>{const L=LEGS[TUD.d.legend];return `<b>${L.name}</b> joue <b>${L.doms.map(x=>DOMI[x]+" "+DOMLABEL[x]).join(" et ")}</b> : seules les cartes de ces 2 couleurs te sont proposées. Le texte sous les Légendes, c'est sa capacité.`;},target:()=>document.querySelector(".leggrid+p")},
 {say:()=>"<b>Choisis ton champion</b> : une unité spéciale liée à ta Légende, qui t'attend dans sa zone pendant la partie.",target:".champrow",auto:true,check:()=>TUD.flags.champ},
 {say:()=>"<b>Ajoute des cartes</b> : un clic = +1 exemplaire (3 max), clic droit = −1. <b>Survole une carte</b> pour lire son effet en français. Ajoute-en au moins 6.",target:".dbgrid",auto:true,check:()=>Object.values(TUD.d.list).reduce((a,b)=>a+b,0)>=6},
 {say:()=>`Tu as <b>${dSum(TUD.d)}/40</b> cartes. Pour un premier deck, vise <b>20-24 unités</b>, <b>10-14 sorts</b>, quelques équipements, surtout des cartes à <b>2-3 énergie</b> et quelques grosses pour finir. Finis à la main, ou laisse-moi compléter selon ces conseils.`,target:()=>document.querySelector(".dbright")||document.querySelector(".dbgrid"),btn:"Compléter pour moi",onBtn:()=>{dAutoFill(TUD.d);dRedraw();},gate:()=>dSum(TUD.d)===40,gateMsg:"Il faut 40 cartes pour continuer."},
 {say:()=>"Passons aux runes : <b>ouvre l'onglet Runes</b>.",target:'[data-dbtab="rune"]',auto:true,check:()=>DB.type==="rune"},
 {say:()=>{const L=LEGS[TUD.d.legend];return `<b>12 runes</b>, réparties entre ${L.doms.map(x=>DOMI[x]+" "+DOMLABEL[x]).join(" et ")}. 6/6 est un bon départ ; mets-en plus de la couleur de tes cartes qui demandent des runes à recycler. Clic = +1, clic droit = −1.`;},target:".dbrunegrid",gate:()=>dRunes(TUD.d)===12,gateMsg:"Il faut exactement 12 runes."},
 {say:()=>"<b>Onglet Champs de bataille</b> : choisis-en <b>3</b>. En partie, un des tiens est en jeu (tiré au hasard, ou choisi en BO3). Survole-les pour lire leur effet.",target:()=>DB.type==="bf"?document.querySelector(".dbbfgrid"):document.querySelector('[data-dbtab="bf"]'),gate:()=>TUD.d.bfs.length===3,gateMsg:"Choisis 3 champs de bataille."},
 {say:()=>"Dernière étape : <b>donne un nom</b> à ton deck (panneau de droite) puis clique <b>Enregistrer</b>.",target:"#dsave2",auto:true,check:()=>{const o=loadDecks().find(x=>x.id===TUD.d.id);return !!o&&!validateDeck(o).length;}},
 {say:()=>"<b>Ton deck est prêt !</b> Tu le retrouves dans « Nouvelle partie », rubrique <b>Mes decks</b>, pour toi comme pour l'adversaire. Le meilleur test : une partie contre le bot Facile.",target:"#dsave2",last:true}
];
function dRedraw(){const ev=document.querySelector('[data-dbtab="'+(["bf","rune"].includes(DB.type)?DB.type:"all")+'"]');if(ev)ev.click();}
function dAutoFill(d){
  const pool=poolFor(d);
  const byName=()=>{const m={};for(const [k,n] of Object.entries(d.list))m[nm(k)]=(m[nm(k)]||0)+n;if(d.champ)m[nm(d.champ)]=(m[nm(d.champ)]||0)+1;return m;};
  const sigN=()=>Object.entries(d.list).filter(([k])=>sigLegend(k)).reduce((a,[,n])=>a+n,0);
  const can=k=>{const c=C[k];if(!c||c.type==="token")return false;const bn=byName();if((bn[nm(k)]||0)>=(c.unique?1:3))return false;if(sigLegend(k)&&sigN()>=3)return false;return true;};
  const cnt=t=>Object.entries(d.list).filter(([k])=>C[k].type===t).reduce((a,[,n])=>a+n,0);
  const need={unit:22,spell:12,gear:5}, order=[2,3,1,4,5,6,7,8,9,0];
  for(const t of ["unit","spell","gear"]) for(const e of order){
    for(const k of pool.filter(k=>C[k].type===t&&(e>=7?C[k].e>=7:C[k].e===e)).sort((a,b)=>C[a].name.localeCompare(C[b].name))){
      let i=0; while(i<3&&cnt(t)<need[t]&&dSum(d)<40&&can(k)){d.list[k]=(d.list[k]||0)+1;i++;}
      if(cnt(t)>=need[t]||dSum(d)>=40)break;
    }
    if(cnt(t)>=need[t]||dSum(d)>=40)continue;
  }
  for(const k of pool.filter(k=>C[k].type==="unit"))while(dSum(d)<40&&can(k))d.list[k]=(d.list[k]||0)+1;
}
function startDeckLesson(){
  if(typeof hideHome==="function"&&G) {}
  showDeckManager(); const n=$("dnew"); if(n) n.click();
  TUD={step:0,d:DB.deck,flags:{}};
  dBubble();
}
function dBubble(){
  let b=$("tububble");
  if(!TUD){if(b&&!TUL)b.remove();document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));if(!TUL)tuSpot(null);return;}
  if(!b){b=document.createElement("div");b.id="tububble";document.body.appendChild(b);}
  b.classList.add("deck");
  const st=DSTEPS[TUD.step];
  const ok=st.gate?st.gate():true;
  b.innerHTML=`<div class="tuh"><b>Construire son deck</b><span>${TUD.step+1}/${DSTEPS.length}</span></div><div class="tut">${st.say()}</div>
    <div class="tub">${st.auto?`<span class="sum">À toi : fais l'action indiquée.</span>`:`${st.btn?`<button class="btn small" id="tdbtn">${st.btn}</button>`:""}<button class="btn small primary" id="tdnext" ${ok?"":"disabled"} title="${ok?"":st.gateMsg||""}">${st.last?"Terminer ✓":"Suivant ▶"}</button>`}
    <button class="btn small" id="tdquit">Quitter</button></div>${!ok&&st.gateMsg?`<div class="sum" style="margin-top:4px">${st.gateMsg}</div>`:""}`;
  if($("tdbtn")) $("tdbtn").onclick=()=>{st.onBtn();setTimeout(dBubble,50);};
  if($("tdnext")) $("tdnext").onclick=()=>{if(st.last){TU.deck=1;tuSave();TUD=null;dBubble();closeModal();setTimeout(()=>{openModal(`<h2>✓ Deck construit !</h2><p>Lance une partie avec ton nouveau deck pour le tester.</p><div class="b3row"><button class="btn primary" id="tdplay">Jouer contre le bot Facile</button><button class="btn" id="tdhub">Retour au didacticiel</button></div>`);$("tdplay").onclick=()=>{closeModal();if(typeof setAILevel==="function")setAILevel(1);showDeckPicker();};$("tdhub").onclick=showTutoHub;},50);return;}TUD.step++;dBubble();};
  $("tdquit").onclick=()=>{TUD=null;dBubble();};
  dHighlight();
}
function dHighlight(){
  document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));
  if(!TUD){tuSpot(null);return;} const st=DSTEPS[TUD.step];
  let t=null;try{t=typeof st.target==="function"?st.target():document.querySelector(st.target);}catch(e){}
  tuSpot(t||null);
  if(t){t.classList.add("tuhl");if(TUD.scrolled!==TUD.step){TUD.scrolled=TUD.step;t.scrollIntoView({behavior:"smooth",block:"nearest"});}}
}
document.addEventListener("click",e=>{if(!TUD||!e.target.closest)return;if(e.target.closest("[data-leg]"))TUD.flags.leg=true;if(e.target.closest("[data-champ]"))TUD.flags.champ=true;},true);
setInterval(()=>{
  if(!TUD) return;
  if(!$("modal").classList.contains("show")||!document.querySelector(".dbhead")){ if(!document.querySelector(".dbhead")&&TUD.step<DSTEPS.length-1&&!TUD.gone){TUD.gone=Date.now();} if(TUD.gone&&Date.now()-TUD.gone>2500){TUD=null;dBubble();} return; }
  TUD.gone=0; TUD.d=DB.deck||TUD.d;
  const st=DSTEPS[TUD.step];
  if(st.auto&&st.check&&st.check()){TUD.step++;dBubble();return;}
  const nb=$("tdnext"); if(nb&&st.gate){const ok=st.gate();if(nb.disabled===ok){dBubble();return;}}
  if(st.say&&TUD.lastSay!==TUD.step+"|"+st.say()){TUD.lastSay=TUD.step+"|"+st.say();dBubble();return;}
  dHighlight();
},450);
(function(){const s=document.createElement("style");s.textContent=`body #tububble.deck,body.rb-modal-open:not(#rb-none) #tububble.deck{left:auto;right:14px;bottom:14px!important;top:auto!important;transform:none;width:min(380px,92vw)}
#tububble.deck.shake{animation:none}
.ts-bfc{border-radius:8px;overflow:hidden;border:1px solid #39406a;background:linear-gradient(180deg,#1f1a3d,#141a2e);box-shadow:0 6px 14px rgba(0,0,0,.45);display:flex;align-items:flex-end}
.ts-bfc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.ts-bfc b{position:relative;width:100%;padding:12px 6px 4px;font-size:10.5px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.85))}
.ts-bfc.dim{opacity:.3}
.ts-cbar{width:40px;height:140px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px}.ts-cbar i{display:block;width:30px;border-radius:5px 5px 0 0;background:linear-gradient(180deg,#f0d79a,var(--gold));transition:height .7s cubic-bezier(.3,.8,.3,1)}.ts-cbar span{font-size:12px;color:var(--muted)}
@media(max-width:700px){body.rb-modal-open:not(#rb-none) #tububble.deck,body #tububble.deck{right:3vw;bottom:74px!important}}`;document.head.appendChild(s);})();
