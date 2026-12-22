// =====================================================================
// Mode Scellé : 6 boosters, deck de 25 cartes minimum, 3 domaines maximum
// (règles du Scellé Riftbound : runes fournies, champs vierges autorisés,
// Légende et champion facultatifs : s'il en manque un, 1 carte de plus à ta première phase
// de début de tour, TR 602.4.a.5. En option : une Légende « prêtée » de tes couleurs)
// =====================================================================
(function(){
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const DOMS=["F","Ca","M","B","Ch","Or"];
  const DLAB=d=>(typeof DOMLABEL!=="undefined"&&DOMLABEL[d])||d;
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
  function autoBuild(pool){
    const ds={};DOMS.forEach(d=>ds[d]=0);
    for(const [k,n] of Object.entries(pool.cards))for(const d of domsOf(k))ds[d]+=cscore(k)*n/domsOf(k).length;
    for(const l of pool.legs)(LEGS[l].doms||[]).forEach(d=>ds[d]+=4);
    const top=DOMS.slice().sort((a,b)=>ds[b]-ds[a]);let doms=top.slice(0,2);
    const fits=(k,dd)=>domsOf(k).every(d=>dd.includes(d));
    const count=dd=>Object.entries(pool.cards).filter(([k])=>fits(k,dd)).reduce((a,[,n])=>a+n,0);
    if(count(doms)<28)doms=top.slice(0,3);
    // Légende : des boosters si possible, sinon prêtée
    let legend=pool.legs.find(l=>(LEGS[l].doms||[]).every(d=>doms.includes(d)))||null;
    let borrowed=false;
    if(!legend){legend=Object.keys(LEGS).find(l=>LEGS[l].doms&&LEGS[l].doms.length===2&&LEGS[l].doms.every(d=>doms.includes(d))&&(LEGS[l].id||"").length)||Object.keys(LEGS)[0];borrowed=true;}
    const cand=[];for(const [k,n] of Object.entries(pool.cards))if(fits(k,doms))for(let i=0;i<n;i++)cand.push(k);
    cand.sort((a,b)=>cscore(b)-cscore(a));
    const list={};let tot=0,big=0;
    for(const k of cand){if(tot>=27)break;const e=C[k].e||0;if(e>=6&&big>=4)continue;if(e>=6)big++;list[k]=(list[k]||0)+1;tot++;}
    for(const k of cand){if(tot>=25)break;if((list[k]||0)<(pool.cards[k]||0)){list[k]=(list[k]||0)+1;tot++;}}
    // champion : une unité Champion de la liste (de préférence celui de la Légende)
    const lc=LEG_CHAMPS[legend]||[];let champ=Object.keys(list).find(k=>lc.includes(k)||lc.some(x=>C[x]&&C[x].name===C[k].name))||Object.keys(list).find(k=>C[k].sup==="Champion")||null;
    if(champ){list[champ]--;if(!list[champ])delete list[champ];}
    const bfs=[...pool.bfs].slice(0,3);while(bfs.length<3)bfs.push("blank");
    return {doms,legend,borrowed,champ,list,bfs,runes:runesFor(doms,list,champ)};
  }
  function runesFor(doms,list,champ){
    const w={};doms.forEach(d=>w[d]=1);
    for(const [k,n] of Object.entries(list))for(const [d,p] of Object.entries(C[k].p||{}))if(w[d]!=null)w[d]+=p*n;
    const tot=Object.values(w).reduce((a,b)=>a+b,0);const r={};let s=0;
    doms.forEach(d=>{r[d]=Math.max(2,Math.round(12*w[d]/tot));s+=r[d];});
    while(s>12){const d=doms.slice().sort((a,b)=>r[b]-r[a])[0];r[d]--;s--;}
    while(s<12){const d=doms.slice().sort((a,b)=>w[b]/r[b]-w[a]/r[a])[0];r[d]++;s++;}
    return r;
  }
  // ---------- état ----------
  const legOK=d=>!d.legend||!!LEGS[d.legend]; // sans Légende : autorisé
  let S=LS.get("rb_sealed",null); // {set,packs,deck:{doms,legend,borrowed,champ,list,bfs,runes},opened}
  const save=()=>LS.set("rb_sealed",S);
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
  let ov=null,view="home",packI=0,filt={dom:"all",type:"all"};
  const img=k=>{try{return cardImg(k)||"";}catch(e){return "";}};
  const card=(k,o={})=>`<div class="scc ${o.cls||""}" ${o.attr||""} data-zoom="${E(img(k))}" title="${E(C[k]?C[k].name:k)}">${img(k)?`<img src="${E(imgThumb(img(k),400))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}<span>${E(nm(k))}</span>${o.n>1?`<b class="scn">×${o.n}</b>`:""}${o.badge?`<i>${E(o.badge)}</i>`:""}</div>`;
  const RL=["Commune","Peu commune","Rare","Épique"];
  function close(){if(ov){ov.remove();ov=null;}document.body.classList.remove("r2open");}
  function open(){if(!ov){ov=document.createElement("div");ov.id="sealed";document.body.appendChild(ov);document.body.classList.add("r2open");ov.addEventListener("click",onClick);}draw();}
  window.showSealed=()=>{view="home";packI=0;open();};
  function draw(){
    if(!ov)return;
    if(view==="home"){
      ov.innerHTML=`<div class="sctop"><button class="scx" data-sc="close">✕</button><b>Mode Scellé</b><span></span></div>
      <div class="scbody"><p class="scintro">Chaque ouverture tire de <b>nouveaux boosters au hasard</b>. Ouvre <b>6 boosters</b> et construis un deck avec uniquement ce que tu as tiré : <b>25 cartes minimum</b>, <b>3 domaines maximum</b>, sans limite de 3 exemplaires. Les runes sont fournies, et tu peux utiliser des <b>champs vierges</b> si tu n'as pas ouvert assez de champs de bataille. Le bot ouvre ses propres boosters et construit son deck de son côté.</p>
      <h3>Choisis l'extension</h3><div class="scsets">${SETS.map(([s,n])=>`<button class="scset" data-scset="${s}"><b>${E(n)}</b><small>${s==="mix"?"Cartes de toutes les extensions":pools()[s].r.reduce((a,b)=>a+b.length,0)+" cartes"}</small></button>`).join("")}</div>
      ${S&&S.packs?`<p><button class="btn" data-sc="resume">Reprendre mon dernier Scellé (${E((SETS.find(x=>x[0]===S.set)||[0,""])[1])})</button></p>`:""}
      <p class="scnote">Raretés : exactes pour Origins et Unleashed ; estimées pour les autres extensions. Seules les cartes déjà programmées dans le simulateur peuvent sortir.</p></div>`;
      return;}
    if(view==="open"){
      const P=S.packs,p=P[packI];
      ov.innerHTML=`<div class="sctop"><button class="scx" data-sc="close">✕</button><b>Booster ${packI+1} / 6</b><button class="btn small" data-sc="allopen">Tout ouvrir</button></div>
      <div class="scbody"><div class="scpack">${p.map((k,i)=>{if(k.startsWith("L:")){const l=k.slice(2);return `<div class="scc leg" style="animation-delay:${i*50}ms">${LEGEND_IMG&&LEGEND_IMG[l]?`<img src="${E(imgThumb(imgURL(LEGEND_IMG[l]),400))}" alt="" decoding="async" onerror="this.remove()">`:""}<span>${E(LEGS[l].name)}</span><i>Légende</i></div>`;}
        if(k.startsWith("B:")){const b=k.slice(2);let u="";try{u=BF_IMG[b]?imgURL(BF_IMG[b]):"";}catch(e){}return `<div class="scc bf" style="animation-delay:${i*50}ms">${u?`<img src="${E(imgThumb(u,400))}" alt="" decoding="async" onerror="this.remove()">`:""}<span>${E(BFS[b].name)}</span><i>Champ</i></div>`;}
        const r=rarity(k);return card(k,{cls:"r"+r,badge:r>=2?RL[r]:"",attr:`style="animation-delay:${i*50}ms" data-sck="${k}"`});}).join("")}</div></div>
      <div class="scbar"><button class="btn" data-sc="prevpack" ${packI?"":"disabled"}>◀</button><button class="btn primary" data-sc="nextpack">${packI<5?"Booster suivant ▶":"Construire mon deck ▶"}</button></div>`;
      return;}
    if(view==="build"){
      const d=S.deck,pool=poolCounts(S.packs);const used=k=>(d.list[k]||0)+(d.champ===k?1:0);
      const n=Object.values(d.list).reduce((a,b)=>a+b,0)+(d.champ?1:0);const err=errors(d);const dd=deckDoms(d);
      const keys=Object.keys(pool.cards).filter(k=>(filt.dom==="all"||domsOf(k).includes(filt.dom)||(filt.dom==="none"&&!domsOf(k).length))&&(filt.type==="all"||C[k].type===filt.type)).sort((a,b)=>(C[a].e||0)-(C[b].e||0)||nm(a).localeCompare(nm(b)));
      const legOpts=[...new Set([...pool.legs,d.legend])].filter(l=>LEGS[l]);
      const borrow=Object.keys(LEGS).filter(l=>LEGS[l].doms&&LEGS[l].doms.every(x=>dd.length<2||dd.includes(x))&&!legOpts.includes(l)&&(LEGS[l].id||"")).slice(0,30);
      const champs=Object.keys(pool.cards).filter(k=>C[k].type==="unit"&&C[k].sup==="Champion");
      const bfOpts=[...pool.bfs,"blank"];
      ov.innerHTML=`<div class="sctop"><button class="scx" data-sc="close">✕</button><b>Ton deck Scellé</b><span style="display:flex;gap:6px"><button class="btn small" data-sc="packs">Revoir les boosters</button><button class="btn small" data-sc="new">Nouveaux boosters</button></span></div>
      <div class="scbody scbuild">
        <div class="scdeck">
          <div class="scrow"><label>Légende</label><select data-scsel="legend"><option value="" ${d.legend?"":"selected"}>Aucune Légende</option>${legOpts.map(l=>`<option value="${l}" ${l===d.legend?"selected":""}>${E(LEGS[l].name)}${pool.legs.includes(l)?"":" (prêtée)"}</option>`).join("")}${borrow.length?`<optgroup label="Légendes prêtées (pas dans tes boosters)">${borrow.map(l=>`<option value="${l}">${E(LEGS[l].name)}</option>`).join("")}</optgroup>`:""}</select></div>
          <div class="scrow"><label>Champion</label><select data-scsel="champ"><option value="">Aucun</option>${champs.map(k=>`<option value="${k}" ${k===d.champ?"selected":""}>${E(nm(k))}</option>`).join("")}</select></div>
          <p class="scnote">${d.legend&&d.champ?"Sans Légende ou sans champion, tu pioches 1 carte de plus au début de ton premier tour.":"Tu piocheras 1 carte de plus au début de ton premier tour."}</p>
          <div class="scrow"><label>Champs</label>${[0,1,2].map(i=>`<select data-scbf="${i}">${bfOpts.map(b=>`<option value="${b}" ${d.bfs[i]===b?"selected":""}>${E(BFS[b].name)}</option>`).join("")}</select>`).join("")}</div>
          <div class="scrow"><label>Runes</label><div class="scrunes">${dd.slice(0,4).map(x=>`<span><i style="background:${DCOLOR[x]}"></i>${E(DLAB(x))} <button data-scr="${x}:-1">−</button><b>${d.runes[x]||0}</b><button data-scr="${x}:1">+</button></span>`).join("")||"<em>Ajoute des cartes</em>"}</div></div>
          <div class="scstat"><b class="${n>=25?"ok":""}">${n} cartes</b> · ${dd.map(x=>`<i class="dd" style="background:${DCOLOR[x]}"></i>${E(DLAB(x))}`).join(" ")} ${dd.length>3?`<em class="bad">trop de domaines</em>`:""}</div>
          ${err.length?`<ul class="scerr">${err.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="scok">Deck valide ✓</p>`}
          <div class="sclist">${Object.entries(d.list).filter(([,v])=>v).sort((a,b)=>(C[a[0]].e||0)-(C[b[0]].e||0)).map(([k,v])=>`<button class="scli" data-scrm="${k}"><span class="sce">${C[k].e??""}</span>${E(nm(k))}<b>×${v}</b></button>`).join("")||"<em>Touche une carte de ta réserve pour l'ajouter.</em>"}</div>
          <div class="scrow"><label>Bot</label><select data-sclvl="1">${Object.keys(typeof AI_LEVELS!=="undefined"?AI_LEVELS:{1:0,2:0,3:0}).map(n=>`<option value="${n}" ${+n===AI_LEVEL?"selected":""}>${E((AI_LEVELS[n]&&AI_LEVELS[n].name)||n)}</option>`).join("")}</select></div>
          <div class="scbtns"><button class="btn" data-sc="auto">Construire pour moi</button><button class="btn" data-sc="clear">Vider</button><button class="btn primary" data-sc="play" ${err.length?"disabled":""}>Jouer contre le bot</button><button class="btn primary" data-sc="net" ${err.length?"disabled":""}>Jouer contre un ami</button></div>
        </div>
        <div class="scpool">
          <div class="scfilt">${["all",...DOMS,"none"].map(x=>`<button class="${filt.dom===x?"on":""}" data-scfd="${x}">${x==="all"?"Tout":x==="none"?"Sans domaine":E(DLAB(x))}</button>`).join("")}<span class="sep"></span>${[["all","Tout"],["unit","Unités"],["spell","Sorts"],["gear","Équip."]].map(([x,l])=>`<button class="${filt.type===x?"on":""}" data-scft="${x}">${l}</button>`).join("")}</div>
          <p class="scnote">Ta réserve : touche une carte pour l'ajouter au deck (appui long pour la lire).</p>
          <div class="scgrid">${keys.map(k=>{const left=pool.cards[k]-used(k);return card(k,{cls:(left<=0?"usedup ":"")+"r"+rarity(k),n:pool.cards[k],badge:used(k)?`${used(k)} dans le deck`:"",attr:`data-scadd="${k}"`});}).join("")}</div>
        </div>
      </div>`;
      return;}
  }
  const legOf=d=>{const L=LEGS[d.legend];return L?{legend:d.legend,legendName:L.name,legendText:L.text||""}:{legend:null,legendName:"Aucune Légende",legendText:""};};
  // TR 602.4.a.5.b : Légende ou champion absent = pioche 1 à sa première phase de début de tour (une seule, même s'il manque les deux)
  RULES.layer("XH.beginning",{id:"sealed:beginning",order:5,file:"legacy/sealed.js",note:"Scellé sans Légende ou sans champion : 1 carte de plus au premier tour (TR 602.4.a.5.b)"},_bg=>async s=>{
    const D=DECKS[G[s].deckKey];if(D&&D.sealed&&G[s].turns===0&&(!D.legend||!D.champ))drawN(s,1,"Scellé sans Légende ou sans champion");
    return _bg(s);});
  function startPlay(){
    const d=S.deck;
    const mk=(dk,dd,name)=>({name,title:`${name} — Scellé`,...legOf(dd),champ:dd.champ||null,runes:dd.runes,bfs:dd.bfs,list:dd.list,neeko:[],side:{},style:"Deck Scellé.",howTo:[],vs:[],custom:true,sealed:true});
    DECKS.sealed_P=mk("sealed_P",d,"Ton deck Scellé");
    const ai=autoBuild(poolCounts(openPool(S.set)));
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
    const t=e.target.closest("[data-sc],[data-scset],[data-scadd],[data-scrm],[data-scr],[data-scfd],[data-scft]");if(!t)return;
    const a=t.dataset.sc;
    if(a==="close"){close();return;}
    if(t.dataset.scset){S={set:t.dataset.scset,packs:openPool(t.dataset.scset),opened:false,deck:null};S.deck=autoBuild(poolCounts(S.packs));S.deck.list={};S.deck.champ=null;S.deck.runes={};save();packI=0;view="open";draw();return;}
    if(a==="resume"){view=S.opened?"build":"open";packI=0;draw();return;}
    if(a==="prevpack"){packI=Math.max(0,packI-1);draw();return;}
    if(a==="nextpack"){if(packI<5){packI++;draw();}else{S.opened=true;save();view="build";draw();}return;}
    if(a==="allopen"){S.opened=true;save();view="build";draw();return;}
    if(a==="packs"){view="open";packI=0;draw();return;}
    if(a==="auto"){S.deck=autoBuild(poolCounts(S.packs));save();draw();return;}
    if(a==="clear"){S.deck.list={};S.deck.champ=null;S.deck.runes={};save();draw();return;}
    if(a==="play"){if(errors(S.deck).length)return;startPlay();return;}
    if(a==="new"){view="home";packI=0;draw();return;}
    if(a==="net"){if(errors(S.deck).length)return;startNet();return;}
    if(t.dataset.scfd){filt.dom=t.dataset.scfd;draw();return;}
    if(t.dataset.scft){filt.type=t.dataset.scft;draw();return;}
    const d=S.deck,pool=poolCounts(S.packs);
    if(t.dataset.scadd){const k=t.dataset.scadd;const used=(d.list[k]||0)+(d.champ===k?1:0);if(used>=pool.cards[k]){toast("Tu n'as pas d'autre exemplaire de cette carte.");return;}d.list[k]=(d.list[k]||0)+1;autoRunes(d);save();draw();return;}
    if(t.dataset.scrm){const k=t.dataset.scrm;if(d.list[k]){d.list[k]--;if(!d.list[k])delete d.list[k];}autoRunes(d);save();draw();return;}
    if(t.dataset.scr){const [x,v]=t.dataset.scr.split(":");d.runes[x]=Math.max(0,(d.runes[x]||0)+ +v);d.runesManual=true;save();draw();return;}
  }
  function autoRunes(d){if(d.runesManual&&Object.values(d.runes).reduce((a,b)=>a+b,0)===12&&Object.keys(d.runes).every(x=>!d.runes[x]||deckDoms(d).includes(x)))return;const dd=deckDoms(d).slice(0,3);d.runes=dd.length?runesFor(dd,d.list,d.champ):{};d.runesManual=false;}
  document.addEventListener("change",e=>{if(!ov)return;const t=e.target;const d=S&&S.deck;if(!d)return;
    if(t.dataset.scsel==="legend"){d.legend=t.value||null;d.borrowed=!!d.legend&&!poolCounts(S.packs).legs.includes(t.value);autoRunes(d);save();draw();}
    else if(t.dataset.scsel==="champ"){const pool=poolCounts(S.packs);const k=t.value||null;
      if(d.champ){d.list[d.champ]=(d.list[d.champ]||0);} // l'ancien champion retourne en réserve
      if(k&&((d.list[k]||0)+1>pool.cards[k])){d.list[k]--;if(!d.list[k])delete d.list[k];}
      d.champ=k;autoRunes(d);save();draw();}
    else if(t.dataset.scbf!=null){d.bfs[+t.dataset.scbf]=t.value;save();draw();}
    else if(t.dataset.sclvl){if(typeof setAILevel==="function")setAILevel(+t.value);toast("Niveau du bot : "+((AI_LEVELS[+t.value]||{}).name||t.value));}});
  // fin de partie Scellé : revenir au deck
  VIEW.layer("render",{id:"sealed:209",order:380,file:"legacy/sealed.js",note:"fin de partie Scellé : revenir au deck"},_r=>function(){const r=_r.apply(this,arguments);try{
    if(G&&G.over&&G.P&&G.P.deckKey==="sealed_P"&&$("modal").classList.contains("show")&&!$("scback")){const box=$("mbox");const h2=box.querySelector("h2");
      if(h2&&/Victoire|Défaite|Égalité/.test(h2.textContent)){const b=document.createElement("button");b.className="btn primary";b.id="scback";b.textContent="Retour à mon deck Scellé";b.style.margin="0 8px 8px 0";b.onclick=()=>{closeModal();view="build";open();};h2.after(b);
        const b2=document.createElement("button");b2.className="btn";b2.textContent="Nouveaux boosters";b2.style.margin="0 8px 8px 0";b2.onclick=()=>{closeModal();view="home";open();};b.after(b2);}}
  }catch(e){}return r;});
  // accueil : carte « Mode Scellé »
  if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"sealed:215",order:70,file:"legacy/sealed.js",note:"accueil : carte « Mode Scellé »"},_dh=>function(){const r=_dh.apply(this,arguments);try{
    const grid=document.querySelector("#home .hgrid");if(grid&&!$("hsealed")){const b=document.createElement("button");b.className="hcardx hnew";b.id="hsealed";
      b.innerHTML=`${typeof hico==="function"?hico("box"):""}<span class="harrow" aria-hidden="true">→</span><b>Mode Scellé</b><span>Ouvre 6 boosters et construis un deck avec ce que tu tires, puis affronte le bot.</span>`;b.onclick=()=>showSealed();grid.appendChild(b);}
  }catch(e){}return r;});}
  const st=document.createElement("style");st.textContent=`
#sealed{position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 0,#241a3a,#0b0a14 70%);color:#eee6d2;display:flex;flex-direction:column;font-family:Manrope,system-ui,sans-serif}
#sealed button{font:inherit;cursor:pointer}
.sctop{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #ffffff14}.sctop>b{flex:1;text-align:center;font:700 16px Cinzel,Georgia,serif;color:#e8c674}
.scx{border:1px solid #ffffff2a;background:#ffffff10;color:#f1e7cf;border-radius:10px;padding:7px 11px;font-weight:700}
.scbody{flex:1;overflow:auto;padding:12px}.scintro{max-width:760px;line-height:1.45}.scnote{font-size:12px;opacity:.7}
.scsets{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;max-width:860px}
.scset{display:flex;flex-direction:column;gap:4px;padding:16px 12px;border-radius:14px;border:1px solid #d9b45f66;background:linear-gradient(160deg,#2e2450,#171329);color:#f3e6c4;text-align:left}.scset b{font:700 15px Cinzel,Georgia,serif}.scset small{opacity:.7}
.scpack{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;max-width:1100px;margin:0 auto}
.scc{position:relative;aspect-ratio:744/1039;border-radius:8px;overflow:hidden;background:#2a2340;border:1px solid #0008;box-shadow:0 3px 10px #0008;animation:scin .35s ease both}
.scc.bf{aspect-ratio:1039/744;grid-column:span 2}.scc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.scc span{position:absolute;left:0;right:0;bottom:0;padding:14px 4px 4px;font-size:10.5px;font-weight:700;background:linear-gradient(transparent,#000d 50%);color:#fff}
.scc img+span{opacity:0}.scc:not(:has(img)) span{opacity:1;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;background:#2a2340}
.scc i{position:absolute;top:4px;left:4px;font-style:normal;font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:6px;background:#000c;color:#ffd58a}
.scc.r2{box-shadow:0 0 0 2px #4f8fe0,0 3px 10px #0008}.scc.r3{box-shadow:0 0 0 2px #c58cff,0 0 16px #c58cff88}.scc.leg{box-shadow:0 0 0 2px #e8c674,0 0 18px #e8c67488}
.scn{position:absolute;right:4px;bottom:4px;background:#e8c674;color:#1a1408;border-radius:7px;padding:0 6px;font-size:12px}
@keyframes scin{from{opacity:0;transform:translateY(10px) scale(.95)}to{opacity:1;transform:none}}
.scbar{display:flex;gap:8px;justify-content:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #ffffff14}
.scbuild{display:grid;grid-template-columns:minmax(280px,360px) 1fr;gap:12px}
@media(max-width:760px){.scbuild{grid-template-columns:1fr}}
.scdeck{display:flex;flex-direction:column;gap:8px;background:#ffffff08;border:1px solid #ffffff14;border-radius:12px;padding:10px}
.scrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.scrow label{width:72px;font-size:12px;opacity:.75}.scrow select{flex:1;min-width:120px;font:inherit;font-size:13px;padding:5px;border-radius:8px;background:#1b1628;color:#eee;border:1px solid #ffffff2a}
.scrunes{display:flex;flex-wrap:wrap;gap:8px}.scrunes span{display:inline-flex;align-items:center;gap:4px;font-size:12px}.scrunes i{width:10px;height:10px;border-radius:50%;display:inline-block}.scrunes button{width:22px;height:22px;border-radius:6px;border:1px solid #ffffff33;background:#ffffff10;color:#eee;padding:0}
.scstat{font-size:13px}.scstat b.ok{color:#8fe08f}.dd{display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 3px 0 6px}.bad{color:#ff8a7a}
.scerr{margin:0;padding-left:18px;font-size:12px;color:#ffb3a8}.scok{margin:0;color:#8fe08f;font-weight:700}
.sclist{display:flex;flex-direction:column;gap:3px;max-height:38vh;overflow:auto}
.scli{display:flex;align-items:center;gap:8px;text-align:left;padding:5px 8px;border-radius:8px;border:1px solid #ffffff14;background:#ffffff08;color:#eee;font-size:12.5px}.scli b{margin-left:auto;color:#e8c674}.sce{width:20px;height:20px;border-radius:50%;background:#2d2550;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}
.scbtns{display:flex;gap:6px;flex-wrap:wrap}
.scfilt{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.scfilt button{padding:4px 9px;border-radius:999px;border:1px solid #ffffff26;background:#ffffff0a;color:#ddd;font-size:12px}.scfilt button.on{background:#e8c674;color:#1a1408}.scfilt .sep{width:10px}
.scgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.scgrid .scc{cursor:pointer}.scgrid .scc.usedup{opacity:.35}
@media(max-width:760px){.scgrid{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}.scpack{grid-template-columns:repeat(auto-fill,minmax(80px,1fr))}}`;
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

// Échap ferme le booster / l'écran Scellé (comme la croix)
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const x=[...document.querySelectorAll('[data-sc="close"]')].find(b=>b.offsetParent);if(x&&!document.querySelector("#modal.show")){e.preventDefault();x.click();}});
