// =====================================================================
// Didacticiel : « Les règles en animation » (explications pas à pas animées)
// + « Leçons interactives » (situations guidées sur le vrai plateau)
// =====================================================================
const TU=(()=>{try{return JSON.parse(APP_RUNTIME.storage.getItem("rb_tuto")||"{}");}catch(e){return {};}})();
function tuSave(){try{APP_RUNTIME.storage.setItem("rb_tuto",JSON.stringify(TU));}catch(e){}}

// ---------------------------------------------------------------------
// 1. Scènes animées
// ---------------------------------------------------------------------
// Petit moteur : une scène = des éléments posés sur une scène 640×300 + une suite d'étapes
// (délai, légende surlignée, action). Les éléments bougent grâce aux transitions CSS.
// Petit moteur v2 : une scène 720×340, des cartes aux vraies illustrations, des runes avec leur
// vrai skin, une loupe qui zoome sur une partie d'une carte (coût, Might, mot-clé…), des emplacements
// centrés automatiquement dans les zones.
const TSW=720, TSH=340, CW=58;
const tsH=w=>Math.round(w*1039/744);
const TS={stage:null,timers:[],els:{},geo:{}};
function tsClear(){TS.timers.forEach(t=>{clearTimeout(t);clearInterval(t);});TS.timers=[];TS.els={};TS.geo={};if(TS.stage)TS.stage.innerHTML="";}
function tsLater(ms,fn){TS.timers.push(setTimeout(()=>{try{fn();}catch(e){}},ms));}
function tsEl(id,cls,html,x,y,st=""){const d=document.createElement("div");d.className="ts-el "+cls;d.innerHTML=html;d.style.cssText=`left:${x}px;top:${y}px;${st}`;TS.stage.appendChild(d);if(id)TS.els[id]=d;return d;}
const tsE=id=>TS.els[id];
function tsMv(id,x,y){const e=tsE(id);if(e){e.style.left=x+"px";e.style.top=y+"px";}}
function tsC(id,add,rm){const e=tsE(id);if(!e)return;(add||"").split(" ").filter(Boolean).forEach(c=>e.classList.add(c));(rm||"").split(" ").filter(Boolean).forEach(c=>e.classList.remove(c));}
function tsT(id,html){const e=tsE(id);if(e)e.innerHTML=html;}
function tsXY(id){const e=tsE(id);return e?{x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:e.offsetWidth,h:e.offsetHeight}:{x:0,y:0,w:0,h:0};}
function tsPop(txt,x,y,cls=""){if(!TS.stage)return;const d=document.createElement("div");d.className="ts-pop "+cls;d.innerHTML=txt;d.style.left=x+"px";d.style.top=y+"px";TS.stage.appendChild(d);setTimeout(()=>d.remove(),cls.includes("long")?2600:1700);}
// texte flottant centré au-dessus d'un élément
function tsPopOn(id,txt,cls="",dy=-18){const p=tsXY(id);const e=tsE(id);if(e&&e.classList.contains("ts-zone")&&dy<20)dy=p.y>=60?-22:p.h-22;tsPop(txt,p.x+p.w/2,p.y+dy,"ctr "+cls);}
function tsDel(id){const e=tsE(id);if(e){e.style.opacity=0;setTimeout(()=>e.remove(),450);delete TS.els[id];}}
// --- cartes
const TS_ART={"Lucian":"s113","Fiora":"o232","Darius":"darius","Bingwen":"s127","Coup brutal":"punch","Cri de guerre":"disc","Falling Star":"star","Defy":"defy","Kai'Sa":"kaisa","Carte Hidden":"switch","Sentry":"sentry","Doran":"s095","Xin Zhao":"s176"};
const tsKey=k=>C[k]?k:(TS_ART[k]||k);
const tsImgOK=u=>u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u));
const tsImg=k=>{const u=typeof IMG!=="undefined"&&IMG[k]&&cardImg(k);return tsImgOK(u)?u:null;};
const tsArt=name=>{const k=tsKey(name);const u=tsImg(k);return u?{k,u}:null;};
const tsName=name=>{const k=tsKey(name);return C[k]?nm(k):name;};
const TS_TY={unit:"Unité",spell:"Sort",gear:"Équipement"};
function tsCardHTML(k,u){const c=C[k]||{name:k};
  const pw=Object.entries(c.p||{}).map(([d,n])=>`<i class="d-${d}"></i>`.repeat(n)).join("");
  return (u?`<img class="ts-cimg" src="${u}" alt="" onerror="this.parentNode.classList.remove('art');this.remove()">`:"")+
    `<span class="ts-cost">${c.e!=null?c.e:""}</span><span class="ts-pws">${pw}</span>${c.might!=null?`<span class="ts-mt">${c.might}</span>`:""}<b class="ts-nm">${esc(c.name||k)}</b><small class="ts-ty">${TS_TY[c.type]||""}</small>`;}
function tsCard(id,k,x,y,o={}){k=tsKey(k);const c=C[k]||{};const w=o.w||CW,h=tsH(w);const u=o.url||tsImg(k);
  const e=tsEl(id,`ts-card d-${o.dom||c.dom||"B"} ${u?"art":""} ${o.cls||""}`,o.html||tsCardHTML(k,u),x,y,`width:${w}px;height:${h}px;font-size:${(w/58*9.5).toFixed(1)}px`);e.dataset.k=k;return e;}
