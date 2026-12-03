// =====================================================================
// Simulation de matchup : N parties bot contre bot, en accéléré, sans toucher à ta partie
// Principe : à chaque tour, les deux camps sont échangés pour que le joueur actif soit
// toujours le bot « O » ; le camp « P » (inactif) répond automatiquement.
// =====================================================================
let SIM=null; // {flip:bool}
const _stSIM=window.setTimeout.bind(window);

VIEW.layer("render",{id:"sim:9",order:170,file:"legacy/sim.js",note:""},_renderSIM=>function(){if(SIM)return;return _renderSIM.apply(this,arguments);});
const _showMullSIM=showMulligan; showMulligan=function(){if(SIM)return;return _showMullSIM.apply(this,arguments);};
 VIEW.layer("pickOptionP",{id:"sim:11",order:10,file:"legacy/sim.js",note:""},_pickOptSIM=>function(t,b,opts){if(SIM){const o=opts.find(x=>!x.disabled)||opts[0];return Promise.resolve(o&&o.value);}return _pickOptSIM.apply(this,arguments);});
 VIEW.layer("pickUnitP",{id:"sim:12",order:10,file:"legacy/sim.js",note:""},_pickUnitSIM=>function(p,f,opt){if(SIM){const c=allUnits().filter(f);return Promise.resolve(c[0]||null);}return _pickUnitSIM.apply(this,arguments);});
 VIEW.layer("pickBFP",{id:"sim:13",order:10,file:"legacy/sim.js",note:""},_pickBFSIM=>function(p,f,opt){if(SIM){const c=G.bfs.map((_,i)=>i).filter(f);return Promise.resolve(c.length?c[0]:null);}return _pickBFSIM.apply(this,arguments);});
 RULES.layer("pay",{id:"sim:14",order:10,file:"legacy/sim.js",note:""},_paySIM=>function(s,cost,isSpell,label){if(SIM&&s==="P")return Promise.resolve(isFree(cost));return _paySIM.apply(this,arguments);});
 VIEW.layer("toast",{id:"sim:15",order:10,file:"legacy/sim.js",note:""},_toastSIM=>function(){if(SIM)return;return _toastSIM.apply(this,arguments);});
function simSwap(){
  const t=G.P;G.P=G.O;G.O=t;
  const fl=w=>w==="P"?"O":w==="O"?"P":w;
  allUnits().forEach(u=>u.owner=fl(u.owner));
  G.bfs.forEach(b=>{b.ctrl=fl(b.ctrl);b.owner=fl(b.owner);if(b.hidden)b.hidden.owner=fl(b.hidden.owner);});
  G.first=fl(G.first); if(G.winner)G.winner=fl(G.winner);
  if(G.combat)G.combat.att=fl(G.combat.att); if(G.prio)G.prio=fl(G.prio); if(SIM.inResp)G.active=fl(G.active);
  SIM.flip=!SIM.flip;
  if(typeof AI_LEVEL!=="undefined"&&SIM.lvA) AI_LEVEL=SIM.flip?SIM.lvA:SIM.lvB;
}

RULES.layer("startTurn",{id:"sim:27",order:30,file:"legacy/sim.js",note:""},_startTurnSIM=>async function(s){
  if(SIM&&s==="P"&&!G.over){ if(G.turnNo>=SIM.maxTurns){G.over=true;G.winner=null;SIM.draw=true;return;} simSwap(); return _startTurnSIM.call(this,"O"); }
  return _startTurnSIM.apply(this,arguments);
});

// Fenêtre de contre (Defy, Wind Wall…) : le camp « P » (inactif) ne pouvait jamais payer, donc ne contrait jamais.
// On échange les camps le temps de la fenêtre pour qu'il décide et paie comme le bot (aiWantsCounter, aiPay).
RULES.layer("counterWindow",{id:"sim:30",order:1000,file:"legacy/sim.js",note:"Simulation : le camp inactif peut contrer comme le bot"},_cwSIM=>async function(caster,k,T){
  if(!SIM||caster!=="O") return _cwSIM.apply(this,arguments);
  SIM.inResp=true;simSwap();SIM.inResp=false;
  try{return await _cwSIM.call(this,"P",k,T);}
  finally{SIM.inResp=true;simSwap();SIM.inResp=false;}
});

