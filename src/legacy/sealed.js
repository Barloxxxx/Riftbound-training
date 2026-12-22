// =====================================================================
// Mode Scellé : 6 boosters, deck de 25 cartes minimum, 3 domaines maximum
// (règles du Scellé Riftbound : runes fournies, champs vierges autorisés,
// Légende et champion facultatifs : s'il en manque un, 1 carte de plus à ta première phase
// de début de tour, TR 602.4.a.5. En option : une Légende « prêtée » de tes couleurs)
// =====================================================================
(function(){
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const DOMS=["F","Ca","M","B","Ch","Or"];
  const DLAB=d=>{const l=(typeof DOMLABEL!=="undefined"&&DOMLABEL[d])||d;return typeof isEN==="function"&&isEN()?trEN(l):l;};
  const DCOLOR={F:"#e0573f",Ca:"#4fae7a",M:"#4f8fe0",B:"#e39a3b",Ch:"#a05ad8",Or:"#e7c66b"};
  const SETS=[["ogn","Origins"],["sfd","Spiritforged"],["unl","Unleashed"],["ven","Vendetta"],["rad","Radiance"],["mix","Mélange de toutes"]];
  const LS={get:(k,d)=>{try{return JSON.parse(APP_RUNTIME.storage.getItem(k))??d;}catch(e){return d;}},set:(k,v)=>{try{APP_RUNTIME.storage.setItem(k,JSON.stringify(v));}catch(e){}}};
  // ---------- cartes disponibles par extension ----------
  const USED=new Set();for(const D of Object.values(DECKS)){try{const L=typeof D.list==="string"?JSON.parse(D.list):D.list||{};Object.keys(L).forEach(x=>USED.add(x));if(D.champ)USED.add(D.champ);}catch(e){}}
  const codeOf=k=>{const c=C[k];return c&&c.set&&c.num?c.set+"-"+String(c.num).padStart(3,"0"):null;};
  const domsOf=k=>{const c=C[k]||{};const d=Array.isArray(c.doms)&&c.doms.length?c.doms:(c.dom&&DOMS.includes(c.dom)?[c.dom]:[]);return d.filter(x=>DOMS.includes(x));};
  function canon(){ // une seule clé par carte réelle
    const by={};for(const k of Object.keys(C)){const c=C[k];if(!c||c.token||!c.set||!c.num||!["unit","spell","gear"].includes(c.type))continue;if(k==="train"||k==="back")continue;
      const code=codeOf(k);const prev=by[code];if(!prev||(USED.has(k)&&!USED.has(prev)))by[code]=k;}
    return Object.values(by);
  }
  let POOLS=null;
  const hash=s=>{let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0);};
  function rarity(k){
    const r=String(C[k].rar||"").toLowerCase();
    if(/^comm/.test(r))return 0;if(/peu|uncomm/.test(r))return 1;if(/^rare/.test(r))return 2;if(/pique|epic|showcase/.test(r))return 3;
    const c=C[k];if(c.sup==="Champion")return hash(k)%3===0?3:2;if(/signature/i.test(c.sup||""))return 3;
    const h=hash(k)%100;return h<42?0:h<74?1:h<92?2:3;
  }
  function pools(){
    if(POOLS)return POOLS;const P={};
    for(const [s] of SETS)P[s]={r:[[],[],[],[]],legs:[],bfs:[]};
    for(const k of canon()){const s=C[k].set;if(!P[s])continue;P[s].r[rarity(k)].push(k);P.mix.r[rarity(k)].push(k);}
    for(const [k,L] of Object.entries(LEGS)){if(!L||!L.doms)continue;let s=(L.id||"").split("-")[0];
      if(!s&&typeof RB_CODES!=="undefined"){const e=Object.entries(RB_CODES).find(([c,[n,t]])=>t==="L"&&(n===L.name||L.name.endsWith(", "+n)));if(e)s=e[0].slice(0,3).toLowerCase();}
      if(P[s]){P[s].legs.push(k);P.mix.legs.push(k);}}
    const buildable=typeof BUILD_BFS==="function"?BUILD_BFS():Object.keys(BFS);
    for(const b of buildable){if(!BFS[b])continue;let s=null;if(typeof RB_CODES!=="undefined"){const e=Object.entries(RB_CODES).find(([c,[n,t]])=>t==="B"&&n===BFS[b].name);if(e)s=e[0].slice(0,3).toLowerCase();}
      if(s&&P[s]){P[s].bfs.push(b);}P.mix.bfs.push(b);}
    POOLS=P;return P;
  }
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  // booster de 14 cartes : 7 communes, 3 peu communes, 2 rares ou mieux, 1 carte au hasard, 1 champ de bataille ou Légende
  function booster(set){
    const P=pools()[set];const R=P.r;const out=[];
    const from=i=>{for(let j=i;j>=0;j--)if(R[j].length)return pick(R[j]);for(let j=i;j<4;j++)if(R[j].length)return pick(R[j]);return null;};
    for(let i=0;i<7;i++)out.push(from(0));for(let i=0;i<3;i++)out.push(from(1));
    for(let i=0;i<2;i++)out.push(Math.random()<.18?from(3):from(2));
    const x=Math.random();out.push(x<.5?from(0):x<.8?from(1):x<.95?from(2):from(3));
    const last=Math.random();
    if(last<.22&&P.legs.length)out.push("L:"+pick(P.legs));else if(P.bfs.length)out.push("B:"+pick(P.bfs));else out.push(from(0));
    return out.filter(Boolean);
  }
  function openPool(set){const packs=[];for(let i=0;i<6;i++)packs.push(booster(set));return packs;}
  function poolCounts(packs){const cards={},legs=new Set(),bfs=new Set();for(const p of packs)for(const k of p){if(k.startsWith("L:"))legs.add(k.slice(2));else if(k.startsWith("B:"))bfs.add(k.slice(2));else cards[k]=(cards[k]||0)+1;}return {cards,legs:[...legs],bfs:[...bfs]};}
  // ---------- construction automatique ----------
  const cscore=k=>{const c=C[k];let s=[1,1.8,2.8,3.6][rarity(k)];if(c.type==="unit")s+=.6+Math.min(1,(c.might||0)/Math.max(1,c.e||1))*.6;if(c.sup==="Champion")s+=1;if((c.e||0)>=7)s-=.6;if(!FX[k]&&c.type==="spell")s-=.5;return s;};
  // ---------- conseils : couleurs et construction ----------
  const n25=25, CONSEIL_U=15, CONSEIL_2=5; // 25 : règle (TR 602.4.a.2). 15 unités et 5 à 2 énergies : conseils de Riot (« Preparing for the Unleashed Pre-Rift »)
  const ener=k=>C[k].e||0, unite=k=>C[k].type==="unit", petite=k=>unite(k)&&ener(k)<=2;
  const dans=(k,dd)=>domsOf(k).every(d=>dd.includes(d));
  const jouables=(pool,dd)=>{const r={n:0,u:0,p:0,l:[]};for(const [k,n] of Object.entries(pool.cards))if(dans(k,dd)){r.n+=n;if(unite(k))r.u+=n;if(petite(k))r.p+=n;for(let i=0;i<n;i++)r.l.push(k);}return r;};
  function note(pool,dd){const j=jouables(pool,dd);const s=j.l.map(cscore).sort((a,b)=>b-a).slice(0,n25).reduce((a,b)=>a+b,0);
    return s+Math.min(j.u,CONSEIL_U)*.5+Math.min(j.p,CONSEIL_2)*.4+(pool.legs.some(l=>(LEGS[l].doms||[]).every(d=>dd.includes(d)))?2:0)+Math.min(7,Math.max(0,j.n-n25))*.3-(dd.length>2?14:0);}
  // les 3 meilleures associations : 2 couleurs, et une 3e seulement s'il n'y a pas assez de cartes
  function propositions(pool){const vues=new Set(),out=[];
    for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){let dd=[DOMS[i],DOMS[j]];
      if(jouables(pool,dd).n<n25)dd=DOMS.filter(d=>!dd.includes(d)).map(d=>[...dd,d]).sort((a,b)=>note(pool,b)-note(pool,a))[0];
      const id=DOMS.filter(d=>dd.includes(d)).join();if(vues.has(id)||jouables(pool,dd).n<n25)continue;vues.add(id);out.push({doms:dd,s:note(pool,dd)});}
    return out.sort((a,b)=>a.doms.length-b.doms.length||b.s-a.s).slice(0,3).map(p=>{const j=jouables(pool,p.doms);
      return {...p,...j,stars:[...new Set(j.l)].sort((a,b)=>cscore(b)-cscore(a)).slice(0,3)};});}
  const total=d=>Object.values(d.list).reduce((a,b)=>a+b,0)+(d.champ?1:0);
  const cartesDe=d=>[...Object.entries(d.list).flatMap(([k,n])=>Array(n).fill(k)),...(d.champ?[d.champ]:[])];
  function completer(d,pool){ // complète jusqu'à 25 en gardant ce qui est déjà choisi
    const L=cartesDe(d);let t=L.length,u=L.filter(unite).length,p=L.filter(petite).length,g=L.filter(k=>ener(k)>=6).length;
    const reste={};for(const [k,n] of Object.entries(pool.cards))if(dans(k,d.doms)){const r=n-(d.list[k]||0)-(d.champ===k?1:0);if(r>0)reste[k]=r;}
    while(t<n25){let b=null,bs=-99;for(const k of Object.keys(reste)){const s=cscore(k)+(unite(k)&&u<CONSEIL_U?1.5:0)+(petite(k)&&p<CONSEIL_2?1:0)-(ener(k)>=6&&g>=4?3:0);if(s>bs){bs=s;b=k;}}
      if(!b)break;d.list[b]=(d.list[b]||0)+1;if(!--reste[b])delete reste[b];t++;if(unite(b))u++;if(petite(b))p++;if(ener(b)>=6)g++;}
    return d;}
  const pretables=dd=>Object.keys(LEGS).filter(l=>(LEGS[l].id||"")&&(LEGS[l].doms||[]).length&&LEGS[l].doms.every(x=>dd.includes(x)));
  function autoBuild(pool,o={}){
    const doms=o.doms||(propositions(pool)[0]||{doms:DOMS.slice(0,3)}).doms;
    const d=completer({doms:doms.slice(),legend:null,borrowed:false,champ:null,list:{},bfs:[],runes:{}},pool);
    d.legend=pool.legs.find(l=>(LEGS[l].doms||[]).every(x=>doms.includes(x)))||null;
    if(!d.legend&&o.pret){d.legend=pick(pretables(doms))||null;d.borrowed=!!d.legend;}
    const lc=LEG_CHAMPS[d.legend]||[],ch=Object.keys(d.list).filter(k=>C[k].sup==="Champion"&&unite(k)).sort((a,b)=>cscore(b)-cscore(a));
    const champ=ch.find(k=>lc.includes(k)||lc.some(x=>C[x]&&C[x].name===C[k].name))||ch[0]||null;
    if(champ){d.champ=champ;d.list[champ]--;if(!d.list[champ])delete d.list[champ];}
    d.bfs=pool.bfs.slice(0,3);while(d.bfs.length<3)d.bfs.push("blank");
    autoRunes(d);return d;}
  function runesFor(doms,list,champ){
    const w={};doms.forEach(d=>w[d]=1);
    for(const [k,n] of [...Object.entries(list),...(champ?[[champ,1]]:[])])for(const [d,p] of Object.entries(C[k].p||{}))if(w[d]!=null)w[d]+=p*n;
    const tot=Object.values(w).reduce((a,b)=>a+b,0);const r={};let s=0;
    doms.forEach(d=>{r[d]=Math.max(2,Math.round(12*w[d]/tot));s+=r[d];});
    while(s>12){const d=doms.slice().sort((a,b)=>r[b]-r[a])[0];r[d]--;s--;}
    while(s<12){const d=doms.slice().sort((a,b)=>w[b]/r[b]-w[a]/r[a])[0];r[d]++;s++;}
    return r;}
  const domsCartes=d=>DOMS.filter(x=>cartesDe(d).some(k=>domsOf(k).includes(x)));
  function autoRunes(d){if(d.runesManual&&Object.values(d.runes).reduce((a,b)=>a+b,0)===12&&Object.keys(d.runes).every(x=>!d.runes[x]||deckDoms(d).includes(x)))return;
    const dd=domsCartes(d).slice(0,3);d.runes=dd.length?runesFor(dd,d.list,d.champ):{};d.runesManual=false;}
  // ---------- état ----------
  const legOK=d=>!d.legend||!!LEGS[d.legend]; // sans Légende : autorisé
  let S=LS.get("rb_sealed",null); // {set,packs,deck:{doms,legend,borrowed,champ,list,bfs,runes},opened}
  const save=()=>LS.set("rb_sealed",S);
  // partie commencée avec l'ancienne interface : on garde les boosters et le deck
  if(S&&S.packs&&S.ouverts==null){S.ouverts=S.opened?6:0;const d=S.deck||(S.deck={list:{},champ:null,legend:null,bfs:["blank","blank","blank"],runes:{}});
    if(total(d)>0){d.doms=deckDoms(d).slice(0,3);d.choisi=true;}else{d.doms=[];d.legend=null;d.borrowed=false;}}
  {const sd=LS.get("rb_sealed_decks",null);if(sd&&sd.P&&sd.O&&legOK(sd.P)&&legOK(sd.O)){DECKS.sealed_P=sd.P;DECKS.sealed_O=Object.assign(sd.O,{aiOnly:true});}}
  {const sn=LS.get("rb_sealed_net",null);if(sn&&legOK(sn))DECKS.sealed_net=sn;}
  if(!BFS.blank)BFS.blank={name:"Champ vierge",eff:"Aucun effet (champ vierge du Scellé)."};
  function deckDoms(d){const s=new Set();for(const k of Object.keys(d.list))domsOf(k).forEach(x=>s.add(x));if(d.champ)domsOf(d.champ).forEach(x=>s.add(x));(LEGS[d.legend]&&LEGS[d.legend].doms||[]).forEach(x=>s.add(x));return [...s];}
  function errors(d){const e=[];const n=Object.values(d.list).reduce((a,b)=>a+b,0)+(d.champ?1:0);
    if(n<25)e.push(`Il faut au moins 25 cartes (champion compris) : ${n} pour l'instant.`);
    const dd=deckDoms(d);if(dd.length>3)e.push(`3 domaines maximum (cartes, Légende et runes) : tu en as ${dd.length} (${dd.map(DLAB).join(", ")}).`);
    const r=Object.values(d.runes).reduce((a,b)=>a+b,0);if(r!==12)e.push(`Il faut 12 runes : ${r} pour l'instant.`);
    if(Object.keys(d.runes).some(x=>d.runes[x]>0&&!dd.includes(x)))e.push("Tes runes doivent être des domaines de ton deck.");
    if(!legOK(d))e.push("Choisis une Légende.");
    if(new Set(d.bfs).size+d.bfs.filter(b=>b==="blank").length-(d.bfs.includes("blank")?1:0)<3||d.bfs.length!==3)e.push("Choisis 3 champs de bataille (les champs vierges comptent).");
    return e;}
  // ---------- interface ----------
  // 4 étapes : ouvrir, couleurs, cartes, jouer. Une seule consigne par écran.
  const BOOST="./boosters/"; // ogn, sfd, unl, ven, rad, mix (.webp)
  const ETAPES=[["ouvrir","Ouvrir"],["couleurs","Couleurs"],["cartes","Cartes"],["jouer","Jouer"]];
  const RL=["Commune","Peu commune","Rare","Épique"];
  let ov=null,view="home",packI=0,ftype="all",onglet="reserve",libre=null,minuteurs=[];
  const nomSet=s=>(SETS.find(x=>x[0]===s)||[0,""])[1];
  const img=k=>{try{return cardImg(k)||"";}catch(e){return "";}};
  const imgL=l=>{try{return LEGEND_IMG[l]?imgURL(LEGEND_IMG[l]):"";}catch(e){return "";}};
  const imgB=b=>{try{return BF_IMG[b]?imgURL(BF_IMG[b]):"";}catch(e){return "";}};
  const fam=u=>u?`<img src="${E(imgThumb(u,400))}" alt="" decoding="async" draggable="false" onerror="this.remove()">`:"";
  const rune=d=>{try{return imgThumb(runeImg(d),400);}catch(e){return "";}};
  const puce=d=>`<i class="sx-puce" style="--d:${DCOLOR[d]}"></i>`;
  const s_=n=>n>1?"s":"";
  const poolS=()=>poolCounts(S.packs);
  const plusTard=(f,ms)=>{const t=setTimeout(()=>{if(ov)f();},ms);minuteurs.push(t);return t;};
  const stop=()=>{minuteurs.forEach(clearTimeout);minuteurs=[];};
  function close(){stop();if(ov){ov.remove();ov=null;}document.body.classList.remove("r2open");}
  function open(){if(!ov){ov=document.createElement("div");ov.id="sealed";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Mode Scellé");document.body.appendChild(ov);document.body.classList.add("r2open");ov.addEventListener("click",onClick);}draw();}
  window.rbScelle={openPool,poolCounts,propositions,autoBuild,errors,jouables,total}; // pour les tests
  window.showSealed=()=>{view="home";packI=0;open();};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ov&&!document.querySelector("#modal.show,#mzoom.show"))close();});
  const va=v=>{stop();view=v;memeVue="";draw();};
  const atteint=v=>v==="ouvrir"||(S&&S.opened&&(v==="couleurs"||(S.deck.choisi&&v==="cartes")||(v==="jouer"&&S.deck.choisi&&total(S.deck)>=n25)));
  const tete=()=>`<header class="sx-tete"><button class="sx-x" data-sc="close" aria-label="Fermer">✕</button><b class="sx-nom">Scellé${view==="home"?"":` · ${E(nomSet(S.set))}`}</b>${view==="home"?"":`<nav class="sx-pas" aria-label="Étapes">${ETAPES.map(([v,n],i)=>`<button data-sxva="${v}" class="${v===view?"ici":""}" ${v===view?'aria-current="step"':""} ${atteint(v)?"":"disabled"}><i>${i+1}</i><span>${n}</span></button>`).join("")}</nav>`}<button class="sx-lien" data-sc="new" ${view==="home"?"hidden":""}>Recommencer</button></header>`;
  const titre=(t,s)=>`<div class="sx-titre"><h2>${t}</h2><p>${s}</p></div>`;
  const pose=h=>{ov.innerHTML=h;const c=ov.querySelector(".sx-corps");if(c)c.scrollTop=0;};
  function draw(){if(!ov)return;ov.className="v-"+view;({home:vAccueil,ouvrir:vOuvrir,couleurs:vCouleurs,cartes:vCartes,jouer:vJouer})[view]();}

  // ----- accueil
  function vAccueil(){
    const rep=S&&S.packs?`<button class="sx-reprise" data-sc="resume"><img src="${BOOST}${S.set}.webp" alt=""><span><b>Reprendre ton Scellé ${E(nomSet(S.set))}</b><small>${!S.opened?`Booster ${Math.min(6,(S.ouverts||0)+1)} sur 6`:`Deck : ${total(S.deck)} carte${s_(total(S.deck))} sur ${n25}`}</small></span><i>▶</i></button>`:"";
    pose(`${tete()}<div class="sx-corps"><div class="sx-acc">
      ${titre("Joue avec ce que tu tires","Ouvre 6 boosters, construis un deck avec ces cartes, puis affronte le bot ou un ami.")}
      ${rep}
      <h3>Choisis tes boosters</h3>
      <div class="sx-boosters">${SETS.map(([s,n],i)=>`<button data-scset="${s}" style="--i:${i}"><img src="${BOOST}${s}.webp" alt="" draggable="false"><b>${s==="mix"?"Mélange":E(n)}</b><small>${s==="mix"?"Toutes les extensions":`${pools()[s].r.reduce((a,b)=>a+b.length,0)} cartes possibles`}</small></button>`).join("")}</div>
      <section class="sx-regles"><h3>Ce qui change en Scellé</h3><ul>
        <li><b>25 cartes</b><span>au lieu de 40, champion compris. Tu peux en mettre plus.</span></li>
        <li><b>3 couleurs</b><span>au maximum, au lieu de 2.</span></li>
        <li><b>Sans limite</b><span>Tu as tiré 5 fois la même carte ? Joue les 5.</span></li>
        <li><b>Légende et champion</b><span>facultatifs. S'il en manque, tu pioches 1 carte de plus au premier tour.</span></li></ul>
        <p>Les 12 runes sont fournies. S'il te manque des champs de bataille, des champs vierges les remplacent.</p></section>
      <p class="sx-petit">Raretés exactes pour Origins et Unleashed, estimées pour les autres. Seules les cartes déjà jouables sur le site peuvent sortir.</p></div></div>`);}

  // ----- 1. ouvrir
  let ouvert=false;
  function faceDe(k){
    if(k.startsWith("L:")){const l=k.slice(2);return {n:LEGS[l].name,u:imgL(l),r:4,b:"Légende"};}
    if(k.startsWith("B:")){const b=k.slice(2);return {n:BFS[b].name,u:imgB(b),r:0,b:"Champ",bf:1};}
    const r=rarity(k);return {n:nm(k),u:img(k),r,b:r>1?RL[r]:""};}
  function vOuvrir(){
    const vu=packI<(S.ouverts||0);ouvert=vu;const p=S.packs[packI];
    pose(`${tete()}<div class="sx-scene ${vu?"fini":""}">
      <div class="sx-eventail">${p.map((k,i)=>{const f=faceDe(k);return `<button class="sx-c r${f.r} ${f.bf?"sx-bf":""} ${vu?"vu":""}" data-sxc="${i}" style="--i:${i}" aria-label="${vu?E(f.n):"Carte cachée"}"><span class="sx-dos"></span><span class="sx-face">${fam(f.u)}<em>${E(f.n)}</em></span>${f.b?`<i>${E(f.b)}</i>`:""}</button>`;}).join("")}</div>
      ${vu?"":`<button class="sx-paquet" data-sc="dechire" aria-label="Ouvrir le booster ${packI+1}"><span class="bas"><img src="${BOOST}${S.set}.webp" alt=""></span><span class="haut"><img src="${BOOST}${S.set}.webp" alt=""></span><u></u></button>`}</div>
      <footer class="sx-pied"><div class="sx-minis">${S.packs.map((_,i)=>`<button data-sxp="${i}" class="${i<(S.ouverts||0)?"ok":""} ${i===packI?"ici":""}" ${i<=(S.ouverts||0)?"":"disabled"} aria-label="Booster ${i+1}"><img src="${BOOST}${S.set}.webp" alt=""></button>`).join("")}</div><div class="sx-act"></div></footer>`);
    if(vu)ov.querySelectorAll(".sx-c").forEach((e,i)=>zoomer(e,p[i]));
    piedOuvrir();}
  function zoomer(e,k){const f=faceDe(k);if(f.u){e.dataset.zoom=f.u;if(f.bf)e.dataset.wide="1";}e.setAttribute("aria-label",f.n);}
  function piedOuvrir(){const a=ov.querySelector(".sx-act");if(!a)return;const reste=ov.querySelectorAll(".sx-c:not(.vu)").length;
    a.innerHTML=!ouvert?`<button class="btn" data-sc="allopen">Tout ouvrir</button><button class="btn primary" data-sc="dechire">Ouvrir le booster ${packI+1}</button>`
      :reste?`<span class="sx-astuce">Touche les cartes qui brillent</span><button class="btn primary" data-sc="retourne">Tout retourner</button>`
      :packI<5?`${(S.ouverts||0)<6?`<button class="btn" data-sc="allopen">Tout ouvrir</button>`:""}<button class="btn primary" data-sc="nextpack">Booster suivant ▶</button>`
      :`<button class="btn primary" data-sc="nextpack">Choisir mes couleurs ▶</button>`;}
  function retourne(i){const e=ov.querySelectorAll(".sx-c")[i];if(!e||e.classList.contains("vu"))return;e.classList.add("vu");e.classList.remove("attend");zoomer(e,S.packs[packI][i]);
    if(!ov.querySelector(".sx-c:not(.vu)")){S.ouverts=Math.max(S.ouverts||0,packI+1);save();ov.querySelectorAll(".sx-minis button").forEach((b,j)=>{b.classList.toggle("ok",j<S.ouverts);b.disabled=j>S.ouverts;});piedOuvrir();}}
  function dechire(){if(ouvert)return;ouvert=true;const sc=ov.querySelector(".sx-scene");const calme=matchMedia("(prefers-reduced-motion:reduce)").matches;
    sc.classList.add("ouvre");const a=ov.querySelector(".sx-act");if(a)a.innerHTML="";const t0=calme?0:1000;
    plusTard(()=>{sc.classList.add("fini");const pq=sc.querySelector(".sx-paquet");if(pq)pq.remove();},t0);
    const p=S.packs[packI];p.forEach((k,i)=>{const f=faceDe(k);plusTard(()=>{if(f.r>=2){const e=ov.querySelectorAll(".sx-c")[i];if(e&&!e.classList.contains("vu"))e.classList.add("attend");}else retourne(i);},t0+(calme?0:650+i*150));});
    plusTard(piedOuvrir,t0+(calme?0:650+p.length*150));}

  // ----- 2. couleurs
  function vCouleurs(){
    const pool=poolS(),pr=propositions(pool),d=S.deck;if(!libre)libre=(d.choisi?d.doms:(pr[0]||{doms:[]}).doms).slice();
    const j=jouables(pool,libre),pareil=p=>p.doms.length===libre.length&&p.doms.every(x=>libre.includes(x));
    pose(`${tete()}<div class="sx-corps"><div class="sx-cou">${titre("Choisis tes couleurs",!pr.length?"Touche les couleurs que tu veux jouer.":pr[0].doms.length>2?"Avec ces boosters, 2 couleurs ne donnent pas 25 cartes : il t'en faut 3, le maximum.":"Reste à 2 couleurs si tu peux : tu auras plus souvent la bonne rune. Une 3e est permise.")}
      <div class="sx-props">${pr.map((p,i)=>`<button class="sx-prop ${pareil(p)?"on":""}" data-sxprop="${p.doms.join()}" style="--a:${DCOLOR[p.doms[0]]};--b:${DCOLOR[p.doms[1]]};--c:${DCOLOR[p.doms[2]||p.doms[1]]}">${i?"":`<i class="sx-reco">Conseillé</i>`}<span class="sx-trio">${p.stars.map(k=>`<span>${fam(img(k))}</span>`).join("")}</span><b>${p.doms.map(DLAB).map(E).join(" + ")}</b><small>${p.n} cartes jouables, dont ${p.u} unités${pool.legs.some(l=>(LEGS[l].doms||[]).every(x=>p.doms.includes(x)))?" · ta Légende":""}</small></button>`).join("")}</div>
      <h3>Ou compose toi-même</h3>
      <div class="sx-doms">${DOMS.map(x=>{const n=Object.entries(pool.cards).reduce((a,[k,v])=>a+(domsOf(k).includes(x)?v:0),0);return `<button class="${libre.includes(x)?"on":""}" data-sxdom="${x}" aria-pressed="${libre.includes(x)}" style="--d:${DCOLOR[x]};background-image:linear-gradient(#0000 30%,#0b0a14ee 88%),url('${E(rune(x))}')"><b>${E(DLAB(x))}</b><small>${n} carte${s_(n)}</small></button>`;}).join("")}</div></div></div>
      <footer class="sx-pied"><div class="sx-bilan ${j.n<n25?"non":""}">${libre.length?`<b>${j.n} cartes jouables</b><small>${j.n<n25?`Il en faut au moins ${n25} : ajoute une couleur.`:libre.map(DLAB).map(E).join(" + ")}</small>`:"<b>Aucune couleur</b><small>Touche une couleur pour commencer.</small>"}</div>
      <div class="sx-act"><button class="btn" data-sc="pourmoi" ${j.n<n25?"disabled":""}>Construis pour moi</button><button class="btn primary" data-sc="okcou" ${j.n<n25?"disabled":""}>Choisir mes cartes ▶</button></div></footer>`);}
  function prendCouleurs(){const d=S.deck,memes=d.choisi&&d.doms.length===libre.length&&d.doms.every(x=>libre.includes(x));
    if(!memes){d.doms=libre.slice();for(const k of Object.keys(d.list))if(!dans(k,d.doms))delete d.list[k];if(d.champ&&!dans(d.champ,d.doms))d.champ=null;
      if(d.legend&&!(LEGS[d.legend].doms||[]).every(x=>d.doms.includes(x))){d.legend=null;d.borrowed=false;}
      if(!d.legend&&!d.sansLeg)d.legend=poolS().legs.find(l=>(LEGS[l].doms||[]).every(x=>d.doms.includes(x)))||null;}
    d.choisi=true;autoRunes(d);save();}

  // ----- 3. cartes
  const pris=k=>(S.deck.list[k]||0)+(S.deck.champ===k?1:0);
  function vCartes(){
    const pool=poolS(),d=S.deck;
    const keys=Object.keys(pool.cards).filter(k=>dans(k,d.doms)&&(ftype==="all"||C[k].type===ftype)).sort((a,b)=>ener(a)-ener(b)||nm(a).localeCompare(nm(b)));
    pose(`${tete()}<div class="sx-atelier ${onglet}"><div class="sx-onglets"><button data-sxong="reserve">Mes cartes</button><button data-sxong="deck">Mon deck <b data-n></b></button></div>
      <div class="sx-corps sx-res">${titre("Choisis 25 cartes",`Touche une carte pour l'ajouter. ${matchMedia("(hover:hover)").matches?"Survole-la":"Appuie longtemps"} pour la lire.`)}
        <div class="sx-filtres">${[["all","Tout"],["unit","Unités"],["spell","Sorts"],["gear","Équip."]].map(([x,l])=>`<button class="${ftype===x?"on":""}" data-scft="${x}">${l}</button>`).join("")}<button class="sx-cc" data-sxva="couleurs">${d.doms.map(puce).join("")} Changer</button></div>
        <div class="sx-grille">${keys.map(k=>`<div class="sx-k r${rarity(k)}" data-k="${k}"><button class="sx-add" data-scadd="${k}" data-zoom="${E(img(k))}" aria-label="Ajouter ${E(nm(k))}">${fam(img(k))}<em>${E(nm(k))}</em></button><span class="sx-ex"></span><button class="sx-ret" data-scrm="${k}" aria-label="Retirer ${E(nm(k))}">−</button></div>`).join("")||"<p>Aucune carte de ce type dans tes couleurs.</p>"}</div></div>
      <aside class="sx-deck"></aside></div>
      <footer class="sx-pied"><div class="sx-bilan"></div><div class="sx-act"><button class="btn" data-sc="complete">Compléter pour moi</button><button class="btn primary" data-sc="okcar">Suite ▶</button></div></footer>`);
    majCartes();}
  function majCartes(){
    const d=S.deck,pool=poolS(),L=cartesDe(d),n=L.length,u=L.filter(unite).length,p=L.filter(petite).length;
    ov.querySelectorAll(".sx-k").forEach(e=>{const k=e.dataset.k,a=pris(k),t=pool.cards[k];e.classList.toggle("on",a>0);e.classList.toggle("plein",a>=t);e.querySelector(".sx-ex").textContent=a?`${a}/${t}`:t>1?`×${t}`:"";});
    const cb=[0,0,0,0,0,0];L.forEach(k=>cb[Math.max(0,Math.min(6,ener(k))-1)]++);const mx=Math.max(4,...cb);
    const but=(v,o,t,s)=>`<li class="${v>=o?"ok":""}"><b>${v>=o?`✓ ${v}`:`${v}/${o}`}</b><span>${t}<small>${s}</small></span></li>`;
    const el=ov.querySelector(".sx-deck"),st=el.querySelector(".sx-liste"),y=st?st.scrollTop:0;
    el.innerHTML=`<ul class="sx-buts">${but(n,n25,"cartes","obligatoire")}${but(u,CONSEIL_U,"unités","conseil : elles prennent les champs")}${but(p,CONSEIL_2,"unités à 2 énergies ou moins","conseil : pour jouer dès le début")}</ul>
      <div class="sx-courbe" role="img" aria-label="Coût des cartes en énergie">${cb.map((v,i)=>`<div><b>${v||""}</b><i style="height:${Math.round(v/mx*100)}%"></i><small>${i?i===5?"6+":i+1:"0-1"}</small></div>`).join("")}</div><p class="sx-petit">Coût en énergie</p>
      <div class="sx-liste">${Object.entries(d.list).filter(([,v])=>v).concat(d.champ?[[d.champ,0]]:[]).sort((a,b)=>ener(a[0])-ener(b[0])||nm(a[0]).localeCompare(nm(b[0]))).map(([k,v])=>`<button data-scrm="${k}" ${v?"":"data-champ-l"} data-zoom="${E(img(k))}" style="--d:${DCOLOR[domsOf(k)[0]]||"#888"};background-image:linear-gradient(90deg,#15122a 34%,#15122a99 70%,#15122a33),url('${E(imgThumb(img(k),400))}')"><i>${ener(k)}</i><span>${E(nm(k))}</span><b>${v?`×${v}`:"Champion"}</b></button>`).join("")||"<p>Ton deck est vide. Touche une carte pour l'ajouter.</p>"}</div>
      ${n?`<button class="sx-lien" data-sc="clear">Vider le deck</button>`:""}`;
    const s2=el.querySelector(".sx-liste");if(s2)s2.scrollTop=y;
    ov.querySelectorAll("[data-n]").forEach(e=>e.textContent=n);ov.querySelector(".sx-bilan").innerHTML=`<b>${n} / ${n25} cartes</b><span class="sx-jauge"><i style="width:${Math.min(100,n/n25*100)}%"></i></span>`;
    ov.querySelector('[data-sc="okcar"]').disabled=n<n25;ov.querySelector('[data-sc="complete"]').disabled=n>=n25;
    ov.querySelectorAll(".sx-pas button").forEach(b=>{if(b.dataset.sxva!==view)b.disabled=!atteint(b.dataset.sxva);});}

  // ----- 4. jouer
  function vJouer(){
    const d=S.deck,pool=poolS(),y=(ov.querySelector(".sx-corps")||{}).scrollTop||0;
    const champs=Object.keys(pool.cards).filter(k=>unite(k)&&C[k].sup==="Champion"&&dans(k,d.doms)).sort((a,b)=>cscore(b)-cscore(a));
    const legs=pool.legs.filter(l=>(LEGS[l].doms||[]).every(x=>d.doms.includes(x))),pret=pretables(d.doms).filter(l=>!legs.includes(l));
    const tuile=(a,on,u,n,b,z)=>`<button class="sx-t ${on?"on":""}" ${a} aria-pressed="${on}" ${z?`data-zoom="${E(u)}"`:""}>${u?fam(u):`<span class="sx-vide">${b}</span>`}${u?`<em>${E(n)}</em>`:""}${u&&b?`<i>${b}</i>`:""}</button>`;
    const err=errors(d),dd=domsCartes(d),manque=!d.legend||!d.champ;
    const nivs=typeof AI_LEVELS!=="undefined"?Object.keys(AI_LEVELS):[];
    pose(`${tete()}<div class="sx-corps"><div class="sx-fin"><div class="sx-choix">${titre("Derniers choix","Tout est déjà rempli. Change ce que tu veux, ou joue tout de suite.")}
      <section><h3>Ton champion</h3><p>Il attend à côté de ton deck : tu es sûr de l'avoir sous la main. Tu le joues en payant son coût, comme une unité.</p><div class="sx-rang">${champs.map(k=>tuile(`data-sxch="${k}"`,d.champ===k,img(k),nm(k),"",1)).join("")}${tuile('data-sxch=""',!d.champ,"","","Sans champion")}</div></section>
      <section><h3>Ta Légende</h3><p>Elle donne un pouvoir pendant toute la partie.${legs.length?"":" Tu n'en as pas tiré dans tes couleurs."}${pret.length?" Le site peut t'en prêter une, ce que le vrai format ne permet pas.":""}</p><div class="sx-rang">${legs.map(l=>tuile(`data-sxle="${l}"`,d.legend===l,imgL(l),LEGS[l].name,"",1)).join("")}${tuile('data-sxle=""',!d.legend,"","","Sans Légende")}${pret.map(l=>tuile(`data-sxle="${l}"`,d.legend===l,imgL(l),LEGS[l].name,"Prêtée",1)).join("")}</div></section>
      ${manque?`<p class="sx-plus"><b>+1</b> ${!d.legend&&!d.champ?"Sans Légende ni champion":!d.legend?"Sans Légende":"Sans champion"}, tu pioches 1 carte de plus au début de ton premier tour.</p>`:""}
      <section><h3>Tes champs de bataille</h3><p>${pool.bfs.length<3?`Il en faut 3. Tu en as tiré ${pool.bfs.length} : des champs vierges, sans effet, complètent.`:`Il en faut 3. Touche ceux que tu veux garder ; un champ vierge remplace ceux que tu enlèves.`}</p><div class="sx-rang large">${pool.bfs.map(b=>`<button class="sx-t sx-bf ${d.bfs.includes(b)?"on":""}" data-sxbf="${b}" aria-pressed="${d.bfs.includes(b)}" data-zoom="${E(imgB(b))}" data-wide="1">${fam(imgB(b))}<em>${E(BFS[b].name)}</em></button>`).join("")}${d.bfs.filter(b=>b==="blank").map(()=>`<div class="sx-t sx-bf on"><span class="sx-vide">Champ vierge</span></div>`).join("")}</div></section>
      <section><h3>Tes 12 runes</h3><p>Réparties selon les coûts de tes cartes.</p><div class="sx-runes">${dd.map(x=>`<div style="--d:${DCOLOR[x]}"><img src="${E(rune(x))}" alt=""><b>${E(DLAB(x))}</b><span><button data-scr="${x}:-1" aria-label="Moins" ${d.runes[x]?"":"disabled"}>−</button><strong>${d.runes[x]||0}</strong><button data-scr="${x}:1" aria-label="Plus">+</button></span></div>`).join("")}</div></section></div>
      <aside class="sx-pret"><h3>Ton deck</h3><p class="sx-res1"><b>${total(d)} cartes</b> ${dd.map(x=>`${puce(x)}${E(DLAB(x))}`).join(" ")}</p>${err.length?`<ul class="sx-err">${err.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:""}
        ${nivs.length?`<h4>Niveau du bot</h4><div class="sx-niv">${nivs.map(n=>`<button class="${+n===AI_LEVEL?"on":""}" data-sxniv="${n}">${E(AI_LEVELS[n].name||n)}</button>`).join("")}</div>`:""}
        <p class="sx-petit">Le bot ouvre ses propres boosters et construit son deck.</p></aside></div></div>
      <footer class="sx-pied"><div class="sx-act"><button class="btn" data-sc="net" ${err.length?"disabled":""}>Contre un ami</button><button class="btn primary" data-sc="play" ${err.length?"disabled":""}>Jouer contre le bot ▶</button></div></footer>`);
    ov.querySelector(".sx-corps").scrollTop=memeVue==="jouer"?y:0;memeVue="jouer";}
  let memeVue="";
  const legOf=d=>{const L=LEGS[d.legend];return L?{legend:d.legend,legendName:L.name,legendText:L.text||""}:{legend:null,legendName:"Aucune Légende",legendText:""};};
  // TR 602.4.a.5.b : Légende ou champion absent = pioche 1 à sa première phase de début de tour (une seule, même s'il manque les deux)
  RULES.layer("XH.beginning",{id:"sealed:beginning",order:5,file:"legacy/sealed.js",note:"Scellé sans Légende ou sans champion : 1 carte de plus au premier tour (TR 602.4.a.5.b)"},_bg=>async s=>{
    const D=DECKS[G[s].deckKey];if(D&&D.sealed&&G[s].turns===0&&(!D.legend||!D.champ))drawN(s,1,"Scellé sans Légende ou sans champion");
    return _bg(s);});
  function startPlay(){
    const d=S.deck;
    const mk=(dk,dd,name)=>({name,title:`${name} — Scellé`,...legOf(dd),champ:dd.champ||null,runes:dd.runes,bfs:dd.bfs,list:dd.list,neeko:[],side:{},style:"Deck Scellé.",howTo:[],vs:[],custom:true,sealed:true});
    DECKS.sealed_P=mk("sealed_P",d,"Ton deck Scellé");
    const ai=autoBuild(poolCounts(openPool(S.set)),{pret:d.borrowed});
    DECKS.sealed_O=Object.assign(mk("sealed_O",ai,"Scellé du bot"),{aiOnly:true});
    LS.set("rb_sealed_decks",{P:DECKS.sealed_P,O:DECKS.sealed_O});
    close();if(typeof hideHome==="function")hideHome();
    try{newGame("sealed_P","sealed_O");}catch(e){console.error(e);toast("Impossible de lancer la partie : "+e.message);}
  }
  // 1 contre 1 en ligne : chacun joue le deck construit avec ses propres boosters
  function sealedDef(name){const d=S.deck;return {name,title:`${name} — Scellé`,...legOf(d),champ:d.champ||null,runes:d.runes,bfs:d.bfs,list:d.list,neeko:[],side:{},style:"Deck Scellé.",howTo:[],vs:[],custom:true,sealed:true};}
  function startNet(){
    if(typeof showNetLobby!=="function"){toast("Le jeu en ligne n'est pas disponible.");return;}
    const def=sealedDef("Mon deck Scellé");DECKS.sealed_net=def;LS.set("rb_sealed_net",def);
    NET.hostDeck="sealed_net";close();if(typeof hideHome==="function")hideHome();showNetLobby("menu");
  }
  function onClick(e){
    const t=e.target.closest("[data-sc],[data-sxva],[data-scset],[data-scadd],[data-scrm],[data-scr],[data-scft],[data-sxong],[data-sxc],[data-sxp],[data-sxprop],[data-sxdom],[data-sxch],[data-sxle],[data-sxbf],[data-sxniv]");if(!t||t.disabled)return;
    const D=t.dataset,a=D.sc;
    if(a==="close")return close();
    if(a==="new")return va("home");
    if(D.scset){S={set:D.scset,packs:openPool(D.scset),opened:false,ouverts:0,deck:{doms:[],legend:null,borrowed:false,champ:null,list:{},bfs:[],runes:{}}};
      S.deck.bfs=poolS().bfs.slice(0,3);while(S.deck.bfs.length<3)S.deck.bfs.push("blank");save();packI=0;libre=null;return va("ouvrir");}
    if(!S)return;const d=S.deck,pool=poolS();
    if(a==="resume"){packI=Math.min(5,S.ouverts||0);libre=null;return va(!S.opened?"ouvrir":!d.choisi?"couleurs":total(d)>=n25?"jouer":"cartes");}
    if(D.sxva){if(!atteint(D.sxva))return;if(D.sxva==="ouvrir")packI=Math.min(5,S.ouverts||0);if(D.sxva==="couleurs")libre=null;return va(D.sxva);}
    // ouvrir
    if(a==="dechire")return dechire();
    if(D.sxc!=null){const i=+D.sxc,k=S.packs[packI][i];if(!ouvert)return;if(!t.classList.contains("vu"))return retourne(i);if(C[k]&&!matchMedia("(hover:hover)").matches&&typeof mShowCard==="function")mShowCard(k);return;}
    if(a==="retourne"){stop();S.packs[packI].forEach((_,i)=>plusTard(()=>retourne(i),i*60));return;}
    if(D.sxp!=null){packI=+D.sxp;return va("ouvrir");}
    if(a==="allopen"||(a==="nextpack"&&packI>4)){S.opened=true;S.ouverts=6;save();libre=null;return va("couleurs");}
    if(a==="nextpack"){packI++;return va("ouvrir");}
    // couleurs
    if(D.sxprop){libre=D.sxprop.split(",");return garde(draw);}
    if(D.sxdom){const x=D.sxdom;if(libre.includes(x))libre=libre.filter(y=>y!==x);else if(libre.length>2){toast("3 couleurs au maximum. Enlèves-en une d'abord.");return;}else libre.push(x);return garde(draw);}
    if(a==="okcou"){prendCouleurs();onglet="reserve";return va("cartes");}
    if(a==="pourmoi"){S.deck=autoBuild(pool,{doms:libre.slice()});S.deck.choisi=true;save();return va("jouer");}
    // cartes
    if(D.sxong){onglet=D.sxong;ov.querySelector(".sx-atelier").className="sx-atelier "+onglet;return;}
    if(D.scft){ftype=D.scft;return draw();}
    if(D.scadd){const k=D.scadd;if(pris(k)>=pool.cards[k]){toast("Tu n'as pas d'autre exemplaire de cette carte.");return;}d.list[k]=(d.list[k]||0)+1;autoRunes(d);save();return majCartes();}
    if(D.scrm){const k=D.scrm;if(d.list[k]){if(!--d.list[k])delete d.list[k];}else if(d.champ===k)d.champ=null;autoRunes(d);save();return majCartes();}
    if(a==="complete"){completer(d,pool);autoRunes(d);save();return majCartes();}
    if(a==="clear"){d.list={};d.champ=null;autoRunes(d);save();return majCartes();}
    if(a==="okcar"){if(!d.champ&&!d.sansCh)mettreChamp(d,Object.keys(d.list).filter(k=>C[k].sup==="Champion"&&unite(k)).sort((x,y)=>cscore(y)-cscore(x))[0]||null);save();return va("jouer");}
    // jouer
    if(D.sxch!=null){mettreChamp(d,D.sxch||null);d.sansCh=!D.sxch;autoRunes(d);save();return draw();}
    if(D.sxle!=null){d.legend=D.sxle||null;d.sansLeg=!d.legend;d.borrowed=!!d.legend&&!pool.legs.includes(d.legend);autoRunes(d);save();return draw();}
    if(D.sxbf){const b=D.sxbf,i=d.bfs.indexOf(b);if(i>=0)d.bfs[i]="blank";else{const v=d.bfs.indexOf("blank");if(v<0){toast("Tu as déjà 3 champs. Enlèves-en un d'abord.");return;}d.bfs[v]=b;}save();return draw();}
    if(D.scr){const [x,v]=D.scr.split(":");const r=d.runes;r[x]=Math.max(0,(r[x]||0)+ +v);
      const o=domsCartes(d).filter(y=>y!==x&&(+v<0||r[y]>0)).sort((p,q)=>+v>0?r[q]-r[p]:(r[p]||0)-(r[q]||0))[0]; // on garde toujours 12 runes
      if(o)r[o]=(r[o]||0)-+v;else r[x]-=+v;d.runesManual=true;save();return draw();}
    if(D.sxniv){if(typeof setAILevel==="function")setAILevel(+D.sxniv);return draw();}
    if(a==="play"){if(!errors(d).length)startPlay();return;}
    if(a==="net"){if(!errors(d).length)startNet();return;}
  }
  const garde=f=>{const c=ov.querySelector(".sx-corps"),y=c?c.scrollTop:0;ov.classList.add("sans");f();ov.classList.add("sans");const n=ov.querySelector(".sx-corps");if(n)n.scrollTop=y;};
  function mettreChamp(d,k){if(d.champ===k)return;if(d.champ)d.list[d.champ]=(d.list[d.champ]||0)+1;d.champ=k;if(k&&d.list[k]&&!--d.list[k])delete d.list[k];}
  // fin de partie Scellé : revenir au deck
  VIEW.layer("render",{id:"sealed:209",order:380,file:"legacy/sealed.js",note:"fin de partie Scellé : revenir au deck"},_r=>function(){const r=_r.apply(this,arguments);try{
    if(G&&G.over&&G.P&&G.P.deckKey==="sealed_P"&&$("modal").classList.contains("show")&&!$("scback")){const box=$("mbox");const h2=box.querySelector("h2");
      if(h2&&/Victoire|Défaite|Égalité/.test(h2.textContent)){const b=document.createElement("button");b.className="btn primary";b.id="scback";b.textContent="Retour à mon deck Scellé";b.style.margin="0 8px 8px 0";b.onclick=()=>{closeModal();view="jouer";open();};h2.after(b);
        const b2=document.createElement("button");b2.className="btn";b2.textContent="Nouveaux boosters";b2.style.margin="0 8px 8px 0";b2.onclick=()=>{closeModal();view="home";open();};b.after(b2);}}
  }catch(e){}return r;});
  // accueil : carte « Mode Scellé »
  if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"sealed:215",order:70,file:"legacy/sealed.js",note:"accueil : carte « Mode Scellé »"},_dh=>function(){const r=_dh.apply(this,arguments);try{
    const grid=document.querySelector("#home .hgrid");if(grid&&!$("hsealed")){const b=document.createElement("button");b.className="hcardx hnew";b.id="hsealed";
      b.innerHTML=`${typeof hico==="function"?hico("box"):""}<span class="harrow" aria-hidden="true">→</span><b>Mode Scellé</b><span>Ouvre 6 boosters et construis un deck avec ce que tu tires, puis affronte le bot.</span>`;b.onclick=()=>showSealed();grid.appendChild(b);}
  }catch(e){}return r;});}
  const st=document.createElement("style");st.textContent=`
#sealed{position:fixed;inset:0;z-index:70;background:radial-gradient(120% 70% at 50% -10%,#2f2360,#0000 70%),#0b0a14;color:#eee6d2;display:flex;flex-direction:column;font-family:Manrope,system-ui,sans-serif;font-size:15px}
:where(#sealed) button{font:inherit;color:inherit;cursor:pointer}:where(#sealed) button:disabled{cursor:default}#sealed :focus-visible{outline:2px solid #fff;outline-offset:2px}
:where(#sealed) :is(h2,h3){font-family:Cinzel,Georgia,serif;color:#e8c674;margin:0}:where(#sealed) h2{font-size:clamp(22px,3vw,32px)}:where(#sealed) h3{font-size:18px}:where(#sealed) h4{margin:14px 0 6px;font-size:14px}:where(#sealed) p{margin:0;line-height:1.45;text-wrap:pretty}
#sealed .btn{min-height:46px;padding:0 18px;border-radius:12px;font-weight:700;color:#eee6d2;white-space:nowrap}#sealed .btn.primary{color:#1a1408}#sealed .btn:disabled{opacity:.4}
.sx-tete{display:flex;align-items:center;gap:14px;padding:10px 16px;flex:none}.sx-x{width:42px;height:42px;border-radius:12px;border:1px solid #ffffff2a;background:#ffffff10;flex:none}.sx-nom{font:700 17px Cinzel,Georgia,serif;color:#e8c674;white-space:nowrap}
.sx-pas{display:flex;gap:4px;margin:0 auto}.sx-pas button{display:flex;align-items:center;gap:8px;border:0;background:none;padding:8px 12px;border-radius:10px;color:#eee6d2}.sx-pas i{font-style:normal;font-weight:800;font-size:13px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#ffffff1c}.sx-pas button:disabled{opacity:.45}.sx-pas .ici{background:#e8c67422;opacity:1}.sx-pas .ici i{background:#e8c674;color:#1a1408}
.sx-lien{border:0;background:none;color:#d8cfe8;text-decoration:underline;text-underline-offset:3px;padding:10px 4px}.sx-lien[hidden]{display:none}
.sx-corps{flex:1;min-height:0;overflow:auto;padding:12px 24px 32px}.sx-titre{display:grid;gap:6px;margin-bottom:20px}.sx-titre p{color:#cfc8dc;font-size:16px}.sx-petit{font-size:12.5px;color:#aaa3bb}
.sx-pied{flex:none;display:flex;align-items:center;gap:18px;padding:10px 24px calc(10px + env(safe-area-inset-bottom));background:#0b0a14d9;border-top:1px solid #ffffff18}.sx-act{display:flex;align-items:center;gap:10px;margin-left:auto;min-height:46px}.sx-bilan{display:grid;gap:3px;min-width:180px}.sx-bilan b{font-size:16px}.sx-bilan small{color:#cfc8dc}.sx-bilan.non small{color:#ffb3a8}.sx-astuce{color:#e8c674;font-weight:600}
.sx-puce{display:inline-block;width:11px;height:11px;border-radius:50%;background:var(--d);margin:0 5px 0 2px;vertical-align:-1px}
.sx-acc{max-width:1120px;margin:0 auto;display:grid;gap:18px}.sx-acc .sx-titre{margin:10px 0 0}
.sx-reprise{display:flex;align-items:center;gap:14px;text-align:left;padding:10px 18px 10px 12px;border-radius:14px;border:1px solid #e8c67488;background:#e8c67414;justify-self:start}.sx-reprise img{width:38px;height:62px}.sx-reprise small{display:block;color:#cfc8dc;margin-top:2px}.sx-reprise i{font-style:normal;color:#e8c674;margin-left:16px}
.sx-boosters{display:grid;grid-template-columns:repeat(6,1fr);gap:20px}.sx-boosters button{border:0;background:none;padding:0;display:grid;justify-items:center;gap:3px;animation:sx-monte .5s calc(var(--i)*70ms) both}.sx-boosters img{width:100%;max-width:170px;aspect-ratio:420/690;filter:drop-shadow(0 14px 18px #000a);transition:transform .25s}.sx-boosters button:hover img,.sx-boosters button:focus-visible img{transform:translateY(-10px) rotate(-2deg) scale(1.03)}.sx-boosters b{margin-top:10px;font-size:16px}.sx-boosters small{color:#aaa3bb}
.sx-regles{margin-top:14px;display:grid;gap:12px}.sx-regles ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:24px}.sx-regles li{display:grid;gap:4px;align-content:start;border-top:2px solid #e8c674;padding-top:10px}.sx-regles li b{font-size:17px}.sx-regles span,.sx-regles p{color:#cfc8dc;line-height:1.4}
.sx-scene{--n:7;--l:2;--cw:min(calc((100vw - 150px)/var(--n)),calc((100dvh - 200px)/var(--l)*.7));flex:1;min-height:0;position:relative;display:grid;place-items:center;overflow:hidden;perspective:1400px}
.sx-eventail{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:calc(var(--n)*(var(--cw) + 12px));opacity:0;pointer-events:none}.fini .sx-eventail{opacity:1;pointer-events:auto}
.sx-c{position:relative;width:var(--cw);aspect-ratio:744/1039;border:0;padding:0;background:none;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,.7,.3,1);transform:rotateY(180deg)}.sx-c.vu{transform:none}.fini.ouvre .sx-c{animation:sx-sort .5s calc(var(--i)*30ms) backwards}.fini.ouvre .sx-c:not(.vu) .sx-dos{animation:sx-voile .4s calc(var(--i)*30ms) backwards}.fini.ouvre .sx-c.attend .sx-dos{animation:sx-luit 1.3s infinite alternate}
.sx-dos,.sx-face{position:absolute;inset:0;border-radius:4.5%/3.3%;overflow:hidden;backface-visibility:hidden;box-shadow:0 5px 14px #000a}.sx-dos{transform:rotateY(180deg);background:#053a5c center/100% 100%}.sx-face{background:#231d3d}.sx-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.sx-face em,.sx-k em,.sx-t em{font-style:normal}.sx-face img+em,.sx-add img+em{display:none}.sx-face em{position:absolute;inset:0;display:grid;place-items:center;padding:6px;font-weight:700}
.sx-c.sx-bf img{inset:auto;left:50%;top:50%;width:139.7%;height:71.6%;transform:translate(-50%,-50%) rotate(90deg)}
.sx-c>i{position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);font-style:normal;font-weight:800;font-size:11.5px;padding:2px 9px;border-radius:9px;background:#0b0a14;color:#eee6d2;opacity:0;transition:opacity .3s .35s;white-space:nowrap}.sx-c.vu>i{opacity:1}.sx-c{--h:#0000}.r2{--h:#5aa2ff}.r3{--h:#c58cff}.r4{--h:#ffd46b}.sx-c.r2>i,.sx-c.r3>i,.sx-c.r4>i{background:var(--h);color:#120d1e}
.sx-c.vu.r2 .sx-face,.sx-c.vu.r3 .sx-face,.sx-c.vu.r4 .sx-face{box-shadow:0 0 0 2px var(--h),0 0 22px color-mix(in srgb,var(--h) 55%,#0000)}.sx-c.attend .sx-dos{animation:sx-luit 1.3s infinite alternate}
.sx-paquet{position:absolute;border:0;background:none;padding:0;height:min(62dvh,520px);aspect-ratio:420/690;animation:sx-arrive .6s both;filter:drop-shadow(0 24px 30px #000b)}.sx-paquet span{position:absolute;inset:0}.sx-paquet img{width:100%;height:100%;object-fit:fill}.sx-paquet .bas{clip-path:inset(8% 0 0 0)}.sx-paquet .haut{clip-path:inset(0 0 92% 0)}.sx-paquet u{position:absolute;left:4%;right:4%;top:7.4%;height:5px;border-radius:5px;background:#fff6d8;box-shadow:0 0 26px 10px #ffd977;scale:0 1;transform-origin:left}.sx-paquet:hover{animation:sx-arrive .6s both,sx-secoue .5s .1s}
.ouvre .sx-paquet{animation:none}.ouvre .haut{animation:sx-haut .75s .35s cubic-bezier(.4,0,.7,1) forwards}.ouvre u{animation:sx-fente .4s forwards,sx-eteint .3s .8s forwards}.ouvre .bas{animation:sx-bas .45s .72s ease-in forwards}
.sx-minis{display:flex;gap:7px}.sx-minis button{width:32px;border:0;background:none;padding:0 0 5px;border-bottom:3px solid #0000}.sx-minis img{width:32px;height:52px;display:block}.sx-minis button.ok img{opacity:.35;filter:grayscale(1)}.sx-minis .ici{border-color:#e8c674}
.sx-cou{max-width:1120px;margin:0 auto}.sx-cou h3{margin:28px 0 12px}
.sx-props{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.sx-prop{position:relative;display:grid;gap:5px;text-align:left;padding:18px;border-radius:16px;border:2px solid #0000;background:linear-gradient(100deg,color-mix(in srgb,var(--a) 42%,#14112a),color-mix(in srgb,var(--b) 42%,#14112a),color-mix(in srgb,var(--c) 42%,#14112a))}.sx-prop.on{border-color:#ffe3a1}.sx-prop b{font-size:18px}.sx-prop small{font-size:14px}.sx-trio{display:flex;justify-content:center;height:180px;margin-bottom:12px}.sx-trio>span{position:relative;height:100%;aspect-ratio:744/1039;margin:0 -16px;border-radius:7px;overflow:hidden;box-shadow:0 8px 18px #000a;transform:rotate(-7deg) translateY(6px);transition:transform .25s}.sx-trio>span:nth-child(2){transform:none;z-index:1}.sx-trio>span:nth-child(3){transform:rotate(7deg) translateY(6px)}.sx-prop:hover .sx-trio>span:nth-child(1){transform:rotate(-10deg) translate(-10px,2px)}.sx-prop:hover .sx-trio>span:nth-child(3){transform:rotate(10deg) translate(10px,2px)}.sx-trio img{width:100%;height:100%;object-fit:cover}.sx-reco{position:absolute;z-index:2;top:-11px;left:16px;font-style:normal;font-weight:800;font-size:12.5px;padding:3px 11px;border-radius:9px;background:#e8c674;color:#1a1408}
.sx-doms{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}.sx-doms button{height:118px;border-radius:14px;border:3px solid #0000;background:#1a1630 center 30%/cover;display:grid;align-content:end;justify-items:start;padding:10px 12px;opacity:.62;transition:opacity .2s}.sx-doms button:hover{opacity:.85}.sx-doms button.on{opacity:1;border-color:var(--d);box-shadow:0 0 20px color-mix(in srgb,var(--d) 45%,#0000)}
.sx-atelier{flex:1;min-height:0;display:grid;grid-template-columns:1fr 330px}.sx-onglets{display:none}.sx-res .sx-titre{margin-bottom:12px}
.sx-filtres{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.sx-filtres button{min-height:38px;padding:0 14px;border-radius:19px;border:1px solid #ffffff2c;background:#ffffff0c}.sx-filtres .on{background:#e8c674;color:#1a1408;font-weight:700}.sx-cc{margin-left:auto}
.sx-grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:14px}.sx-k{position:relative}.sx-add{display:block;width:100%;aspect-ratio:744/1039;border:0;padding:0;border-radius:4.5%/3.3%;overflow:hidden;background:#231d3d;box-shadow:0 4px 12px #0009;transition:transform .15s}.sx-add:hover{transform:translateY(-4px)}.sx-add:active{transform:scale(.96)}.sx-add img{width:100%;height:100%;object-fit:cover;display:block}
.sx-k.on .sx-add{box-shadow:0 0 0 3px #e8c674,0 4px 14px #000a}.sx-k.plein .sx-add img{filter:brightness(.62)}.sx-ex{position:absolute;right:6px;top:6px;font-weight:800;font-size:14px;padding:2px 9px;border-radius:9px;background:#0b0a14e6;pointer-events:none}.sx-ex:empty{display:none}.sx-k.on .sx-ex{background:#e8c674;color:#1a1408}.sx-ret{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:42px;height:42px;border-radius:50%;border:2px solid #e8c674;background:#0b0a14ee;font-size:22px!important;line-height:1;display:none}.sx-k.on .sx-ret{display:block}
.sx-deck{border-left:1px solid #ffffff18;background:#ffffff07;padding:14px 16px;display:flex;flex-direction:column;gap:10px;min-height:0}.sx-buts{list-style:none;margin:0;padding:0;display:grid;gap:8px}.sx-buts li{display:grid;grid-template-columns:62px 1fr;align-items:center}.sx-buts li>b{font-size:19px;color:#cfc8dc}.sx-buts .ok>b{color:#8fe08f}.sx-buts small{display:block;color:#aaa3bb;font-size:12.5px}
.sx-courbe{flex:none;display:grid;grid-template-columns:repeat(6,1fr);gap:7px;height:92px}.sx-courbe div{height:92px;display:grid;grid-template-rows:16px 1fr 18px;justify-items:center;text-align:center}.sx-courbe b,.sx-courbe small{font-size:12px}.sx-courbe small{color:#aaa3bb}.sx-courbe i{align-self:end;width:100%;min-height:2px;border-radius:4px 4px 0 0;background:#e8c674;transition:height .25s}.sx-courbe+.sx-petit{text-align:center;margin-top:-8px!important}
.sx-liste{flex:1;min-height:60px;overflow:auto;display:flex;flex-direction:column;gap:4px}.sx-liste button{flex:none;height:36px;display:flex;align-items:center;gap:9px;text-align:left;padding:0 10px 0 6px;border:0;border-left:4px solid var(--d);border-radius:7px;background:#15122a 60% 22%/118% auto}.sx-liste button i{font-style:normal;font-weight:800;width:24px;height:24px;border-radius:50%;background:#0b0a14;display:grid;place-items:center;font-size:13px;flex:none}.sx-liste button span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600;text-shadow:0 1px 3px #000}.sx-liste button b{font-size:13px;text-shadow:0 1px 3px #000}.sx-liste p{color:#cfc8dc}.sx-jauge{display:block;height:7px;border-radius:7px;background:#ffffff1f;overflow:hidden}.sx-jauge i{display:block;height:100%;background:#e8c674;transition:width .25s}
.sx-fin{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1fr 290px;gap:44px}.sx-choix section{margin-bottom:28px}.sx-choix section>p{color:#cfc8dc;margin:4px 0 12px;max-width:68ch}.sx-rang{display:flex;flex-wrap:wrap;gap:14px}
.sx-t{position:relative;width:118px;aspect-ratio:744/1039;padding:0;border:0;border-radius:7px;overflow:hidden;background:#1c1733;opacity:.55;transition:opacity .2s}.sx-t:hover{opacity:.85}.sx-t.on{opacity:1;box-shadow:0 0 0 3px #e8c674,0 0 20px #e8c67455}.sx-t img{width:100%;height:100%;object-fit:cover;display:block}.sx-t img+em{display:none}.sx-t>i{position:absolute;left:0;right:0;bottom:0;padding:4px;font-style:normal;font-weight:800;font-size:12px;text-align:center;background:#0b0a14e6;color:#e8c674}.sx-vide{position:absolute;inset:5px;display:grid;place-items:center;text-align:center;border:1.5px dashed #ffffff55;border-radius:5px;font-weight:600;padding:6px;font-size:14px}.sx-t.sx-bf{width:190px;aspect-ratio:1039/744}
.sx-plus{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:12px;background:#8fe08f1c;margin:0 0 28px!important}.sx-plus b{font-size:22px;color:#8fe08f}
.sx-runes{display:flex;flex-wrap:wrap;gap:14px}.sx-runes>div{display:grid;grid-template-columns:52px auto;column-gap:12px;align-items:center;padding:8px 14px 8px 8px;border-radius:12px;background:#ffffff0c}.sx-runes img{grid-row:span 2;width:52px;border-radius:5px}.sx-runes span{display:flex;align-items:center;gap:8px}.sx-runes strong{min-width:22px;text-align:center;font-size:18px}.sx-runes button{width:36px;height:36px;border-radius:9px;border:1px solid #ffffff33;background:#ffffff12;font-size:18px}
.sx-pret{position:sticky;top:8px;align-self:start;padding:18px;border-radius:16px;background:#ffffff0b;display:grid;gap:8px}.sx-niv{display:grid;grid-template-columns:1fr 1fr;gap:8px}.sx-niv button{min-height:42px;border-radius:10px;border:1px solid #ffffff2c;background:#ffffff0c}.sx-niv .on{background:#e8c674;color:#1a1408;font-weight:700}.sx-err{margin:0;padding-left:18px;color:#ffb3a8}
@keyframes sx-monte{from{opacity:0;transform:translateY(24px)}}@keyframes sx-arrive{from{opacity:0;transform:translateY(60px) rotate(3deg)}}@keyframes sx-secoue{25%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}75%{transform:rotate(-1deg)}}@keyframes sx-fente{to{scale:1}}@keyframes sx-eteint{to{opacity:0}}@keyframes sx-haut{to{transform:translate(45%,-70%) rotate(24deg);opacity:0}}@keyframes sx-bas{to{transform:translateY(45%) scale(.9);opacity:0}}@keyframes sx-sort{from{translate:0 -6vh;scale:.6}}@keyframes sx-voile{from{opacity:0}}@keyframes sx-luit{from{box-shadow:0 0 0 2px var(--h),0 0 8px var(--h)}to{box-shadow:0 0 0 3px var(--h),0 0 30px var(--h)}}
#sealed.sans *{animation:none!important}
@media(max-width:1000px){.sx-fin{grid-template-columns:minmax(0,1fr);gap:8px}.sx-trio{height:150px}.sx-trio>span{margin:0 -24px}.sx-pret{position:static}.sx-regles ul{grid-template-columns:1fr 1fr}.sx-atelier{grid-template-columns:1fr 280px}}
@media(min-width:761px) and (max-width:1000px) and (orientation:portrait){.sx-scene{--n:4;--l:4;--cw:min(calc((100vw - 150px)/4),calc((100dvh - 230px)/4*.7))}}
@media(max-width:760px){.sx-tete{padding:8px 10px;gap:8px}.sx-nom{display:none}.v-home .sx-nom{display:block}.sx-pas{gap:0;margin:0 auto 0 0}.sx-pas button{padding:5px 4px;gap:6px}.sx-pas .ici{padding-right:9px}.sx-pas button:not(.ici) span{display:none}.sx-tete .sx-lien{font-size:12.5px;padding:10px 0;white-space:nowrap}
.sx-corps{padding:6px 14px 24px}.sx-titre{margin-bottom:14px}.sx-pied{padding:8px 12px calc(8px + env(safe-area-inset-bottom));gap:8px;flex-wrap:wrap}#sealed .btn{padding:0 10px;font-size:14.5px}.sx-act{flex:1;margin:0}.sx-act .btn{flex:1}.sx-bilan{width:100%;grid-template-columns:auto 1fr;align-items:center;gap:10px}
.sx-boosters{grid-template-columns:repeat(3,1fr);gap:16px 10px}.sx-boosters b{font-size:14px;margin-top:6px}.sx-boosters small{font-size:12px;text-align:center}.sx-regles ul{gap:16px}
.sx-scene{--n:4;--l:4;--cw:min(calc((100vw - 60px)/4),calc((100dvh - 240px)/4*.7))}.sx-eventail{gap:9px 8px;width:calc(4*(var(--cw) + 8px))}.sx-paquet{height:min(56dvh,420px)}.sx-minis{width:100%;justify-content:center}.sx-minis button,.sx-minis img{width:24px}.sx-minis img{height:39px}.sx-c>i{font-size:10px;padding:1px 6px}.sx-astuce{font-size:13px;flex:1}
.sx-props{grid-template-columns:1fr;gap:16px}.sx-prop{grid-template-columns:120px 1fr;column-gap:16px;padding:12px;align-content:center}.sx-trio{grid-row:span 2;height:96px;margin:0}.sx-trio>span{margin:0 -20px}.sx-prop b{align-self:end}.sx-doms{grid-template-columns:repeat(3,1fr)}.sx-doms button{height:84px}
.sx-atelier{grid-template-columns:1fr;grid-template-rows:auto 1fr}.sx-onglets{display:grid;grid-template-columns:1fr 1fr;margin:0 14px 8px;border-radius:11px;background:#ffffff10;padding:3px}.sx-onglets button{border:0;background:none;min-height:38px;border-radius:9px}.reserve [data-sxong=reserve],.deck [data-sxong=deck]{background:#e8c674!important;color:#1a1408!important;font-weight:700}.sx-atelier.reserve .sx-deck,.sx-atelier.deck .sx-res{display:none}.sx-deck{border:0;overflow:auto}.sx-liste{overflow:visible;flex:none}.sx-grille{grid-template-columns:repeat(3,1fr);gap:10px}.sx-filtres{gap:6px}.sx-filtres button{padding:0 9px;font-size:13px}.sx-res .sx-titre h2{display:none}.sx-t{width:92px}.sx-t.sx-bf{width:calc(50% - 7px)}.sx-rang:not(.large){flex-wrap:nowrap;overflow-x:auto;margin:0 -14px;padding:4px 14px 10px;scrollbar-width:none}.sx-rang{gap:10px}.sx-rang .sx-t{flex:none}}
@media(prefers-reduced-motion:reduce){#sealed *{animation:none!important;transition:none!important}}
${window.RB_BACK?`.sx-dos{background-image:url("${window.RB_BACK}")}`:""}`;
  document.head.appendChild(st);
  // réseau : l'invité envoie son deck Scellé à l'hôte ; l'hôte joue une copie sous une autre clé pour ne pas écraser celui de l'invité
  if(typeof netSend==="function"){
    const _ns=netSend;netSend=function(o){if(o&&(o.t==="hello"||o.t==="deck")&&o.deck==="sealed_net"){const d=LS.get("rb_sealed_net",null);if(d)o={...o,sdef:d};}return _ns.apply(this,arguments.length>1?[o,...[].slice.call(arguments,1)]:[o]);};
    VIEW.layer("netOnMessage",{id:"sealed:254",order:80,file:"legacy/sealed.js",note:""},_nm=>function(m){
      if(m&&NET.role==="host"&&(m.t==="hello"||m.t==="deck")&&m.sdef&&typeof m.sdef==="object"){const d=m.sdef;
        const ok=legOK(d)&&d.list&&Object.keys(d.list).every(k=>C[k])&&(!d.champ||C[d.champ])&&(d.bfs||[]).every(b=>BFS[b])&&d.runes;
        if(ok){DECKS.net_sguest=Object.assign({},d,{name:"Scellé de ton ami",title:"Scellé de ton ami",custom:true,sealed:true});m={...m,deck:"net_sguest"};}}
      return _nm.call(this,m);});
    VIEW.layer("hostStart",{id:"sealed:259",order:20,file:"legacy/sealed.js",note:""},_hs=>function(hk,gk){if(hk==="sealed_net"&&DECKS.sealed_net){DECKS.sealed_host=Object.assign({},DECKS.sealed_net,{title:"Scellé de ton ami",aiOnly:true});hk="sealed_host";}return _hs.call(this,hk,gk);});
  }
})();
