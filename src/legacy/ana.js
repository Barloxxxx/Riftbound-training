// =====================================================================
// Analyse de partie : pour chacun de tes tours, on compare ce que tu as
// fait avec ce que le bot aurait fait à ta place, en simulant la suite.
// =====================================================================
const ANA={gid:null,snaps:[],res:null,busy:false,q:[],cap:null,remote:null,prog:0,listeners:new Set()};
const ANA_K=6;          // parties simulées par tour (mêmes tirages pour les deux branches)
const ANA_AHEAD=4;      // la simulation regarde 4 tours plus loin
const anaFl=w=>w==="P"?"O":w==="O"?"P":w;
function anaClone(g){const L=g.log,ch=g.choose,pa=g.pay;g.log=[];g.choose=null;g.pay=null;
  try{return structuredClone(g);}catch(e){return null;}finally{g.log=L;g.choose=ch;g.pay=pa;}}
// photo de la partie au début de chaque tour (partie réelle uniquement)
(function(){RULES.layer("startTurn",{id:"ana:12",order:50,file:"legacy/ana.js",note:"photo de la partie au début de chaque tour (partie réelle uniquement)"},_st=>async function(s){
  try{
    if(typeof SIM!=="undefined"&&SIM){
      const c=ANA.cap;
      if(c&&!c.lines&&G.turnNo>=c.n0){const cur=SIM.flip?anaFl(c.me):c.me;
        c.lines=anaLines(G.log,cur);
        c.score=[G[cur].score,G[anaFl(cur)].score];}
    }else if(G&&G.gid&&!G.over&&!G.puzzle&&!G.tuto&&!G.cbdemo&&!(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH)&&!(typeof NET!=="undefined"&&NET.on&&NET.role==="guest")){
      if(ANA.gid!==G.gid){ANA.gid=G.gid;ANA.snaps=[];ANA.res=null;}
      const c=anaClone(G);if(c)ANA.snaps.push({s,n:G.turnNo+1,g:c});
    }
  }catch(e){}
  return _st.apply(this,arguments);});})();