RULES.layer("startCombat",{id:"sim:32",order:10,file:"legacy/sim.js",note:""},_startCombatSIM=>async function(b,att){return _startCombatSIM.apply(this,arguments);});
// une partie : renvoie {win:"A"|"B"|null, turns, first:"A"|"B", score:[a,b]}
function simOneGame(dA,dB){
  return new Promise(res=>{
    let finished=false;
    const done=(err)=>{if(finished)return;finished=true;
      const P=SIM.flip?G.O:G.P, O=SIM.flip?G.P:G.O; // P = deck A
      let w=null; if(G.over&&G.winner&&!SIM.draw){const winA=(G.winner==="P")!==SIM.flip;w=winA?"A":"B";}
      res({log:window.SIM_KEEPLOG?G.log.map(l=>(SIM.flip?l.w:l.w)+"|"+l.t).reverse():undefined,flipEnd:SIM.flip,win:w,err:err||null,turns:Math.ceil(G.turnNo/2),first:SIM.firstA?"A":"B",score:[P.score,O.score]});};
    try{
      SIM.flip=false; SIM.draw=false;
      if(typeof AI_LEVEL!=="undefined"&&SIM.lvB) AI_LEVEL=SIM.lvB;
      newGame(dA,dB); G.gid=null; G.shownEnd=true; if(typeof REPLAY!=="undefined")REPLAY=null;
      SIM.firstA=G.first==="P";
      const lvA=SIM.lvA||AI_LEVEL; if(lvA===4&&typeof expMulligan==="function") expMulligan(G.P); else if(lvA===3&&L3F("mull")){const S=G.P;let m=0;for(let i=S.hand.length-1;i>=0&&m<2;i--){const k=S.hand[i];if(C[k]&&C[k].e>=5&&S.deck.length){S.deck.push(S.hand.splice(i,1)[0]);S.hand.push(S.deck.shift());m++;}}} // même main de départ « Difficile » pour les deux camps
      let guard;const gfn=()=>done("délai dépassé: act="+G.active+" ph="+G.phase+" combat="+!!G.combat+" busy="+G.busy+" choose="+!!G.choose+" pay="+!!G.pay+" prio="+G.prio+" log="+G.log.slice(0,3).map(l=>l.t).join(" / "));const gw=()=>{if(SIM_PAUSE||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH)){guard=_stSIM(gw,500);return;}gfn();};guard=_stSIM(gw,SIM.timeout);
      const poll=()=>{if(finished)return;if(typeof SIM_PAUSE!=="undefined"&&SIM_PAUSE){_stSIM(poll,20);return;}if(G.over){clearTimeout(guard);done();return;}
        if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}
        if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}
        if(G.combat){const sig=G.turnNo+"|"+G.log.length;if(SIM._sig!==sig){SIM._sig=sig;SIM._t=Date.now();}else if(Date.now()-SIM._t>4000&&!G.busy){SIM.resp=false;SIM._t=Date.now();if(G.combat){G.combat.defTried=true;resolveCombat().catch(()=>{});}}}
        if(G.combat&&!G.busy&&!SIM.resp){
          const c=G.combat; c.defActs=c.defActs||0;
          if(c.defActs<3&&!c.defTried){c.defTried=true;SIM.resp=true;
            (async()=>{try{SIM.inResp=true;simSwap();SIM.inResp=false;const acted=await aiCombatResponse();SIM.inResp=true;simSwap();SIM.inResp=false;if(acted&&G.combat){G.combat.defActs=(G.combat.defActs||0)+1;G.combat.defTried=false;}}catch(e){}finally{SIM.inResp=false;SIM.resp=false;}
              if(G.combat&&!G.busy){const before=G.combat.aiActs;await onResolveClick();if(G.combat&&G.combat.aiActs>before)G.combat.defTried=false;}})();
          }else if(c.defTried){onResolveClick();}
        }
        _stSIM(poll,30);};
      poll();
      Promise.resolve(startTurn(G.first)).catch(e=>{clearTimeout(guard);done(String(e&&e.message||e)+" @ "+String(e&&e.stack||"").split("\n").slice(1,4).join(" < "));});
    }catch(e){done(String(e&&e.message||e));}
  });
}
async function runSimulation(dA,dB,n,level,onProgress,levelB){
  const wasHome=document.body.classList.contains("athome");
  const saved={G,...APP_RUNTIME.preferences.snapshotDecks(),REPLAY:typeof REPLAY!=="undefined"?REPLAY:null,lvl:typeof AI_LEVEL!=="undefined"?AI_LEVEL:2,modalHTML:null};
  const out=[];
  const origST=window.setTimeout;
  SIM={flip:false,maxTurns:80,timeout:(level>=3||levelB>=3)?90000:15000,cancel:false,lvA:level,lvB:levelB||level,persA:window.SIM_PERSA,persB:window.SIM_PERSB,abtest:!!window.SIM_ABTEST,abfeat:window.SIM_ABFEAT||null};
  if(typeof AI_LEVEL!=="undefined")AI_LEVEL=level;
  window.setTimeout=(f,ms,...a)=>origST(f,0,...a);
  try{
    const origRand=Math.random;
    for(let i=0;i<n&&!SIM.cancel;i++){
      if(typeof REPLAY!=="undefined")REPLAY=null;
      if(window.SIM_SEED!=null){let a=(window.SIM_SEED+i*7919)>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
      let r; try{r=await simOneGame(dA,dB);}finally{Math.random=origRand;} out.push(r);
      if(onProgress)await new Promise(ok=>{origST(()=>{onProgress(i+1,out);ok();},0);});
    }
  }finally{
    window.setTimeout=origST; SIM=null;
    setGameState(saved.G); APP_RUNTIME.preferences.restoreDecks(saved); if(typeof REPLAY!=="undefined")REPLAY=saved.REPLAY; if(typeof AI_LEVEL!=="undefined")AI_LEVEL=saved.lvl;
    try{if(G)render();}catch(e){}
    if(wasHome&&typeof showHome==="function"){showHome();}
  }
  return out;
}
// ---------- Interface ----------
function simStats(R){
  const ok=R.filter(r=>!r.err), wa=ok.filter(r=>r.win==="A").length, wb=ok.filter(r=>r.win==="B").length, d=ok.length-wa-wb;
  const n=wa+wb, p=n?wa/n:0, ci=n?1.96*Math.sqrt(p*(1-p)/n):0;
  const fa=ok.filter(r=>r.first==="A"), fb=ok.filter(r=>r.first==="B");
  const pf=L=>{const m=L.filter(r=>r.win).length;return m?Math.round(100*L.filter(r=>r.win==="A").length/m):0;};
  const avgT=ok.length?(ok.reduce((s,r)=>s+r.turns,0)/ok.length):0;
  return {wa,wb,d,n,p,ci,errs:R.length-ok.length,pfA:pf(fa),pfB:pf(fb),nfA:fa.length,nfB:fb.length,avgT};
}
function showSimulator(preA,preB){
  if(typeof NET!=="undefined"&&NET.on){toast("Indisponible pendant une partie en ligne.");return;}
  const keys=Object.keys(DECKS).filter(k=>k!=="train"&&k!=="net_guest").sort((a,b)=>(DECKS[a].custom?0:1)-(DECKS[b].custom?0:1)||DECKS[a].title.localeCompare(DECKS[b].title));
  const opt=sel=>keys.map(k=>`<option value="${k}" ${k===sel?"selected":""}>${DECKS[k].custom?"":""}${DECKS[k].title}</option>`).join("");
  const A=preA||(G&&G.P&&DECKS[G.P.deckKey]&&G.P.deckKey!=="train"?G.P.deckKey:"m_riven"), B=preB||(G&&G.O&&DECKS[G.O.deckKey]&&G.O.deckKey!=="train"?G.O.deckKey:"m_kennen");
  openModal(`<h2>Simulation de matchup</h2><p class="sum">Le bot joue les deux decks l'un contre l'autre en accéléré, sans toucher à ta partie en cours. Idéal pour tester un deck perso avant de le jouer.</p>
   <div class="simform"><label>Deck A<select id="simA">${opt(A)}</select></label><label>Deck B<select id="simB">${opt(B)}</select></label>
   <label>Parties<select id="simN"><option>20</option><option selected>50</option><option>100</option></select></label>
   <label>Niveau du bot<select id="simL"><option value="1">Facile</option><option value="2">Normal</option><option value="3" selected>Difficile</option><option value="4">Expert (lent : ~10 s par partie)</option></select></label></div>
   <div style="display:flex;gap:8px;margin:8px 0"><button class="btn primary" id="simgo">▶ Lancer</button><button class="btn" id="simstop" disabled>■ Arrêter</button><button class="btn" id="simclose">Fermer</button></div>
   <div id="simout"></div>`);
  $("simclose").onclick=()=>{if(SIM)SIM.cancel=true;closeModal();};
  $("simstop").onclick=()=>{if(SIM)SIM.cancel=true;};
  $("simgo").onclick=async()=>{
    if(G&&!G.over&&G.phase!=="mulligan"&&(G.active!=="P"||G.busy||G.combat||G.pay||G.choose)){const o=$("simout");if(o)o.innerHTML=`<p class="rvflag warn">Ta partie est en cours d'action (tour adverse ou combat). Lance la simulation pendant ton tour, quand rien n'est en attente.</p>`;return;}
    const a=$("simA").value,b=$("simB").value,n=+$("simN").value,l=+$("simL").value;
    const tA=DECKS[a].title,tB=DECKS[b].title;
    $("simgo").disabled=true;$("simstop").disabled=false;
    const t0=performance.now();
    const draw=(i,R,final)=>{const s=simStats(R);const pa=Math.round(100*s.p);
      const out=$("simout");if(!out)return;
      out.innerHTML=`<div class="simprog"><i style="width:${Math.round(100*i/n)}%"></i></div><p class="sum">${i}/${n} parties${final?` · terminé en ${((performance.now()-t0)/1000).toFixed(0)} s`:"…"}</p>
       <div class="simres"><div class="simbar"><span class="a" style="width:${pa}%">${tA} ${pa} %</span><span class="b" style="width:${100-pa}%">${100-pa} % ${tB}</span></div>
       <div class="hstats"><div><b>${s.wa}-${s.wb}</b><span>${tA} – ${tB}</span></div><div><b>± ${Math.round(100*s.ci)} pts</b><span>marge (95 %)</span></div><div><b>${s.avgT.toFixed(1)}</b><span>tours par partie</span></div>${s.d?`<div><b>${s.d}</b><span>nulles (80 tours)</span></div>`:""}</div>
       <p>Quand <b>${tA}</b> commence : ${s.pfA} % de victoires (${s.nfA} parties). Quand <b>${tB}</b> commence : ${tA} gagne ${s.pfB} % (${s.nfB} parties).</p>
       ${final?`<p><b>${s.n<10?"Trop peu de parties pour conclure.":Math.abs(s.p-.5)<=s.ci?"Matchup équilibré : l'écart reste dans la marge d'erreur.":s.p>.5?`${tA} est favori dans ce matchup.`:`${tB} est favori dans ce matchup.`}</b></p>`:""}
       ${s.errs?`<p class="sum">${s.errs} partie(s) interrompue(s) (bloquée(s) ou erreur), non comptée(s).</p>`:""}
       <p class="sum">Rappel : c'est le bot qui joue les deux decks, avec ses limites (il ne réagit qu'à son tour, ne bluffe pas). Le résultat mesure la force « brute » des listes, pas celle d'un joueur expérimenté.</p></div>`;};
    draw(0,[]);
    const R=await runSimulation(a,b,n,l,(i,R)=>draw(i,R,false));
    if(!$("simout"))return;
    draw(R.length,R,true);
    if($("simgo")){$("simgo").disabled=false;$("simstop").disabled=true;}
  };
}
// (accès au simulateur retiré de l'interface : le moteur reste utilisé par le bot Expert)
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
(function(){const s=document.createElement("style");s.textContent=`
.simform{display:grid;grid-template-columns:1fr 1fr;gap:8px}.simform label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--muted)}
.simform select{font:inherit;padding:6px;border-radius:8px;background:var(--panel2);color:var(--ink);border:1px solid var(--line)}
.simprog{height:8px;border-radius:5px;background:var(--panel2);overflow:hidden}.simprog i{display:block;height:100%;background:var(--gold)}
.simbar{display:flex;height:30px;border-radius:8px;overflow:hidden;margin:8px 0;font-size:13px;font-weight:600}
.simbar span{display:flex;align-items:center;padding:0 8px;white-space:nowrap;overflow:hidden;min-width:0}.simbar .a{background:#2f6f8f;color:#fff}.simbar .b{background:#8f3f3f;color:#fff;justify-content:flex-end}`;document.head.appendChild(s);})();
