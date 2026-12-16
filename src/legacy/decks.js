
// =====================================================================
// Constructeur de decks (sauvegardé dans le navigateur)
// =====================================================================
const SET_NAMES={ogn:"Origins",sfd:"Spiritforged",unl:"Unleashed",ven:"Vendetta",rad:"Radiance"};
// Cartes des autres extensions déjà programmées (decks Vex, Azir, Rengar)
const OTHER_SETS={stranger:"rad",eve:"unl",crab:"unl",tornado:"ven",irelia:"sfd",heron:"ven",boots:"sfd",edge:"sfd",switch:"sfd",star2:"unl",backoff:"unl",vexA:"unl",paws:"ven",
  azirS:"sfd",captain:"rad",kennen:"ven",vi:"unl",doran:"sfd",eye:"sfd",brutal:"sfd",hammer:"ven",bfsword:"sfd",prep:"rad",deathgrip:"sfd",guards:"sfd",arise:"sfd",
  rengarTH:"unl",dsentry:"unl",inferna:"unl",faefolk:"unl",grim:"unl",kinkou:"unl",nidalee:"unl",pyke:"unl",punch:"sfd",thrill:"unl"};
for(const [k,st] of Object.entries(OTHER_SETS)) if(C[k]) C[k].set=st;
Object.assign(C.arise||{},{sup:"Signature",sigOf:"azir"}); Object.assign(C.thrill||{},{sup:"Signature",sigOf:"rengar"});
Object.assign(LEGS,{
  vex:{name:"Vex, Gloomist",champ:"Vex",doms:["Ca","Ch"],text:DECKS.vex.legendText,textEN:"When you hold a battlefield, you may exhaust your Legend to draw 1."},
  azir:{name:"Azir, Emperor of the Sands",champ:"Azir",doms:["Ca","Or"],text:DECKS.azir.legendText,textEN:"Your Sand Soldiers have [Weaponmaster]. [1], [↷]: Play a 2 Might Sand Soldier unit token to your base. Use only if you've played a gear this turn."},
  rengar:{name:"Rengar, Pridestalker",champ:"Rengar",doms:["F","B"],text:DECKS.rengar.legendText,textEN:"Each time you play a unit, a unit gets +1 Might this turn."},
});
LEGS.kaisa.name="Kai'Sa, Daughter of the Void"; LEGS.kaisa.text=DECKS.kaisa.legendText;
// en anglais : ces 3 Légendes sont ajoutées après la traduction des cartes (legacy/fr_texts.js), on applique leur texte ici
if(typeof isEN==="function"&&isEN()) for(const k of ["vex","azir","rengar"]){ const L=LEGS[k]; L.textFR=L.text; L.text=L.textEN; if(DECKS[k]) DECKS[k].legendText=L.textEN; }
for(const [k,L] of Object.entries(LEGS)) if(L.sig&&C[L.sig]) C[L.sig].sigOf=k;
const cardDoms=k=>C[k].doms||[C[k].dom];
const BUILD_BFS=()=>Object.keys(BFS).filter(k=>k!=="plaine");
const sigLegend=k=>C[k].sigOf||null;

const DECK_MANAGER=window.RiftboundDeckManager.create({
  storage:APP_RUNTIME.storage,cards:C,legends:LEGS,battlefields:BFS,getDecks:()=>DECKS,
  cardName:nm,signatureLegend:sigLegend,legendChamps:LEG_CHAMPS,
  buildBattlefields:()=>BUILD_BFS(),domainLabels:()=>window.DOM_EN||DOMLABEL
});
const loadDecks=()=>DECK_MANAGER.load();
function saveDecks(a){if(!DECK_MANAGER.save(a)){toast("Impossible d'enregistrer dans ce navigateur.");return;}
  /* l'accueil derrière le constructeur affiche tout de suite le deck enregistré */ try{const h=$("home");if(h&&h.classList.contains("show")&&typeof drawHome==="function")drawHome();}catch(e){}}
