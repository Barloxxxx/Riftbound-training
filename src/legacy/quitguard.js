// =====================================================================
// Quitter une partie = l'abandonner (avec confirmation) + bouton Abandonner
// =====================================================================
(function(){
  // Garde finale : pendant que le bot Expert simule des parties sur une copie (SIM), aucun module ne doit
  // redessiner l'écran — sinon les compteurs (deck, défausse, points) affichent les parties imaginées.
  VIEW.layer("render",{id:"quitguard:7",order:310,file:"legacy/quitguard.js",note:"redessiner l'écran — sinon les compteurs (deck, défausse, points) affichent les parties imaginées."},_r0=>function(){if(typeof SIM!=="undefined"&&SIM)return;return _r0.apply(this,arguments);});
  const live=()=>typeof G!=="undefined"&&!!G&&!G.over&&!!G.gid&&!G.tuto&&!G.cbdemo&&!G.puzzle;
  const online=()=>typeof NET!=="undefined"&&NET.on;
  const guest=()=>online()&&NET.role==="guest";
  function abandon(goHome){
    if(!G||G.over)return;
    if(guest()){try{netSend({t:"concede"});}catch(e){}try{closeModal();}catch(e){}toast("Tu as abandonné la partie.");if(goHome&&typeof showHome==="function"){G.over=true;G.shownEnd=true;showHome("play");}return;}
    if(online()){try{netSend({t:"info",text:"Ton ami a abandonné la partie : tu gagnes !"});}catch(e){}}
    G.over=true;G.winner="O";G.abandoned=true;
    try{log("Tu abandonnes la partie.");}catch(e){}
    if(goHome){G.shownEnd=true;try{closeModal();}catch(e){}try{render();}catch(e){}if(typeof showHome==="function")showHome("play");}
    else{try{closeModal();}catch(e){}render();}
    if(online()&&typeof scheduleSync==="function")scheduleSync();
  }
  // ---------- Égalité ----------
  function applyDraw(){if(!G||G.over)return;G.over=true;G.winner=null;G.draw=true;try{log("La partie se termine sur une égalité.");}catch(e){}try{closeModal();}catch(e){}render();if(online()&&typeof scheduleSync==="function")scheduleSync();}
  let drawWait=0;
  function offerDraw(){
    if(!G||G.over)return;
    if(Date.now()-drawWait<30000){toast("Tu as déjà proposé une égalité, attends un peu avant de redemander.");return;}
    drawWait=Date.now();
    if(online()){netSend({t:"drawoffer"});toast("Égalité proposée : on attend la réponse de ton ami…");return;}
    // contre le bot : il accepte seulement s'il n'est pas devant
    const ai=G.O.score,me=G.P.score;
    if(ai<me||(ai===me&&G.turnNo>=10)){toast("Le bot accepte l'égalité.");applyDraw();}
    else toast(ai>me?"Le bot refuse : il mène au score.":"Le bot refuse : la partie est encore jeune.");
  }
  function askDraw(){
    openModal(`<h2>Égalité proposée</h2><p>Ton ami propose d'arrêter la partie sur une <b>égalité</b>.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" id="drYes">Accepter l'égalité</button><button class="btn" id="drNo">Refuser et continuer</button></div>`);
    $("drYes").onclick=()=>{closeModal();if(guest())netSend({t:"drawreply",v:true});else{netSend({t:"info",text:"Ton ami accepte l'égalité."});applyDraw();}};
    $("drNo").onclick=()=>{closeModal();netSend(guest()?{t:"drawreply",v:false}:{t:"info",text:"Ton ami refuse l'égalité : la partie continue."});};
  }
  if(typeof netOnMessage==="function"){
    
    VIEW.layer("netOnMessage",{id:"quitguard:42",order:40,file:"legacy/quitguard.js",note:""},_nm=>function(m){
      if(m&&typeof m==="object"){
        if(m.t==="drawoffer"){if(G&&!G.over)askDraw();return;}
        if(NET.role==="host"){
          if(m.t==="concede"){if(G&&!G.over){G.over=true;G.winner="P";G.abandoned=true;try{log("Ton ami abandonne la partie.");}catch(e){}toast("Ton ami a abandonné la partie : tu gagnes !");render();scheduleSync();}return;}
          if(m.t==="drawreply"){if(m.v){toast("Ton ami accepte l'égalité.");applyDraw();}else toast("Ton ami refuse l'égalité : la partie continue.");return;}
        }
      }
      return _nm.apply(this,arguments);
    });
  }
  window.rbAbandon=abandon;
  // ---------- Fin de partie : explications des deux decks (forces / faiblesses / le duel) ----------
  const E_=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function deckInfo(key){const D=DECKS[key]||{};const leg=(D.legend&&COMBOS[D.legend])||null;
    const auto=()=>{const L=D.list||{};let n=0,sum=0,units=0,spells=0,rem=0,react=0;for(const [k,q] of Object.entries(L)){const c=C[k];if(!c)continue;n+=q;sum+=(c.e||0)*q;if(c.type==="unit")units+=q;if(c.type==="spell"){spells+=q;if(/inflige|détrui|élimin|tue|kill|damage|dégât/i.test(c.text||""))rem+=q;if(c.speed==="reaction")react+=q;}}
      const avg=n?sum/n:3,st=[],wk=[];
      if(avg<=3)st.push("Courbe basse : il démarre vite et met la pression tôt.");else wk.push("Cartes chères : les premiers tours sont lents.");
      if(rem>=6)st.push("Beaucoup de sorts pour retirer les unités adverses.");else wk.push("Peu de retrait : les grosses unités adverses le gênent.");
      if(units>=20)st.push("Beaucoup d'unités pour occuper les champs.");else if(units<14)wk.push("Peu d'unités : il a du mal à tenir plusieurs champs.");
      if(react>=5)st.push("Beaucoup de réactions pour surprendre pendant ton tour.");
      return {st,wk};};
    const a=(!D.strong||!D.strong.length)?auto():null;
    return {title:D.title||D.name||key,name:D.name||D.title||"",arch:D.arch||"",plan:(leg&&leg.plan)||"",style:D.style||"",
      st:a?a.st:D.strong,wk:a?a.wk:D.weak,good:D.good||[],bad:D.bad||[],how:(D.howTo||[]).slice(0,2)};}
  const mentions=(arr,nm)=>{if(!nm)return null;const n=nm.split(",")[0].trim().toLowerCase();return (arr||[]).find(x=>String(x).toLowerCase().split(":")[0].includes(n))||null;};
  function matchupHTML(){
    if(!G||!G.P||!G.O)return "";
    const me=deckInfo(G.P.deckKey),op=deckInfo(G.O.deckKey);
    const li=a=>(a||[]).map(x=>`<li>${E_(x)}</li>`).join("");
    const col=(d,who)=>`<div class="mucol"><div class="muh"><span class="muwho">${who}</span><b>${E_(d.title)}</b>${d.arch?`<span class="muarch">${E_(d.arch)}</span>`:""}</div>
      ${d.plan?`<p class="muplan">${E_(d.plan)}</p>`:""}
      <div class="mulab ok">Forces</div><ul>${li(d.st)}</ul><div class="mulab ko">Faiblesses</div><ul>${li(d.wk)}</ul></div>`;
    // le duel
    const duel=[];
    const g1=mentions(me.good,op.name),b1=mentions(me.bad,op.name),g2=mentions(op.good,me.name),b2=mentions(op.bad,me.name);
    if(g1)duel.push(`<b>Avantage pour toi.</b> ${E_(g1.split(":").slice(1).join(":").trim()||g1)}`);
    if(b2&&!g1)duel.push(`<b>Avantage pour toi.</b> Le guide de ${E_(op.title)} le dit lui-même face à ${E_(me.title)} : « ${E_(b2.split(":").slice(1).join(":").trim()||b2)} »`);
    if(b1)duel.push(`<b>Avantage pour l'adversaire.</b> ${E_(b1.split(":").slice(1).join(":").trim()||b1)}`);
    if(g2&&!b1)duel.push(`<b>Avantage pour l'adversaire.</b> Le guide de ${E_(op.title)} face à ${E_(me.title)} : « ${E_(g2.split(":").slice(1).join(":").trim()||g2)} »`);
    if(!duel.length)duel.push("Matchup équilibré : c'est celui qui exploite le mieux ses forces (et les faiblesses d'en face) qui gagne.");
    const how=me.how.length?`<div class="mulab">Pour la prochaine fois avec ${E_(me.title)}</div><ul>${li(me.how)}</ul>`:"";
    return `<div class="mu"><div class="mugrid">${col(me,"Ton deck")}${col(op,"Deck adverse")}</div>
      <div class="muduel"><div class="mulab">Le duel</div>${duel.map(x=>`<p>${x}</p>`).join("")}${how}</div></div>`;}
  window.matchupHTML=matchupHTML;
  if(typeof reviewHTML==="function")reviewHTML=function(){return matchupHTML();};
  if(typeof netEndModal==="function"){VIEW.layer("netEndModal",{id:"quitguard:88",order:10,file:"legacy/quitguard.js",note:""},_ne=>function(){const r=_ne.apply(this,arguments);try{const p=document.querySelector("#mbox p");if(p&&!document.querySelector("#mbox .mu"))p.insertAdjacentHTML("afterend",matchupHTML());$("mbox").classList.add("wide");}catch(e){}return r;});}
  if(typeof recordGame==="function"){VIEW.layer("recordGame",{id:"quitguard:89",order:30,file:"legacy/quitguard.js",note:""},_rg=>function(){const r=_rg.apply(this,arguments);try{if(G&&G.draw){const p=profile();if(p.history[0]&&!p.history[0].draw){p.history[0].draw=true;p.history[0].win=false;saveProfile(p);}}}catch(e){}return r;});}
  function toggleFull(){
    const d=document,el=d.documentElement;
    if(d.fullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d);return;}
    const rq=el.requestFullscreen||el.webkitRequestFullscreen;
    try{const p=rq&&rq.call(el,{navigationUI:"hide"});if(p&&p.catch)p.catch(()=>toast("Le plein écran est bloqué ici : ouvre le jeu dans son propre onglet ou installe-le, puis réessaie (ou touche F11)."));else if(!rq)toast("Ton navigateur ne permet pas le plein écran ici : utilise F11.");}catch(e){toast("Le plein écran est bloqué ici : utilise F11.");}
  }
  window.rbToggleFull=toggleFull;
  document.addEventListener("fullscreenchange",()=>{const f=$("qgFull");if(f)f.textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";document.body.classList.toggle("rbfull",!!document.fullscreenElement);});
  const sbx=()=>typeof SANDBOX!=="undefined"&&SANDBOX.on;
  function ask(goHome){
    if(sbx()){openModal(`<h2>${tl("Quitter le bac à sable ?","Leave the sandbox?")}</h2><p>${tl("La partie de test s'arrête. Elle ne compte ni dans ton historique ni dans tes statistiques.","The test game ends. It does not count in your history or stats.")}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" id="qgStay">${tl("Continuer","Continue")}</button><button class="btn" id="qgQuit">${tl("Quitter","Leave")}</button></div>`);
      $("qgStay").onclick=closeModal;$("qgQuit").onclick=()=>{G.over=true;G.shownEnd=true;G.abandoned=true;try{closeModal();}catch(e){}if(typeof showHome==="function")showHome("play");};return;}
    openModal(`<h2>${goHome?tl("Quitter la partie ?","Leave the game?"):tl("Abandonner la partie ?","Concede the game?")}</h2>
      <p>${goHome?tl("Si tu retournes à l'accueil maintenant, la partie est <b>abandonnée</b> et comptée comme une défaite.","If you go back to the home page now, the game is <b>conceded</b> and counted as a loss."):tl("La partie s'arrête tout de suite et compte comme une défaite.","The game ends right away and counts as a loss.")}${online()?tl(" Ton ami sera prévenu et gagnera la partie."," Your friend will be told and will win the game."):""}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn primary" id="qgStay">${tl("Continuer la partie","Continue the game")}</button><button class="btn qgbad" id="qgQuit">${goHome?tl("Abandonner et quitter","Concede and leave"):tl("Abandonner","Concede")}</button></div>`);
    $("qgStay").onclick=closeModal;$("qgQuit").onclick=()=>abandon(goHome);
  }
  // retour à l'accueil (flèche en haut à gauche, bouton Accueil du plateau classique)
  document.addEventListener("click",e=>{
    const t=e.target&&e.target.closest&&e.target.closest("#rfback,#newgame");if(!t||!live())return;
    e.preventDefault();e.stopImmediatePropagation();ask(true);
  },true);
  // bouton Abandonner dans le panneau Actions
  const css=document.createElement("style");css.textContent=`
#qgAband{width:100%;margin-top:2px;color:#ff8a80;border-color:#7a2e2e;background:transparent}
#qgDraw{width:100%;margin-top:2px}
/* --- fenêtre de paiement plus claire --- */
.runekey2{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;margin:6px 0 8px;padding:8px 10px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff14}
.runekey2 i{font-style:normal;font-weight:900;display:inline-block;min-width:26px;text-align:center;padding:1px 5px;border-radius:6px;margin-right:4px}
.runekey2 .k1{background:#d9b45f;color:#1a1206}.runekey2 .k2{background:#c0392b;color:#fff}.runekey2 .k3{background:#555;color:#fff}
.paystep{margin:4px 0 10px;padding:9px 12px;border-radius:10px;background:#2a1f45;border:1px solid #a78bfa77;font-size:13.5px;line-height:1.4}
.paystep ul{margin:4px 0 4px 18px;padding:0}.paystep li{margin:3px 0}
.paystep.ok{background:#173a24;border-color:#3fae5a;color:#bff0cb;font-size:14px}
.prune{position:relative}
.prune.sug{box-shadow:0 0 0 2px #f0cf7a,0 0 14px #f0cf7a88}
.prune .psug{position:absolute;top:-9px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:999px;background:#f0cf7a;color:#1a1206}
.prune .nx{font-size:10px;opacity:.7;text-align:center;line-height:1.2;max-width:120px}
.prune.m1 .st b{color:#f0cf7a}.prune.m2 .st b{color:#ff9a8a}
/* plus de conseils du coach en partie */
.app>aside .panel#rb-panel-hints{display:none!important}
/* écran de fin : les deux decks */
.mu{margin:10px 0 14px;font-size:13px;line-height:1.4}
.mugrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:700px){.mugrid{grid-template-columns:1fr}}
.mucol{background:#ffffff08;border:1px solid #ffffff1a;border-radius:12px;padding:10px 12px}
.muh{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px;margin-bottom:4px}.muh b{font-size:15px;color:#e8c674}
.muwho{font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.7;width:100%}
.muarch{font-size:11px;opacity:.75}
.muplan{margin:4px 0 6px;opacity:.9;font-style:italic}
.mulab{font-weight:700;font-size:12px;margin:8px 0 2px;color:#e8c674}.mulab.ok{color:#7fd88f}.mulab.ko{color:#ff8a80}
.mu ul{margin:0;padding-left:18px}.mu li{margin:2px 0}
.muduel{margin-top:10px;background:#d9b45f12;border:1px solid #d9b45f55;border-radius:12px;padding:8px 12px}.muduel p{margin:4px 0}
#qgAband:hover{background:#3a1414;border-color:#e2554f;color:#ffb3ab}
/* --- Plein écran : juste la table, Finir mon tour, les combats et le journal --- */
body.rbfull .app{max-width:none!important;width:100vw!important;margin:0!important;padding:6px 10px!important;grid-template-columns:minmax(0,1fr) 250px!important;gap:8px 10px!important;min-height:100vh}
body.rbfull .top{padding:4px 14px!important;min-height:0!important;height:46px}
body.rbfull #arena{min-height:calc(100vh - 66px)!important}
body.rbfull .app>aside{gap:8px!important;max-height:calc(100vh - 66px);position:sticky;top:6px}
body.rbfull .app>aside .panel.mfold#rb-panel-hints{display:none!important}
body.rbfull .app>aside .actions>*:not(#endturn):not(#qgFull){display:none!important}
body.rbfull .app>aside .mactbar>h2,body.rbfull .app>aside .mactbar>h3,body.rbfull .app>aside .mactbar>.ph{display:none!important}
body.rbfull .app>aside .mactbar{padding:10px!important}
body.rbfull #aispd{display:none!important}
body.rbfull.arena .arow{grid-auto-rows:134px!important}
body.rbfull.arena .arow .az{height:134px!important}
body.rbfull #bfs .bf .bfhead,body.rbfull #bfs .bf .rfbfhead{min-height:0!important}
body.rbfull #qgFull{font-size:12px;padding:6px!important;opacity:.8}
body.rbfull .app>aside .panel.mfold#rb-panel-log{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden}
body.rbfull .app>aside #log{flex:1 1 auto;overflow:auto;max-height:none!important}
body.rbfull #sndbtn,body.rbfull .sndbtn{opacity:.6}
.qgbad{color:#fff!important;background:#9b2c2c!important;border-color:#c0392b!important}
.qgbad:hover{background:#b83232!important}`;document.head.appendChild(css);
  
  VIEW.layer("render",{id:"quitguard:160",order:320,file:"legacy/quitguard.js",note:""},_r=>function(){const r=_r.apply(this,arguments);
    try{let b=$("qgAband");const end=$("endturn"),acts=end&&end.closest(".actions");
      if(!b&&acts){b=document.createElement("button");b.className="btn";b.id="qgAband";b.textContent="Abandonner la partie";b.onclick=()=>{if(live())ask(false);};acts.appendChild(b);}
      let f=$("qgFull");if(!f&&acts){f=document.createElement("button");f.className="btn";f.id="qgFull";f.onclick=toggleFull;const kb=$("kbhelp");acts.insertBefore(f,kb&&kb.parentNode===acts?kb:null);}
      if(f){const on=!!document.fullscreenElement;const t=on?"Quitter le plein écran":"Plein écran";if(f.textContent!==t)f.textContent=t;}
      if(b){b.style.display=live()?"":"none";const t=sbx()?tl("Quitter le bac à sable","Leave the sandbox"):tl("Abandonner la partie","Concede the game");if(b.textContent!==t)b.textContent=t;}
      let d=$("qgDraw");if(!d&&acts){d=document.createElement("button");d.className="btn";d.id="qgDraw";d.textContent="Proposer une égalité";d.onclick=offerDraw;acts.insertBefore(d,b||null);}
      if(d)d.style.display=live()&&!sbx()?"":"none";
      // fin de partie sur égalité : on corrige le titre de l'écran de fin
      if(G&&G.over&&G.draw){const h=document.querySelector("#mbox h2");if(h&&/Victoire|Défaite|Victory|Defeat/.test(h.textContent)){h.textContent="Égalité";const p0=h.nextElementSibling;if(p0&&!p0.dataset.dr){p0.dataset.dr=1;p0.insertAdjacentHTML("afterbegin","La partie s'arrête d'un commun accord. ");}}}
    }catch(e){}
    return r;});
})();
// Souris : la fenêtre de paiement parle de « clic » au lieu de « touche » (« toucher une rune », « 1 touche »)
(function(){if(!matchMedia("(pointer:fine)").matches)return;
  const box=document.getElementById("mbox");if(!box)return;
  const FR=[[/\bToucher\b/g,"Cliquer"],[/\btoucher\b/g,"cliquer"],[/\b(\d) touches\b/g,"$1 clics"],[/\b(\d) touche\b/g,"$1 clic"],[/\bTouche\b/g,"Clique"],[/\btouche\b/g,"clique"]];
  const EN=[[/\btaps\b/g,"clicks"],[/\btap\b/g,"click"],[/\bTap\b/g,"Click"]];
  const fix=()=>{if(!box.querySelector(".prune,.runekey2,#payOk"))return;const R=document.documentElement.lang==="en"?EN:FR;
    const w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){let t=n.nodeValue,t2=t;for(const [a,b] of R)t2=t2.replace(a,b);if(t2!==t)n.nodeValue=t2;}};
  new MutationObserver(fix).observe(box,{childList:true,subtree:true});})();
