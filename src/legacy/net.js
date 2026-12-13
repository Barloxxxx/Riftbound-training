
// =====================================================================
// Mode en ligne : deux navigateurs reliés directement (PeerJS / WebRTC).
// L'hôte fait tourner le moteur ; l'ami remplace le bot (camp "O").
// L'ami reçoit l'état vu de son côté et renvoie ses actions.
// =====================================================================
Object.assign(NET,{conn:null,peer:null,code:null,asks:new Map(),askId:0,queue:Promise.resolve(),
  turnEnd:null,window:null,waiting:false,syncT:null,pending:new Map(),guestDeck:null,hostDeck:null,askQ:Promise.resolve()});
C.back={name:"Carte cachée",type:"spell",dom:"A",e:0,p:{},speed:"normal",text:""};

// ---------- Transport ----------
function netSend(o){try{if(NET.conn&&NET.conn.open!==false)NET.conn.send(JSON.stringify(o));}catch(e){console.warn(e);}}
function netAttach(conn){
  NET.conn=conn;
  conn.on("data",d=>{let m;try{m=typeof d==="string"?JSON.parse(d):d;}catch(e){return;}netOnMessage(m);});
  conn.on("close",()=>{if(NET.conn===conn){NET.conn=null;toast(NET.role==="host"?"Ton ami s'est déconnecté. Il peut rouvrir le lien pour revenir dans la partie.":"Connexion perdue avec l'hôte. Recharge la page avec le même lien pour revenir.");netBanner();}});
}
// Bac à sable : deux fenêtres du même navigateur reliées sans internet (BroadcastChannel)
function localConn(){
  const h={data:[],close:[]}, ch=new BroadcastChannel("rbtrain-bac-"+NET.code), me=NET.role;
  ch.onmessage=e=>{const m=e.data;if(m&&m.from!==me)h.data.forEach(f=>f(m.t));};
  addEventListener("beforeunload",()=>{try{ch.postMessage({from:me,t:JSON.stringify({t:"left"})});}catch(e){}});
  return {open:true,local:true,on:(ev,fn)=>{(h[ev]||(h[ev]=[])).push(fn);},send:t=>ch.postMessage({from:me,t}),close:()=>{try{ch.close();}catch(e){}}};
}
function openBacWindow(){
  const u=location.pathname+"?bac="+NET.code;
  const w=window.open(u,"rb_bac_"+NET.code,"width="+Math.max(900,Math.round(screen.availWidth/2))+",height="+screen.availHeight);
  if(!w) toast(tl("Ta fenêtre a été bloquée : autorise les fenêtres pour ce site, ou clique « Ouvrir la 2ᵉ fenêtre ».","The window was blocked: allow pop-ups for this site, or click \"Open the 2nd window\"."));
}
function showBacWaiting(){
  $("mbox").innerHTML=`<h2>${tl("Bac à sable","Sandbox")}</h2>
   <p>${tl("Une 2ᵉ fenêtre s'ouvre : tu y joues l'adversaire. Choisis-y son deck et la partie démarre.","A 2nd window opens: you play the opponent there. Choose its deck and the game starts.")}</p>
   <p class="sum">${tl("Astuce : mets les deux fenêtres côte à côte. Chaque fenêtre est un joueur.","Tip: put both windows side by side. Each window is one player.")}</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="nbacw">${tl("Ouvrir la 2ᵉ fenêtre","Open the 2nd window")}</button>${NET_HOME_BTN}</div>`;
  $("mbox").dataset.lobby="1"; $("nbacw").onclick=openBacWindow;
}
// Transport de test (deux iframes reliées par la page parente)
function mockConn(){
  const h={},c={open:true,on:(ev,fn)=>{h[ev]=fn;},send:t=>parent.postMessage({mock:1,from:NET.role,t},"*")};
  addEventListener("message",e=>{if(e.data&&e.data.mock&&e.data.to===NET.role&&h.data)h.data(e.data.t);});
  return c;
}
const PEER_PREFIX=window.RiftboundManagerConstants.PEER_PREFIX;
function loadPeer(){
  return new Promise((res,rej)=>{
    if(window.Peer) return res();
    const sc=document.createElement("script");sc.src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
    sc.onload=()=>res();sc.onerror=()=>rej(new Error("PeerJS introuvable"));document.head.appendChild(sc);
  });
}
const MOCK=new URLSearchParams(location.search).get("mock");
// Relais de secours (MQTT sur WebSocket) quand la connexion directe navigateur à navigateur échoue
let RELAY_URLS=["wss://broker.hivemq.com:8884/mqtt","wss://broker.emqx.io:8084/mqtt"];
let MQTT_SRC="https://unpkg.com/mqtt@5.16.1/dist/mqtt.min.js";
function loadMqtt(){
  return new Promise((res,rej)=>{
    if(window.mqtt) return res();
    const sc=document.createElement("script");sc.src=MQTT_SRC;sc.onload=()=>res();sc.onerror=()=>rej(new Error("mqtt introuvable"));document.head.appendChild(sc);
  });
}
async function makeRelay(code,role){
  await loadMqtt();
  const h={data:[],close:[]};
  const tIn=`rbtrain-tf/${code}/${role==="host"?"h":"g"}`, tOut=`rbtrain-tf/${code}/${role==="host"?"g":"h"}`;
  const conn={open:true,relay:true,client:null,on:(ev,fn)=>{(h[ev]||(h[ev]=[])).push(fn);},send:t=>{if(conn.client)conn.client.publish(tOut,t,{qos:1});},close:()=>{try{conn.client&&conn.client.end(true);}catch(e){}}};
  for(const url of RELAY_URLS){
    const ok=await new Promise(res=>{
      let c; try{c=mqtt.connect(url,{clientId:"rbt_"+Math.random().toString(36).slice(2,10),clean:true,connectTimeout:6000,reconnectPeriod:2000});}catch(e){return res(false);}
      const to=setTimeout(()=>{try{c.end(true);}catch(e){}res(false);},7000);
      c.once("connect",()=>{c.subscribe(tIn,{qos:1},err=>{clearTimeout(to);if(err){try{c.end(true);}catch(e){}res(false);}else{conn.client=c;res(true);}});});
      c.on("message",(t,p)=>{if(conn.client===c&&t===tIn){const d=p.toString();h.data.forEach(f=>f(d));}});
    });
    if(ok) return conn;
  }
  throw new Error("Aucun relais joignable");
}

