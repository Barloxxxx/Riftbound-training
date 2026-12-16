// =====================================================================
// Confort de jeu : défausses consultables, cartes survolables dans le journal,
// cartes de la main qui ne tremblent plus au survol.
// =====================================================================
(function(){
// ---------- 1. Défausse (pile de trash) consultable
function showTrash(s){
  if(!G) return;
  const L=G[s].trash.slice().reverse();
  const who=s==="O"?"de l'adversaire":"";
  const tile=k=>{const u=typeof cardImg==="function"?cardImg(k):null;const ok=u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u));
    let act="";if(s==="P"&&typeof trashOpts==="function"&&!G.over){const o=(G.active==="P"&&typeof mainOK==="function"&&mainOK())?trashOpts("P").find(x=>x.k===k):null;
      if(o) act=`<button class="btn small primary trpbtn" data-trp2="${k}">Jouer (${costLabel(o.cost)})</button>`;
      else if(C[k]&&C[k].trashPlay){let c=null;try{c=C[k].trashPlay("P");}catch(e){}if(c)act=`<span class="trphint">Jouable depuis la défausse : ${costLabel(c)}</span>`;}}
    return `<div class="trtile ${ok?"img":""} ${act?"trcan":""}" ${ok?`data-zoom="${u}"`:""} title="${esc(nm(k))}${C[k]&&C[k].text?" — "+esc(C[k].text):""}">${ok?`<img src="${u}" alt="" loading="lazy" onerror="this.parentNode.classList.remove('img');this.remove()">`:""}<b>${esc(nm(k))}</b>${act}</div>`;};
  openModal(`<div class="tstop"><h2 style="margin:0">Défausse ${who}</h2><span class="sum" style="margin-left:auto;width:auto">${L.length} carte${L.length>1?"s":""} · la plus récente en premier</span></div>
    <div class="trtabs"><button class="btn small ${s==="O"?"primary":""}" data-trs="O">Adversaire (${G.O.trash.length})</button><button class="btn small ${s==="P"?"primary":""}" data-trs="P">Moi (${G.P.trash.length})</button></div>
    ${L.length?`<div class="trgrid">${L.map(tile).join("")}</div>`:`<p class="sum">La défausse est vide pour l'instant.</p>`}
    <p class="sum">Survole une carte pour lire son effet (sur téléphone : appui long).</p>
    <div class="b3row"><button class="btn primary" id="trclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  document.querySelectorAll("[data-trs]").forEach(b=>b.onclick=()=>showTrash(b.dataset.trs));
  $("trclose").onclick=()=>closeModal();
  document.querySelectorAll("[data-trp2]").forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.trp2;closeModal();
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"trp",k});return;}runP(()=>playFromTrash("P",k));});
}
window.showTrash=showTrash;

