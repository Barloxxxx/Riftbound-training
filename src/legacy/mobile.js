// =====================================================================
// Version mobile : barre d'actions en bas, en-tête collant, zones compactes,
// appui long pour lire une carte, panneaux repliables
// =====================================================================
(function(){
  const MQ="(max-width:700px)";
  const isMob=()=>matchMedia(MQ).matches;
  const s=document.createElement("style");
  s.textContent=`
@media ${MQ}{
  body{font-size:13px}
  .app{padding:6px 6px 84px;gap:8px;grid-template-columns:minmax(0,1fr)!important}
  .app>*{min-width:0}
  .gnav{flex-wrap:nowrap!important;overflow-x:auto;justify-content:flex-start!important;position:static!important;margin:0!important;padding:4px!important;gap:6px!important;scrollbar-width:none}
  .gnav::-webkit-scrollbar{display:none}
  .gnav .btn{padding:6px 10px!important;font-size:12px!important;white-space:nowrap;flex:0 0 auto}
  .top{position:sticky;top:0;z-index:28;background:rgba(14,15,26,.94);backdrop-filter:blur(6px);margin:0 -6px;padding:6px;gap:6px;border-bottom:1px solid var(--line);flex-wrap:nowrap}
  .top h1{display:none}
  .phasebar{overflow-x:auto;flex:1;min-width:0;scrollbar-width:none}.phasebar::-webkit-scrollbar{display:none}
  .ph{padding:3px 6px;font-size:10px;white-space:nowrap}.ph:not(.on){display:none}
  .phasebar{flex:0 0 auto}
  .turninfo{font-size:11px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .scores{gap:4px;flex:0 0 auto}
  .score{padding:3px 7px;font-size:11px;gap:4px}.score b{font-size:17px}
  .zone{padding:8px}
  .zone h2{font-size:12px;gap:5px}.zone h2 .btn{padding:4px 8px;font-size:11px}
  .lane{min-height:46px;gap:4px}
  .bf{min-height:0!important;padding:8px;gap:6px}
  .bfname{font-size:14px}
  .unit{width:84px;min-height:62px;padding:4px 5px}
  .unit .m{font-size:16px}
  .legend{gap:6px}
  .lcard{width:calc(50% - 3px)!important;font-size:10.5px;max-height:92px;overflow:hidden;position:relative;-webkit-mask-image:linear-gradient(180deg,#000 75%,transparent)}
  .lcard.mopen{max-height:none;-webkit-mask-image:none}
  .hand{scroll-snap-type:x proximity;gap:6px}
  .hcard{flex:0 0 136px!important;min-height:172px;scroll-snap-align:start;padding:7px}
  .hcard .tx{font-size:10.5px}
  .rune{width:26px;height:33px}
  aside{gap:8px}
  .panel.mactbar{position:fixed;left:0;right:0;bottom:0;z-index:40;border-radius:14px 14px 0 0;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:rgba(21,24,38,.97);backdrop-filter:blur(8px);box-shadow:0 -6px 20px rgba(0,0,0,.45)}
  .panel.mactbar h3,.panel.mactbar #newgame{display:none}
  .panel.mactbar .actions{flex-direction:row;align-items:stretch;gap:6px}
  .panel.mactbar #endturn{flex:1;font-size:14px;padding:12px 6px;white-space:nowrap}
  .panel.mactbar #undo{padding:8px 8px;font-size:0}.panel.mactbar #undo::before{content:"↶";font-size:18px}
  .mjump{padding:8px 7px!important;font-size:15px;line-height:1}
  #orunes:empty,#orunes{min-height:0}
  .combatbox{position:fixed;left:6px;right:6px;bottom:70px;z-index:39;max-height:46vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  .tgtbar.show{position:fixed;left:6px;right:6px;bottom:70px;z-index:39;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  .panel.mfold>h3{display:flex;justify-content:space-between;cursor:pointer;margin:0}
  .panel.mfold>h3::after{content:"▾";color:var(--muted)}
  .panel.mfold.closed>h3::after{content:"▸"}
  .panel.mfold.closed>:not(h3){display:none}
  .panel.mfold:not(.closed)>h3{margin-bottom:6px}
  .log{max-height:45vh}
  .modal{padding:6px;align-items:flex-end;z-index:45}
  .mbox{max-height:94vh;padding:12px;border-radius:14px 14px 10px 10px}
  .metagrid{grid-template-columns:1fr 1fr!important;max-height:none!important}
  .expthink{top:auto!important;bottom:76px}
  .toast{bottom:84px!important}
  body.athome .top,body.athome .panel.mactbar,body.athome .combatbox{display:none!important}
  /* accueil */
  .hhead{flex-direction:column;align-items:stretch!important;gap:8px!important}
  .htabs{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none}.htabs::-webkit-scrollbar{display:none}
  .htab{white-space:nowrap;flex:0 0 auto}
  .hhead .hme{position:absolute;top:14px;right:12px;max-width:42vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hhead{position:relative}
  .hlogo{font-size:22px!important}
}
@media not all and ${MQ}{.mjump{display:none!important}}
#mzoom{position:fixed;inset:0;z-index:80;background:rgba(5,6,12,.86);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px}
#mzoom.show{display:flex}
#mzoom img{max-width:88vw;max-height:56vh;border-radius:12px;-webkit-touch-callout:none;user-select:none;pointer-events:none}
#mzoom .mzt{max-height:28vh;overflow:auto;font-size:13.5px!important}
@media (max-width:760px){img{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#mcb,#hand,#arena,#bfs{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}}
#mzoom .mzt{max-width:520px;background:var(--panel);border:1px solid var(--gold);border-radius:12px;padding:12px;font-size:14px;line-height:1.4;white-space:pre-line}
#mzoom .mzh{font-size:11px;color:var(--muted)}
.mhint{display:none}
@media ${MQ}{.mhint{display:block;font-size:11px;color:var(--muted);margin-top:4px}}
`;
  document.head.appendChild(s);

  // --- Barre d'actions en bas + boutons de navigation rapide
  function setupBar(){
    const end=$("endturn"); if(!end) return;
    const panel=end.closest(".panel"); if(!panel||panel.classList.contains("mactbar")) return;
    panel.classList.add("mactbar");
    const acts=panel.querySelector(".actions");
    const jump=(ico,label,fn)=>{const b=document.createElement("button");b.className="btn mjump";b.textContent=ico;b.title=label;b.setAttribute("aria-label",label);b.onclick=fn;acts.appendChild(b);};
    const go=el=>{if(!el)return;const top=el.getBoundingClientRect().top+scrollY-56;scrollTo({top,behavior:"smooth"});};
    jump("↑","Adversaire",()=>scrollTo({top:0,behavior:"smooth"}));
    jump("","Champs de bataille",()=>go($("bfs")));
    jump("","Ta main",()=>go($("hand")&&$("hand").closest(".zone")));
    jump("","Journal",()=>{const p=$("log")&&$("log").closest(".panel");if(p){p.classList.remove("closed");go(p);}});
  }
  // --- Coach et journal repliables (repliés par défaut sur mobile)
  function setupFold(){
    [["hints",true],["log",true]].forEach(([id,closed])=>{
      const p=$(id)&&$(id).closest(".panel"); if(!p||p.classList.contains("mfold")) return;
      p.classList.add("mfold"); if(closed&&isMob()) p.classList.add("closed");
      const h=p.querySelector("h3"); if(h) h.onclick=()=>{if(isMob())p.classList.toggle("closed");};
    });
    const hand=$("hand"); const lab=hand&&hand.previousElementSibling;
    if(lab&&!lab.nextElementSibling.classList.contains("mhint")&&!document.querySelector(".mhint")){
      const d=document.createElement("div");d.className="mhint";d.textContent="Astuce : appui long sur une carte, une unité ou un champ de bataille pour la lire en grand.";
      hand.after(d);
    }
  }
  setupBar(); setupFold();

  // Légendes adverses : touche pour déplier
  document.addEventListener("click",e=>{
    if(!isMob()) return;
    const l=e.target.closest&&e.target.closest(".lcard");
    if(l&&!e.target.closest("button")) l.classList.toggle("mopen");
  });

  // --- Appui long : lecture d'une carte en grand
  const z=document.createElement("div"); z.id="mzoom"; document.body.appendChild(z);
  z.onclick=()=>{z.classList.remove("show");setTimeout(()=>{fired=false;},0);};
  const descK=k=>{const c=C[k];if(!c)return "";const cost=c.e!=null?` · coût ${c.e}${c.p&&Object.keys(c.p).length?" + "+(n=>n+" rune"+(n>1?"s":"")+" à recycler")(Object.values(c.p).reduce((a,b)=>a+b,0)):""}`:"";
    const typ={unit:"Unité",spell:"Sort",gear:"Équipement",legend:"Légende",champion:"Champion"}[c.type]||"";
    return `${nm(k)}${typ?` — ${typ}`:""}${cost}${c.might!=null?` · ${c.might} Might`:""}\n${c.text||""}`;};
  function cardInfo(el){
    let img=null,txt="";
    if(el.matches("[data-mch]")||el.matches("#hand [data-h]")||el.matches("[data-m]")){const k=G&&G.P.hand[+(el.dataset.mch??el.dataset.h??el.dataset.m)];if(k){img=typeof cardImg==="function"?cardImg(k):null;return {img,txt:descK(k)};}}
    if(el.matches("[data-mcu]")){const u=allUnits().find(x=>String(x.uid)===el.dataset.mcu);if(u){const t=descK(u.k).replace(/· \d+ Might/,`· ${might(u)} Might`)+(window.rbGearText&&u.gear&&u.gear.length?"\n"+rbGearText(u):"");return {img:cardImg(u.k),txt:t};}}
    {const gk=el.closest("[data-gk]");if(gk&&C[gk.dataset.gk])return {img:cardImg(gk.dataset.gk),txt:descK(gk.dataset.gk)};}
    if(el.matches("[data-champ]")){const leg=el.closest("#legend,#oplegend");const s=leg&&leg.id==="oplegend"?"O":"P";const D=G&&G[s]&&DECKS[G[s].deckKey];if(D&&D.champ)return {img:cardImg(D.champ),txt:descK(D.champ)};}
    if(el.matches(".lcard")){const leg=el.closest("#legend,#oplegend");const s=leg&&leg.id==="oplegend"?"O":"P";const D=G&&G[s]&&DECKS[G[s].deckKey];
      if(D&&!el.matches("[data-champ]")&&!el.classList.contains("champ")){const zEl=el.querySelector("[data-zoom]")||el;return {img:zEl.dataset.zoom||null,txt:`${D.legendName||D.title} — Légende\n${D.legendText||""}`};}
      if(D&&D.champ){return {img:cardImg(D.champ),txt:descK(D.champ)};}}
    const zEl=el.matches("[data-zoom]")?el:el.querySelector("[data-zoom]");
    if(zEl) img=zEl.dataset.zoom;
    if(el.matches(".unit,.p3-u")){
      const u=typeof allUnits==="function"&&allUnits().find(x=>String(x.uid)===(el.dataset.u||el.dataset.p3u));
      if(u&&C[u.k]){txt=descK(u.k).replace(/· \d+ Might/,`· ${might(u)} Might`)+(window.rbGearText&&u.gear&&u.gear.length?"\n"+rbGearText(u):"");if(!img&&typeof cardImg==="function"){const ci=cardImg(u.k);if(ci&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(ci)))img=ci;}}
      else txt=el.title||el.innerText;
    } else if(el.matches(".bf")){
      txt=[...el.querySelectorAll(".bfname,.bfeff")].map(x=>x.innerText).join("\n");
    } else {
      // carte reconnue par son image (paiement, choix, fenêtres…) → texte français
      let k=null;if(img){if(!window._URL2K){window._URL2K=new Map();for(const kk of Object.keys(C)){try{const u=cardImg(kk);if(u&&!_URL2K.has(u))_URL2K.set(u,kk);}catch(e){}}}k=_URL2K.get(img)||null;}
      if(!k){const nmT=(el.getAttribute("aria-label")||el.title||el.innerText||"").split("\n")[0].replace(/\s*\((adverse|épuisé.?)\)\s*/g,"").trim();if(nmT){for(const kk of Object.keys(C)){if(C[kk].name===nmT){k=kk;break;}}}}
      txt=k?descK(k):el.innerText;
    }
    return {img,txt:txt.trim()};
  }
  window.mShowCard=k=>{if(!C[k])return;const img=typeof cardImg==="function"?cardImg(k):null;const txt=descK(k);
    z.innerHTML=`${img?`<img src="${img}" alt="" onerror="this.remove()">`:""}<div class="mzt"></div><div class="mzh">Touche pour fermer</div>`;z.querySelector(".mzt").textContent=txt;z.classList.add("show");};
  let timer=null; let startXY=null; let fired=false;
  const SEL=".unit,.hcard,.lcard,.bf,.gchip,[data-zoom],[data-mcu],[data-mch]";
  document.addEventListener("touchstart",e=>{
    const el=e.target.closest&&e.target.closest(SEL); fired=false;
    if(!el||e.touches.length>1) return;
    const t=e.touches[0]; startXY=[t.clientX,t.clientY];
    clearTimeout(timer);
    timer=setTimeout(()=>{
      const target=el.matches(".bf")&&e.target.closest(".unit")?e.target.closest(".unit"):el;
      const {img,txt}=cardInfo(target); if(!img&&!txt) return;
      fired=true;
      z.innerHTML=`${img?`<img src="${img}" alt="" onerror="this.remove()">`:""}${txt?`<div class="mzt"></div>`:""}<div class="mzh">Touche pour fermer</div>`;
      if(txt) z.querySelector(".mzt").textContent=txt;
      z.classList.add("show"); if(navigator.vibrate)try{navigator.vibrate(15);}catch(_){}
    },450);
  },{passive:true});
  addEventListener("rb-drag",()=>{clearTimeout(timer);startXY=null;}); // la carte part en glisser : ce n'est plus un appui long (sinon, sur un téléphone lent, l'aperçu s'ouvrait par-dessus)
  document.addEventListener("touchmove",e=>{if(!startXY)return;const t=e.touches[0];if(Math.abs(t.clientX-startXY[0])+Math.abs(t.clientY-startXY[1])>12){clearTimeout(timer);startXY=null;}},{passive:true});
  document.addEventListener("touchend",e=>{clearTimeout(timer);startXY=null;if(fired){e.preventDefault();}},{passive:false});
  document.addEventListener("click",e=>{if(fired&&!e.target.closest("#mzoom")){e.stopPropagation();e.preventDefault();fired=false;}},true);
  document.addEventListener("contextmenu",e=>{if((isMob()||matchMedia("(max-width:760px)").matches)&&e.target.closest&&(e.target.closest(SEL)||e.target.tagName==="IMG"||e.target.closest("#mzoom,#mcb")))e.preventDefault();});
})();
