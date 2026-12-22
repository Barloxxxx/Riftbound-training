
// =====================================================================
// Écran d'accueil : onglets Jouer / Mes decks / Profil / Amis / Options
// Profil et historique gardés dans le navigateur ; amis via code ami + relais
// =====================================================================
const LS=APP_RUNTIME.storage.json;
function newId(){const a="abcdefghjkmnpqrstuvwxyz23456789";let c="";for(let i=0;i<6;i++)c+=a[Math.floor(Math.random()*a.length)];return c;}
function profile(){let p=LS.get("rb_profile",null);if(!p){p={id:newId(),name:"Joueur "+Math.floor(Math.random()*900+100),avatar:"kaisa",created:Date.now(),history:[],recorded:[],friends:[]};LS.set("rb_profile",p);}
  p.history=p.history||[];p.recorded=p.recorded||[];p.friends=p.friends||[];p.pending=p.pending||[];p.sent=p.sent||[];return p;}
function saveProfile(p){LS.set("rb_profile",p);}
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const avatarURL=k=>LEGEND_IMG[k]?imgThumb(imgURL(LEGEND_IMG[k]),160):null;

// ---------- Enregistrement des parties ----------
(function(){
  
  VIEW.layer("newGame",{id:"home:17",order:50,file:"legacy/home.js",note:""},_ng=>function(pk,ok){const r=_ng(pk,ok);G.gid=Date.now().toString(36)+Math.random().toString(36).slice(2,6);G.mode=NET.on?"online":"ia";hideHome();return r;});
  
  VIEW.layer("render",{id:"home:19",order:140,file:"legacy/home.js",note:""},_r=>function(){_r();if(G&&G.over&&G.gid)recordGame();});
})();
// Adversaire dans l'historique. Anciennes parties en ligne par recherche d'adversaire : le pseudo était rangé dans « opp » et « oppName » valait « Bot ».
function histOpp(x){const old=x.mode==="online"&&x.mm&&x.oppName==="Bot";const who=x.mode==="online"?"En ligne · "+esc(old?x.opp:(x.oppName||"")):"Bot";return who+(!old&&x.opp?" · "+esc(x.opp):"");}
function recordGame(){
  const p=profile(); if(p.recorded.includes(G.gid)||G.replayed) return; // une partie rejouée ne compte pas dans les statistiques
  const me=G.P,op=G.O,D=DECKS[me.deckKey]||{},E=DECKS[op.deckKey]||{};
  p.recorded.push(G.gid); if(p.recorded.length>300) p.recorded=p.recorded.slice(-300);
  p.history.unshift({d:Date.now(),mode:NET.on?"online":"ia",win:G.winner==="P",score:`${me.score}-${op.score}`,turns:Math.ceil(G.turnNo/2),
    me:D.title||me.deckKey,meLeg:D.legend||"",meKey:me.deckKey,opp:E.title||op.deckKey,oppLeg:E.legend||"",oppKey:op.deckKey,oppName:NET.on?(NET.peerName||"Ami"):"Bot",lvl:NET.on?0:(typeof AI_LEVEL!=="undefined"?AI_LEVEL:2),first:G.first==="P"});
  if(p.history.length>200) p.history.length=200;
  saveProfile(p);
}

