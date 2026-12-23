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
// --- Où ça tombe : pas besoin de viser juste, c'est la zone possible la plus proche qui compte (elle s'allume pendant le geste).
const rectOf=el=>el.getBoundingClientRect();
const vue3=()=>{const r=window.rbRelief;return r&&r.actif()?r:null;}; // vue 3D : mêmes règles, mais les places sont celles de la table (plateau-relief.js)
const baseRect=()=>{const r=vue3();if(r)return r.base();const pb=$("pbase");return pb?rectOf(pb.closest(".arow")||pb.closest(".az.base")||pb):null;}; // toute ta rangée vaut « ta base »
const distTo=(r,x,y)=>Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
// la carte n'a pas quitté la main (ou y revient) : on la repose
function backToHand(d,x,y){
  const r3=vue3();
  if(d.idx<0){const l=r3?d.el:$("legend");return !!l&&distTo(rectOf(l),x,y)===0;}
  const h=$("hand");if(!h)return false;const r=r3?r3.main():rectOf(h),bas=Math.min(r.bottom,innerHeight);
  return y>r.top+(bas-r.top)*.35||d.y0-y<30;
}
// renvoie l'indice du champ, -1 pour la base, null si rien (retour à la place d'origine), "non" si le champ visé est interdit
function landing(d,x,y,zones){
  const L=[];document.querySelectorAll("#bfs .bf").forEach((b,i)=>L.push({t:i,r:rectOf(b),ok:zones.has(i)}));
  const br=baseRect();if(br)L.push({t:-1,r:br,ok:zones.has(-1)});
  if(d.kind==="unit"){ // la zone de départ compte aussi : y revenir annule
    if(L.some(z=>z.t>=0&&!z.ok&&z.t!==d.from&&distTo(z.r,x,y)===0))return "non"; // en plein sur un champ où elle ne peut pas aller
    let best=null;for(const z of L){if(!z.ok&&z.t!==d.from)continue;const k=distTo(z.r,x,y);if(!best||k<best.k)best={k,t:z.t};}
    return best&&best.t!==d.from?best.t:null;}
  if(backToHand(d,x,y))return null;
  let best=null;for(const z of L){if(!z.ok)continue;const k=distTo(z.r,x,y);if(!best||k<best.k)best={k,t:z.t};}
  const over=L.find(z=>z.t>=0&&!z.ok&&distTo(z.r,x,y)===0); // en plein sur un champ où elle ne peut pas aller
  if(over&&(!d.anyDrop||d.baseOnly))return zones.has(-1)&&y>over.r.top+over.r.height/2?-1:"non"; // moitié basse (ton côté) : ta base ; moitié haute : message
  return best?best.t:-1;
}
const zoneSet=()=>{const s=new Set();document.querySelectorAll("#bfs .bf").forEach((b,i)=>{if(b.classList.contains("dropzone"))s.add(i);});const pb=$("pbase");if(pb&&pb.classList.contains("dropzone"))s.add(-1);return s;};
function targets(on,D){
  document.querySelectorAll(".dropzone").forEach(e=>e.classList.remove("dropzone","dropon"));
  if(!on||!D) return;
  if(D.kind==="card"){let labels=[];try{const k=D.idx<0?G.P.champ:G.P.hand[D.idx];labels=playOptionsP(k,D.idx<0?{from:"champ"}:{from:"hand",idx:D.idx}).map(o=>o.label||"");}catch(e){}
    document.querySelectorAll("#bfs .bf").forEach((b,i)=>{const nm=G.bfs[i]&&G.bfs[i].name;if(nm&&labels.some(l=>l.includes(nm)))b.classList.add("dropzone");});
    D.anyDrop=!labels.some(l=>G.bfs.some(bf=>bf.name&&l.includes(bf.name)));D.baseOnly=labels.some(l=>/\bbase\b/i.test(l));
    D.sort=D.anyDrop&&!D.baseOnly&&labels.length>0; // un sort se lance de n'importe où : en 3D, c'est toute la table qui s'allume
    const pb=$("pbase");if(pb&&labels.some(l=>!G.bfs.some(bf=>l.includes(bf.name))))pb.classList.add("dropzone");} // carte impossible à jouer : rien ne s'allume, le message dit pourquoi
  else{const L=locate(D.uid),u=L&&L.u;D.fige=!u||!u.ready||!!u.noMove||!mainOK();if(D.fige)return; // mêmes conditions que clickUnit et moveUnits
    if(D.from<0||hasGank(u))document.querySelectorAll("#bfs .bf").forEach((b,i)=>{if(i!==D.from)b.classList.add("dropzone");});
    if(D.from>=0&&!C[u.k].noBase&&G.bfs[D.from].key!=="vilemaw"){const pb=$("pbase");if(pb)pb.classList.add("dropzone");}}
}
function start(e,el,kind){
  if(e.button!=null&&e.button!==0) return;
  if(busy()) return;
  D=prend(el,kind,e);
}
function prend(el,kind,e){
  const d={el,kind,x0:e.clientX,y0:e.clientY,id:e.pointerId,on:false,touch:e.pointerType==="touch"};
  if(kind==="unit"){d.uid=+el.dataset.u;const L=locate(d.uid);if(!L||L.u.owner!=="P")return null;d.from=L.bf;}
  else{d.idx=el.dataset.champ?-1:+el.dataset.h;}
  return d;
}
function begin(e){
  const r=D.el.getBoundingClientRect();
  const g=D.el.cloneNode(true);g.className+=" dragghost";g.removeAttribute("id");
  g.style.width=r.width+"px";g.style.height=r.height+"px";document.body.appendChild(g);
  try{window.dispatchEvent(new Event("rb-drag"));}catch(_){}D.g=g;D.dx=r.width/2;D.dy=r.height*.4;D.on=true;D.el.classList.add("dragsrc");document.body.classList.add("dragging");
  const z=$("cardzoom");if(z)z.classList.remove("show");const mz=$("mzoom");if(mz)mz.classList.remove("show");
  targets(true,D);move(e);
}
function move(e){
  if(!D) return;
  if(!D.on){const dx=e.clientX-D.x0,dy=e.clientY-D.y0;
    if(Math.hypot(dx,dy)<10) return;
    if(D.touch&&D.kind==="card"&&!(dy<-8&&Math.abs(dy)>Math.abs(dx))){D=null;return;} // glisser horizontal = faire défiler la main
    begin(e);}
  e.preventDefault();
  D.g.style.left=(e.clientX-D.dx)+"px";D.g.style.top=(e.clientY-D.dy)+"px";
  vise(D,e.clientX,e.clientY);
}
function vise(d,x,y){
  const t=landing(d,x,y,zoneSet());
  const tgt=t===-1?$("pbase"):typeof t==="number"?document.querySelectorAll("#bfs .bf")[t]:null;
  document.querySelectorAll(".dropon").forEach(x=>{if(x!==tgt)x.classList.remove("dropon");});
  if(tgt&&tgt.classList.contains("dropzone"))tgt.classList.add("dropon");
  return t;
}
function end(e){
  if(!D) return; const d=D; D=null;
  if(!d.on) return;
  justDragged=Date.now();
  const b=landing(d,e.clientX,e.clientY,zoneSet());
  d.g.remove();d.el.classList.remove("dragsrc");document.body.classList.remove("dragging");targets(false);
  pose(d,b);
}
function pose(d,b){
  if(d.kind==="unit"){
    if(d.fige){clickUnit(d.uid);return;} // le jeu explique pourquoi elle ne bouge pas
    if(b==="non"){toast("Pour aller d'un champ à un autre, une unité a besoin de Ganking.");return;}
    if(b===null) return;
    if(!G.sel.has(d.uid)){clickUnit(d.uid);if(!G.sel.has(d.uid))return;}
    moveSelP(b);
    return;
  }
  // carte de la main (ou champion) : déposée hors de la main = on la joue
  if(b===null) return;
  if(b==="non"){toast(d.baseOnly&&d.anyDrop?"Cette unité se joue dans ta base : dépose-la sur ta base.":"Cette carte ne peut pas être jouée sur ce champ.");return;}
  clickCard(d.idx<0?0:d.idx,d.idx<0);
  if(b>=0){const name=G.bfs[b]&&G.bfs[b].name;let n=0;const it=setInterval(()=>{const opts=[...document.querySelectorAll("#mbox [data-opt]")];
      if(opts.length){clearInterval(it);const o=opts.find(x=>name&&x.textContent.includes(name)&&!/cach/i.test(x.textContent))||opts.find(x=>name&&x.textContent.includes(name));if(o)o.click();}
      else if(++n>10)clearInterval(it);},60);}
}
// la vue 3D a ses propres cartes à déplacer : elle passe par ici pour les endroits possibles et pour la pose
window.rbGlisse={prend:(el,kind,e)=>busy()?null:prend(el,kind,e),allume:d=>targets(true,d),vise,eteint:()=>targets(false),
  pose(d,x,y){const b=landing(d,x,y,zoneSet());targets(false);pose(d,b);}};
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
body.dragging #cardzoom{display:none!important} /* la grande image ne couvre pas l'endroit visé */
#hand .hcard,.unit[data-u]{cursor:grab;-webkit-user-drag:none}
#hand .hcard img,.unit img{-webkit-user-drag:none;pointer-events:none}
@media (hover:none){#hand .hcard,#pbase .unit[data-u]{touch-action:pan-x}#bfs .lane.me .unit[data-u]{touch-action:none}}
.dropzone{outline:2px dashed rgba(216,178,90,.55);outline-offset:3px;transition:outline-color .15s,box-shadow .15s}
.dropzone.dropon{outline:3px solid var(--gold);box-shadow:0 0 26px rgba(216,178,90,.45)}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
