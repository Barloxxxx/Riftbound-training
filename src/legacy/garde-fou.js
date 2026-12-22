// Garde-fou :
//  - une erreur de script s'affiche dans un petit message (et reste dans le navigateur : rb_errs), pour pouvoir la signaler ;
//  - un affichage d'animation resté coincé à l'écran (carte au centre, bannière) est retiré au bout de quelques secondes,
//    pour ne jamais bloquer les touches ;
//  - téléphone : effets allégés (moins d'éclats et d'étincelles, pas de flou d'arrière-plan en Néon).
(function(){
  const mob=()=>matchMedia("(max-width:700px)").matches;
  window.rbLight=mob;
  const st=document.createElement("style");st.textContent=`
@media (max-width:700px){
  body.th-neon :is(#home .hhero,#home .hcardx,#home .hpanel,.panel,.mbox,.az,#bfs .bf,.top,.scores,#home .hhead){backdrop-filter:none!important}
  .cfx-spark:nth-child(3n),.cfx-ring.b{display:none}
}
#rb-err{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:90;max-width:min(92vw,520px);padding:8px 12px;border-radius:10px;
  background:#3a1414;border:1px solid #e2554f;color:#ffd9d4;font:600 12.5px/1.35 var(--body-font,system-ui),sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#rb-err small{display:block;opacity:.75;font-weight:500;margin-top:2px}
`;document.head.appendChild(st);
  // 1. erreurs visibles
  const seen=new Set();
  function report(msg,where){
    msg=String(msg||"Erreur inconnue").slice(0,where==="enregistreur"?420:180);const key=msg+"|"+(where||"");if(seen.has(key))return;seen.add(key);
    try{const S=APP_RUNTIME.storage;const L=JSON.parse(S.getItem("rb_errs")||"[]");L.unshift({t:Date.now(),msg,where:where||""});S.setItem("rb_errs",JSON.stringify(L.slice(0,15)));}catch(e){}
    let b=document.getElementById("rb-err");if(!b){b=document.createElement("div");b.id="rb-err";b.setAttribute("role","alert");document.body.appendChild(b);}
    b.innerHTML="";const t=document.createElement("div");t.textContent="Un souci technique est survenu : "+msg;const s=document.createElement("small");s.textContent="Fais une capture et envoie-la. Touche ce message pour le fermer.";
    b.append(t,s);b.onclick=()=>b.remove();clearTimeout(b._t);b._t=setTimeout(()=>b.remove(),where==="enregistreur"?60000:12000);
  }
  window.addEventListener("error",e=>{if(e&&e.message&&!/ResizeObserver|Script error/.test(e.message))report(e.message,(e.filename||"").split("/").pop()+":"+(e.lineno||""));});
  window.addEventListener("unhandledrejection",e=>{const r=e&&e.reason;const m=r&&(r.message||String(r));if(m&&!/AbortError|NotAllowedError|play\(\)/.test(m))report(m,"promesse");});
  // 5. enregistreur : chaque seconde, l'état de la partie est noté. Si l'écran se fige complètement (plus rien ne tourne),
  //    la dernière note reste et s'affiche au prochain chargement, pour savoir où le jeu s'est arrêté.
  const HB="rb_hb";
  function hb(){try{if(typeof G==="undefined"||!G||G.over||G.phase==="mulligan"||document.hidden)return;const sim=typeof SIM!=="undefined"&&SIM;
    APP_RUNTIME.storage.setItem(HB,JSON.stringify({t:Date.now(),v:(document.querySelector('script[src*="app."]')||{}).src?.split("/").pop()||"",
      i:`Tour ${G.turnNo} · ${G.active==="O"?"bot":"toi"} · phase ${G.phase}${G.busy?" · occupé":""}${G.combat?" · combat":""}${G.choose?" · choix "+G.choose.kind:""}${sim?" · simulation":""}${document.querySelector(".expthink")?" · réflexion":""}`,
      s:window.rbStep||"",tr:trail.slice(-5).join(" → "),idle:Math.round((Date.now()-lastT)/1000)}));}catch(e){}}
  // page fermée ou passée en arrière-plan (appli balayée, onglet changé) : ce n'est pas un blocage. Une page figée ne passe jamais ici.
  const clearHb=()=>{try{APP_RUNTIME.storage.removeItem(HB);}catch(e){}};
  window.addEventListener("pagehide",clearHb);document.addEventListener("visibilitychange",()=>{if(document.hidden)clearHb();});
  // lue dès le chargement : une partie ouverte aussitôt (lien direct vers un puzzle) écrit déjà sa propre note
  let raw=null;try{raw=window.RiftboundStorage.getItem(HB);window.RiftboundStorage.removeItem(HB);}catch(e){} // APP_RUNTIME n'est pas encore créé ici
  setTimeout(()=>{try{if(!raw)return;const h=JSON.parse(raw);
    if(Date.now()-h.t>30*60000)return;
    report("la partie précédente s'est arrêtée net ("+h.i+(h.s?" · "+h.s:"")+" · sans bouger depuis "+h.idle+" s · "+h.v+") Dernières étapes : "+h.tr,"enregistreur");}catch(e){}},2500);
  // 3. tour du bot bloqué : diagnostic visible + bouton « Débloquer »
  const trail=[];let lastKey="",lastT=Date.now(),shown=false;
  const keyOf=()=>{try{return [G.turnNo,G.active,G.phase,G.log.length,!!G.busy,!!G.combat,!!G.choose,!!G.pay,G.prio].join("|");}catch(e){return "";}};
  function stuckBox(){
    const el=document.createElement("div");el.id="rb-stuck";
    const info=(()=>{try{return `Tour ${G.turnNo} · ${G.active==="O"?"bot":"toi"} · phase ${G.phase}${G.busy?" · occupé":""}${G.combat?" · combat":""}${G.choose?" · choix en attente ("+G.choose.kind+(G.choose.s?"/"+G.choose.s:"")+")":""}${G.pay?" · paiement en attente":""}${G.prio?" · priorité "+G.prio:""}${typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH?" · réflexion Expert":""}${typeof SIM!=="undefined"&&SIM?" · simulation":""}`;}catch(e){return "";}})();
    // petit onglet discret en bas : il ne cache rien du plateau
    el.innerHTML=`<button id="rb-unstick" title="Le bot ne bouge plus depuis 25 s : touche pour le relancer">Débloquer</button><button id="rb-stuck-x" aria-label="Fermer">×</button>`;
    el.title=info;
    document.body.appendChild(el);
    el.querySelector("#rb-stuck-x").onclick=()=>{el.remove();shown=false;lastT=Date.now();};
    el.querySelector("#rb-unstick").onclick=async()=>{el.remove();shown=false;lastT=Date.now();report("tour du bot débloqué à la main ("+info+")","garde-fou");
      try{document.querySelectorAll(".rbc-stage,.rbc-svg,.cfx-res,.cfx-vs,#mcb.on").forEach(x=>x.remove());}catch(e){}
      try{if(G.choose&&G.choose.res){const r=G.choose.res;G.choose=null;r(null);}}catch(e){}
      try{if(G.pay&&G.pay.res){const r=G.pay.res;G.pay=null;r(false);}}catch(e){}
      try{if(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH){EXP_DEPTH=0;SIM_PAUSE=false;}}catch(e){}
      try{if(G.combat&&!G.busy&&typeof onResolveClick==="function")onResolveClick();}catch(e){}
      await new Promise(r=>setTimeout(r,2500));
      if(keyOf()===lastKey&&G&&!G.over&&G.active==="O"){try{G.busy=false;G.combat=null;G.choose=null;G.pay=null;endTurn("O");await startTurn(nextAfter("O"));}catch(e){report(e&&e.message,"déblocage");}}
      try{render();}catch(e){}};
  }
  setInterval(()=>{try{
    if(typeof G==="undefined"||!G||G.over||document.body.classList.contains("athome")||(typeof SIM!=="undefined"&&SIM&&!EXP_DEPTH))return;
    hb();const k=keyOf();if(k!==lastKey){lastKey=k;lastT=Date.now();trail.push(`${G.active}:${G.phase}`+(G.log[0]?" « "+String(G.log[0].t).slice(0,40)+" »":""));if(trail.length>12)trail.shift();return;}
    // la main est à toi (priorité, choix ou paiement à faire) : le jeu t'attend, ce n'est pas un blocage
    if(G.prio==="P"||G.pay||G.choose){lastT=Date.now();return;}
    if(!shown&&G.active==="O"&&Date.now()-lastT>25000){shown=true;stuckBox();}
  }catch(e){}},1000);
  const st2=document.createElement("style");st2.textContent=`#rb-stuck{position:fixed;left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:95;display:flex;align-items:center;border-radius:8px;background:rgba(27,20,32,.85);border:1px solid rgba(226,85,79,.6);box-shadow:0 4px 12px rgba(0,0,0,.4);font:600 11px/1 var(--body-font,system-ui),sans-serif}
#rb-stuck button{background:none;border:0;color:#f4d9d4;font:inherit;cursor:pointer;padding:6px 8px;min-height:28px}#rb-stuck #rb-stuck-x{padding:6px 7px;opacity:.6;border-left:1px solid rgba(226,85,79,.35)}#rb-stuck button:hover{color:#fff}`;document.head.appendChild(st2);

  // 4. « Réparer le site » : vide les fichiers gardés par le navigateur (cache hors ligne) et la partie sauvegardée,
  //    puis recharge. Le profil, les decks, les amis et les réglages sont gardés.
  window.rbRepair=async function(){
    try{if(navigator.serviceWorker){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));}}catch(e){}
    try{if(window.caches){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}}catch(e){}
    try{["rb_save","rb_save_rep","rb_guestgame"].forEach(k=>APP_RUNTIME.storage.removeItem(k));}catch(e){}
    const u=new URL(location.href);u.searchParams.set("repare",Date.now().toString(36));location.replace(u.toString());
  };
  try{const u=new URL(location.href);if(u.searchParams.has("repare")){u.searchParams.delete("repare");history.replaceState(null,"",u.toString());setTimeout(()=>{try{toast("Site réparé : fichiers rechargés.");}catch(e){}},1500);}}catch(e){}
  // enregistré après le chargement de tous les fichiers (VIEW et l'accueil n'existent pas encore ici)
  setTimeout(()=>{if(typeof VIEW==="undefined")return;
    VIEW.layer("homeTab",{id:"garde-fou:repare",order:45,file:"legacy/garde-fou.js",note:"Bouton Réparer le site dans Options"},_ht=>function(t){let h=_ht.apply(this,arguments);
      if(t==="options")h=h.replace('<div class="hrow">','<h3>Le site bloque ou se comporte bizarrement ?</h3><p class="sum">« Réparer le site » recharge tous les fichiers du jeu et oublie la partie en cours sauvegardée. Ton profil, tes decks, tes amis et tes réglages sont gardés.</p><div class="hrow"><button class="btn" id="hrepair">Réparer le site</button></div><div class="hrow">');
      return h;});
    VIEW.layer("bindHome",{id:"garde-fou:repare2",order:45,file:"legacy/garde-fou.js",note:""},_bh=>function(){const r=_bh.apply(this,arguments);const b=document.getElementById("hrepair");if(b)b.onclick=()=>{b.disabled=true;b.textContent="Réparation…";rbRepair();};return r;});
  },0);

  // 2. animations coincées : retirées
  const born=new WeakMap();
  setInterval(()=>{const now=Date.now();
    document.querySelectorAll(".rbc-stage,.rbc-svg,.cfx-res,.cfx-vs,.cfx-crack,.cfx-shard,.cfx-orb").forEach(el=>{if(!born.has(el))born.set(el,now);
      const max=el.classList.contains("rbc-stage")?7000:5000;if(now-born.get(el)>max)el.remove();});
  },1500);
})();
