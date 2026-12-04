// Équipements attachés à une unité : chaque équipement apparaît comme une carte glissée sous l'unité
// (image, bonus de Might et nom), comme sur une vraie table. La liste détaillée reste dans l'aperçu
// (appui long sur téléphone, voir mobile.js : rbGearText) et dans l'infobulle.
(function(){
  const st=document.createElement("style");st.textContent=`
.unit.rb-geared{overflow:visible!important;box-shadow:0 0 0 1.5px var(--gold,#d9b45f),0 0 10px rgba(217,180,95,.35)!important}
.unit .rb-gearstack{position:absolute;left:5%;right:5%;bottom:4px;z-index:2;display:flex;flex-direction:column;gap:2px;pointer-events:none}
.unit .rb-geartab{position:relative;display:flex;align-items:center;gap:3px;min-width:0;height:17px;padding:0 4px;border:1px solid var(--gold,#d9b45f);border-radius:5px;
  overflow:hidden;background:#1d1708 center 35%/cover no-repeat;box-shadow:0 2px 4px rgba(0,0,0,.55);color:#fff3d6;font:700 10.5px/1 var(--body-font,system-ui),sans-serif;text-align:left}
.unit .rb-geartab::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,10,2,.92) 0%,rgba(14,10,2,.78) 60%,rgba(14,10,2,.45) 100%)}
.unit .rb-geartab>*{position:relative}
.unit .rb-geartab b{flex:none;color:var(--gold,#d9b45f);font-weight:800}
.unit .rb-geartab span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.marena .unit .rb-geartab{height:24px;font-size:15px;padding:0 5px;border-width:1.5px}body.marena .unit .rb-gearstack{left:3%;right:3%;gap:3px}
.unit .gear{display:none}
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
})();
