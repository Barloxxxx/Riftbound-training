// Puzzles, tutoriel, plein écran du rejeu, export des decks (auparavant tricky.js).
// ===== Puzzles : pas de decklist ni de guide des couleurs, bouton « Quitter le puzzle » =====
function pzQuit(){if(!G)return;G.puzzle=null;G.over=true;G.shownEnd=true;G.replayed=true;try{closeModal();}catch(e){}try{pzBanner();}catch(e){}try{render();}catch(e){}if(typeof showHome==="function")showHome("play");}
(function(){
  VIEW.layer("render",{id:"interface:5",order:400,file:"legacy/interface.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{const pz=!!(G&&G.puzzle);
    document.querySelectorAll("#rfmydl,.rfmydl2,#rfcolors,#mydecklist").forEach(el=>{el.style.display=pz?"none":"";});
    let q=$("pzquit");const et=$("endturn");
    if(pz&&et&&!q){q=document.createElement("button");q.id="pzquit";q.className="btn";q.textContent="Quitter le puzzle";q.onclick=()=>pzQuit();et.insertAdjacentElement("afterend",q);}
    if(!pz&&q)q.remove();}catch(e){}return r;});
  VIEW.layer("pzResult",{id:"interface:10",order:10,file:"legacy/interface.js",note:""},_pr=>function(ok){const r=_pr.apply(this,arguments);try{const box=document.querySelector("#mbox div[style*='flex']");if(box&&!$("pzq2")){const b=document.createElement("button");b.className="btn";b.id="pzq2";b.textContent="Quitter le puzzle";b.onclick=()=>pzQuit();box.appendChild(b);}}catch(e){}return r;});
})();
// ===== Tutoriel : vrai dos de carte dans les animations d'explication (au lieu des rayures) =====
(function(){try{const b=window.RB_BACK;if(!b)return;const st=document.createElement("style");
  st.textContent=`body .ts-pile i,body .ts-card.back,body .ts-card.facedown{background:url("${b}") center/66% no-repeat,radial-gradient(circle at 50% 45%,#2a2140,#14111f 62%,#0b0a12)!important;border:1px solid #b8893a!important}`;
  document.head.appendChild(st);}catch(e){}})();
// Tutoriel : le projecteur suit sa cible quand le plateau bouge (unité déplacée, boutons qui apparaissent)
setInterval(()=>{try{if(typeof TUL!=="undefined"&&TUL&&typeof tuSpotRefresh==="function")tuSpotRefresh();}catch(e){}},300);
// Fin de leçon : fermer la fenêtre « Leçon terminée » ramène toujours à l'accueil (on ne peut plus continuer la partie d'exemple)
(function(){VIEW.layer("closeModal",{id:"interface:19",order:40,file:"legacy/interface.js",note:"Fin de leçon : fermer la fenêtre « Leçon terminée » ramène toujours à l'accueil (on ne peut plus con"},_cm=>function(){const r=_cm.apply(this,arguments);if(window.__tuEnd){window.__tuEnd=false;if(typeof showHome==="function")setTimeout(()=>showHome(),0);}return r;});})();
// ===== Replay : bouton plein écran =====
(function(){
  const lab=()=>document.fullscreenElement?"Quitter le plein écran":"⛶ Plein écran";
  const add=()=>{const top=document.querySelector("#rp2 .r2top");if(!top||document.getElementById("r2full"))return;
    const b=document.createElement("button");b.id="r2full";b.type="button";b.className="r2full";b.textContent=lab();b.title="Plein écran (touche F)";
    b.onclick=e=>{e.stopPropagation();if(typeof rbToggleFull==="function")rbToggleFull();};top.appendChild(b);};
  new MutationObserver(()=>{if(document.getElementById("rp2"))add();}).observe(document.body,{childList:true});
  document.addEventListener("fullscreenchange",()=>{const b=document.getElementById("r2full");if(b)b.textContent=lab();});
  document.addEventListener("keydown",e=>{if(document.getElementById("rp2")&&(e.key==="f"||e.key==="F")&&!/input|textarea|select/i.test((e.target&&e.target.tagName)||"")){e.preventDefault();if(typeof rbToggleFull==="function")rbToggleFull();}});
  const st=document.createElement("style");st.textContent="#rp2 .r2full{margin-left:8px;padding:6px 12px;border-radius:9px;border:1px solid rgba(216,178,90,.5);background:rgba(216,178,90,.12);color:#f1dca5;white-space:nowrap;min-height:36px}#rp2 .r2full:hover{background:rgba(216,178,90,.22)}@media(max-width:700px){#rp2 .r2full{padding:5px 8px;font-size:12px}}";document.head.appendChild(st);
})();

