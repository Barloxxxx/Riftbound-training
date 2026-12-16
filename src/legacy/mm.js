// =====================================================================
// Recherche d'adversaire : modes Classé (Elo et rangs) et Classique.
// Les joueurs en recherche s'annoncent sur le relais ; deux joueurs
// compatibles se trouvent, l'un crée la partie et l'envoie à l'autre.
// =====================================================================
const MM={on:false,mode:null,deck:null,since:0,seen:{},skip:{},pend:null,timer:null,sub:null};
const MM_MODES={classic:"Classique"};
const RK_TIERS=[[0,"Fer"],[900,"Bronze"],[1100,"Argent"],[1300,"Or"],[1500,"Platine"],[1700,"Diamant"],[1900,"Maître"]];
function rkOf(p){const L=ladderOf(p);if(!L.rk)L.rk={elo:1000,n:0,w:0,l:0,best:1000};return L.rk;}
function rkTier(elo,n){if(n<5)return `Placement ${n}/5`;let t=RK_TIERS[0][1];for(const [m,name] of RK_TIERS)if(elo>=m)t=name;return t;}
function rkLabel(r){return r.n<5?`${rkTier(r.elo,r.n)}`:`${rkTier(r.elo,r.n)} · ${Math.round(r.elo)}`;}
const mmTopic=m=>TOP("mm/"+m);
function mmMe(){const p=profile();const r=rkOf(p);return {id:p.id,name:p.name,avatar:p.avatar,rk:Math.round(r.elo),t:Date.now(),v:1};}
function mmOk(){return typeof SOCIAL!=="undefined"&&SOCIAL.client&&SOCIAL.ok;}
function mmPublish(){if(!MM.on||MM.pend||!mmOk())return;try{SOCIAL.client.publish(mmTopic(MM.mode),JSON.stringify(mmMe()),{qos:0});}catch(e){}}
function mmLeave(){try{if(mmOk()&&MM.mode)SOCIAL.client.publish(mmTopic(MM.mode),JSON.stringify({...mmMe(),leave:1}),{qos:0});}catch(e){}}
function mmOnSeek(m){
  if(!m||!m.id||m.id===profile().id)return;
  if(m.leave){delete MM.seen[m.id];return;}
  MM.seen[m.id]=Object.assign(m,{rcv:Date.now()});
}
function mmFresh(){const now=Date.now();for(const k in MM.seen)if(now-MM.seen[k].rcv>8000)delete MM.seen[k];return Object.values(MM.seen);}
// tolérance d'Elo en Classé : s'élargit avec le temps d'attente
function mmWindow(){return 150+Math.floor((Date.now()-MM.since)/1000)*15;}
function mmTick(){
  if(!MM.on)return;
  if(!mmOk()){mmStatus("Connexion au relais…");socialConnect&&socialConnect();return;}
  if(!MM.sub){MM.sub=mmTopic(MM.mode);SOCIAL.client.subscribe(MM.sub,{qos:0});}
  mmPublish();
  const now=Date.now();
  const others=mmFresh().filter(o=>!(MM.skip[o.id]>now));
  const me=mmMe();
  let cands=others;
  if(MM.mode==="ranked"){const w=mmWindow();cands=cands.filter(o=>Math.abs((o.rk||1000)-me.rk)<=w);cands.sort((a,b)=>Math.abs(a.rk-me.rk)-Math.abs(b.rk-me.rk));}
  else cands.sort((a,b)=>a.rcv-b.rcv);
  const secs=Math.floor((now-MM.since)/1000);
  mmStatus(MM.pend?"Adversaire trouvé, connexion…":`Recherche en cours… ${secs} s · ${others.length?others.length+" autre"+(others.length>1?"s":"")+" joueur"+(others.length>1?"s":"")+" en recherche":"personne d'autre en recherche pour l'instant"}`);
  if(MM.pend){if(now>MM.pend.until)mmFail(MM.pend.to);return;}
  const c=cands[0];if(!c)return;
  // le plus petit identifiant crée la partie, l'autre attend son offre
  if(me.id<c.id) mmPropose(c);
}
function mmStatus(t){const e=$("mmstat");if(e)e.textContent=t;}
function mmPropose(c){
  MM.pend={to:c.id,name:c.name,rk:c.rk,until:Date.now()+15000,role:"host"};
  NET.mm={mode:MM.mode};NET.peerRk=c.rk;NET.peerName=c.name;
  createGame(MM.deck);
}
function mmFail(id){
  // l'offre n'a pas abouti : on oublie ce joueur un moment et on reprend la recherche
  MM.skip[id]=Date.now()+60000;
  const p=MM.pend;MM.pend=null;
  if(p&&p.role==="guest"){mmRestart();return;}
  try{if(NET.peer)NET.peer.destroy();}catch(e){}try{if(NET.relay)NET.relay.close();}catch(e){}
  NET.peer=null;NET.relay=null;NET.conn=null;NET.role=null;NET.code=null;NET.awaitingGuest=false;NET.mm=null;
}
function mmRestart(){try{sessionStorage.setItem("rb_mmskip",JSON.stringify(MM.skip));}catch(e){}
  const u=location.href.split("#")[0].split("?")[0]+"?mm="+MM.mode;location.replace(u);}
