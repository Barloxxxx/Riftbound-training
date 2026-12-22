// ===== Dos de carte officiels (pwa/dos) : bleu = deck principal, noir = Légendes et champs de bataille, blanc = runes
// + champ du tirage au sort sans nom en surimpression
(function(){try{
  const B=window.RB_BACKS={card:"./dos/carte.webp",legend:"./dos/legende.webp",field:"./dos/champ.webp",rune:"./dos/rune.webp"};
  window.RB_BACK=B.card;
  const css=document.createElement("style");css.textContent=`
.tbface:has(img) b,.tbface:has(img) span{display:none!important}
.tbback{background:#1b1a20 url("${B.field}") center/100% 100% no-repeat!important;border-color:#b8893a!important}
.tbback>*{display:none!important}
body.arena .apile.back{background:#053a5c url("${B.card}") center/100% 100% no-repeat!important;border-color:#e3c04f66!important}
body.arena .apile.back>span{display:none}
.facedown .cardback,.facedown2 .cardback{background:#053a5c url("${B.card}") center/100% 100% no-repeat!important;border-color:#e3c04f88!important}
.rvback{background:#053a5c url("${B.card}") center/cover no-repeat!important}
.runedeck{position:absolute;right:8px;bottom:8px;width:30px;aspect-ratio:372/520;border-radius:4px;background:#fff url("${B.rune}") center/100% 100% no-repeat;box-shadow:1px 1px 0 #cfd6dc,2px 2px 0 #8d979f,0 3px 8px #000a}
.runedeck b{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);min-width:18px;padding:0 4px;border-radius:9px;background:#0f3a57;color:#fff;font:800 11px/16px Manrope,system-ui;text-align:center;box-shadow:0 1px 4px #000a}
.runedeck[hidden]{display:none}
body.arena .az.runes.hasrd .azb{padding-right:38px}
body.arena.marena .runedeck{width:20px;right:4px;bottom:9px}
body.arena.marena .az.runes.hasrd .azb{padding-right:24px}
`;document.head.appendChild(css);
  // deck de runes : petite pile blanche avec le nombre de runes restantes (cachée quand il est vide, ou sur téléphone quand la zone est pleine)
  window.rbRuneDeck=function(){for(const s of ["P","O"]){const R=document.getElementById(s==="P"?"prunes":"orunes"),cell=R&&R.closest(".az");if(!cell)continue;
    let d=cell.querySelector(".runedeck");if(!d){d=document.createElement("div");d.className="runedeck";d.innerHTML="<b></b>";cell.appendChild(d);}
    const n=(G[s].runeDeck||[]).length,show=n>0&&!(document.body.classList.contains("marena")&&(G[s].runes||[]).length>8);
    if(d.hidden===show)d.hidden=!show;cell.classList.toggle("hasrd",show);
    if(d.dataset.n!==String(n)){d.dataset.n=n;d.firstChild.textContent=n;d.title=tl(`Deck de runes : ${n} restante${n>1?"s":""}`,`Rune deck: ${n} left`);}}};
}catch(e){console.warn("rbback",e);}})();
