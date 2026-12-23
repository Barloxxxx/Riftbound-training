// Équipements attachés à une unité : petite pastille bouclier + nombre en haut à gauche de la carte (comme au départ),
// pour ne rien cacher (dégâts, Might). Le détail s'affiche au survol (ordinateur) et à l'appui long
// (téléphone, en haut de l'aperçu) : image, nom, bonus et effet de chaque équipement.
(function(){
  const st=document.createElement("style");st.textContent=`
.unit.rb-geared{overflow:visible!important;box-shadow:0 0 0 1.5px var(--gold,#d9b45f),0 0 10px rgba(217,180,95,.35)!important}
.unit .rb-gearbadge2{position:absolute!important;left:2px!important;top:2px!important;right:auto!important;bottom:auto!important;font-style:normal;z-index:5;display:inline-flex!important;align-items:center;gap:2px;
  padding:1px 6px 1px 4px;border-radius:999px;background:rgba(20,16,36,.94);border:1px solid var(--gold,#d9b45f);color:var(--gold,#d9b45f);font:800 11px/1.15 var(--body-font,system-ui),sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none;white-space:nowrap}
.unit .rb-gearbadge2 svg{width:11px;height:11px;flex:none}
body.marena .unit .rb-gearbadge2{font-size:19px;padding:2px 9px 2px 6px;border-width:2px;left:3px!important;top:3px!important}
body.marena .unit .rb-gearbadge2 svg{width:19px;height:19px}
body.th-neon .unit .rb-gearbadge2{border-color:#3be3ff;color:#3be3ff}
.unit .gear{display:none}
`;document.head.appendChild(st);
  const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const bonusOf=g=>(C[g.k]&&C[g.k].bonus)||0;
  window.rbGearText=u=>u&&u.gear&&u.gear.length?"Équipements : "+u.gear.map(g=>nm(g.k)+(bonusOf(g)?` (+${bonusOf(g)})`:"")).join(", "):"";
  const img=k=>{try{const s=typeof cardImg==="function"?cardImg(k):"";return s&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(s))?s:"";}catch(e){return "";}};
  const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/></svg>';
  VIEW.layer("unitHTML",{id:"equipements-unites:13",order:90,file:"legacy/equipements-unites.js",note:"Petit bouclier des équipements attachés"},_uh=>function(u){
    const h=_uh(u); if(!u||!u.gear||!u.gear.length) return h;
    const txt=esc(rbGearText(u)),tot=u.gear.reduce((t,g)=>t+bonusOf(g),0);
    const badge=`<i class="rb-gearbadge2" aria-hidden="true">${ICON}${u.gear.length}</i>`;
    return h.replace(/(<button[^>]*class="unit)([^"]*")([^>]*>)/,(m,a,b,c)=>a+" rb-geared"+b+c.replace(/ title="([^"]*)"/,(t,v)=>` title="${v}\n${txt}"`))
      .replace(/<\/button>(?![\s\S]*<\/button>)/,badge+"</button>");
  });

  // Téléphone : appui long sur une unité équipée → ses équipements en haut de l'aperçu (image, nom, bonus, effet).
  const st3=document.createElement("style");st3.textContent=`
#mzoom .rb-mzg{width:min(520px,92vw);display:flex;flex-direction:column;gap:6px;background:rgba(14,15,26,.96);border:1px solid var(--gold,#d9b45f);border-radius:12px;padding:8px 10px}
#mzoom .rb-mzg>b{font:800 11px/1 var(--body-font,system-ui);letter-spacing:.14em;text-transform:uppercase;color:var(--gold,#d9b45f)}
#mzoom .rb-mzgi{display:grid;grid-template-columns:40px 1fr;gap:9px;align-items:start;text-align:left}
#mzoom .rb-mzgi img{width:40px!important;max-height:none!important;height:56px;object-fit:cover;border-radius:5px;border:1px solid var(--gold,#d9b45f)}
#mzoom .rb-mzgi strong{display:block;font-size:14px;color:var(--ink,#ece8df)}#mzoom .rb-mzgi strong em{font-style:normal;color:var(--gold,#d9b45f);margin-left:5px}
#mzoom .rb-mzgi span{display:block;font-size:12.5px;line-height:1.35;color:var(--muted,#a9a6b5)}
#mzoom.rb-hasgear>img{max-height:38vh!important}
#mzoom.rb-hasgear .mzt{max-height:18vh!important}
`;document.head.appendChild(st3);
  const UNITE=".unit[data-u],.p3-u[data-p3u]"; // vue classique, vue 3D (plateau-relief.js)
  let lastUid=null,lastT=0;
  document.addEventListener("touchstart",e=>{const u=e.target.closest&&e.target.closest(UNITE);lastUid=u?u.dataset.u||u.dataset.p3u:null;lastT=Date.now();},{passive:true,capture:true});
  const mz=()=>document.getElementById("mzoom");
  function decorate(z){
    if(z.classList.contains("rb-hasgear"))z.classList.remove("rb-hasgear");const old=z.querySelector(".rb-mzg");if(old)old.remove();
    if(!z.classList.contains("show")||!lastUid||Date.now()-lastT>3000||typeof allUnits!=="function")return;
    const u=allUnits().find(x=>String(x.uid)===lastUid);if(!u||!u.gear||!u.gear.length)return;
    const box=document.createElement("div");box.className="rb-mzg";
    box.innerHTML=`<b>Équipement${u.gear.length>1?"s":""}</b>`+u.gear.map(g=>{const c=C[g.k]||{},b=bonusOf(g),src=img(g.k);
      return `<div class="rb-mzgi">${src?`<img src="${esc(src)}" alt="">`:"<span></span>"}<div><strong>${esc(nm(g.k))}${b?`<em>+${b} Might</em>`:""}</strong><span>${esc(c.text||"Pas d'effet particulier.")}</span></div></div>`;}).join("");
    z.prepend(box);z.classList.add("rb-hasgear");
  }
  // Ne jamais réagir à ses propres retouches : avant, un appui long sur une carte sans équipement (ou un champ)
  // retouchait l'aperçu, ce qui relançait la surveillance sans fin et figeait le téléphone.
  const watch=z=>{let lastKey="";const mo=new MutationObserver(()=>{
      const key=z.classList.contains("show")?(lastUid||"")+"|"+lastT:"";if(key===lastKey)return;lastKey=key;
      mo.disconnect();try{decorate(z);}finally{mo.takeRecords();mo.observe(z,{attributes:true,attributeFilter:["class"],childList:true});}});
    mo.observe(z,{attributes:true,attributeFilter:["class"],childList:true});};
  if(mz())watch(mz());else new MutationObserver((ms,o)=>{if(mz()){o.disconnect();watch(mz());}}).observe(document.body,{childList:true});

  // Survol (ordinateur) : l'aperçu de l'unité liste aussi ses équipements — image, nom, bonus et effet.
  const st2=document.createElement("style");st2.textContent=`
#cardzoom.rb-gz{width:340px}
#cardzoom.rb-gz>img{max-height:46vh;width:auto;max-width:100%;display:block;margin:0 auto}
#cardzoom .rb-gzl{margin-top:8px;background:rgba(14,15,26,.97);border:1px solid var(--gold,#d9b45f);border-radius:12px;padding:8px 10px;box-shadow:0 12px 40px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:8px}
#cardzoom .rb-gzh{font:800 11px/1 var(--body-font,system-ui),sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--gold,#d9b45f)}
#cardzoom .rb-gzi{display:grid;grid-template-columns:44px 1fr;gap:9px;align-items:start}
#cardzoom .rb-gzi img{width:44px;height:61px;object-fit:cover;border-radius:5px;border:1px solid var(--gold,#d9b45f)}
#cardzoom .rb-gzi b{display:block;font-family:var(--display);font-size:14.5px;color:var(--ink,#ece8df);line-height:1.2}
#cardzoom .rb-gzi em{font-style:normal;color:var(--gold,#d9b45f);font-weight:800;margin-left:4px;font-family:var(--body-font,system-ui),sans-serif;font-size:13px}
#cardzoom .rb-gzi p{margin:2px 0 0;font-size:12.5px;line-height:1.38;color:var(--muted,#a9a6b5)}
`;document.head.appendChild(st2);
  const unitOf=el=>{const b=el&&el.closest&&el.closest(UNITE);if(!b||typeof allUnits!=="function")return null;try{return allUnits().find(x=>String(x.uid)===(b.dataset.u||b.dataset.p3u))||null;}catch(e){return null;}};
  const gearHTML=u=>`<div class="rb-gzl"><span class="rb-gzh">Équipement${u.gear.length>1?"s":""} (${u.gear.length})</span>${u.gear.map(g=>{const c=C[g.k]||{},b=bonusOf(g),src=img(g.k);
    return `<div class="rb-gzi">${src?`<img src="${esc(src)}" alt="">`:"<span></span>"}<div><b>${esc(nm(g.k))}${b?`<em>+${b} Might</em>`:""}</b><p>${esc(c.text||"Pas d'effet particulier.")}</p></div></div>`;}).join("")}</div>`;
  document.addEventListener("mouseover",e=>{
    const z=document.getElementById("cardzoom");if(!z)return;
    const u=unitOf(e.target), old=z.querySelector(".rb-gzl");
    if(!u||!u.gear||!u.gear.length||!matchMedia("(hover:hover)").matches){if(old){old.remove();z.classList.remove("rb-gz");}return;}
    if(old&&old.dataset.u===String(u.uid))return;
    if(old)old.remove();
    z.classList.add("rb-gz");z.insertAdjacentHTML("beforeend",gearHTML(u));z.querySelector(".rb-gzl").dataset.u=String(u.uid);
    // garder l'aperçu entier à l'écran
    requestAnimationFrame(()=>{const r=z.getBoundingClientRect();if(r.bottom>innerHeight-8)z.style.top=Math.max(8,innerHeight-8-r.height)+"px";});
  });
})();