// carte face cachée
function tsBack(id,x,y,w=CW){return tsEl(id,"ts-card back","",x,y,`width:${w}px;height:${tsH(w)}px`);}
// carte illustrée quelconque (Légende…)
function tsPic(id,url,label,x,y,w=CW,cls=""){return tsEl(id,`ts-card ${tsImgOK(url)?"art":""} ${cls}`,`${tsImgOK(url)?`<img class="ts-cimg" src="${url}" alt="" onerror="this.parentNode.classList.remove('art');this.remove()">`:""}<b class="ts-nm">${label}</b>`,x,y,`width:${w}px;height:${tsH(w)}px;font-size:${(w/58*9.5).toFixed(1)}px`);}
// pastille (Might modifiée, dégâts…) dans le coin d'une carte
function tsBadge(id,txt,cls="",pos="tr"){const e=tsE(id);if(!e)return;let b=e.querySelector(".ts-bdg."+pos);if(!txt){if(b)b.remove();return;}if(!b){b=document.createElement("span");b.className="ts-bdg "+pos;e.appendChild(b);}b.className=`ts-bdg ${pos} ${cls}`;b.innerHTML=txt;b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump");}
// --- zones et emplacements centrés
function tsZone(id,label,x,y,w,h,cls=""){TS.geo[id]={x,y,w,h};return tsEl(id,"ts-zone "+cls,`<span>${label}</span>`,x,y,`width:${w}px;height:${h}px`);}
function tsSlot(z,i,n,o={}){const g=TS.geo[z];const w=o.w||CW,h=o.h||tsH(w),gap=o.gap!=null?o.gap:14,top=o.top!=null?o.top:16;const tot=n*w+(n-1)*gap;return {x:Math.round(g.x+(g.w-tot)/2+i*(w+gap)),y:Math.round(g.y+top+(g.h-top-h)/2)};}
const tsPut=(id,z,i,n,o)=>{const p=tsSlot(z,i,n,o);tsMv(id,p.x,p.y);};
const tsCardAt=(id,k,z,i,n,o={})=>{const p=tsSlot(z,i,n,o);return tsCard(id,k,p.x,p.y,o);};
// --- runes (vrai skin choisi dans « Skin des runes »)
const RW=36;
function tsRuneURL(d){const u=typeof runeImg==="function"?runeImg(d):null;return tsImgOK(u)?u:null;}
function tsRune(id,d,x,y,w=RW){const u=tsRuneURL(d);return tsEl(id,`ts-rune d-${d} ${u?"img":""}`,u?`<img src="${u}" alt="" onerror="this.parentNode.classList.remove('img');this.remove()">`:`<b>${({F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"})[d]}</b>`,x,y,`width:${w}px;height:${tsH(w)}px`);}
const tsRuneAt=(id,d,z,i,n,o={})=>{const p=tsSlot(z,i,n,Object.assign({w:RW,gap:20},o));return tsRune(id,d,p.x,p.y,o.w||RW);};
// --- paquets (deck, paquet de runes) avec compteur
function tsPile(id,label,x,y,n,w=50){const e=tsEl(id,"ts-pile",`<i></i><i></i><i></i><span>${label}</span><em>${n}</em>`,x,y,`width:${w}px;height:${tsH(w)}px`);return e;}
function tsPileN(id,n){const e=tsE(id);const m=e&&e.querySelector("em");if(m){m.textContent=n;m.classList.remove("bump");void m.offsetWidth;m.classList.add("bump");}}
// --- réserve d'énergie / Puissance
const DOMFR={F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"};
function tsPool(id,x,y){return tsEl(id,"ts-pool2",`<span class="pe">Énergie <b>0</b></span>`,x,y);}
function tsPoolSet(id,e,p={},note=""){tsT(id,`<span class="pe">Énergie <b>${e}</b></span>${Object.entries(p).map(([d,n])=>`<span class="pp d-${d}">${DOMFR[d]} <b>${n}</b></span>`).join("")}${note?`<small>${note}</small>`:""}`);const el=tsE(id);if(el){el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");}}
// --- loupe : grande carte + anneaux sur une partie précise
const RING={cost:[2.5,3,18,12.5],power:[3,13.5,12,12.5],might:[73,3,23,11],name:[2,54.5,96,10],accel:[7,67.5,84,9.5],text:[6,66,88,24],type:[2,50.5,70,5.5]};
function tsLens(id,k,x,y,w=150){const e=tsCard(id,k,x,y,{w,cls:"lens pop"});return e;}
function tsRing(lid,part,label,o={}){const L=tsE(lid);if(!L)return;const r=RING[part];const p=tsXY(lid);
  const d=document.createElement("div");d.className="ts-ring "+(o.cls||"");d.style.cssText=`left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;L.appendChild(d);
  if(label){const cy=p.y+(r[1]+r[3]/2)/100*p.h;const right=o.side!=="left";
    const lx=right?p.x+p.w+16:p.x-16;
    const line=tsEl(null,"ts-rline"+(o.cls?" "+o.cls:""),"",right?p.x+(r[0]+r[2])/100*p.w:lx,cy,`width:${right?lx-(p.x+(r[0]+r[2])/100*p.w):p.x+r[0]/100*p.w-lx}px`);
    const lb=tsEl(null,"ts-rlab "+(right?"r":"l")+(o.cls?" "+o.cls:""),label,lx,cy,o.maxw?`max-width:${o.maxw}px`:"");
    d._extra=[line,lb];}
  return d;}
function tsRingsOff(lid){const L=tsE(lid);if(!L)return;L.querySelectorAll(".ts-ring").forEach(r=>{(r._extra||[]).forEach(x=>{x.style.opacity=0;setTimeout(()=>x.remove(),400);});r.remove();});}
function tsLensOff(lid){tsRingsOff(lid);tsC(lid,"gone");setTimeout(()=>tsDel(lid),350);}
// --- divers
function tsScore(id,label,v,x,y,cls=""){return tsEl(id,"ts-score "+cls,`${label} <b>${v}</b>/8`,x,y);}
function tsScoreSet(id,label,v){tsT(id,`${label} <b>${v}</b>/8`);tsC(id,"bump");setTimeout(()=>tsC(id,"","bump"),500);}
function tsPhases(y=8){["Réveil","Début","Canalisation","Pioche","Action","Fin"].forEach((p,i)=>tsEl("ph"+i,"ts-ph",p,36+i*108,y));}
function tsPhase(i){for(let j=0;j<6;j++){tsC("ph"+j,j===i?"on":"",j===i?"":"on");if(j<i)tsC("ph"+j,"past");else tsC("ph"+j,"","past");}}
function tsDmg(id,n){const p=tsXY(id);tsPop("−"+n,p.x+p.w/2,p.y+p.h/2-14,"ctr dmg");tsC(id,"hit");setTimeout(()=>tsC(id,"","hit"),500);}
// flèche de mouvement (pointillés)
function tsArrow(x1,y1,x2,y2,cls=""){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*180/Math.PI;const e=tsEl(null,"ts-arrow "+cls,"",x1,y1,`width:${L}px;transform:rotate(${a}deg)`);setTimeout(()=>{e.style.opacity=0;setTimeout(()=>e.remove(),400);},1600);return e;}
function tsArrowEl(a,b,cls=""){const p=tsXY(a),q=tsXY(b);return tsArrow(p.x+p.w/2,p.y+p.h/2,q.x+q.w/2,q.y+q.h/2,cls);}
function tsVs(id,x,y){return tsEl(id,"ts-vs",`<span class="me">Toi <b>0</b></span><i>contre</i><span class="op"><b>0</b> Adv.</span>`,x,y);}
function tsVsSet(id,a,b){tsT(id,`<span class="me">Toi <b>${a}</b></span><i>contre</i><span class="op"><b>${b}</b> Adv.</span>`);tsC(id,"bump");setTimeout(()=>tsC(id,"","bump"),500);}
const tsLegURL=k=>typeof LEGEND_IMG!=="undefined"&&LEGEND_IMG[k]?imgURL(LEGEND_IMG[k]):null;

// les règles en animation sont dans apprendre.js ; ce lecteur ne sert plus qu'à « Construire un deck » (deck_tuto.js)
let TS_IDX=0, TS_STEP=-1;
const tsList=()=>DECK_SCENES;
function playScene(){
  tsClear(); const sc=tsList()[TS_IDX]; TS_STEP=-1;
  const steps=sc.build()||[]; let t=0;
  document.querySelectorAll(".tscap").forEach(c=>c.classList.remove("on","done"));
  steps.forEach(([d,cap,fn])=>{t+=d;TS.timers.push(setTimeout(()=>{try{if(cap!=null){document.querySelectorAll(".tscap").forEach((c,i)=>{c.classList.toggle("on",i===cap);c.classList.toggle("done",i<cap);});}fn();}catch(e){}},t));});
  TS.timers.push(setTimeout(()=>{document.querySelectorAll(".tscap").forEach(c=>{c.classList.remove("on");c.classList.add("done");});const n=$("tsnext");if(n)n.classList.add("pulse");},t+1800));
  TU.seen=TU.seen||{}; TU.seen[sc.id]=1; tuSave();
}
function showRulesAnim(i){
  const SC=tsList();
  TS_IDX=Math.max(0,Math.min(SC.length-1,i||0));
  const sc=SC[TS_IDX];
  openModal(`<div class="tstop"><h2 style="margin:0">${sc.title}</h2><span class="sum">${TS_IDX+1}/${SC.length}</span></div>
    <div class="tsdots">${SC.map((s,j)=>`<button class="tsdot ${j===TS_IDX?"on":""} ${TU.seen&&TU.seen[s.id]?"seen":""}" data-tsi="${j}" title="${s.title}"></button>`).join("")}</div>
    <div class="tswrap"><div class="tsstage" id="tsstage"></div></div>
    <ol class="tscaps">${sc.caps.map(c=>`<li class="tscap">${c}</li>`).join("")}</ol>
    <div class="b3row"><button class="btn" id="tsprev" ${TS_IDX?"":"disabled"}>◀ Précédent</button><button class="btn" id="tsreplay">↻ Rejouer</button>
     ${TS_IDX<SC.length-1?`<button class="btn primary" id="tsnext">Suivant : ${SC[TS_IDX+1].title} ▶</button>`:`<button class="btn primary" id="tsend">✓ Terminé : construire mon deck guidé</button>`}
     <button class="btn" id="tsclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  TS.stage=$("tsstage");
  const fit=()=>{const w=TS.stage.parentElement.clientWidth;const sc=Math.min(1.45,w/TSW);TS.stage.style.transform=`scale(${sc})`;TS.stage.style.left=Math.max(0,(w-TSW*sc)/2)+"px";TS.stage.parentElement.style.height=(TSH*sc)+"px";};
  fit(); if(window.ResizeObserver){const ro=new ResizeObserver(fit);ro.observe(TS.stage.parentElement);}
  playScene();
  document.querySelectorAll("[data-tsi]").forEach(b=>b.onclick=()=>showRulesAnim(+b.dataset.tsi));
  $("tsprev").onclick=()=>showRulesAnim(TS_IDX-1);
  $("tsreplay").onclick=playScene;
  if($("tsnext")) $("tsnext").onclick=()=>showRulesAnim(TS_IDX+1);
  if($("tsend")) $("tsend").onclick=()=>{tsClear();TU.danim=1;tuSave();startDeckLesson();};
  $("tsclose").onclick=()=>{tsClear();closeModal();};
}

// ---------------------------------------------------------------------
// 2. Leçons interactives sur le vrai plateau
// ---------------------------------------------------------------------
const uOn=(b,k,w="P")=>G.bfs[b].units.some(u=>u.k===k&&u.owner===w);
const inBase=k=>G.P.base.some(u=>u.k===k);
const handEl=k=>[...document.querySelectorAll("#hand .hcard")][G.P.hand.indexOf(k)];
const unitEl=k=>{const u=G.P.base.find(x=>x.k===k);return u&&document.querySelector(`[data-u="${u.uid}"]`);};
const LESSONS=[]; // remplies par lecons.js
// --- Pendant une leçon, seules les actions demandées par la bulle sont possibles
function tuAllowed(tok){
  if(!TUL||!G||!G.tuto||G.active!=="P") return true;
  const st=LESSONS[TUL.i].steps[TUL.step];
  if(st.check&&!st.allow) return true;
  if(st.allow&&st.allow.includes(tok)) return true;
  toast(st.check?"Pas tout de suite : fais d'abord ce que demande la bulle ":"Lis la bulle puis clique « Suivant ▶ » ");
  const b=$("tububble"); if(b){b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");}
  return false;
}
 VIEW.layer("clickCard",{id:"tutorial:343",order:20,file:"legacy/tutorial.js",note:""},_clickCardTU=>function(i){const k=G&&G.P.hand[i];if(!tuAllowed("card:"+k))return;return _clickCardTU.apply(this,arguments);});
 VIEW.layer("clickUnit",{id:"tutorial:344",order:10,file:"legacy/tutorial.js",note:""},_clickUnitTU=>function(uid){const L=G&&locate(uid);if(L&&L.u.owner==="P"&&!tuAllowed("unit:"+L.u.k))return;return _clickUnitTU.apply(this,arguments);});
 VIEW.layer("moveSelP",{id:"tutorial:345",order:20,file:"legacy/tutorial.js",note:""},_moveSelTU=>function(dest){if(!tuAllowed("move:"+dest))return;return _moveSelTU.apply(this,arguments);});
let TUL=null; // leçon en cours {i, step}
function tuSetup(cfg){
  newGame("train","train"); closeModal();
  const P=G.P,O=G.O;
  G.gid=null; G.shownEnd=true; G.first="P"; G.turnNo=9; G.active="P"; G.phase="action"; G.combat=null; G.choose=null; G.pay=null;
  P.turns=4; O.turns=4; P.played=0; O.played=0; P.legendReady=true; O.legendReady=true;
  P.hand=[...cfg.hand]; P.trash=[]; P.champ=null; P.score=cfg.score[0]; P.scored=new Set();
  P.base=cfg.base.map(k=>mkUnit(k,"P",true)); P.runes=cfg.runes.map(d=>({dom:d,ready:true})); P.gear=[]; P.gearFree=[]; P.runeDeck=[...(cfg.runeDeck||[])];
  if(cfg.deck) P.deck=[...cfg.deck];
  O.hand=Array(cfg.oHand||0).fill("o139"); O.trash=[]; O.champ=null; O.score=cfg.score[1]; O.base=(cfg.oBase||[]).map(k=>mkUnit(k,"O",true)); O.runes=Array(cfg.oRunes||0).fill(0).map(()=>({dom:"B",ready:true})); O.gear=[]; O.gearFree=[]; O.runeDeck=[];
  G.bfs=cfg.bfs.map((b,j)=>({key:"plaine",...BFS.plaine,name:b.name,owner:j?"O":"P",ctrl:b.ctrl,units:b.units.map(([w,k])=>mkUnit(k,w,true)),hidden:null}));
  G.st=newStats(); G.log=[]; G.tuto=true;
  APP_RUNTIME.history.reset(false);
  if(typeof REPLAY!=="undefined") REPLAY=null;
}
function startLesson(i){
  if(typeof NET!=="undefined"&&NET.on){toast("Termine d'abord ta partie en ligne.");return;}
  const L=LESSONS[i]; if(!L) return;
  if(typeof hideHome==="function") hideHome();
  tuSetup(L.setup); TUL={i,step:0};
  log(`Leçon ${i+1} : ${L.title}`,"S");
  render(); tuBubble();
}
function tuTarget(st){
  try{const t=typeof st.target==="function"?st.target():st.target?document.querySelector(st.target):null;return t||null;}catch(e){return null;}
}
function tuBubble(){
  let b=$("tububble");
  if(!TUL||!G||!G.tuto){if(b)b.remove();document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));tuSpot(null);return;}
  const L=LESSONS[TUL.i], st=L.steps[TUL.step];
  if(!b){b=document.createElement("div");b.id="tububble";document.body.appendChild(b);}
  const last=TUL.step===L.steps.length-1;
  b.innerHTML=`<div class="tuh"><b>Leçon ${TUL.i+1} · ${L.title}</b><span>${TUL.step+1}/${L.steps.length}</span></div>
    <div class="tut">${st.say}</div>
    <div class="tub">${st.check?`<span class="sum">${st.endTurn?"À toi de jouer…":"À toi : fais l'action indiquée."}</span>`:`<button class="btn small primary" id="tunext">${last?"Terminer la leçon ✓":"Suivant ▶"}</button>`}
     <button class="btn small" id="tuprev" ${TUL.step?"":"disabled"} title="Étape précédente">◀</button><button class="btn small" id="turetry" title="Recommencer la leçon">↺</button><button class="btn small" id="tuquit">Quitter</button></div>`;
  if($("tunext")) $("tunext").onclick=()=>tuAdvance(true);
  $("tuprev").onclick=()=>{if(TUL.step&&!L.steps[TUL.step-1].check){TUL.step--;tuBubble();}else toast("Pour revenir en arrière, recommence la leçon (↺).");};
  $("turetry").onclick=()=>startLesson(TUL.i);
  $("tuquit").onclick=()=>{TUL=null;G.tuto=false;tuBubble();if(typeof showHome==="function")showHome();};
  tuHighlight();
}
// --- Projecteur : assombrit tout sauf la zone expliquée
let TU_SPOT_EL=null;
function tuSpot(el){
  let s=$("tuspot");
  TU_SPOT_EL=el||null;
  if(!el){if(s)s.classList.remove("on");return;}
  if(!s){s=document.createElement("div");s.id="tuspot";document.body.appendChild(s);}
  const r=el.getBoundingClientRect(), pad=8;
  if(!r.width&&!r.height){s.classList.remove("on");return;}
  s.style.left=(r.left-pad)+"px";s.style.top=(r.top-pad)+"px";s.style.width=(r.width+pad*2)+"px";s.style.height=(r.height+pad*2)+"px";
  s.classList.add("on");
}
const tuSpotRefresh=()=>{if(TU_SPOT_EL&&document.body.contains(TU_SPOT_EL))tuSpot(TU_SPOT_EL);else if(TU_SPOT_EL)tuSpot(null);};
window.addEventListener("scroll",tuSpotRefresh,true); window.addEventListener("resize",tuSpotRefresh);
function tuHighlight(){
  document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));
  if(!TUL){tuSpot(null);return;} const st=LESSONS[TUL.i].steps[TUL.step]; const t=tuTarget(st);
  // projecteur : seulement quand la zone est à regarder (pas pendant un paiement ou une fenêtre)
  tuSpot(t&&!$("modal").classList.contains("show")?t:null);
  const bb=$("tububble"); if(bb){let top=false;if(t){const r=t.getBoundingClientRect();top=r.bottom>innerHeight-210&&r.top>220;}bb.classList.toggle("tutop",top);bb.classList.remove("top");}
  if(t){t.classList.add("tuhl");
    if(!TUL.scrolled||TUL.scrolled!==TUL.step){TUL.scrolled=TUL.step;const r=t.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-180)t.scrollIntoView({behavior:"smooth",block:"center"});}}
}
function tuAdvance(manual){
  if(!TUL) return; const L=LESSONS[TUL.i];
  if(TUL.step>=L.steps.length-1){tuDone();return;}
  TUL.step++; tuBubble();
}
function tuDone(){} // fin de leçon : lecons.js
// vérification des étapes : à chaque rendu et régulièrement (pendant un paiement, rien n'est redessiné)
function tuCheck(){
  if(!TUL||!G||!G.tuto) return false; const st=LESSONS[TUL.i].steps[TUL.step];
  let ok=false; try{ok=!!(st.check&&st.check());}catch(e){}
  if(ok&&!TUL.pending){TUL.pending=true;setTimeout(()=>{if(TUL){TUL.pending=false;if(LESSONS[TUL.i].steps[TUL.step]===st)tuAdvance();}},450);}
  return ok;
}
setInterval(()=>{if(TUL){if(!tuCheck())tuHighlight();}},500);

