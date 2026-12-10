// =====================================================================
// Sélecteur de langue FR / EN : en-tête de l'accueil, page Options et « Plus d'options » en partie.
// Le changement recharge la page (legacy/i18n.js lit le choix au démarrage).
// =====================================================================
(function(){
  const cur=()=>(typeof LANG!=="undefined"?LANG:"fr");
  const html=extra=>`<div class="hlang ${extra||""}" role="group" aria-label="Langue / Language" data-noi18n>${[["fr","FR","Français"],["en","EN","English"]].map(([k,l,t])=>
    `<button type="button" data-setlang="${k}" title="${t}" aria-pressed="${cur()===k}" class="${cur()===k?"on":""}">${l}</button>`).join("")}</div>`;

  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-setlang]"); if(!b) return; e.preventDefault();
    if(b.dataset.setlang!==cur()) setLang(b.dataset.setlang);});

  function inject(){
    const head=document.querySelector("#home .hhead");
    if(head&&!head.querySelector(".hlang")){ const r=head.querySelector(".hrelay"); const d=document.createElement("div"); d.innerHTML=html(); (r||head.lastElementChild).before(d.firstElementChild); }
    const opt=document.querySelector("#home .hpanel h3");
    if(opt&&/^(Options)$/.test(opt.textContent.trim())&&!opt.parentElement.querySelector(".hlang")){
      const d=document.createElement("div"); d.className="hrow hlangrow"; d.innerHTML=`<span>Langue / Language</span>${html()}`; opt.after(d); }
    const acts=document.querySelector(".app>aside .mactbar .actions");
    if(acts&&!acts.querySelector(".hlang")){ const d=document.createElement("div"); d.innerHTML=html("rfmore ingame"); acts.appendChild(d.firstElementChild); }
  }
  const go=()=>{try{inject();}catch(e){}};
  if(document.body){ new MutationObserver(go).observe(document.body,{childList:true,subtree:true}); go(); }
  else document.addEventListener("DOMContentLoaded",()=>{new MutationObserver(go).observe(document.body,{childList:true,subtree:true});go();});

  const st=document.createElement("style");
  st.textContent=`
.hlang{display:inline-flex;border:1px solid #3a3c50;border-radius:999px;overflow:hidden;flex:none}
.hlang button{font:inherit;font-size:12px;font-weight:600;letter-spacing:.04em;padding:5px 10px;min-height:30px;background:transparent;color:#a9a6b5;border:0;cursor:pointer}
.hlang button.on{background:var(--gold,#e2b75a);color:#1a1420}
.hlang button:not(.on):hover,.hlang button:focus-visible{color:var(--ink,#eee);background:rgba(255,255,255,.06)}
.hhead .hlang{margin-left:auto;margin-right:10px}
.hlangrow{align-items:center;gap:12px;margin:6px 0 10px}
.hlang.ingame{align-self:center;margin-top:4px}
@media (max-width:980px){.hhead .hlang{display:none}}
`;
  document.head.appendChild(st);
})();
