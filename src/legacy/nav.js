// ---------- Barre de navigation en haut de l'écran de jeu ----------
(function(){
  const app=document.querySelector(".app"); if(!app) return;
  let nav=$("gnav");
  if(!nav){nav=document.createElement("nav");nav.id="gnav";nav.className="gnav";app.prepend(nav);}
  const ORDER=["newgame","deckbtn","netplay","skinbtn"];
  const place=()=>{for(const id of ORDER){const el=$(id);if(el&&el.parentElement!==nav)nav.appendChild(el);}
    // garde l'ordre voulu
    for(const id of ORDER){const el=$(id);if(el)nav.appendChild(el);}};
  place();
  const acts=document.querySelector("aside .actions");
  if(acts) new MutationObserver(()=>{if(ORDER.some(id=>{const e=$(id);return e&&e.parentElement!==nav;}))place();}).observe(acts,{childList:true});
  setTimeout(place,500);
  const s=document.createElement("style");
  s.textContent=`.gnav{grid-column:1/-1;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;padding:6px 8px;margin:-4px 0 4px;background:var(--panel,#151826);border:1px solid var(--line);border-radius:12px;position:sticky;top:0;z-index:30;backdrop-filter:blur(6px)}
  .gnav .btn{width:auto!important;padding:6px 14px;font-size:14px}
  body.rb-modal-open .gnav{visibility:hidden}
  body.athome .gnav,body.athome .pzbanner{display:none!important}`;
  document.head.appendChild(s);
})();
