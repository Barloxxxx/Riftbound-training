// =====================================================================
// En ligne : déblocage automatique, tirage au sort des champs, BO3
// =====================================================================
(function(){
  if(typeof NET==="undefined"||typeof netSend!=="function")return;
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const host=()=>NET.on&&NET.role==="host";
  const guest=()=>NET.on&&NET.role==="guest";

  // ---------- Tirage au sort : un des deux champs est tiré, son propriétaire choisit qui commence ----------
  function tossUI(B,win,mode){
    return new Promise(res=>{
      const bi=k=>{try{const u=imgURL(BF_IMG[k]);return u&&!IMG_FAIL.has(u)?u:null;}catch(e){return null;}};
      const tile=(b,i)=>`<div class="tossbf ${b.owner==="P"?"me":"op"}" id="tb${i}"><div class="tbin"><div class="tbface">${bi(b.key)?`<img src="${bi(b.key)}" alt="" onerror="this.remove()">`:""}<b>${E(b.name)}</b><span>${b.owner==="P"?"Ton champ":"Champ de ton ami"}</span></div><div class="tbback"><span>Riftbound</span></div></div></div>`;
      openModal(`<div class="tossbox"><h2>Qui commence ?</h2><p class="sum">On mélange vos deux champs de bataille et on en tire un. Son propriétaire choisit qui commence.</p>
        <div class="tossarea" id="tossarea">${B.map(tile).join("")}</div><div id="tossres" class="tossres"><span class="sum">On mélange…</span></div></div>`);
      $("mbox").classList.add("wide");
      const a=$("tb0"),b=$("tb1");let sw=false;const T=[];const later=(ms,f)=>T.push(setTimeout(f,ms));
      const finish=()=>{T.forEach(clearTimeout);if(!$("tossres"))return res(mode==="me"?"me":null);
        const wEl=win===0?a:b,lEl=win===0?b:a;a.classList.add("flip");b.classList.add("flip");
        setTimeout(()=>{wEl.classList.remove("flip");wEl.classList.add("won");lEl.classList.add("lost");},180);
        const w=B[win];try{SND.play("conquer");}catch(e){}
        if(mode==="me"){
          $("tossres").innerHTML=`<p><b>${E(w.name)}</b> est tiré : c'est ton champ, <b>à toi de choisir !</b></p>
            <div class="b3row"><button class="btn primary" id="tossme">Je commence</button><button class="btn" id="tossop">Je laisse commencer mon ami</button></div>
            <p class="sum">Commencer donne l'initiative ; jouer en second donne 3 runes au premier tour au lieu de 2.</p>`;
          $("tossme").onclick=()=>{closeModal();res("me");};$("tossop").onclick=()=>{closeModal();res("them");};
        }else{
          $("tossres").innerHTML=`<p><b>${E(w.name)}</b> est tiré : c'est le champ de ton ami. <b>Il choisit qui commence…</b></p>`;res(null);
        }};
      later(600,()=>{a.classList.add("flip");b.classList.add("flip");try{SND.play("pickup");}catch(e){}});
      for(let i=0;i<6;i++)later(1100+i*300,()=>{sw=!sw;const ar=$("tossarea");if(ar)ar.classList.toggle("sw",sw);try{SND.play("draw");}catch(e){}});
      later(1100+6*300+200,()=>{const wEl=win===0?a:b;wEl.classList.add("pick");});
      later(1100+6*300+800,finish);
    });
  }
  async function netToss(){
    const win=Math.random()<.5?0:1;
    const B=G.bfs.map(b=>({key:b.key,name:b.name,owner:b.owner}));
    const BG=B.map(b=>({...b,owner:swapSide(b.owner)}));
    let first;
    if(B[win].owner==="P"){
      netSend({t:"toss",B:BG,win});
      first=(await tossUI(B,win,"me"))==="them"?"O":"P";
      netSend({t:"info",text:first==="O"?"Ton ami te laisse commencer.":"Ton ami choisit de commencer."});
    }else{
      tossUI(B,win,"them");
      const v=await askRemote({kind:"toss",B:BG,win});
      first=v==="them"?"P":"O";
      closeModal();toast(first==="P"?"Ton ami te laisse commencer.":"Ton ami choisit de commencer.");
    }
    if(!G||G.over)return;
    G.first=first;G.active=first;
    log(`Tirage au sort : ${B[win].name} est tiré, ${B[win].owner==="P"?"tu choisis":"l'adversaire choisit"}. ${first==="P"?"Tu commences.":"L'adversaire commence."}`);
    render();showMulligan();
  }
  if(typeof showToss==="function"){
    VIEW.layer("showToss",{id:"netfix:58",order:10,file:"legacy/netfix.js",note:""},_st=>function(){if(host()&&G&&!G.forcedFirst&&G.P.deckKey!=="train"){netToss().catch(e=>{console.error(e);showMulligan();});return;}return _st.apply(this,arguments);});}

  // ---------- Côté ami : une demande ne reste jamais sans réponse ----------
  NET.gAsk=null;NET.gDone=new Map();
  
  VIEW.layer("guestHandleAsk",{id:"netfix:63",order:10,file:"legacy/netfix.js",note:""},_gha=>function(id,q){
    if(NET.gDone.has(id)){netSend({t:"answer",id,v:NET.gDone.get(id)});return;}
    if(NET.gAsk&&NET.gAsk.id===id){if(!askVisible())reshow();return;}
    NET.gAsk={id,q};
    if(q&&q.kind==="toss"){NET.askQ=NET.askQ.then(()=>tossUI(q.B,q.win,"me")).then(v=>guestAnswer(id,v||"me"));return;}
    return _gha(id,q);
  });
  
  VIEW.layer("guestAnswer",{id:"netfix:71",order:10,file:"legacy/netfix.js",note:""},_gan=>function(id,v){if(NET.gDone.has(id))return;NET.gDone.set(id,v);if(NET.gDone.size>300)NET.gDone.delete(NET.gDone.keys().next().value);if(NET.gAsk&&NET.gAsk.id===id)NET.gAsk=null;return _gan(id,v);});
  
  VIEW.layer("guestAct",{id:"netfix:73",order:10,file:"legacy/netfix.js",note:""},_gact=>function(cmd){const w=NET.window;const r=_gact(cmd);if(w!=null&&NET.window==null){NET.gDone.set(w,cmd);if(NET.gAsk&&NET.gAsk.id===w)NET.gAsk=null;}return r;});
  function askVisible(){
    const a=NET.gAsk;if(!a)return true;const k=a.q&&a.q.kind;const shown=$("modal").classList.contains("show");
    if(k==="window")return NET.window===a.id;
    if(k==="unit"||k==="bf")return !!(G&&G.choose);
    if(k==="pay")return !!(G&&G.pay)&&shown;
    return shown; // main de départ, choix, tirage : une fenêtre doit être ouverte
  }
  function reshow(){const a=NET.gAsk;if(!a)return;NET.gAsk=null;NET.askQ=Promise.resolve();
    if(a.q.kind==="window"){NET.window=a.id;render();return;}
    if(G){G.choose=null;G.pay=null;}
    guestHandleAsk(a.id,a.q);}
  function unstick(manual){
    if(guest()){if(NET.gAsk&&!askVisible())reshow();netSend({t:"resync"});}
    else if(host()){syncNow(true);NET.pending.forEach((q,id)=>netSend({t:"ask",id,q}));}
    if(manual)toast("Connexion relancée : si une action t'attend, elle va s'afficher.");
  }
  let miss=0,idle=0;
  setInterval(()=>{
    if(!NET.on||!NET.conn)return;
    if(guest()){
      if(NET.gAsk){idle=0;if(!askVisible()){if(++miss>=2){miss=0;reshow();}}else miss=0;return;}
      miss=0;const bar=$("netbar");
      if(G&&!G.over&&bar&&bar.classList.contains("them")){if(++idle>=4){idle=0;netSend({t:"resync"});}}else idle=0;
    }
  },3000);
  setInterval(()=>{if(NET.on&&G)try{netBanner();}catch(e){}},2500);

  // ---------- BO3 ----------
  let FMT=(()=>{try{return APP_RUNTIME.storage.getItem("rb_netfmt")||"bo1";}catch(e){return "bo1";}})();
  NET.match=null;NET.matchG=null;
  const sendMatch=()=>{const M=NET.match;if(!M)return netSend({t:"match",m:null});netSend({t:"match",m:{n:M.n,me:M.wO,them:M.wP,over:M.over,draws:M.draws}});};
  // nouvelle partie (revanche, manche suivante) : on oublie tout ce qui restait en attente de la partie précédente
  function netResetPending(){
    try{NET.pending.clear();NET.asks.clear();}catch(e){}
    NET.waiting=false;NET.turnEnd=null;NET.window=null;NET.gAsk=null;NET.askQ=Promise.resolve();NET.queue=Promise.resolve();
  }
  window.netResetPending=netResetPending;
  
  VIEW.layer("hostStart",{id:"netfix:112",order:10,file:"legacy/netfix.js",note:""},_hs=>function(hk,gk){
    netResetPending();netSend({t:"reset"});
    const next=NET._next;NET._next=false;
    if(!next)NET.match=(NET.mm?"bo1":FMT)==="bo3"?{n:1,wP:0,wO:0,draws:0,usedP:[],usedO:[],over:false,hk:null,gk:null,counted:null}:null;
    const r=_hs.apply(this,arguments);
    const M=NET.match;
    if(M&&G){M.hk=G.P.deckKey;M.gk=G.O.deckKey;M.usedP.push(G.bfs[0].key);M.usedO.push(G.bfs[1].key);M.gid=G.gid||Date.now();
      netSend({t:"info",text:`BO3 · manche ${M.n} (${M.wO}-${M.wP})`});}
    sendMatch();netBanner();
    return r;});
  async function nextGame(){
    const M=NET.match;if(!M||M.over)return;
    const loser=M.last==="P"?"O":M.last==="O"?"P":(Math.random()<.5?"P":"O");
    let first;
    if(loser==="P"){
      first=await pickOptionP(`Manche ${M.n+1}`,M.last?"Tu as perdu la manche précédente : tu choisis qui commence.":"Égalité : tu choisis qui commence.",[{label:"Je commence",value:"P"},{label:"Je laisse commencer mon ami",value:"O"}]);
    }else{
      openModal(`<h2>Manche ${M.n+1}</h2><p>Ton ami a perdu la manche précédente : il choisit qui commence…</p>`);
      const i=await askRemote({kind:"opt",title:`Manche ${M.n+1}`,body:"Tu as perdu la manche précédente : tu choisis qui commence.",options:["Je commence","Je laisse commencer mon ami"]});
      first=i===1?"P":"O";
    }
    const pick=(list,used,not)=>{let l=list.filter(b=>!used.includes(b)&&b!==not);if(!l.length)l=list.filter(b=>b!==not);if(!l.length)l=list;return l[Math.floor(Math.random()*l.length)];};
    const pb=pick(DECKS[M.hk].bfs,M.usedP),ob=pick(DECKS[M.gk].bfs,M.usedO,pb);
    M.n++;window.NG_FORCE={first,pb,ob};NET._next=true;hostStart(M.hk,M.gk);
  }
  const scoreHTML=(me,them,n,over)=>`<div class="nbo3"><b>BO3</b> · ${over?"match terminé":`après la manche ${n}`} · <span>toi <b>${me}</b> – <b>${them}</b> ton ami</span></div>`;
  
  VIEW.layer("netEndModal",{id:"netfix:139",order:20,file:"legacy/netfix.js",note:""},_nem=>function(){
    const r=_nem.apply(this,arguments);
    try{
      const box=$("mbox"),h2=box.querySelector("h2");
      if(host()&&NET.match){const M=NET.match;
        if(M.counted!==M.gid){M.counted=M.gid;M.last=G.winner==="P"||G.winner==="O"?G.winner:null;if(G.winner==="P")M.wP++;else if(G.winner==="O")M.wO++;else M.draws++;
          M.over=M.wP>=2||M.wO>=2||M.n>=5;sendMatch();}
        if(h2)h2.insertAdjacentHTML("afterend",scoreHTML(M.wP,M.wO,M.n,M.over)+(M.over?`<p class="nbo3r">${M.wP>M.wO?"Tu remportes le match !":M.wO>M.wP?"Ton ami remporte le match.":"Match nul."}</p>`:""));
        if(!M.over){["rematch","rematch2"].forEach(id=>{const b=$(id);if(b)b.remove();});
          const row=box.querySelector("#netclose");if(row){const b=document.createElement("button");b.className="btn primary";b.id="nbo3next";b.textContent=`Manche ${M.n+1}`;b.onclick=()=>{closeModal();nextGame().catch(e=>console.error(e));};row.before(b);}}
      }else if(guest()&&NET.matchG){const m=NET.matchG;
        if(h2)h2.insertAdjacentHTML("afterend",scoreHTML(m.me,m.them,m.n,m.over)+(m.over?`<p class="nbo3r">${m.me>m.them?"Tu remportes le match !":m.them>m.me?"Ton ami remporte le match.":"Match nul."}</p>`:`<p class="sum">Ton ami lance la manche ${m.n+1}. Le perdant de cette manche choisit qui commence.</p>`));}
    }catch(e){console.warn(e);}
    return r;});

  // ---------- Messages ----------
  
  VIEW.layer("netOnMessage",{id:"netfix:156",order:50,file:"legacy/netfix.js",note:""},_nm=>function(m){
    if(m&&typeof m==="object"){
      if(NET.role==="host"&&m.t==="resync"){syncNow(true);NET.pending.forEach((q,id)=>netSend({t:"ask",id,q}));return;}
      if(NET.role!=="host"){
        if(m.t==="reset"){netResetPending();if(G){G.choose=null;G.pay=null;}return;}
        if(m.t==="toss"){tossUI(m.B,m.win,"them");return;}
        if(m.t==="match"){NET.matchG=m.m;netBanner();
          if(m.m&&G&&G.over&&$("modal").classList.contains("show")&&!$("mbox").querySelector(".nbo3")){const h2=$("mbox").querySelector("h2");if(h2)h2.insertAdjacentHTML("afterend",scoreHTML(m.m.me,m.m.them,m.m.n,m.m.over));}
          return;}
      }
    }
    return _nm.apply(this,arguments);
  });

  // ---------- Bandeau : manche en cours + bouton Débloquer ----------
  
  VIEW.layer("netBanner",{id:"netfix:172",order:10,file:"legacy/netfix.js",note:""},_nb=>function(){
    const r=_nb.apply(this,arguments);
    const el=$("netbar");if(!el||!NET.on)return r;
    // une fenêtre attend ta réponse (main de départ, tirage, choix, paiement) : c'est à toi
    const box=$("mbox");const need=$("modal").classList.contains("show")&&box&&box.querySelector("#mok,#tossme,[data-opt]:not([disabled]),#payOk");
    if(need&&NET.conn&&!(G&&G.over)){el.className="me";const what=box.querySelector("#mok")?"choisis ta main de départ":box.querySelector("#tossme")?"choisis qui commence":box.querySelector("#payOk")?"paie la carte":"fais ton choix";
      el.innerHTML=`Partie en ligne · code <b>${E(NET.code||"")}</b> · <b>À toi : ${what}</b>`;}
    const m=host()?NET.match&&{n:NET.match.n,me:NET.match.wP,them:NET.match.wO}:NET.matchG;
    if(m)el.insertAdjacentHTML("beforeend",` · BO3 manche ${m.n} (${m.me}-${m.them})`);
    const them=el.classList.contains("them")&&!(G&&G.over);
    if(them&&!NET._themT)NET._themT=Date.now();if(!them)NET._themT=0;
    if(them&&Date.now()-NET._themT>10000)el.insertAdjacentHTML("beforeend",` <button class="nbunst" type="button">Débloquer</button>`);
    return r;});
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".nbunst")){e.stopPropagation();unstick(true);}},true);

  // ---------- Salon : choix BO1 / BO3 ----------
  function fmtHTML(){return `<div id="nfmt"><h3>Format</h3><div class="nfmt"><button class="btn ${FMT==="bo1"?"primary":""}" data-nfmt="bo1">1 partie (BO1)</button><button class="btn ${FMT==="bo3"?"primary":""}" data-nfmt="bo3">Match en 2 manches gagnantes (BO3)</button></div>
    <p class="sum">${FMT==="bo3"?"Mêmes decks pour tout le match, un champ de bataille différent à chaque manche, et le perdant d'une manche choisit qui commence la suivante.":"Une seule partie."}</p></div>`;}
  function injectFmt(){const box=$("mbox");if(!box||!$("modal").classList.contains("show"))return;
    const h=box.querySelector("h2");const ok=h&&/Créer une partie en ligne|^Revanche/.test(h.textContent)&&$("ngo")&&NET.role!=="guest";
    if(!ok||$("nfmt"))return;
    const btn=$("ngo").parentElement;btn.insertAdjacentHTML("beforebegin",fmtHTML());
    box.querySelectorAll("[data-nfmt]").forEach(b=>b.onclick=()=>{FMT=b.dataset.nfmt;try{APP_RUNTIME.storage.setItem("rb_netfmt",FMT);}catch(e){}const f=$("nfmt");if(f)f.remove();injectFmt();});}
  new MutationObserver(()=>{try{injectFmt();}catch(e){}try{if(NET.on)netBanner();}catch(e){}}).observe($("mbox"),{childList:true,subtree:false});
  new MutationObserver(()=>{try{if(NET.on)netBanner();}catch(e){}}).observe($("modal"),{attributes:true,attributeFilter:["class"]});

  const st=document.createElement("style");st.textContent=`
.nbo3{margin:6px 0 10px;padding:8px 12px;border-radius:10px;background:#e8c67418;border:1px solid #e8c67455;font-size:14px}.nbo3 b{color:#e8c674}
.nbo3r{font-weight:700;font-size:15px}
.nfmt{display:flex;gap:8px;flex-wrap:wrap}
.nbunst{margin-left:6px;font:inherit;font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid #e8c67488;background:#e8c67422;color:#f0d38a;cursor:pointer}
#netbar{left:12px!important;right:auto!important;transform:none!important;max-width:min(560px,calc(100vw - 24px))}
body.marena #netbar{bottom:auto;top:calc(env(safe-area-inset-top) + 50px);left:8px!important;right:auto!important;transform:none;font-size:11px;padding:4px 10px;text-align:left;opacity:.95}
body.marena #netbar.them{opacity:.9}`;
  document.head.appendChild(st);
})();
// côté ami : si l'état reçu est celui d'une nouvelle partie, on oublie les choix en attente de l'ancienne
(function(){if(typeof guestApply!=="function")return;
  VIEW.layer("guestApply",{id:"netfix:210",order:40,file:"legacy/netfix.js",note:""},_ga=>function(t){const prev=G&&G.gid;const r=_ga.apply(this,arguments);
    try{if(prev&&G&&G.gid&&G.gid!==prev){G.choose=null;G.pay=null;if(window.netResetPending)netResetPending();render();}}catch(e){}return r;});})();
// Revanche avec d'autres decks : peu importe qui valide son deck en premier
(function(){
  const _ns=netSend;netSend=function(o){if(o&&o.t==="pickdeck"){NET.pickT=Date.now();NET.rmDeck=null;}return _ns.apply(this,arguments);};
  VIEW.layer("netOnMessage",{id:"netfix:215",order:60,file:"legacy/netfix.js",note:""},_nm2=>function(m){if(m&&m.t==="deck"&&NET.role==="host"){NET.rmDeck=m.deck;NET.rmT=Date.now();}return _nm2.apply(this,arguments);});
  setInterval(()=>{try{if(NET.role==="host"&&NET.awaitingRematch&&NET.rmDeck&&NET.rmT>=(NET.pickT||0)&&NET.hostDeck){NET.awaitingRematch=false;const d=NET.rmDeck;NET.rmDeck=null;hostStart(NET.hostDeck,d);}}catch(e){console.warn(e);}},400);
})();
