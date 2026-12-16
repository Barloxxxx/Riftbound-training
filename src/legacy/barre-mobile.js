// Accueil sur téléphone : barre d'onglets en bas de l'écran (à portée de pouce) et accueil plus compact
// (gros bouton Jouer en haut, raccourcis en 2 colonnes, amis et decks avant l'historique).
(function(){
  const MQ="(max-width:700px)";
  const st=document.createElement("style");st.id="rb-barre-mobile";st.textContent=`
#home .htab .hico{display:none}
#home .htab .htabsh{display:none}
@media ${MQ}{
  body.athome{--hbar:calc(64px + env(safe-area-inset-bottom,0px))}
  #home .hwrap{padding-bottom:calc(var(--hbar) + 16px)!important}
  /* en-tête : logo + profil sur une ligne */
  #home .hhead{flex-direction:row!important;align-items:center!important;flex-wrap:nowrap!important;position:sticky!important;top:0;margin:0 -14px 16px!important;padding:10px 14px!important;background:var(--head,#0e1018);border-bottom:1px solid #23263a;z-index:6}
  #home .hhead .hlogo{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:19px!important}
  #home .hhead .hlogo span{display:none}
  #home .hhead .hme{position:static!important;max-width:46vw;min-height:44px}
  /* barre d'onglets fixe en bas */
  #home .htabs{position:fixed!important;left:0;right:0;bottom:0;z-index:30;display:flex!important;flex-wrap:nowrap!important;gap:0!important;overflow:visible!important;
    margin:0!important;padding:4px 4px env(safe-area-inset-bottom,0px)!important;height:var(--hbar);background:var(--panel,#14161f);border-top:1px solid var(--line,#2a2e3d);box-shadow:0 -6px 18px rgba(0,0,0,.35)}
  #home .htab{flex:1 1 0!important;min-width:0;height:56px;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;
    padding:4px 2px!important;margin:0;border:0!important;border-radius:10px!important;background:transparent!important;box-shadow:none!important;color:var(--muted)!important;
    font-family:var(--body-font)!important;font-size:11.5px!important;font-weight:600;line-height:1.1;white-space:nowrap;position:relative;transition:color .15s,background .15s}
  #home .htab .hico{display:flex;width:auto;height:auto;background:none!important;border:0!important;padding:0!important;margin:0!important;color:inherit!important}
  #home .htab .hico svg{width:22px;height:22px}
  #home .htab .htabl{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  #home .htab.on{color:var(--gold)!important}
  #home .htab.on::before{content:"";position:absolute;top:0;left:28%;right:28%;height:3px;border-radius:0 0 3px 3px;background:var(--gold)}
  #home .htab:active{background:rgba(255,255,255,.05)!important}
  #home .htab .hfbadge{position:absolute;top:2px;left:calc(50% + 6px);margin:0;min-width:16px;height:16px;font-size:10px;line-height:16px;padding:0 4px}
  /* rien ne passe sous la barre */
  /* bouton son : rangé dans l'en-tête (à droite du profil) pour ne recouvrir aucune carte de l'accueil */
  body.athome #sndbtn{top:calc(env(safe-area-inset-top,0px) + 12px)!important;bottom:auto!important;right:12px!important;width:40px!important;height:40px!important}
  #home .hhead{padding-right:64px!important}
  /* libellés courts dans la barre du bas (le libellé complet reste lu par les lecteurs d'écran) */
  #home .htab .htabl.hasshort{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  #home .htab .htabsh{display:block!important;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  body.athome .toast{bottom:calc(var(--hbar) + 12px)!important}
  body.athome .pwapill{bottom:calc(var(--hbar) + 12px)!important}
  /* accueil compact */
  #home .hhero{padding:20px 18px!important}
  #home .hhero .hkicker,#home .hheroimgs{display:none!important}
  #home .hhero h2{font-size:22px!important;margin:0 0 6px!important}
  #home .hhero .hrow{margin-top:14px!important}
  #home .hhero .hbig{width:100%;min-height:52px;justify-content:center;font-size:16px}
  #home .htoprow{gap:12px!important}
  #home .hcardx.htutocard{padding:14px 16px!important;display:grid!important;grid-template-columns:auto 1fr;column-gap:12px;align-items:center}
  #home .hcardx.htutocard .hico{grid-row:span 2;margin:0!important}
  #home .hcardx.htutocard b{font-size:16px!important;margin:0!important}
  #home .hcardx.htutocard>span:not(.hprog){display:none}
  #home .hcardx.htutocard .hprog{margin:4px 0 0!important}
  #home .hlabel{margin:22px 0 10px!important}
  #home .hgrid4{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
  #home .hgrid4>.hcardx{padding:14px!important;min-height:0!important;gap:8px!important;justify-content:flex-start}
  #home .hgrid4>.hcardx>span:not(.harrow){display:none}
  #home .hgrid4>.hcardx .harrow{display:none}
  #home .hgrid4>.hcardx b{font-size:15px!important;margin:0!important}
  #home .hgrid4>.hcardx .hico{margin:0!important}
  #home .hcols{display:flex!important;flex-direction:column;gap:14px!important;margin-top:22px!important}
  #home .hcols>*{width:100%;max-width:none!important;align-self:stretch}
  #home .hcols>.hside{order:-1;gap:14px!important}
}
@media ${MQ}{
  /* Sur téléphone, c'est la page elle-même qui défile (et non un cadre fixe) : le navigateur peut alors replier sa barre d'adresse.
     Le plateau (.app) est masqué derrière l'accueil ; une fenêtre ouverte depuis l'accueil prend toute la page. */
  body.athome>.app{display:none!important}
  body.athome #home.show{position:relative!important;inset:auto!important;min-height:100vh;min-height:100dvh;overflow:visible!important}
  body.athome.rb-modal-open #home{display:none!important}
  body.athome .modal.show{position:relative!important;inset:auto!important;min-height:100vh;min-height:100dvh;align-items:flex-start;padding:10px}
  body.athome .modal.show .mbox{max-height:none!important;overflow:visible!important}
  body.athome.rb-modal-open #sndbtn{display:none!important}
}
@media ${MQ} and (prefers-reduced-motion:reduce){#home .htab{transition:none}}
`;
  document.head.appendChild(st);
  // en ouvrant ou fermant une fenêtre depuis l'accueil, repartir du haut de la page (sinon on arrive au milieu)
  if(window.matchMedia){const mq=matchMedia(MQ);let was=document.body.classList.contains("rb-modal-open");
    new MutationObserver(()=>{const now=document.body.classList.contains("rb-modal-open");if(now!==was){was=now;if(mq.matches&&document.body.classList.contains("athome"))window.scrollTo(0,0);}}).observe(document.body,{attributes:true,attributeFilter:["class"]});}
})();
