
// =====================================================================
// Skins des runes + état prête / épuisée bien visible
// =====================================================================
const RUNE_SKINS={
  ogn:{name:"Origins",F:"12bcd0cde5d9ff4640e82945001e9fef863530f1-744x1039.png",Ca:"0a0e8c3d16c2595e2f8efcc2b1466226539b506c-744x1039.png",M:"f99aa4874baaebd2e81798c8a3aa01c5900f6d30-744x1039.png",B:"3b3c3c07626d6180457c849047e0228dc0d19539-744x1039.png",Ch:"daf23b0deaa5e1a5a5d310b59e9ad25d1bd70363-744x1039.png",Or:"35ec6fdd2124324bb7052cba31c8c44f2e98f3ae-744x1039.png"},
  ogna:{name:"Origins (art alternatif)",F:"09da06c69d07d4e72dde703737ef167472c715af-1488x2078.png",Ca:"88187b586b9b3cc2f48fd20c806dd5fc5e1bfc71-1488x2078.png",M:"ecf8c8632c728520b51cd4bc79036677e96ebdfd-1488x2078.png",B:"011081f82cab36f8ec0d6874492512fd7859f59e-1488x2078.png",Ch:"fbcde2f71fcc06fb8afc83855e24447a393f8943-1488x2078.png",Or:"0e4904221c3bbbfcfde1734bc414dbe97c67e295-1488x2078.png"},
  ven:{name:"Vendetta",F:"f95ed6ba0c4d4d357c45bf5bdb1a8e540af1f85f-744x1039.png",Ca:"9b70aa1b334728a3e8beeea0c9154a2d0f79b1eb-744x1039.png",M:"33df1c56c6e76f9cb783c19161f16fcdbdc20f98-744x1039.png",B:"3313c73c5b31daa482073bfefbf4d2255a89d7d0-744x1039.png",Ch:"3861fc566891a70c21cf3d3075adec716deb7080-744x1039.png",Or:"71e7d71ebadb81ccad7ca4cb8b3fb85d2f5fd4bf-744x1039.png"},
  rad:{name:"Radiance",F:"e0337944fa56c357ab3b9a822064a8f58ead8315-744x1039.png",Ca:"34661f9fff9e12addbfa320a88b794fcffd6652f-744x1039.png",M:"10804d84483e8813a6b5277e4527ac148bbabdd0-744x1039.png",B:"6d78f8e8cf237cc19a8546184501d4be97df29fd-744x1039.png",Ch:"f420625850dc43c96e29b6d85b6581c7ccb6126c-744x1039.png",Or:"402fa10965dbee64aa1ddef654e4b9d9a5ccd28e-744x1039.png"},
  rada:{name:"Radiance (art alternatif)",F:"55f5b003c67cd821895bc78a0a0c36322af53e11-744x1039.png",Ca:"34b4e5127ca68f78ad43e824af61728cfc7fbc19-744x1039.png",M:"7216a84b4c3c2446e9f96f1dae02cb4fd96283d8-744x1039.png",B:"90b2706af9f1eaf167065087a09a8451f303ffe1-744x1039.png",Ch:"a8ad4d5345a7316ba76689988bcd211d63f66098-744x1039.png",Or:"689797f63857003c7f21c478e86a811040c463c2-744x1039.png"},
  none:{name:"Couleurs simples (sans image)"}
};
let RUNE_SKIN="ogn"; // une seule direction artistique
if(!RUNE_SKINS[RUNE_SKIN]) RUNE_SKIN="ogn";
const runeImg=d=>{const f=RUNE_SKINS[RUNE_SKIN]&&RUNE_SKINS[RUNE_SKIN][d];return f?imgURL(f):null;};

