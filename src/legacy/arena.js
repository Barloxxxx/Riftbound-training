// =====================================================================
// Plateau « Arène » : tapis de jeu avec zones (Légende, Base, Runes, Deck, Défausse, Points),
// champs de bataille au centre et main en éventail. Écrans larges uniquement.
// =====================================================================
(function(){
const q=(s,r=document)=>r.querySelector(s);
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const wide=()=>(matchMedia("(min-width: 1000px)").matches||matchMedia("(max-width: 760px)").matches||!!(window.rbVue&&rbVue.moyen())); // rbVue.moyen : vue 3D choisie sur un écran moyen (plateau-relief.js)
let built=false;
function cell(cls,label,nodes){const c=mk("div","az "+cls);c.appendChild(mk("span","azl",label));const b=mk("div","azb");nodes.filter(Boolean).forEach(n=>b.appendChild(n));c.appendChild(b);return c;}
function build(){
  if(built||!wide())return;const board=q(".board"),zo=q(".board .rfop"),zp=q(".board .rfme"),bfs=$("bfs");
  if(!board||!zo||!zp||!bfs||!document.body.classList.contains("rfboard"))return;built=true;document.body.classList.toggle("marena",matchMedia("(max-width: 760px)").matches);
  const mat=mk("div","");mat.id="arena";board.prepend(mat);mat.append(zo,bfs,zp);
  const row=(s,z)=>{const me=s==="P";const r=mk("div","arow "+(me?"me":"op"));
    const leg=$(me?"legend":"oplegend");
    const base=[$(me?"pbase":"obase")];if(me&&$("toBase"))base.push($("toBase"));
    const runes=[$(me?"prunes":"orunes")];if(me&&$("pool"))runes.push($("pool"));runes.push(mk("div","actr",`<span>Énergie <b id="arE${s}">0</b></span><span>Runes recyclées <b id="arW${s}">0</b></span>`));
    r.append(cell("leg",me?"Légende · Champion":"Légende · Champion",[leg]),cell("base","Base",base),cell("runes","Runes",runes),
      cell("pile deck","Deck",[mk("div","apile back",`<span>RIFTBOUND</span>`),mk("em","",`<b id="arD${s}">0</b>`)]),
      cell("pile trash","Défausse",[mk("button","apile tr",""),mk("em","",`<b id="arT${s}">0</b>`)]),
      cell("pts","Points",[mk("div","apts",`<b id="arS${s}">0</b><small>/ 8</small>`)]));
    r.querySelector(".trash .apile").id="arTP"+s;r.querySelector(".trash .apile").onclick=()=>{if(typeof showTrash==="function")showTrash(s);};
    const dl=$("decklist");if(!me&&dl){dl.classList.add("small");dl.textContent="Decklist";r.querySelector(".deck .azb").appendChild(dl);}
    r.querySelector(".leg .azl").id="arL"+s;
    const head=z.querySelector(".rfhead");if(head)head.after(r);else z.prepend(r);
    return r;};
  row("O",zo);row("P",zp);
  const ar=$("arena");if(ar){let bn=$("arbn");if(!bn){bn=document.createElement("div");bn.id="arbn";ar.appendChild(bn);}["gearfree","trashplay"].forEach(id=>{const e=$(id);if(e&&e.parentElement!==bn)bn.appendChild(e);});}
  document.body.classList.add("arena");
}
// Largeur de la main gardée en mémoire : la relire à chaque dessin forçait un recalcul de mise en page.
let fanW=0,fanKey="";
function fan(){
  const h=$("hand");if(!h||!document.body.classList.contains("arena"))return;
  const cs=[...h.querySelectorAll(":scope>.hcard")];const n=cs.length;if(!n)return;
  const wk=[rbViewport.w,rbViewport.h,document.body.className].join("|");if(wk!==fanKey||!fanW){fanKey=wk;fanW=h.clientWidth;}
  const W=fanW,mobA=document.body.classList.contains("marena"),fitH=rbViewport.h,full=!mobA&&document.body.classList.contains("rbfit")&&fitH>=940,cap=fitH>=1045?140:fitH>=1000?125:Math.max(80,Math.floor((fitH-815)/1.396));document.body.classList.toggle("handfull",full);const w=mobA?Math.round(Math.max(68,Math.min(92,W/4.3,92-Math.max(0,n-5)*5))):Math.round(Math.max(full?80:96,Math.min(full?cap:140,W/4.2,140-Math.max(0,n-5)*8)));h.style.height=Math.round(w*1.396+(full?16:30)+Math.min(30,((n-1)/2)**2*Math.max(1,10/n)))+"px";h.style.setProperty("--rot",Math.max(1.2,4-n*0.25)+"deg");h.style.setProperty("--arc",Math.max(1,10/n)+"px");const sp=n>1?Math.min(w*0.9,(W-w-90)/(n-1)):0;
  cs.forEach((c,i)=>{const k=i-(n-1)/2;c.style.setProperty("--k",k);c.style.setProperty("--x",(W/2-w/2+k*sp)+"px");c.style.setProperty("--cw",w+"px");c.style.zIndex=10+i;});
}
function counts(){
  if(!G)return;for(const s of ["P","O"]){const S=G[s];const set=(id,v)=>{const e=$(id);if(e&&e.textContent!==String(v))e.textContent=v;};
    const pool=S.pool||{};const pw=["F","Ca","M","B","Ch","Or","X","L","A"].reduce((a,d)=>a+(pool[d]||0),0);
    set("arE"+s,(S.runes||[]).filter(r=>r.ready).length+(pool.e||0));set("arW"+s,pw);
    set("arD"+s,(S.deck||[]).length);set("arT"+s,(S.trash||[]).length);set("arS"+s,S.score||0);
    const tp=$("arTP"+s);if(tp){const k=(S.trash||[])[S.trash.length-1];const u=k&&typeof cardImg==="function"?cardImg(k):"";
      if(tp.dataset.k!==String(k)){tp.dataset.k=String(k);tp.innerHTML=u?`<img src="${u}" alt="" onerror="this.remove()">`:"";tp.classList.toggle("empty",!k);if(u)tp.dataset.zoom=u;}}}
  for(const [s,w] of [["P","P"],["O","O"]]){const L=$("arL"+s);if(L){const k=($("rfkick"+w)||{}).textContent||"",n=($("rfname"+w)||{}).textContent||"";const t=`${k} · ${n}`;const kw=k.split(" · ")[0];const cands=[t,`${kw} · ${n}`,n,n.split(",")[0]];if(L.title!==t||L.dataset.w!==String(L.clientWidth)){L.title=t;for(const c of cands){L.textContent=c;if(L.scrollWidth<=L.clientWidth+1)break;}L.dataset.w=String(L.clientWidth);}}}
  const pb=document.querySelector(".arow.me .base .azb"),bg=$("bgearP");if(pb&&bg&&bg.parentElement!==pb)pb.appendChild(bg);
  const ob=document.querySelector(".arow.op .base .azb"),bo=$("bgearO");if(ob&&bo&&bo.parentElement!==ob)ob.appendChild(bo);
  document.querySelectorAll("body.arena .bgear .gchip").forEach(c=>{if(c.querySelector(".gimg"))return;const u=c.dataset.zoom;const btn=c.querySelector("button");
    const name=[...c.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim();
    [...c.childNodes].forEach(n=>{if(n.nodeType===3)n.remove();});
    const im=u?Object.assign(document.createElement("img"),{className:"gimg",src:u,alt:name,draggable:false}):Object.assign(document.createElement("div"),{className:"gimg",textContent:name});
    const nm_=Object.assign(document.createElement("span"),{className:"gname",textContent:name.replace(/\s*\(épuisé\)/,"")});c.title=name;
    c.prepend(im,nm_);if(btn)c.appendChild(btn);});
  {const lc=document.querySelector(".arow.op .az.base");if(lc&&G&&G.O){let h=lc.querySelector(".ohand");if(!h){h=document.createElement("div");h.className="ohand";if(typeof RB_BACK!=="undefined")h.style.setProperty("--back",`url("${RB_BACK}")`);lc.appendChild(h);}
    const n=G.O.hand.length;if(h.dataset.n!==String(n)){h.dataset.n=n;const v=Math.min(n,7),mid=(v-1)/2;
      h.innerHTML=Array.from({length:v},(_,i)=>{const o=i-mid;return `<i style="transform:translateX(${(o*7).toFixed(1)}px) translateY(${(Math.abs(o)*1.2).toFixed(1)}px) rotate(${(o*7).toFixed(1)}deg)"></i>`;}).join("")+`<b>${n}</b>`;
      h.title=`L'adversaire a ${n} carte${n>1?"s":""} en main`;}}}
  {const bn=$("arbn");if(bn)document.querySelectorAll("body.arena .az.base .bgear:not(#bgearP):not(#bgearO),body.arena .az.base #gearfree").forEach(e=>bn.appendChild(e));}
  const m=$("arena");if(m){m.classList.toggle("myturn",G.active==="P"&&!G.over);m.classList.toggle("opturn",G.active==="O"&&!G.over);}
}
// Tailles et positions (lectures de mise en page) : exécutées après dessin via rbAfterFrame (frame.js)
// Empreinte de ce qui change la taille des zones : sans changement, les mesures précédentes restent justes.
let lastLayoutKey="";
function layoutKey(){
  const side=s=>{const S=G[s];return [S.base.length,(S.runes||[]).length,(S.gearFree||[]).length,(S.hand||[]).length,
    S.base.reduce((n,u)=>n+(u.gear?u.gear.length:0),0)].join(",");};
  const gear=["bgearP","bgearO"].map(id=>{const e=$(id);return e?e.children.length:-1;}).join(",");
  return [rbViewport.w,rbViewport.h,document.body.className,!!G.combat,!!G.choose,side("P"),side("O"),gear,
    G.bfs.map(b=>b.units.length+(b.hidden?"h":"")).join("/")].join("|");
}
function layout(){
  if(!G)return;
  const key=layoutKey(); if(key===lastLayoutKey) return; lastLayoutKey=key;
  {const A=$("arena"),H=$("hand");if(A&&H){A.style.setProperty("--handtop",(H.getBoundingClientRect().top-A.getBoundingClientRect().top)+"px");}}
  document.querySelectorAll("body.arena .az.base").forEach(cell=>{const g=cell.querySelector("#bgearP,#bgearO");const w=g&&g.children.length?Math.min(g.offsetWidth,cell.clientWidth*.5)+10:0;cell.style.setProperty("--gw",Math.round(w)+"px");});
  for(const s of ["P","O"]){const R=$(s==="P"?"prunes":"orunes");if(!R)continue;const cell=R.closest(".az");if(!cell)continue;const n=R.querySelectorAll(".rune").length;if(!n)continue;
    const W=cell.clientWidth-18-(cell.classList.contains("hasrd")?38:0),H=cell.clientHeight-18-30-6;let best=20;for(let w=46;w>=18;w-=2){const per=Math.max(1,Math.floor((W+4)/(w+4)));const rows=Math.ceil(n/per);if(rows*(w*1.4+4)<=H){best=w;break;}}
    cell.style.setProperty("--rw",best+"px");}
  for(const id of ["pbase","obase"]){const L=$(id);if(!L)continue;const n=L.querySelectorAll(":scope>.unitwrap").length;const W=L.clientWidth||400;
    const H=(L.closest(".azb")||L).clientHeight-4||110;let z=1;
    for(;z>.45;z-=.04){const per=Math.max(1,Math.floor(W/(80*z+4)));if(Math.ceil(n/per)*(104*z+4)<=H)break;}
    L.style.setProperty("--bz",z.toFixed(2));}
}
VIEW.layer("render",{id:"arena:87",order:280,file:"legacy/arena.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{if(G){build();counts();if(window.rbRuneDeck)rbRuneDeck();rbAfterFrame("arena",()=>{layout();fan();});}}catch(e){console.warn("arena",e);}return r;});
window.addEventListener("resize",()=>{try{fan();}catch(e){}});
const css=mk("style");css.textContent=`
body.arena .board{grid-template-columns:minmax(0,1fr) 300px!important;align-items:start}
body.arena #arena{grid-column:1;grid-row:1/span 6;position:relative;display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:18px;
  background:radial-gradient(ellipse at 50% 50%,#1d1a33,#0f0e19 72%);border:2px solid #8b6cf0;box-shadow:0 0 40px #8b6cf033,inset 0 0 80px #000;overflow:hidden;min-width:0}
body.arena #arena::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#8b6cf022,transparent 45%);pointer-events:none}
body.arena #arena.myturn{border-color:#d9b45f;box-shadow:0 0 40px #d9b45f2a,inset 0 0 80px #000}
body.arena #arena.opturn{border-color:#e39a5a}
body.arena .board>.panel{grid-column:2}
body.arena #arena>.zone{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}
body.arena .rfhead{min-height:0!important;padding:0 2px!important;gap:10px!important;align-items:center!important}
body.arena .rfhead .rfport{width:30px!important;height:40px!important}
body.arena .rfhead .rfrunes,body.arena .rfhead .rfbase,body.arena .rfhead .rfbtns:empty{display:none!important}
body.arena .az .legend .lcard{position:relative}
body.arena .az .legend .lcard.noleg{background:none!important;border:0!important;box-shadow:none!important}
body.arena .az .legend .lcard>.pill.xp{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);z-index:2;margin:0;padding:2px 8px;font:800 12px/1.2 var(--body-font,system-ui),sans-serif;background:rgba(10,12,20,.88);border:1px solid var(--gold,#d9b45f);color:var(--gold,#d9b45f);border-radius:999px;white-space:nowrap;pointer-events:auto}
body.arena .rfop .side,body.arena .rfme .side{display:none!important}
body.arena .arow{display:grid;grid-template-columns:minmax(250px,1.25fr) minmax(0,2fr) minmax(220px,1.15fr) 92px 92px 84px;gap:8px;margin-top:6px}
body.arena .az{position:relative;border-radius:12px;background:#ffffff08;border:1px solid #ffffff14;padding:22px 8px 8px;min-height:150px;display:flex;flex-direction:column;min-width:0}
body.arena .azl{position:absolute;top:6px;left:10px;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#a9a6b5}
body.arena .azb{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;min-width:0}
body.arena .az .legend{display:flex!important;gap:8px;flex-wrap:nowrap;margin:0!important}
body.arena .az .legend>*{flex:0 0 106px!important;width:106px!important;min-height:0!important}
body.arena .az .lane{min-height:0!important;border:0!important;background:none!important;padding:0!important;flex-wrap:wrap;justify-content:center}
body.arena .az.runes .azb{flex-direction:column;gap:6px}
body.arena .az .runes{flex-wrap:wrap;justify-content:center;max-width:100%}
body.arena .actr{display:flex;gap:8px;font-size:12px;flex-wrap:wrap;justify-content:center}
body.arena .actr span{padding:4px 10px;border-radius:8px;background:#00000055;border:1px solid #ffffff1a;white-space:nowrap}
body.arena .actr b{color:#d9b45f;font-size:15px;margin-left:3px}
body.arena .az.pile .azb{flex-direction:column;gap:4px}
body.arena .apile{width:62px;aspect-ratio:744/1039;border-radius:7px;flex:none;padding:0;overflow:hidden;border:1px solid #ffffff22}
body.arena .apile.back{background:repeating-linear-gradient(45deg,#2b2350 0 8px,#221c40 8px 16px);display:grid;place-items:center}
body.arena .apile.back span{font-family:Georgia,serif;font-size:8px;color:#b9a8ff;letter-spacing:.08em}
body.arena .apile.tr{background:#0006;cursor:pointer}.apile.tr img{width:100%;height:100%;object-fit:cover}
body.arena .apile.tr.empty{border:2px dashed #ffffff22;background:none}
body.arena .az.pile em{font-style:normal;font-weight:800;font-size:14px}
body.arena .apts{display:flex;flex-direction:column;align-items:center}
body.arena .apts b{font-size:44px;line-height:1;color:#d9b45f;font-family:Georgia,serif}
body.arena .arow.op .apts b{color:#e39a5a}.apts small{opacity:.6;font-size:12px}
body.arena #bfs{gap:10px!important;margin:0!important}
body.arena #bfs .bf{border-radius:14px!important;border:1px solid #8b6cf055!important}
body.arena #bfs .bf.ctrl-P{box-shadow:0 0 0 2px #d9b45f inset,0 0 26px #d9b45f33!important}
body.arena #bfs .bf.ctrl-O{box-shadow:0 0 0 2px #e39a5a inset!important}
body.arena .rfhandhead{margin:8px 2px 0!important}
body.arena #hand{position:relative!important;display:block!important;height:300px;margin:0 -12px -12px!important;padding:0!important;overflow:visible!important}
body.arena #hand>.hcard{position:absolute!important;left:0;bottom:-34px;width:var(--cw)!important;flex:none!important;min-height:0;
  transform:translateX(var(--x)) rotate(calc(var(--k)*var(--rot,4deg))) translateY(calc(var(--k)*var(--k)*var(--arc,5px)));transform-origin:50% 110%;
  transition:transform .18s ease,box-shadow .18s;box-shadow:0 10px 24px #000c,0 0 0 1px #d9b45f55}
body.arena #hand>.hcard:not(.img){height:calc(var(--cw)*1.4)}
body.arena #hand>.hcard:hover,body.arena #hand>.hcard.cbdhl{transform:translateX(var(--x)) translateY(-70px) scale(1.18)!important;z-index:60!important;box-shadow:0 18px 40px #000,0 0 0 2px #d9b45f}
body.arena #hand>.hcard.ok{box-shadow:0 10px 24px #000c,0 0 0 2px #d9b45f,0 0 18px #d9b45f66}
body.arena .rfhead{height:30px}
body.arena .rfhead .rfkick,body.arena .rfhead .rfname{white-space:nowrap}
body.arena .rfhead .rfname{overflow:hidden;text-overflow:ellipsis;max-width:420px}
body.arena .rfhead .rfid{display:flex!important;align-items:baseline;gap:10px;flex-direction:row!important}
body.arena .rfhead .rfname{font-size:15px!important}body.arena .rfhead .rfmeta{display:none!important}
body.arena .rfhead .rfport{width:24px!important;height:32px!important}
body.arena .az{min-height:128px;padding-top:20px}
body.arena .az .legend>*{flex:0 0 78px!important;width:78px!important}
body.arena .az .legend .lcard{padding:0!important}
body.arena .az .legend .lcard>:not(.art):not(button):not(.xp),body.arena .az .legend .hcard.img>:not(.art){display:none!important}
body.arena .az .legend .lcard{position:relative;overflow:visible!important}
body.arena .az .legend .lcard>button{position:absolute;left:0;bottom:-8px;transform:none;font-size:10px!important;padding:3px 7px!important;white-space:nowrap;z-index:4;max-width:150px;overflow:hidden;text-overflow:ellipsis}
body.arena .az .legend .lcard.img{aspect-ratio:744/1039;height:auto!important}
body.arena .az.runes .pool{display:none!important}
body.arena .az.runes .rcount{font-size:11px;opacity:.7}
body.arena .az .runes .rune{width:30px!important;height:42px!important}
body.arena #hand{height:205px}
body.arena #hand>.hcard{bottom:-58px}
body.arena #arena{min-height:calc(100vh - 108px)}
body.arena #arena>.zone.rfop,body.arena #arena>.zone.rfme{flex:none}
body.arena #bfs{flex:none;display:grid!important;grid-template-columns:1fr 1fr;align-items:start}
body.arena .rfme .rfhandhead{margin-top:6px!important}
body.arena #hand{flex:none}
body.arena .az{min-height:112px!important;padding:18px 6px 6px}
body.arena .az .legend>*{flex:0 0 64px!important;width:64px!important}
body.arena .apile{width:50px}
body.arena .apts b{font-size:36px}
body.arena #hand{height:176px}
body.arena #hand>.hcard{bottom:-80px}
body.arena .rfhandhead{display:none!important}
body.arena #arena>.zone>.rfhead{display:none!important}
body.arena .az.leg .azl{right:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#d9b45f}
body.arena .arow.op .az.leg .azl{color:#e39a5a}
body.arena .az .runes .rune{width:24px!important;height:34px!important;margin:0!important}
body.arena .az .runes{gap:3px!important;max-width:210px}
body.arena .az.runes .rcount{position:absolute;top:5px;right:10px;font-size:10px}
body.arena .actr span{padding:2px 8px}.actr b{font-size:13px!important}
body.arena .az.deck #decklist{font-size:10px;padding:2px 6px;margin-top:2px}
body.arena .az.deck .azb{gap:2px}
body.arena #arena{gap:8px}
body.arena .az.base .azb{flex-direction:row;flex-wrap:wrap;align-content:flex-start;justify-content:center;gap:4px}
body.arena .az.base #gearfree,body.arena .az.base .bgear,body.arena .az.base #trashplay{width:100%;flex:0 0 100%;font-size:11px;margin:0!important;padding:4px 6px!important}
body.arena .az.base #gearfree:empty{display:none}
body.arena .arow{grid-auto-rows:128px}
body.arena .arow .az{min-height:0!important;height:128px;overflow:hidden}
body.arena .az.base .azb{overflow-y:auto;overflow-x:hidden;justify-content:flex-start;scrollbar-width:thin}
body.arena .az.base .lane{flex:none}
body.arena .az.base :is(#gearfree,#trashplay,.bgear){display:flex;flex-wrap:wrap;gap:4px;align-items:center;border-radius:8px!important}
body.arena .az.base :is(#gearfree,#trashplay,.bgear)>.sum{font-size:10px!important;margin:0 4px 0 0!important}
body.arena .az.base :is(#gearfree,#trashplay,.bgear) button,body.arena .az.base .gchip{font-size:10.5px!important;padding:2px 7px!important;line-height:1.3!important;min-height:0!important}
body.arena .az.base #gearfree>*{margin:0!important}
body.arena #arena{z-index:0;isolation:isolate}
body.arena #hand>.hcard{will-change:transform;backface-visibility:hidden}
body.arena #hand>.hcard:hover{transition:transform .14s ease-out}
body.arena .arow{grid-auto-rows:142px}
body.arena .arow .az{height:142px}
body.arena .az.base .azb{flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch;justify-content:flex-start!important;overflow:hidden}
body.arena .az.base .lane{display:flex!important;flex-wrap:wrap!important;align-content:flex-start;justify-content:flex-start!important;overflow-x:auto;overflow-y:hidden;gap:4px!important;padding:2px 2px 4px!important;scrollbar-width:thin;min-height:96px}
body.arena .az.base .lane{align-items:flex-start!important}
body.arena .az.base .lane>.unitwrap{flex:none;zoom:calc(var(--bz,1)*.8)}
body.arena .az .unit.ex{transform:none}
body.arena .az.base .lane:not(:has(.unit)){justify-content:center!important;align-items:center}
body.arena .az.base :is(#gearfree,#trashplay,.bgear){flex:none!important;max-height:40px;overflow:auto}
body.arena .az .runes .rune{width:var(--rw,34px)!important;height:calc(var(--rw,34px)*1.4)!important}
body.arena .az .runes{gap:4px!important;max-width:100%}
body.arena .arow{grid-template-columns:minmax(160px,.8fr) minmax(0,2.3fr) minmax(240px,1.2fr) 84px 84px 76px!important}
body.arena .actr span{font-size:11px}
body.arena .az .runes .rune.skinned.ex{transform:none!important;margin:0!important;filter:grayscale(.9) brightness(.4)!important}
body.arena .az .runes .rune.skinned.ex .rx{transform:translate(-50%,-50%) rotate(-30deg)!important;font-size:8px!important;color:#fff;background:#000a;padding:1px 3px;border-radius:3px}
body.arena #hand>.hcard:hover,body.arena #hand>.hcard.cbdhl{transform:translateX(var(--x)) scale(1.75)!important;transform-origin:50% 100%!important;z-index:60!important}
body.arena #hand>.hcard{transition:none!important;animation:none!important}
body.arena #hand>.hcard:hover{transition:transform .14s ease-out!important}
.rune .rd{display:none!important}
body.arena #bfs .bf:is(.combat,.fxclash) .lane{overflow:visible!important}
body.arena #bfs .bf:is(.combat,.fxclash) .lane>.unitwrap{position:relative;z-index:3}
body.arena #bfs .bf .rfpow{position:relative}
body.arena #bfs .bf:is(.combat,.fxclash) .rfpow::after{content:"";position:absolute;left:16%;right:16%;top:50%;height:3px;margin-top:-1.5px;background:repeating-linear-gradient(90deg,#ff6a55 0 10px,transparent 10px 18px);background-size:36px 3px;filter:drop-shadow(0 0 6px #ff3b2f);animation:arfront .7s linear infinite;z-index:2}
body.arena #bfs .bf:is(.combat,.fxclash) .rfpow::before{content:"⚔";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:18px;z-index:3;text-shadow:0 0 10px #ff3b2f;animation:fxswords .9s ease-in-out infinite}
@keyframes arfront{to{background-position:36px 0}}
body.arena #bfs .bf.combat{box-shadow:0 0 0 2px #e2554f inset,0 0 30px rgba(226,85,79,.35)!important}
body.arena #bfs .bf.combat .lane>.unitwrap .unit:not(.fxhit){animation:arready 1.1s ease-in-out infinite}
body.arena #bfs .bf.combat .lane.op>.unitwrap .unit{--dir:1}
@keyframes arready{50%{translate:0 calc(var(--dir,-1)*3px)}}
body.arena #pbase.dropzone{outline:none!important;box-shadow:none!important}
body.arena .az.base:has(#pbase.dropzone){outline:3px dashed #d9b45f;outline-offset:-3px;background:#d9b45f10!important}
body.arena .az.base:has(#pbase.dropon){outline-width:4px;outline-color:#ffd777;background:#d9b45f22!important;box-shadow:0 0 26px #d9b45f55 inset}
body.arena #hand>.hcard{bottom:auto!important;top:8px}
body.arena .az .legend .lcard>button{max-width:calc(100% + 40px)!important}
body.rbfull .board{max-width:none!important}
/* --- Légende : bouton lisible sur toute la largeur de la case --- */
body.arena .az.leg{position:relative}
body.arena .az.leg .legend .lcard{position:static!important}
body.arena .az.leg .legend>*{flex:0 0 56px!important;width:56px!important}
body.arena .az.leg .legend .lcard>button{position:absolute!important;left:6px!important;right:6px!important;bottom:6px!important;top:auto!important;transform:none!important;width:auto!important;max-width:none!important;
  white-space:normal!important;overflow:hidden;text-overflow:clip;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;text-align:center;font-size:10.5px!important;line-height:1.2!important;padding:4px 6px!important;z-index:5;
  background:linear-gradient(180deg,#e9c46a,#c99a3a)!important;color:#1a1206!important;border:0!important;font-weight:700;box-shadow:0 0 14px #e9c46a66}
body.arena .az.leg:has(.lcard>button) .legend{margin-top:-4px!important}
body.rbfull.arena .az.leg .legend>*{flex:0 0 52px!important;width:52px!important}
/* --- équipements libres et cartes de la défausse : bandeaux au-dessus de la main --- */
body.arena:not(.marena) #arena{position:relative}
body.arena #arbn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% - var(--handtop,600px) + 2px);z-index:30;display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:94%;pointer-events:none}
body.arena #arbn>*{pointer-events:auto}
body.arena #arbn>:empty{display:none!important}
body.arena #arbn>:is(#gearfree,#trashplay,.bgear){position:static!important;width:auto!important;max-width:100%;margin:0!important;display:flex!important;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 12px!important;border-radius:12px!important;
  background:linear-gradient(180deg,#241b33f5,#16111ff5)!important;border:1px solid #d9b45f99!important;box-shadow:0 8px 24px #000b!important;font-size:12px!important;flex:none!important}
body.arena #arbn>*>.sum{color:#e8c674!important;margin:0 4px 0 0!important;font-size:11.5px!important}
body.arena #arbn .gchip{display:inline-flex!important;align-items:center;gap:6px;padding:2px 3px 2px 8px!important;border-radius:9px;background:#ffffff10;border:1px solid #ffffff22}
body.arena #arbn button{white-space:nowrap}
body.arena.rb-tgt-open:not(.rb-none) #arbn{display:none!important}
/* --- Équipements : vraies petites cartes à droite de la base --- */
.gchip .gimg{width:40px;max-width:40px;aspect-ratio:744/1039;object-fit:cover;border-radius:4px;display:block}
body.arena #bfs .bgear{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 10px!important}
body.arena #bfs .bgear>.sum{font-size:11px!important;margin:0!important}
body.arena #bfs .bgear .gchip{display:inline-flex!important;align-items:center;gap:6px;padding:3px 6px 3px 3px!important;border-radius:8px;background:#ffffff0d;border:1px solid #d9b45f44;font-size:11px}
body.arena #bfs .bgear .gchip .gimg{width:30px;max-width:30px;box-shadow:0 2px 5px #0008}
body.arena #bfs .bgear .gchip.ex .gimg{filter:grayscale(.7) brightness(.6)}
body.arena #bfs .bgear .gchip .gname{white-space:nowrap}
body.arena .az.base .azb{flex-wrap:wrap;align-content:flex-start}
body.arena .az.base #pbase,body.arena .az.base #obase{flex:1 1 0!important;min-width:0;margin-right:var(--gw,0px)!important}
body.arena .az.base{position:relative}
body.arena .az.base :is(#bgearP,#bgearO){max-width:50%;overflow:hidden!important;position:absolute!important;right:8px;top:8px;z-index:3;flex:0 0 auto!important;width:auto!important;max-height:none!important;overflow:visible!important;display:flex!important;flex-wrap:nowrap!important;gap:6px!important;align-items:flex-start!important;padding:0 2px!important;background:none!important;border:0!important;order:0}
body.arena .az.base :is(#bgearP,#bgearO):empty{display:none!important}
body.arena .az.base :is(#bgearP,#bgearO)>.sum{display:none!important}
body.arena .az.base .bgear .gchip{display:flex!important;flex-direction:column;align-items:center;gap:3px;width:58px;padding:0!important;background:none!important;border:0!important;font-size:9.5px!important;line-height:1.1;text-align:center;color:#e8dcc0;white-space:normal}
body.arena .az.base .bgear .gchip .gimg{width:58px;aspect-ratio:744/1039;border-radius:5px;object-fit:cover;box-shadow:0 3px 8px #000a,0 0 0 1px #d9b45f66;display:block}
body.arena .az.base .bgear .gchip.ex .gimg{filter:grayscale(.7) brightness(.6);transform:rotate(-6deg)}
body.arena .az.base .bgear .gchip .gname{max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
body.arena .az.base .bgear .gchip button{font-size:10px!important;padding:3px 6px!important;width:100%;background:linear-gradient(180deg,#e9c46a,#c99a3a)!important;color:#1a1206!important;border:0!important;font-weight:700;white-space:normal;line-height:1.1!important}
body.rbfull.arena .az.base .bgear .gchip,body.rbfull.arena .az.base .bgear .gchip .gimg{width:52px}
body.arena .arow.op .az.leg{position:relative}
body.arena .ohand{position:absolute;right:16px;top:50%;transform:translateY(-38%);z-index:6;width:78px;height:40px;pointer-events:none}
body.arena .arow.op .az.base #bgearO{right:104px!important}
body.arena .arow.op .az.base #obase{margin-right:calc(var(--gw,0px) + 96px)!important}
body.arena .ohand i{position:absolute;left:50%;bottom:0;width:22px;height:31px;margin-left:-11px;border-radius:3px;transform-origin:50% 120%;
  background:#053a5c var(--back,none) center/100% 100% no-repeat;border:1px solid #e3c04f88;box-shadow:0 2px 5px #000b}
body.arena .ohand b{position:absolute;right:-4px;bottom:-2px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#d9b45f;color:#1a1206;font:900 12px/20px Manrope,system-ui;text-align:center;box-shadow:0 2px 6px #000a}
body.arena .ohand[data-n="0"] b{background:#555;color:#ddd}
body.arena.marena .ohand{transform:translateY(-45%) scale(.8);transform-origin:100% 50%;right:8px}
body.arena .dropzone{outline:2px dashed #d9b45f!important;outline-offset:-4px}
body.arena .dropzone.dropon{outline:4px dashed #ffd777!important}
/* champs : les pointillés passent au-dessus de l'illustration */
body.arena #bfs .bf.dropzone{outline:none!important}
body.arena #bfs .bf.dropzone::after{content:"";position:absolute;inset:3px;z-index:5;padding:0!important;pointer-events:none;border:3px dashed #d9b45f;border-radius:10px;background:none;box-shadow:none;animation:none}
body.arena #bfs .bf.dropon::after{border:4px dashed #ffd777;background:#d9b45f22;box-shadow:0 0 30px #d9b45f77 inset}
`;document.head.appendChild(css);
})();