// ---------- 2. Noms de cartes survolables dans le journal
let NAMES=null; let RX=null; const CACHE=new Map();
function buildNames(){
  NAMES=new Map();
  const add=(name,url,wide,key)=>{if(!name||name.length<4)return;const cur=NAMES.get(name);if(!cur||(!cur.url&&url))NAMES.set(name,{url,wide,key});};
  const okU=u=>u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u))?u:null;
  for(const k of Object.keys(C)){const c=C[k];if(!c||!c.name)continue;add(c.name,okU(typeof IMG!=="undefined"&&IMG[k]?cardImg(k):null),false,k);}
  if(typeof LEGS!=="undefined")for(const [k,L] of Object.entries(LEGS)){if(L&&L.name)add(L.name,okU(typeof LEGEND_IMG!=="undefined"&&LEGEND_IMG[k]?imgURL(LEGEND_IMG[k]):null),false,null);}
  if(typeof BFS!=="undefined")for(const [k,B] of Object.entries(BFS)){if(B&&B.name)add(B.name,okU(typeof BF_IMG!=="undefined"&&BF_IMG[k]?imgURL(BF_IMG[k]):null),true,null);}
  const list=[...NAMES.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
  RX=list.length?new RegExp("("+list.join("|")+")(?![\\w'])","g"):null;
}
function linkify(html){
  if(CACHE.has(html)) return CACHE.get(html);
  if(!NAMES) buildNames();
  let out=html;
  if(RX) out=html.split(/(<[^>]+>)/).map(part=>part.startsWith("<")?part:part.replace(RX,m=>{const n=NAMES.get(m);if(!n)return m;
      const tip=n.key&&C[n.key]&&C[n.key].text?` title="${esc(C[n.key].text)}"`:"";
      return `<span class="lgc"${n.url?` data-zoom="${n.url}"${n.wide?' data-wide="1"':""}`:tip}>${m}</span>`;})).join("");
  if(CACHE.size>3000) CACHE.clear();
  CACHE.set(html,out); return out;
}
window.rbLinkify=html=>linkify(html);
window.rbCardByName=name=>{if(!NAMES)buildNames();return NAMES.get(name)||null;};
// Fenêtres de choix (Vision, Predict, cibles…) et de paiement : noms de cartes survolables + aperçu de la carte
function linkModal(){
  const box=$("mbox"); if(!box||!$("modal").classList.contains("show")) return;
  if(!box.querySelector("[data-opt],#payOk")) return;
  if(!NAMES) buildNames();
  const titleCard=t=>{t=t.trim().replace(/\s*\?$/,"");let n=NAMES.get(t);if(n&&n.url)return {...n,name:t};
    // titre court (« Diana ») : on cherche une carte en jeu ou dans la main dont le nom commence ainsi
    if(G){const ks0=1;const ks=[...G.bfs.flatMap(b=>b.units),...G.P.base,...G.O.base].map(u=>u.k).concat(G.P.hand);
      const k=ks.find(k=>C[k]&&C[k].name&&(C[k].name===t||C[k].name.startsWith(t+",")));if(k){n=NAMES.get(C[k].name);if(n&&n.url)return {...n,name:C[k].name};}}
    return null;};
  let tcard=null;
  box.querySelectorAll(":scope>h2:not([data-lk]),:scope>p:not([data-lk]),:scope [data-opt]:not([data-lk]),:scope .sum:not([data-lk])").forEach(el=>{
    el.dataset.lk=1;
    if(el.tagName==="H2") tcard=titleCard(el.textContent);
    const h=el.innerHTML, nh=linkify(h); if(nh!==h) el.innerHTML=nh;
  });
  const found=[];const add=n=>{if(!n||!n.url)return;const f=found.find(f=>f.url===n.url);if(f){f.cnt=(f.cnt||1)+1;return;}found.push({...n,cnt:1});};
  box.querySelectorAll(":scope>p .lgc[data-zoom]").forEach(sp=>add({url:sp.dataset.zoom,wide:!!sp.dataset.wide,name:sp.textContent}));
  {const inP=new Set(found.map(f=>f.url));box.querySelectorAll(":scope [data-opt] .lgc[data-zoom]").forEach(sp=>{if(!inP.has(sp.dataset.zoom)&&!sp.closest(".rb-where"))add({url:sp.dataset.zoom,wide:!!sp.dataset.wide,name:sp.textContent});});}
  if(!found.length){box.querySelectorAll(":scope>h2 .lgc[data-zoom]").forEach(sp=>add({url:sp.dataset.zoom,wide:!!sp.dataset.wide,name:sp.textContent}));
  if(!found.length)add(tcard);}
  if(found.length&&!box.querySelector(".mcardprev")){
    const d=document.createElement("div");d.className="mcardprev"+(found.length>4?" many":"")+(found.length>6?" lots":"");
    d.innerHTML=found.slice(0,10).map(n=>`<figure${n.wide?' class="wide"':""}><img src="${n.url}" alt="" data-zoom="${n.url}" onerror="this.parentNode.remove()"><figcaption>${esc(n.name||"")}${n.cnt>1?` ×${n.cnt}`:""}</figcaption></figure>`).join("");
    const anchor=box.querySelector(":scope>p")||box.querySelector(":scope>h2");
    if(anchor) anchor.after(d); else box.prepend(d);
  }
}
new MutationObserver(()=>{try{linkModal();}catch(e){}}).observe($("mbox"),{childList:true});
function linkLog(){
  const lg=$("log"); if(!lg) return;
  lg.querySelectorAll(":scope>div:not([data-lk])").forEach(d=>{d.dataset.lk=1;const h=d.innerHTML;const n=linkify(h);if(n!==h)d.innerHTML=n;});
}