const deckToDECK=d=>DECK_MANAGER.toDECK(d);
function registerDecks(){return DECK_MANAGER.register();} // réassignée plus bas (decks u_)
registerDecks();
const validateDeck=d=>DECK_MANAGER.validate(d);
const exportDeck=d=>DECK_MANAGER.export(d);
function importDeck(txt){return DECK_MANAGER.import(txt);} // réassignée par deckcode.js et tricky.js
// ---------- Interface ----------
let DB={deck:null,set:"all",type:"all",q:"",cost:"all",dom:"all",pickOpen:true};
function showDeckManager(){
  const decks=loadDecks();
  openModal(`<h2>Mes decks</h2>
   <p class="sum">Construis tes propres decks avec les cartes déjà programmées dans le simulateur (Origins, Spiritforged, Unleashed, Vendetta et Radiance, sans les cartes bannies). Ils apparaissent ensuite dans le choix des decks, pour toi comme pour l'adversaire.</p>
   <div class="decklist2">${decks.map(d=>{const ok=!validateDeck(d).length;return `<div class="drow"><span class="dl">${LEGS[d.legend]?`<img src="${imgURL(LEGEND_IMG[d.legend])}" alt="" onerror="this.remove()">`:""}</span><b>${d.name}</b><span class="sum">${LEGS[d.legend]?LEGS[d.legend].name:"?"} ${ok?"✓":"incomplet"}</span>
     <span class="dbtns"><button class="btn small" data-dedit="${d.id}">Modifier</button><button class="btn small" data-dexp="${d.id}">Exporter</button><button class="btn small" data-ddup="${d.id}">Dupliquer</button><button class="btn small" data-ddel="${d.id}">Supprimer</button></span></div>`;}).join("")||'<p class="sum">Aucun deck pour l\'instant.</p>'}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" id="dnew">+ Nouveau deck</button><button class="btn" id="dimp">Importer une liste</button><button class="btn" id="dclose">Fermer</button></div>`);
  $("dnew").onclick=()=>{const d={id:Date.now().toString(36),name:"Mon deck",legend:"kaisa",champ:"kaisa",list:{},runes:{F:6,M:6},bfs:[]};editDeck(d);};
  $("dimp").onclick=()=>{
    openModal(`<h2>Importer une liste</h2><p class="sum">Colle une liste exportée depuis un site de decks (Piltover Archive, RiftAtlas, Riftbound Deck…) : sections « Legend: », « Champion: », « MainDeck: », « Battlefields: », « Runes: » et éventuellement « Sideboard: », une carte par ligne (« 3 Gust ») ou séparées par des virgules.</p><textarea id="dtxt" style="width:100%;min-height:180px;font:inherit"></textarea><p class="sum" id="dimsg"></p><div style="display:flex;gap:8px"><button class="btn primary" id="dimok">Importer</button><button class="btn" id="dback">Retour</button></div>`);
    $("dback").onclick=showDeckManager; // Retour : revient à la liste des decks (le code de l'éditeur copié ici plantait, faute de deck ouvert)
    $("dimok").onclick=()=>{const r=importDeck($("dtxt").value);if(r.err){$("dimsg").textContent=r.err;return;}if(r.unknown.length)toast("Pas encore disponibles dans le simulateur, ignorées : "+r.unknown.join(", "));else toast("Liste importée"+(r.sideN?" (sideboard de "+r.sideN+" cartes conservé à part, non joué)":"")+" : vérifie-la puis clique sur Enregistrer.");editDeck(r.deck);};
  };
  $("dclose").onclick=closeModal;
  document.querySelectorAll("[data-dedit]").forEach(el=>el.onclick=()=>editDeck(JSON.parse(JSON.stringify(decks.find(d=>d.id===el.dataset.dedit)))));
  document.querySelectorAll("[data-ddup]").forEach(el=>el.onclick=()=>{const d=JSON.parse(JSON.stringify(decks.find(x=>x.id===el.dataset.ddup)));d.id=Date.now().toString(36);d.name+=" (copie)";decks.push(d);saveDecks(decks);registerDecks();showDeckManager();});
  document.querySelectorAll("[data-ddel]").forEach(el=>el.onclick=()=>{const d=decks.find(x=>x.id===el.dataset.ddel);if(!confirmBox(`Supprimer le deck « ${d.name} » ?`))return;saveDecks(decks.filter(x=>x!==d));registerDecks();showDeckManager();});
  document.querySelectorAll("[data-dexp]").forEach(el=>el.onclick=()=>{const d=decks.find(x=>x.id===el.dataset.dexp);openModal(`<h2>${d.name}</h2><textarea style="width:100%;min-height:180px;font:inherit" readonly>${exportDeck(d)}</textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="dcopy">Copier</button><button class="btn" id="dback">Retour</button></div>`);$("dback").onclick=showDeckManager;$("dcopy").onclick=()=>{const t=$("mbox").querySelector("textarea");t.select();try{navigator.clipboard.writeText(t.value);}catch(e){document.execCommand("copy");}toast("Liste copiée !");};});
}
function confirmBox(t){return window.confirm?window.confirm(t):true;}

