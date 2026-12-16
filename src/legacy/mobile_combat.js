// =====================================================================
// Mobile : combat en « Arène cinéma » (plein écran pendant un combat)
// =====================================================================
(function(){
  const mob=()=>matchMedia("(max-width:760px)").matches;
  const E_=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let host=null,pill=null,minFor=null,awayFor=null,lastKey=null,lastSnap=null,endT=0;
  const css=document.createElement("style");css.textContent=`
#mcb{position:fixed;inset:0;z-index:40;display:none;flex-direction:column;color:#f1e7cf;overflow:hidden;overflow:clip;background-color:#0b0811;
  background-image:linear-gradient(180deg,#07060ae6,#07060a80 30%,#07060a80 62%,#07060a 94%),radial-gradient(80% 40% at 50% 47%,#5b2a8a99,transparent 70%),linear-gradient(160deg,#3b2a5c,#140d22 50%,#2a0f18)}
#mcb.on{display:flex}
#mcb .mcbg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.18;filter:blur(3px) saturate(1.2);z-index:-1;-webkit-mask-image:linear-gradient(180deg,#000 0,#000 45%,transparent 75%);mask-image:linear-gradient(180deg,#000 0,#000 45%,transparent 75%)}
#mcb .mch{text-align:center;padding:10px 54px 0;position:relative}
#mcb .mck{font-size:10px;letter-spacing:.3em;color:#ff8a80;font-weight:800}
#mcb .mct{font:700 21px "Cinzel",Georgia,serif;color:#f0cf7a;text-shadow:0 2px 10px #000;line-height:1.15}
#mcb .mcs{font-size:11px;opacity:.8;margin-top:2px;line-height:1.3}
#mcb .mcres{position:absolute;right:10px;top:10px;font-size:10px;line-height:1.25;text-align:right;padding:4px 9px;border-radius:10px;background:#ffffff14;border:1px solid #ffffff2a}
#mcb .mcwho{position:absolute;left:10px;top:12px;font-size:10px;opacity:.75;max-width:70px;text-align:left;line-height:1.2}
#mcb .mcl{display:flex;justify-content:center;gap:10px;padding:10px 8px 0;flex-wrap:nowrap;min-height:0}
#mcb .mcu{position:relative;flex:0 1 104px;min-width:62px;transition:transform .35s cubic-bezier(.2,.8,.3,1),opacity .4s,filter .4s}
#mcb .mcl.o .mcu:nth-child(odd){transform:rotate(-3deg)}#mcb .mcl.o .mcu:nth-child(even){transform:rotate(3deg) translateY(4px)}
#mcb .mcl.p .mcu:nth-child(odd){transform:rotate(3deg) translateY(4px)}#mcb .mcl.p .mcu:nth-child(even){transform:rotate(-3deg)}
#mcb .mcc{position:relative;aspect-ratio:744/1039;border-radius:8px;overflow:hidden;background:#222;box-shadow:0 8px 18px #000b,0 0 0 1.5px #d9b45f88}
#mcb .mcc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#mcb .mcc .nm{position:absolute;left:0;right:0;bottom:0;padding:16px 5px 4px;font-size:9.5px;font-weight:800;line-height:1.05;background:linear-gradient(transparent,#000e)}
#mcb .mcc .mt{position:absolute;right:4px;bottom:3px;font:900 18px Georgia,serif;color:#fff;text-shadow:0 1px 4px #000}
#mcb .mcc .st{position:absolute;left:4px;top:4px;font-size:9px;font-weight:800;padding:2px 5px;border-radius:6px;background:#2a5fa8;color:#fff}
#mcb .mcu.ex .mcc img{filter:grayscale(.4) brightness(.8)}
#mcb .mchp{margin-top:6px;height:7px;border-radius:4px;background:#000a;overflow:hidden;box-shadow:inset 0 0 0 1px #ffffff22}
#mcb .mchp i{display:block;height:100%;background:linear-gradient(90deg,#7fd88f,#3fae5a)}
#mcb .mcu.dies .mchp i{background:linear-gradient(90deg,#ff8a80,#e2554f)}
#mcb .mcskull{position:absolute;top:30%;left:50%;transform:translateX(-50%);width:40px;height:40px;border-radius:50%;background:#000c;border:2px solid #e2554f;display:grid;place-items:center;font-size:20px;box-shadow:0 0 18px #e2554f;pointer-events:none}
#mcb .mcu.tgt .mcc{box-shadow:0 0 0 3px #ff6a55,0 0 22px #ff6a55}
#mcb .mcu.tgt{animation:mcpulse 1s ease-in-out infinite}
@keyframes mcpulse{50%{filter:brightness(1.25)}}
#mcb .mcmid{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:12px;position:relative}
#mcb .mcmid::before{content:"";position:absolute;left:-10%;right:-10%;top:50%;height:2px;background:linear-gradient(90deg,transparent,#ff6a55,transparent);box-shadow:0 0 20px #ff3b2f;z-index:-1}
#mcb .mcpw{text-align:center;min-width:70px}#mcb .mcpw b{display:block;font:900 46px Georgia,serif;line-height:1;text-shadow:0 4px 18px #000}
#mcb .mcpw span{font-size:9.5px;letter-spacing:.14em;opacity:.85}
#mcb .mcpw.o b{color:#ff8a80}#mcb .mcpw.p b{color:#f0cf7a}
#mcb .mcsw{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:26px;background:radial-gradient(#3a1a10,#0b0806);border:2px solid #f0cf7a;box-shadow:0 0 30px #ff6a5588,0 0 0 6px #f0cf7a22;animation:mcsw 1.6s ease-in-out infinite}
@keyframes mcsw{50%{transform:scale(1.07);box-shadow:0 0 40px #ff6a55aa,0 0 0 8px #f0cf7a22}}
#mcb .mcpred{margin:10px 18px 0;text-align:center;font-size:11.5px;padding:7px 10px;border-radius:10px;background:#000a;border:1px solid #ffffff22;line-height:1.35}
#mcb .mcpred b{color:#7fd88f}#mcb .mcpred em{color:#ff8a80;font-style:normal;font-weight:700}
#mcb .mcsp{flex:1 1 auto;min-height:6px}
#mcb .mcfan{position:relative;height:124px;margin-bottom:8px}
#mcb .mcfan .mch2{position:absolute;bottom:14px;left:50%;width:70px;aspect-ratio:744/1039;border-radius:7px;overflow:hidden;transform-origin:50% 150%;box-shadow:0 6px 14px #000c,0 0 0 1px #d9b45f55;background:#222;transition:transform .15s}
#mcb .mcfan .mch2 img{width:100%;height:100%;object-fit:cover;display:block}
#mcb .mcfan .mch2.no{filter:brightness(.42) saturate(.6)}
#mcb .mcfan .mch2.ok{box-shadow:0 0 0 2px #f0cf7a,0 0 16px #f0cf7aaa}
#mcb .mcfan .mch2:active{z-index:9}
#mcb .mcfan .empty{position:absolute;inset:auto 0 40px;text-align:center;font-size:11px;opacity:.6}
#mcb .mctip{text-align:center;font-size:10.5px;opacity:.75;margin:0 12px 6px}
#mcb .mcbar{display:flex;gap:8px;padding:0 10px 12px}
#mcb .mcbar button{border:0;border-radius:12px;font:800 14px Manrope,system-ui,sans-serif;padding:13px 10px}
#mcb .mcbar .gh{flex:.6;background:#ffffff12;color:#f1e7cf;border:1px solid #ffffff26}
#mcb .mcbar .go{flex:1;background:linear-gradient(180deg,#f0cf7a,#c99a3a);color:#1a1206;box-shadow:0 0 18px #e9c46a55}
#mcb .mcbar .go:disabled{filter:grayscale(.7) brightness(.6);box-shadow:none}
#mcb .mcchoose{margin:8px 14px 0;padding:8px 10px;border-radius:10px;background:#2a1620;border:1px solid #ff6a55;font-size:12px;text-align:center}
#mcb .mcout{margin:6px 14px 0;padding:6px 8px 8px;border-radius:10px;background:#1d1a2e;border:1px dashed #ff6a55}
#mcb .mcoutt{font-size:11px;color:#ffc9bf;text-align:center;margin-bottom:5px}
#mcb .mcoutl{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
#mcb .mcow{display:flex;flex-direction:column;align-items:center;gap:2px}#mcb .mcow>span{font-size:9.5px;opacity:.8}
#mcb .mcow .mcu{transform:scale(.82);transform-origin:top center;margin-bottom:-14%}
#mcb .mcchoose button{margin-left:6px;border:0;border-radius:8px;padding:4px 8px;background:#ffffff1a;color:#fff;font-weight:700}
#mcb .mcend{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.7);opacity:0;padding:14px 22px;border-radius:16px;background:#000d;border:2px solid #f0cf7a;font:800 18px Manrope,system-ui;text-align:center;transition:all .3s;pointer-events:none;white-space:nowrap}
#mcb.ending .mcend{opacity:1;transform:translate(-50%,-50%) scale(1)}

#mcb.clash .mcl.o .mcu{transform:translateY(26px)!important}
#mcb.clash .mcl.p .mcu{transform:translateY(-26px)!important}
#mcb.clash .mcsw{transform:scale(1.25)}
#mcb.strike .mcl .mcu{animation:mclunge .62s cubic-bezier(.5,0,.3,1) forwards}
@keyframes mclunge{0%{translate:0 0}25%{translate:0 calc(var(--ly)*-.18);scale:.96}48%{translate:0 var(--ly);scale:1.1}60%{translate:0 calc(var(--ly)*.82);scale:1.04}100%{translate:0 0;scale:1}}
#mcb.impact{animation:mcshake .38s linear}
#mcb.strike .mcskull{display:none}
@keyframes mcshake{10%{transform:translate(-7px,3px)}25%{transform:translate(6px,-4px)}40%{transform:translate(-5px,-2px)}55%{transform:translate(4px,4px)}70%{transform:translate(-3px,1px)}85%{transform:translate(2px,-1px)}100%{transform:none}}
#mcb .mcflash{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 47%,#fff 0,#ffd27a88 18%,transparent 55%);animation:mcflash .45s ease-out forwards;z-index:5}
@keyframes mcflash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
#mcb .mcspark{position:fixed;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:radial-gradient(#fff,#ffb347 60%,transparent);box-shadow:0 0 10px #ff9a3c;pointer-events:none;z-index:6;animation:mcspark .55s ease-out forwards}
@keyframes mcspark{0%{transform:translate(0,0) scale(1.2);opacity:1}100%{transform:translate(var(--sx),var(--sy)) scale(.2);opacity:0}}
#mcb .mcu.hit .mcc{animation:mchit .4s ease-out}
@keyframes mchit{0%{filter:brightness(3) saturate(0)}100%{filter:none}}
#mcb .mcdmg{position:absolute;left:50%;top:36%;transform:translateX(-50%);font:900 34px Georgia,serif;color:#ff5a4a;text-shadow:0 0 8px #000,0 2px 0 #000,0 0 16px #ff3b2f;pointer-events:none;z-index:4;animation:mcdmg 1.1s ease-out forwards}
@keyframes mcdmg{0%{opacity:0;transform:translate(-50%,10px) scale(.5)}20%{opacity:1;transform:translate(-50%,-6px) scale(1.25)}100%{opacity:0;transform:translate(-50%,-46px) scale(1)}}
#mcb.ending .mcu.dead{animation:mcdie .6s ease-in forwards!important}
@keyframes mcdie{0%{filter:brightness(2.4) saturate(0);opacity:1}100%{filter:brightness(3) saturate(0) blur(3px);opacity:0;scale:.55;rotate:14deg}}
#mcb .mchid{display:flex;flex-direction:column;gap:6px;padding:0 12px 6px}
#mcb .mchb{display:flex;align-items:center;gap:10px;text-align:left;border:1px dashed #a78bfa;background:#2a1f45e6;color:#f1e7cf;border-radius:12px;padding:6px 10px 6px 6px;font:inherit}
#mcb .mchb img{width:38px;aspect-ratio:744/1039;object-fit:cover;border-radius:5px;box-shadow:0 0 0 1px #a78bfa}
#mcb .mchb span{display:flex;flex-direction:column;line-height:1.2;min-width:0}#mcb .mchb b{font-size:13px}#mcb .mchb small{font-size:10px;opacity:.75}
#mcb .mchb em{font-style:normal;font-weight:800;font-size:12px;color:#f0cf7a;margin-top:2px}
#mcb .mchb.ok{border-style:solid;border-color:#f0cf7a;box-shadow:0 0 14px #f0cf7a66}
#mcb .mchb.no{opacity:.55}#mcb .mchb.no em{color:#aaa}
#mcpill{position:fixed;left:50%;bottom:78px;transform:translateX(-50%);z-index:41;display:none;border:0;border-radius:999px;padding:10px 16px;font:800 13px Manrope,system-ui;background:linear-gradient(180deg,#ff8a6a,#e2554f);color:#fff;box-shadow:0 6px 20px #000a,0 0 18px #e2554f88}
#mcpill.on{display:block}
body.mcbon .toast{z-index:70!important}
body.mcbon #sndbtn{display:none!important}
#mcb.ending .mcpred,#mcb.ending .mctip{visibility:hidden}`;
  document.head.appendChild(css);
  function ensure(){if(host)return;host=document.createElement("div");host.id="mcb";document.body.appendChild(host);
    pill=document.createElement("button");pill.id="mcpill";pill.textContent="⚔ Retour au combat";pill.onclick=()=>{minFor=null;draw();};document.body.appendChild(pill);
    host.addEventListener("click",onClick);}
  const combatKey=()=>G&&G.combat?G.combat.b+":"+G.combat.att+":"+G.turnNo:null;
  const inGuide=()=>G&&(G.cbdemo||G.tuto||G.lesson||(typeof TUL!=="undefined"&&TUL));
  function predict(att,def,atk){
    const sum=(l,isA)=>l.reduce((s,u)=>s+(u.stun?0:might(u,isA)),0);
    const deaths=new Set(),dm={};
    const hit=(dmg,list,isA)=>{const mf=u=>Math.max(1,might(u,isA));let L=list;try{L=sortForDamage(list,mf);}catch(e){}
      for(const t of L){if(dmg<=0)break;const need=Math.max(0,mf(t)-(t.dmg||0));if(dmg>=need){deaths.add(t.uid);}const d=Math.min(need,dmg);dm[t.uid]=d;dmg-=d;}
      if(dmg>0&&L.length){const l=L[L.length-1];dm[l.uid]=(dm[l.uid]||0)+dmg;}};
    const a=sum(att,true),d=sum(def,false);hit(a,def,false);hit(d,att,true);
    const aAlive=att.filter(u=>!deaths.has(u.uid)).length,dAlive=def.filter(u=>!deaths.has(u.uid)).length;
    return {a,d,deaths,aAlive,dAlive,dm};}
  function unitBox(u,isA,pr,side){
    const img=cardImg(u.k)||"";const m=might(u,isA);const dies=pr.deaths.has(u.uid);
    const tg=G.choose&&G.choose.kind==="unit"&&(()=>{try{return G.choose.filter(u);}catch(e){return false;}})();
    const life=Math.max(0,Math.min(100,100-((u.dmg||0)/Math.max(1,m))*100));
    return `<div class="mcu ${u.ready?"":"ex"} ${dies?"dies":""} ${tg?"tgt":""}" data-mcu="${u.uid}">
      <div class="mcc">${img?`<img src="${E_(img)}" alt="" draggable="false">`:""}${u.stun?`<span class="st">Étourdie</span>`:""}<div class="nm">${E_(nm(u.k))}</div><div class="mt">${m}</div></div>
      ${dies?`<div class="mcskull">💀</div>`:""}</div>`;}
  function draw(){
    ensure();
    // Écran de combat plein écran retiré (décembre 2026) : sur téléphone, le combat se joue sur le plateau avec les mêmes animations que sur ordinateur (combat-fx.js).
    const show=false&&mob()&&G&&G.combat&&!G.over&&!inGuide()&&!(typeof SIM!=="undefined"&&SIM);
    const key=combatKey();
    if(!show){
      if(host.classList.contains("on")&&lastKey&&!G.combat&&Date.now()>endT&&lastSnap){endAnim();return;}
      if(Date.now()>endT){host.classList.remove("on","ending","clash");document.body.classList.remove("mcbon");}
      pill.classList.remove("on");return;}
    if(key!==lastKey){lastKey=key;minFor=null;}
    // une cible à choisir hors de ce champ : on laisse la main au plateau
    // les cibles hors de ce champ (base, autre champ) sont proposées directement ici
    let tgOut=false;
    if(G.choose&&G.choose.kind==="bf")tgOut=true;
    const away=!!G.choose&&awayFor===G.choose;const hidden=minFor===key||tgOut||G.pay||away;
    host.classList.toggle("on",!hidden);document.body.classList.toggle("mcbon",!hidden);pill.classList.toggle("on",!!hidden&&!G.pay&&!tgOut&&!away);
    if(hidden)return;
    const bf=G.bfs[G.combat.b],{att,def}=combatSides(G.combat.b),pA=G.combat.att==="P";
    const mine=pA?att:def,theirs=pA?def:att;
    const pr=predict(att,def,G.combat.att);
    const myPow=pA?pr.a:pr.d,opPow=pA?pr.d:pr.a;
    const S=G.P,pool=S.pool||{},en=(S.runes||[]).filter(r=>r.ready).length+(pool.e||0),pw=["F","Ca","M","B","Ch","Or","X","L","A"].reduce((a,d)=>a+(pool[d]||0),0);
    // prédiction
    const iWin=pA?(pr.dAlive===0&&pr.aAlive>0):(pr.dAlive>0&&pr.aAlive===0),both=pr.aAlive>0&&pr.dAlive>0;
    const dead=[...att,...def].filter(u=>pr.deaths.has(u.uid));
    const dl=dead.length?" · "+dead.map(u=>`<em>${E_(nm(u.k).split(",")[0])} ${u.owner==="P"?"(à toi) ":""}meurt</em>`).join(" · "):"";
    const res=both?`personne ne gagne : ${pA?"tes unités reviennent en base":"tu gardes le champ"}`:iWin?`<b>tu gagnes le combat</b>${pA?` · tu conquiers ${E_(bf.name)}`:` · tu gardes ${E_(bf.name)}`}`:`<em>tu perds le combat</em>${pA?"":` · l'adversaire prend ${E_(bf.name)}`}`;
    let bfimg="";try{bfimg=(typeof BF_IMG!=="undefined"&&BF_IMG[bf.key]&&imgURL(BF_IMG[bf.key]))||"";}catch(e){}
    let outs=[];if(G.choose&&G.choose.kind==="unit"){try{outs=allUnits().filter(u=>G.choose.filter(u)&&bfOf(u)!==G.combat.b);}catch(e){}}
    const where=u=>{const b=bfOf(u);return b<0?(u.owner==="P"?"Ta base":"Base adverse"):(G.bfs[b]?G.bfs[b].name:"");};
    const outHTML=outs.length?`<div class="mcout"><div class="mcoutt">Ou choisis une unité hors de ce combat :</div><div class="mcoutl">${outs.map(u=>`<div class="mcow">${unitBox(u,false,{deaths:new Set()})}<span>${E_(where(u))}</span></div>`).join("")}</div></div>`:"";
    const ch=G.choose?`<div class="mcchoose">${E_(G.choose.prompt||"Choisis une cible")}${G.choose.optional?`<button data-mcx="cancel">${G.choose.skip||"Annuler"}</button>`:""}</div>${outHTML}`:"";
    const hand=[...document.querySelectorAll("#hand [data-h]")];const n=hand.length;
    const fan=n?hand.map((el,i)=>{const k=G.P.hand[+el.dataset.h];const img=k&&cardImg(k);const mid=(n-1)/2,o=i-mid,sp=Math.min(52,(rbViewport.w-140)/Math.max(1,n-1));
      return `<div class="mch2 ${el.classList.contains("ok")?"ok":"no"}" data-mch="${el.dataset.h}" style="transform:translateX(-50%) translateX(${(o*sp).toFixed(0)}px) translateY(${(Math.min(16,Math.abs(o)*Math.abs(o)*2)).toFixed(0)}px) rotate(${(o*Math.min(6,30/Math.max(1,n))).toFixed(1)}deg);z-index:${i+1}">${img?`<img src="${E_(img)}" alt="${E_(nm(k))}" draggable="false">`:`<div style="padding:6px;font-size:10px">${E_(nm(k))}</div>`}</div>`;}).join(""):`<div class="empty">Main vide</div>`;
    const rb=$("resolve");
    let hidHTML="";try{const hs=G.bfs.map((bf,i)=>bf.hidden&&bf.hidden.owner==="P"?i:-1).filter(i=>i>=0);
      if(hs.length)hidHTML=`<div class="mchid">${hs.map(i=>{const h=G.bfs[i].hidden,ok=typeof canFlip!=="function"||canFlip(G.bfs[i],"P");const im=cardImg(h.k);
        return `<button class="mchb ${ok?"ok":"no"}" data-mchid="${i}">${im?`<img src="${E_(im)}" alt="">`:""}<span><b>${E_(nm(h.k))}</b><small>Carte cachée · ${E_(G.bfs[i].name)}</small><em>${ok?"Jouer (0 énergie)":"Posée ce tour : pas encore"}</em></span></button>`;}).join("")}</div>`;}catch(e){}
    const html=`
      <div class="mch"><div class="mcwho">${pA?"Tu attaques":"Tu défends"}</div><div class="mcres" title="Ce que tu peux encore dépenser"><b>${en}</b> énergie<br><b>${pw}</b> puissance</div><div class="mck">COMBAT</div><div class="mct">${E_(bf.name)}</div><div class="mcs">${E_(bf.eff||"")}</div></div>
      ${ch}
      <div class="mcl o">${theirs.map(u=>unitBox(u,u.owner===G.combat.att,pr)).join("")||'<div class="mcs">Aucune unité adverse</div>'}</div>
      <div class="mcmid"><div class="mcpw o"><b>${opPow}</b><span>ADVERSAIRE</span></div><div class="mcsw">⚔</div><div class="mcpw p"><b>${myPow}</b><span>TOI</span></div></div>
      <div class="mcpred">Si personne ne réagit : ${res}${dl}</div>
      <div class="mcl p">${mine.map(u=>unitBox(u,u.owner===G.combat.att,pr)).join("")}</div>
      <div class="mcsp"></div>
      <div class="mctip">${G.combat.aiActs?`L'adversaire a réagi ${G.combat.aiActs} fois : tu peux répondre.`:"Touche une carte dorée pour réagir."}</div>
      ${hidHTML}<div class="mcfan">${fan}</div>
      <div class="mcbar"><button class="gh" data-mcx="min">Plateau</button><button class="go" data-mcx="pass" ${!rb||rb.disabled?"disabled":""}>Passer · résoudre</button></div>
      <div class="mcend"></div>`;
    // Ne reconstruire le panneau que si son contenu a changé (sinon le navigateur refait tout le panneau
    // à chaque dessin, et la position de défilement repart en haut).
    if(html!==host.__html||!host.firstChild){host.innerHTML=html;host.__html=html;host.scrollLeft=0;host.scrollTop=0;}
    lastSnap={pA,att:att.map(u=>u.uid),def:def.map(u=>u.uid),b:G.combat.b,dm:pr.dm};
  }
  function endAnim(){
    host.__html=null; // l'animation de fin modifie le panneau : le prochain combat le reconstruit
    const s=lastSnap;lastSnap=null;lastKey=null;if(!s){host.classList.remove("on");return;}
    endT=Date.now()+2300;
    const alive=new Set(allUnits().map(u=>u.uid));
    host.querySelectorAll(".mcbar button,.mcfan,.mctip,.mcpred").forEach(b=>b.style.visibility="hidden");
    // distance jusqu'au centre pour l'élan
    const sw=host.querySelector(".mcsw"),cy=sw?sw.getBoundingClientRect().top+sw.offsetHeight/2:innerHeight/2;
    host.querySelectorAll(".mcl .mcu").forEach(el=>{const r=el.getBoundingClientRect();const mid=r.top+r.height/2;el.style.setProperty("--ly",((cy-mid)*.62).toFixed(0)+"px");});
    host.classList.add("strike");
    setTimeout(()=>{ // impact
      host.classList.add("impact");
      const fl=document.createElement("div");fl.className="mcflash";host.appendChild(fl);
      if(sw){const r=sw.getBoundingClientRect(),cx=r.left+r.width/2;for(let i=0;i<14;i++){const sp=document.createElement("i");sp.className="mcspark";const ang=Math.random()*Math.PI*2,dist=60+Math.random()*90;
        sp.style.cssText=`left:${cx}px;top:${cy}px;--sx:${(Math.cos(ang)*dist).toFixed(0)}px;--sy:${(Math.sin(ang)*dist).toFixed(0)}px;animation-delay:${(Math.random()*60).toFixed(0)}ms`;host.appendChild(sp);}}
      host.querySelectorAll("[data-mcu]").forEach(el=>{const d=s.dm&&s.dm[el.dataset.mcu];if(!d)return;const f=document.createElement("b");f.className="mcdmg";f.textContent="-"+d;el.appendChild(f);el.classList.add("hit");});
      try{if(typeof SND!=="undefined")SND.play("clash");}catch(e){}
      if(navigator.vibrate)try{navigator.vibrate([30,30,50]);}catch(e){}
    },260);
    setTimeout(()=>{ // morts + résultat
      host.querySelectorAll("[data-mcu]").forEach(el=>{if(!alive.has(+el.dataset.mcu))el.classList.add("dead");});
      const aA=s.att.some(id=>alive.has(id)),dA=s.def.some(id=>alive.has(id));
      const win=s.pA?(aA&&!dA):(dA&&!aA);const both=aA&&dA;
      const e=host.querySelector(".mcend");if(e){e.textContent=both?"Personne ne l'emporte":win?(s.pA?"Champ conquis !":"Défense réussie !"):(s.pA?"Attaque repoussée":"Champ perdu");e.style.borderColor=win?"#7fd88f":both?"#f0cf7a":"#e2554f";}
      host.classList.add("ending");
    },900);
    setTimeout(()=>{if(G&&G.combat)return;host.classList.remove("on","ending","clash","strike","impact");host.querySelectorAll(".mcflash,.mcspark").forEach(x=>x.remove());document.body.classList.remove("mcbon");},2300);}
  function onClick(e){
    const t=e.target.closest("[data-mcx],[data-mch],[data-mcu],[data-mchid]");if(!t)return;
    if(t.dataset.mcx==="min"){minFor=combatKey();draw();return;}
    if(t.dataset.mcx==="away"){awayFor=G.choose;draw();return;}
    if(t.dataset.mcx==="cancel"){const c=$("tgtcancel");if(c)c.click();return;}
    if(t.dataset.mcx==="pass"){const r=$("resolve");if(r&&!r.disabled){r.click();}return;}
    if(t.dataset.mchid!=null){if(typeof clickHidden==="function")clickHidden(+t.dataset.mchid);return;}
    if(t.dataset.mch!=null){const o=document.querySelector(`#hand [data-h="${t.dataset.mch}"]`);if(o)o.click();return;}
    if(t.dataset.mcu!=null){const o=document.querySelector(`.unit[data-u="${t.dataset.mcu}"]`);if(o)o.click();else if(G.choose&&typeof clickUnit==="function")clickUnit(+t.dataset.mcu);return;}
  }
  
  VIEW.layer("render",{id:"mobile_combat:211",order:330,file:"legacy/mobile_combat.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{if(!(typeof SIM!=="undefined"&&SIM))draw();}catch(e){console.warn(e);}return r;});
  addEventListener("resize",()=>{try{draw();}catch(e){}});
})();
