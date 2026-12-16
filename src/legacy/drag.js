// =====================================================================
// Glisser-déposer : une carte de la main vers le plateau pour la jouer,
// une unité vers un champ de bataille (ou vers la base) pour la déplacer.
// Le clic marche toujours comme avant.
// + le bot ne réessaie plus en boucle une carte qu'il n'a pas réussi à jouer
// =====================================================================
(function(){
// --- bot : mémoriser les cartes qu'il n'a pas pu jouer ce tour-ci

RULES.layer("playCard",{id:"drag:10",order:80,file:"legacy/drag.js",note:""},_pcF=>async function(s,k,o){const r=await _pcF.apply(this,arguments);
  try{if(s==="O"&&r===false&&G){if(!G.aiFail||G.aiFail.t!==G.turnNo)G.aiFail={t:G.turnNo,s:new Set()};G.aiFail.s.add(k);}}catch(e){}
  return r;});

// --- Glisser-déposer
let D=null, justDragged=0;
const busy=()=>!G||G.over||G.choose||G.pay||G.busy||$("modal").classList.contains("show");
const bfIndex=el=>{const b=el&&el.closest&&el.closest("#bfs .bf");if(!b)return -1;return [...document.querySelectorAll("#bfs .bf")].indexOf(b);};
const overBase=el=>!!(el&&el.closest&&(el.closest("#pbase")||el.closest(".rfme .rfbase")||el.closest('[aria-label="Ton camp"] .side')||(()=>{const c=el.closest(".az.base");return !!(c&&c.contains($("pbase")));})()));
function targets(on){
  document.querySelectorAll(".dropzone").forEach(e=>e.classList.remove("dropzone","dropon"));
  if(!on||!D) return;
  if(D.kind==="card"){let labels=[];try{const k=D.idx<0?G.P.champ:G.P.hand[D.idx];labels=playOptionsP(k,D.idx<0?{from:"champ"}:{from:"hand",idx:D.idx}).map(o=>o.label||"");}catch(e){}
    document.querySelectorAll("#bfs .bf").forEach((b,i)=>{const nm=G.bfs[i]&&G.bfs[i].name;if(nm&&labels.some(l=>l.includes(nm)))b.classList.add("dropzone");});
    D.anyDrop=!labels.some(l=>G.bfs.some(bf=>bf.name&&l.includes(bf.name)));D.baseOnly=labels.some(l=>/\bbase\b/i.test(l));
    const pb=$("pbase");if(pb&&(!labels.length||labels.some(l=>!G.bfs.some(bf=>l.includes(bf.name)))))pb.classList.add("dropzone");}
  else{document.querySelectorAll("#bfs .bf").forEach((b,i)=>{if(i!==D.from)b.classList.add("dropzone");});if(D.from>=0){const pb=$("pbase");if(pb)pb.classList.add("dropzone");}}
}
function start(e,el,kind){
  if(e.button!=null&&e.button!==0) return;
  if(busy()) return;
  D={el,kind,x0:e.clientX,y0:e.clientY,id:e.pointerId,on:false,touch:e.pointerType==="touch"};
  if(kind==="unit"){D.uid=+el.dataset.u;const L=locate(D.uid);if(!L||L.u.owner!=="P"){D=null;return;}D.from=L.bf;}
  else{D.idx=el.dataset.champ?-1:+el.dataset.h;}
}
function begin(e){
  const r=D.el.getBoundingClientRect();
  const g=D.el.cloneNode(true);g.className+=" dragghost";g.removeAttribute("id");
  g.style.width=r.width+"px";g.style.height=r.height+"px";document.body.appendChild(g);
  try{window.dispatchEvent(new Event("rb-drag"));}catch(_){}D.g=g;D.dx=r.width/2;D.dy=r.height*.4;D.on=true;D.el.classList.add("dragsrc");document.body.classList.add("dragging");
  const z=$("cardzoom");if(z)z.classList.remove("show");const mz=$("mzoom");if(mz)mz.classList.remove("show");
  targets(true);move(e);
}
function move(e){
  if(!D) return;
  if(!D.on){const dx=e.clientX-D.x0,dy=e.clientY-D.y0;
    if(Math.hypot(dx,dy)<10) return;
    if(D.touch&&D.kind==="card"&&!(dy<-8&&Math.abs(dy)>Math.abs(dx))){D=null;return;} // glisser horizontal = faire défiler la main
    begin(e);}
  e.preventDefault();
  D.g.style.left=(e.clientX-D.dx)+"px";D.g.style.top=(e.clientY-D.dy)+"px";
  const under=document.elementFromPoint(e.clientX,e.clientY);
  document.querySelectorAll(".dropon").forEach(x=>x.classList.remove("dropon"));
  const b=bfIndex(under);const tgt=b>=0?document.querySelectorAll("#bfs .bf")[b]:overBase(under)?$("pbase"):null;
  if(tgt&&tgt.classList.contains("dropzone"))tgt.classList.add("dropon");
}
function end(e){
  if(!D) return; const d=D; D=null;
  if(!d.on) return;
  justDragged=Date.now();
  document.querySelectorAll("#bfs .bf").forEach(x=>x.classList.toggle("dz-ok",x.classList.contains("dropzone")));
  d.g.remove();d.el.classList.remove("dragsrc");document.body.classList.remove("dragging");targets(false);
  const under=document.elementFromPoint(e.clientX,e.clientY);
  const b=bfIndex(under), base=overBase(under);
  if(d.kind==="unit"){
    if(b<0&&!(base&&d.from>=0)) return;
    if(b===d.from) return;
    if(!G.sel.has(d.uid)){clickUnit(d.uid);if(!G.sel.has(d.uid))return;}
    moveSelP(b>=0?b:-1);
    return;
  }
  // carte de la main (ou champion) : déposée hors de la main = on la joue
  if(under&&under.closest&&(under.closest("#hand")||under.closest("#legend"))) return;
  if(b>=0&&(!d.anyDrop||d.baseOnly)&&!document.querySelectorAll("#bfs .bf")[b].classList.contains("dz-ok")){toast(d.baseOnly&&d.anyDrop?"Cette unité se joue dans ta base : dépose-la sur ta base.":"Cette carte ne peut pas être jouée sur ce champ.");return;}
  clickCard(d.idx<0?0:d.idx,d.idx<0);
  if(b>=0){const name=G.bfs[b]&&G.bfs[b].name;let n=0;const it=setInterval(()=>{const opts=[...document.querySelectorAll("#mbox [data-opt]")];
      if(opts.length){clearInterval(it);const o=opts.find(x=>name&&x.textContent.includes(name)&&!/cach/i.test(x.textContent))||opts.find(x=>name&&x.textContent.includes(name));if(o)o.click();}
      else if(++n>10)clearInterval(it);},60);}
}
document.addEventListener("pointerdown",e=>{
  const h=e.target.closest&&e.target.closest("#hand .hcard[data-h], #legend [data-champ]");
  if(h){start(e,h,"card");return;}
  const u=e.target.closest&&e.target.closest(".unit[data-u]");
  if(u&&(u.closest("#pbase")||u.closest("#bfs"))) start(e,u,"unit");
});
document.addEventListener("pointermove",move,{passive:false});
document.addEventListener("pointerup",end);
document.addEventListener("pointercancel",()=>{if(D&&D.on){D.g.remove();D.el.classList.remove("dragsrc");document.body.classList.remove("dragging");targets(false);}D=null;});
// le clic qui suit un glisser ne doit pas rejouer l'action
document.addEventListener("click",e=>{if(Date.now()-justDragged<350){e.stopPropagation();e.preventDefault();}},true);

const css=`
.dragghost{position:fixed!important;z-index:80;pointer-events:none;opacity:.92;transform:rotate(-3deg) scale(1.04)!important;box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 0 2px var(--gold)!important;transition:none!important;margin:0!important}
.dragsrc{opacity:.35}
body.dragging,body.dragging *{cursor:grabbing!important;user-select:none}
#hand .hcard,.unit[data-u]{cursor:grab;-webkit-user-drag:none}
#hand .hcard img,.unit img{-webkit-user-drag:none;pointer-events:none}
@media (hover:none){#hand .hcard{touch-action:pan-x}}
.dropzone{outline:2px dashed rgba(216,178,90,.55);outline-offset:3px;transition:outline-color .15s,box-shadow .15s}
.dropzone.dropon{outline:3px solid var(--gold);box-shadow:0 0 26px rgba(216,178,90,.45)}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