// ---------- Sérialisation ----------
const ser=g=>JSON.stringify(g,(k,v)=>v instanceof Set?{__set:[...v]}:(typeof v==="function"?undefined:v));
const deser=t=>JSON.parse(t,(k,v)=>v&&typeof v==="object"&&Array.isArray(v.__set)?new Set(v.__set):v);
const swapSide=x=>x==="P"?"O":x==="O"?"P":x;

// Change le point de vue d'une phrase du journal (toi <-> l'adversaire)
function verbYouToHe(v){
  const sp={as:"a",peux:"peut",es:"est",vas:"va",dois:"doit",fais:"fait",vois:"voit",tiens:"tient",prends:"prend",perds:"perd",rends:"rend",conquiers:"conquiert",paies:"paie"};
  if(sp[v]) return sp[v]; if(/es$/.test(v)) return v.slice(0,-1); if(/ds$/.test(v)) return v.slice(0,-1); if(/x$/.test(v)) return v.slice(0,-1)+"t"; if(/is$/.test(v)) return v.slice(0,-1)+"t"; return v;
}
function verbHeToYou(v){
  const sp={a:"as",peut:"peux",est:"es",va:"vas",doit:"dois",fait:"fais",voit:"vois",tient:"tiens",prend:"prends",perd:"perds",rend:"rends",conquiert:"conquiers",paie:"paies"};
  if(sp[v]) return sp[v]; if(/e$/.test(v)) return v+"s"; if(/d$/.test(v)) return v+"s"; if(/it$/.test(v)) return v.slice(0,-1)+"s"; return v;
}
function swapText(t){
  if(!t) return t;
  const pairs=[["tu pioches 1 carte à la place","il pioche 1 carte à la place"],["tu tiens un champ et pioches","l'adversaire tient un champ et pioche"],["(à toi)","(adverse)"],["runes à toi","runes adverses"],["ta base","sa base"],["ta main","sa main"],["ton deck","son deck"],["tes unités","ses unités"],["à toi","à l'adversaire"],["(toi)","(adversaire)"],["Paiement ","L'adversaire paie "]];
  pairs.forEach(([a,b],i)=>{t=t.split(a).join(`\u0001${i}a\u0001`).split(b).join(`\u0001${i}b\u0001`);});
  const L="A-Za-zÀ-ÿ";
  t=t.replace(new RegExp(`(^|[^${L}'])(Tu|tu|L'adversaire|l'adversaire)( ne | n'| )([${L}]+)`,"g"),(m,pre,subj,mid,verb)=>{
    const you=/^[Tt]u$/.test(subj), cap=/^[TL]/.test(subj);
    return pre+(you?(cap?"L'adversaire":"l'adversaire"):(cap?"Tu":"tu"))+mid+(you?verbYouToHe(verb):verbHeToYou(verb));
  });
  pairs.forEach(([a,b],i)=>{t=t.split(`\u0001${i}a\u0001`).join(b).split(`\u0001${i}b\u0001`).join(a);});
  return t;
}

// État envoyé à l'ami : vu de son côté, sans les informations cachées
function guestView(){
  const g=deser(ser({...G,choose:null,pay:null,busy:false,sel:new Set(),st:null,shownEnd:false}));
  const p=g.P; g.P=g.O; g.O=p;
  ["active","first","winner","prio"].forEach(k=>g[k]=swapSide(g[k]));
  const units=[...g.P.base,...g.O.base];
  g.bfs.forEach(bf=>{bf.owner=swapSide(bf.owner);bf.ctrl=swapSide(bf.ctrl);units.push(...bf.units);
    if(bf.hidden){bf.hidden.owner=swapSide(bf.hidden.owner);if(bf.hidden.owner==="O")bf.hidden.k="back";}});
  units.forEach(u=>u.owner=swapSide(u.owner));
  if(g.combat) g.combat.att=swapSide(g.combat.att);
  g.O.hand=g.O.hand.map(()=>"back"); g.O.deck=g.O.deck.map(()=>"back"); g.P.deck=g.P.deck.map(()=>"back");
  g.log=g.log.slice(0,120).map(l=>({t:l.g||swapText(l.t),who:swapSide(l.who)}));
  return g;
}
function syncNow(){if(NET.on&&NET.role==="host"&&G&&NET.conn)netSend({t:"state",g:ser(guestView())});}
function scheduleSync(){if(NET.syncT)return;NET.syncT=setTimeout(()=>{NET.syncT=null;syncNow();},40);}

