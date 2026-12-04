// Équipements attachés à une unité : chaque équipement apparaît comme une carte glissée sous l'unité
// (image, bonus de Might et nom), comme sur une vraie table. La liste détaillée reste dans l'aperçu
// (appui long sur téléphone, voir mobile.js : rbGearText) et dans l'infobulle.
(function(){
  const st=document.createElement("style");st.textContent=`
.unit.rb-geared{overflow:visible!important;box-shadow:0 0 0 1.5px var(--gold,#d9b45f),0 0 10px rgba(217,180,95,.35)!important}
.unit .rb-gearstack{position:absolute;left:6px;right:auto;width:64%;box-sizing:border-box;bottom:4px;z-index:2;display:flex;flex-direction:column;gap:2px;pointer-events:none}
.unit .rb-geartab{position:relative;display:flex;align-items:center;gap:3px;min-width:0;height:17px;padding:0 4px;border:1px solid var(--gold,#d9b45f);border-radius:5px;
  overflow:hidden;background:#1d1708 center 35%/cover no-repeat;box-shadow:0 2px 4px rgba(0,0,0,.55);color:#fff3d6;font:700 10.5px/1 var(--body-font,system-ui),sans-serif;text-align:left}
.unit .rb-geartab::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,10,2,.92) 0%,rgba(14,10,2,.78) 60%,rgba(14,10,2,.45) 100%)}
.unit .rb-geartab>*{position:relative}
.unit .rb-geartab b{flex:none;color:var(--gold,#d9b45f);font-weight:800}
.unit .rb-geartab span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.marena .unit .rb-geartab{height:24px;font-size:15px;padding:0 5px;border-width:1.5px}body.marena .unit .rb-gearstack{gap:3px}
.unit .gear{display:none}
.unit.rb-geared .m{z-index:4}
`;document.head.appendChild(st);
  const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const bonusOf=g=>(C[g.k]&&C[g.k].bonus)||0;
  window.rbGearText=u=>u&&u.gear&&u.gear.length?"Équipements : "+u.gear.map(g=>nm(g.k)+(bonusOf(g)?` (+${bonusOf(g)})`:"")).join(", "):"";
  const img=k=>{try{const s=typeof cardImg==="function"?cardImg(k):"";return s&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(s))?s:"";}catch(e){return "";}};
  VIEW.layer("unitHTML",{id:"equipements-unites:13",order:90,file:"legacy/equipements-unites.js",note:"Équipements attachés visibles sous l'unité"},_uh=>function(u){
    const h=_uh(u); if(!u||!u.gear||!u.gear.length) return h;
    const txt=esc(rbGearText(u));
    const tabs=u.gear.map(g=>{const b=bonusOf(g),src=img(g.k);
      return `<span class="rb-geartab"${src?` style="background-image:url('${esc(src)}')"`:""}>${b?`<b>+${b}</b>`:""}<span>${esc(nm(g.k))}</span></span>`;}).join("");
    const stack=`<span class="rb-gearstack" aria-hidden="true">${tabs}</span>`;
    return h.replace(/(<button[^>]*class="unit)([^"]*")([^>]*>)/,(m,a,b,c)=>{
      let open=a+" rb-geared rb-g"+Math.min(3,u.gear.length)+b+c.replace(/ title="([^"]*)"/,(t,v)=>` title="${v}\n${txt}"`);
      return open;
    }).replace(/<\/button>(?![\s\S]*<\/button>)/,stack+"</button>");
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
/* sur le plateau du téléphone : image de l'équipement + bonus, sans nom coupé */
body.marena .unit .rb-geartab{justify-content:center;background-size:cover!important}
body.marena .unit .rb-geartab::before{background:linear-gradient(90deg,rgba(14,10,2,.75),rgba(14,10,2,.35))}
body.marena .unit .rb-geartab span{display:none}
body.marena .unit .rb-geartab:not(:has(b))::after{content:"⚙";position:relative;color:var(--gold,#d9b45f)}
`;document.head.appendChild(st3);
  let lastUid=null,lastT=0;
  document.addEventListener("touchstart",e=>{const u=e.target.closest&&e.target.closest(".unit[data-u]");lastUid=u?u.dataset.u:null;lastT=Date.now();},{passive:true,capture:true});
  const mz=()=>document.getElementById("mzoom");
  function decorate(z){
    z.classList.remove("rb-hasgear");const old=z.querySelector(".rb-mzg");if(old)old.remove();
    if(!z.classList.contains("show")||!lastUid||Date.now()-lastT>3000||typeof allUnits!=="function")return;
    const u=allUnits().find(x=>String(x.uid)===lastUid);if(!u||!u.gear||!u.gear.length)return;
    const box=document.createElement("div");box.className="rb-mzg";
    box.innerHTML=`<b>Équipement${u.gear.length>1?"s":""}</b>`+u.gear.map(g=>{const c=C[g.k]||{},b=bonusOf(g),src=img(g.k);
      return `<div class="rb-mzgi">${src?`<img src="${esc(src)}" alt="">`:"<span></span>"}<div><strong>${esc(nm(g.k))}${b?`<em>+${b} Might</em>`:""}</strong><span>${esc(c.text||"Pas d'effet particulier.")}</span></div></div>`;}).join("");
    z.prepend(box);z.classList.add("rb-hasgear");
  }
  const watch=z=>new MutationObserver(()=>{if(z.classList.contains("show")&&!z.querySelector(".rb-mzg"))decorate(z);}).observe(z,{attributes:true,attributeFilter:["class"],childList:true});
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
  const unitOf=el=>{const b=el&&el.closest&&el.closest(".unit[data-u]");if(!b||typeof allUnits!=="function")return null;try{return allUnits().find(x=>String(x.uid)===b.dataset.u)||null;}catch(e){return null;}};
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
