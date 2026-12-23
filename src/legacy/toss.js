// =====================================================================
// Tirage au sort de début de partie (règle officielle) : on mélange les deux
// champs de bataille choisis, on en tire un, et son propriétaire choisit qui commence.
// =====================================================================
function tossOn(){try{return APP_RUNTIME.storage.getItem("rb_toss")!=="0";}catch(e){return true;}}
function showToss(){
  const skip=!G||G.forcedFirst||(typeof NET!=="undefined"&&NET.on)||G.P.deckKey==="train"||G.O.deckKey==="train"||(typeof SIM!=="undefined"&&SIM)||!tossOn();
  if(skip){if(G&&!(typeof SIM!=="undefined"&&SIM)){log(G.first==="P"?"Tu commences.":"L'adversaire commence.");render();}showMulligan();return;}
  const bfImg=k=>{try{const u=imgURL(BF_IMG[k]);return u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u))?u:null;}catch(e){return null;}};
  const B=G.bfs.map(b=>({key:b.key,name:b.name,owner:b.owner,img:bfImg(b.key)}));
  const win=Math.random()<.5?0:1; // index du champ tiré
  const tile=(b,i)=>`<div class="tossbf ${b.owner==="P"?"me":"op"}" id="tb${i}"><div class="tbin"><div class="tbface">${b.img?`<img src="${b.img}" alt="" onerror="this.remove()">`:""}<b>${esc(b.name)}</b><span>${b.owner==="P"?"Ton champ":"Champ adverse"}</span></div><div class="tbback"><span>Riftbound</span></div></div></div>`;
  openModal(`<div class="tossbox"><h2>Qui commence ?</h2>
    <p class="sum">Règle officielle : on mélange les deux champs de bataille choisis et on en tire un au hasard. Son propriétaire décide qui commence.</p>
    <div class="tossarea" id="tossarea">${B.map(tile).join("")}</div>
    <div id="tossres" class="tossres"><span class="sum">On mélange…</span></div>
    <div class="tossfoot"><button class="btn small" id="tossskip">Passer l'animation</button><label class="sum"><input type="checkbox" id="tossoff"> Ne plus afficher (tirage instantané)</label></div></div>`);
  $("mbox").classList.add("wide");
  const T=[];const later=(ms,f)=>T.push(setTimeout(f,ms));
  const a=$("tb0"),b=$("tb1");
  let swapped=false;
  const finish=()=>{T.forEach(clearTimeout);if(!$("tossres"))return;
    a.classList.add("flip");b.classList.add("flip");
    const wEl=win===0?a:b, lEl=win===0?b:a;
    setTimeout(()=>{wEl.classList.remove("flip");wEl.classList.add("won");lEl.classList.add("lost");},180);
    const w=B[win];
    if(w.owner==="P"){
      $("tossres").innerHTML=`<p><b>${esc(w.name)}</b> est tiré : c'est ton champ, <b>à toi de choisir !</b></p>
        <div class="b3row"><button class="btn primary" id="tossme">Je commence</button><button class="btn" id="tossop">Je laisse commencer l'adversaire</button></div>
        <p class="sum">Commencer donne l'initiative ; jouer en second donne 3 runes au premier tour au lieu de 2.</p>`;
      $("tossme").onclick=()=>go("P","Tu choisis de commencer.");
      $("tossop").onclick=()=>go("O","Tu laisses commencer l'adversaire.");
    }else{
      $("tossres").innerHTML=`<p><b>${esc(w.name)}</b> est tiré : c'est le champ adverse. <b>L'adversaire choisit de commencer.</b></p>
        <p class="sum">Tu joues en second : tu canaliseras 3 runes à ton premier tour au lieu de 2.</p>
        <div class="b3row"><button class="btn primary" id="tossgo">Continuer</button></div>`;
      $("tossgo").onclick=()=>go("O","L'adversaire choisit de commencer.");
    }
    try{SND.play("conquer");}catch(e){}
  };
  const go=(first,txt)=>{G.first=first;G.active=first;log(`Tirage au sort : ${B[win].name} est tiré, ${B[win].owner==="P"?"tu choisis":"l'adversaire choisit"}. ${txt}`);
    try{if($("tossoff")&&$("tossoff").checked)APP_RUNTIME.storage.setItem("rb_toss","0");}catch(e){}
    closeModal();render();showMulligan();};
  $("tossskip").onclick=finish;
  // animation : on retourne les deux champs, on les mélange, puis on en révèle un
  later(700,()=>{a.classList.add("flip");b.classList.add("flip");try{SND.play("pickup");}catch(e){}});
  for(let i=0;i<6;i++) later(1300+i*330,()=>{swapped=!swapped;$("tossarea").classList.toggle("sw",swapped);try{SND.play("draw");}catch(e){}});
  later(1300+6*330+250,()=>{const wEl=win===0?a:b;wEl.classList.add("pick");});
  later(1300+6*330+900,finish);
}
(function(){
  
  VIEW.layer("newGame",{id:"toss:53",order:100,file:"legacy/toss.js",note:""},_ng=>function(pk,ok){const forced=!!(window.NG_FORCE&&window.NG_FORCE.first);
    const _sm=showMulligan; let r;
    showMulligan=function(){showMulligan=_sm;if(G)G.forcedFirst=forced;showToss();};
    try{r=_ng.apply(this,arguments);}finally{if(showMulligan!==_sm&&!G)showMulligan=_sm;}
    return r;});
  const css=`
.tossarea{position:relative;height:230px;margin:14px auto;max-width:560px}
.tossbf{position:absolute;top:10px;width:250px;height:180px;perspective:900px;transition:left .3s cubic-bezier(.4,0,.2,1),transform .35s}
#tb0{left:10px}#tb1{left:300px}
.tossarea.sw #tb0{left:300px}.tossarea.sw #tb1{left:10px}
.tbin{position:relative;width:100%;height:100%;transition:transform .5s;transform-style:preserve-3d}
.tossbf.flip .tbin{transform:rotateY(180deg)}
.tbface,.tbback{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border:2px solid var(--line);box-shadow:0 10px 26px rgba(0,0,0,.55)}
.tbface{background:linear-gradient(180deg,#1f1a3d,#141a2e);display:flex;flex-direction:column;justify-content:flex-end;padding:10px}
.tbface img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tbface b,.tbface span{position:relative;text-shadow:0 2px 6px #000}.tbface b{font-family:var(--display);font-size:16px}.tbface span{font-size:12px;color:#d8d4e4}
.tossbf.me .tbface{border-color:var(--gold)}.tossbf.op .tbface{border-color:#c0703f}
.tbback{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#2c2458 0 10px,#1c1838 10px 20px);display:grid;place-items:center}
.tbback span{font:700 22px var(--display);color:#b9a8ff;letter-spacing:.08em}
.tossbf.pick{transform:translateY(-14px) scale(1.05)}
.tossbf.won{transform:translateY(-10px) scale(1.08);z-index:2}.tossbf.won .tbface{box-shadow:0 0 0 3px var(--gold),0 0 40px rgba(216,178,90,.6)}
.tossbf.lost{opacity:.4;transform:scale(.94)}
.tossres{min-height:96px;text-align:center}.tossres .b3row{justify-content:center}
.tossfoot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px}
@media (max-width:620px){.tossarea{height:330px}.tossbf{width:220px;height:150px;left:50%!important;margin-left:-110px}#tb0{top:0}#tb1{top:170px}.tossarea.sw #tb0{top:170px}.tossarea.sw #tb1{top:0}.tossbf{transition:top .3s cubic-bezier(.4,0,.2,1),transform .35s}}
`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
