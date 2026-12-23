// Accueil : une couleur et une illustration par mode, grandes cartes en éventail (thème classique).
(function(){
  const ART={hmm:"kaisa",hia:"jinx",hnet:"ahri",hpz:"yasuo",hshare:"leona",hsealed:"viktor"};
  if(typeof drawHome==="function")VIEW.layer("drawHome",{id:"accueil_couleurs:art",order:920,file:"legacy/accueil_couleurs.js",note:"illustration de chaque mode"},_dh=>function(){const r=_dh.apply(this,arguments);
    for(const id in ART){const b=$(id);if(!b||!LEGEND_IMG[ART[id]]||b.querySelector(".hart"))continue;
      const i=document.createElement("img");i.className="hart";i.alt="";i.loading="lazy";i.onerror=()=>i.remove();i.src=imgThumb(imgURL(LEGEND_IMG[ART[id]]),320);b.appendChild(i);}
    return r;});
  const C="body:not(.th-grim) #home ",st=document.createElement("style");
  st.textContent=`
#home .hart{display:none}
${C}.hhero:not(.hresumehero){position:relative;overflow:hidden;flex-wrap:nowrap;min-height:300px;background:radial-gradient(120% 140% at 85% 40%,#3a2a78 0%,#1a1440 38%,#0d0e18 75%);border-color:#6d55c855}
${C}.hhero:not(.hresumehero) .hrmain{flex:1 1 280px}
${C}.hhero:not(.hresumehero) h2{font-size:34px;line-height:1.12}
${C}.hheroimgs{flex:none;align-items:center;justify-content:center;padding:0 40px}
${C}.hheroimgs img{width:138px;height:auto;aspect-ratio:744/1039;margin:0 -34px;border:0;border-radius:10px;box-shadow:0 14px 34px #000b}
${C}.hheroimgs img:nth-child(1){transform:rotate(-16deg) translateY(26px)}
${C}.hheroimgs img:nth-child(2){transform:rotate(-8deg) translateY(4px)}
${C}.hheroimgs img:nth-child(3){transform:scale(1.14);z-index:1}
${C}.hheroimgs img:nth-child(4){transform:rotate(8deg) translateY(4px)}
${C}.hheroimgs img:nth-child(5){transform:rotate(16deg) translateY(26px)}
#hmm{--mc:#4aa8ff}#hia{--mc:#e39a5a}#hnet{--mc:#42d17a}#hpz{--mc:#b06cff}#hshare{--mc:#ff7a59}#hsealed{--mc:#ffcf5a}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed){position:relative;overflow:hidden;border-color:color-mix(in srgb,var(--mc) 45%,#1b1e2a);background:linear-gradient(135deg,color-mix(in srgb,var(--mc) 22%,#12141d),#12141d 70%)}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed):hover{border-color:var(--mc)}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed) .hico{color:var(--mc);background:color-mix(in srgb,var(--mc) 18%,#12141d)}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed)>:is(b,span){position:relative;z-index:1}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed)>.harrow{position:absolute}
${C}:is(#hmm,#hia,#hnet,#hpz,#hshare,#hsealed)>span:not(.harrow){max-width:66%}
${C}.hart{display:block;position:absolute;right:-6px;top:0;height:100%;width:44%;object-fit:cover;object-position:50% 20%;opacity:.6;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent,#000 75%);mask-image:linear-gradient(90deg,transparent,#000 75%)}
@media(max-width:1180px){${C}.hheroimgs img{width:104px;margin:0 -27px}}
@media(max-width:700px){${C}.hhero:not(.hresumehero){min-height:0}${C}.hart{width:58%;opacity:.45}}
`;document.head.appendChild(st);
  // l'accueil est déjà affiché quand ce fichier se charge : on le redessine, sinon les illustrations n'arrivaient qu'au premier clic
  // (classe « show » et pas « display » : sur téléphone, la fenêtre de bienvenue cache l'accueil ouvert dessous)
  try{const h=$("home");if(h&&h.classList.contains("show"))drawHome();}catch(e){}
})();
