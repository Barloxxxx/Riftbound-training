// =====================================================================
// Classement entre amis : victoires en ligne, points contre le bot,
// puzzles résolus, matchs BO3. Chaque joueur publie sa fiche (retenue)
// sur le relais ; ses amis la lisent pour construire le classement.
// =====================================================================
const AI_PTS={1:1,2:2,3:4,4:6};
let LADDER_TAB="online";
function ladderOf(p){
  p=p||profile();
  if(!p.ladder){ // initialisation à partir de l'historique existant
    const L={elo:1000,eloN:0,on:{w:0,l:0},ai:{pts:0,w:0,n:0,best:0},h2h:{}};
    for(const h of [...(p.history||[])].reverse()){
      if(h.mode==="ia"){L.ai.n++;if(h.win){L.ai.w++;L.ai.pts+=AI_PTS[h.lvl||2]||2;L.ai.best=Math.max(L.ai.best,h.lvl||2);}}
      else if(h.mode==="online"){h.win?L.on.w++:L.on.l++;}
    }
    p.ladder=L; saveProfile(p);
  }
  return p.ladder;
}
function myCard(){
  const p=profile(), L=ladderOf(p);
  let pz=0;try{pz=Object.keys(pzSolved()).length;}catch(e){}
  return {name:p.name,avatar:p.avatar,on:L.on,ai:L.ai,pz,bo3:p.bo3||{w:0,l:0},v:1,t:Date.now()};
}
function publishStats(){try{if(SOCIAL.client&&SOCIAL.ok)SOCIAL.client.publish(TOP("s/"+profile().id),JSON.stringify(myCard()),{retain:true,qos:1});}catch(e){}}
// --- Mise à jour après chaque partie

VIEW.layer("recordGame",{id:"ladder:28",order:20,file:"legacy/ladder.js",note:""},_recordGameLD=>function(){
  const before=profile(); const already=G&&before.recorded.includes(G.gid);
  const r=_recordGameLD.apply(this,arguments);
  try{
    if(already||!G) return r;
    const p=profile(), L=ladderOf(p), win=G.winner==="P";
    if(typeof NET!=="undefined"&&NET.on){
      win?L.on.w++:L.on.l++;
      if(NET.peerId){const hh=L.h2h[NET.peerId]||(L.h2h[NET.peerId]={w:0,l:0,name:""});win?hh.w++:hh.l++;hh.name=NET.peerName||hh.name;}
      const h=p.history[0]; if(h){h.oppId=NET.peerId||null;}
    } else if(!G.puzzle){
      L.ai.n++; if(win){const lv=typeof AI_LEVEL!=="undefined"?AI_LEVEL:2;L.ai.w++;L.ai.pts+=AI_PTS[lv]||2;L.ai.best=Math.max(L.ai.best,lv);}
    }
    saveProfile(p); publishStats();
  }catch(e){}
  return r;
});
// --- Échange des identifiants et des Elo en partie en ligne
const _netSendLD=netSend;
netSend=function(o){if(o&&(o.t==="hello"||o.t==="deck")){try{o={...o,pid:profile().id};}catch(e){}}return _netSendLD.call(this,o);};

VIEW.layer("netOnMessage",{id:"ladder:49",order:30,file:"legacy/ladder.js",note:""},_netMsgLD=>function(m){
  if(m&&m.pid){NET.peerId=String(m.pid).slice(0,12);}
  if(m&&m.t==="pid") return;
  if(m&&m.t==="hello"&&NET.role==="host") setTimeout(()=>{try{_netSendLD({t:"pid",pid:profile().id});}catch(e){}},80);
  return _netMsgLD.apply(this,arguments);
});
// --- Publication régulière (connexion au relais, puzzles, BO3…)
setInterval(publishStats,60000);
(function wait(){if(typeof SOCIAL!=="undefined"&&SOCIAL.client&&SOCIAL.ok){publishStats();return;}setTimeout(wait,3000);})();