function skinRunes(root){
  (root||document).querySelectorAll(".rune:not(.skinned)").forEach(el=>{
    const d=["F","M","B","Ca","Ch","Or"].find(x=>el.classList.contains(x)); if(!d) return;
    const ex=el.classList.contains("ex");
    el.classList.add("skinned");
    const u=runeImg(d);
    if(u&&!IMG_FAIL.has(u)){el.classList.add("img");el.style.backgroundImage=`url("${u}")`;}
    el.innerHTML=`<i class="rd">${d}</i>${ex?'<i class="rx">Épuisée</i>':""}`;
    el.title=typeof isEN==="function"&&isEN()?`${DOMLABEL[d]} rune ${ex?"exhausted (already used this turn)":"ready (usable)"}`:`Rune ${DOMLABEL[d]} ${ex?"épuisée (déjà utilisée ce tour)":"prête (utilisable)"}`;
    // Mettre les runes prêtes devant sans changer l'ordre réel
    if(el.parentElement&&el.parentElement.classList.contains("runes")) el.style.order=ex?1:0;
  });
}
function runeCounts(S){const r=S.runes.filter(x=>x.ready).length;return `<span class="rcount"><b class="ok">${r} prête${r>1?"s":""}</b> · <span class="exn">${S.runes.length-r} épuisée${S.runes.length-r>1?"s":""}</span></span>`;}

(function(){
  
  VIEW.layer("render",{id:"runes:34",order:30,file:"legacy/runes.js",note:""},_render2=>function(){
    _render2(); if(!G) return;
    skinRunes();
    [["prunes","P"],["orunes","O"]].forEach(([id,s])=>{const el=$(id);if(el&&G[s].runes.length&&!el.parentElement.querySelector(`.rcount[data-for="${id}"]`)){el.insertAdjacentHTML("beforebegin",runeCounts(G[s]).replace('class="rcount"',`class="rcount" data-for="${id}"`));}});
    document.querySelectorAll(".rcount").forEach(el=>{const s=el.dataset.for==="prunes"?"P":"O";el.outerHTML=runeCounts(G[s]).replace('class="rcount"',`class="rcount" data-for="${el.dataset.for}"`);});
  });
  
  VIEW.layer("renderPay",{id:"runes:41",order:10,file:"legacy/runes.js",note:""},_renderPay=>function(){_renderPay();skinRunes($("mbox"));});
  // Bouton de choix du skin
  const host=$("netplay")||$("newgame");
  if(false&&host&&!$("skinbtn")){const b=document.createElement("button");b.className="btn";b.id="skinbtn";b.textContent="Skin des runes";host.after(b);b.onclick=showSkinPicker;}
})();
function showSkinPicker(){
  const keys=Object.keys(RUNE_SKINS);
  openModal(`<h2>Skin des runes</h2><p>Choisis l'illustration de tes runes. Une rune <b>prête</b> est droite et lumineuse ; une rune <b>épuisée</b> est couchée, grisée et marquée « Épuisée ».</p>
   <div class="skingrid">${keys.map(k=>`<button class="skinopt ${k===RUNE_SKIN?"on":""}" data-skin="${k}"><span class="runes">${["F","M","Ca","Ch","Or","B"].map((d,i)=>`<span class="rune ${d} ${i===5?"ex":""}"></span>`).join("")}</span><b>${RUNE_SKINS[k].name}</b></button>`).join("")}</div>
   <div style="margin-top:10px"><button class="btn primary" id="skinok">Fermer</button></div>`);
  const prev=RUNE_SKIN;
  keys.forEach(k=>{RUNE_SKIN=k;skinRunes($("mbox").querySelector(`[data-skin="${k}"]`));});RUNE_SKIN=prev;
  document.querySelectorAll("[data-skin]").forEach(el=>el.onclick=()=>{RUNE_SKIN=el.dataset.skin;try{APP_RUNTIME.storage.setItem("rb_rune_skin",RUNE_SKIN);}catch(e){}document.querySelectorAll(".skinopt").forEach(x=>x.classList.toggle("on",x===el));render();});
  $("skinok").onclick=closeModal;
}
