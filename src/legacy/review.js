// =====================================================================
// Revue de partie coup par coup : instantanés à chaque événement du journal,
// erreurs signalées tour par tour, visionneuse avec les deux mains visibles.
// =====================================================================
let REPLAY=null; // {meta, snaps:[], flags:{t:[...]}}
function rpNew(){
  REPLAY={meta:{p:G.P.deckKey,o:G.O.deckKey,pt:DECKS[G.P.deckKey].title,ot:DECKS[G.O.deckKey].title,date:Date.now(),gid:G.gid||"",lvl:typeof AI_LEVEL!=="undefined"?AI_LEVEL:2,online:!!(typeof NET!=="undefined"&&NET.on)},snaps:[],flags:{},prev:null};
}
function rpSnap(text,who){
  if(!REPLAY||!G||!G.P) return;
  try{
    const U=u=>[u.k,might(u),u.ready?1:0,u.stun?1:0,u.dmg||0,(u.gear||[]).map(g=>g.k||g),u.uid];
    const side=s=>{const S=G[s];return {h:[...S.hand],b:S.base.map(U),r:S.runes.length,rr:S.runes.filter(r=>r.ready).length,d:S.deck.length,tr:S.trash.length,sc:S.score,c:S.champ||null,gf:[...(S.gearFree||[])],gr:(S.gear||[]).map(g=>g.k||g),lr:S.legendReady?1:0,xp:S.xp||0,rd:(S.runes||[]).map(r=>[r.dom,r.ready?1:0]),tl:[...(S.trash||[])]};};
    const sn={t:text,w:who,n:G.turnNo,a:G.active,ph:G.phase,P:side("P"),O:side("O"),
      bf:G.bfs.map(b=>({k:b.key,n:b.name,c:b.ctrl,u:b.units.map(u=>[u.owner,...U(u)]),h:b.hidden?[b.hidden.owner,b.hidden.k]:null})),L:G.log.length};
    REPLAY.snaps.push(sn); if(REPLAY.snaps.length>2500) REPLAY.snaps.shift();
  }catch(e){}
}
// instantané après chaque ligne de journal

VIEW.layer("log",{id:"review:21",order:10,file:"legacy/review.js",note:""},_logRP=>function(t,w,g){const r=_logRP.apply(this,arguments);if(REPLAY&&G&&G.P)rpSnap(t,w);return r;});
// nouvelle partie

VIEW.layer("newGame",{id:"review:24",order:60,file:"legacy/review.js",note:""},_ngRP=>function(pk,ok){const r=_ngRP.apply(this,arguments);try{rpNew();rpSnap("Début de la partie : mains de départ.","S");}catch(e){}return r;});
// annuler : on retire les instantanés des actions annulées

VIEW.layer("undoP",{id:"review:27",order:10,file:"legacy/review.js",note:""},_undoRP=>function(){const r=_undoRP.apply(this,arguments);if(REPLAY&&G){REPLAY.snaps=REPLAY.snaps.filter(s=>s.L<=G.log.length);}return r;});
// erreurs du joueur, tour par tour