// ---------- Interface ----------
const HICO={
  ia:'<path d="M12 3v3M8 8h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3zM9.5 13h.01M14.5 13h.01"/>',
  net:'<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-3.3 3.1-6 7-6s7 2.7 7 6M17 11a3 3 0 1 0 0-6M22 21c0-2.6-1.8-4.8-4.3-5.6"/>',
  deck:'<path d="M8 3h10a2 2 0 0 1 2 2v12M4 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/>',
  friends:'<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-3.3 3.1-6 7-6s7 2.7 7 6M19 8v6M16 11h6"/>',
  pz:'<path d="M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z"/>',
  share:'<path d="M3 5h18v14H3zM10 9l5 3-5 3z"/>',
  flask:'<path d="M9 3h6M10 3v6L4.6 18.2A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.8L14 9V3M7.5 15h9"/>',
  ladder:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  tuto:'<path d="M2 8l10-4 10 4-10 4zM6 10v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
  play:'<path d="M7 4l12 8-12 8z"/>',
  user:'<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21c0-3.9 3.6-7 8-7s8 3.1 8 7"/>',
  box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  gear:'<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
function hico(k){return `<i class="hico hico-${k}" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${HICO[k]||""}</svg></i>`;}
function hpips(n,cls){return `<span class="hpips ${cls}" aria-hidden="true">${Array.from({length:8},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;}
function hdname(k){const d=DECKS[k]||{};return d.legendName||d.title||"";}
let HOME_TAB="play";
const HDOMFR={F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"};
function hideHome(){const h=$("home");if(h)h.classList.remove("show");document.body.classList.remove("athome");}
function showHome(tab){
  if(tab) HOME_TAB=tab;
  let h=$("home"); if(!h){h=document.createElement("div");h.id="home";document.body.appendChild(h);}
  h.classList.add("show"); document.body.classList.add("athome"); drawHome();
}
// libellés courts pour la barre d'onglets du bas sur téléphone
const HTAB_SHORT={decks:()=>"Decks",sandbox:()=>tl("Libre","Sandbox")};
function drawHome(){
  const h=$("home"), p=profile(), inGame=G&&!G.over&&G.gid;
  const tabs=[["play","Jouer","play"],["decks","Mes decks","deck"],["sandbox",tl("Bac à sable","Sandbox"),"flask"],["profile","Profil","user"],["friends",p.pending.length?`Amis <span class="hfbadge">${p.pending.length}</span>`:"Amis","friends"],["options","Options","gear"]];
  h.innerHTML=`<div class="hwrap">
   <header class="hhead"><div class="hlogo">Riftbound <span>Training</span></div>
    <nav class="htabs">${tabs.map(([k,l,ic])=>`<button class="htab ${k===HOME_TAB?"on":""}" data-htab="${k}"${k===HOME_TAB?" aria-current=\"page\"":""}>${hico(ic)}<span class="htabl${HTAB_SHORT[k]?" hasshort":""}">${l}</span>${HTAB_SHORT[k]?`<span class="htabsh" aria-hidden="true">${HTAB_SHORT[k]()}</span>`:""}</button>`).join("")}</nav>
    <span class="hrelay ${SOCIAL.ok?"on":SOCIAL.tried?"ko":""}" role="img" ${(t=>`title="${t}" aria-label="${t}"`)(SOCIAL.ok?tl("Relais connecté","Relay connected"):SOCIAL.tried?tl("Relais hors ligne","Relay offline"):tl("Connexion au relais…","Connecting to relay…"))}><i></i></span><button class="hme" data-htab="profile">${avatarURL(p.avatar)?`<img src="${avatarURL(p.avatar)}" alt="" onerror="this.remove()">`:""}<span>${esc(p.name)}</span></button></header>
   <main class="hbody">${homeTab(HOME_TAB,p,inGame)}</main></div>`;
  h.querySelectorAll("[data-htab]").forEach(el=>el.onclick=()=>{const ch=HOME_TAB!==el.dataset.htab;HOME_TAB=el.dataset.htab;drawHome();if(ch){/* nouvel onglet : on repart du haut */h.scrollTop=0;try{window.scrollTo(0,0);}catch(e){}}});
  bindHome(HOME_TAB,p);
}
function stats(p){
  const H=p.history, w=H.filter(x=>x.win).length;
  const by={};H.forEach(x=>{const k=x.me;by[k]=by[k]||{n:0,w:0,leg:x.meLeg};by[k].n++;if(x.win)by[k].w++;});
  return {n:H.length,w,rate:H.length?Math.round(100*w/H.length):0,by};
}
function histRows(H,max){
  return H.slice(0,max).map(x=>`<tr class="${x.win?"w":"l"}"><td>${new Date(x.d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})} ${new Date(x.d).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</td><td><b>${x.win?"Victoire":"Défaite"}</b> ${esc(x.score)}</td><td>${esc(x.me)}</td><td>${histOpp(x)}</td><td>${x.turns} tours</td></tr>`).join("");
}
function homeTab(t,p,inGame){
  if(t==="sandbox"){
    const L=(fr,en)=>tl(fr,en);
    return `<h2 class="hlabel">${L("Bac à sable","Sandbox")}</h2>
    <section class="hpanel" style="max-width:760px">
      <p>${L("Une partie sur une seule page où <b>tu joues les deux camps</b>, pour tester des combos et des interactions. Le bot ne joue pas et ne réagit pas. La partie ne compte pas dans ton historique ni tes statistiques.","A game on a single page where <b>you play both sides</b>, to test combos and interactions. The bot doesn't play or react. The game doesn't count in your history or stats.")}</p>
      <ul style="margin:8px 0 12px;padding-left:18px;line-height:1.6">
        <li>${L("<b>Fin de tour</b> : l'autre camp passe en bas de l'écran et tu joues son tour.","<b>End turn</b>: the other side moves to the bottom of the screen and you play its turn.")}</li>
        <li>${L("<b>Jouer l'autre camp maintenant</b> : change de camp à tout moment, sans finir le tour.","<b>Play the other side now</b>: switch sides at any time, without ending the turn.")}</li>
        <li>${L("Pour un camp ou l'autre : piocher, canaliser des runes, ajouter de l'énergie ou des points, tout redresser.","For either side: draw, channel runes, add energy or points, ready everything.")}</li>
        <li>${L("Ajouter <b>n'importe quelle carte</b> en main, en base ou en défausse ; défausser, remettre sur le deck, détruire une unité, la renvoyer en main, reprendre une carte de la défausse.","Add <b>any card</b> to hand, base or trash; discard, put back on the deck, kill a unit, return it to hand, take a card back from the trash.")}</li>
      </ul>
      <p class="sum">${L("Choisis les deux decks de départ, puis utilise le panneau « Bac à sable » dans la colonne de droite du plateau.","Choose both starting decks, then use the \"Sandbox\" panel in the right column of the board.")}</p>
      <button class="btn primary" id="hsbx">${L("Lancer le bac à sable","Start the sandbox")}</button>
    </section>`;
  }
  if(t==="play"){
    const st=stats(p);
    const ttl=k=>esc((DECKS[k]||{}).title||hdname(k));
    const domsOf=k=>{const D=DECKS[k]||{};const L=LEGS[D.legend];return L?L.doms:[];};
    const dots=ds=>ds.map(x=>`<i class="hdot d-${x}"></i>`).join("");
    const sv=(f,d)=>{try{return f();}catch(e){return d;}};
    const tutN=sv(()=>LESSONS.length,3), tutD=sv(()=>LESSONS.filter(l=>TU.les&&TU.les[l.id]).length,0);
    const hero=inGame?`<section class="hhero hresumehero"><div class="hrmain"><span class="hkicker">Partie en cours · Tour ${Math.max(1,Math.ceil(G.turnNo/2))}</span><h2>${ttl(G.P.deckKey)} contre ${ttl(G.O.deckKey)}</h2><p class="sum">${NET.on?"En ligne":"Contre le bot"} · deck ${esc(hdname(G.P.deckKey))}${domsOf(G.P.deckKey).length?" ("+domsOf(G.P.deckKey).map(x=>HDOMFR[x]).join(" / ")+")":""}.<br>${G.active==="P"?"C'est à toi de jouer.":"Tour de l'adversaire."}</p><div class="hrow"><button class="btn primary hbig" id="hresume">${hico("play")}Reprendre la partie</button>${NET.on?"":`<button class="btn hbig hghost" id="habandon">Abandonner</button>`}</div></div><div class="hscorebox"><div class="hsl"><span>Toi</span><b class="me">${G.P.score}<small> / 8</small></b></div>${hpips(G.P.score,"me")}<div class="hsl"><span>Adversaire</span><b class="op">${G.O.score}<small> / 8</small></b></div>${hpips(G.O.score,"op")}</div></section>`
      :`<section class="hhero"><div class="hrmain">${p.history.length?`<span class="hkicker">Riftbound Training</span><h2>Bienvenue, ${esc(p.name)} !</h2><p class="sum">Entraîne-toi contre le bot, défie un ami ou prépare ton prochain deck.</p>`:`<span class="hkicker">${tl("Gratuit · sans inscription","Free · no sign-up")}</span><h2>${tl("Apprends Riftbound en jouant","Learn Riftbound by playing")}</h2><p class="sum">${tl("Leçons, puzzles et parties contre le bot. Gratuit, sans inscription, dans ton navigateur.","Lessons, puzzles and games against the bot. Free, no sign-up, in your browser.")}</p>`}<div class="hrow"><button class="btn primary hbig" id="hquick">${hico("play")}Jouer contre le bot</button>${p.history.length?"":`<button class="btn hbig" id="hguide">${tl("Première partie guidée","Guided first game")}</button>`}</div></div><div class="hheroimgs">${["kaisa","jinx","ahri","yasuo","leona"].filter(k=>LEGEND_IMG[k]).map(k=>`<img src="${imgThumb(imgURL(LEGEND_IMG[k]),320)}" alt="" onerror="this.remove()">`).join("")}</div></section>`;
    const tuto=`<button class="hcardx htutocard" id="htuto">${hico("tuto")}<b>Apprendre à jouer</b><span>Les règles en animation et des leçons guidées, du premier tour au combat.</span><span class="hprog"><span><span>${tl("Leçons guidées","Guided lessons")}</span><b>${tutD} / ${tutN}</b></span><i><em style="width:${Math.round(100*tutD/Math.max(1,tutN))}%"></em></i></span></button>`;
    const card=(id,ic,ti,tx)=>`<button class="hcardx hnew" id="${id}">${hico(ic)}<span class="harrow" aria-hidden="true">→</span><b>${ti}</b><span>${tx}</span></button>`;
    const pzN=sv(()=>PUZZLES.length,0), pzS=sv(()=>{const S=pzSolved();return PUZZLES.filter(q=>S[q.id]).length;},0);
    const myDecks=loadDecks();
    const deckRows=myDecks.slice(0,4).map(d=>{const err=validateDeck(d).length;const L=LEGS[d.legend];return `<button class="hmyd" data-hdedit2="${d.id}"><span class="hmydimg">${avatarURL(d.legend)?`<img src="${avatarURL(d.legend)}" alt="" onerror="this.remove()">`:""}</span><span class="hmydt"><b>${esc(d.name)}</b><span>${L?dots(L.doms)+L.doms.map(x=>HDOMFR[x]).join(" / "):""}</span></span><span class="hbadge ${err?"ko":"ok"}">${err?"Incomplet":"Prêt"}</span></button>`;}).join("");
    const pres=(typeof SOCIAL!=="undefined"&&SOCIAL.presence)||{};
    const onl=p.friends.filter(f=>{const x=pres[f.id];return x&&Date.now()-(x.t||0)<180000;});
    const frRows=(onl.length?onl:p.friends).slice(0,3).map(f=>{const x=pres[f.id]||{};const on=onl.includes(f);return `<div class="hfrow"><span class="hfav ${on?"on":""}">${x.avatar&&avatarURL(x.avatar)?`<img src="${avatarURL(x.avatar)}" alt="" onerror="this.remove()">`:""}</span><span class="hmydt"><b>${esc(f.nick||x.name||f.id)}</b><span class="${on?"hon":""}">${on?"En ligne":"Hors ligne"}</span></span></div>`;}).join("");
    return `<div class="htoprow">${hero}${tuto}</div>
    <h2 class="hlabel">Nouvelle partie</h2>
    <section class="hgrid hgrid4">
      ${card("hia","ia","Contre le bot","Choisis ton deck et celui de l'adversaire : préconstruit, perso ou aléatoire.")}
      ${card("hnet","net","Avec un ami","Crée une partie et envoie le lien, ou rejoins celle d'un ami avec son code.")}
      ${card("hpz","pz","Puzzles",`Un tour pour gagner : trouve la bonne séquence. ${pzS}/${pzN} résolus.`)}
      ${card("hshare","share","Rejeux","Ouvre un rejeu qu'on t'a envoyé, ou partage celui de ta dernière partie.")}
    </section>
    <div class="hcols">
      <section class="hpanel hhist"><div class="hphead"><h3>Dernières parties</h3><a href="#" id="hallhist">Tout l'historique</a></div>
        ${p.history.length?`<div class="hstatrow"><div><b>${st.n}</b><span>parties</span></div><div><b class="g">${st.w}</b><span>victoires</span></div><div><b class="o">${st.rate} %</b><span>de victoires</span></div></div>
        <table class="htable hhtable"><thead><tr><th>Résultat</th><th>Mon deck</th><th>Adversaire</th><th>Durée</th><th>Date</th></tr></thead><tbody>${p.history.slice(0,5).map(x=>`<tr class="${x.win?"w":"l"}"><td><span class="hres">${x.win?"Victoire":"Défaite"}</span> <b>${esc(x.score||"")}</b></td><td>${esc(x.me||"")}</td><td>${histOpp(x)}</td><td>${x.turns||"?"} tours</td><td>${new Date(x.d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}</td></tr>`).join("")}</tbody></table>`
        :`<p class="sum">Aucune partie jouée pour l'instant. Tes résultats s'enregistreront ici automatiquement.</p>`}
      </section>
      <div class="hside">
        <section class="hpanel"><div class="hphead"><h3>Mes decks</h3><a href="#" id="hdeck">+ Nouveau</a></div>
          ${deckRows||`<p class="sum">Aucun deck perso pour l'instant.</p><button class="btn small" id="hdeck2">Construire mon premier deck</button>`}</section>
        <section class="hpanel"><div class="hphead"><h3>${onl.length?"Amis en ligne":"Mes amis"}</h3><a href="#" id="hladder">${p.pending.length?`${p.pending.length} demande${p.pending.length>1?"s":""} reçue${p.pending.length>1?"s":""}`:"Tous mes amis"}</a></div>
          ${SOCIAL.ok?`<p class="hfonline"><i></i><span class="rb-online-n">${onlineLabel()}</span></p>`:""}
          ${frRows||`<p class="sum">Ajoute des amis avec leur code pour jouer ensemble.</p>`}
          <button class="btn primary hinv" id="hfriends">Inviter</button></section>
      </div>
    </div>
    <footer class="hfoot">Simulateur d'entraînement non officiel, fait par un fan. Riftbound et ses visuels appartiennent à Riot Games. · <a href="#a-propos-regles" data-legal="regles">Règles et sources</a> · <a href="#" data-retour="bug">Signaler un bug</a> · <a href="#mentions-legales" data-legal="edit">Mentions légales</a> · <a href="#mentions-legales-data" data-legal="data">Confidentialité</a></footer>`;
  }
  if(t==="decks"){
    const decks=loadDecks();
    return `<section class="hpanel"><div class="hrow"><h3>Mes decks</h3><span class="grow"></span><button class="btn primary" id="hdnew">+ Nouveau deck</button><button class="btn" id="hdman">Ouvrir le constructeur</button></div>
      <div class="hdecks">${decks.map(d=>{const err=validateDeck(d).length;return `<div class="hdeck">${avatarURL(d.legend)?`<img src="${avatarURL(d.legend)}" alt="" onerror="this.remove()">`:""}<div><b>${esc(d.name)}</b><span class="sum">${LEGS[d.legend]?LEGS[d.legend].name:""} · ${err?"incomplet":"✓ prêt à jouer"}</span><div class="hrow"><button class="btn small" data-hdedit="${d.id}">Modifier</button>${err?"":`<button class="btn small" data-hdplay="${d.id}">Jouer contre le bot</button>`}</div></div></div>`;}).join("")||'<p class="sum">Aucun deck perso. Crée-en un, ou importe la liste d\'un deck de tournoi.</p>'}</div></section>
      <section class="hpanel"><h3>Decks des Légendes (${Object.values(DECKS).filter(d=>d.meta).length})</h3><p class="sum">Un deck par Légende. Clique sur un deck pour voir ses cartes et son plan de jeu.</p><input type="search" id="hdq" class="hdq" placeholder="Chercher une Légende, un champion, un style…" aria-label="Chercher un deck"><div class="hdecks" id="hdmeta">${Object.entries(DECKS).filter(([,d])=>d.meta).sort((x,y)=>x[1].name.localeCompare(y[1].name)).map(([k,d])=>`<button class="hdeck hdeckbtn" data-hdview="${k}" data-q="${esc((d.name+" "+(d.legend||"")+" "+(d.arch||"")+" "+(d.title||"")).toLowerCase())}">${avatarURL(d.legend)?`<img src="${avatarURL(d.legend)}" alt="" onerror="this.remove()">`:""}<div><b>${esc(d.name)}</b><span class="sum">${esc(d.arch||"")}</span></div></button>`).join("")}</div></section>`;
  }
  if(t==="profile"){
    const st=stats(p);
    return `<section class="hpanel"><h3>Mon profil</h3>
      <div class="hrow"><label>Pseudo <input id="hpname" value="${esc(p.name)}" maxlength="20"></label><span class="sum">Code ami : <b class="code">${p.id}</b></span></div>
      <p class="sum">Avatar :</p><div class="havatars">${Object.keys(LEGS).filter(k=>LEGEND_IMG[k]).map(k=>`<button class="hav ${k===p.avatar?"on":""}" data-hav="${k}" aria-label="${esc(LEGS[k].name)}" data-tip="${esc(LEGS[k].name.split(",")[0])}"><img src="${avatarURL(k)}" alt="" loading="lazy" decoding="async" onerror="this.parentElement.remove()"></button>`).join("")}</div>
      <p class="sum">Ton profil et ton historique sont enregistrés dans ce navigateur. Pour les retrouver sur un autre appareil, utilise l'export puis l'import.</p>
      <div class="hrow"><button class="btn" id="hpexp">Exporter mon profil</button><button class="btn" id="hpimp">Importer un profil</button><button class="btn" id="hpclear">Effacer l'historique</button></div></section>
     <section class="hpanel"><h3>Statistiques</h3>
      <div class="hstats"><div><b>${st.n}</b><span>parties</span></div><div><b>${st.w}</b><span>victoires</span></div><div><b>${st.rate} %</b><span>de victoires</span></div><div><b>${p.history.filter(x=>x.mode==="online").length}</b><span>en ligne</span></div></div>
      ${Object.keys(st.by).length?`<table class="htable"><tr><th>Deck</th><th>Parties</th><th>Victoires</th><th>%</th></tr>${Object.entries(st.by).sort((a,b)=>b[1].n-a[1].n).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td><td>${v.w}</td><td>${Math.round(100*v.w/v.n)} %</td></tr>`).join("")}</table>`:""}</section>
     <section class="hpanel"><h3>Historique</h3>${p.history.length?`<table class="htable">${histRows(p.history,100)}</table>`:'<p class="sum">Aucune partie pour l\'instant.</p>'}</section>`;
  }
  if(t==="friends"){
    const now=Date.now(), rec=p.pending, sent=p.sent, all=SOCIAL.all||{};
    const av=pr=>pr&&pr.avatar&&avatarURL(pr.avatar)?`<img src="${avatarURL(pr.avatar)}" alt="" onerror="this.remove()">`:'<span class="hnoav"></span>';
    const day=t=>t?" · "+new Date(t).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"}):"";
    const head=`<section class="hpanel"><h3>Mon code ami</h3><div class="hrow"><b class="code big">${p.id}</b><button class="btn" id="hfcopy">Copier</button><span class="sum">Donne ce code à tes amis pour qu'ils t'envoient une demande.</span></div>
      <div class="hrow"><input id="hfcode" placeholder="Code ami (6 caractères)" maxlength="6"><input id="hfname" placeholder="Surnom (facultatif)" maxlength="20"><button class="btn primary" id="hfadd">Envoyer une demande</button></div>
      <p class="sum" id="hfmsg">${SOCIAL.ok?"Connecté au relais : demandes, statut en ligne et invitations actifs.":SOCIAL.tried?"Relais injoignable : les demandes d'ami partiront dès que la connexion reviendra. Le bouton « Avec un ami » marche toujours avec un lien.":"Connexion au relais…"}</p>
      ${SOCIAL.ok?`<p class="hfonline"><i></i><span class="rb-online-n">${onlineLabel()}</span></p>`:""}</section>`;
    const subs=[["list",`Mes amis (${p.friends.length})`],["in",`Demandes reçues (${rec.length})`],["out",`Demandes envoyées (${sent.length})`]];
    const nav=`<nav class="hrow hfsub">${subs.map(([k,l])=>`<button class="btn small ${k===FRIENDS_SUB?"primary":""}" data-hfsub="${k}">${l}</button>`).join("")}</nav>`;
    let body;
    if(FRIENDS_SUB==="in") body=rec.length?rec.map(r=>`<div class="hfriend">${av(all[r.id])}<div class="grow"><b>${esc(r.name||r.id)}</b><span class="sum">code ${esc(r.id)}${day(r.t)}</span></div>
        <button class="btn small primary" data-hfacc="${esc(r.id)}">Accepter</button><button class="btn small" data-hfref="${esc(r.id)}">Refuser</button></div>`).join(""):'<p class="sum">Aucune demande reçue pour l\'instant.</p>';
    else if(FRIENDS_SUB==="out") body=sent.length?sent.map(r=>`<div class="hfriend">${av(all[r.id])}<div class="grow"><b>${esc(r.nick||(all[r.id]&&all[r.id].name)||r.id)}</b><span class="sum">En attente de réponse · code ${esc(r.id)}${day(r.t)}</span></div>
        <button class="btn small" data-hfcancel="${esc(r.id)}">Annuler</button></div>`).join(""):'<p class="sum">Aucune demande en attente. Envoie une demande avec le code d\'un ami.</p>';
    else body=p.friends.length?p.friends.map(f=>{const pr=SOCIAL.presence[f.id];const on=pr&&pr.status!=="offline"&&now-pr.t<180000;const name=f.nick||(pr&&pr.name)||f.id;
        return `<div class="hfriend">${av(pr)}<div class="grow"><b>${esc(name)}</b><span class="sum">${on?(pr.status==="ingame"?"En partie":"En ligne"):"Hors ligne"} · code ${f.id}</span></div>
        <button class="btn small primary" data-hfinv="${f.id}" ${on&&SOCIAL.ok?"":"disabled"}>Inviter</button><button class="btn small" data-hfdel="${f.id}">Retirer</button></div>`;}).join(""):'<p class="sum">Ta liste est vide. Envoie une demande avec le code d\'un ami.</p>';
    return head+`<section class="hpanel">${nav}${body}</section>`;
  }
  if(t==="options"){
    return `<section class="hpanel"><h3>Options</h3>
      <div class="hrow"><button class="btn" id="hoclear">Effacer toutes mes données (profil, decks, amis)</button></div>
      <p class="sum">Simulateur d'entraînement non officiel, fait par un fan. Riftbound et ses visuels appartiennent à Riot Games.</p><div class="hrow"><button class="btn" data-retour="bug">🐞 Signaler un bug ou une idée</button><button class="btn" data-legal="regles">Règles et sources</button><button class="btn" data-legal="edit">Mentions légales</button><button class="btn" data-legal="data">Confidentialité et données</button><button class="btn" data-legal="cred">Crédits</button></div></section>`;
  }
  return "";
}
function bindHome(t,p){
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  if(t==="sandbox") on("hsbx",()=>{if(typeof startSandbox==="function")startSandbox();});
  if(t==="play"){
    on("hresume",()=>hideHome());
    on("hia",()=>{if(typeof SANDBOX!=="undefined"){SANDBOX.armed=false;SANDBOX.on=false;}if(G&&G.gid&&!G.over&&G.active==="O"&&!NET.on){toast("Attends la fin du tour adverse.");return;}showDeckPicker();});
    on("hnet",()=>{if(NET.on){toast("Tu es déjà dans une partie en ligne.");return;}showNetLobby("menu");});
    const go=(id,fn)=>{const el=$(id);if(el)el.onclick=e=>{e.preventDefault();fn();};};
    go("hdeck",()=>{showDeckManager();const n=$("dnew");if(n)n.click();});
    go("hdeck2",()=>{showDeckManager();const n=$("dnew");if(n)n.click();});
    go("hallhist",()=>{HOME_TAB="profile";drawHome();});
    go("hladder",()=>{HOME_TAB="friends";FRIENDS_SUB=profile().pending.length?"in":"list";drawHome();});
    go("hquick",()=>showDeckPicker());
    go("hguide",()=>startLesson(LESSONS.length-1));
    go("habandon",()=>{if(!confirm("Abandonner la partie en cours ?"))return;G.over=true;G.winner="O";G.shownEnd=true;try{recordGame();}catch(e){}setGameState(null);if(typeof SANDBOX!=="undefined"){SANDBOX.on=false;SANDBOX.armed=false;const x=document.getElementById("sbx");if(x)x.remove();document.body.classList.remove("sandbox");}drawHome();});
    go("hpz",()=>{if(typeof showPuzzles==="function"){hideHome();showPuzzles();}});
    go("hshare",()=>typeof showShareHub==="function"&&showShareHub());
    go("htuto",()=>typeof showTutoHub==="function"&&showTutoHub());
    document.querySelectorAll("[data-hdedit2]").forEach(el=>el.onclick=()=>{const d=loadDecks().find(x=>x.id===el.dataset.hdedit2);if(d)editDeck(JSON.parse(JSON.stringify(d)));});
    on("hfriends",()=>{HOME_TAB="friends";drawHome();});
  }
  if(t==="decks"){
    on("hdnew",()=>{showDeckManager();$("dnew").click();});
    on("hdman",()=>showDeckManager());
    document.querySelectorAll("[data-hdedit]").forEach(el=>el.onclick=()=>{const d=loadDecks().find(x=>x.id===el.dataset.hdedit);if(d)editDeck(JSON.parse(JSON.stringify(d)));});
    document.querySelectorAll("[data-hdplay]").forEach(el=>el.onclick=()=>{APP_RUNTIME.preferences.setDeck("P","u_"+el.dataset.hdplay);showDeckPicker();});
    document.querySelectorAll("[data-hdview]").forEach(el=>el.onclick=()=>{const k=el.dataset.hdview;showDecklist(k,false);const c=$("dlclose");if(c&&c.parentElement){c.insertAdjacentHTML("beforebegin",'<button class="btn" id="dlplay" style="margin-top:10px;margin-right:8px">Jouer ce deck</button>');$("dlplay").onclick=()=>{closeModal();APP_RUNTIME.preferences.setDeck("P",k);showDeckPicker();};}});
  }
  if(t==="profile"){
    $("hpname").onchange=e=>{const q=profile();q.name=(e.target.value||"").trim().slice(0,20)||q.name;saveProfile(q);socialPresence();drawHome();};
    document.querySelectorAll("[data-hav]").forEach(el=>el.onclick=()=>{const q=profile();q.avatar=el.dataset.hav;saveProfile(q);socialPresence();drawHome();});
    on("hpexp",()=>{const data=JSON.stringify({profile:profile(),decks:loadDecks()});openModal(`<h2>Exporter mon profil</h2><p class="sum">Copie ce texte et colle-le dans « Importer un profil » sur ton autre appareil.</p><textarea style="width:100%;min-height:160px;font:inherit" readonly>${esc(data)}</textarea><div class="hrow"><button class="btn primary" id="hxcopy">Copier</button><button class="btn" id="hxclose">Fermer</button></div>`);
      $("hxclose").onclick=closeModal;$("hxcopy").onclick=()=>{const ta=$("mbox").querySelector("textarea");ta.select();try{navigator.clipboard.writeText(ta.value);}catch(e){document.execCommand("copy");}toast("Copié !");};});
    on("hpimp",()=>{openModal(`<h2>Importer un profil</h2><p class="sum">Colle le texte exporté depuis ton autre appareil. Cela remplace le profil et les decks de ce navigateur.</p><textarea id="hxin" style="width:100%;min-height:160px;font:inherit"></textarea><div class="hrow"><button class="btn primary" id="hxok">Importer</button><button class="btn" id="hxclose">Annuler</button></div>`);
      $("hxclose").onclick=closeModal;$("hxok").onclick=()=>{try{const o=JSON.parse($("hxin").value);if(!o.profile||!o.profile.id)throw 0;saveProfile(o.profile);if(Array.isArray(o.decks))saveDecks(o.decks);registerDecks();closeModal();toast("Profil importé !");socialConnect(true);drawHome();}catch(e){toast("Texte invalide.");}};});
    on("hpclear",()=>{if(!confirm("Effacer tout l'historique des parties ?"))return;const q=profile();q.history=[];saveProfile(q);drawHome();});
  }
  if(t==="friends"){
    on("hfcopy",()=>{try{navigator.clipboard.writeText(p.id);}catch(e){}toast("Code copié : "+p.id);});
    on("hfadd",()=>{const code=($("hfcode").value||"").trim().toLowerCase(),nick=($("hfname").value||"").trim().slice(0,20);
      if(!/^[a-z0-9]{6}$/.test(code)){toast("Le code ami fait 6 caractères.");return;}if(code===p.id){toast("C'est ton propre code !");return;}
      const q=profile();if(q.friends.some(f=>f.id===code)){toast("Déjà dans ta liste.");return;}
      if(q.pending.some(r=>r.id===code)){friendAccept(code);FRIENDS_SUB="list";drawHome();return;} // il t'avait déjà envoyé une demande
      if(q.sent.some(r=>r.id===code)){toast("Demande déjà envoyée.");return;}
      q.sent.push({id:code,nick,t:Date.now()});saveProfile(q);friendRequest(code);
      toast(SOCIAL.ok?"Demande envoyée !":"Demande enregistrée : elle partira dès que le relais sera connecté.");FRIENDS_SUB="out";drawHome();});
    document.querySelectorAll("[data-hfsub]").forEach(el=>el.onclick=()=>{FRIENDS_SUB=el.dataset.hfsub;drawHome();});
    document.querySelectorAll("[data-hfacc]").forEach(el=>el.onclick=()=>{friendAccept(el.dataset.hfacc);drawHome();});
    document.querySelectorAll("[data-hfref]").forEach(el=>el.onclick=()=>{friendRefuse(el.dataset.hfref);drawHome();});
    document.querySelectorAll("[data-hfcancel]").forEach(el=>el.onclick=()=>{friendCancel(el.dataset.hfcancel);drawHome();});
    document.querySelectorAll("[data-hfdel]").forEach(el=>el.onclick=()=>{const q=profile();q.friends=q.friends.filter(f=>f.id!==el.dataset.hfdel);saveProfile(q);drawHome();});
    document.querySelectorAll("[data-hfinv]").forEach(el=>el.onclick=()=>inviteFriend(el.dataset.hfinv));
  }
  if(t==="options"){
    on("hoclear",()=>{if(!confirm("Effacer ton profil, ton historique, tes decks et tes amis de ce navigateur ?"))return;["rb_profile","rb_decks","rb_rune_skin"].forEach(k=>{try{APP_RUNTIME.storage.removeItem(k);}catch(e){}});registerDecks();toast("Données effacées.");drawHome();});
  }
}

// ---------- Amis : présence et invitations via le relais ----------
const SOCIAL={client:null,ok:false,tried:false,presence:{},watching:new Set(),all:{}};
let FRIENDS_SUB="list";
const TOP=s=>"rbtrain-tf/"+s;
async function socialConnect(force){
  if(SOCIAL.client&&!force) return;
  if(MOCK) return;
  try{await loadMqtt();}catch(e){SOCIAL.tried=true;return;}
  const p=profile();
  for(const url of RELAY_URLS){
    const ok=await new Promise(res=>{
      let c;try{c=mqtt.connect(url,{clientId:"rbs_"+p.id+"_"+Math.random().toString(36).slice(2,6),clean:true,connectTimeout:6000,reconnectPeriod:5000,
        will:{topic:TOP("p/"+p.id),payload:JSON.stringify({status:"offline",t:Date.now(),name:p.name}),retain:true,qos:1}});}catch(e){return res(false);}
      const to=setTimeout(()=>{try{c.end(true);}catch(e){}res(false);},7000);
      c.once("connect",()=>{clearTimeout(to);SOCIAL.client=c;res(true);});
    });
    if(ok) break;
  }
  SOCIAL.tried=true; if(!SOCIAL.client){if($("home")&&HOME_TAB==="friends")drawHome();return;}
  const c=SOCIAL.client; SOCIAL.ok=true;
  c.on("message",(topic,payload)=>{let m;try{m=JSON.parse(payload.toString());}catch(e){return;}
    if(topic===TOP("u/"+profile().id)) return onSocialMsg(m);
    if(topic.startsWith(TOP("rq/"))||topic.startsWith(TOP("rs/"))) return onFriendTopic(topic,m);
    if(topic.startsWith(TOP("mm/"))||topic.startsWith(TOP("rk/")))return;
    if(topic.startsWith(TOP("s/"))){SOCIAL.stats=SOCIAL.stats||{};const k=topic.split("/").pop();const same=JSON.stringify(SOCIAL.stats[k])===JSON.stringify(m);SOCIAL.stats[k]=m;if(!same)socialRedraw();return;}
    const id=topic.split("/").pop();if(topic.startsWith(TOP("p/"))){SOCIAL.all[id]=m;onlineRefresh();if(!SOCIAL.watching.has(id))return;}
    const old=SOCIAL.presence[id];SOCIAL.presence[id]=m;if(!old||old.status!==m.status||old.name!==m.name||old.avatar!==m.avatar)socialRedraw();});
  c.on("connect",()=>{SOCIAL.ok=true;socialSubscribeMine(c);SOCIAL.watching.forEach(id=>{c.subscribe(TOP("p/"+id),{qos:1});});socialPresence();});
  c.on("close",()=>{SOCIAL.ok=false;});
  socialSubscribeMine(c); p.friends.forEach(f=>socialWatch(f.id)); friendResendPending();
  socialPresence(); setInterval(socialPresence,60000);
  if($("home")&&HOME_TAB==="friends") drawHome();
}
// redessin de l'onglet Amis : au plus une fois toutes les 2 s, jamais pendant une saisie
let _srT=null;
let _srAny=false;function socialRedraw(any){if(any)_srAny=true;if(_srT)return;_srT=setTimeout(()=>{_srT=null;const all=_srAny;_srAny=false;const h=$("home");if(!h||!h.classList.contains("show")||(HOME_TAB!=="friends"&&!all))return;
  const a=document.activeElement;if(a&&h.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){socialRedraw(all);return;}
  if($("modal").classList.contains("show"))return;drawHome();},2000);}
function socialWatch(id){SOCIAL.watching.add(id);if(SOCIAL.client){SOCIAL.client.subscribe(TOP("p/"+id),{qos:1});}} // (fiches s/ du classement : plus lues)
function socialPresence(){if(!SOCIAL.client)return;const p=profile();SOCIAL.client.publish(TOP("p/"+p.id),JSON.stringify({status:G&&G.gid&&!G.over?"ingame":"online",t:Date.now(),name:p.name,avatar:p.avatar}),{retain:true,qos:1});}
function socialSend(id,m){if(!SOCIAL.client)return;const p=profile();SOCIAL.client.publish(TOP("u/"+id),JSON.stringify({...m,from:p.id,name:p.name,t:Date.now()}),{qos:1});}
function onSocialMsg(m){
  if(!m||!m.from||Date.now()-(m.t||0)>10*60000) return;
  const p=profile(); const known=p.friends.find(f=>f.id===m.from); const name=esc((known&&known.nick)||m.name||m.from);
  if(m.type==="friendadd"||m.type==="friendreq"){onFriendRequest(m.from,m.name,m.t);return;} // « friendadd » : ancien nom, compris aussi
  if(m.type==="friendok"){onFriendAnswer(m.from,true,m.name);return;}
  if(m.type==="frienddeny"){onFriendAnswer(m.from,false,m.name);return;}
  if(m.type==="invite"&&/^[a-z0-9]{5}$/.test(m.code||"")){
    if(NET.on){toast(`${name} t'invite à jouer, mais tu es déjà en partie en ligne.`);return;}
    openModal(`<h2>Invitation</h2><p><b>${name}</b> t'invite à une partie en ligne.</p><div class="hrow"><button class="btn primary" id="hiy">Rejoindre</button><button class="btn" id="hin">Refuser</button></div>`);
    $("hiy").onclick=()=>{closeModal();showNetLobby("join",m.code);};
    $("hin").onclick=()=>{socialSend(m.from,{type:"decline"});closeModal();};
    return;
  }
  if(m.type==="decline") toast(`${name} a refusé l'invitation.`);
}
// ---------- Demandes d'ami ----------
// Une demande est gardée par le relais (message retenu rq/<destinataire>/<expéditeur>) : le destinataire la reçoit
// même s'il était hors ligne au moment de l'envoi. La réponse est gardée de la même façon (rs/<expéditeur>/<destinataire>).
const RQ=(to,from)=>TOP(`rq/${to}/${from}`), RS=(to,from)=>TOP(`rs/${to}/${from}`);
function socialSubscribeMine(c){const me=profile().id;c.subscribe(TOP("u/"+me),{qos:1});c.subscribe(TOP(`rq/${me}/+`),{qos:1});c.subscribe(TOP(`rs/${me}/+`),{qos:1});c.subscribe(TOP("p/+"),{qos:0});}
function socialKeep(topic,obj){if(SOCIAL.client)SOCIAL.client.publish(topic,obj==null?"":JSON.stringify(obj),{retain:true,qos:1});}
function friendRequest(id){const p=profile();socialKeep(RQ(id,p.id),{name:p.name,t:Date.now()});socialSend(id,{type:"friendreq"});}
function friendResendPending(){(profile().sent||[]).forEach(r=>{const p=profile();socialKeep(RQ(r.id,p.id),{name:p.name,t:r.t||Date.now()});});}
function friendAdd(q,id,nick){if(!q.friends.some(f=>f.id===id))q.friends.push({id,nick:nick||""});socialWatch(id);}
function friendAccept(id){
  const q=profile(),r=q.pending.find(x=>x.id===id);
  q.pending=q.pending.filter(x=>x.id!==id);q.sent=q.sent.filter(x=>x.id!==id);friendAdd(q,id,"");saveProfile(q);
  socialKeep(RQ(q.id,id),null);socialKeep(RS(id,q.id),{ok:true,name:q.name,t:Date.now()});socialSend(id,{type:"friendok"});
  toast(`${(r&&r.name)||id} fait maintenant partie de tes amis.`);
}
function friendRefuse(id){const q=profile();q.pending=q.pending.filter(x=>x.id!==id);saveProfile(q);
  socialKeep(RQ(q.id,id),null);socialKeep(RS(id,q.id),{ok:false,name:q.name,t:Date.now()});socialSend(id,{type:"frienddeny"});}
function friendCancel(id){const q=profile();q.sent=q.sent.filter(x=>x.id!==id);saveProfile(q);socialKeep(RQ(id,q.id),null);}
function onFriendRequest(from,name,t){
  if(!/^[a-z0-9]{6}$/.test(from||"")) return; const q=profile(); if(from===q.id) return;
  if(t&&Date.now()-t>60*86400000) return; // demande de plus de 60 jours : ignorée
  if(q.friends.some(f=>f.id===from)){socialKeep(RQ(q.id,from),null);socialKeep(RS(from,q.id),{ok:true,name:q.name,t:Date.now()});return;} // déjà amis
  if(q.sent.some(x=>x.id===from)){friendAccept0(q,from,name);return;} // chacun a envoyé une demande à l'autre
  if(q.pending.some(x=>x.id===from)) return;
  q.pending.push({id:from,name:String(name||"").slice(0,20),t:t||Date.now()});saveProfile(q);
  const who=esc(name||from);toast(`${who} t'a envoyé une demande d'ami.`);
  if((!G||!G.gid||G.over)&&!$("modal").classList.contains("show")){
    openModal(`<h2>Demande d'ami</h2><p><b>${who}</b> (code ${esc(from)}) veut t'ajouter en ami.</p><div class="hrow"><button class="btn primary" id="hfy">Accepter</button><button class="btn" id="hfr">Refuser</button><button class="btn" id="hfn">Plus tard</button></div>`);
    $("hfy").onclick=()=>{friendAccept(from);closeModal();drawHomeIfShown();};$("hfr").onclick=()=>{friendRefuse(from);closeModal();drawHomeIfShown();};$("hfn").onclick=closeModal;
  }
  drawHomeIfShown();
}
function friendAccept0(q,id,name){const s=q.sent.find(x=>x.id===id);q.sent=q.sent.filter(x=>x.id!==id);q.pending=q.pending.filter(x=>x.id!==id);friendAdd(q,id,s&&s.nick);saveProfile(q);
  socialKeep(RQ(q.id,id),null);socialKeep(RS(id,q.id),{ok:true,name:q.name,t:Date.now()});toast(`${esc((s&&s.nick)||name||id)} et toi êtes maintenant amis.`);drawHomeIfShown();}
function onFriendAnswer(from,ok,name){
  const q=profile(),s=q.sent.find(x=>x.id===from); socialKeep(RS(q.id,from),null); if(!s) return;
  q.sent=q.sent.filter(x=>x.id!==from); if(ok) friendAdd(q,from,s.nick); saveProfile(q);
  toast(ok?`${esc(s.nick||name||from)} a accepté ta demande d'ami.`:`${esc(s.nick||name||from)} a refusé ta demande d'ami.`); drawHomeIfShown();
}
function onFriendTopic(topic,m){const parts=topic.split("/"),from=parts.pop(),kind=parts[parts.length-2];
  if(kind==="rq") onFriendRequest(from,m.name,m.t); else if(kind==="rs") onFriendAnswer(from,!!m.ok,m.name);}
function drawHomeIfShown(){const h=$("home");if(h&&h.classList.contains("show"))socialRedraw(true);}
// Joueurs en ligne : toutes les présences publiées sur le relais (mises à jour chaque minute)
function onlineCount(){const A=SOCIAL.all||{},now=Date.now();let n=0;for(const id in A){const x=A[id];if(x&&x.status!=="offline"&&now-(x.t||0)<180000)n++;}return n;}
function onlineLabel(){const n=Math.max(1,onlineCount());return n===1?"1 joueur en ligne (toi)":`${n} joueurs en ligne maintenant`;}
let _onT=null;function onlineRefresh(){if(_onT)return;_onT=setTimeout(()=>{_onT=null;document.querySelectorAll(".rb-online-n").forEach(e=>{e.textContent=onlineLabel();});},1000);}
setInterval(onlineRefresh,30000);
function inviteFriend(id){
  if(NET.on){toast("Tu es déjà dans une partie en ligne.");return;}
  NET.pendingInvite=id; showNetLobby("menu"); $("ncreate").click();
}
// Quand la partie est créée, on envoie l'invitation automatiquement ; les pseudos sont échangés
(function(){
  
  VIEW.layer("showWaiting",{id:"home:262",order:10,file:"legacy/home.js",note:""},_sw=>function(){_sw();if(NET.pendingInvite){const f=NET.pendingInvite;NET.pendingInvite=null;socialSend(f,{type:"invite",code:NET.code});const s=$("mbox").querySelector(".sum:last-child");toast("Invitation envoyée ! Ton ami n'a plus qu'à accepter.");}});
  const _send=netSend;
  netSend=function(o){if(o&&(o.t==="hello"||o.t==="deck"))o={...o,pname:profile().name};return _send(o);};
  
  VIEW.layer("netOnMessage",{id:"home:266",order:20,file:"legacy/home.js",note:""},_msg=>function(m){
    if(m&&m.pname) NET.peerName=String(m.pname).slice(0,20);
    if(m&&m.t==="pname"){NET.peerName=String(m.name||"").slice(0,20);return;}
    if(m&&m.t==="hello"&&NET.role==="host") setTimeout(()=>_send({t:"pname",name:profile().name}),50);
    return _msg(m);
  });
  
  VIEW.layer("guestApply",{id:"home:273",order:30,file:"legacy/home.js",note:""},_apply=>function(t){const r=_apply(t);hideHome();return r;});
})();

// Retour à l'accueil depuis le choix des decks ; l'accueil se met à jour quand une fenêtre se ferme
(function(){
  
  VIEW.layer("showDeckPicker",{id:"home:279",order:20,file:"legacy/home.js",note:""},_dp=>function(){_dp();const h=$("home");if(h&&h.classList.contains("show")){const b=document.createElement("button");b.className="btn";b.textContent="← Accueil";b.onclick=closeModal;const st=$("startgame");if(st)st.after(b);}});
  
  VIEW.layer("closeModal",{id:"home:281",order:30,file:"legacy/home.js",note:""},_cm=>function(){_cm();const h=$("home");if(h&&h.classList.contains("show")&&!(G&&G.gid&&!G.over&&!h.classList.contains("show")))setTimeout(()=>{if(!$("modal").classList.contains("show"))drawHome();},0);});
})();
// ---------- Démarrage ----------
(function(){
  const q=new URLSearchParams(location.search);
  if(!MOCK&&!q.get("partie")){closeModal();showHome("play");}
  const ng=$("newgame"); if(ng){ng.textContent="Accueil";const old=ng.onclick;ng.onclick=()=>{if(NET.on&&G&&!G.over){showHome("play");return;}showHome("play");};}
  setTimeout(()=>socialConnect(),300);
})();



// Recherche dans les decks des Légendes (onglet Mes decks)
document.addEventListener("input",e=>{if(e.target.id!=="hdq")return;const q=e.target.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");document.querySelectorAll("#hdmeta .hdeckbtn").forEach(b=>{b.style.display=!q||(b.dataset.q||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").includes(q)?"":"none";});});
(function(){const st=document.createElement("style");st.textContent="#home .hdq{width:100%;max-width:420px;margin:4px 0 12px;padding:9px 12px;border-radius:10px;border:1px solid var(--line,#2a2e3d);background:var(--panel2,#141621);color:var(--ink);font:inherit}";document.head.appendChild(st);})();

// Accueil (et fenêtres) : PageDown, PageUp, Début, Fin, flèches et Espace font défiler la zone affichée,
// qui défile seule (le clavier visait la page entière, qui ne bouge pas).
document.addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
  const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  const modal=$("modal")&&$("modal").classList.contains("show");
  const el=modal?$("mbox"):(document.body.classList.contains("athome")?$("home"):null);
  if(!el||el.scrollHeight<=el.clientHeight+2)return;
  const pg=el.clientHeight*0.85;let d=null;
  switch(e.key){case"PageDown":d=pg;break;case"PageUp":d=-pg;break;case"End":d=1e9;break;case"Home":d=-1e9;break;
    case"ArrowDown":d=60;break;case"ArrowUp":d=-60;break;case" ":if(t&&t.tagName==="BUTTON")return;d=e.shiftKey?-pg:pg;break;}
  if(d===null)return;
  if(modal&&!/^(PageDown|PageUp|Home|End)$/.test(e.key))return; // dans une fenêtre, flèches et Espace gardent leur rôle
  // une zone intérieure qui défile déjà au clavier (liste, journal…) garde la main
  if(t&&t!==document.body&&t!==el&&t.closest&&(()=>{for(let p=t;p&&p!==el;p=p.parentElement){const s=getComputedStyle(p);if(/(auto|scroll)/.test(s.overflowY)&&p.scrollHeight>p.clientHeight+2)return true;}return false;})())return;
  e.preventDefault();
  if(Math.abs(d)>=1e9)el.scrollTo({top:d>0?el.scrollHeight:0,behavior:"smooth"});else el.scrollBy({top:d,behavior:"smooth"});
});
