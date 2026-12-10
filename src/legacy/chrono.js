// =====================================================================
// Partie chronométrée (règle de tournoi) : quand le temps est écoulé, le joueur
// actif finit son tour, puis on joue 3 tours supplémentaires. Ensuite, un joueur
// gagne s'il a au moins 2 points d'avance ; sinon, la partie est nulle.
// =====================================================================
const CHRONO={get on(){try{return APP_RUNTIME.storage.getItem("rb_chrono")==="1";}catch(e){return false;}},
  get min(){try{return +APP_RUNTIME.storage.getItem("rb_chrono_min")||50;}catch(e){return 50;}},
  set(on,min){try{APP_RUNTIME.storage.setItem("rb_chrono",on?"1":"0");if(min)APP_RUNTIME.storage.setItem("rb_chrono_min",min);}catch(e){}}};
const CH_EXTRA=3;
function chronoFmt(ms){ms=Math.max(0,ms);const s=Math.ceil(ms/1000),m=Math.floor(s/60);return `${m}:${String(s%60).padStart(2,"0")}`;}
function chronoTick(){
  const el=$("chrono"); const C0=G&&G.chrono;
  if(!el) return;
  if(!C0||G.over&&!C0.result){el.style.display="none";return;}
  el.style.display="";
  if(C0.result){el.className="chrono done";el.innerHTML=`<small>Temps écoulé</small><b>${C0.result}</b>`;return;}
  if(!C0.called){
    const left=C0.end-Date.now();
    el.className="chrono"+(left<5*60000?" warn":"")+(left<60000?" crit":"");
    el.innerHTML=`<small>Temps restant</small><b>${chronoFmt(left)}</b>`;
    if(left<=0) chronoCall();
  }else{
    const n=Math.max(0,G.turnNo-C0.calledTurn);
    el.className="chrono called";
    el.innerHTML=`<small>Temps écoulé</small><b>${n===0?"fin du tour":"tour supp. "+Math.min(n,CH_EXTRA)+"/"+CH_EXTRA}</b>`;
  }
}
function chronoCall(){
  const C0=G.chrono; if(!C0||C0.called) return;
  C0.called=true; C0.calledTurn=G.turnNo;
  log(`Temps écoulé ! ${G.active==="P"?"Tu termines":"L'adversaire termine"} ce tour, puis on joue ${CH_EXTRA} tours supplémentaires. Ensuite, il faudra 2 points d'avance pour gagner, sinon c'est un match nul.`,"S");
  try{SND.play("turn");}catch(e){}
  toast("Temps écoulé : fin du tour, puis 3 tours supplémentaires.");
  render();
}
function chronoFinish(){
  const C0=G.chrono, d=G.P.score-G.O.score;
  if(d>=2){G.winner="P";C0.result=`Victoire aux points (${G.P.score}-${G.O.score})`;}
  else if(d<=-2){G.winner="O";C0.result=`Défaite aux points (${G.P.score}-${G.O.score})`;}
  else{G.winner=null;G.draw=true;C0.result=`Match nul (${G.P.score}-${G.O.score})`;}
  log(`Fin des tours supplémentaires : ${C0.result}. (Il faut 2 points d'avance pour gagner au temps.)`,"S");
  G.over=true; render();
}
(function(){
  // réglage dans la fenêtre « Nouvelle partie »
  const box=$("mbox");
  new MutationObserver(()=>{
    const sg=$("startgame"); if(!sg||$("chronorow")) return;
    const row=document.createElement("div");row.id="chronorow";row.className="chronorow";
    const on=CHRONO.on, min=CHRONO.min;
    row.innerHTML=`<label><input type="checkbox" id="chronoon" ${on?"checked":""}> <b>Partie chronométrée</b></label>
      <select id="chronomin" ${on?"":"disabled"}>${[15,25,35,50,60].map(m=>`<option value="${m}" ${m===min?"selected":""}>${m} min</option>`).join("")}</select>
      <span class="sum">Comme en tournoi : à la fin du temps, on finit le tour puis 3 tours supplémentaires ; il faut ensuite 2 points d'avance pour gagner, sinon c'est nul.</span>`;
    (sg.parentElement||box).before(row);
    $("chronoon").onchange=e=>{CHRONO.set(e.target.checked);$("chronomin").disabled=!e.target.checked;};
    $("chronomin").onchange=e=>CHRONO.set(true,+e.target.value);
  }).observe(box,{childList:true,subtree:true});
  // démarrage
  
  VIEW.layer("newGame",{id:"chrono:60",order:110,file:"legacy/chrono.js",note:""},_ng=>function(pk,ok){const r=_ng.apply(this,arguments);
    try{if(G&&CHRONO.on&&!(typeof NET!=="undefined"&&NET.on)&&pk!=="train"&&ok!=="train"&&!(typeof SIM!=="undefined"&&SIM)&&!G.puzzle){
      G.chrono={end:Date.now()+CHRONO.min*60000,min:CHRONO.min,called:false};log(`Partie chronométrée : ${CHRONO.min} minutes.`,"S");render();}}catch(e){}
    return r;});
  // les tours supplémentaires
  
  RULES.layer("startTurn",{id:"chrono:66",order:40,file:"legacy/chrono.js",note:""},_st=>async function(s){
    const C0=G&&G.chrono;
    if(C0&&!C0.called&&Date.now()>=C0.end) chronoCall();
    if(C0&&C0.called&&!G.over&&G.turnNo>=C0.calledTurn+CH_EXTRA){chronoFinish();return;}
    return _st.apply(this,arguments);});
  // affichage
  
  VIEW.layer("render",{id:"chrono:73",order:300,file:"legacy/chrono.js",note:""},_r=>function(){const r=_r.apply(this,arguments);
    try{let el=$("chrono");if(!el){const ti=$("turninfo");if(ti){el=document.createElement("div");el.id="chrono";el.className="chrono";ti.after(el);}}
      chronoTick();
      if(G&&G.over&&G.chrono&&G.chrono.result&&$("modal").classList.contains("show")){const h=$("mbox").querySelector("h2");
        if(h&&!h.dataset.ch&&/Victoire|Défaite|Victory|Defeat/.test(h.textContent)){h.dataset.ch=1;h.textContent=G.draw?"Match nul":G.winner==="P"?"Victoire aux points":"Défaite aux points";
          const p=document.createElement("p");p.className="sum";p.textContent=`Temps écoulé après ${G.chrono.min} minutes et ${CH_EXTRA} tours supplémentaires. Il fallait 2 points d'avance pour gagner.`;h.after(p);}}
    }catch(e){}
    return r;});
  setInterval(()=>{try{if(typeof SIM!=="undefined"&&SIM)return;chronoTick();}catch(e){}},1000);
  const css=`
.chrono{display:flex;flex-direction:column;align-items:center;line-height:1.15;padding:4px 10px;border-radius:10px;border:1px solid var(--line);background:#0f1018;min-width:86px}
.chrono small{font-size:10.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}.chrono b{font:700 17px var(--display);color:var(--ink);font-variant-numeric:tabular-nums}
.chrono.warn b{color:#e3b45a}.chrono.crit{border-color:#e2554f}.chrono.crit b{color:#ff7a6e;animation:chpulse 1s infinite}
.chrono.called{border-color:#e2554f}.chrono.called b{color:#ff9a86;font-size:13px}.chrono.done b{font-size:13px;color:var(--gold)}
@keyframes chpulse{50%{opacity:.55}}
body.rfboard .top{grid-template-columns:auto 1fr auto auto auto}
.chronorow{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0 4px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel2)}
.chronorow select{padding:4px 8px;border-radius:8px;background:var(--panel);color:var(--ink);border:1px solid var(--line)}
.chronorow .sum{flex-basis:100%;margin:0}
@media (max-width:760px){.chrono{min-width:0;padding:2px 6px}.chrono small{display:none}}
`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