// ---------- Côté hôte ----------
function askRemote(q){
  const id=++NET.askId; NET.waiting=true; NET.pending.set(id,q); syncNow(); render();
  return new Promise(res=>{NET.asks.set(id,v=>{NET.pending.delete(id);NET.waiting=NET.pending.size>0;res(v);render();});netSend({t:"ask",id,q});});
}
async function remotePay(cost,isSpell,label){
  for(let tries=0;tries<3;tries++){
    if(!canPay("O",cost,isSpell)) return false;
    const a=await askRemote({kind:"pay",cost,isSpell,label});
    if(!a) return false;
    const O=G.O, modes=new Map();
    (Array.isArray(a.modes)?a.modes:[]).forEach(([i,m])=>{const r=O.runes[i];if(r&&(m===1&&r.ready||m===2))modes.set(r,m);});
    const legend=!!a.legend&&isSpell&&powerCount(cost.p)>0&&hasLeg("O","kaisa")&&O.legendReady;
    if(tally("O",{cost,isSpell,modes,legend}).ok){applyPayment("O",modes,legend,cost,label);return true;}
  }
  return aiPay(cost,isSpell,label);
}
async function remoteWindow(){
  for(let guard=0;guard<6&&G.combat;guard++){
    const v=await askRemote({kind:"window"});
    if(!v||v.cmd==="pass") return false;
    if(await execGuestAction(v,true)) return true;
  }
  return false;
}
async function remoteTurn(){
  G.prio="O"; render(); syncNow();
  await new Promise(r=>NET.turnEnd=r); NET.turnEnd=null;
  if(G.over){render();return;}
  endTurn("O"); G.phase="end"; render(); await wait(250);
  await startTurn(nextAfter("O"));
}
async function remoteMulligan(){
  const idx=await askRemote({kind:"mull"});
  const pick=(Array.isArray(idx)?idx:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<G.O.hand.length).slice(0,2);
  const out=[...new Set(pick)].sort((a,b)=>b-a).map(i=>G.O.hand.splice(i,1)[0]);
  out.forEach(()=>draw("O",true)); G.O.deck.push(...out);
  log(out.length?`Mulligan : l'adversaire renvoie ${out.length} carte(s).`:"L'adversaire garde sa main.","O",out.length?`Mulligan : tu renvoies ${out.map(nm).join(", ")}.`:"Tu gardes ta main.");
}
function onGuestCmd(cmd){
  NET.queue=NET.queue.then(async()=>{
    if(!G||G.over||!cmd) return;
    if(cmd.cmd==="end"){if(mainOK("O")&&NET.turnEnd)NET.turnEnd();return;}
    if(!mainOK("O")){syncNow();return;}
    await execGuestAction(cmd,false); render(); syncNow();
  }).catch(e=>console.error(e));
}
async function execGuestAction(cmd,inWindow){
  const O=G.O;
  if(cmd.cmd==="play"){
    let src;
    if(cmd.from==="champ"){if(O.champ!==cmd.k)return false;src={from:"champ"};}
    else{let i=Number.isInteger(cmd.idx)&&O.hand[cmd.idx]===cmd.k?cmd.idx:O.hand.indexOf(cmd.k);if(i<0)return false;src={from:"hand",idx:i};}
    const opt=playOptionsS("O",cmd.k,src).find(o=>o.label===cmd.label); if(!opt) return false;
    await opt.go(); return true;
  }
  if(cmd.cmd==="flip"){
    const bf=G.bfs[cmd.b]; if(!bf||!canFlip(bf,"O")||!reactOK("O")) return false;
    await playCard("O",bf.hidden.k,{from:"hidden",bf:cmd.b,extraF:!!cmd.extraF}); return true;
  }
  if(inWindow) return false;
  if(cmd.cmd==="move"){
    const dest=cmd.dest===-1?-1:(Number.isInteger(cmd.dest)&&G.bfs[cmd.dest]?cmd.dest:null); if(dest==null) return false;
    const units=(cmd.uids||[]).map(id=>locate(id)).filter(Boolean).map(L=>L.u).filter(u=>u.owner==="O"&&u.ready&&!u.noMove);
    if(!units.length) return false; await moveUnits("O",units,dest); return true;
  }
  if(cmd.cmd==="equip"){const L=locate(cmd.uid);if(!L||L.u.owner!=="O")return false;await equipSide("O",cmd.i,L.u);return true;}
  if(cmd.cmd==="azir"){
    if(!(hasLeg("O","azir")&&O.legendReady&&O.playedGear))return false;
    if(!(await pay("O",{e:1,p:{}},false,"Légende Azir")))return false;
    O.legendReady=false;await putUnit("O","sand",{isCard:false});log("Légende Azir : un Sand Soldier 2 Might arrive dans la base adverse.","O","Légende Azir : un Sand Soldier 2 Might arrive dans ta base.");return true;
  }
  if(cmd.cmd==="emp"){
    const u=allUnits().find(x=>x.uid===cmd.uid);if(!u||u.owner!=="O"||u.k!=="paws"||u.emp)return false;
    if(!(await pay("O",{e:7,p:{}},false,"Empower 7")))return false;u.emp=7;log("Steel Paws est Empowered : +7 Might.","O");return true;
  }
  return false;
}