VIEW.layer("render",{id:"tutorial:437",order:220,file:"legacy/tutorial.js",note:""},_renderTU=>function(){
  const r=_renderTU.apply(this,arguments);
  try{
    if(TUL&&G&&G.tuto){
      const st=LESSONS[TUL.i].steps[TUL.step];
      if(!tuCheck()) tuHighlight();
    } else if($("tububble")) tuBubble();
  }catch(e){}
  return r;
});
// pas de fin de tour avant l'étape prévue

RULES.layer("playerEndTurn",{id:"tutorial:449",order:40,file:"legacy/tutorial.js",note:""},_petTU=>async function(){
  if(TUL&&G&&G.tuto){const st=LESSONS[TUL.i].steps[TUL.step];if(!st.endTurn){toast("Pas encore : suis la bulle de la leçon ");return;}}
  return _petTU.apply(this,arguments);
});
$("endturn").onclick=()=>playerEndTurn();
// une vraie partie fait quitter la leçon

VIEW.layer("newGame",{id:"tutorial:456",order:90,file:"legacy/tutorial.js",note:""},_ngTU=>function(){const r=_ngTU.apply(this,arguments);if(!(G&&G.tuto)){TUL=null;}setTimeout(tuBubble,0);return r;});

// ---------------------------------------------------------------------
// 3. Accueil du didacticiel, première visite, carte d'accueil
// ---------------------------------------------------------------------
function showTutoHub(){} // le parcours : lecons.js
const GLOSSARY=[["Might","La force d'une unité : les dégâts qu'elle inflige et ceux qu'elle encaisse avant de mourir."],["Épuisée / prête","Une carte couchée et grisée est épuisée : une unité ne peut plus bouger, une rune ne peut plus donner d'énergie. Tout se redresse au début de ton tour."],["Énergie","Ce qu'on obtient en épuisant une rune. Le chiffre en haut à gauche d'une carte."],["Recycler","Renvoyer une rune sous ton paquet de runes : elle donne 1 énergie et paie 1 symbole de sa couleur. Certaines cartes demandent des runes à recycler en plus de l'énergie."],["Canaliser","Poser de nouvelles runes depuis ton paquet de runes (2 par tour)."],["Conquête","Prendre le contrôle d'un champ de bataille : 1 point."],["Tenir (Hold)","Contrôler un champ au début de ton tour : 1 point."],["Combat","Quand des unités ennemies se retrouvent sur le même champ. Chaque camp inflige sa Might totale."],["Tank","Une unité Tank doit recevoir les dégâts en premier."],["Assault","Bonus de Might quand l'unité attaque."],["Accelerate","Payer un coût en plus pour que l'unité arrive prête."],["Ambush","Unité qu'on peut jouer pendant un combat, directement sur le champ."],["Hidden","Carte qu'on peut poser face cachée sur un champ à soi, puis révéler gratuitement plus tard."],["Deflect","Les sorts qui ciblent cette unité coûtent plus cher."],["Légende","Ta carte de base, avec une capacité spéciale. Elle fixe les couleurs de ton deck."],["Champion","Une unité spéciale liée à ta Légende, jouable depuis sa zone."],["Action / Réaction","Vitesses de sort : jouables aussi pendant les combats, même au tour adverse."],["Sideboard","Cartes de réserve échangées 1 pour 1 entre les manches d'un BO3."]];
function showGlossary(){
  openModal(`<h2>Guide des termes</h2><div class="tugl">${GLOSSARY.map(([k,v])=>`<div><b>${k}</b><span>${v}</span></div>`).join("")}</div><div class="b3row"><button class="btn" id="tuglb">◀ Didacticiel</button><button class="btn" id="tuglc">Fermer</button></div>`);
  $("tuglb").onclick=showTutoHub; $("tuglc").onclick=()=>closeModal();
}
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"tutorial:484",order:50,file:"legacy/tutorial.js",note:""},_dhTU=>function(){const r=_dhTU.apply(this,arguments);try{
  const grid=document.querySelector("#home .hgrid");
  if(grid&&!$("htuto")){const nL=LESSONS.filter(l=>TU.les&&TU.les[l.id]).length;const b=document.createElement("button");b.className="hcardx big tuhome";b.id="htuto";b.innerHTML=`${hico("tuto")}<b>Apprendre à jouer</b><span>Les règles en animation et des leçons guidées. ${nL}/${LESSONS.length} leçons faites.</span>`;b.onclick=showTutoHub;grid.prepend(b);}
}catch(e){}return r;});}
// première visite : on propose le didacticiel
setTimeout(()=>{try{
  const p=profile(); const q=new URLSearchParams(location.search);
  if(TU.welcomed||(typeof G!=="undefined"&&G)||q.get("partie")||q.get("rejeu")||q.get("regarder")||(p.history&&p.history.length)) return;
  TU.welcomed=1; tuSave();
  openModal(`<h2>Bienvenue sur Riftbound Training !</h2><p>Tu découvres le jeu ? En quelques minutes, on t'explique tout, en animation puis sur le vrai plateau.</p>
    <div class="b3row"><button class="btn primary" id="tuw1">Apprendre à jouer</button><button class="btn" id="tuw3">${tl("Partie guidée contre le bot Facile","Guided game against the Easy bot")}</button><button class="btn" id="tuw2">Je connais déjà le jeu</button></div><p class="sum">Tu retrouveras le didacticiel à tout moment sur l'accueil.</p>`);
  $("tuw1").onclick=()=>showTutoHub(); $("tuw3").onclick=()=>startLesson(LESSONS.length-1); $("tuw2").onclick=()=>closeModal();
}catch(e){}},1200);