function poolFor(d){
  const L=LEGS[d.legend]; if(!L) return [];
  return Object.keys(C).filter(k=>{const c=C[k];
    if(!c.set||c.token||!["unit","spell","gear"].includes(c.type)) return false;
    if(c.set==="ogn"&&OGN_BANNED.has(c.num)) return false;
    if(!cardDoms(k).every(x=>L.doms.includes(x))) return false;
    if(sigLegend(k)&&sigLegend(k)!==d.legend) return false;
    return true;});
}
function bfGridHTML(d){
  const q=(DB.q||"").toLowerCase();
  return `<p class="sum">Clic sur un champ de bataille pour l'ajouter ou le retirer : il en faut 3, tous différents (les champs bannis ne sont pas proposés).</p>
   <div class="dbgrid dbbfgrid">${BUILD_BFS().filter(b=>!q||(BFS[b].name+" "+BFS[b].eff).toLowerCase().includes(q)).sort((a,b)=>(d.bfs.includes(b)-d.bfs.includes(a))||BFS[a].name.localeCompare(BFS[b].name)).map(b=>{const on=d.bfs.includes(b),u=BF_IMG[b]?imgURL(BF_IMG[b]):"";return `<div class="dbcard dbbf ${on?"in":""}" data-bfadd="${b}" data-zoom="${u}" title="${BFS[b].name}">${u?`<img src="${imgThumb(u,320)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}<span class="dbn">${BFS[b].name}<br><small>${BFS[b].eff}</small></span>${on?`<b class="dbcount">✓</b>`:""}</div>`;}).join("")}</div>`;
}
function runeGridHTML(d){
  const L=LEGS[d.legend];
  return `<p class="sum">Clic sur une rune : +1 · clic droit (ou bouton −) : −1. Il en faut 12 au total, réparties entre les deux couleurs de ta Légende.</p>
   <div class="dbgrid dbrunegrid">${L.doms.map(x=>{const n=d.runes[x]||0,u=runeImg(x);return `<div class="dbcard dbrune ${n?"in":""}" data-runeadd="${x}" title="Rune ${DOMLABEL[x]}">${u?`<img src="${u}" alt="" onerror="this.remove()">`:`<span class="dbruneic"></span>`}<span class="dbn">Rune ${DOMLABEL[x]}</span>${n?`<b class="dbcount">${n}</b><button class="dbminus" data-runerem="${x}">−</button>`:""}</div>`;}).join("")}</div>`;
}
function editDeck(d){
  DB.deck=d; DB.pickOpen=!Object.keys(d.list||{}).length;
  const draw_=()=>{
    const L=LEGS[d.legend], pool=poolFor(d), err=validateDeck(d);
    const total=Object.values(d.list).reduce((a,b)=>a+b,0)+(d.champ?1:0);
    const vis=pool.filter(k=>{const c=C[k];
      if(DB.set!=="all"&&c.set!==DB.set) return false;
      if(DB.type!=="all"&&!["bf","rune"].includes(DB.type)&&c.type!==DB.type) return false;
      if(DB.cost!=="all"&&(DB.cost==="7"?c.e<7:c.e!==+DB.cost)) return false;
      if(DB.dom&&DB.dom!=="all"&&!cardDoms(k).includes(DB.dom)) return false;
      if(DB.q&&!(c.name+" "+(c.text||"")).toLowerCase().includes(DB.q.toLowerCase())) return false;
      return true;}).sort((a,b)=>C[a].e-C[b].e||C[a].name.localeCompare(C[b].name));
    const sets=[...new Set(pool.map(k=>C[k].set))];
    const legs=Object.keys(LEGS);
    const list=Object.entries(d.list).filter(([,n])=>n>0).sort((a,b)=>C[a[0]].e-C[b[0]].e);
    const grp=t=>list.filter(([k])=>C[k].type===t);
    const doms=L.doms;
    if(DB.dom&&DB.dom!=="all"&&!doms.includes(DB.dom)) DB.dom="all";
    const DCOL={F:"var(--fury)",M:"var(--mind)",B:"var(--body)",Ca:"var(--calm)",Ch:"var(--chaos)",Or:"var(--order)"};
    const dcol=k=>{const x=(cardDoms(k)||[])[0];return DCOL[x]||"var(--line)";};
    const nRunes=Object.values(d.runes).reduce((a,b)=>a+b,0);
    const meter=(lab,v,max)=>`<div class="dbmeter ${v===max?"full":""}"><div class="dbmeterl"><span>${lab}</span><b>${v} / ${max}</b></div><span class="dbmeterbar"><i style="width:${Math.min(100,Math.round(100*v/max))}%"></i></span></div>`;
    const curve=[0,0,0,0,0,0,0,0];list.forEach(([k,n])=>{curve[Math.min(7,C[k].e||0)]+=n;});if(d.champ&&C[d.champ])curve[Math.min(7,C[d.champ].e||0)]++;
    const cmax=Math.max(1,...curve);
    const isCards=!["bf","rune"].includes(DB.type);
    const champImg=d.champ?cardImg(d.champ):"";
    $("mbox").innerHTML=`<div class="dbhead"><div class="dbtitle"><span class="dbkicker">Constructeur de deck</span><h2>${d.name.replace(/</g,"&lt;")}</h2></div><button class="btn" id="dback">← Mes decks</button><button class="btn primary" id="dsave2">Enregistrer</button></div>
     <div class="dbwrap">
      <div class="dbleft">
       <details class="dbpick" id="dbpick" ${DB.pickOpen?"open":""}><summary><span>Légende et champion</span><span class="sum">${L.name}${d.champ?" · "+nm(d.champ):""}</span></summary>
        <h3>Légende</h3><div class="leggrid">${legs.map(k=>`<button class="legpick ${k===d.legend?"on":""}" data-leg="${k}" title="${LEGS[k].name}">${LEGEND_IMG[k]?`<img src="${imgThumb(imgURL(LEGEND_IMG[k]),240)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}<span>${LEGS[k].name.split(",")[0]}</span></button>`).join("")}</div>
        <p class="sum"><b>${L.name}</b> (${doms.map(x=>DOMLABEL[x]).join(" / ")}) — ${L.text||""}</p>
        <h3>Champion</h3><div class="champrow">${(LEG_CHAMPS[d.legend]||[]).map(k=>`<button class="champpick ${k===d.champ?"on":""}" data-champ="${k}" data-zoom="${cardImg(k)||""}">${cardImg(k)?`<img src="${cardImg(k)}" alt="" onerror="this.remove()">`:""}<span>${nm(k)}</span></button>`).join("")}</div>
       </details>
       <div class="dbsearch">
        <label class="dbq"><span class="vh">Rechercher une carte</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fq" type="search" placeholder="Nom, mot-clé, texte de la carte…" value="${(DB.q||"").replace(/"/g,"&quot;")}"></label>
        <div class="dbtabs" role="tablist">${[["all","Cartes",total+"/40"],["bf","Champs de bataille",d.bfs.length+"/3"],["rune","Runes",nRunes+"/12"]].map(([t,l,c])=>`<button class="dbtab ${(t==="all"?isCards:DB.type===t)?"on":""}" role="tab" aria-selected="${(t==="all"?isCards:DB.type===t)}" data-dbtab="${t}">${l} <small>${c}</small></button>`).join("")}</div>
       </div>
       <div class="dbfilters">
        ${isCards?`<span class="dblab">Domaines</span>${["all",...doms].map(x=>`<button class="dbchip ${((DB.dom||"all")===x)?"on":""}" data-dbdom="${x}" aria-pressed="${(DB.dom||"all")===x}">${x==="all"?"Tous":`<i style="background:${DCOL[x]}"></i>${DOMLABEL[x]}`}</button>`).join("")}<span class="dbsep"></span>`:""}
        <select id="fset" ${isCards?"":'style="display:none"'} aria-label="Extension"><option value="all">Toutes les extensions</option>${sets.map(x=>`<option value="${x}" ${DB.set===x?"selected":""}>${SET_NAMES[x]||x}</option>`).join("")}</select>
        <select id="ftype" aria-label="Type"><option value="all">Tous les types</option><option value="unit" ${DB.type==="unit"?"selected":""}>Unités</option><option value="spell" ${DB.type==="spell"?"selected":""}>Sorts</option><option value="gear" ${DB.type==="gear"?"selected":""}>Équipements</option><option value="bf" ${DB.type==="bf"?"selected":""}>Champs de bataille</option><option value="rune" ${DB.type==="rune"?"selected":""}>Runes</option></select>
        <select id="fcost" ${isCards?"":'style="display:none"'} aria-label="Coût"><option value="all">Tous les coûts</option>${[0,1,2,3,4,5,6].map(n=>`<option value="${n}" ${DB.cost===String(n)?"selected":""}>${n} énergie</option>`).join("")}<option value="7" ${DB.cost==="7"?"selected":""}>7+ énergie</option></select>
        ${isCards?`<span class="dbn2">${vis.length} carte(s)</span>`:""}
       </div>
       ${DB.type==="bf"?bfGridHTML(d):DB.type==="rune"?runeGridHTML(d):`<p class="sum dbhelp">Clic sur une carte ou sur + : un exemplaire de plus (3 max) · − ou clic droit : un de moins.</p>
       <div class="dbgrid dbcards">${vis.map(k=>{const n=d.list[k]||0,u=cardImg(k);return `<div class="dbcard dbtile ${n?"in":""}" data-add="${k}" data-zoom="${u||""}" title="${C[k].name}"><div class="dbimg" style="--dc:${dcol(k)}">${u?`<img src="${imgThumb(u,320)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}<span class="dbn">${C[k].name}<br><small>${C[k].e} énergie ${C[k].type==="unit"?"· "+C[k].might+" Might":C[k].type==="spell"?"· Sort":"· Équipement"}</small></span>${n?`<b class="dbcount">×${n}</b>`:""}</div><div class="dbbar"><button type="button" class="dbm" data-rem="${k}" aria-label="Retirer ${C[k].name.replace(/"/g,"&quot;")}">−</button><button type="button" class="dbp" aria-label="Ajouter ${C[k].name.replace(/"/g,"&quot;")}">+</button></div></div>`;}).join("")}</div>`}
      </div>
      <div class="dbright">
       <label class="dblab" for="dname">Nom du deck</label>
       <input id="dname" value="${d.name.replace(/"/g,"&quot;")}" maxlength="40">
       <div class="dbslots">
        <button type="button" class="dbslot on" data-openpick="1">${LEGEND_IMG[d.legend]?`<img src="${imgURL(LEGEND_IMG[d.legend])}" alt="" onerror="this.remove()">`:"<span class='dbslotph'></span>"}<span><small>Légende</small><b>${L.name.split(",")[0]}</b><span class="dbdoms">${doms.map(x=>`<i style="background:${DCOL[x]}"></i>${DOMLABEL[x]}`).join(" ")}</span></span></button>
        <button type="button" class="dbslot ${d.champ?"":"empty"}" data-openpick="1">${champImg?`<img src="${champImg}" alt="" onerror="this.remove()">`:"<span class='dbslotph'></span>"}<span><small>Champion</small><b>${d.champ?nm(d.champ):"À choisir"}</b></span></button>
       </div>
       ${meter("Deck principal",total,40)}${meter("Runes",nRunes,12)}${meter("Champs de bataille",d.bfs.length,3)}
       <div class="dbsec"><span class="dblab">Courbe de coût</span><div class="dbcurve" role="img" aria-label="${tl("Courbe de coût : ","Cost curve: ")}${curve.map((n,i)=>(i===7?"7+":i)+tl(" énergie, "," energy, ")+n).join(tl(" ; ","; "))}">${curve.map((n,i)=>`<div><small>${n||""}</small><i style="height:${Math.round(56*n/cmax)}px"></i><span>${i===7?"7+":i}</span></div>`).join("")}</div></div>
       <div class="dbsec"><span class="dblab">Deck principal</span>
       ${d.champ&&C[d.champ]?`<div class="dline dchamp" data-zoom="${champImg||""}"><span class="dcost">${C[d.champ].e}</span><span class="dstripe" style="background:${dcol(d.champ)}"></span><span class="dnm">${nm(d.champ)}</span><span class="dtag">Champion</span></div>`:""}
       ${[["unit","Unités"],["spell","Sorts"],["gear","Équipements"]].map(([t,lab])=>grp(t).length?`<p class="dgrp">${lab} <span>${grp(t).reduce((a,[,n])=>a+n,0)}</span></p>${grp(t).map(([k,n])=>`<div class="dline" data-zoom="${cardImg(k)||""}"><span class="dcost">${C[k].e}</span><span class="dstripe" style="background:${dcol(k)}"></span><span class="dnm">${nm(k)}</span><b class="dq">×${n}</b><button type="button" class="dbminus2" data-rem="${k}" aria-label="Retirer un exemplaire de ${nm(k).replace(/"/g,"&quot;")}">−</button></div>`).join("")}`:"").join("")||'<p class="sum">Aucune carte pour l\'instant : ajoute-en depuis la grille.</p>'}
       </div>
       <div class="dbsec"><span class="dblab">Runes (12)</span>
       <div class="runepick">${doms.map(x=>`<label><i style="background:${DCOL[x]}"></i>${DOMLABEL[x]} <input type="number" min="0" max="12" data-rune="${x}" value="${d.runes[x]||0}"></label>`).join("")}</div></div>
       ${d.list.r167?`<div class="dbsec"><span class="dblab">Légendes de Neeko (jusqu'à 3)</span><p class="sum">Neeko peut ajouter l'une d'elles à ta zone de Légende quand elle est jouée.</p><div class="runepick">${[0,1,2].map(i=>`<select data-neeko="${i}"><option value="">—</option>${Object.keys(LEGS).filter(k=>LEGS[k].champ!==L.champ).sort((a,b)=>LEGS[a].name.localeCompare(LEGS[b].name)).map(k=>`<option value="${k}" ${(d.neeko||[])[i]===k?"selected":""}>${LEGS[k].name}</option>`).join("")}</select>`).join("")}</div></div>`:""}
       <div class="dbsec"><span class="dblab">Champs de bataille (3)</span>
       ${d.bfs.length?`<div class="dbbfs">${d.bfs.map(b=>`<div class="dline" data-zoom="${BF_IMG[b]?imgURL(BF_IMG[b]):""}"><span class="dnm">${BFS[b]?BFS[b].name:b}</span><button type="button" class="dbminus2" data-bfadd="${b}" aria-label="Retirer ${(BFS[b]?BFS[b].name:b).replace(/"/g,"&quot;")}">×</button></div>`).join("")}</div>`:""}
       ${d.bfs.length<3?`<button type="button" class="btn small dbbfgo" data-dbtab="bf">Choisir ${d.bfs.length?"les suivants":"mes champs de bataille"}</button>`:""}</div>
       <div class="dberr ${err.length?"":"okbox"}">${err.length?err.map(e=>`<p>${e}</p>`).join(""):"<p class='ok'>Deck valide : il apparaît dans le choix des decks.</p>"}</div>
       <div class="dbactions"><button class="btn primary" id="dsave">Enregistrer</button><button class="btn" id="dauto">Compléter au hasard</button><button class="btn" id="dclear">Vider</button></div>
      </div>
     </div>`;
    const pk=$("dbpick"); if(pk) pk.ontoggle=()=>{DB.pickOpen=pk.open;};
    document.querySelectorAll("[data-openpick]").forEach(el=>el.onclick=()=>{DB.pickOpen=true;const p=$("dbpick");if(p){p.open=true;p.scrollIntoView({behavior:"smooth",block:"start"});}});
    document.querySelectorAll("[data-dbdom]").forEach(el=>el.onclick=()=>{DB.dom=el.dataset.dbdom;draw_();});
    const saved=()=>{const o=loadDecks().find(x=>x.id===d.id);return o&&JSON.stringify(o)===JSON.stringify(d);};
    $("dback").onclick=()=>{if(saved()||(!Object.keys(d.list).length&&!d.bfs.length)){showDeckManager();return;}
      openModal(`<h2>Enregistrer le deck ?</h2><p>Tu as des modifications non enregistrées sur « ${d.name.replace(/</g,"&lt;")} ».</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="dqs">Enregistrer et quitter</button><button class="btn" id="dqn">Quitter sans enregistrer</button><button class="btn" id="dqc">Continuer à modifier</button></div>`);
      $("dqs").onclick=()=>{doSave(false);showDeckManager();};$("dqn").onclick=showDeckManager;$("dqc").onclick=()=>{openModal("");$("mbox").classList.add("wide");draw_();};};
    document.querySelectorAll("[data-dbtab]").forEach(el=>el.onclick=()=>{DB.type=el.dataset.dbtab;draw_();});
    document.querySelectorAll("[data-bfadd]").forEach(el=>el.onclick=()=>{const b=el.dataset.bfadd;if(d.bfs.includes(b))d.bfs=d.bfs.filter(x=>x!==b);else{if(d.bfs.length>=3){toast("3 champs de bataille maximum : retire-en un d'abord.");return;}d.bfs.push(b);}draw_();});
    const runeSet=(x,v)=>{const tot=Object.values(d.runes).reduce((a,b)=>a+b,0)-(d.runes[x]||0);v=Math.max(0,Math.min(12-tot,v));d.runes={...d.runes,[x]:v};draw_();};
    document.querySelectorAll("[data-runeadd]").forEach(el=>{el.onclick=e=>{if(e.target.closest("[data-runerem]"))return;const x=el.dataset.runeadd;if(Object.values(d.runes).reduce((a,b)=>a+b,0)>=12){toast("12 runes maximum : retire-en une d'abord (clic droit ou −).");return;}runeSet(x,(d.runes[x]||0)+1);};
      el.oncontextmenu=e=>{e.preventDefault();const x=el.dataset.runeadd;runeSet(x,(d.runes[x]||0)-1);};});
    document.querySelectorAll("[data-runerem]").forEach(el=>el.onclick=e=>{e.stopPropagation();const x=el.dataset.runerem;runeSet(x,(d.runes[x]||0)-1);});
    $("dname").oninput=e=>{d.name=e.target.value||"Mon deck";const h=document.querySelector(".dbtitle h2");if(h)h.textContent=d.name;};
    document.querySelectorAll("[data-leg]").forEach(el=>el.onclick=()=>{const k=el.dataset.leg;if(k===d.legend)return;d.legend=k;d.champ=(LEG_CHAMPS[k]||[])[0];const L2=LEGS[k];d.runes={[L2.doms[0]]:6,[L2.doms[1]]:6};
      for(const c of Object.keys(d.list)) if(!poolFor(d).includes(c)) delete d.list[c]; draw_();});
    document.querySelectorAll("[data-champ]").forEach(el=>el.onclick=()=>{d.champ=el.dataset.champ;draw_();});
    document.querySelectorAll("[data-add]").forEach(el=>{
      el.onclick=e=>{if(e.target.closest("[data-rem]"))return;const k=el.dataset.add;const same=Object.entries(d.list).filter(([x])=>nm(x)===nm(k)).reduce((a,[,n])=>a+n,0)+(nm(d.champ)===nm(k)?1:0);
        if(same>=3&&!C[k].unlimited){toast("3 exemplaires maximum (champion compris).");return;}if(C[k].unique&&same>=1){toast("Carte Unique : 1 exemplaire maximum.");return;}if(total>=40){toast("Le deck fait déjà 40 cartes.");return;}d.list[k]=(d.list[k]||0)+1;draw_();};
      el.oncontextmenu=e=>{e.preventDefault();const k=el.dataset.add;if(d.list[k]){d.list[k]--;if(!d.list[k])delete d.list[k];draw_();}};
    });
    document.querySelectorAll("[data-rem]").forEach(el=>el.onclick=e=>{e.stopPropagation();const k=el.dataset.rem;if(d.list[k]){d.list[k]--;if(!d.list[k])delete d.list[k];}draw_();});
    document.querySelectorAll("[data-rune]").forEach(el=>el.onchange=()=>{const x=el.dataset.rune,o=doms.find(y=>y!==x);const v=Math.max(0,Math.min(12,+el.value||0));d.runes={[x]:v,[o]:12-v};draw_();});
    document.querySelectorAll("[data-neeko]").forEach(el=>el.onchange=()=>{d.neeko=d.neeko||[];d.neeko[+el.dataset.neeko]=el.value;draw_();});
    document.querySelectorAll("[data-bf]").forEach(el=>el.onchange=()=>{const b=el.dataset.bf;if(el.checked){if(d.bfs.length>=3)d.bfs.shift();d.bfs.push(b);}else d.bfs=d.bfs.filter(x=>x!==b);draw_();});
    $("fset").onchange=e=>{DB.set=e.target.value;draw_();}; $("ftype").onchange=e=>{DB.type=e.target.value;draw_();}; $("fcost").onchange=e=>{DB.cost=e.target.value;draw_();};
    $("fq").oninput=e=>{DB.q=e.target.value;clearTimeout(DB.t);DB.t=setTimeout(()=>{draw_();const f=$("fq");f.focus();f.setSelectionRange(f.value.length,f.value.length);},250);};
    $("dclear").onclick=()=>{d.list={};draw_();};
    $("dauto").onclick=()=>{const p=poolFor(d);let tot=Object.values(d.list).reduce((a,b)=>a+b,0)+1,guard=0;
      while(tot<40&&guard++<500){const k=p[Math.floor(Math.random()*p.length)];const same=Object.entries(d.list).filter(([x])=>nm(x)===nm(k)).reduce((a,[,n])=>a+n,0)+(d.champ&&nm(d.champ)===nm(k)?1:0);if((same>=3&&!C[k].unlimited)||(C[k].unique&&same>=1))continue;if(sigLegend(k)&&Object.entries(d.list).filter(([x])=>sigLegend(x)).reduce((a,[,n])=>a+n,0)>=3)continue;d.list[k]=(d.list[k]||0)+1;tot++;}
      if(d.bfs.length<3){const opts=BUILD_BFS().filter(b=>!d.bfs.includes(b));while(d.bfs.length<3&&opts.length)d.bfs.push(opts.splice(Math.floor(Math.random()*opts.length),1)[0]);}
      draw_();};
    const doSave=(stay)=>{const all=loadDecks();const i=all.findIndex(x=>x.id===d.id);const cp=JSON.parse(JSON.stringify(d));if(i>=0)all[i]=cp;else all.push(cp);saveDecks(all);registerDecks();
      const e2=validateDeck(d);toast(e2.length?"Deck enregistré (incomplet : il ne sera pas proposé en partie tant qu'il n'est pas valide).":"Deck enregistré ! Il apparaît dans le choix des decks.");if(stay)draw_();};
    $("dsave").onclick=()=>{doSave(false);showDeckManager();};
    $("dsave2").onclick=()=>doSave(true);
  };
  openModal("");$("mbox").classList.add("wide");draw_();
}
// Les decks invalides ne sont pas proposés en partie
(function(){
  
  VIEW.layer("registerDecks",{id:"decks:192",order:10,file:"legacy/decks.js",note:""},_reg=>function(){_reg();for(const k of Object.keys(DECKS))if(k.startsWith("u_")){const d=loadDecks().find(x=>"u_"+x.id===k);if(!d||validateDeck(d).length)delete DECKS[k];}});
  registerDecks();
   VIEW.layer("closeModal",{id:"decks:194",order:10,file:"legacy/decks.js",note:""},_close=>function(){const mb=$("mbox");if(mb)mb.classList.remove("wide");_close();});
  const host=$("skinbtn")||$("netplay")||$("newgame");
  if(host&&!$("deckbtn")){const b=document.createElement("button");b.className="btn";b.id="deckbtn";b.textContent="Mes decks";host.after(b);
    b.onclick=()=>{if(G&&G.active==="O"&&G.phase==="action"&&!G.over&&!NET.on){toast("Attends la fin du tour adverse.");return;}showDeckManager();};}
})();

// ---------- Decks perso en ligne : l'hôte transmet les définitions ----------
(function(){
  
  VIEW.layer("guestView",{id:"decks:203",order:20,file:"legacy/decks.js",note:""},_gv=>function(){const g=_gv();g.decks={};for(const k of [G.P.deckKey,G.O.deckKey]) if(DECKS[k]&&DECKS[k].custom) g.decks[k]=DECKS[k];return g;});
  
  VIEW.layer("guestApply",{id:"decks:205",order:20,file:"legacy/decks.js",note:""},_apply=>function(t){try{const g=JSON.parse(t);if(g.decks)for(const [k,v] of Object.entries(g.decks))DECKS[k]=v;}catch(e){}return _apply(t);});
  
  VIEW.layer("netOnMessage",{id:"decks:207",order:10,file:"legacy/decks.js",note:""},_onMsg=>function(m){
    if(m&&NET.role==="host"&&(m.t==="hello"||m.t==="deck")&&m.def&&typeof m.def==="object"){
      const d=m.def; if(LEGS[d.legend]&&C[d.champ]&&d.list&&Object.keys(d.list).every(k=>C[k])&&(d.bfs||[]).every(b=>BFS[b])){DECKS.net_guest=Object.assign(deckToDECK(d),{});m.deck="net_guest";}
    }
    return _onMsg(m);
  });
  const _send=netSend;
  netSend=function(o){if(o&&(o.t==="hello"||o.t==="deck")&&o.deck&&String(o.deck).startsWith("u_")){const d=loadDecks().find(x=>"u_"+x.id===o.deck);if(d)o={...o,def:d};}return _send(o);};
})();
