// =====================================================================
// Partie quittée par erreur : sauvegarde automatique + reprise.
// Contre le bot : la partie est sauvegardée à chaque moment calme de ton tour.
// En ligne (hôte) : la partie est sauvegardée aussi, et l'hôte peut la rouvrir avec le même code.
// En ligne (ami) : on retient le code pour rejoindre à nouveau en un clic.
// Si l'autre joueur ne revient pas au bout de 3 minutes, on propose d'arrêter la partie.
// =====================================================================
(function(){
  const KEY="rb_save",KEYR="rb_save_rep",KEYG="rb_guestgame";
  const LS={get:k=>{try{return JSON.parse(APP_RUNTIME.storage.getItem(k)||"null");}catch(e){return null;}},set:(k,v)=>{try{APP_RUNTIME.storage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}},del:k=>{try{APP_RUNTIME.storage.removeItem(k);}catch(e){}}};
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const special=()=>!G||!G.P||G.puzzle||G.cbdemo||G.tuto||G.lesson||(typeof TUL!=="undefined"&&TUL)||G.P.deckKey==="train"||G.O.deckKey==="train";
  function calm(){
    if(!G||G.over||special()||G.phase!=="action"||G.combat||G.choose||G.pay||G.busy)return false;
    if(typeof SIM!=="undefined"&&SIM)return false;
    if(NET.on){
      if(NET.role!=="host")return false;
      if(NET.pending.size||NET.waiting)return false;
      return G.active==="P"?G.prio==="P":(G.prio==="O"&&!!NET.turnEnd);
    }
    return G.active==="P"&&G.prio==="P";
  }
  let tm=null,lastRepTurn=-1;
  function save(){
    tm=null;
    if(!G)return;
    if(G.over){clear();return;}
    if(!calm())return;
    const data={v:1,t:Date.now(),uidc:APP_RUNTIME.state.ids.value(),g:ser({...G,sel:new Set(),choose:null,pay:null,busy:false}),lvl:typeof AI_LEVEL!=="undefined"?AI_LEVEL:2,
      pers:typeof AI_PERS!=="undefined"?AI_PERS:null,match:typeof MATCH!=="undefined"&&MATCH?MATCH:null,
      online:NET.on?{code:NET.code}:null,p:G.P.deckKey,o:G.O.deckKey,turn:Math.max(1,Math.ceil(G.turnNo/2)),score:[G.P.score,G.O.score]};
    if(!LS.set(KEY,data))return;
    if(typeof REPLAY!=="undefined"&&REPLAY&&G.turnNo!==lastRepTurn){lastRepTurn=G.turnNo;LS.set(KEYR,{gid:G.gid||"",meta:REPLAY.meta,snaps:REPLAY.snaps.slice(-1500),flags:REPLAY.flags,prev:REPLAY.prev});}
  }
  function clear(){LS.del(KEY);LS.del(KEYR);}
  window.rbClearSave=clear;
  
  VIEW.layer("render",{id:"resume:38",order:370,file:"legacy/resume.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{if(!tm)tm=setTimeout(save,500);}catch(e){}return r;});
  // une nouvelle partie remplace l'ancienne sauvegarde
  VIEW.layer("newGame",{id:"resume:40",order:130,file:"legacy/resume.js",note:"une nouvelle partie remplace l'ancienne sauvegarde"},_ng=>function(){clear();return _ng.apply(this,arguments);});
  addEventListener("pagehide",()=>{try{save();}catch(e){}});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)try{save();}catch(e){}});

  // ---------- Reprise ----------
  function resume(S){
    try{
      setGameState(deser(S.g));G.sel=new Set();G.choose=null;G.pay=null;G.busy=false;G.shownEnd=false;
      let mx=0;const all=[...G.P.base,...G.O.base];G.bfs.forEach(b=>all.push(...b.units));all.forEach(u=>{if(u.uid>mx)mx=u.uid;});APP_RUNTIME.state.ids.ensureAtLeast(Math.max(S.uidc||0,mx+1));
      if(S.lvl!=null&&typeof setAILevel==="function")AI_LEVEL=S.lvl;
      if(S.pers&&typeof AI_PERS!=="undefined")AI_PERS=S.pers;
      if(S.match&&typeof MATCH!=="undefined")MATCH=S.match;
      const rp=LS.get(KEYR);if(rp&&typeof REPLAY!=="undefined"){REPLAY={meta:rp.meta,snaps:rp.snaps||[],flags:rp.flags||{},prev:rp.prev||null};}
      APP_RUNTIME.history.reset(false);
    }catch(e){console.error(e);toast("Impossible de reprendre cette partie.");clear();return;}
    if(typeof hideHome==="function")hideHome();closeModal();
    if(S.online){hostListen(S.online.code);}
    else{NET.on=false;}
    render();
    try{log("Partie reprise.","S");}catch(e){}
    toast(S.online?"Partie reprise : ton ami doit rouvrir le lien.":"Partie reprise là où tu l'avais laissée.");
    if(S.online&&G.active==="O"&&typeof remoteTurn==="function")remoteTurn().catch(e=>console.error(e));
  }
  function hostListen(code){
    NET.role="host";NET.code=code;NET.on=true;NET.awaitingGuest=false;NET.hostDeck=G.P.deckKey;NET.pending=new Map();NET.asks=new Map();NET.waiting=false;NET.conn=null;
    const MOCK_=new URLSearchParams(location.search).get("mock");
    if(MOCK_){netAttach(mockConn());}
    else{
      makeRelay(code,"host").then(r=>{NET.relay=r;r.on("data",d=>{if(NET.conn!==r){if(NET.conn&&!NET.conn.relay){try{NET.conn.close();}catch(e){}}NET.conn=r;netBanner();}let m;try{m=JSON.parse(d);}catch(e){return;}netOnMessage(m);});}).catch(()=>toast("Relais injoignable : vérifie ta connexion."));
      let tries=0;const mk=async()=>{try{await loadPeer();}catch(e){return;}const peer=new Peer(PEER_PREFIX+code);NET.peer=peer;
        peer.on("connection",conn=>{conn.on("open",()=>{if(NET.conn&&NET.conn!==conn){try{NET.conn.close();}catch(e){}}netAttach(conn);});});
        peer.on("error",e=>{if(e&&e.type==="unavailable-id"&&tries++<8){try{peer.destroy();}catch(x){}setTimeout(mk,5000);}});
        peer.on("disconnected",()=>{try{peer.reconnect();}catch(e){}});};
      mk();
    }
    const link=shareLink(code);
    setTimeout(()=>{openModal(`<h2>Partie en ligne reprise</h2><p>Demande à ton ami de <b>rouvrir le lien</b> (ou de recharger sa page) et de rejoindre avec le code <b style="letter-spacing:.1em">${E(code)}</b>. La partie reprend dès qu'il revient.</p>
      <p><input id="rslink" value="${E(link)}" readonly style="font:inherit;width:100%"></p><div class="b3row"><button class="btn primary" id="rscopy">Copier le lien</button><button class="btn" id="rsok">OK</button></div>`);
      $("rscopy").onclick=()=>{const i=$("rslink");i.select();try{navigator.clipboard.writeText(i.value);}catch(e){document.execCommand("copy");}toast("Lien copié !");};
      $("rsok").onclick=closeModal;},300);
  }
  // l'ami revient : on ferme la fenêtre d'attente
  
  VIEW.layer("netOnMessage",{id:"resume:83",order:70,file:"legacy/resume.js",note:""},_nm=>function(m){const r=_nm.apply(this,arguments);try{if(m&&m.t==="hello"&&NET.role==="host"&&G&&!G.over&&$("rslink")){closeModal();toast("Ton ami est revenu : la partie reprend !");}}catch(e){}return r;});

  // côté ami : on retient la partie en ligne en cours
  setInterval(()=>{try{
    if(NET.on&&NET.role==="guest"&&G&&!G.over&&NET.code)LS.set(KEYG,{code:NET.code,t:Date.now(),p:G.P.deckKey,o:G.O.deckKey,turn:Math.max(1,Math.ceil(G.turnNo/2)),score:[G.P.score,G.O.score]});
    else if(NET.role==="guest"&&G&&G.over)LS.del(KEYG);
  }catch(e){}},4000);

  function offer(){
    const q=new URLSearchParams(location.search);
    if(G||q.get("partie")||q.get("rejeu")||q.get("regarder"))return;
    const S=LS.get(KEY),GG=LS.get(KEYG);const fresh=x=>x&&Date.now()-(x.t||0)<3*86400000;
    const ttl=k=>(DECKS[k]&&DECKS[k].title)||k;
    if(fresh(S)){
      openModal(`<h2>Reprendre ta partie ?</h2><p>Tu as quitté une partie ${S.online?"en ligne ":""}sans la finir : <b>${E(ttl(S.p))}</b> contre <b>${E(ttl(S.o))}</b> · tour ${S.turn} · score ${S.score[0]}-${S.score[1]}.</p>
        ${S.online?`<p class="sum">Partie en ligne : tu es l'hôte. Ton ami devra rouvrir le lien pour revenir.</p>`:""}
        <div class="b3row"><button class="btn primary" id="rsgo">Reprendre la partie</button><button class="btn" id="rsno">Abandonner cette partie</button></div>`);
      $("rsgo").onclick=()=>resume(S);
      $("rsno").onclick=()=>{clear();closeModal();toast("Partie abandonnée.");};
      return;
    }
    if(fresh(GG)&&Date.now()-GG.t<3600000){
      openModal(`<h2>Revenir dans la partie en ligne ?</h2><p>Tu as quitté la partie de ton ami : <b>${E(ttl(GG.p))}</b> contre <b>${E(ttl(GG.o))}</b> · tour ${GG.turn} · score ${GG.score[0]}-${GG.score[1]}.</p>
        <p class="sum">Si ton ami a encore la partie ouverte, tu reviens exactement où vous en étiez.</p>
        <div class="b3row"><button class="btn primary" id="rsgo">Rejoindre (code ${E(GG.code)})</button><button class="btn" id="rsno">Non merci</button></div>`);
      $("rsgo").onclick=()=>{closeModal();showNetLobby("join",GG.code);const d=document.querySelector(`[data-nd="${GG.p}"]`);if(d)d.click();if($("ncode"))$("ncode").value=GG.code;};
      $("rsno").onclick=()=>{LS.del(KEYG);closeModal();};
    }
  }
  setTimeout(offer,1500);
  // bouton sur l'accueil
  if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"resume:114",order:60,file:"legacy/resume.js",note:"bouton sur l'accueil"},_dh=>function(){const r=_dh.apply(this,arguments);try{
    const S=LS.get(KEY);if(!G&&S&&Date.now()-(S.t||0)<3*86400000){const grid=document.querySelector("#home .hgrid");if(grid&&!$("hresume2")){const b=document.createElement("button");b.className="hcardx big";b.id="hresume2";
      b.innerHTML=`<b>Reprendre ta partie</b><span>${E((DECKS[S.p]||{}).title||S.p)} contre ${E((DECKS[S.o]||{}).title||S.o)} · tour ${S.turn} · ${S.score[0]}-${S.score[1]}</span>`;b.onclick=()=>resume(S);grid.prepend(b);}}
  }catch(e){}return r;});}

  // ---------- L'autre joueur ne revient pas ----------
  let lostT=0,asked=false;
  setInterval(()=>{
    if(!NET.on||!G||G.over){lostT=0;asked=false;return;}
    if(NET.conn){lostT=0;asked=false;return;}
    if(!lostT){lostT=Date.now();return;}
    if(asked||Date.now()-lostT<180000)return;
    asked=true;
    if(NET.role==="host"){
      openModal(`<h2>Ton ami n'est pas revenu</h2><p>Il est déconnecté depuis 3 minutes.</p><div class="b3row"><button class="btn primary" id="lwin">Gagner par abandon</button><button class="btn" id="lwait">Attendre encore</button></div>`);
      $("lwin").onclick=()=>{closeModal();G.over=true;G.winner="P";G.abandoned=true;try{log("Ton ami ne revient pas : victoire par abandon.","S");}catch(e){}render();};
    }else{
      openModal(`<h2>Ton ami (l'hôte) n'est pas revenu</h2><p>La partie tourne chez lui : sans lui, elle ne peut pas continuer. Il pourra la reprendre plus tard et te renvoyer le lien.</p><div class="b3row"><button class="btn primary" id="lwin">Quitter la partie</button><button class="btn" id="lwait">Attendre encore</button></div>`);
      $("lwin").onclick=()=>{closeModal();LS.del(KEYG);NET.on=false;setGameState(null);if(typeof showHome==="function")showHome();};
    }
    $("lwait").onclick=()=>{closeModal();lostT=Date.now();asked=false;};
  },10000);
})();