// ---------- Côté ami ----------
function guestApply(t){
  const old=G, g=deser(t);
  g.choose=old?old.choose:null; g.busy=false; g.pay=null;
  if(old&&old.pay){const pp=old.pay;pp.modes=new Map([...pp.modes].map(([r,m])=>[g.P.runes[old.P.runes.indexOf(r)],m]).filter(([r])=>r));g.pay=pp;}
  g.sel=new Set(old?[...old.sel]:[]);
  g.shownEnd=!!(old&&old.over&&g.over&&old.shownEnd);
  setGameState(g);
  if($("modal").classList.contains("show")&&$("mbox").dataset.lobby) closeModal();
  render(); if(G.pay) renderPay();
}
function guestAct(cmd){
  if(NET.window!=null){const id=NET.window;NET.window=null;netSend({t:"answer",id,v:cmd});}
  else netSend({t:"cmd",cmd});
  G.sel.clear(); render();
}
function guestAnswer(id,v){netSend({t:"answer",id,v});}
function guestHandleAsk(id,q){
  NET.askQ=NET.askQ.then(async()=>{
    if(q.kind==="window"){NET.window=id;render();toast("À toi de réagir : joue une réaction ou clique « Passer ».");return;}
    if(q.kind==="unit"){const u=await pickUnitP(q.prompt,u=>q.uids.includes(u.uid),!!q.optional);guestAnswer(id,u?u.uid:null);return;}
    if(q.kind==="bf"){const b=await pickBFP(q.prompt,i=>q.bfs.includes(i),!!q.optional);guestAnswer(id,b==null?null:b);return;}
    if(q.kind==="opt"){const i=await pickOptionP(q.title,q.body,q.options.map((l,i)=>({label:l,value:i})));guestAnswer(id,i);return;}
    if(q.kind==="pay"){const r=await new Promise(res=>{G.pay={cost:q.cost,isSpell:q.isSpell,label:q.label,res,modes:new Map(),legend:false,remote:true};renderPay();});guestAnswer(id,r||null);return;}
    if(q.kind==="mull"){const r=await guestMulligan();guestAnswer(id,r);return;}
  });
}
function guestMulligan(){
  return new Promise(res=>{
    const pick=new Set();
    const draw_=()=>{
      $("mbox").innerHTML=`<h2>Ta main de départ</h2><p>Toi : <b>${DECKS[G.P.deckKey].title}</b> · Ton ami : <b>${DECKS[G.O.deckKey].title}</b>. Clique jusqu'à <b>2 cartes</b> à renvoyer sous ton deck.</p>
      <div class="hand">${G.P.hand.map((k,i)=>cardHTML(k,`data-m="${i}"`,pick.has(i)?"pick":"")).join("")}</div>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="mok">${pick.size?`Changer ${pick.size} carte(s)`:"Garder cette main"}</button></div>`;
      document.querySelectorAll("[data-m]").forEach(el=>el.onclick=()=>{const i=+el.dataset.m;if(pick.has(i))pick.delete(i);else if(pick.size<2)pick.add(i);draw_();});
      $("mok").onclick=()=>{closeModal();res([...pick]);};
    };
    openModal("");delete $("mbox").dataset.lobby;draw_();
  });
}

// Interface de l'ami : les actions partent chez l'hôte au lieu d'être jouées ici
   const _activateAzir=activateAzir; const _empowerP=empowerP;  const _runP=runP; const _playerEndTurn=playerEndTurn; const _onResolveClick=onResolveClick; 
const isGuest=()=>NET.on&&NET.role==="guest";
VIEW.layer("clickCard",{id:"net:226",order:10,file:"legacy/net.js",note:""},_clickCard=>async function(idx,fromChamp){
  if(!isGuest()) return _clickCard(idx,fromChamp);
  if(G.choose||G.pay) return;
  const k=fromChamp?G.P.champ:G.P.hand[idx], src=fromChamp?{from:"champ"}:{from:"hand",idx};
  const opts=playOptionsP(k,src);
  if(!opts.length){toast(NET.window==null&&G.combat?"Attends ton tour de réaction.":whyNot(k));return;}
  let i=0; if(opts.length>1) i=await pickOptionP(nm(k),C[k].text,opts.map((o,j)=>({label:o.label,value:j})).concat([{label:"Annuler",value:-1}]));
  if(i<0) return;
  guestAct({cmd:"play",from:src.from,idx,k,label:opts[i].label});
});
VIEW.layer("clickHidden",{id:"net:236",order:10,file:"legacy/net.js",note:""},_clickHidden=>async function(b){
  if(!isGuest()) return _clickHidden(b);
  const bf=G.bfs[b]; if(G.choose||G.pay||!bf.hidden||bf.hidden.owner!=="P") return;
  if(!canFlip(bf,"P")){toast("Carte posée ce tour-ci : tu pourras la jouer à partir du prochain tour.");return;}
  if(!reactOK()){toast("Tu peux la jouer pendant ton tour ou quand c'est à toi de réagir en combat.");return;}
  const k=bf.hidden.k; let extraF=false;
  if(k==="pyke"&&canPay("P",{e:0,p:{F:1}},false)) extraF=await pickOptionP("Pyke","Payer 1 Furie de plus pour qu'il arrive prêt avec +2 Might ?",[{label:"Oui",value:true},{label:"Non",value:false}]);
  guestAct({cmd:"flip",b,extraF});
});
VIEW.layer("moveSelP",{id:"net:245",order:10,file:"legacy/net.js",note:""},_moveSelP=>function(dest){if(!isGuest())return _moveSelP(dest);const uids=[...G.sel];G.sel.clear();if(uids.length)guestAct({cmd:"move",uids,dest});});
RULES.layer("activateAzir",{id:"net:247",order:10,file:"legacy/net.js",note:""},()=>async function(){if(!isGuest())return _activateAzir();if(mainOK())guestAct({cmd:"azir"});});
RULES.layer("empowerP",{id:"net:248",order:10,file:"legacy/net.js",note:""},()=>async function(uid){if(!isGuest())return _empowerP(uid);if(mainOK())guestAct({cmd:"emp",uid});});
VIEW.layer("equipP",{id:"net:248",order:10,file:"legacy/net.js",note:""},_equipP=>async function(i){
  if(!isGuest()) return _equipP(i);
  const gk=G.P.gearFree[i]; const t=await pickUnitP(`Choisis l'unité qui reçoit ${nm(gk)}.`,u=>u.owner==="P",true);
  if(t) guestAct({cmd:"equip",i,uid:t.uid}); else render();
});
RULES.layer("runP",{id:"net:254",order:10,file:"legacy/net.js",note:""},()=>async function(fn,label){if(isGuest())return fn();return _runP(fn,label);});
RULES.layer("playerEndTurn",{id:"net:255",order:10,file:"legacy/net.js",note:""},()=>async function(){if(!isGuest())return _playerEndTurn();if(mainOK()&&!G.choose)guestAct({cmd:"end"});});
RULES.layer("onResolveClick",{id:"net:256",order:10,file:"legacy/net.js",note:""},()=>async function(){if(!isGuest())return _onResolveClick();if(NET.window!=null)guestAct({cmd:"pass"});});