VIEW.layer("recordEndTurnP",{id:"review:30",order:10,file:"legacy/review.js",note:""},_recRP=>function(){
  const st=G.st, before={a:st.attLost,h:st.hideLost,f:st.fail8,mu:st.missedUnits.length,ir:st.idleRunes.length,ib:st.idleBase.length,nb:st.noBF,big:st.bigHand};
  const prev=REPLAY&&REPLAY.prev||{a:0,h:0,f:0};
  const r=_recRP.apply(this,arguments);
  if(!REPLAY) return r;
  const t=Math.ceil(G.turnNo/2), F=[];
  if(st.missedUnits.length>before.mu){const m=st.missedUnits[st.missedUnits.length-1];{const u=[...new Set(m.cards)];F.push({lvl:"warn",txt:`Tu as fini ton tour avec assez de runes pour jouer encore une carte (par exemple ${u.slice(0,3).join(" ou ")}${u.length>3?"…":""}).`});}}
  if(st.idleRunes.length>before.ir){const m=st.idleRunes[st.idleRunes.length-1];F.push({lvl:"info",txt:`${m.n} runes prêtes inutilisées à la fin du tour.`});}
  if(st.idleBase.length>before.ib){const m=st.idleBase[st.idleBase.length-1];F.push({lvl:"warn",txt:`${m.cards.join(", ")} ${m.cards.length>1?"sont restées":"est restée"} dans ta base alors qu'un champ de bataille n'était pas à toi.`});}
  if(st.noBF>before.nb) F.push({lvl:"info",txt:"Tu ne contrôlais aucun champ de bataille à la fin du tour : pas de point possible au prochain tour."});
  if(st.attLost>prev.a) F.push({lvl:"bad",txt:`${st.attLost-prev.a} attaque(s) perdue(s) ce tour-ci : tes unités sont mortes sans prendre le champ.`});
  if(st.hideLost>prev.h) F.push({lvl:"bad",txt:"Une carte cachée a été perdue (tu as perdu le champ où elle était)."});
  if(st.fail8>prev.f) F.push({lvl:"warn",txt:"Conquête inutile à 7 points : le 8ᵉ point par conquête demande d'avoir marqué sur tous les champs ce tour-ci."});
  if(st.bigHand>before.big) F.push({lvl:"info",txt:"7 cartes ou plus en main : tu pourrais jouer plus de cartes par tour."});
  REPLAY.prev={a:st.attLost,h:st.hideLost,f:st.fail8};
  if(F.length) REPLAY.flags[t]=F;
  return r;
});
// fin de partie : sauvegarde + bouton
function rpSave(){try{if(REPLAY&&REPLAY.snaps.length){const s=JSON.stringify({meta:REPLAY.meta,snaps:REPLAY.snaps,flags:REPLAY.flags});if(s.length<4e6)APP_RUNTIME.storage.setItem("rb_last_replay",s);}}catch(e){}}
function rpLoadLast(){try{return JSON.parse(APP_RUNTIME.storage.getItem("rb_last_replay")||"null");}catch(e){return null;}}

VIEW.layer("render",{id:"review:52",order:150,file:"legacy/review.js",note:""},_renderRP=>function(){
  const r=_renderRP.apply(this,arguments);
  try{
    if(G&&G.over&&REPLAY&&!REPLAY.saved){REPLAY.meta.win=G.winner;REPLAY.meta.score=[G.P.score,G.O.score];rpSnap(G.winner==="P"?"Victoire !":"Défaite.","S");REPLAY.saved=true;rpSave();}
    const box=$("mbox");
    if(G&&G.over&&box&&$("modal").classList.contains("show")&&/Score final/.test(box.textContent)&&!$("rvbtn")){
      const b=document.createElement("button");b.className="btn primary";b.id="rvbtn";b.textContent="Revoir la partie coup par coup";b.style.marginBottom="8px";
      b.onclick=()=>showReplay(REPLAY);
      const h2=box.querySelector("h2"); (h2&&h2.nextElementSibling?h2.nextElementSibling:box.firstChild).after(b);
    }
  }catch(e){}
  return r;
});