// lignes du journal écrites du point de vue du joueur analysé
const ANA_NOISE=/^—|canalis|pioche|^Mulligan|garde sa main|gardes ta main/i;
function anaPov(t){return t.replace(/^L'adversaire /,"").replace(/\bsa base\b/g,"ta base").replace(/\bses unités\b/g,"tes unités").replace(/\bl'adversaire\b/g,"tu").replace(/^./,c=>c.toUpperCase());}
function anaLines(log,cur){return [...log].reverse().filter(e=>e.who===cur).map(e=>cur==="P"?e.t:(e.g||anaPov(e.t))).filter(t=>t&&!ANA_NOISE.test(t)).slice(0,12);}
function anaEval(me){
  const cur=SIM&&SIM.flip?anaFl(me):me,op=anaFl(cur);
  if(G.over&&G.winner&&!SIM.draw)return G.winner===cur?1:0;
  const A=G[cur],B=G[op];
  const ctrl=s=>G.bfs.filter(b=>b.ctrl===s).length;
  const pv=s=>s*10+Math.max(0,s-4)*4+Math.max(0,s-6)*8;
  const sA=Math.min(7.5,A.score+ctrl(cur)*0.7),sB=Math.min(7.5,B.score+ctrl(op)*0.7);
  const mt=s=>allUnits().filter(u=>u.owner===s).reduce((n,u)=>n+might(u),0);
  const v=pv(sA)-pv(sB)+(mt(cur)-mt(op))*0.5+(A.hand.length-B.hand.length)*1.2+(A.runes.length-B.runes.length)*0.6;
  return 1/(1+Math.exp(-v/16));
}
async function anaRoll(g0,side,me,seed,maxTurns,cap){
  setGameState(structuredClone(g0));G.gid=null;G.shownEnd=true;G.combat=null;G.choose=null;G.pay=null;G.log=[];
  const rnd=expSeeded(seed);expShuffle(G.P.deck,rnd);expShuffle(G.O.deck,rnd);
  if(typeof REPLAY!=="undefined")REPLAY=null;
  SIM={flip:false,maxTurns,timeout:6000,cancel:false,lvA:3,lvB:3,rollout:true};
  AI_LEVEL=3;Math.random=expSeeded(seed^0x2545f491);
  ANA.cap=cap?{n0:G.turnNo+1,me,lines:null}:null;
  let finished=false;
  const tick=()=>{if(finished)return;
    if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}
    if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}
    if(G.combat&&!G.busy)onResolveClick();
    _stSIM(tick,0);};
  tick();
  const pr=(async()=>{await startTurn(side);})();
  const ok=await Promise.race([pr.then(()=>1,()=>1),new Promise(r=>_stSIM(()=>r(0),SIM.timeout))]);
  if(ANA.cap&&!ANA.cap.lines){const c=ANA.cap,cur=SIM.flip?anaFl(me):me;c.lines=anaLines(G.log,cur);}
  const v=anaEval(me);
  if(!ok){G.over=true;SIM.cancel=true;await Promise.race([pr.catch(()=>{}),new Promise(r=>_stSIM(r,3000))]);}
  finished=true;const lines=ANA.cap&&ANA.cap.lines;ANA.cap=null;
  return {v,lines};
}
function anaNotify(){ANA.listeners.forEach(f=>{try{f();}catch(e){}});}
// src : {gid, snaps, me, result}
async function anaRun(src){
  if(ANA.busy)return;ANA.busy=true;ANA.prog=0;ANA.res=null;anaNotify();
  const mine=src.snaps.filter(x=>x.s===src.me&&x.n>=1);
  const out=[];
  const st0=_stSIM;
  for(let i=0;i<mine.length;i++){
    const S=mine[i],next=src.snaps.find(x=>x.n===S.n+1);
    const saved={G,SIM:typeof SIM!=="undefined"?SIM:null,lvl:AI_LEVEL,rep:typeof REPLAY!=="undefined"?REPLAY:null,st:window.setTimeout,rand:Math.random,undo:APP_RUNTIME.history.snapshotStack(),net:NET.on};
    let ai=0,act=0,lines=null,score=null;
    EXP_DEPTH=1;SIM_PAUSE=true;NET.on=false;window.setTimeout=(f,ms,...a)=>st0(f,0,...a);
    try{
      for(let k=0;k<ANA_K;k++){const seed=(S.n*7919+k*104729)>>>0;
        const a=await anaRoll(S.g,S.s,src.me,seed,S.n+ANA_AHEAD,k===0);ai+=a.v;if(k===0){lines=a.lines;}
        act+=next?(await anaRoll(next.g,next.s,src.me,seed,S.n+ANA_AHEAD,false)).v:src.result;}
    }catch(e){console.warn("analyse",e);}
    finally{
      setGameState(saved.G);SIM=saved.SIM;AI_LEVEL=saved.lvl;if(typeof REPLAY!=="undefined")REPLAY=saved.rep;
      window.setTimeout=saved.st;Math.random=saved.rand;NET.on=saved.net;
      if(saved.undo){APP_RUNTIME.history.restoreStack(saved.undo);}
      EXP_DEPTH=0;SIM_PAUSE=false;
    }
    ai/=ANA_K;act/=ANA_K;
    out.push({n:S.n,ai,act,d:ai-act,lines});
    ANA.prog=(i+1)/mine.length;anaNotify();
    await new Promise(r=>st0(r,30));
  }
  const loss=out.reduce((n,t)=>n+Math.max(0,t.d),0)/Math.max(1,out.length);
  ANA.res={gid:src.gid,me:src.me,turns:out,acc:Math.max(0,Math.min(100,Math.round(100-loss*250))),at:Date.now()};
  ANA.busy=false;
  const q=ANA.q.splice(0);q.forEach(m=>{try{netOnMessage(m);}catch(e){}});
  anaNotify();
}
function anaTag(d){return d>=0.15?{c:"bad",t:"Erreur"}:d>=0.07?{c:"warn",t:"Imprécision"}:d<=-0.04?{c:"good",t:"Mieux que le bot"}:{c:"ok",t:"Bon tour"};}
// ---------- l'invité récupère les photos de l'hôte ----------
(function(){VIEW.layer("netOnMessage",{id:"ana:98",order:90,file:"legacy/ana.js",note:"---------- l'invité récupère les photos de l'hôte ----------"},_nm=>function(m){
  if(ANA.busy&&!(m&&(m.t==="anas"||m.t==="anainfo"))){ANA.q.push(m);return;}
  if(m&&m.t==="anareq"){
    if(NET.role==="host"&&G&&ANA.gid===G.gid&&G.over){const list=ANA.snaps;netSend({t:"anainfo",gid:G.gid,total:list.length});
      list.forEach((x,i)=>setTimeout(()=>netSend({t:"anas",gid:G.gid,i,s:x.s,n:x.n,g:ser(x.g)}),80*i));}
    else netSend({t:"anainfo",gid:null,total:0});
    return;}
  if(m&&m.t==="anainfo"){if(ANA.remote){if(!m.total){ANA.remote.fail=true;anaNotify();}else{ANA.remote.total=m.total;ANA.remote.hgid=m.gid;}}return;}
  if(m&&m.t==="anas"){const R=ANA.remote;if(!R)return;try{R.got[m.i]={s:m.s,n:m.n,g:deser(m.g)};}catch(e){}
    R.cnt=R.got.filter(Boolean).length;anaNotify();
    if(R.total&&R.cnt>=R.total&&!R.started){R.started=true;anaRun({gid:R.gid,snaps:R.got,me:"O",result:R.result});}
    return;}
  return _nm.apply(this,arguments);});})();