VIEW.layer("render",{id:"net:257",order:10,file:"legacy/net.js",note:""},_render=>function(){
  if(!G) return;
  _render();
  if(NET.on){
    const ub=$("undo"); if(ub) ub.style.display="none";
    if(isGuest()){const r=$("resolve");if(r){r.disabled=NET.window==null||!!G.choose;r.textContent=NET.window!=null?"Passer (je ne réagis pas)":"En attente de l'hôte…";}}
    if(NET.role==="host") scheduleSync();
  }
  netBanner();
});
function netBanner(){
  let el=$("netbar");
  if(!NET.on){if(el)el.remove();return;}
  if(!el){el=document.createElement("div");el.id="netbar";document.body.appendChild(el);}
  const me=isGuest()?(NET.window!=null||(G&&G.prio==="P"&&!G.combat&&G.active==="P")):(G&&G.prio==="P"&&!NET.waiting);
  const conn=!!NET.conn;
  el.className=me?"me":"them";
  el.innerHTML=`Partie en ligne · code <b>${NET.code||""}</b> · ${!conn?"ami déconnecté":G&&G.over?"partie terminée":me?"<b>À toi de jouer</b>":(isGuest()?"Ton ami réfléchit…":"En attente de ton ami…")}`;
}

// ---------- Fin de partie ----------
function netEndModal(){
  const P=G.P,O=G.O,win=G.winner==="P";
  openModal(`<h2>${win?"Victoire !":"Défaite"}</h2><p>Score final : toi ${P.score} – ${O.score} ton ami (${DECKS[O.deckKey].title}).</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">${NET.role==="host"?`<button class="btn primary" id="rematch">Revanche (mêmes decks)</button><button class="btn" id="rematch2">Revanche avec d'autres decks</button>`:`<p class="sum">L'hôte peut lancer une revanche : elle s'affichera ici.</p>`}<button class="btn" id="netclose">Retour à l'accueil</button></div>`);
  if($("rematch")) $("rematch").onclick=()=>{closeModal();hostStart(P.deckKey,O.deckKey);};
  if($("rematch2")) $("rematch2").onclick=()=>{closeModal();netSend({t:"pickdeck"});showNetLobby("rematch");};
  $("netclose").onclick=netQuitHome;if(NET.peerLeft)netPeerLeftNote();
}

// ---------- Quitter la partie en ligne (retour à l'accueil) ----------
// Fermer la fin de partie ou une attente de revanche = quitter : on prévient l'autre joueur, on coupe la connexion
// et on libère le mode en ligne (sinon « Avec un ami » restait bloqué : « Tu es déjà dans une partie en ligne »).
const NET_HOME_BTN=`<div class="hrow" style="margin-top:10px"><button class="btn" data-nethome>Retour à l'accueil</button></div>`;
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-nethome]"))netQuitHome();});
function netLeave(){
  try{netSend({t:"left"});}catch(e){}
  const c=NET.conn,p=NET.peer,r=NET.relay;
  Object.assign(NET,{on:false,conn:null,peer:null,relay:null,role:null,code:null,awaitingGuest:false,awaitingRematch:false,mm:null,match:null,matchG:null,peerLeft:false,rmDeck:null,pendingInvite:null});
  try{if(window.netResetPending)netResetPending();}catch(e){}
  setTimeout(()=>{try{if(c&&c.close)c.close();}catch(e){}try{if(p)p.destroy();}catch(e){}try{if(r&&r!==c)r.close();}catch(e){}},300); // le message « left » part d'abord
  try{netBanner();}catch(e){} // NET.on est faux : le bandeau « Partie en ligne » disparaît
}
function netQuitHome(){netLeave();try{closeModal();}catch(e){}if(typeof showHome==="function")showHome("play");}
function netPeerLeftNote(){
  const box=$("mbox");if(!box||!$("modal").classList.contains("show"))return;
  ["rematch","rematch2","nbo3next","ngo"].forEach(id=>{const b=$(id);if(b)b.remove();});
  box.querySelectorAll(".rb-decksearch,.metagrid,.dmore,#nfmt").forEach(x=>x.remove());
  if(!box.querySelector(".netleftnote")){const p=document.createElement("p");p.className="sum netleftnote";p.textContent=NET.mm?"Ton adversaire a quitté la partie.":"Ton ami est retourné à l'accueil : pas de revanche cette fois.";const h=box.querySelector("h2");if(h)h.after(p);else box.prepend(p);}
  if(!box.querySelector("#netclose,[data-nethome]"))box.insertAdjacentHTML("beforeend",NET_HOME_BTN);
}
function netOnPeerLeft(){
  NET.peerLeft=true;NET.conn=null;NET.awaitingRematch=false; // la fermeture de connexion qui suit n'affichera pas « déconnecté »
  if(G&&!G.over){toast(NET.mm?"Ton adversaire a quitté la partie.":"Ton ami a quitté la partie.");return;}
  if(!$("modal").classList.contains("show")) openModal(`<h2>Partie terminée</h2>`);
  netPeerLeftNote();
}

// ---------- Messages ----------
function netOnMessage(m){
  if(!m||typeof m!=="object") return;if(m.t==="left"){netOnPeerLeft();return;}
  if(NET.role==="host"){
    if(m.t==="hello"){
      NET.guestDeck=m.deck;
      if(G&&NET.on&&!G.over){syncNow();NET.pending.forEach((q,id)=>netSend({t:"ask",id,q}));toast("Ton ami est revenu dans la partie.");netBanner();return;}
      if(NET.awaitingGuest){NET.awaitingGuest=false;hostStart(NET.hostDeck,m.deck);}
      return;
    }
    if(m.t==="deck"){NET.guestDeck=m.deck;if(NET.awaitingRematch){NET.awaitingRematch=false;hostStart(NET.hostDeck,m.deck);}return;}
    if(m.t==="answer"){const f=NET.asks.get(m.id);if(f){NET.asks.delete(m.id);f(m.v);}return;}
    if(m.t==="cmd"){onGuestCmd(m.cmd);return;}
  } else {
    if(m.t==="state"){guestApply(m.g);return;}
    if(m.t==="ask"){guestHandleAsk(m.id,m.q);return;}
    if(m.t==="pickdeck"){showNetLobby("guestRematch");return;}
    if(m.t==="info"){toast(m.text);return;}
  }
}
const pickRandomDeck=()=>{const ks=Object.keys(DECKS).filter(k=>!DECKS[k].aiOnly&&k!=="train");return ks[Math.floor(Math.random()*ks.length)];};
function hostStart(hk,gk){
  hk=hk==="random"?pickRandomDeck():hk; gk=gk==="random"||!DECKS[gk]||DECKS[gk].aiOnly?pickRandomDeck():gk;
  NET.on=true; APP_RUNTIME.history.reset(false);
  closeModal(); newGame(hk,gk);
  netSend({t:"info",text:`Partie lancée : tu joues ${DECKS[gk].title}, ton ami joue ${DECKS[hk].title}.`});
  syncNow();
}

// ---------- Salon (créer / rejoindre) ----------
function deckButtons(sel,attr){
  return Object.entries(DECKS).filter(([k,d])=>!d.aiOnly&&k!=="train").map(([k,d])=>`<button class="oppcard ${k===sel?"on":""}" ${attr}="${k}"><b>${d.title}</b><span>${d.style}</span></button>`).join("")
   +`<button class="oppcard ${sel==="random"?"on":""}" ${attr}="random"><b>Aléatoire</b><span>Tiré au sort au lancement.</span></button>`;
}
function newCode(){const a="abcdefghjkmnpqrstuvwxyz23456789";let c="";for(let i=0;i<5;i++)c+=a[Math.floor(Math.random()*a.length)];return c;}
function shareLink(code){return location.href.split("#")[0].split("?")[0]+"?partie="+code;}
function showNetLobby(mode,codeIn){
  let deck=NET.hostDeck||APP_RUNTIME.preferences.deck("P")||"kaisa";
  const draw_=()=>{
    if(mode==="guestRematch"){
      $("mbox").innerHTML=`<h2>Revanche</h2><p>Ton ami propose une revanche. Choisis ton deck :</p>${deckGridHTML("nd",deck,NET.moreDecks)}<div style="margin-top:10px"><button class="btn primary" id="ngo">Valider</button></div>${NET_HOME_BTN}`;
      $("ngo").onclick=()=>{netSend({t:"deck",deck});$("mbox").innerHTML=`<h2>Revanche</h2><p>En attente du lancement par ton ami…</p>${NET_HOME_BTN}`;};
    } else if(mode==="rematch"){
      $("mbox").innerHTML=`<h2>Revanche</h2><p>Choisis ton deck. Ton ami choisit le sien de son côté, la partie démarre dès qu'il a validé.</p>${deckGridHTML("nd",deck,NET.moreDecks)}<div style="margin-top:10px"><button class="btn primary" id="ngo">Valider</button></div>${NET_HOME_BTN}`;
      $("ngo").onclick=()=>{NET.hostDeck=deck;NET.awaitingRematch=true;$("mbox").innerHTML=`<h2>Revanche</h2><p>En attente du choix de ton ami…</p>${NET_HOME_BTN}`;};
    } else if(mode==="join"){
      $("mbox").innerHTML=`<h2>Rejoindre la partie de ton ami</h2>
       <p>Code de la partie : <input id="ncode" value="${codeIn||""}" maxlength="5" style="font:inherit;width:7em;text-transform:lowercase"></p>
       <h3>Ton deck</h3>${deckGridHTML("nd",deck,NET.moreDecks)}
       <div style="margin-top:10px;display:flex;gap:8px"><button class="btn primary" id="ngo">Rejoindre</button><button class="btn" id="nback">Retour</button></div><p class="sum" id="nstat"></p>`;
      $("ngo").onclick=()=>{const c=$("ncode").value.trim().toLowerCase();if(!/^[a-z0-9]{5}$/.test(c)){$("nstat").textContent="Le code fait 5 caractères.";return;}joinGame(c,deck);};
      $("nback").onclick=()=>showNetLobby("menu");
    } else if(mode==="bac"){
      $("mbox").innerHTML=`<h2>${tl("Bac à sable","Sandbox")}</h2><p>${tl("Tu joues les deux joueurs, chacun dans sa fenêtre, pour tester des interactions. Rien n'est envoyé sur internet.","You play both players, each in its own window, to test interactions. Nothing is sent over the internet.")}</p><h3>${tl("Deck du joueur 1 (cette fenêtre)","Player 1 deck (this window)")}</h3>${deckGridHTML("nd",deck,NET.moreDecks)}
       <div style="margin-top:10px;display:flex;gap:8px"><button class="btn primary" id="ngo">${tl("Lancer le bac à sable","Start the sandbox")}</button><button class="btn" id="nback">${tl("Retour","Back")}</button></div><p class="sum" id="nstat"></p>`;
      $("ngo").onclick=()=>createGame(deck);
      $("nback").onclick=()=>{NET.local=false;showNetLobby("menu");};
    } else if(mode==="create"){
      $("mbox").innerHTML=`<h2>Créer une partie en ligne</h2><h3>Ton deck</h3>${deckGridHTML("nd",deck,NET.moreDecks)}
       <div style="margin-top:10px;display:flex;gap:8px"><button class="btn primary" id="ngo">Créer et obtenir le lien</button><button class="btn" id="nback">Retour</button></div><p class="sum" id="nstat"></p>`;
      $("ngo").onclick=()=>createGame(deck);
      $("nback").onclick=()=>showNetLobby("menu");
    } else {
      $("mbox").innerHTML=`<h2>Jouer avec un ami</h2><p>Ton ami joue dans son propre navigateur, sur son ordinateur ou son téléphone. Vous êtes reliés directement, sans compte.</p>
       <div class="optlist"><button class="btn primary" id="ncreate">Créer une partie (je reçois un lien à envoyer)</button><button class="btn" id="njoin">J'ai un code : rejoindre</button><button class="btn" id="nbac">${tl("Bac à sable : jouer contre moi-même (2 fenêtres)","Sandbox: play against myself (2 windows)")}</button><button class="btn" id="nclose">Annuler</button></div>`;
      $("ncreate").onclick=()=>{mode="create";draw_();};
      $("njoin").onclick=()=>{mode="join";draw_();};
      $("nbac").onclick=()=>{NET.local=true;mode="bac";draw_();};
      $("nclose").onclick=closeModal;
    }
    document.querySelectorAll("[data-nd]").forEach(el=>el.onclick=()=>{deck=el.dataset.nd;const st=$("ncode")&&$("ncode").value;draw_();if(st&&$("ncode"))$("ncode").value=st;});
    document.querySelectorAll("[data-more=nd]").forEach(el=>el.onclick=()=>{NET.moreDecks=!NET.moreDecks;const st=$("ncode")&&$("ncode").value;draw_();if(st&&$("ncode"))$("ncode").value=st;});
  };
  openModal(""); $("mbox").dataset.lobby="1"; draw_();
}
async function createGame(deck){
  NET.role="host"; NET.hostDeck=deck; NET.code=newCode(); NET.awaitingGuest=true;
  const stat=t=>{if($("nstat"))$("nstat").innerHTML=t;};
  if(MOCK==="host"||MOCK==="guest"){NET.code="mock1";netAttach(mockConn());showWaiting();return;}
  if(NET.local){netAttach(localConn());showBacWaiting();openBacWindow();return;}
  stat("Connexion au serveur de mise en relation…");
  let ready=false,fails=0; const up=()=>{if(!ready){ready=true;showWaiting();}};
  const fail=()=>{if(++fails>=2&&!ready)stat("Impossible de se connecter en ligne. Vérifie ta connexion internet. Dans l'aperçu Claude, le mode en ligne ne marche pas : utilise la version site (le fichier hébergé).");};
  makeRelay(NET.code,"host").then(r=>{NET.relay=r;up();
    r.on("data",d=>{if(NET.conn!==r){if(NET.conn&&!NET.conn.relay){try{NET.conn.close();}catch(e){}}NET.conn=r;netBanner();}let m;try{m=JSON.parse(d);}catch(e){return;}netOnMessage(m);});
  }).catch(()=>fail());
  try{await loadPeer();}catch(e){fail();return;}
  const peer=new Peer(PEER_PREFIX+NET.code); NET.peer=peer;
  peer.on("open",()=>up());
  peer.on("connection",conn=>{conn.on("open",()=>{if(NET.conn&&NET.conn!==conn){try{NET.conn.close();}catch(e){}}netAttach(conn);});});
  peer.on("error",e=>{if(e&&e.type==="unavailable-id"){peer.destroy();if(NET.relay)NET.relay.close();NET.relay=null;createGame(deck);return;}console.warn("PeerJS",e);});
  peer.on("disconnected",()=>{try{peer.reconnect();}catch(e){}});
}
function showWaiting(){
  const link=shareLink(NET.code);
  $("mbox").innerHTML=`<h2>Partie créée</h2><p>Envoie ce lien à ton ami :</p>
   <p><input id="nlink" value="${link}" readonly style="font:inherit;width:100%"></p>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="ncopy">Copier le lien</button></div>
   <p>Ou donne-lui le code : <b style="font-size:1.4em;letter-spacing:.1em">${NET.code}</b></p>
   <p class="sum">En attente de ton ami… Garde cette page ouverte. La partie démarre dès qu'il a choisi son deck.</p>`;
  $("mbox").dataset.lobby="1";
  $("ncopy").onclick=()=>{const i=$("nlink");i.select();try{navigator.clipboard.writeText(i.value);}catch(e){document.execCommand("copy");}toast("Lien copié !");};
}
async function joinGame(code,deck){
  NET.role="guest"; NET.code=code; NET.on=true; setGameState(null);
  const stat=t=>{if($("nstat"))$("nstat").innerHTML=t;};
  if(MOCK==="host"||MOCK==="guest"){netAttach(mockConn());netSend({t:"hello",deck});stat("Connecté ! En attente du lancement…");return;}
  if(NET.local){netAttach(localConn());netSend({t:"hello",deck});stat(tl("Relié à la 1ʳᵉ fenêtre : la partie va démarrer…","Linked to the 1st window: the game is starting…"));return;}
  stat("Connexion…");
  let done=false; let peer=null; let timer=null;
  const useRelay=async()=>{
    if(done) return; done=true; clearTimeout(timer);
    stat("La connexion directe ne passe pas : connexion via le relais…");
    try{
      const r=await makeRelay(code,"guest");
      if(peer){try{peer.destroy();}catch(e){}}
      netAttach(r); netSend({t:"hello",deck});
      stat("Connecté via le relais ! La partie va démarrer…");
      setTimeout(()=>{if(!G)stat("Connecté au relais, mais pas de réponse de ton ami. Vérifie le code, et qu'il a bien gardé sa page ouverte.");},15000);
    }catch(e){stat("Impossible de se connecter, même via le relais. Vérifie le code et ta connexion internet.");}
  };
  if(MOCK==="relay"){useRelay();return;}
  try{await loadPeer();}catch(e){useRelay();return;}
  peer=new Peer(); NET.peer=peer;
  peer.on("open",()=>{
    const conn=peer.connect(PEER_PREFIX+code,{reliable:true});
    timer=setTimeout(useRelay,6000);
    conn.on("open",()=>{if(done){try{conn.close();}catch(e){}return;}done=true;clearTimeout(timer);netAttach(conn);netSend({t:"hello",deck});stat("Connecté ! La partie va démarrer…");});
  });
  peer.on("error",e=>{console.warn("PeerJS",e);useRelay();});
  setTimeout(()=>{if(!done&&!peer.open)useRelay();},8000);
}

// Bouton dans l'en-tête + ouverture directe par lien
(function(){
  const ng=$("newgame");
  if(ng&&!$("netplay")){const b=document.createElement("button");b.className="btn";b.id="netplay";b.textContent="Jouer avec un ami";ng.after(b);
    b.onclick=()=>{if(NET.on){toast("Tu es déjà dans une partie en ligne. Recharge la page pour en quitter.");return;}if(G&&G.active==="O"&&G.phase==="action"&&!G.over){toast("Attends la fin du tour adverse.");return;}showNetLobby("menu");};}
  const q=new URLSearchParams(location.search), code=q.get("partie");
  if(code&&!MOCK) setTimeout(()=>showNetLobby("join",code.toLowerCase()),50);
  const bac=q.get("bac");
  if(bac&&!MOCK) setTimeout(()=>{NET.local=true;showNetLobby("join",bac.toLowerCase());if($("ncode"))$("ncode").readOnly=true;const h=$("mbox").querySelector("h2");if(h)h.textContent=tl("Bac à sable : joueur 2","Sandbox: player 2");},50);
})();
(function(){
   VIEW.layer("openModal",{id:"net:421",order:10,file:"legacy/net.js",note:""},_open=>function(h){delete $("mbox").dataset.lobby;_open(h);});
  $("endturn").onclick=()=>playerEndTurn();
  const ng=$("newgame"); const old=ng.onclick;
  ng.onclick=()=>{if(NET.on){toast(NET.role==="host"?"Partie en ligne : utilise « Revanche » à la fin de la partie, ou recharge la page pour quitter.":"Partie en ligne : c'est ton ami (l'hôte) qui lance les revanches.");return;}old&&old();};
})();
