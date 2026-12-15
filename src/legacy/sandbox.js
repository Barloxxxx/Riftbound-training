// =====================================================================
// Bac à sable : une seule page, tu joues les deux camps pour tester des combos.
// - « Fin de tour » passe la main à l'autre camp sur le même écran (pas de bot).
// - Le bot ne réagit jamais à ta place.
// - Panneau d'outils : piocher, canaliser des runes, énergie, points, ajouter n'importe quelle carte,
//   poser une unité, défausser, détruire, reprendre depuis la défausse — pour un camp ou l'autre.
// =====================================================================
const SANDBOX={on:false,armed:false,gid:null,side:"P",open:true,q:""};
(function(){
  const T=(fr,en)=>(typeof tl==="function"?tl(fr,en):fr);
  const fl=w=>w==="P"?"O":w==="O"?"P":w;

  // Échange les deux camps : celui que tu contrôles est toujours affiché en bas (« P »).
  function sbSwap(){
    const t=G.P;G.P=G.O;G.O=t;
    allUnits().forEach(u=>u.owner=fl(u.owner));
    for(const s of ["P","O"]) for(const g of [...(G[s].gear||[]),...(G[s].gearFree||[])]) if(g&&g.owner) g.owner=fl(g.owner);
    G.bfs.forEach(b=>{b.ctrl=fl(b.ctrl);b.owner=fl(b.owner);if(b.hidden)b.hidden.owner=fl(b.hidden.owner);});
    G.first=fl(G.first); if(G.winner)G.winner=fl(G.winner); G.active=fl(G.active);
    if(G.combat)G.combat.att=fl(G.combat.att); if(G.prio)G.prio=fl(G.prio);
    for(const k of Object.keys(G)){const v=G[k];if(k==="P"||k==="O"||!v||typeof v!=="object"||Array.isArray(v)||v instanceof Set)continue;if("P" in v&&"O" in v){const x=v.P;v.P=v.O;v.O=x;}}
    SANDBOX.flip=!SANDBOX.flip;
    try{undoClear();}catch(e){}
  }
  window.sbSwap=sbSwap;

  // Fin de tour : au lieu du tour du bot, l'autre camp passe en bas et joue son tour.
  RULES.layer("startTurn",{id:"sandbox:startTurn",order:47,file:"legacy/sandbox.js",note:"Bac à sable : tour de l'autre camp joué par toi"},_st=>async function(s){
    if(SANDBOX.on&&s==="O"&&!G.over){ sbSwap(); return _st.call(this,"P"); }
    return _st.apply(this,arguments);
  });

  // Le bot ne réagit pas à ta place
  RULES.layer("aiWantsCounter",{id:"sandbox:counter",order:900,file:"legacy/sandbox.js",note:"Bac à sable : pas de contre du bot"},_c=>function(){ if(SANDBOX.on) return false; return _c.apply(this,arguments); });
  RULES.layer("aiCombatResponse",{id:"sandbox:combat",order:900,file:"legacy/sandbox.js",note:"Bac à sable : pas de réaction du bot en combat"},_c=>async function(){ if(SANDBOX.on) return false; return _c.apply(this,arguments); });
  if(typeof aiShowdownResponse==="function"){ const _sd=aiShowdownResponse; aiShowdownResponse=async function(){ if(SANDBOX.on) return false; return _sd.apply(this,arguments); }; }

  // ---------- Panneau ----------
  const css=document.createElement("style"); css.textContent=`
#sbx{position:fixed;left:12px;bottom:12px;z-index:9;width:340px;max-height:calc(100vh - 90px);display:flex;flex-direction:column;background:rgba(14,13,22,.97);border:1px solid var(--gold,#d9b45f);border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.6);color:var(--ink,#eee6d2);font:500 13px/1.35 var(--body-font,system-ui),sans-serif}
#sbx.min{width:auto}
#sbx .sbh{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(217,180,95,.25);cursor:pointer}
#sbx .sbh b{color:var(--gold,#d9b45f);letter-spacing:.04em}
#sbx.min .sbb{display:none}
#sbx .sbb{overflow:auto;padding:8px 10px 10px;display:flex;flex-direction:column;gap:8px}
#sbx .sbrow{display:flex;flex-wrap:wrap;gap:5px}
#sbx button{font:600 12px/1.2 inherit;padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;cursor:pointer}
#sbx button:hover{border-color:var(--gold,#d9b45f)}
#sbx button.on{background:var(--gold,#d9b45f);color:#1a1408;border-color:var(--gold,#d9b45f)}
#sbx button.go{border-color:var(--gold,#d9b45f);color:var(--gold,#d9b45f)}
#sbx h4{margin:2px 0 0;font:700 11px/1.2 inherit;text-transform:uppercase;letter-spacing:.08em;color:rgba(238,230,210,.6)}
#sbx input{width:100%;box-sizing:border-box;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.35);color:inherit}
#sbx .sbl{display:flex;flex-direction:column;gap:3px}
#sbx .sbi{display:flex;align-items:center;gap:5px}
#sbx .sbi span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sbx .sbi button{padding:3px 6px;font-size:11px}
#sbx .sbnote{font-size:11.5px;color:rgba(238,230,210,.65)}
/* ordinateur : dans la colonne de droite, entre les boutons et le journal */
#sbx.inaside{position:relative;left:auto;bottom:auto;top:auto;right:auto;width:auto;z-index:auto;max-height:48vh;flex:0 1 auto;min-height:0;margin:0 0 8px}
#mbox.sbxwide{max-width:min(1400px,96vw)!important;width:min(1400px,96vw)!important}
.sbxpick{display:grid;grid-template-columns:1fr;gap:14px}
@media (min-width:1100px){.sbxpick{grid-template-columns:1fr 1fr}}
@media (max-width:999px){#sbx{left:6px;right:6px;width:auto;bottom:auto;top:56px;max-height:60vh}}
`; document.head.appendChild(css);

  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const S=()=>SANDBOX.side;
  const sideName=s=>s==="P"?T("Camp du bas (toi)","Bottom side (you)"):T("Camp du haut","Top side");
  const after=async()=>{try{checkDeaths();}catch(e){}try{await flushLater();}catch(e){}render();draw();};
  const ready=s=>{const X=G[s];X.runes.forEach(r=>r.ready=true);(X.gear||[]).forEach(g=>g.ready=true);unitsOf(s).forEach(u=>u.ready=true);X.legendReady=true;};
  const pool=()=>Object.keys(C).filter(k=>{const c=C[k];return c&&["unit","spell","gear"].includes(c.type)&&!c.token&&c.name;});
  const where=s=>s==="P"?T("à toi","yours"):T("en haut","top");

  function html(){
    const s=S(), X=G[s];
    const q=SANDBOX.q.trim().toLowerCase();
    const found=q.length>=2?pool().filter(k=>C[k].name.toLowerCase().includes(q)).sort((a,b)=>C[a].name.localeCompare(C[b].name)).slice(0,14):[];
    const list=(arr,fn)=>arr.length?`<div class="sbl">${arr.map(fn).join("")}</div>`:`<div class="sbnote">${T("Vide","Empty")}</div>`;
    return `<div class="sbh" data-sb="min"><b>${T("BAC À SABLE","SANDBOX")}</b><span class="sbnote" style="flex:1">${T("Fin de tour = l'autre camp joue","End turn = other side plays")}</span><span>${SANDBOX.open?"▾":"▸"}</span></div>
    <div class="sbb">
      <div class="sbrow"><button data-sb="swap" class="go">⇅ ${T("Jouer l'autre camp maintenant","Play the other side now")}</button></div>
      <h4>${T("Camp ciblé par les outils","Side targeted by the tools")}</h4>
      <div class="sbrow"><button data-sb="side:P" class="${s==="P"?"on":""}">${sideName("P")}</button><button data-sb="side:O" class="${s==="O"?"on":""}">${sideName("O")}</button></div>
      <div class="sbrow">
        <button data-sb="draw">${T("Piocher 1","Draw 1")}</button>
        <button data-sb="rune">${T("Canaliser 1 rune","Channel 1 rune")}</button>
        <button data-sb="energy">+1 ${T("énergie","energy")}</button>
        <button data-sb="ready">${T("Tout redresser","Ready all")}</button>
        <button data-sb="pt+">+1 point</button><button data-sb="pt-">−1 point</button>
      </div>
      <div class="sbnote">${T("Main","Hand")} ${X.hand.length} · ${T("Deck","Deck")} ${X.deck.length} · Runes ${X.runes.length}/${X.runes.length+X.runeDeck.length} · ${T("Énergie en réserve","Energy in pool")} ${(X.pool&&X.pool.e)||0} · ${T("Points","Points")} ${X.score}</div>
      <h4>${T("Ajouter une carte","Add a card")}</h4>
      <input id="sbq" placeholder="${T("Nom de la carte (2 lettres min.)","Card name (2 letters min.)")}" value="${esc(SANDBOX.q)}">
      ${q.length>=2?list(found,k=>`<div class="sbi"><span title="${esc(C[k].name)}">${esc(C[k].name)}</span><button data-sb="add:${k}">${T("En main","To hand")}</button>${C[k].type==="unit"?`<button data-sb="put:${k}">${T("En base","To base")}</button>`:""}<button data-sb="trashadd:${k}">${T("Défausse","Trash")}</button></div>`):""}
      <h4>${T("Main","Hand")} (${where(s)})</h4>
      ${list(X.hand.map((k,i)=>[k,i]),([k,i])=>`<div class="sbi"><span>${esc(nm(k))}</span><button data-sb="disc:${i}">${T("Défausser","Discard")}</button><button data-sb="top:${i}">${T("Sur le deck","On deck")}</button></div>`)}
      <h4>${T("Unités en jeu","Units in play")} (${where(s)})</h4>
      ${list(unitsOf(s),u=>`<div class="sbi"><span>${esc(nm(u.k))}${u.ready?"":" ·"+T("épuisée","exhausted")}</span><button data-sb="kill:${u.uid}">${T("Détruire","Kill")}</button><button data-sb="bounce:${u.uid}">${T("En main","To hand")}</button></div>`)}
      <h4>${T("Défausse","Trash")} (${where(s)})</h4>
      ${list(X.trash.map((k,i)=>[k,i]),([k,i])=>`<div class="sbi"><span>${esc(nm(k))}</span><button data-sb="back:${i}">${T("En main","To hand")}</button></div>`)}
    </div>`;
  }

  function draw(){
    let el=document.getElementById("sbx");
    if(!G) SANDBOX.on=false;
    if(!SANDBOX.on||!G||document.body.classList.contains("athome")||(document.getElementById("home")&&document.getElementById("home").classList.contains("show"))){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement("div"); el.id="sbx"; document.body.appendChild(el); el.addEventListener("click",onClick); el.addEventListener("input",e=>{if(e.target.id==="sbq"){SANDBOX.q=e.target.value;const pos=e.target.selectionStart;draw();const i=document.getElementById("sbq");if(i){i.focus();i.setSelectionRange(pos,pos);}}}); }
    el.classList.toggle("min",!SANDBOX.open);
    const log=document.getElementById("rb-panel-log"), aside=log&&log.parentElement;
    if(aside&&innerWidth>=1000&&aside.offsetParent){ if(el.parentElement!==aside||el.nextElementSibling!==log) aside.insertBefore(el,log); el.classList.add("inaside"); }
    else { if(el.parentElement!==document.body) document.body.appendChild(el); el.classList.remove("inaside"); }
    const keepScroll=el.querySelector(".sbb")?.scrollTop||0;
    el.innerHTML=html();
    const b=el.querySelector(".sbb"); if(b) b.scrollTop=keepScroll;
  }
  window.sbDraw=draw;
  VIEW.layer("openModal",{id:"sandbox:modal",order:30,file:"legacy/sandbox.js",note:"Fenêtre large du bac à sable retirée"},_o=>function(){try{$("mbox").classList.remove("sbxwide");}catch(e){}return _o.apply(this,arguments);});
  new MutationObserver(()=>{try{draw();}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:["class"]});

  async function onClick(e){
    const b=e.target.closest("[data-sb]"); if(!b||!G) return;
    const [a,arg]=b.dataset.sb.split(/:(.*)/); const s=S(), X=G[s];
    if(a==="min"){SANDBOX.open=!SANDBOX.open;draw();return;}
    if(G.busy&&a!=="side"){toast(T("Attends la fin de l'action en cours.","Wait for the current action to finish."));return;}
    try{
      if(a==="side"){SANDBOX.side=arg;}
      else if(a==="swap"){if(G.combat||G.choose||G.pay){toast(T("Termine d'abord le combat ou le choix en cours.","Finish the current combat or choice first."));return;}sbSwap();/* le camp que tu prends peut tout jouer tout de suite */G.active="P";G.prio="P";SANDBOX.side="P";log(T("Bac à sable : tu joues maintenant l'autre camp.","Sandbox: you now play the other side."),"S");}
      else if(a==="draw"){drawN(s,1,T("Bac à sable","Sandbox"));}
      else if(a==="rune"){if(!X.runeDeck.length){toast(T("Plus de runes à canaliser.","No runes left to channel."));return;}channelN(s,1,T("Bac à sable","Sandbox"),true);}
      else if(a==="energy"){X.pool=X.pool||emptyPool();X.pool.e=(X.pool.e||0)+1;}
      else if(a==="ready"){ready(s);}
      else if(a==="pt+"){X.score++;if(typeof checkWin==="function")checkWin();}
      else if(a==="pt-"){X.score=Math.max(0,X.score-1);}
      else if(a==="add"){X.hand.push(arg);log(`${T("Bac à sable","Sandbox")} : ${nm(arg)} ${T("ajoutée en main","added to hand")} (${where(s)}).`,"S");}
      else if(a==="trashadd"){X.trash.push(arg);}
      else if(a==="put"){await putUnit(s,arg,{ready:true,isCard:true});log(`${T("Bac à sable","Sandbox")} : ${nm(arg)} ${T("posée en base","put in base")} (${where(s)}).`,"S");}
      else if(a==="disc"){const k=X.hand.splice(+arg,1)[0];if(k)X.trash.push(k);}
      else if(a==="top"){const k=X.hand.splice(+arg,1)[0];if(k)X.deck.unshift(k);}
      else if(a==="back"){const k=X.trash.splice(+arg,1)[0];if(k)X.hand.push(k);}
      else if(a==="kill"){const u=allUnits().find(x=>String(x.uid)===arg);if(u)kill(u);}
      else if(a==="bounce"){const u=allUnits().find(x=>String(x.uid)===arg);if(u){removeUnit(u);if(!C[u.k].token)G[u.owner].hand.push(u.k);}}
    }catch(err){console.warn("bac à sable",err);toast(T("Cette action n'a pas marché ici.","That action didn't work here."));}
    await after();
  }

  // Une nouvelle partie lancée depuis l'onglet « Bac à sable » active le mode ; toute autre partie le coupe.
  VIEW.layer("render",{id:"sandbox:render",order:987,file:"legacy/sandbox.js",note:"Panneau du bac à sable"},_r=>function(){
    const r=_r.apply(this,arguments);
    try{ if(G&&G.gid!==SANDBOX.gid){ SANDBOX.gid=G.gid; /* le tirage « qui commence » recrée la partie : l'activation reste valable quelques secondes */ SANDBOX.on=!!SANDBOX.armed&&Date.now()<SANDBOX.armedUntil; SANDBOX.side="P"; SANDBOX.flip=false; document.body.classList.toggle("sandbox",SANDBOX.on); }
      if(SANDBOX.on&&G.phase==="action") SANDBOX.armed=false;
      draw(); }catch(e){}
    return r;
  });
  // Écran de lancement propre au bac à sable : deux decks côte à côte, pas de niveau de bot ni de format
  window.startSandbox=()=>{
    if(typeof NET!=="undefined"&&NET.on){toast(T("Tu es dans une partie en ligne.","You're in an online game."));return;}
    const pick={P:APP_RUNTIME.preferences.deck("P")||"m_kaisa",O:APP_RUNTIME.preferences.deck("O")||"m_viktor",moreP:false,moreO:false};
    if(pick.P==="random")pick.P="m_kaisa"; if(pick.O==="random")pick.O="m_viktor";
    const draw_=()=>{
      $("mbox").innerHTML=`<h2>${T("Bac à sable","Sandbox")}</h2>
      <p class="sum">${T("Tu joues les deux camps. Pas de bot, pas de format : la partie ne compte pas dans ton historique ni tes statistiques.","You play both sides. No bot, no format: the game doesn't count in your history or stats.")}</p>
      <div class="sbxpick"><div><h3>${T("Camp du bas (tu commences)","Bottom side (you start)")}</h3>${deckGridHTML("sbp",pick.P,pick.moreP)}</div>
      <div><h3>${T("Camp du haut","Top side")}</h3>${deckGridHTML("sbo",pick.O,pick.moreO)}</div></div>
      <div style="margin-top:12px;display:flex;gap:8px"><button class="btn primary" id="sbgo">${T("Lancer le bac à sable","Start the sandbox")}</button><button class="btn" id="sbno">${T("Annuler","Cancel")}</button></div>`;
      document.querySelectorAll("[data-sbp]").forEach(el=>el.onclick=()=>{if(el.dataset.sbp!=="random")pick.P=el.dataset.sbp;draw_();});
      document.querySelectorAll("[data-sbo]").forEach(el=>el.onclick=()=>{if(el.dataset.sbo!=="random")pick.O=el.dataset.sbo;draw_();});
      document.querySelectorAll("[data-more]").forEach(el=>el.onclick=()=>{const a=el.dataset.more==="sbp"?"moreP":"moreO";pick[a]=!pick[a];draw_();});
      $("sbno").onclick=closeModal;
      $("sbgo").onclick=()=>{ closeModal(); if(typeof hideHome==="function")hideHome();
        SANDBOX.armed=true; SANDBOX.armedUntil=Date.now()+60000; SANDBOX.gid=(typeof G!=="undefined"&&G)?G.gid:null; SANDBOX.on=false;
        window.NG_FORCE={first:"P"}; newGame(pick.P,pick.O);
        if(G){ G.replayed=true; G.sandbox=true; } /* jamais dans l'historique ni les statistiques */ };
    };
    openModal(""); $("mbox").classList.add("sbxwide"); draw_();
  };
})();
