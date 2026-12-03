// =====================================================================
// Compteurs du joueur : victoires en ligne, points contre le bot,
// puzzles résolus, matchs BO3. Chaque joueur publie sa fiche (retenue)
// sur le relais. (Le classement entre amis n'est plus affiché.)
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

// L'affichage du classement entre amis a été retiré (03/12/2026, demande de Timo) : les compteurs ci-dessus restent
// tenus à jour (fiche publiée sur le relais, utilisée par le mode classé).
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
