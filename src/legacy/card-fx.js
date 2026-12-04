// Cartes jouées plus lisibles :
//  - début de combat : seul le champ en combat s'allume, avec une étiquette « COMBAT » (rien n'est caché) ;
//  - une carte jouée sort de la main de son joueur et « claque » au centre (réactions, sorts, cartes cachées révélées) ;
//    elle reste visible un instant (plus court pour tes propres cartes) ; un appui la fait passer ;
//  - flèche de ciblage puis effet sur chaque unité touchée, choisi d'après ce qui a changé :
//    dégâts = rayon qui brûle, étourdie = éclair, bonus de Might = lueur dorée, bouclier = bulle, soin = étincelles vertes.
// Couleur selon le domaine de la carte. Suit la vitesse du bot et le réglage Animations ; rien pendant les simulations du bot.
(function(){
  const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sim=()=>(typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH);
  const mode=()=>typeof ANIM!=="undefined"?ANIM:"full";
  const on=()=>mode()!=="off"&&!sim()&&!!G&&!document.body.classList.contains("athome");
  const full=()=>mode()==="full"&&!reduced();
  const SLOW=1.45; // animations ralenties (retour de Timo : trop rapides)
  const sfx=k=>{try{if(typeof SND!=="undefined")SND.play(k);}catch(e){}};
  const baseSpeed=()=>{try{if(G&&G.active==="O"&&!(typeof NET!=="undefined"&&NET.on))return ({1:1,2:.7,4:.45})[APP_RUNTIME.preferences.botSpeed()]||1;}catch(e){}return 1;};
  const speed=()=>SLOW*baseSpeed();
  const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const DOMC={F:"--fury",M:"--mind",Ca:"--calm",Ch:"--chaos",Or:"--order",B:"--body"};
  const domColor=k=>{const c=C[k]||{};const d=String(c.dom||"").split(/\s+/).find(x=>DOMC[x]);const v=d?getComputedStyle(document.body).getPropertyValue(DOMC[d]).trim():"";return v||getComputedStyle(document.body).getPropertyValue("--gold").trim()||"#d9b45f";};

  const st=document.createElement("style");st.id="rb-card-fx";st.textContent=`
/* début de combat : variante « champ allumé » */
#bfs .bf.combat{box-shadow:0 0 0 2px var(--gold,#d9b45f),0 0 26px color-mix(in srgb,var(--gold,#d9b45f) 45%,transparent)!important}
#bfs .bf.combat::after{content:"COMBAT";position:absolute;top:0;right:0;z-index:4;padding:3px 10px 4px;border-radius:0 10px 0 10px;background:var(--gold,#d9b45f);color:#1d1606;font:800 11px/1.2 var(--body-font,system-ui);letter-spacing:.16em;pointer-events:none;animation:rbcTag 1.6s ease-in-out infinite alternate}
@keyframes rbcTag{to{filter:brightness(1.25)}}
body.th-neon #bfs .bf.combat::after{color:#060716}
/* carte qui claque au centre */
.rbc-stage{position:fixed;inset:0;z-index:42;pointer-events:none}
.rbc-stage.skip{pointer-events:auto;cursor:pointer}
.rbc-card{position:fixed;left:50%;top:44%;width:min(230px,52vw);aspect-ratio:744/1039;margin:0;transform:translate(-50%,-50%);border-radius:14px;overflow:visible;will-change:transform,opacity}
.rbc-card img{width:100%;height:100%;object-fit:cover;border-radius:14px;box-shadow:0 0 0 2px var(--rbc,#d9b45f),0 18px 50px rgba(0,0,0,.7),0 0 40px color-mix(in srgb,var(--rbc,#d9b45f) 55%,transparent)}
.rbc-card .rbc-fb{width:100%;height:100%;border-radius:14px;display:grid;place-items:center;padding:14px;text-align:center;background:#171a27;color:#fff;font:700 16px/1.3 var(--display);box-shadow:0 0 0 2px var(--rbc,#d9b45f)}
.rbc-stamp{position:absolute;left:50%;top:-16px;transform:translateX(-50%) rotate(-4deg);padding:5px 14px;border-radius:8px;background:var(--rbc,#d9b45f);color:#120d05;font:800 13px/1 var(--body-font,system-ui);letter-spacing:.18em;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.5)}
.rbc-who{position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);white-space:nowrap;font:700 13px/1 var(--body-font,system-ui);color:#fff;text-shadow:0 2px 6px #000}
.rbc-ring{position:fixed;left:50%;top:44%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid var(--rbc,#d9b45f);pointer-events:none;animation:rbcRing .55s ease-out forwards}
@keyframes rbcRing{to{transform:scale(9);opacity:0;border-width:1px}}
/* flèche de ciblage */
.rbc-svg{position:fixed;inset:0;width:100vw;height:100vh;z-index:41;pointer-events:none;overflow:visible}
.rbc-svg path{fill:none;stroke:var(--rbc,#d9b45f);stroke-width:4;stroke-linecap:round;filter:drop-shadow(0 0 6px var(--rbc,#d9b45f))}
.rbc-svg circle{fill:var(--rbc,#d9b45f)}
/* effets */
.rbc-beam{position:fixed;height:8px;margin-top:-4px;transform-origin:0 50%;border-radius:4px;pointer-events:none;z-index:41;background:linear-gradient(90deg,transparent,#fff 30%,var(--rbc) 70%,#fff);box-shadow:0 0 18px var(--rbc),0 0 36px var(--rbc);animation:rbcBeam .5s ease-out forwards}
@keyframes rbcBeam{0%{transform:rotate(var(--a)) scaleX(0);opacity:1}40%{transform:rotate(var(--a)) scaleX(1);opacity:1}100%{transform:rotate(var(--a)) scaleX(1);opacity:0;height:2px}}
.rbc-burn{position:fixed;pointer-events:none;z-index:40;border-radius:10px;background:radial-gradient(circle at 50% 55%,rgba(255,120,40,.65),rgba(120,30,0,.45) 45%,transparent 70%);mix-blend-mode:screen;animation:rbcBurn 1.4s ease-out forwards}
@keyframes rbcBurn{0%{opacity:0}15%{opacity:1}100%{opacity:0}}
.rbc-ember{position:fixed;width:5px;height:5px;border-radius:50%;background:#ffb347;box-shadow:0 0 8px #ff7a1a;pointer-events:none;z-index:41;animation:rbcEmber 1s ease-out forwards}
@keyframes rbcEmber{to{transform:translate(var(--dx),var(--dy));opacity:0}}
.rbc-bolt{position:fixed;pointer-events:none;z-index:41;overflow:visible}
.rbc-bolt path{fill:none;stroke:#fff;stroke-width:4;stroke-linejoin:round;filter:drop-shadow(0 0 6px #9fd8ff) drop-shadow(0 0 14px #5aa8ff);animation:rbcBolt .5s steps(1) forwards}
@keyframes rbcBolt{0%,40%,70%{opacity:1}20%,55%{opacity:.2}100%{opacity:0}}
.rbc-stars{position:fixed;pointer-events:none;z-index:41;width:56px;height:20px;margin:-10px 0 0 -28px;animation:rbcSpin 1.2s linear forwards}
.rbc-stars i{position:absolute;width:7px;height:7px;background:#ffe66b;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);box-shadow:0 0 6px #fff}
@keyframes rbcSpin{0%{transform:rotate(0);opacity:0}15%{opacity:1}100%{transform:rotate(360deg);opacity:0}}
.rbc-up{position:fixed;pointer-events:none;z-index:40;border-radius:10px;background:linear-gradient(0deg,color-mix(in srgb,var(--rbc) 70%,transparent),transparent 70%);animation:rbcUp .9s ease-out forwards}
@keyframes rbcUp{0%{opacity:0;transform:translateY(20%)}30%{opacity:1}100%{opacity:0;transform:translateY(-25%)}}
.rbc-down{position:fixed;pointer-events:none;z-index:40;border-radius:10px;background:linear-gradient(180deg,rgba(150,70,255,.75),rgba(40,10,80,.25) 60%,transparent);animation:rbcDown .9s ease-out forwards}
@keyframes rbcDown{0%{opacity:0;transform:translateY(-25%)}30%{opacity:1}100%{opacity:0;transform:translateY(20%)}}
.rbc-bubble{position:fixed;pointer-events:none;z-index:40;border-radius:50%;border:2px solid #9fe7ff;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.45),rgba(120,210,255,.18) 40%,rgba(120,210,255,.05) 70%);box-shadow:0 0 22px rgba(120,210,255,.6) inset,0 0 18px rgba(120,210,255,.5);animation:rbcBub 1.1s ease-out forwards}
@keyframes rbcBub{0%{transform:scale(.3);opacity:0}35%{transform:scale(1.05);opacity:1}70%{transform:scale(1);opacity:1}100%{opacity:0}}
.rbc-heal{position:fixed;width:6px;height:6px;border-radius:50%;background:#7dffb0;box-shadow:0 0 8px #3bff8f;pointer-events:none;z-index:41;animation:rbcEmber 1s ease-out forwards}
.unit.rbc-hit{animation:rbcHit .45s ease-out}
@keyframes rbcHit{0%{filter:brightness(2.4) saturate(.4)}30%{transform:translateX(-3px)}60%{transform:translateX(3px)}100%{filter:none;transform:none}}
.rbc-ring{animation-duration:.8s}.rbc-beam{animation-duration:.75s}.rbc-burn{animation-duration:2s}.rbc-ember,.rbc-heal{animation-duration:1.4s}
.rbc-bolt path{animation-duration:.75s}.rbc-stars{animation-duration:1.7s}.rbc-up,.rbc-down{animation-duration:1.3s}.rbc-bubble{animation-duration:1.6s}.unit.rbc-hit{animation-duration:.6s}
@media (max-width:700px){.rbc-card{top:40%;width:min(190px,50vw)}.rbc-ring{top:40%}}
`;document.head.appendChild(st);

  const layer=()=>document.body;
  const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
  function from(s){const el=s==="O"?document.querySelector(".ohand, #ohand, .arow.op .az.leg, .arow.op"):document.querySelector("#hand");
    if(el){const r=el.getBoundingClientRect();if(r.width)return center(r);}return {x:innerWidth/2,y:s==="O"?60:innerHeight-60};}
  const unitEl=uid=>document.querySelector(`.unit[data-u="${uid}"]`);

  // ---- la carte claque au centre
  async function reveal(s,k,label,long){
    const img=typeof cardImg==="function"?cardImg(k):"",col=domColor(k),o=from(s);
    const stage=document.createElement("div");stage.className="rbc-stage"+(long?" skip":"");
    stage.innerHTML=`<div class="rbc-card" style="--rbc:${col}">${img&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(img))?`<img src="${esc(img)}" alt="">`:`<div class="rbc-fb">${esc(nm(k))}</div>`}<span class="rbc-stamp">${esc(label)}</span><span class="rbc-who">${s==="P"?"Tu joues":"L'adversaire joue"} ${esc(nm(k))}</span></div>`;
    layer().appendChild(stage);const card=stage.firstElementChild;
    const r=card.getBoundingClientRect(),c=center(r),dx=o.x-c.x,dy=o.y-c.y;
    const f=full(),k2=speed();
    if(card.animate)card.animate([{transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.25) rotate(${s==="O"?-25:25}deg)`,opacity:.3},
      {transform:"translate(-50%,-50%) scale(1.18) rotate(-6deg)",opacity:1,offset:.62},{transform:"translate(-50%,-50%) scale(1) rotate(0)",opacity:1}],{duration:(f?420:260)*k2,easing:"cubic-bezier(.3,.9,.3,1.1)"});
    let skipped=false;const done=new Promise(res=>{stage.onclick=()=>{skipped=true;res();};setTimeout(res,((f?420:260)+(long?(f?900:600):(f?250:150)))*k2);});
    setTimeout(()=>{if(skipped||!stage.isConnected)return;if(f){const g=document.createElement("i");g.className="rbc-ring";g.style.setProperty("--rbc",col);stage.appendChild(g);
      try{if(typeof SND!=="undefined")SND.play("slam");}catch(e){}}},(f?380:220)*k2);
    await done;
    const end=card.animate?card.animate([{transform:"translate(-50%,-50%) scale(1)",opacity:1},{transform:"translate(-50%,-50%) scale(.35)",opacity:0}],{duration:200*k2,easing:"ease-in",fill:"forwards"}):null;
    await new Promise(r=>setTimeout(r,180*k2));stage.remove();
    return {x:c.x,y:c.y,col};
  }

  // ---- flèche de ciblage
  function arrow(p,q,col){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","rbc-svg");svg.style.setProperty("--rbc",col);
    const mx=(p.x+q.x)/2,my=Math.min(p.y,q.y)-60;const d=`M${p.x} ${p.y} Q${mx} ${my} ${q.x} ${q.y}`;
    svg.innerHTML=`<path d="${d}"/><circle cx="${q.x}" cy="${q.y}" r="7"/>`;layer().appendChild(svg);
    const path=svg.querySelector("path"),L=path.getTotalLength?path.getTotalLength():300;path.style.strokeDasharray=L;path.style.strokeDashoffset=L;
    if(path.animate)path.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:260*speed(),easing:"ease-out",fill:"forwards"});
    setTimeout(()=>svg.animate?svg.animate([{opacity:1},{opacity:0}],{duration:250,fill:"forwards"}):0,520*speed());setTimeout(()=>svg.remove(),820*speed());}

  // ---- effets
  function box(el,cls,extra){const r=el.getBoundingClientRect();const d=document.createElement("div");d.className=cls;d.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;${extra||""}`;layer().appendChild(d);return {d,r};}
  function particles(cls,p,n,spread,up){for(let i=0;i<n;i++){const e=document.createElement("i");e.className=cls;const a=Math.random()*Math.PI*2,r=Math.random()*spread;
    e.style.cssText=`left:${p.x+(Math.random()-.5)*30}px;top:${p.y+(Math.random()-.5)*30}px;--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r-(up||0)}px;animation-delay:${Math.random()*150}ms`;layer().appendChild(e);setTimeout(()=>e.remove(),1800);}}
  function fxDamage(o,el,col){sfx("beam");setTimeout(()=>sfx("burn"),260*speed());const r=el.getBoundingClientRect(),q=center(r),a=Math.atan2(q.y-o.y,q.x-o.x),len=Math.hypot(q.x-o.x,q.y-o.y);
    const b=document.createElement("div");b.className="rbc-beam";b.style.cssText=`left:${o.x}px;top:${o.y}px;width:${len}px;--a:${a}rad;--rbc:${col}`;layer().appendChild(b);setTimeout(()=>b.remove(),900);
    setTimeout(()=>{const {d}=box(el,"rbc-burn");setTimeout(()=>d.remove(),2100);particles("rbc-ember",q,16,60,40);el.classList.remove("rbc-hit");void el.offsetWidth;el.classList.add("rbc-hit");},200);}
  function fxStun(el){sfx("zap");const r=el.getBoundingClientRect(),q=center(r);const h=Math.min(260,r.top+r.height/2);
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","rbc-bolt");svg.style.cssText=`left:${q.x-40}px;top:${q.y-h}px;width:80px;height:${h}px`;svg.setAttribute("viewBox",`0 0 80 ${h}`);
    let pts=[[40,0]];for(let y=h/6;y<h;y+=h/6)pts.push([40+(Math.random()-.5)*44,y]);pts.push([40,h]);
    svg.innerHTML=`<path d="M${pts.map(p=>p.join(" ")).join(" L")}"/>`;layer().appendChild(svg);setTimeout(()=>svg.remove(),900);
    setTimeout(()=>{const s=document.createElement("div");s.className="rbc-stars";s.style.left=q.x+"px";s.style.top=(r.top+8)+"px";s.innerHTML="<i style='left:0;top:6px'></i><i style='left:24px;top:0'></i><i style='left:48px;top:6px'></i>";layer().appendChild(s);setTimeout(()=>s.remove(),1800);
      el.classList.remove("rbc-hit");void el.offsetWidth;el.classList.add("rbc-hit");},180);}
  function fxBuff(el,col){sfx("buff");const {d}=box(el,"rbc-up","--rbc:"+col);setTimeout(()=>d.remove(),1400);}
  function fxDebuff(el){sfx("debuff");const {d}=box(el,"rbc-down");setTimeout(()=>d.remove(),1400);el.classList.remove("rbc-hit");void el.offsetWidth;el.classList.add("rbc-hit");}
  function fxShield(el){sfx("shield");const r=el.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.15;const d=document.createElement("div");d.className="rbc-bubble";d.style.cssText=`left:${r.left+r.width/2-s/2}px;top:${r.top+r.height/2-s/2}px;width:${s}px;height:${s}px`;layer().appendChild(d);setTimeout(()=>d.remove(),1700);}
  function fxHeal(el){sfx("heal");const q=center(el.getBoundingClientRect());particles("rbc-heal",q,14,40,50);}

  function snap(){const m=new Map();try{allUnits().forEach(u=>m.set(u.uid,{dmg:u.dmg||0,stun:!!u.stun,m:might(u),sh:(u.tmp&&u.tmp.shield)||0}));}catch(e){}return m;}

  RULES.layer("playCard",{id:"card-fx:96",order:95,file:"legacy/card-fx.js",note:"Carte jouée au centre, flèche de ciblage et effets"},_pc=>async function(s,k,o){
    const c=C[k];if(!on()||!c) return _pc.apply(this,arguments);
    const hidden=o&&o.from==="hidden";const isSpell=c.type==="spell";
    if(!isSpell&&!hidden) return _pc.apply(this,arguments);
    const label=hidden?"Révélée":c.speed==="reaction"?"Réaction":c.speed==="counter"?"Contre":c.speed==="action"?"Action":"Sort";
    // Carte de l'adversaire ou carte révélée : elle claque au centre avant de se résoudre.
    // Tes propres sorts ne sont pas rejoués à l'écran (tu peux encore annuler le paiement) : flèche et effets partent de ta main.
    let pos={...from(s),col:domColor(k)};
    if(s==="O"||hidden){try{pos=await reveal(s,k,label,true);}catch(e){}}
    const before=snap(),rects=new Map();
    try{before.forEach((b,uid)=>{const el=unitEl(uid);if(el){const q=el.getBoundingClientRect();if(q.width)rects.set(uid,q);}});}catch(e){}
    // les unités tuées par ce sort attendent le rayon avant d'éclater (voir combat-fx.js)
    const hold=full();if(hold)window.rbShatterHold=[];
    const release=()=>{if(window.rbShatterHold){const q=window.rbShatterHold;window.rbShatterHold=null;try{window.rbShatterRelease&&window.rbShatterRelease(q);}catch(e){}}};
    let r;
    try{r=await _pc.apply(this,arguments);}catch(e){release();throw e;}
    try{if(!on()){release();return r;}
      const after=snap(),hits=[];
      after.forEach((a,uid)=>{const b=before.get(uid);if(!b)return;const el=unitEl(uid);if(!el)return;
        if(a.dmg>b.dmg)hits.push(["dmg",el]);else if(a.dmg<b.dmg)hits.push(["heal",el]);
        if(a.stun&&!b.stun)hits.push(["stun",el]);
        if(a.sh>b.sh)hits.push(["shield",el]);else if(a.m>b.m&&a.dmg===b.dmg)hits.push(["buff",el]);else if(a.m<b.m&&a.dmg===b.dmg)hits.push(["debuff",el]);});
      // unités tuées par le sort : le rayon vise l'endroit où elles étaient
      before.forEach((b,uid)=>{if(after.has(uid)||!rects.has(uid))return;const q=rects.get(uid);const d=document.createElement("div");
        d.style.cssText=`position:fixed;left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;pointer-events:none`;document.body.appendChild(d);setTimeout(()=>d.remove(),1600);hits.push(["dmg",d]);});
      if(!hits.length){release();return r;}
      const f=full();
      const seen=new Set();
      for(const [t,el] of hits){if(f&&!seen.has(el)){seen.add(el);arrow(pos,center(el.getBoundingClientRect()),pos.col);}}
      await new Promise(res=>setTimeout(res,(f?240:0)*speed()));
      for(const [t,el] of hits){
        if(t==="dmg")fxDamage(pos,el,pos.col);else if(t==="stun")fxStun(el);else if(t==="buff")fxBuff(el,pos.col);else if(t==="debuff")fxDebuff(el);else if(t==="shield")fxShield(el);else if(t==="heal")fxHeal(el);}
      await new Promise(res=>setTimeout(res,(f?230:0)*speed()));
      release();
      await new Promise(res=>setTimeout(res,(f?300:200)*speed()));
    }catch(e){}
    release();
    return r;
  });

  // le grand bandeau « Combat : … » au centre est remplacé par l'étiquette sur le champ
  window.rbNoCombatBanner=true;
})();