// ---------- 3. Ne pas reconstruire ce qui n'a pas changé (sinon l'animation de survol repart à zéro et la carte « tremble »)
const KEEP=["hand","pbase","obase","prunes","orunes","bfs","log"];

VIEW.layer("render",{id:"fixes_ui:90",order:240,file:"legacy/fixes_ui.js",note:""},_render=>function(){
  const snap=KEEP.map(id=>{const el=$(id);return el?{id,html:el.innerHTML,nodes:[...el.childNodes]}:null;});
  const r=_render.apply(this,arguments);
  try{
    linkLog();
    for(const s of snap){if(!s)continue;const el=$(s.id);if(!el)continue;
      if(s.id==="log"){continue;}
      if(el.innerHTML===s.html&&s.nodes.length) el.replaceChildren(...s.nodes);}
    // Vitesse du bot
    if(!$("aispd")){const mob=matchMedia("(max-width:760px)").matches;const ref=($("endturn")&&$("endturn").closest(".panel"))||($("hints")&&$("hints").closest(".panel"));if(ref){const d=document.createElement("div");d.id="aispd";d.className="aispd";
      d.innerHTML=`<span>Vitesse du bot</span>${[1,2,4].map(v=>`<button class="btn small ${v===APP_RUNTIME.preferences.botSpeed()?"on":""}" data-spd="${v}" title="${v===1?"Posée : le temps de suivre chaque coup":v===2?"Rapide":"Très rapide"}">x${v}</button>`).join("")}`;
      ref.appendChild(d);d.querySelectorAll("[data-spd]").forEach(b=>b.onclick=()=>setAISpeed(+b.dataset.spd));}}
    {const d=$("aispd");if(d)d.style.display=(typeof NET!=="undefined"&&NET.on)||(typeof SANDBOX!=="undefined"&&SANDBOX.on)?"none":"";}
    // Défausse cliquable dans les en-têtes
    ["O","P"].forEach(w=>{const m=$("rfmeta"+w);if(!m||!G)return;
      const t=m.innerHTML.replace(/Défausse \d+/,`<button class="trbtn" data-trash="${w}" title="Voir la défausse">Défausse ${G[w].trash.length}</button>`);
      if(t!==m.innerHTML)m.innerHTML=t;});
    document.querySelectorAll("[data-trash]").forEach(b=>b.onclick=e=>{e.stopPropagation();showTrash(b.dataset.trash);});
    // pastilles d'origine (thème Grimoire, sans en-tête refondu)
    document.querySelectorAll("#opmeta .pill,#mymeta .pill").forEach(p=>{if(/^(Défausse|Trash)/.test(p.textContent)&&!p.dataset.trw){p.dataset.trw=p.closest("#opmeta")?"O":"P";p.classList.add("trpill");p.onclick=()=>showTrash(p.dataset.trw);}});
  }catch(e){console.warn("fixes_ui",e);}
  return r;
});

