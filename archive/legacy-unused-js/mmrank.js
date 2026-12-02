// =====================================================================
// Classé : saisons, classement mondial, chrono, abandon = défaite
// =====================================================================
const RK_MONTHS=["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
function rkSeason(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");}
function rkSeasonName(k){const [y,m]=(k||rkSeason()).split("-");return `Saison ${RK_MONTHS[+m-1]} ${y}`;}
function rkSeasonEnd(){const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,1);}
// nouvelle saison : le rang redescend de moitié vers 1000 et 5 nouvelles parties de placement
(function(){const _rk=rkOf;rkOf=function(p){const R=_rk(p);const S=rkSeason();
  if(R.season!==S){if(R.season&&R.n>0){R.hist=(R.hist||[]).slice(-11);R.hist.push({season:R.season,elo:Math.round(R.elo),tier:rkTier(R.elo,R.n),w:R.w,l:R.l});R.elo=Math.round(1000+(R.elo-1000)/2);}
    R.season=S;R.n=0;R.w=0;R.l=0;R.best=R.elo;try{saveProfile(p||profile());}catch(e){}}
  return R;};})();
// ---------- classement mondial ----------
const RKB={list:{},sub:false,view:"world"};
function rkPublish(){try{if(!mmOk())return;const p=profile(),R=rkOf(p);if(!R.n)return;
  SOCIAL.client.publish(TOP("rk/"+p.id),JSON.stringify({id:p.id,name:p.name,avatar:p.avatar,elo:Math.round(R.elo),n:R.n,w:R.w,l:R.l,season:R.season,t:Date.now()}),{qos:0,retain:true});}catch(e){}}
function rkSubscribe(){if(RKB.sub||!mmOk())return;RKB.sub=true;
  SOCIAL.client.subscribe(TOP("rk/+"),{qos:0});
  SOCIAL.client.on("message",(topic,payload)=>{if(!topic.startsWith(TOP("rk/")))return;let m;try{m=JSON.parse(payload.toString());}catch(e){return;}
    if(!m||!m.id||m.season!==rkSeason())return;const had=JSON.stringify(RKB.list[m.id]||null);RKB.list[m.id]={id:m.id,name:String(m.name||"?").slice(0,20),avatar:m.avatar,elo:+m.elo||1000,n:+m.n||0,w:+m.w||0,l:+m.l||0};
    if(had!==JSON.stringify(RKB.list[m.id])){clearTimeout(RKB.rt);RKB.rt=setTimeout(()=>{if(typeof LADDER_TAB!=="undefined"&&LADDER_TAB==="ranked"&&$("home")&&getComputedStyle($("home")).display!=="none"&&!document.activeElement.matches("input,textarea"))drawHome();},1500);}});}
(function hook(){if(!mmOk()){setTimeout(hook,1500);return;}rkSubscribe();rkPublish();})();
(function(){const _lh=ladderHTML;ladderHTML=function(){let h=_lh.apply(this,arguments);if(LADDER_TAB!=="ranked")return h;
  rkSubscribe();const p=profile(),R=rkOf(p),end=rkSeasonEnd(),days=Math.max(0,Math.ceil((end-Date.now())/864e5));
  const head=`<div class="rkseason"><b>${rkSeasonName()}</b><span>Fin dans ${days} jour${days>1?"s":""} · ton rang : <b>${rkLabel(R)}</b>${R.n?` (${R.w}V – ${R.l}D)`:""}</span></div>
    <div class="hrow rkviews"><button class="btn small ${RKB.view==="world"?"primary":""}" data-rkv="world">Mondial</button><button class="btn small ${RKB.view==="friends"?"primary":""}" data-rkv="friends">Amis</button></div>`;
  if(RKB.view==="world"){const me={id:p.id,name:p.name,avatar:p.avatar,elo:Math.round(R.elo),n:R.n,w:R.w,l:R.l};
    const all=Object.values(RKB.list).filter(x=>x.id!==p.id);if(R.n)all.push(me);
    all.sort((a,b)=>(b.n>=5)-(a.n>=5)||b.elo-a.elo||b.w-a.w);
    const pos=all.findIndex(x=>x.id===p.id);
    const rows=all.slice(0,50);if(pos>=50)rows.push(all[pos]);
    const body=rows.map(r=>{const i=all.indexOf(r),av=r.avatar&&avatarURL(r.avatar);return `<tr class="${r.id===p.id?"ldme":""}"><td class="ldrk">${i+1}</td><td><div class="ldwho">${av?`<img src="${av}" alt="" onerror="this.remove()">`:'<span class="hnoav"></span>'}<b>${esc(r.id===p.id?r.name+" (toi)":r.name)}</b></div></td><td class="ldv">${rkTier(r.elo,r.n)}</td><td class="sum">${r.n>=5?r.elo+" · ":""}${r.w}V – ${r.l}D</td></tr>`;}).join("");
    const tbl=all.length?`<table class="htable ldtable">${body}</table>`:`<p class="sum">${mmOk()?"Personne n'a encore joué de partie classée cette saison. Lance-toi !":"Connexion au serveur en cours…"}</p>`;
    h=h.replace(/Classement entre amis/,"Classement").replace(/<p class="sum">Ajoute des amis[^<]*<\/p>/,"");
    h=h.replace(/<p class="sum">Rang des parties[\s\S]*?<\/table>/,`${head}<p class="sum">Les 50 meilleurs joueurs de la saison (tous les joueurs du simulateur). Les joueurs en placement sont classés après.</p>${tbl}`);
  }else h=h.replace(/<p class="sum">Rang des parties/,`${head}<p class="sum">Rang des parties`);
  return h;};
  document.addEventListener("click",e=>{const b=e.target.closest("[data-rkv]");if(!b)return;RKB.view=b.dataset.rkv;drawHome();});
})();
// ---------- Partie classée en cours : une partie quittée compte comme une défaite ----------
const RKP_KEY="rb_rkpending";
function rkPending(){try{return JSON.parse(localStorage.getItem(RKP_KEY)||"null");}catch(e){return null;}}
function rkSetPending(v){try{v?localStorage.setItem(RKP_KEY,JSON.stringify(v)):localStorage.removeItem(RKP_KEY);}catch(e){}}
function rkApply(res,opp,why){ // res : 1 victoire, 0 défaite, 0.5 égalité
  const p=profile(),R=rkOf(p);const exp=1/(1+Math.pow(10,((opp||1000)-R.elo)/400)),K=R.n<5?48:R.n<20?32:24;
  const d=Math.round(K*(res-exp));R.elo=Math.max(100,R.elo+d);R.n++;if(res===1)R.w++;else if(res===0)R.l++;R.best=Math.max(R.best||R.elo,R.elo);
  saveProfile(p);rkPublish();try{publishStats();}catch(e){}
  if(why)setTimeout(()=>toast(`${why} Classé : ${d>=0?"+":""}${d} → ${rkLabel(R)}`),600);
  return d;}
// partie classée : on retient le contexte (survit à un rechargement de la page)
setInterval(()=>{try{
  if(!G||!G.gid)return;
  const pend=rkPending();
  if(typeof NET!=="undefined"&&NET.on&&NET.mm&&!G.over&&(!pend||pend.gid!==G.gid))rkSetPending({gid:G.gid,mode:NET.mm.mode,rk:NET.peerRk||1000,name:NET.peerName||"",t:Date.now(),seen:Date.now()});
  else if(pend&&pend.gid===G.gid){
    if(NET.on&&!NET.mm){NET.mm={mode:pend.mode};NET.peerRk=pend.rk;NET.peerName=pend.name;} // reprise après rechargement
    if(!G.over){pend.seen=Date.now();rkSetPending(pend);}
    else if(!pend.over){pend.over=Date.now();rkSetPending(pend);}
    else if(Date.now()-pend.over>4000){ // partie finie sans fin de partie enregistrée (abandon depuis l'accueil…)
      rkSetPending(null);if(pend.mode==="ranked"){const me=NET.role==="guest"?"P":"P";const res=G.winner===me?1:G.winner?0:0.5;rkApply(res,pend.rk,res===1?"Victoire.":res===0?"Partie abandonnée : défaite.":"Égalité.");}}
  }}catch(e){}},2500);
// partie classée laissée en plan (page fermée, partie jamais reprise) : défaite après 5 minutes
function rkCheckAbandon(force){const pend=rkPending();if(!pend)return false;
  if(G&&G.gid===pend.gid)return false;
  if(!force&&Date.now()-(pend.seen||pend.t)<5*60000)return false;
  rkSetPending(null);if(pend.mode!=="ranked")return true;
  rkApply(0,pend.rk,"Partie classée quittée : défaite comptée.");return true;}
setInterval(()=>rkCheckAbandon(false),30000);setTimeout(()=>rkCheckAbandon(false),8000);
(function(){const _ms=mmStart;mmStart=function(mode,deck){const pend=rkPending();
  if(pend&&!(G&&G.gid===pend.gid&&!G.over)){if(pend.mode==="ranked"&&Date.now()-(pend.seen||pend.t)<5*60000&&!confirm("Ta dernière partie classée n'est pas terminée. Si tu lances une nouvelle recherche, elle comptera comme une défaite. Continuer ?"))return;rkCheckAbandon(true);}
  return _ms.apply(this,arguments);};})();
// la fin de partie normale enregistre le résultat : plus rien en attente. Égalité = demi-point.
(function(){const _rg=recordGame;recordGame=function(){
  const mm=typeof NET!=="undefined"&&NET.on&&NET.mm?NET.mm:null;const already=G&&profile().recorded.includes(G.gid);
  const pend=rkPending();if(G&&pend&&pend.gid===G.gid)rkSetPending(null);
  if(mm&&mm.mode==="ranked"&&G&&!already&&!G.winner){ // égalité : on remplace le calcul « défaite »
    const r=_rg.apply(this,arguments);try{const R=rkOf();R.elo-=(mm.delta||0);R.l=Math.max(0,R.l-1);R.n=Math.max(0,R.n-1);mm.delta=rkApply(0.5,NET.peerRk,null);}catch(e){}return r;}
  const r=_rg.apply(this,arguments);if(mm&&mm.mode==="ranked")rkPublish();return r;};})();
// ---------- Chrono (parties trouvées par recherche) ----------
// Chaque joueur a une réserve : 2 min 30 au départ, +45 s à chaque début de son tour (max 3 min).
// À zéro : action par défaut (fin de tour, passer, premier choix) et 30 s de sursis ; au 3e dépassement, défaite.
const CLK={gid:null,P:150,O:150,sP:0,sO:0,w:null,last:0,sent:0};
const CLK_ADD=45,CLK_MAX=180,CLK_GRACE=30;
const clkOn=()=>typeof NET!=="undefined"&&NET.on&&NET.mm&&NET.role==="host"&&G&&G.gid&&!G.over&&!(typeof SIM!=="undefined"&&SIM);
function clkReset(){Object.assign(CLK,{gid:G.gid,P:150,O:150,sP:0,sO:0,w:null,last:Date.now()});}
function clkWaiting(){
  if(!G||G.over||G.phase==="mulligan"||!G.turnNo)return null;
  if(NET.pending&&NET.pending.size){const qs=[...NET.pending.values()];if(qs.some(q=>q.kind==="toss"||q.kind==="mull"))return null;return "O";}
  if(G.choose||G.pay)return "P";
  const mo=$("modal");if(mo&&mo.classList.contains("show")&&$("mbox").querySelector("[data-opt]"))return "P";
  if(G.busy)return null;
  if(G.combat)return G.prio==="P"?"P":(NET.turnEnd&&G.prio==="O"?"O":null);
  if(G.active==="P"&&G.phase==="action")return "P";
  if(G.active==="O"&&NET.turnEnd)return "O";
  return null;}
function clkDefault(q){if(!q)return null;switch(q.kind){case "unit":return q.optional?null:(q.uids||[])[0]??null;case "bf":return q.optional?null:(q.bfs||[])[0]??null;case "opt":return 0;case "window":return {cmd:"pass"};case "mull":return [];default:return null;}}
function clkTimeout(w){
  const k="s"+w;CLK[k]++;
  const who=w==="P"?"Tu n'as":"Ton adversaire n'a";
  if(CLK[k]>=3){G.over=true;G.winner=w==="P"?"O":"P";G.timeLoss=w;log(w==="P"?"Temps écoulé pour la 3e fois : tu perds la partie au temps.":"Temps écoulé pour la 3e fois : ton adversaire perd la partie au temps.","S","Temps écoulé pour la 3e fois : "+(w==="P"?"ton adversaire perd la partie au temps.":"tu perds la partie au temps."));
    netSend({t:"clkto",who:w,lose:1});render();syncNow();return;}
  CLK[w]=CLK_GRACE;
  log(`${w==="P"?"Ton temps":"Le temps de ton adversaire"} est écoulé (${CLK[k]}/3) : action par défaut.`,"S",`${w==="P"?"Le temps de ton adversaire":"Ton temps"} est écoulé (${CLK[k]}/3) : action par défaut.`);
  netSend({t:"clkto",who:w,n:CLK[k]});
  if(w==="O"){
    if(NET.pending.size){for(const [id,q] of [...NET.pending]){const f=NET.asks.get(id);if(f){NET.asks.delete(id);f(clkDefault(q));}}}
    else if(NET.turnEnd){const r=NET.turnEnd;r();}
    toast(`${who} plus de temps (${CLK[k]}/3) : on passe à la suite.`);
  }else{
    toast(`Temps écoulé (${CLK[k]}/3) : action par défaut. Au 3e dépassement, la partie est perdue.`);
    if(G.choose){const c=G.choose,r=c.res;let v=null;if(!c.optional){if(c.kind==="unit")v=allUnits().find(u=>{try{return c.filter(u);}catch(e){return false;}})||null;else v=G.bfs.map((_,i)=>i).find(i=>{try{return c.filter(i);}catch(e){return false;}})??null;}G.choose=null;r(v);render();}
    else if(G.pay){const b=$("payCancel");if(b)b.click();}
    else{const mo=$("modal"),opt=mo&&mo.classList.contains("show")&&[...$("mbox").querySelectorAll("[data-opt]")].find(b=>!b.disabled);
      if(opt)opt.click();else if(G.combat&&G.prio==="P"&&!G.busy)onResolveClick();else if(G.active==="P"&&G.phase==="action")playerEndTurn();}
  }
  render();syncNow();}
setInterval(()=>{
  if(!clkOn()){CLK.last=Date.now();return;}
  if(CLK.gid!==G.gid)clkReset();
  const now=Date.now(),dt=(now-CLK.last)/1000;CLK.last=now;
  const w=clkWaiting();CLK.w=w;
  if(w&&dt<5){CLK[w]-=dt;if(CLK[w]<=0)clkTimeout(w);}
  if(now-CLK.sent>900){CLK.sent=now;netSend({t:"clk",P:CLK.P,O:CLK.O,w:CLK.w,sP:CLK.sP,sO:CLK.sO});}
  clkDraw({me:CLK.P,op:CLK.O,w:CLK.w==="P"?"me":CLK.w==="O"?"op":null,sm:CLK.sP,so:CLK.sO});
},250);
(function(){const _st=startTurn;startTurn=async function(s){
  if(clkOn()&&(s==="P"||s==="O")){if(CLK.gid!==G.gid)clkReset();if(G.turnNo>=1)CLK[s]=Math.min(CLK_MAX,CLK[s]+CLK_ADD);}
  return _st.apply(this,arguments);};})();
function clkFmt(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");}
function clkDraw(c){let el=$("rkclock");
  if(!c||!G||G.over||!NET.on||!NET.mm){if(el)el.remove();return;}
  if(!el){el=document.createElement("div");el.id="rkclock";document.body.appendChild(el);}
  const strike=n=>n?` <i>${"●".repeat(n)}${"○".repeat(3-n)}</i>`:"";
  el.innerHTML=`<span class="${c.w==="me"?"on":""} ${c.me<20?"low":""}">Toi ${clkFmt(c.me)}${strike(c.sm)}</span><span class="${c.w==="op"?"on":""} ${c.op<20?"low":""}">Adv. ${clkFmt(c.op)}${strike(c.so)}</span>`;}
// côté invité : affichage du chrono envoyé par l'hôte, et fermeture des choix forcés
(function(){const _nm=netOnMessage;netOnMessage=function(m){
  if(m&&m.t==="clk"){if(NET.role==="guest"){CLK.g={me:m.O,op:m.P,w:m.w==="O"?"me":m.w==="P"?"op":null,sm:m.sO||0,so:m.sP||0,at:Date.now()};clkDraw(CLK.g);}return;}
  if(m&&m.t==="clkto"){if(NET.role==="guest"){
    if(m.who==="O"){NET.window=null;if(G&&G.choose){const r=G.choose.res;G.choose=null;try{r(null);}catch(e){}}if(G&&G.pay){const b=$("payCancel");if(b)b.click();}
      const mo=$("modal");if(mo&&mo.classList.contains("show")){const o=$("mbox").querySelector("[data-opt]");if(o)o.click();}
      toast(m.lose?"Temps écoulé pour la 3e fois : partie perdue au temps.":`Ton temps est écoulé (${m.n}/3) : action par défaut. Au 3e dépassement, la partie est perdue.`);}
    else toast(m.lose?"Ton adversaire a dépassé son temps 3 fois : tu gagnes !":`Ton adversaire n'a plus de temps (${m.n}/3).`);
    try{render();}catch(e){}}return;}
  return _nm.apply(this,arguments);};})();
// le chrono de l'invité décompte localement entre deux messages
setInterval(()=>{if(!CLK.g||!NET.on||NET.role!=="guest"||!NET.mm)return;const dt=(Date.now()-CLK.g.at)/1000;const c={...CLK.g};if(c.w==="me")c.me-=dt;else if(c.w==="op")c.op-=dt;clkDraw(c);},250);
(function(){const s=document.createElement("style");s.textContent=`
#rkclock{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:60;display:flex;gap:6px;pointer-events:none;font:700 13px Manrope,system-ui,sans-serif}
#rkclock span{padding:5px 10px;border-radius:999px;background:#120f1ccc;border:1px solid #ffffff22;color:#d8d0bd;font-variant-numeric:tabular-nums;backdrop-filter:blur(4px)}
#rkclock span.on{border-color:#e8c674;color:#f3dc9b;box-shadow:0 0 10px #e8c67455}
#rkclock span.low.on{border-color:#e05050;color:#ff9b9b;box-shadow:0 0 10px #e0505088;animation:rkblink 1s infinite}
#rkclock i{font-style:normal;font-size:9px;color:#e08a50;letter-spacing:1px}
@keyframes rkblink{50%{opacity:.65}}
@media (max-width:700px){#rkclock{top:calc(env(safe-area-inset-top) + 2px);font-size:11.5px}#rkclock span{padding:3px 8px}}
.rkseason{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:#ffffff08;border:1px solid rgba(216,178,90,.35);margin:8px 0}
.rkseason>b{font-family:var(--display);color:var(--gold);font-size:16px}.rkseason span{font-size:13px;opacity:.85}
.rkviews{margin:6px 0}`;document.head.appendChild(s);})();
// l'invité qui abandonne envoie « concede » : c'est une défaite
(function(){const _ns=netSend;netSend=function(m){if(m&&m.t==="concede"){const p=rkPending();if(p&&G&&p.gid===G.gid){rkSetPending(null);if(p.mode==="ranked")rkApply(0,p.rk,"Partie abandonnée : défaite.");}}return _ns.apply(this,arguments);};})();