// Puzzles : aucune pioche (deck vide, pas de burn out) pour ne pas fausser la solution
(function(){const _sp=startPuzzle;startPuzzle=function(){const r=_sp.apply(this,arguments);try{if(G&&G.puzzle){G.P.deck=[];G.O.deck=[];}}catch(e){}return r;};
  RULES.layer("draw",{id:"interface:34",order:40,file:"legacy/interface.js",note:""},_dr=>function(s){if(G&&G.puzzle)return;return _dr.apply(this,arguments);});
  RULES.layer("drawN",{id:"interface:35",order:10,file:"legacy/interface.js",note:""},_dn=>function(s,n,label){if(G&&G.puzzle){log(`${label?label+" : ":""}pas de pioche en puzzle.`,s);return;}return _dn.apply(this,arguments);});
  if(typeof window!=="undefined"){window.startPuzzle=startPuzzle;}})();

// Export des 54 decks du jeu (liste texte + code de deck) dans un fichier
function exportAllDecks(){
  const keys=Object.keys(DECKS).filter(k=>DECKS[k].meta);
  const parts=[];let n=0;
  for(const k of keys){const D=DECKS[k];try{
    const d={legend:D.legend,champ:D.champ,list:typeof D.list==="string"?JSON.parse(D.list):D.list,bfs:D.bfs||[],runes:D.runes||{},neeko:D.neeko||[]};
    let code="";try{if(typeof deckToCode==="function")code=deckToCode(d);}catch(e){}
    parts.push(`=== ${D.title||D.name||k} ===\n${code?`Code : ${code}\n`:""}${exportDeck(d)}`);n++;
  }catch(e){console.warn("export",k,e);}}
  const txt=`Riftbound Entraînement — ${n} decks (${new Date().toLocaleDateString("fr-FR")})\n\n`+parts.join("\n\n")+"\n";
  try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain"}));a.download="riftbound-decks.txt";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}catch(e){}
  openModal(`<h2>Export des ${n} decks</h2><p class="sum">Le fichier riftbound-decks.txt est téléchargé. Si le téléchargement ne marche pas (téléphone), copie le texte ci-dessous.</p><textarea readonly id="expall" style="width:100%;min-height:45vh;font-size:12px">${txt.replace(/&/g,"&amp;").replace(/</g,"&lt;")}</textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn primary" id="expcopy">Copier</button><button class="btn" id="expback">Retour</button></div>`);
  $("expcopy").onclick=()=>{const t=$("expall");t.select();try{navigator.clipboard.writeText(t.value);}catch(e){document.execCommand("copy");}toast("Decks copiés !");};
  $("expback").onclick=()=>showDeckManager();
  return n;
}
(function(){VIEW.layer("showDeckManager",{id:"interface:54",order:10,file:"legacy/interface.js",note:""},_sdm=>function(){const r=_sdm.apply(this,arguments);try{const h=document.querySelector("#mbox>h2");if(h&&!$("expallbtn")){const b=document.createElement("button");b.className="btn small";b.id="expallbtn";b.textContent=`Exporter les ${Object.keys(DECKS).filter(k=>DECKS[k].meta).length} decks du jeu`;b.style.margin="0 0 8px";b.onclick=exportAllDecks;h.after(b);}}catch(e){}return r;});})();