(function(){const s=document.createElement("style");s.textContent=`
.tstop{display:flex;align-items:center;gap:10px}.tstop .sum{margin-left:auto;width:auto}
.tsdots{display:flex;gap:5px;margin:8px 0}.tsdot{width:22px;height:8px;border-radius:4px;border:0;background:var(--line);cursor:pointer;padding:0}.tsdot.seen{background:#5a5f8a}.tsdot.on{background:var(--gold)}
.tswrap{position:relative;width:100%;overflow:hidden;border-radius:14px;background:radial-gradient(700px 340px at 50% 40%,#211a44,#0d0e19);border:1px solid var(--line)}
.tsstage{position:absolute;left:0;top:0;width:720px;height:340px;transform-origin:0 0}
.ts-el{position:absolute;transition:left .75s cubic-bezier(.3,.8,.3,1),top .75s cubic-bezier(.3,.8,.3,1),transform .5s cubic-bezier(.3,.8,.3,1),opacity .45s,box-shadow .4s,background .4s,width .6s,height .6s,filter .4s}
.ts-zone{border:1px dashed #4a4f78;border-radius:12px;background:rgba(255,255,255,.025)}.ts-zone>span{position:absolute;left:9px;top:4px;font-size:11px;color:#9a97b6;font-weight:600}
.ts-zone.zbf{background:linear-gradient(180deg,#1f1a3d,#141a2e);border-style:solid;border-color:#39406a}.ts-zone.zbf.mine{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.ts-zone.zbf.op{border-color:#a0583f;box-shadow:0 0 0 1px rgba(224,120,80,.5) inset}.ts-zone.op:not(.zbf){border-color:#7a4a3a}
.ts-zone.fight{animation:tsfight .8s infinite}@keyframes tsfight{50%{box-shadow:0 0 26px #e2554f,0 0 0 2px #e2554f inset}}
.tsstage .dim{opacity:.3;filter:grayscale(.5)}.tsstage .glow{box-shadow:0 0 0 2px var(--gold),0 0 24px rgba(216,178,90,.75)!important}
/* cartes : transform composé par variables pour cumuler les états */
.ts-card{--r:0deg;--s:1;--ty:0px;transform:translateY(var(--ty)) rotate(var(--r)) scale(var(--s));border-radius:7px;background:linear-gradient(170deg,#262a40,#171a28);border:1px solid #3a3f5c;border-top:4px solid #888;padding:4px 5px;line-height:1.15;display:flex;flex-direction:column;gap:2px;color:var(--ink);box-shadow:0 6px 14px rgba(0,0,0,.45);overflow:visible}
.ts-card.d-F{border-top-color:var(--fury)}.ts-card.d-M{border-top-color:var(--mind)}.ts-card.d-B{border-top-color:var(--body)}.ts-card.d-Ca{border-top-color:var(--calm)}.ts-card.d-Ch{border-top-color:var(--chaos)}.ts-card.d-Or{border-top-color:var(--order)}
.ts-card .ts-cost{display:inline-grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;background:#f3efe4;color:#111;font-weight:800;font-size:1em}
.ts-card .ts-pws{display:flex;flex-direction:column;gap:2px;position:absolute;left:5px;top:2.6em}.ts-pws i{width:1.2em;height:1.2em;border-radius:50%;display:block;border:1px solid rgba(255,255,255,.5)}
.ts-pws i.d-F{background:var(--fury)}.ts-pws i.d-M{background:var(--mind)}.ts-pws i.d-B{background:var(--body)}.ts-pws i.d-Ca{background:var(--calm)}.ts-pws i.d-Ch{background:var(--chaos)}.ts-pws i.d-Or{background:var(--order)}
.ts-card .ts-mt{position:absolute;right:5px;top:3px;font:800 1.5em var(--display);color:#f0d79a}
.ts-card .ts-nm{margin-top:auto;font-size:1em;font-weight:700}.ts-card .ts-ty{font-size:.8em;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.ts-card.art{padding:0;border:0;background:none}.ts-card.art>:not(img):not(.ts-ring):not(.ts-bdg){display:none}
.ts-cimg{width:100%;height:100%;object-fit:cover;border-radius:6px;display:block;pointer-events:none}
.ts-card.ex{--r:90deg;filter:brightness(.72) saturate(.7)}
.ts-card.lift{--ty:-12px}.ts-card.sel{--ty:-10px;box-shadow:0 0 0 2px var(--gold),0 0 22px rgba(216,178,90,.75)}
.ts-card.dead{--s:.35;opacity:0}.ts-card.gone{--s:.6;opacity:0}
.ts-card.cast{--s:1.06;box-shadow:0 0 34px var(--fury),0 0 0 2px var(--fury)}
.ts-card.okc{box-shadow:0 0 0 2px #59d48a,0 10px 24px rgba(0,0,0,.5)}
.ts-card.hit{animation:tshit .45s}@keyframes tshit{20%{translate:-5px 0}40%{translate:5px 0}60%{translate:-3px 0}80%{translate:3px 0}}
.ts-card.back,.ts-card.facedown{background:repeating-linear-gradient(45deg,#2c2458 0 6px,#1c1838 6px 12px)!important;border:1px solid #5a4a9a!important}
.ts-card.facedown>*{opacity:0}.ts-card.facedown::after{content:"?";position:absolute;inset:0;display:grid;place-items:center;font:700 28px var(--display);color:#9c8ad8}
.ts-card.flip{animation:tsflip .5s}@keyframes tsflip{50%{transform:scaleX(0)}}
.ts-card.lens{z-index:6;box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 0 2px rgba(216,178,90,.5)}
.ts-card.pop,.ts-rune.pop{animation:tspop .5s cubic-bezier(.2,1.5,.4,1)}@keyframes tspop{0%{transform:scale(.2);opacity:0}}
.ts-bdg{position:absolute;z-index:3;font:800 15px var(--display);padding:1px 7px;border-radius:999px;background:#10131f;border:2px solid #59d48a;color:#7ef0a8;box-shadow:0 2px 8px #000;white-space:nowrap}
.ts-bdg.tr{right:-9px;top:-9px}.ts-bdg.bl{left:-8px;bottom:-9px;font:700 10px var(--body-font);border-color:#e2554f;color:#ff8a80}
.ts-bdg.bump{animation:tspop .45s cubic-bezier(.2,1.5,.4,1)}
/* loupe */
.ts-ring{position:absolute;border:3px solid var(--gold);border-radius:10px;box-shadow:0 0 0 999px rgba(5,5,14,.0),0 0 16px rgba(216,178,90,.9);animation:tsring 1.3s infinite;z-index:4}
.ts-ring.red{border-color:#ff7a62;box-shadow:0 0 16px rgba(255,122,98,.9)}.ts-ring.green{border-color:#59d48a;box-shadow:0 0 16px rgba(89,212,138,.9)}
@keyframes tsring{50%{transform:scale(1.06)}}
.ts-rline{height:2px;background:var(--gold);transform-origin:0 50%;z-index:5;animation:tsline .35s}.ts-rline.red{background:#ff7a62}.ts-rline.green{background:#59d48a}@keyframes tsline{0%{opacity:0}}
.ts-rlab{z-index:7;transform:translateY(-50%);background:#14121f;border:1px solid var(--gold);border-radius:9px;padding:5px 9px;font-size:13px;line-height:1.3;color:var(--ink);box-shadow:0 6px 16px rgba(0,0,0,.6);animation:tsfade .4s;max-width:220px}
.ts-rlab.l{transform:translate(-100%,-50%)}.ts-rlab.red{border-color:#ff7a62}.ts-rlab.green{border-color:#59d48a}.ts-rlab b{color:var(--gold)}.ts-rlab.red b{color:#ff9a86}.ts-rlab.green b{color:#7ef0a8}.ts-rlab small{color:var(--muted)}
@keyframes tsfade{0%{opacity:0;transform:translateY(-50%) translateX(-8px)}}
/* runes */
.ts-rune{border-radius:5px;overflow:hidden;border:1px solid rgba(255,255,255,.25);display:grid;place-items:center;font-size:8px;color:#fff;box-shadow:0 4px 10px rgba(0,0,0,.45);transform:translateY(var(--ty,0)) rotate(var(--r,0deg))}
.ts-rune img{width:100%;height:100%;object-fit:cover;display:block}
.ts-rune:not(.img).d-B{background:var(--body)}.ts-rune:not(.img).d-F{background:var(--fury)}.ts-rune:not(.img).d-M{background:var(--mind)}.ts-rune:not(.img).d-Ca{background:var(--calm)}.ts-rune:not(.img).d-Ch{background:var(--chaos)}.ts-rune:not(.img).d-Or{background:var(--order)}
.ts-rune.ex{--r:90deg;filter:grayscale(.7) brightness(.6)}.ts-rune.lift{--ty:-10px}
.ts-rune.under{z-index:0;opacity:.0;--r:0deg;transition:left .8s,top .8s,opacity .8s .2s}
/* paquets */
.ts-pile{z-index:1}.ts-pile i{position:absolute;inset:0;border-radius:6px;background:repeating-linear-gradient(45deg,#2c2458 0 6px,#1c1838 6px 12px);border:1px solid #4a3f80}
.ts-pile i:nth-child(1){transform:translate(4px,4px)}.ts-pile i:nth-child(2){transform:translate(2px,2px)}
.ts-pile span{position:absolute;left:-24px;right:-24px;white-space:nowrap;top:100%;margin-top:7px;text-align:center;font-size:10px;color:var(--muted);line-height:1.15}
.ts-pile em{position:absolute;right:-8px;top:-8px;font:700 12px var(--body-font);font-style:normal;background:#10131f;border:1px solid var(--line);border-radius:999px;padding:1px 6px;color:var(--ink)}.ts-pile em.bump{animation:tspop .4s}
.ts-pool2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:300px;font-size:13px}.ts-pool2 span{padding:4px 9px;border-radius:999px;background:#14121f;border:1px solid var(--line)}
.ts-pool2 .pe b{color:#ffe38a}.ts-pool2 .pp.d-F{border-color:var(--fury)}.ts-pool2 .pp.d-F b{color:#ff9a86}.ts-pool2 small{flex-basis:100%;color:#c9cade;font-size:12px}
.ts-pool2.bump span:last-of-type{animation:tspop .4s}
.ts-score{padding:4px 12px;border-radius:10px;background:#14121f;border:1px solid var(--line);font-size:13px;white-space:nowrap}.ts-score b{font:700 22px var(--display);color:var(--gold)}.ts-score.op b{color:#e39a5a}.ts-score.win{box-shadow:0 0 26px var(--gold);border-color:var(--gold)}.ts-score.bump b{display:inline-block;animation:tspop .45s}
.ts-ph{padding:6px 0;width:100px;text-align:center;border-radius:8px;background:#14121f;border:1px solid var(--line);font-size:12px;font-weight:700;color:var(--muted)}.ts-ph.past{color:#6f6c86}.ts-ph.on{background:var(--gold);color:#1a1300;border-color:var(--gold);transform:scale(1.1);box-shadow:0 0 18px rgba(216,178,90,.6)}.ts-ph.wide{width:auto;padding:6px 12px}
.ts-vs{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;background:#14121f;border:1px solid var(--line);font-size:12px}.ts-vs b{font:800 22px var(--display)}.ts-vs .me b{color:var(--gold)}.ts-vs .op b{color:#e39a5a}.ts-vs i{font-style:normal;font-size:16px}.ts-vs.bump{animation:tspop .4s}
.ts-arrow{height:0;border-top:3px dashed rgba(216,178,90,.85);transform-origin:0 50%;z-index:5;pointer-events:none}.ts-arrow::after{content:"";position:absolute;right:-2px;top:-8px;border:7px solid transparent;border-left:11px solid rgba(216,178,90,.95)}
.ts-arrow.red{border-top-color:rgba(255,110,90,.9)}.ts-arrow.red::after{border-left-color:#ff6e5a}
.ts-lab{font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;background:#14121f;border:1px solid var(--line)}.ts-lab.a{color:#f0c060}.ts-lab.r{color:#6be39a}.ts-lab.c{color:#7ab8ff}
.ts-time{display:flex;width:384px;font-size:11.5px;color:var(--muted)}.ts-time span{flex:1;text-align:center;border-bottom:1px solid var(--line);padding-bottom:3px}
.ts-bar{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--gold),#f0d79a);transition:width 1.1s cubic-bezier(.3,.8,.3,1)}
.ts-check{font-size:17px;padding:9px 16px;border-radius:10px;background:#14121f;border:1px solid var(--line);min-width:300px}.ts-check.on{border-color:var(--good);transform:translateX(12px)}
.ts-pop{position:absolute;font:700 15px var(--display);color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;animation:tspopup 1.6s ease-out forwards;white-space:nowrap;pointer-events:none;z-index:9}
.ts-pop.ctr{translate:-50% 0}.ts-pop.long{animation-duration:2.5s}
.ts-pop.gold{color:var(--gold)}.ts-pop.red{color:#ff8a72}.ts-pop.bad{color:#ff6b62}.ts-pop.good{color:#6be39a}.ts-pop.dmg{color:#ff5a50;font-size:24px}.ts-pop.big{font-size:34px;color:var(--gold)}.ts-pop.btn{padding:5px 12px;border-radius:8px;background:var(--gold);color:#1a1300;text-shadow:none;font:700 13px var(--body-font)}
@keyframes tspopup{0%{opacity:0;transform:translateY(8px) scale(.8)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-22px)}}
.tscaps{margin:10px 0;padding-left:22px;display:flex;flex-direction:column;gap:4px}.tscap{color:var(--muted);transition:color .3s;font-size:14px}.tscap.on{color:var(--ink);font-weight:600}.tscap.on::marker{color:var(--gold)}.tscap.done{color:#c9cade}
#tsnext.pulse{animation:fxpulse 1.4s infinite}
.tuhub{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(max-width:1000px){.tuhub{grid-template-columns:1fr 1fr}}@media(max-width:700px){.tuhub{grid-template-columns:1fr}}
.tucard{display:flex;flex-direction:column;gap:6px;text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px;color:var(--ink);font:inherit}button.tucard{cursor:pointer}button.tucard:hover{border-color:var(--gold)}
.tucard b{font:700 16px var(--display)}.tuico{font-size:30px}.tuico:empty{display:none}.tuprog{font-size:12px;color:var(--gold);font-weight:700}
.tulist{display:flex;flex-direction:column;gap:5px}.tuitem{display:flex;flex-direction:column;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 9px;color:var(--ink);font:inherit;cursor:pointer}.tuitem:hover{border-color:var(--gold)}.tuitem.done{border-color:var(--good)}.tuitem.soon{opacity:.6;cursor:default}
.tugl{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;max-height:60vh;overflow:auto}@media(max-width:700px){.tugl{grid-template-columns:1fr}}.tugl div{display:flex;flex-direction:column;padding:5px 0;border-bottom:1px solid var(--line)}.tugl span{font-size:13px;color:#c9cade}
body.rb-modal-open:not(#rb-none) #tububble,#tububble.tutop{top:10px;bottom:auto!important}
#tububble{position:fixed;left:50%;bottom:16px;translate:-50% 0;z-index:42;width:min(560px,94vw);background:linear-gradient(160deg,#2b2140,#171b2c);border:2px solid var(--gold);border-radius:14px;padding:10px 12px;box-shadow:0 12px 40px rgba(0,0,0,.6);animation:fxcardin .35s}
#tububble .tuh{display:flex;justify-content:space-between;font-size:12px;color:var(--gold);margin-bottom:4px}#tububble .tut{font-size:15px;line-height:1.4}#tububble .tub{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}#tububble .tub .sum{flex:1;width:auto}
@media(max-width:700px){#tububble{bottom:74px}#tububble .tut{font-size:14px}}
#tuspot{position:fixed;z-index:40;pointer-events:none;border-radius:14px;box-shadow:0 0 0 200vmax rgba(5,6,14,.68);opacity:0;transition:opacity .35s,left .35s cubic-bezier(.3,.8,.3,1),top .35s cubic-bezier(.3,.8,.3,1),width .35s,height .35s}
#tuspot.on{opacity:1}#tuspot::after{content:"";position:absolute;inset:0;border-radius:14px;border:2px solid var(--gold);box-shadow:0 0 24px rgba(216,178,90,.55) inset,0 0 24px rgba(216,178,90,.55);animation:tuhl 1.6s infinite}
.tuhl{position:relative;outline:3px solid var(--gold)!important;outline-offset:3px;border-radius:10px;animation:tuhl 1.2s infinite;z-index:3}
#tububble.shake{animation:tushake .4s}@keyframes tushake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
@keyframes tuhl{50%{outline-color:rgba(216,178,90,.25);box-shadow:0 0 24px rgba(216,178,90,.6)}}
.hcardx.tuhome{border-color:var(--gold);background:linear-gradient(160deg,#3a2d10,#1b1838)}`;document.head.appendChild(s);})();
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