// --- Affichage dans l'onglet Amis
function ladderHTML(){
  const p=profile(), me=myCard(), S=(typeof SOCIAL!=="undefined"&&SOCIAL.stats)||{}, L=ladderOf(p);
  const rows=[{id:p.id,me:true,name:p.name,c:me}];
  const missing=[];
  for(const f of p.friends){const c=S[f.id];const pr=SOCIAL.presence&&SOCIAL.presence[f.id];const name=f.nick||(c&&c.name)||(pr&&pr.name)||f.id;if(c)rows.push({id:f.id,name,c});else missing.push(name);}
  const TABS={online:["En ligne","Victoires en ligne contre tes amis.",r=>r.c.on.w*100-r.c.on.l,r=>`${r.c.on.w}`,r=>`${r.c.on.w}V – ${r.c.on.l}D`],
    ai:["Contre le bot","Points par victoire : Facile 1 · Normal 2 · Difficile 4 · Expert 6.",r=>r.c.ai.pts,r=>`${r.c.ai.pts} pts`,r=>`${r.c.ai.w}/${r.c.ai.n} victoires${r.c.ai.best?" · meilleur niveau battu : "+["","Facile","Normal","Difficile","Expert"][r.c.ai.best]:""}`],
    pz:["Puzzles","Nombre de puzzles résolus.",r=>r.c.pz,r=>`${r.c.pz}/${typeof PUZZLES!=="undefined"?PUZZLES.length:6}`,r=>""],
    bo3:["BO3","Matchs BO3 gagnés contre le bot.",r=>r.c.bo3.w*100-r.c.bo3.l,r=>`${r.c.bo3.w}`,r=>`${r.c.bo3.w}V – ${r.c.bo3.l}D`]};
  const T=TABS[LADDER_TAB]||TABS.online;
  rows.sort((a,b)=>T[2](b)-T[2](a)||(a.me?-1:1));
  let rank=0,prev=null;
  const body=rows.map((r,i)=>{const v=T[2](r);if(v!==prev){rank=i+1;prev=v;}
    const h=!r.me&&L.h2h[r.id];const av=r.c.avatar&&avatarURL(r.c.avatar);
    return `<tr class="${r.me?"ldme":""}"><td class="ldrk">${rank===1?"1er":rank===2?"2e":rank===3?"3e":rank}</td><td><div class="ldwho">${av?`<img src="${av}" alt="" onerror="this.remove()">`:'<span class="hnoav"></span>'}<b>${esc(r.me?r.name+" (toi)":r.name)}</b></div></td><td class="ldv">${T[3](r)}</td><td class="sum">${T[4](r)}${LADDER_TAB==="online"&&h?` · ton bilan contre lui : ${h.w}V – ${h.l}D`:""}</td></tr>`;}).join("");
  return `<section class="hpanel" id="ladder"><h3>Classement entre amis</h3>
    <div class="hrow ldtabs">${Object.entries(TABS).map(([k,v])=>`<button class="btn small ${k===LADDER_TAB?"primary":""}" data-ldtab="${k}">${v[0]}</button>`).join("")}</div>
    <p class="sum">${T[1]}</p>
    <table class="htable ldtable">${body}</table>
    ${missing.length?`<p class="sum">Pas encore de fiche reçue pour : ${missing.map(esc).join(", ")} (il faut qu'ils ouvrent le simulateur à jour, connectés au relais).</p>`:""}
    ${!p.friends.length?`<p class="sum">Ajoute des amis avec leur code pour vous comparer.</p>`:""}
    ${SOCIAL.ok?"":`<p class="sum">Relais non connecté : le classement de tes amis s'affichera dès que la connexion passera.</p>`}</section>`;
}

VIEW.layer("homeTab",{id:"ladder:84",order:20,file:"legacy/ladder.js",note:""},_homeTabLD=>function(t,p,inGame){
  let h=_homeTabLD.apply(this,arguments);
  if(t==="friends") h=ladderHTML()+h;
  return h;
});

VIEW.layer("bindHome",{id:"ladder:90",order:20,file:"legacy/ladder.js",note:""},_bindHomeLD=>function(t,p){
  const r=_bindHomeLD.apply(this,arguments);
  if(t==="friends"){document.querySelectorAll("[data-ldtab]").forEach(b=>b.onclick=()=>{LADDER_TAB=b.dataset.ldtab;drawHome();});if(!window._ldPub||Date.now()-window._ldPub>60000){window._ldPub=Date.now();publishStats();}}
  return r;
});
// raccourci depuis l'accueil
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"ladder:96",order:40,file:"legacy/ladder.js",note:"raccourci depuis l'accueil"},_dhLD=>function(){const r=_dhLD.apply(this,arguments);try{
  const grid=document.querySelector("#home .hgrid");
  if(grid&&!$("hladder")){const L=ladderOf();const b=document.createElement("button");b.className="hcardx";b.id="hladder";b.innerHTML=`${hico("ladder")}<b>Classement entre amis</b><span>${L.on.w} victoires en ligne · ${L.ai.pts} pts contre le bot.</span>`;b.onclick=()=>{HOME_TAB="friends";drawHome();};const ref=$("hfriends");ref?ref.before(b):grid.appendChild(b);}
}catch(e){}return r;});}
(function(){const s=document.createElement("style");s.textContent=`.ldtable td{vertical-align:middle}.ldrk{width:34px;text-align:center;font-weight:700;font-size:16px}
.ldwho{display:flex;align-items:center;gap:8px}.ldwho img,.ldwho .hnoav{width:28px;height:28px;border-radius:50%;object-fit:cover;flex:0 0 auto;display:inline-grid;place-items:center}
.ldv{font-family:var(--display);font-weight:700;font-size:16px;color:var(--gold);white-space:nowrap}.ldme td{background:rgba(216,178,90,.08)}.ldtabs{flex-wrap:wrap}`;document.head.appendChild(s);})();
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
