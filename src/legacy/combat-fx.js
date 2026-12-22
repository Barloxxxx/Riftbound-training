// Combats plus vivants :
//  1. le choc : élan des deux camps, impact (éclair, onde de choc, étincelles, secousse), recul ;
//  2. les morts : l'unité se fissure puis éclate en morceaux ;
//  3. le résultat : bannière de fin (conquête, défense…) et point qui s'envole vers le score ;
//  4. un récapitulatif du combat dans le journal.
// Suit l'apparence (couleur d'accent), la vitesse du bot et le réglage Animations (complètes / réduites / désactivées).
(function(){
  const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sim=()=>(typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH);
  const animOff=()=>typeof ANIM!=="undefined"&&ANIM==="off";
  const full=()=>!(typeof ANIM!=="undefined"&&ANIM!=="full")&&!reduced();
  const SLOW=1.6; // animations ralenties (retour de Timo : trop rapides)
  const baseSpeed=()=>{try{if(G&&G.active==="O"&&!(typeof NET!=="undefined"&&NET.on))return ({1:1,2:.75,4:.55})[APP_RUNTIME.preferences.botSpeed()]||1;}catch(e){}return 1;};
  const speed=()=>SLOW*baseSpeed();
  const sleep=ms=>new Promise(r=>setTimeout(r,Math.round(ms*speed())));
  const layer=()=>document.getElementById("fxlayer")||document.body;
  const css=v=>getComputedStyle(document.body).getPropertyValue(v).trim();
  const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  const st=document.createElement("style");st.id="rb-combat-fx";st.textContent=`
.cfx-flash{position:fixed;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;pointer-events:none;z-index:38;background:radial-gradient(circle,rgba(255,255,255,.95) 0,rgba(255,255,255,.45) 18%,transparent 62%);animation:cfxFlash .42s ease-out forwards;mix-blend-mode:screen}
@keyframes cfxFlash{0%{transform:scale(.2);opacity:0}25%{opacity:1}100%{transform:scale(1.15);opacity:0}}
.cfx-ring{position:fixed;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;pointer-events:none;z-index:38;border:3px solid var(--cfx-a,#d9b45f);box-shadow:0 0 18px var(--cfx-a,#d9b45f);animation:cfxRing .6s cubic-bezier(.2,.7,.3,1) forwards}
.cfx-ring.b{animation-delay:.08s;border-width:2px;opacity:0}
@keyframes cfxRing{0%{transform:scale(1);opacity:1}100%{transform:scale(11);opacity:0;border-width:1px}}
.cfx-spark{position:fixed;width:5px;height:16px;margin:-8px 0 0 -2px;border-radius:3px;pointer-events:none;z-index:38;background:var(--cfx-a,#ffd27a);box-shadow:0 0 10px var(--cfx-a,#ffd27a);transform:rotate(var(--r));animation:cfxSpark .62s cubic-bezier(.1,.6,.3,1) forwards}
@keyframes cfxSpark{0%{transform:translate(0,0) rotate(var(--r)) scaleY(1.6);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scaleY(.3);opacity:0}}
.cfx-vs{position:fixed;transform:translate(-50%,-50%);z-index:39;pointer-events:none;display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:rgba(8,9,18,.86);border:1px solid var(--cfx-a,#d9b45f);font:800 22px/1 var(--display);color:#fff;box-shadow:0 0 24px rgba(0,0,0,.5);animation:cfxVs 1.1s ease-out forwards}
.cfx-vs i{font:700 11px/1 var(--body-font,system-ui);letter-spacing:.14em;text-transform:uppercase;color:#bdb8c9;font-style:normal}
.cfx-vs .me{color:var(--good,#52c47e)}.cfx-vs .op{color:var(--opp,#e39a5a)}
@keyframes cfxVs{0%{opacity:0;transform:translate(-50%,-50%) scale(.6)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}30%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-70%) scale(.95)}}
.unit.cfx-hot{filter:brightness(1.35) saturate(1.2);z-index:6}
/* dégâts par unité, plus visibles pendant un combat */
body.cfx-on .fxfloat.bad{font-size:30px;font-weight:800;color:#ff5a4a;text-shadow:0 0 2px #000,0 2px 0 #000,0 0 18px rgba(255,70,50,.75);animation:cfxDmg 1.15s cubic-bezier(.2,.8,.2,1) forwards}
@keyframes cfxDmg{0%{opacity:0;transform:translate(-50%,10px) scale(2.2)}14%{opacity:1;transform:translate(-50%,0) scale(.9)}24%{transform:translate(-50%,0) scale(1.08)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-34px) scale(1)}}
/* morts : fissures puis éclats */
.cfx-crack{position:fixed;pointer-events:none;z-index:39;overflow:hidden;border-radius:8px}
.cfx-crack svg{position:absolute;inset:0;width:100%;height:100%}
.cfx-crack path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;filter:drop-shadow(0 0 4px #fff);stroke-dasharray:200;stroke-dashoffset:200;animation:cfxCrack .16s ease-out forwards}
@keyframes cfxCrack{to{stroke-dashoffset:0}}
.cfx-shard{position:fixed;margin:0;pointer-events:none;z-index:39;overflow:hidden;will-change:transform,opacity}
.cfx-shard>*{position:absolute!important;inset:0!important;margin:0!important;transform:none!important;animation:none!important;filter:none!important}
/* bannière de fin */
.cfx-res{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%);z-index:40;pointer-events:none;text-align:center;padding:14px 46px 12px;min-width:min(420px,86vw);
  font:800 clamp(24px,4.2vw,40px)/1 var(--display);letter-spacing:.1em;text-transform:uppercase;color:#fff;
  background:linear-gradient(90deg,transparent,rgba(10,10,20,.92) 14%,rgba(10,10,20,.92) 86%,transparent);border-top:1.5px solid var(--cfx-c);border-bottom:1.5px solid var(--cfx-c);
  text-shadow:0 0 22px var(--cfx-c);animation:cfxRes 1.5s cubic-bezier(.2,.9,.2,1) forwards}
.cfx-res small{display:block;margin-top:7px;font:700 13px/1.3 var(--body-font,system-ui);letter-spacing:.12em;color:#e8e3d8;text-shadow:none}
.cfx-res.good{--cfx-c:var(--gold,#d9b45f);color:var(--gold,#d9b45f)}.cfx-res.bad{--cfx-c:#ff6a55;color:#ff8a78}.cfx-res.even{--cfx-c:#b9b3c5;color:#ece8df}
@keyframes cfxRes{0%{opacity:0;transform:translate(-50%,-50%) scaleX(.2)}14%{opacity:1;transform:translate(-50%,-50%) scaleX(1.04)}22%{transform:translate(-50%,-50%) scaleX(1)}78%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%)}}
.cfx-orb{position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;z-index:41;pointer-events:none;display:grid;place-items:center;font:800 15px/1 var(--display);color:#1d1606;
  background:radial-gradient(circle at 35% 30%,#fff6d8,var(--gold,#d9b45f) 55%,#8a6420);box-shadow:0 0 22px var(--gold,#d9b45f)}
body.th-neon .cfx-res{background:linear-gradient(90deg,transparent,rgba(6,7,22,.9) 14%,rgba(6,7,22,.9) 86%,transparent);font-family:var(--display)}
body.th-neon .cfx-res.good{--cfx-c:#3be3ff;color:#bff6ff}
body.th-neon .cfx-orb{background:radial-gradient(circle at 35% 30%,#fff,#3be3ff 55%,#2a6cff);color:#060716}
body.th-grim .cfx-res{background:linear-gradient(90deg,transparent,rgba(40,26,14,.94) 14%,rgba(40,26,14,.94) 86%,transparent)}
.cfx-flash{animation-duration:.55s}.cfx-ring{animation-duration:.8s}.cfx-spark{animation-duration:.85s}.cfx-vs{animation-duration:1.5s}.cfx-res{animation-duration:2.1s}
body.cfx-on .fxfloat.bad{animation-duration:1.5s}
@media (max-width:700px){.cfx-res{padding:12px 26px 10px}.cfx-vs{font-size:18px}
  /* téléphone : le combat se joue sur le plateau ; le panneau de combat prend la place de la barre du bas pour ne pas cacher la main */
  body.arena .panel.combatbox{position:fixed!important;left:8px;right:70px;bottom:calc(8px + env(safe-area-inset-bottom,0px));top:auto!important;z-index:45!important;margin:0!important;
    padding:6px 8px!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px;max-height:none!important;border-radius:14px!important;box-shadow:0 -6px 20px rgba(0,0,0,.5)}
  body.arena .panel.combatbox:not([style*="none"]){display:grid!important}
  body.arena .panel.combatbox[style*="none"]{display:none!important}
  body.arena .panel.combatbox>h3{display:none!important}
  body.arena .panel.combatbox>p:not(:first-of-type),body.arena .panel.combatbox>.runekey{display:none!important}
  body.arena .panel.combatbox>p:first-of-type{grid-column:1;margin:0!important;font-size:12px!important;line-height:1.25;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  body.arena .panel.combatbox>button,body.arena .panel.combatbox>.btn{grid-column:2;grid-row:1/span 2;margin:0!important;min-height:48px;white-space:nowrap;font-size:14px!important;padding:0 14px!important}
  body.arena .panel.combatbox .hkey{display:none}}
`;document.head.appendChild(st);

  function accent(){const a=css("--gold")||"#d9b45f",b=document.body.classList.contains("th-neon")?"#b05cff":(css("--opp")||"#e39a5a");return [a,b];}
  const center=e=>{const q=e.getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+q.height/2};};
  const mid=els=>{const ps=els.map(center);return {x:ps.reduce((s,p)=>s+p.x,0)/ps.length,y:ps.reduce((s,p)=>s+p.y,0)/ps.length};};

  function impact(p,strong){
    const L=layer(),[a,b]=accent();
    const add=(cls,x,y,extra)=>{const d=document.createElement("i");d.className=cls;d.style.left=x+"px";d.style.top=y+"px";d.style.setProperty("--cfx-a",extra||a);L.appendChild(d);setTimeout(()=>d.remove(),900);return d;};
    add("cfx-flash",p.x,p.y);add("cfx-ring",p.x,p.y);add("cfx-ring b",p.x,p.y,b);
    const n=strong?34:22;
    for(let i=0;i<n;i++){const ang=Math.random()*Math.PI*2,r=60+Math.random()*(strong?170:120);
      const d=add("cfx-spark",p.x,p.y,i%3?a:b);d.style.setProperty("--dx",Math.cos(ang)*r+"px");d.style.setProperty("--dy",Math.sin(ang)*r+"px");d.style.setProperty("--r",(ang*180/Math.PI+90)+"deg");d.style.animationDelay=Math.random()*50+"ms";}
  }
  function shake(power){const t=document.querySelector(".board")||document.getElementById("arena");if(!t||!t.animate)return;const k=power;
    t.animate([{transform:"none"},{transform:`translate(${-7*k}px,${4*k}px) rotate(${-.25*k}deg)`},{transform:`translate(${6*k}px,${-4*k}px) rotate(${.2*k}deg)`},{transform:`translate(${-4*k}px,${2*k}px)`},{transform:`translate(${2*k}px,-1px)`},{transform:"none"}],{duration:420,easing:"ease-out"});}

  // 1. Le choc (remplace l'animation de combat de fx_audio.js)
  window.rbCombatShow=async function(){
    const C0=G.combat;if(!C0)return;const b=C0.b;const sec=document.querySelectorAll("#bfs .bf")[b];if(!sec)return;
    let sides;try{sides=combatSides(b);}catch(e){return;}const {att,def}=sides;if(!att.length||!def.length)return;
    const aSum=att.reduce((s,u)=>s+(u.stun?0:might(u,true)),0),dSum=def.reduce((s,u)=>s+(u.stun?0:might(u,false)),0);
    const el=u=>sec.querySelector(`.unit[data-u="${u.uid}"]`);
    const aEl=att.map(el).filter(Boolean),dEl=def.map(el).filter(Boolean);if(!aEl.length||!dEl.length)return;
    try{sec.scrollIntoView({block:"nearest",behavior:"smooth"});}catch(e){}
    document.body.classList.add("cfx-on");sec.classList.add("fxclash");
    const aC=mid(aEl),dC=mid(dEl),hit={x:(aC.x+dC.x)/2,y:(aC.y+dC.y)/2};
    const f=full(),k=speed();
    const move=(els,from,to)=>els.forEach((e,i)=>{if(!e.animate)return;const p=center(e),dx=(to.x-p.x),dy=(to.y-p.y),n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,reach=Math.max(0,Math.min(n*.42,n-40));
      e.classList.add("cfx-hot");
      e.animate([{transform:"none",offset:0},
        {transform:`translate(${-ux*14}px,${-uy*14}px) scale(.95) rotate(${ux*-2}deg)`,offset:.28},
        {transform:`translate(${ux*reach}px,${uy*reach}px) scale(1.1)`,offset:.52},
        {transform:`translate(${ux*reach*.92}px,${uy*reach*.92}px) scale(1.08)`,offset:.62},
        {transform:"none",offset:1}],{duration:(f?980:620)*k,delay:i*45*k,easing:"cubic-bezier(.45,0,.25,1)"});});
    if(typeof SND!=="undefined")try{SND.play("charge");}catch(e){}
    move(aEl,aC,hit);move(dEl,dC,hit);
    await sleep(f?510:330);
    if(typeof SND!=="undefined")try{SND.play("clash");SND.play("impact");}catch(e){}
    const close=Math.abs(aSum-dSum)<=1;
    if(f){impact(hit,close||aSum+dSum>=10);shake(close?1.25:1);}else impact(hit,false);
    // poids : les cartes restent collées un court instant à l'impact
    if(f){const as=[...aEl,...dEl].flatMap(e=>e.getAnimations?e.getAnimations():[]);as.forEach(a=>a.pause());setTimeout(()=>as.forEach(a=>{try{a.play();}catch(e){}}),80*k);}
    [...aEl,...dEl].forEach(e=>e.classList.add("fxhit"));
    const vs=document.createElement("div");vs.className="cfx-vs";vs.innerHTML=`<span class="${C0.att==="P"?"me":"op"}">${aSum}</span><i>contre</i><span class="${C0.att==="P"?"op":"me"}">${dSum}</span>`;
    vs.style.left=hit.x+"px";vs.style.top=hit.y+"px";layer().appendChild(vs);setTimeout(()=>vs.remove(),1200);
    const clean=()=>{[...aEl,...dEl].forEach(e=>e.classList.remove("fxhit","cfx-hot"));sec.classList.remove("fxclash");};
    setTimeout(()=>document.body.classList.remove("cfx-on"),2200);
    // les dégâts s'affichent dès le choc (fx_sequence.js)
    if(window.rbSeq&&rbSeq.on()){setTimeout(clean,420*k);await sleep(60);return;}
    await sleep(f?560:380);clean();
  };

  // 2. Les morts : fissures puis éclats (sur les fantômes créés par anims.js)
  const SHARDS=[[[0,0],[46,0],[38,34],[0,42]],[[46,0],[100,0],[100,30],[62,40],[38,34]],[[0,42],[38,34],[30,70],[0,78]],[[38,34],[62,40],[66,72],[30,70]],[[62,40],[100,30],[100,68],[66,72]],[[0,78],[30,70],[44,100],[0,100]],[[30,70],[66,72],[72,100],[44,100]],[[66,72],[100,68],[100,100],[72,100]]];
  function shatter(g,top){
    const r=g.getBoundingClientRect();if(!r.width)return;
    g.style.visibility="hidden";
    try{if(typeof SND!=="undefined")SND.play("shatter");}catch(e){}
    const L=top?document.body:layer(),Z=top?"z-index:46;":"";
    const crack=document.createElement("div");crack.className="cfx-crack";crack.style.cssText=`${Z}left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    crack.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M46 0 L38 34 L30 70 L44 100"/><path d="M0 42 L38 34 L62 40 L100 30"/><path d="M62 40 L66 72 L72 100"/><path d="M0 78 L30 70 L66 72 L100 68"/></svg>`;
    const base=g.cloneNode(true);base.className=g.className.replace(/\bfxghost\b|\bgo\b/g,"").trim();base.style.cssText="position:absolute;inset:0;margin:0;width:100%;height:100%;transform:none;transition:none";
    crack.prepend(base);L.appendChild(crack);
    setTimeout(()=>{crack.remove();
      const Q=[[[0,0],[52,0],[46,48],[0,52]],[[52,0],[100,0],[100,46],[46,48]],[[0,52],[46,48],[56,100],[0,100]],[[46,48],[100,46],[100,100],[56,100]]];
      (window.rbLight&&rbLight()?Q:SHARDS).forEach((poly,i)=>{const s=document.createElement("div");s.className="cfx-shard";s.style.cssText=`${Z}left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:polygon(${poly.map(([x,y])=>x+"% "+y+"%").join(",")})`;
        const c=base.cloneNode(true);s.appendChild(c);L.appendChild(s);
        const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length-50,cy=poly.reduce((a,p)=>a+p[1],0)/poly.length-50;
        const dx=cx*(1.6+Math.random())+(Math.random()-.5)*20,dy=cy*(1.2+Math.random())-20,rot=(Math.random()-.5)*70;
        s.animate([{transform:"none",opacity:1,filter:"brightness(1.4)"},{transform:`translate(${dx*.6}px,${dy*.6}px) rotate(${rot*.6}deg)`,opacity:1,offset:.35},{transform:`translate(${dx}px,${dy+70}px) rotate(${rot}deg) scale(.85)`,opacity:0,filter:"brightness(.6) grayscale(.6)"}],{duration:1050+i*30,easing:"cubic-bezier(.2,.6,.4,1)",fill:"forwards"});
        setTimeout(()=>s.remove(),1200+i*30);});
    },220);
  }
  window.rbShatter=shatter;
  const fl=document.getElementById("fxlayer");
  // Pendant un sort (card-fx.js), l'unité tuée reste affichée jusqu'à l'impact du rayon, puis éclate.
  function hold(n){const keep=n.cloneNode(true);keep.dataset.keep=1;keep.classList.remove("go");keep.style.transition="none";keep.style.filter="none";
    (document.getElementById("fxlayer")||document.body).appendChild(keep);n.style.visibility="hidden";window.rbShatterHold.push(keep);
    setTimeout(()=>{if(keep.isConnected&&!keep.dataset.done)keep.remove();},4000);}
  window.rbShatterRelease=list=>(list||[]).forEach(k=>{k.dataset.done=1;try{shatter(k);}catch(e){}setTimeout(()=>k.remove(),200);});
  if(fl)new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains("fxghost")&&n.classList.contains("unit")&&!n.dataset.done&&!n.dataset.keep&&full()&&!sim())try{if(Array.isArray(window.rbShatterHold))hold(n);else shatter(n);}catch(e){}}))).observe(fl,{childList:true});
  // écran de combat du téléphone (mobile_combat.js) : les unités tuées éclatent aussi
  const watchMcb=h=>new MutationObserver(ms=>ms.forEach(m=>{const t=m.target;if(t.classList&&t.classList.contains("mcu")&&t.classList.contains("dead")&&!t.dataset.cfx&&full()&&!sim()){t.dataset.cfx=1;try{shatter(t,true);}catch(e){}}})).observe(h,{subtree:true,attributes:true,attributeFilter:["class"]});
  const mcb=document.getElementById("mcb");if(mcb)watchMcb(mcb);else new MutationObserver((ms,o)=>{const h=document.getElementById("mcb");if(h){o.disconnect();watchMcb(h);}}).observe(document.body,{childList:true});

  // 3 et 4. Résultat du combat : bannière, point qui s'envole, récapitulatif dans le journal
  function scoreEl(s){return document.getElementById("arS"+s)||document.querySelector(s==="P"?".score.me":".score.op")||document.getElementById("s"+s);}
  function flyPoint(from,s,n){const to=scoreEl(s);if(!to)return;const last=G&&G.over,ms=last?1900:900; /* dernier point : au ralenti */
    const t=center(to),o=document.createElement("div");o.className="cfx-orb";o.textContent="+"+n;
    o.style.left=from.x+"px";o.style.top=from.y+"px";layer().appendChild(o);
    const dx=t.x-from.x,dy=t.y-from.y;
    o.animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1.25)",opacity:1,offset:.18},{transform:`translate(${dx*.5}px,${dy*.5-60}px) scale(1)`,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.2}],{duration:ms*speed(),easing:"cubic-bezier(.5,0,.3,1)",fill:"forwards"});
    setTimeout(()=>o.remove(),(ms+50)*speed());}
  function banner(txt,sub,cls){const d=document.createElement("div");d.className="cfx-res "+cls;d.innerHTML=esc(txt)+(sub?`<small>${esc(sub)}</small>`:"");layer().appendChild(d);setTimeout(()=>d.remove(),2200*speed());}
  const names=us=>us.map(u=>nm(u.k)+(u.owner==="O"?" (adverse)":"")).join(", ");

  RULES.layer("resolveCombat",{id:"combat-fx:120",order:61,file:"legacy/combat-fx.js",note:"Bannière de fin de combat et récapitulatif dans le journal"},_rc=>async function(){
    const C0=G&&G.combat;if(!C0) return await _rc.apply(this,arguments);
    const b=C0.b,bf=G.bfs[b],s=C0.att;let att=[],def=[];try{({att,def}=combatSides(b));}catch(e){}
    const aSum=att.reduce((t,u)=>t+(u.stun?0:might(u,true)),0),dSum=def.reduce((t,u)=>t+(u.stun?0:might(u,false)),0);
    if(!sim()&&!animOff())window.rbCombatResultT=Date.now();
    const ctrl0=bf.ctrl,score0=[G.P.score,G.O.score],secEl=document.querySelectorAll("#bfs .bf")[b],from=secEl?center(secEl):null;
    const r=await _rc.apply(this,arguments);
    try{
      if(!G||!att.length||!def.length) return r;
      const alive=u=>{try{return !!locate(u.uid);}catch(e){return true;}};
      const deadA=att.filter(u=>!alive(u)),deadD=def.filter(u=>!alive(u));
      const aLeft=att.length-deadA.length,dLeft=def.length-deadD.length,ctrl1=G.bfs[b].ctrl;
      const pts=[G.P.score-score0[0],G.O.score-score0[1]];
      const me=s==="P";let title,cls;
      if(ctrl1===s&&ctrl0!==s){title=me?"Conquête":"Champ perdu";cls=me?"good":"bad";}
      else if(!aLeft&&dLeft){title=me?"Attaque repoussée":"Défense réussie";cls=me?"bad":"good";}
      else if(!aLeft&&!dLeft){title="Tout le monde tombe";cls="even";}
      else {title="Personne ne cède";cls="even";}
      const ptTxt=pts[0]>0?`+${pts[0]} point${pts[0]>1?"s":""} pour toi`:pts[1]>0?`+${pts[1]} point${pts[1]>1?"s":""} pour l'adversaire`:"";
      // journal (même quand les animations sont coupées, jamais pendant les simulations du bot)
      if(!sim()&&typeof log==="function"){
        const mort=[...deadA,...deadD];
        log(`${me?"Tu attaques":"L'adversaire attaque"} ${bf.name} : ${aSum} Might contre ${dSum}. ${mort.length?`Meur${mort.length>1?"ent":"t"} : ${names(mort)}.`:"Aucune unité ne meurt."} ${title}${ptTxt?` (${ptTxt})`:""}.`,"S");
        if(typeof render==="function")render();
      }
      const mobileScreen=!!document.querySelector("#mcb.on");
      if(!sim()&&!animOff()&&!mobileScreen){
        window.rbCombatResultT=Date.now();
        banner(title,[bf.name,ptTxt].filter(Boolean).join(" · "),cls);
        if(full()&&from){if(pts[0]>0)setTimeout(()=>flyPoint(from,"P",pts[0]),350*speed());if(pts[1]>0)setTimeout(()=>flyPoint(from,"O",pts[1]),350*speed());}
        await sleep(full()?900:500);
      }
    }catch(e){}
    return r;
  });
})();