// une fois la partie hôte prête, on envoie l'offre à l'adversaire
(function(){VIEW.layer("showWaiting",{id:"mm:60",order:20,file:"legacy/mm.js",note:"une fois la partie hôte prête, on envoie l'offre à l'adversaire"},_sw=>function(){
  if(NET.mm&&MM.pend&&MM.pend.role==="host"&&!MM.pend.sent){MM.pend.sent=true;MM.pend.until=Date.now()+15000;
    socialSend(MM.pend.to,{type:"mmoffer",code:NET.code,mode:MM.mode,rk:mmMe().rk});mmStatus("Adversaire trouvé, connexion…");return;}
  if(NET.mm)return;
  return _sw.apply(this,arguments);});})();
// messages privés de recherche
(function(){VIEW.layer("onSocialMsg",{id:"mm:66",order:10,file:"legacy/mm.js",note:"messages privés de recherche"},_os=>function(m){
  if(m&&m.type==="mmoffer"){
    if(!MM.on||MM.pend||m.mode!==MM.mode||!/^[a-z0-9]{5}$/.test(m.code||"")){socialSend(m.from,{type:"mmno"});return;}
    MM.pend={to:m.from,name:m.name,until:Date.now()+25000,role:"guest"};
    NET.mm={mode:MM.mode};NET.peerRk=+m.rk||1000;NET.peerName=String(m.name||"").slice(0,20);
    socialSend(m.from,{type:"mmok",rk:mmMe().rk});
    mmStatus(`Adversaire trouvé : ${m.name||"?"}. Connexion…`);
    joinGame(m.code,MM.deck);return;
  }
  if(m&&m.type==="mmok"){if(MM.pend&&MM.pend.to===m.from){NET.peerRk=+m.rk||NET.peerRk;MM.pend.until=Date.now()+20000;mmStatus(`Adversaire trouvé : ${m.name||"?"}. Connexion…`);}return;}
  if(m&&m.type==="mmno"){if(MM.pend&&MM.pend.to===m.from)mmFail(m.from);return;}
  return _os.apply(this,arguments);});})();