const css=`
.aispd{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12.5px;color:var(--muted)}
.aispd span{margin-right:auto}
.aispd .btn{min-width:42px;padding:4px 8px;background:transparent;border:1px solid #2a2c3a;color:#b7b3c2}
.aispd .btn.on{background:var(--gold);color:#1a1300;border-color:var(--gold)}
.dmore{margin-top:8px}
.oppcard.rb-off,.dmore.rb-off{display:none!important}
.rb-decksearch{display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:8px 10px;border-radius:8px;border:1px solid #3a3550;background:#15131f;color:inherit;font:inherit}
@media (max-width:760px){.panel.mactbar .aispd{display:none!important}}
.trbtn{font:inherit;color:var(--gold);background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.trbtn:hover{color:#ffe1a0}
.trpill{cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.trtabs{display:flex;gap:8px;margin:10px 0}
.trgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;max-height:62vh;overflow:auto;padding:4px}
.trtile{aspect-ratio:744/1039;border-radius:9px;background:var(--panel2);border:1px solid var(--line);padding:8px;display:flex;align-items:flex-end;font-size:12px;position:relative;overflow:hidden}
.trtile.img{padding:0;border:0}.trtile.trcan{outline:2px solid var(--gold,#d9b45a);outline-offset:2px;flex-direction:column;justify-content:flex-end}
.trtile .trpbtn{position:absolute;left:6px;right:6px;bottom:6px;font-size:11px;padding:5px 4px;z-index:2;box-shadow:0 4px 14px #000a}
.trtile .trphint{position:absolute;left:4px;right:4px;bottom:4px;font-size:10px;line-height:1.2;background:#000c;color:#f3dca0;border-radius:6px;padding:4px;z-index:2;text-align:center}
.trready{color:var(--gold,#d9b45a)!important;text-shadow:0 0 8px #d9b45a99;animation:trpulse 1.6s ease-in-out infinite}
@keyframes trpulse{50%{text-shadow:0 0 2px #d9b45a33}}
#trashplay{border:1px solid #d9b45a66;background:linear-gradient(90deg,#d9b45a1a,transparent);border-radius:10px;padding:8px 10px;gap:8px;flex-wrap:wrap;align-items:center}
#trashplay .sum{color:#f3dca0;font-weight:700}.trtile img{width:100%;height:100%;object-fit:cover;display:block}.trtile.img b{display:none}
#mbox .lgc{color:var(--gold);border-bottom:1px dotted rgba(216,178,90,.6);cursor:help}
.mcardprev{display:flex;gap:10px;justify-content:center;margin:4px 0 12px}.mcardprev figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:5px;width:150px}.mcardprev figure.wide{width:220px}.mcardprev img{width:100%;aspect-ratio:744/1039;object-fit:cover;border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.55);cursor:zoom-in}.mcardprev .wide img{aspect-ratio:1039/744}.mcardprev figcaption{font-size:12px;color:var(--muted);text-align:center}#mbox [data-opt] .lgc{color:inherit;border-bottom-color:currentColor}
@media (max-width:760px){.mcardprev figure{width:110px}}
.mcardprev{flex-wrap:wrap}.mcardprev.many figure{width:120px}.mcardprev.lots figure{width:96px}.mcardprev.many figcaption{font-size:12px}
@media (max-width:760px){.mcardprev.many figure{width:82px}.mcardprev.lots figure{width:70px}.mcardprev.many{gap:6px}}
#log .lgc{color:var(--gold);border-bottom:1px dotted rgba(216,178,90,.6);cursor:help}
#log .O .lgc{color:#ffbf86;border-bottom-color:rgba(255,191,134,.6)}
/* survol de la main : on grossit depuis le bas au lieu de soulever la carte (le curseur ne « perd » plus la carte) */
:where(body:not(.th-grim)) .hcard:hover{transform:scale(1.045)!important;transform-origin:50% 100%}
body.th-grim .hcard:hover{transform:scale(1.045) rotate(-1deg)!important;transform-origin:50% 100%}
@media (prefers-reduced-motion:reduce){.hcard:hover{transform:none!important}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
