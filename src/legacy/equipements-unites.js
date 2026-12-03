// Équipements attachés à une unité : pastille visible sur la carte (nombre + noms au survol),
// et liste détaillée dans l'aperçu (appui long sur téléphone, voir mobile.js : rbGearText).
(function(){
  const st=document.createElement("style");st.textContent=`
.unit .rb-gearbadge.rb-gearbadge{position:absolute!important;left:2px!important;top:2px!important;right:auto!important;bottom:auto!important;width:auto!important;height:auto!important;
  margin:0!important;z-index:3;display:inline-flex!important;flex-direction:row!important;align-items:center;gap:2px;padding:1px 5px 1px 3px!important;border-radius:999px;
  background:rgba(20,16,36,.92)!important;border:1px solid var(--gold,#e2b45a)!important;color:var(--gold,#e2b45a)!important;font:700 11px/1.15 system-ui,sans-serif!important;
  pointer-events:none;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.6)}
.unit .rb-gearbadge svg{width:11px;height:11px;flex:none}
.unit .gear{display:none}
`;document.head.appendChild(st);
  const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/></svg>';
  window.rbGearText=u=>u&&u.gear&&u.gear.length?"Équipements : "+u.gear.map(g=>nm(g.k)+(C[g.k]&&C[g.k].bonus?` (+${C[g.k].bonus})`:"")).join(", "):"";
  VIEW.layer("unitHTML",{id:"equipements-unites:13",order:90,file:"legacy/equipements-unites.js",note:"Pastille des équipements attachés"},_uh=>function(u){
    const h=_uh(u); if(!u||!u.gear||!u.gear.length) return h;
    const txt=rbGearText(u).replace(/"/g,"&quot;");
    const badge=`<span class="rb-gearbadge">${ICON}${u.gear.length}</span>`;
    return h.replace(/(<button[^>]*class="unit[^"]*"[^>]*>)/,m=>m.replace(/ title="([^"]*)"/,(t,v)=>` title="${v}\n${txt}"`)+badge);
  });
})();