// le relais distribue aussi les annonces de recherche
(function hook(){
  if(!(typeof SOCIAL!=="undefined"&&SOCIAL.client)){setTimeout(hook,500);return;}
  if(SOCIAL.client._mmHook)return;SOCIAL.client._mmHook=1;
  SOCIAL.client.on("message",(topic,payload)=>{if(!topic.startsWith(TOP("mm/")))return;if(!MM.on||topic!==mmTopic(MM.mode))return;let m;try{m=JSON.parse(payload.toString());}catch(e){return;}mmOnSeek(m);});
})();
// la partie démarre : fin de la recherche
function mmStarted(){if(!MM.on)return;MM.on=false;clearInterval(MM.timer);MM.timer=null;mmLeave();MM.pend=null;}
(function(){
  VIEW.layer("hostStart",{id:"mm:87",order:30,file:"legacy/mm.js",note:""},_hs=>function(){if(NET.mm)mmStarted();return _hs.apply(this,arguments);});
  VIEW.layer("guestApply",{id:"mm:88",order:50,file:"legacy/mm.js",note:""},_ga=>function(t){if(NET.mm&&MM.on){mmStarted();try{closeModal();}catch(e){}}return _ga.apply(this,arguments);});
})();
function mmStop(){if(MM.on){mmLeave();MM.on=false;clearInterval(MM.timer);MM.timer=null;}
  if(MM.pend){const p=MM.pend;MM.pend=null;if(p.role==="host"){try{if(NET.peer)NET.peer.destroy();}catch(e){}try{if(NET.relay)NET.relay.close();}catch(e){}NET.role=null;NET.code=null;NET.awaitingGuest=false;NET.mm=null;}
    else{location.replace(location.href.split("#")[0].split("?")[0]);}}
}
function mmStart(mode,deck){mode="classic";
  if(NET.on){toast("Tu es déjà dans une partie en ligne.");return;}
  MM.mode=mode;MM.deck=deck;MM.on=true;MM.since=Date.now();MM.seen={};MM.pend=null;
  if(MM.sub&&mmOk()){try{SOCIAL.client.unsubscribe(MM.sub);}catch(e){}}MM.sub=null;
  try{APP_RUNTIME.storage.setItem("rb_mmdeck",deck);APP_RUNTIME.storage.setItem("rb_mmmode",mode);}catch(e){}
  const r=rkOf();
  openModal(`<h2>${MM_MODES[mode]} · recherche d'adversaire</h2>
    <div class="mmspin"><i></i></div>
    <p id="mmstat" class="mmstat">Recherche en cours…</p>
    <p class="sum">Deck : <b>${esc(DECKS[deck]?DECKS[deck].title:"Aléatoire")}</b>${mode==="ranked"?` · ton rang : <b>${rkLabel(r)}</b>`:""}. Garde cette page ouverte : la partie démarre toute seule dès qu'un joueur est trouvé.</p>
    <div class="hrow"><button class="btn" id="mmcancel">Annuler la recherche</button></div>`);
  $("mbox").dataset.lobby="1";
  $("mmcancel").onclick=()=>{mmStop();closeModal();};
  clearInterval(MM.timer);MM.timer=setInterval(mmTick,1000);mmTick();
}
// État du relais dans « Partie en ligne » : même source que l'accueil (SOCIAL.ok / SOCIAL.tried), tenu à jour pendant que la fenêtre est ouverte
function mmRelayMsg(){return SOCIAL.tried?tl("Relais hors ligne pour l'instant : la recherche démarrera dès que la connexion revient.","Relay offline for now: the search will start as soon as the connection is back."):tl("Connexion au relais en cours… La recherche démarrera dès qu'elle passe.","Connecting to the relay… The search will start as soon as it's through.");}
setInterval(()=>{const e=document.getElementById("mmrelay");if(!e)return;if(mmOk())e.remove();else{const t=mmRelayMsg();if(e.textContent!==t)e.textContent=t;}},1000);
function showMM(mode){
  if(NET.on){toast("Tu es déjà dans une partie en ligne.");return;}
  mode="classic";
  let deck=(()=>{try{return APP_RUNTIME.storage.getItem("rb_mmdeck")||APP_RUNTIME.preferences.deck("P")||"random";}catch(e){return "random";}})();
  if(deck!=="random"&&!DECKS[deck])deck="random";
  let more=false;
  const draw_=()=>{const r=rkOf();
    $("mbox").innerHTML=`<h2>Partie en ligne</h2><p>Affronte un joueur au hasard parmi ceux qui cherchent une partie en même temps que toi.</p>
    <h3>Ton deck</h3>${deckGridHTML("mmd",deck,more)}
    <div class="hrow" style="margin-top:10px"><button class="btn primary" id="mmgo">Rechercher un adversaire</button><button class="btn" id="mmback">Retour</button></div>
    ${mmOk()?"":`<p class="sum" id="mmrelay">${mmRelayMsg()}</p>`}`;
    document.querySelectorAll("[data-mmm]").forEach(b=>b.onclick=()=>{mode=b.dataset.mmm;draw_();});
    document.querySelectorAll("[data-mmd]").forEach(b=>b.onclick=()=>{deck=b.dataset.mmd;draw_();});
    document.querySelectorAll("[data-more=mmd]").forEach(b=>b.onclick=()=>{more=!more;draw_();});
    $("mmgo").onclick=()=>{if(mode==="ranked"&&deck.startsWith("u_")&&typeof validateDeck==="function"){const d=loadDecks().find(x=>"u_"+x.id===deck);if(d&&validateDeck(d).length){toast("Ce deck n'est pas complet : il ne peut pas jouer en Classé.");return;}}mmStart(mode,deck);};
    $("mmback").onclick=closeModal;};
  openModal("");$("mbox").dataset.lobby="1";draw_();
}
window.showMM=showMM;
// ---------- Fin de partie : Elo classé, nouvelle recherche ----------
(function(){
  VIEW.layer("netEndModal",{id:"mm:130",order:30,file:"legacy/mm.js",note:""},_ne=>function(){
    const r=_ne.apply(this,arguments);
    if(!NET.mm)return r;
    const box=$("mbox");if(!box)return r;
    if(NET.mm.mode==="ranked"){["rematch","rematch2"].forEach(id=>{const b=$(id);if(b)b.remove();});box.querySelectorAll(".sum").forEach(s=>{if(/hôte|host/.test(s.textContent))s.remove();});}
    const R=rkOf();const d=NET.mm.delta;
    const row=box.querySelector("div");const b=document.createElement("button");b.className="btn primary";b.textContent="Nouvelle recherche";
    b.onclick=()=>{location.replace(location.href.split("#")[0].split("?")[0]+"?mm="+NET.mm.mode);};
    if(row)row.prepend(b);
    return r;});
  // texte : c'est un inconnu, pas un ami
  const fix=t=>NET.mm&&typeof t==="string"?t.replace(/\bton ami\b/g,"ton adversaire").replace(/\bTon ami\b/g,"Ton adversaire").replace(/ami déconnecté/g,"adversaire déconnecté").replace(/de ton ami/g,"de ton adversaire"):t;
  VIEW.layer("toast",{id:"mm:142",order:20,file:"legacy/mm.js",note:""},_t=>function(t){return _t.call(this,fix(t));});
  const fixBar=()=>{const el=$("netbar");if(!el||!NET.mm)return;const h=el.innerHTML,f=fix(h).replace(/code <b>[a-z0-9]{5}<\/b>/,MM_MODES[NET.mm.mode]+(NET.peerName?` contre <b>${esc(NET.peerName)}</b>`:""));if(f!==h)el.innerHTML=f;};
  VIEW.layer("netBanner",{id:"mm:144",order:20,file:"legacy/mm.js",note:""},_nb=>function(){const r=_nb.apply(this,arguments);fixBar();return r;});
  const fixNodes=root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){const t=n.nodeValue;if(!/\bami\b/.test(t))continue;const f=t.replace(/\b([Tt]on|[Mm]on) ami\b/g,(x,a)=>a+" adversaire").replace(/ami déconnecté/g,"adversaire déconnecté");if(f!==t)n.nodeValue=f;}};
  setInterval(()=>{if(!NET.mm)return;fixBar();if($("modal").classList.contains("show"))fixNodes($("mbox"));},300);
})();
// classement : le recordGame de ladder.js compte l'Elo « entre amis » ; en recherche, on compte le rang classé à la place
(function(){
  VIEW.layer("recordGame",{id:"mm:150",order:40,file:"legacy/mm.js",note:""},_rg=>function(){
    if(!(typeof NET!=="undefined"&&NET.on&&NET.mm))return _rg.apply(this,arguments);
    const p0=profile();const already=G&&p0.recorded.includes(G.gid);
    const on=NET.on;NET.on=false; // pas d'Elo entre amis pour ces parties
    let r;try{r=_rg.apply(this,arguments);}finally{NET.on=on;}
    try{if(already||!G)return r;
      const p=profile(),L=ladderOf(p),win=G.winner==="P";
      // ladder.js a compté une partie contre le bot : on l'annule
      if(!G.puzzle){L.ai.n=Math.max(0,L.ai.n-1);if(win){const lv=typeof AI_LEVEL!=="undefined"?AI_LEVEL:2;L.ai.w=Math.max(0,L.ai.w-1);L.ai.pts=Math.max(0,L.ai.pts-(AI_PTS[lv]||2));}}
      const h=p.history[0];if(h){h.mode="online";h.mm=NET.mm.mode;h.oppName=NET.peerName||"Adversaire";}
      if(NET.mm.mode==="ranked"){const R=rkOf(p);const opp=NET.peerRk||1000,exp=1/(1+Math.pow(10,(opp-R.elo)/400)),K=R.n<5?48:R.n<20?32:24;
        const d=Math.round(K*((win?1:0)-exp));R.elo=Math.max(100,R.elo+d);R.n++;win?R.w++:R.l++;R.best=Math.max(R.best,R.elo);NET.mm.delta=d;if(h)h.elo=d;
        setTimeout(()=>toast(`Classé : ${d>=0?"+":""}${d} → ${rkLabel(R)}`),900);}
      saveProfile(p);publishStats();}catch(e){console.warn(e);}
    return r;});
})();
// ---------- Accueil : carte « Partie en ligne », onglet Classé du classement ----------
(function(){
  VIEW.layer("drawHome",{id:"mm:168",order:80,file:"legacy/mm.js",note:""},_dh=>function(){const r=_dh.apply(this,arguments);try{
    const grid=document.querySelector("#home .hgrid4");
    if(grid&&!$("hmm")){const R=rkOf();const b=document.createElement("button");b.className="hcardx hnew";b.id="hmm";
      b.innerHTML=`${hico("net")}<span class="harrow" aria-hidden="true">→</span><b>Partie en ligne</b><span>Contre un joueur au hasard.</span>`;
      b.onclick=()=>showMM();grid.prepend(b);grid.classList.add("hgrid5");}
  }catch(e){}return r;});
  const s=document.createElement("style");s.textContent=`
#home .hgrid4.hgrid5{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (min-width:1201px){#home .hgrid4.hgrid5:has(>:nth-child(6):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:1200px){#home .hgrid4.hgrid5{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:1000px){#home .hgrid4.hgrid5{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){#home .hgrid4.hgrid5{grid-template-columns:1fr}}
#home #hmm{border-color:rgba(216,178,90,.45)}
.mmmodes{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.mmmode{text-align:left;padding:12px 14px;border-radius:12px;border:1px solid #3a3650;background:#17162a;color:var(--ink);cursor:pointer;font:inherit;display:flex;flex-direction:column;gap:4px}
.mmmode b{font-family:var(--display);font-size:17px}.mmmode span{font-size:13px;opacity:.8}
.mmmode.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset;background:#221f33}
.mmspin{display:grid;place-items:center;margin:18px 0 8px}.mmspin i{width:44px;height:44px;border-radius:50%;border:4px solid rgba(216,178,90,.2);border-top-color:var(--gold);animation:mmspin 1s linear infinite}
@keyframes mmspin{to{transform:rotate(360deg)}}.mmstat{text-align:center;font-weight:600}.mmres{font-size:16px}
@media (max-width:560px){.mmmodes{grid-template-columns:1fr}}`;document.head.appendChild(s);
})();
// relance automatique après « Nouvelle recherche » (?mm=ranked|classic)
(function(){const q=new URLSearchParams(location.search);const m=q.get("mm");if(!m||!MM_MODES[m]||MOCK)return;
  try{MM.skip=JSON.parse(sessionStorage.getItem("rb_mmskip")||"{}");}catch(e){}
  try{history.replaceState(null,"",location.href.split("?")[0]);}catch(e){}
  setTimeout(()=>{let d="random";try{d=APP_RUNTIME.storage.getItem("rb_mmdeck")||"random";}catch(e){}if(d!=="random"&&!DECKS[d])d="random";mmStart(m,d);},600);})();
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
