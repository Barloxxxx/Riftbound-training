// =====================================================================
// Raccourcis clavier (indépendants de la disposition AZERTY/QWERTY pour les chiffres)
// =====================================================================
(function(){
  const KEYS=[
    ["Espace","Finir mon tour"],
    ["1 … 9, 0","Jouer la carte n° 1 à 10 de ta main (ou choisir l'option n° 1 à 10 dans une fenêtre)"],
    ["T","Sélectionner / désélectionner toutes tes unités prêtes en base"],
    ["G / D","Envoyer la sélection sur le champ de bataille de gauche / de droite"],
    ["B","Ramener la sélection en base"],
    ["R","Combat : « J'ai fini, passer la main »"],
    ["L","Utiliser ta Légende (quand elle a un bouton)"],
    ["Ctrl+Z ou U","Annuler la dernière action"],
    ["Entrée","Valider la fenêtre ouverte (au paiement : choisit les runes automatiquement et paie)"],
    ["Échap","Fermer la fenêtre / annuler la cible"],
    ["J","Afficher le journal"],
    ["?","Afficher cette aide"]
  ];
  const vis=el=>!!el&&el.offsetParent!==null&&!el.disabled;
  const click=el=>{if(vis(el)){el.click();return true;}return false;};
  const modalOpen=()=>$("modal").classList.contains("show");
  function showKeys(){
    if(typeof openModal==="function"&&modalOpen()){} // la pile de fenêtres restaure la précédente
    const html=`<h2>Raccourcis clavier</h2><table class="kbtable">${KEYS.map(([k,d])=>`<tr><td>${k.split(" / ").map(x=>x.split(" ou ").map(y=>`<kbd>${y}</kbd>`).join(" ou ")).join(" / ")}</td><td>${d}</td></tr>`).join("")}</table>
      <p class="sum">Les chiffres marchent avec ou sans Maj (AZERTY comme QWERTY). Les petits numéros sur tes cartes en main rappellent la touche à utiliser.</p>
      <div style="margin-top:10px"><button class="btn primary" id="kbok">Compris</button></div>`;
    if(typeof openModal==="function") openModal(html); else {$("mbox").innerHTML=html;$("modal").classList.add("show");}
    const ok=$("kbok"); if(ok) ok.onclick=()=>closeModal();
  }
  window.showKeys=showKeys;
  // Constructeur de deck : aide en surimpression (une nouvelle fenêtre ferait perdre le deck en cours)
  function builderHelp(){
    const old=document.getElementById("kbbuild");if(old){old.remove();return;}
    const rows=[["Clic","Ajouter un exemplaire de la carte (ou une rune)"],["Clic droit","Retirer un exemplaire"],["Survol","Voir la carte en grand"],["Échap","Fermer le constructeur"],["?","Afficher / masquer cette aide"]];
    const d=document.createElement("div");d.id="kbbuild";d.setAttribute("role","dialog");
    d.innerHTML=`<h3>Raccourcis du constructeur</h3><table class="kbtable">${rows.map(([k,t])=>`<tr><td><kbd>${k}</kbd></td><td>${t}</td></tr>`).join("")}</table><button class="btn small primary">Compris</button>`;
    document.body.appendChild(d);
    const close=()=>{d.remove();document.removeEventListener("keydown",onk,true);};
    const onk=ev=>{if(ev.key==="Escape"||ev.key==="Enter"){ev.preventDefault();ev.stopPropagation();close();}};
    document.addEventListener("keydown",onk,true);d.querySelector("button").onclick=close;
  }
  const kbcss=document.createElement("style");kbcss.textContent="#kbbuild{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:200;background:#15131c;border:1px solid #d9b45f;border-radius:14px;padding:16px 20px;box-shadow:0 20px 60px #000c;max-width:min(520px,92vw);color:#f4ead2}#kbbuild h3{margin:0 0 10px;color:#e8c674}#kbbuild .btn{margin-top:10px}";document.head.appendChild(kbcss);

  document.addEventListener("keydown",e=>{
    const t=e.target, tag=t&&t.tagName;
    if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||t&&t.isContentEditable) return;
    if(e.altKey||e.metaKey) return;
    if(e.key==="?"&&modalOpen()&&$("mbox").querySelector(".dbright")){e.preventDefault();builderHelp();return;}
    if(document.body.classList.contains("athome")) return;
    if($("mzoom")&&$("mzoom").classList.contains("show")){if(e.key==="Escape"||e.key===" "||e.key==="Enter"){$("mzoom").classList.remove("show");e.preventDefault();}return;}
    const k=e.key, code=e.code||"";
    const digit=/^Digit[0-9]$/.test(code)?+code.slice(5):/^Numpad[0-9]$/.test(code)?+code.slice(6):(/^[0-9]$/.test(k)?+k:null);
    const idx=digit==null?null:(digit===0?9:digit-1);
    const box=$("mbox");
    // --- Fenêtre ouverte
    if(modalOpen()){
      if(e.ctrlKey) return;
      if(idx!=null){
        const opts=[...box.querySelectorAll("[data-opt]")].filter(vis);
        const cards=[...box.querySelectorAll(".hcard,[data-m]")].filter(vis);
        const el=opts[idx]||(!opts.length&&cards[idx]);
        if(el){e.preventDefault();el.click();}
        return;
      }
      if(k==="Enter"){
        if(t&&tag==="BUTTON"&&box.contains(t)) return; // laisse le bouton focalisé agir
        const pOk=$("payOk");
        if(pOk&&pOk.offsetParent!==null){e.preventDefault();
          if(!pOk.disabled){pOk.click();return;}
          const au=$("payAuto"); if(vis(au)){au.click();setTimeout(()=>{const o=$("payOk");if(o&&!o.disabled)o.click();},30);}
          return;}
        const prim=[...box.querySelectorAll(".btn.primary")].filter(vis);
        if(prim.length){e.preventDefault();prim[0].click();}
        return;
      }
      if(k==="?"){e.preventDefault();if(box.querySelector(".dbright"))builderHelp();return;}
      return;
    }
    if(!G) return;
    // --- Partie en cours
    if((e.ctrlKey&&(k==="z"||k==="Z"))||(!e.ctrlKey&&(k==="u"||k==="U"))){if(click($("undo")))e.preventDefault();return;}
    if(e.ctrlKey) return;
    if(k==="Escape"){if(click($("tgtcancel"))){e.preventDefault();return;}if(G.sel&&G.sel.size){[...G.sel].forEach(id=>clickUnit(id));e.preventDefault();}return;}
    if(k===" "||code==="Space"){
      e.preventDefault(); if(t&&t.blur) t.blur();
      if(vis($("resolve"))&&G.combat) return; // en combat, Espace ne finit pas le tour : utilise R
      click($("endturn")); return;
    }
    if(idx!=null){
      const cards=[...document.querySelectorAll("#hand .hcard")];
      const el=cards[idx]; if(el){e.preventDefault();el.click();}
      return;
    }
    const L=k.length===1?k.toLowerCase():k;
    if(L==="?"||(L==="h"&&!e.shiftKey)){e.preventDefault();showKeys();return;}
    if(L==="r"){if(click($("resolve")))e.preventDefault();return;}
    if(L==="b"){if(click($("toBase")))e.preventDefault();return;}
    if(L==="g"||L==="d"){
      const b=L==="g"?0:1; const el=document.querySelector(`[data-dest="${b}"].show`)||document.querySelector(`[data-pickbf="${b}"]`);
      if(click(el))e.preventDefault(); return;
    }
    if(L==="t"){
      if(typeof clickUnit!=="function") return;
      const ready=G.P.base.filter(u=>u.ready&&!u.noMove);
      if(!ready.length) return;
      e.preventDefault();
      const allSel=ready.every(u=>G.sel.has(u.uid));
      ready.forEach(u=>{if(allSel===G.sel.has(u.uid))clickUnit(u.uid);});
      return;
    }
    if(L==="l"){
      const btn=[...document.querySelectorAll("#legend .lcard button,#legend .legbtn")].find(vis);
      if(click(btn))e.preventDefault(); return;
    }
    if(L==="j"){
      const p=$("log")&&$("log").closest(".panel"); if(p){p.classList.remove("closed");p.scrollIntoView({behavior:"smooth",block:"center"});e.preventDefault();}
      return;
    }
  });

  // --- Repères visuels (écrans avec souris/clavier seulement)
  const s=document.createElement("style");
  s.textContent=`kbd{display:inline-block;min-width:20px;padding:1px 6px;border-radius:5px;border:1px solid var(--line);border-bottom-width:2px;background:var(--panel2);font:600 12px var(--body-font);color:var(--ink);text-align:center}
.kbtable{border-collapse:collapse;width:100%;margin:6px 0}.kbtable td{padding:5px 6px;border-bottom:1px solid var(--line);vertical-align:top}.kbtable td:first-child{white-space:nowrap;width:1%}
.hkey{display:none}
@media (hover:hover) and (pointer:fine){
  .hkey{display:inline-grid;place-items:center;position:absolute;left:6px;bottom:6px;min-width:18px;height:18px;padding:0 4px;border-radius:4px;background:rgba(0,0,0,.45);border:1px solid var(--line);font-size:10px;font-weight:700;color:var(--muted)}
  .dest .hkey,.kbinline .hkey,#toBase .hkey,#resolve .hkey,#endturn .hkey,#undo .hkey{position:static;margin-left:6px;background:rgba(0,0,0,.25);color:inherit}
}
#kbhelp{font-size:12px;padding:6px 10px}
@media (hover:none){#kbhelp{display:none}}`;
  document.head.appendChild(s);
  const tag=(el,txt)=>{if(el&&!el.querySelector(":scope>.hkey"))el.insertAdjacentHTML("beforeend",`<span class="hkey">${txt}</span>`);};
  
  VIEW.layer("render",{id:"keys:122",order:180,file:"legacy/keys.js",note:""},_renderKB=>function(){
    const r=_renderKB.apply(this,arguments);
    try{
      if(G){
        document.querySelectorAll("#hand .hcard").forEach((el,i)=>{if(i<10)tag(el,String((i+1)%10));});
        document.querySelectorAll("[data-dest]").forEach(el=>tag(el,+el.dataset.dest===0?"G":"D"));
        tag($("toBase"),"B"); tag($("resolve"),"R"); tag($("endturn"),"Espace");
      }
    }catch(e){}
    return r;
  });
  // bouton d'aide dans le panneau Actions
  const end=$("endturn"); const acts=end&&end.closest(".actions");
  if(acts&&!$("kbhelp")){const b=document.createElement("button");b.className="btn";b.id="kbhelp";b.textContent="Raccourcis clavier (?)";b.onclick=showKeys;acts.appendChild(b);}
})();