// ---------- point d'entrée pour le rejeu ----------
function anaState(R){
  if(R&&R.meta&&!R.meta.gid&&typeof REPLAY!=="undefined"&&R===REPLAY&&G&&G.gid)R.meta.gid=G.gid;
  const gid=R&&R.meta&&R.meta.gid;
  if(ANA.res&&ANA.res.gid===gid)return {st:"done",res:ANA.res};
  if(ANA.busy)return {st:"run",p:ANA.prog};
  if(ANA.remote&&ANA.remote.gid===gid&&!ANA.remote.fail)return {st:"dl",p:ANA.remote.total?ANA.remote.cnt/ANA.remote.total:0};
  if(!gid||!G||G.gid!==gid)return {st:"no",why:"L'analyse se lance sur la partie que tu viens de jouer, juste après la fin (elle a besoin de l'état complet de chaque tour)."};
  if(!G.over)return {st:"no",why:"Termine la partie (ou abandonne-la) pour lancer l'analyse."};
  const guest=typeof NET!=="undefined"&&NET.on&&NET.role==="guest";
  if(guest)return {st:"ready",guest:true};
  if(ANA.gid!==gid||ANA.snaps.length<2)return {st:"no",why:"Pas assez de tours enregistrés pour cette partie."};
  return {st:"ready"};
}
function anaStart(R){
  const s=anaState(R);if(s.st!=="ready")return;
  const res=G.winner==="P"?1:G.winner?0:0.5;
  if(s.guest){ANA.remote={gid:R.meta.gid,got:[],cnt:0,total:0,result:res};netSend({t:"anareq"});anaNotify();
    setTimeout(()=>{if(ANA.remote&&!ANA.remote.total&&!ANA.busy&&!ANA.res){ANA.remote.fail=true;toast("L'hôte n'a pas répondu : l'analyse n'est pas disponible.");anaNotify();}},12000);return;}
  anaRun({gid:G.gid,snaps:ANA.snaps,me:"P",result:res});
}
function anaPct(v){return Math.round(v*100)+" %";}
function anaChart(T){
  if(T.length<2)return "";
  const W=600,H=150,px=i=>18+i*(W-36)/(T.length-1),py=v=>12+(1-v)*(H-30);
  const pts=T.map((t,i)=>`${px(i).toFixed(1)},${py(t.act).toFixed(1)}`).join(" ");
  const ai=T.map((t,i)=>`${px(i).toFixed(1)},${py(t.ai).toFixed(1)}`).join(" ");
  return `<svg class="anchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Tes chances de victoire tour par tour">
    <line x1="18" x2="${W-18}" y1="${py(.5)}" y2="${py(.5)}" class="mid"/>
    <polyline points="${ai}" class="ai"/><polyline points="${pts}" class="me"/>
    ${T.map((t,i)=>`<circle cx="${px(i)}" cy="${py(t.act)}" r="5" class="${anaTag(t.d).c}" data-ann="${t.n}"><title>Tour ${Math.ceil(t.n/2)} : ${anaPct(t.act)}</title></circle>`).join("")}
    <text x="${W-20}" y="${py(.5)-5}" text-anchor="end" class="lb">50 %</text></svg>
    <div class="anleg"><span><i class="me"></i>Tes chances après ton tour</span><span><i class="ai"></i>Si le bot avait joué ton tour</span></div>`;
}
function anaPanelHTML(R){
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const s=anaState(R);
  if(s.st==="no")return `<p class="annote">${E(s.why)}</p>`;
  if(s.st==="ready")return `<p class="annote">Pour chacun de tes tours, on rejoue la suite de la partie plusieurs fois : une fois avec ce que tu as fait, une fois avec ce que le bot aurait fait à ta place. L'écart montre les tours où un autre choix était nettement meilleur.</p>
    <p class="annote">Compte environ 1 à 2 minutes. La partie terminée n'est pas modifiée.</p><button class="anbtn" data-ana="go">Lancer l'analyse</button>`;
  if(s.st==="dl")return `<p class="annote">Récupération de la partie chez l'hôte… ${Math.round(s.p*100)} %</p><div class="anbar"><i style="width:${Math.round(s.p*100)}%"></i></div>`;
  if(s.st==="run")return `<p class="annote">Analyse en cours… ${Math.round(s.p*100)} %</p><div class="anbar"><i style="width:${Math.round(s.p*100)}%"></i></div><p class="annote">Tu peux continuer à regarder le rejeu pendant ce temps.</p>`;
  const r=s.res,T=r.turns,cnt=c=>T.filter(t=>anaTag(t.d).c===c).length;
  const RS=R.snaps||[];
  const mine=n=>RS.filter(x=>x.n===n&&x.w==="P").map(x=>x.t).filter(t=>t&&!ANA_NOISE.test(t)).slice(0,12);
  return `<div class="ansum"><div class="anacc"><b>${r.acc}</b><small>/100</small><span>Précision</span></div>
      <div class="ancnt"><span class="bad">${cnt("bad")} erreur${cnt("bad")>1?"s":""}</span><span class="warn">${cnt("warn")} imprécision${cnt("warn")>1?"s":""}</span><span class="ok">${cnt("ok")} bon${cnt("ok")>1?"s":""} tour${cnt("ok")>1?"s":""}</span><span class="good">${cnt("good")} mieux que le bot</span></div></div>
    ${anaChart(T)}
    <p class="annote">Les pourcentages sont des estimations (quelques parties simulées par tour, avec un bot de niveau Difficile) : regarde surtout les grands écarts.</p>
    <div class="anlist">${T.map(t=>{const g=anaTag(t.d),me=mine(t.n);return `<details class="anturn ${g.c}" ${g.c==="bad"?"open":""}><summary><b>Tour ${Math.ceil(t.n/2)}</b><span class="antag">${g.t}</span><span class="anv">${anaPct(t.act)}${Math.abs(t.d)>=0.03?` · bot ${anaPct(t.ai)} (${t.d>0?"+":""}${Math.round(t.d*100)})`:""}</span></summary>
      <div class="ancols"><div><h5>Ce que tu as fait</h5>${me.length?`<ul>${me.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="annote">Rien de notable (tour passé).</p>`}</div>
      <div><h5>Ce que le bot aurait fait</h5>${t.lines&&t.lines.length?`<ul>${t.lines.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="annote">Elle aurait passé son tour.</p>`}</div></div>
      <button class="anbtn sm" data-ann="${t.n}">Voir ce tour dans le rejeu</button></details>`;}).join("")}</div>`;
}
window.anaState=anaState;window.anaStart=anaStart;window.anaPanelHTML=anaPanelHTML;window.ANA=ANA;
(function(){const s=document.createElement("style");s.textContent=`
.r2ana{position:absolute;inset:0;z-index:3;background:#0d0b16;display:none;flex-direction:column}.r2ana.on{display:flex}
.r2abody{flex:1;overflow:auto;padding:0 14px 18px;max-width:900px;margin:0 auto;width:100%;box-sizing:border-box}
.annote{font-size:13px;opacity:.8;line-height:1.45;margin:8px 0}
.anbtn{border:1px solid #e8c674;background:#e8c674;color:#1a1408;border-radius:11px;padding:11px 16px;font-weight:800;margin-top:6px}.anbtn.sm{padding:7px 12px;font-size:12.5px;background:#ffffff10;color:#f0d38a;border-color:#d9b45f88}
.anbar{height:8px;border-radius:99px;background:#ffffff14;overflow:hidden}.anbar i{display:block;height:100%;background:#e8c674;transition:width .3s}
.ansum{display:flex;gap:14px;align-items:center;margin:6px 0 10px;flex-wrap:wrap}
.anacc{display:flex;flex-direction:column;align-items:center;justify-content:center;width:96px;height:96px;border-radius:50%;border:3px solid #e8c674;flex:none}
.anacc b{font:700 30px Cinzel,Georgia,serif;color:#e8c674;line-height:1}.anacc small{font-size:11px;opacity:.6}.anacc span{font-size:11px;opacity:.8;margin-top:2px}
.ancnt{display:flex;flex-wrap:wrap;gap:6px}.ancnt span{font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:99px;background:#ffffff0c;border-left:3px solid}
.ancnt .bad,.anturn.bad{border-color:#e05050}.ancnt .warn,.anturn.warn{border-color:#e0a03b}.ancnt .ok,.anturn.ok{border-color:#5d8fd6}.ancnt .good,.anturn.good{border-color:#4fae7a}
.anchart{width:100%;height:150px;display:block;background:#ffffff06;border-radius:10px}
.anchart .mid{stroke:#ffffff22;stroke-dasharray:4 4}.anchart polyline{fill:none;stroke-width:2.5}.anchart .me{stroke:#e8c674}.anchart .ai{stroke:#8a86a8;stroke-dasharray:5 4;stroke-width:1.8}
.anchart circle{stroke:#0d0b16;stroke-width:2;cursor:pointer}.anchart circle.bad{fill:#e05050}.anchart circle.warn{fill:#e0a03b}.anchart circle.ok{fill:#5d8fd6}.anchart circle.good{fill:#4fae7a}.anchart .lb{fill:#ffffff55;font-size:11px}
.anleg{display:flex;gap:14px;font-size:11.5px;opacity:.8;margin:4px 0}.anleg i{display:inline-block;width:16px;height:3px;vertical-align:middle;margin-right:5px;background:#e8c674}.anleg i.ai{background:#8a86a8}
.anlist{display:flex;flex-direction:column;gap:7px;margin-top:8px}
.anturn{color:#eee6d2;border-radius:11px;background:#ffffff08;border-left:4px solid;padding:0 10px}
.anturn summary{display:flex;gap:10px;align-items:center;padding:10px 0;cursor:pointer;list-style:none;flex-wrap:wrap}.anturn summary::-webkit-details-marker{display:none}
.antag{font-size:12px;font-weight:800;padding:2px 8px;border-radius:99px;background:#ffffff12}.anturn.bad .antag{color:#ff9b9b}.anturn.warn .antag{color:#f3c06a}.anturn.good .antag{color:#8fe0b0}
.anv{margin-left:auto;font-size:12.5px;opacity:.85;font-variant-numeric:tabular-nums}
.ancols{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-bottom:6px}.ancols h5{margin:0 0 4px;font-size:12px;color:#e8c674}.ancols ul{margin:0;padding-left:16px;font-size:12.5px;line-height:1.45}
.anturn .anbtn{margin:4px 0 10px}
@media(max-width:600px){.ancols{grid-template-columns:1fr}}
.r2tb.anbad i,.r2tb.anwarn i,.r2tb.angood i{display:block}.r2tb.anbad i{background:#e05050}.r2tb.anwarn i{background:#e0a03b}.r2tb.angood i{background:#4fae7a}
.r2anl{margin-top:5px;font-size:12.5px;padding:5px 9px;border-radius:8px;background:#ffffff0a;border-left:3px solid}.r2anl.bad{border-color:#e05050}.r2anl.warn{border-color:#e0a03b}.r2anl.ok{border-color:#5d8fd6}.r2anl.good{border-color:#4fae7a}
.r2ab{border-color:#4fae7a88!important;color:#9fe3bd!important}`;document.head.appendChild(s);})();
// ---------- l'invité enregistre aussi son rejeu (il reçoit l'état de l'hôte après chaque action) ----------
(function(){let seen=0,last=null;VIEW.layer("guestApply",{id:"ana:193",order:60,file:"legacy/ana.js",note:"---------- l'invité enregistre aussi son rejeu (il reçoit l'état de l'hôte après chaque action) ----"},_ga=>function(){const r=_ga.apply(this,arguments);
  try{if(G&&G.P&&G.gid&&typeof rpNew==="function"){
    if(!REPLAY||REPLAY.meta.gid!==G.gid){rpNew();REPLAY.meta.gid=G.gid;REPLAY.meta.online=true;seen=G.log.length;last={k:G.log[0]?G.log[0].who+"|"+G.log[0].t:"",len:G.log.length};rpSnap("Début de la partie.","S");}
    const key=e=>e?e.who+"|"+e.t:"";let k=G.log.length-seen;
    if(last){const j=G.log.findIndex((e,i)=>key(e)===last.k&&G.log.length-i===last.len);if(j>=0)k=j;else{const j2=G.log.findIndex(e=>key(e)===last.k);k=j2>=0?j2:Math.min(1,G.log.length);}}
    if(k>0)G.log.slice(0,k).reverse().forEach(e=>rpSnap(e.t,e.who));
    seen=G.log.length;last={k:key(G.log[0]),len:G.log.length};
  }}catch(e){}return r;});})();