// ---------- Visionneuse ----------
function showReplay(R,startIdx){
  if(!R||!R.snaps||!R.snaps.length){toast("Pas de partie enregistrée à revoir.");return;}
  let i=Math.min(startIdx??0,R.snaps.length-1);
  const S=R.snaps, M=R.meta;
  const turnOf=s=>Math.ceil((s.n||1)/2);
  // index de la fin de chaque tour du joueur (pour les erreurs)
  let endOfTurn={};const eot=()=>{endOfTurn={};S.forEach((s,j)=>{if(s.a==="P"&&s.n)endOfTurn[turnOf(s)]=j;});};eot();
  const LB=R.lab||{P:"Toi",O:"Adversaire"};
  const chip=(k,extra="",cls="")=>{if(k==="back")return `<span class="rvc rvback" title="Carte cachée"><small>cachée</small></span>`;const c=C[k];if(!c)return "";const u=typeof cardImg==="function"?cardImg(k):"";return `<span class="rvc ${cls} t-${c.type}" data-zoom="${u||""}" title="${(c.text||"").replace(/"/g,"&quot;")}"><b>${nm(k)}</b>${extra?`<small>${extra}</small>`:`<small>${c.e} énergie${c.type==="unit"?" · "+(c.might??"")+" Might":c.type==="spell"?" · sort":" · équip."}</small>`}</span>`;};
  const unit=(u,own)=>{const [k,m,rd,stn,dmg,gear]=u;return chip(k,`${m} Might${rd?"":" · épuisée"}${stn?" · étourdie":""}${dmg?" · "+dmg+" dégâts":""}${gear&&gear.length?" · "+gear.map(nm).join(", "):""}`,`unit ${own}${rd?"":" rvex"}`);};
  const sideHTML=(s,lab,own)=>`<div class="rvside ${own}"><div class="rvhead"><b>${lab}</b><span>${s.sc}/8 pts</span><span>Runes ${s.rr}/${s.r} prêtes</span><span>Deck ${s.d}</span><span>Défausse ${s.tr}</span>${s.c?`<span>Champion en zone : ${nm(s.c)}</span>`:""}</div>
    <div class="rvrow"><em>Main (${s.h.length})</em>${s.h.map(k=>chip(k)).join("")||"<i>vide</i>"}</div>
    <div class="rvrow"><em>Base</em>${s.b.map(u=>unit(u,own)).join("")||"<i>vide</i>"}${(s.gf||[]).map(k=>chip(k,"équipement libre")).join("")}</div></div>`;
  const draw=()=>{
    eot(); const s=S[i], t=turnOf(s), fl=(R.flags||{})[t]||[];
    const bfH=s.bf.map(b=>`<div class="rvbf"><div class="rvhead"><b>${b.n}</b><span>${b.c==="P"?"à "+(R.lab?LB.P:"toi"):b.c==="O"?"à "+(R.lab?LB.O:"l'adversaire"):"libre"}</span>${b.h?`<span>cachée (${b.h[0]==="P"?"à toi":"adverse"}) : ${nm(b.h[1])}</span>`:""}</div>
      <div class="rvrow"><em>${R.lab?LB.O:"Adverse"}</em>${b.u.filter(u=>u[0]==="O").map(u=>unit(u.slice(1),"op")).join("")||"<i>—</i>"}</div>
      <div class="rvrow"><em>${LB.P}</em>${b.u.filter(u=>u[0]==="P").map(u=>unit(u.slice(1),"me")).join("")||"<i>—</i>"}</div></div>`).join("");
    const turns=[...new Set(S.map(turnOf))];
    $("mbox").innerHTML=`<div class="rvtop"><h2 style="margin:0">Revue : ${M.pt} contre ${M.ot}</h2><span class="sum">${M.score?`${M.win==="P"?"Victoire":"Défaite"} ${M.score[0]}-${M.score[1]}`:"Partie en cours"}${M.lvl&&!M.online?` · bot ${["","Facile","Normal","Difficile"][M.lvl]}`:""}</span><button class="btn" id="rvclose">Fermer</button></div>
     <div class="rvctrl"><button class="btn small" id="rvfirst">◀◀</button><button class="btn small" id="rvpt">◀ Tour</button><button class="btn small" id="rvprev">◀</button>
      <input type="range" id="rvslide" min="0" max="${S.length-1}" value="${i}"><button class="btn small" id="rvnext">▶</button><button class="btn small" id="rvnt">Tour ▶</button><button class="btn small" id="rvlast">▶▶</button>
      <span class="sum">${i+1}/${S.length} · Tour ${t} (${s.a==="P"?(R.lab?LB.P:"toi"):(R.lab?LB.O:"adversaire")})</span></div>
     <div class="rvevent ${s.w==="P"?"me":s.w==="O"?"op":""}">${s.t||""}</div>
     <div class="rvwrap"><div class="rvboard">${sideHTML(s.O,LB.O,"op")}<div class="rvbfs">${bfH}</div>${sideHTML(s.P,LB.P,"me")}</div>
      <div class="rvside2"><h3>Ce tour-ci</h3>${fl.length?fl.map(f=>`<p class="rvflag ${f.lvl}">${f.lvl==="bad"?"✗":f.lvl==="warn"?"":""} ${f.txt}</p>`).join(""):`<p class="sum">${s.a==="P"?"Rien à signaler pour ce tour.":"Tour adverse."}</p>`}
       <h3>Erreurs par tour</h3><div class="rvturns">${turns.map(tt=>{const f=R.flags[tt]||[];const sev=f.some(x=>x.lvl==="bad")?"bad":f.some(x=>x.lvl==="warn")?"warn":f.length?"info":"ok";return `<button class="rvt ${sev} ${tt===t?"on":""}" data-rvt="${tt}">T${tt}${f.length?" · "+f.length:""}</button>`;}).join("")}</div>
       <p class="sum">Les deux mains sont visibles. ✗ grosse erreur · à améliorer · conseil. Clique un tour pour aller à sa fin.</p></div></div>`;
    const go=j=>{i=Math.max(0,Math.min(S.length-1,j));draw();};
    $("rvclose").onclick=closeModal;
    $("rvfirst").onclick=()=>go(0);$("rvlast").onclick=()=>go(S.length-1);
    $("rvprev").onclick=()=>go(i-1);$("rvnext").onclick=()=>go(i+1);
    $("rvslide").oninput=e=>go(+e.target.value);
    $("rvnt").onclick=()=>{const k=S.findIndex((x,j)=>j>i&&x.n!==s.n);go(k<0?S.length-1:k);};
    $("rvpt").onclick=()=>{let k=i;while(k>0&&S[k-1].n===s.n)k--;if(k===i&&k>0){k--;const n=S[k].n;while(k>0&&S[k-1].n===n)k--;}go(k);};
    document.querySelectorAll("[data-rvt]").forEach(el=>el.onclick=()=>{const tt=+el.dataset.rvt;const j=endOfTurn[tt]??S.findIndex(x=>turnOf(x)===tt);go(j);});
    if(window.rvHook)try{rvHook(R,i,S);}catch(e){}
  };
  R.onUpdate=()=>{if(!$("rvslide"))return false;if(R.live?R._follow!==false:i>=S.length-2)i=S.length-1;draw();return true;};
  openModal("");$("mbox").classList.add("wide");draw();
  const key=e=>{if(!$("modal").classList.contains("show")||!$("rvslide")){document.removeEventListener("keydown",key);return;}if(e.key==="ArrowRight"){$("rvnext").click();e.preventDefault();}if(e.key==="ArrowLeft"){$("rvprev").click();e.preventDefault();}};
  document.addEventListener("keydown",key);
}
(function(){const s=document.createElement("style");s.textContent=`
.rvtop{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.rvtop .btn{margin-left:auto}
.rvctrl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0}.rvctrl input[type=range]{flex:1;min-width:160px}
.rvevent{padding:8px 10px;border-radius:8px;background:var(--panel2);border-left:3px solid var(--gold);margin-bottom:8px;min-height:20px}
.rvevent.op{border-left-color:#c05a5a}.rvwrap{display:grid;grid-template-columns:1fr 260px;gap:10px}
@media(max-width:900px){.rvwrap{grid-template-columns:1fr}}
.rvside,.rvbf{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:6px 8px;margin-bottom:6px}
.rvside.op{border-color:#7a3a3a}.rvside.me{border-color:#3a6a7a}
.rvbfs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.rvhead{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--muted);align-items:baseline}.rvhead b{color:var(--ink);font-size:13px}
.rvrow{display:flex;gap:4px;flex-wrap:wrap;align-items:center;margin-top:4px;font-size:12px}.rvrow em{color:var(--muted);font-style:normal;width:52px}.rvrow i{color:var(--muted)}
.rvc{display:inline-flex;flex-direction:column;padding:3px 7px;border-radius:7px;background:var(--panel,#151826);border:1px solid var(--line);font-size:12px;line-height:1.2;cursor:help}
.rvc small{color:var(--muted);font-size:10.5px}.rvc.rvback{align-items:center;font-size:18px;background:repeating-linear-gradient(45deg,#2a2350 0 6px,#1d1838 6px 12px);min-width:40px}.rvc.unit.op{border-color:#8a4545}.rvc.unit.me{border-color:#457a8a}.rvc.rvex{opacity:.6}
.rvside2 h3{margin:4px 0}.rvflag{margin:4px 0;font-size:13px;padding:5px 7px;border-radius:7px;background:var(--panel2)}.rvflag.bad{border-left:3px solid #d05050}.rvflag.warn{border-left:3px solid #d0a040}.rvflag.info{border-left:3px solid #5090d0}
.rvturns{display:flex;flex-wrap:wrap;gap:4px}.rvt{font:inherit;font-size:12px;padding:3px 7px;border-radius:6px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);cursor:pointer}
.rvt.bad{border-color:#d05050}.rvt.warn{border-color:#d0a040}.rvt.info{border-color:#5090d0}.rvt.on{outline:2px solid var(--gold)}`;document.head.appendChild(s);})();

// Accueil : revoir la dernière partie
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"review:128",order:10,file:"legacy/review.js",note:"Accueil : revoir la dernière partie"},_dhRP=>function(){const r=_dhRP.apply(this,arguments);try{
  const last=REPLAY&&REPLAY.saved?REPLAY:rpLoadLast();
  const panel=[...document.querySelectorAll("#home .hpanel h3")].find(h=>/Dernières parties|Historique|Recent games|History/.test(h.textContent));
  if(last&&last.snaps&&last.snaps.length&&panel&&!$("hrv")){const b=document.createElement("button");b.className="btn small";b.id="hrv";b.textContent="Revoir la dernière partie";b.style.marginLeft="10px";b.onclick=()=>showReplay(last);panel.appendChild(b);}
}catch(e){}return r;});}
