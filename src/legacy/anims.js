// =====================================================================
// Animations lisibles : déplacements d'unités (FLIP), arrivées, morts,
// dégâts et Might flottants, cartes jouées par l'adversaire, points marqués,
// conquêtes. Réglable dans Options (complètes / réduites / désactivées).
// =====================================================================
let ANIM=(()=>{try{return APP_RUNTIME.storage.getItem("rb_anim")||"full";}catch(e){return "full";}})();
function setAnim(v){ANIM=v;try{APP_RUNTIME.storage.setItem("rb_anim",v);}catch(e){}}
(function(){
  const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  const off=()=>ANIM==="off"||(typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH)||document.body.classList.contains("athome");
  const full=()=>ANIM==="full"&&!reduced();
  const s=document.createElement("style");
  s.textContent=`
#fxlayer{position:fixed;inset:0;pointer-events:none;z-index:35;overflow:hidden}
.fxghost{position:fixed;margin:0;transition:transform .55s ease-in,opacity .55s ease-in;filter:saturate(.4)}
.fxghost.go{opacity:0;transform:scale(.6) rotate(-8deg)}
.fxghost::after{content:"";position:absolute;inset:0;display:grid;place-items:center;font-size:26px;background:rgba(226,85,79,.35);border-radius:8px}
.unit.fxin{animation:fxin .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes fxin{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
.fxfloat{position:fixed;font:700 20px var(--display);transform:translate(-50%,0);animation:fxfloat 1.1s ease-out forwards;text-shadow:0 2px 6px #000;white-space:nowrap}
.fxfloat.bad{color:#ff6b62}.fxfloat.good{color:#6be39a}.fxfloat.gold{color:var(--gold);font-size:26px}
@keyframes fxfloat{0%{opacity:0;transform:translate(-50%,6px) scale(.8)}15%{opacity:1;transform:translate(-50%,0) scale(1.1)}100%{opacity:0;transform:translate(-50%,-38px) scale(1)}}
.score.fxpulse{animation:fxpulse .9s ease-out}
@keyframes fxpulse{0%{box-shadow:0 0 0 0 rgba(216,178,90,.9);transform:scale(1)}30%{transform:scale(1.12)}100%{box-shadow:0 0 0 18px rgba(216,178,90,0);transform:scale(1)}}
.bf.fxconq-P{animation:fxconqP 1.2s ease-out}.bf.fxconq-O{animation:fxconqO 1.2s ease-out}
@keyframes fxconqP{0%{box-shadow:0 0 0 0 rgba(216,178,90,.9) inset,0 0 30px rgba(216,178,90,.9)}100%{box-shadow:0 0 0 1px var(--gold) inset,0 0 0 transparent}}
@keyframes fxconqO{0%{box-shadow:0 0 0 0 rgba(217,136,58,.9) inset,0 0 30px rgba(217,136,58,.9)}100%{box-shadow:0 0 0 1px var(--body) inset,0 0 0 transparent}}
#fxplays{position:fixed;top:122px;left:50%;transform:translateX(-50%);z-index:36;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none;width:min(420px,94vw)}
.fxcard{pointer-events:auto;display:flex;gap:10px;align-items:flex-start;width:100%;background:linear-gradient(160deg,#2b2140,#171b2c);border:1px solid var(--body);border-radius:12px;padding:8px 10px;box-shadow:0 10px 30px rgba(0,0,0,.55);animation:fxcardin .35s cubic-bezier(.2,1.3,.4,1)}
.fxcard.out{animation:fxcardout .4s ease-in forwards}
.fxcard img{width:54px;border-radius:6px;flex:0 0 auto}
.fxcard .fxw{font-size:11px;color:var(--body);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.fxcard .fxn{font-family:var(--display);font-weight:700;font-size:15px}
.fxcard .fxt{font-size:12px;color:#cfd0e2;margin-top:2px}
@keyframes fxcardin{0%{opacity:0;transform:translateY(-16px) scale(.9)}100%{opacity:1;transform:none}}
@keyframes fxcardout{to{opacity:0;transform:translateY(-10px) scale(.95)}}
.fxbanner{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:37;pointer-events:none;font:700 30px var(--display);color:#fff;padding:10px 26px;border-radius:14px;background:rgba(120,30,40,.85);border:1px solid var(--bad);box-shadow:0 10px 40px rgba(0,0,0,.6);animation:fxban 1.1s ease-out forwards;white-space:nowrap}
.fxbanner.turn{background:rgba(40,34,70,.9);border-color:var(--gold);color:var(--gold);font-size:24px}
@keyframes fxban{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}75%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}
@media (max-width:700px){#fxplays{top:auto;bottom:80px}.fxbanner{font-size:22px}}
`;
  document.head.appendChild(s);
  const layer=document.createElement("div");layer.id="fxlayer";document.body.appendChild(layer);
  const plays=document.createElement("div");plays.id="fxplays";document.body.appendChild(plays);

  function float(x,y,txt,cls){if(off())return;const d=document.createElement("div");d.className="fxfloat "+cls;d.textContent=txt;d.style.left=x+"px";d.style.top=y+"px";layer.appendChild(d);setTimeout(()=>d.remove(),1200);}
  function banner(txt,cls){if(off()||!full())return;document.querySelectorAll(".fxbanner").forEach(b=>b.remove());const d=document.createElement("div");d.className="fxbanner "+(cls||"");d.textContent=txt;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);}
  window.fxBanner=banner;

  // --- Instantané avant chaque rendu, animations après
  let prevScore=null; let prevCtrl=null; let prevCombat=null; let prevActive=null; let flipSnap=null;
  const zk=el=>{const b=el.closest("#pbase,#obase");if(b)return b.id;const f=el.closest("#bfs .bf");if(f){const l=el.closest(".lane");return "bf"+[...f.parentNode.children].indexOf(f)+(l?l.className:"");}const z=el.closest(".lane,.zone,[id]");return z?(z.id||z.className):"";};
  
  VIEW.layer("render",{id:"anims:54",order:190,file:"legacy/anims.js",note:""},_renderFX=>function(){
    if(off()||!G){const r=_renderFX.apply(this,arguments);try{if(G){prevScore=[G.P.score,G.O.score];prevCtrl=G.bfs.map(b=>b.ctrl);prevCombat=G.combat&&G.combat.b;prevActive=G.active;}}catch(e){}return r;}
    // Instantané pris au 1er render de l'image (plusieurs render() avant l'affichage = une seule animation)
    if(!flipSnap){
      flipSnap=new Map();
      document.querySelectorAll(".unit[data-u]").forEach(el=>{
        const r=el.getBoundingClientRect(); if(!r.width) return;
        const u=typeof locate==="function"&&locate(+el.dataset.u);
        flipSnap.set(el.dataset.u,{r,lane:zk(el),html:el.outerHTML,dmg:u?u.u.dmg||0:null,m:u?might(u.u):null});
      });
    }
    // unités disparues : on garde aussi leur dernier état connu (avant que le DOM change)
    const r=_renderFX.apply(this,arguments);
    // Comparaison et animations après dessin (frame.js) : une seule lecture de la mise en page
    rbAfterFrame("anims",()=>{const snap=flipSnap||new Map();flipSnap=null;if(off()||!G)return;
    try{
      const seen=new Set();
      // 1) toutes les mesures d'abord (un seul calcul de mise en page)...
      const items=[...document.querySelectorAll(".unit[data-u]")].map(el=>{
        const id=el.dataset.u; seen.add(id);
        const L=typeof locate==="function"&&locate(+id);
        return {el,o:snap.get(id),nr:el.getBoundingClientRect(),u:L&&L.u,lane:zk(el)};
      });
      // 2) ...puis toutes les modifications (une modification suivie d'une mesure forçait un recalcul par unité)
      const fresh=items.filter(x=>!x.o);
      if(fresh.length&&(snap.size||prevScore)){fresh.forEach(x=>x.el.classList.remove("fxin"));void document.body.offsetWidth;fresh.forEach(x=>{if(full()&&fresh.length<=2&&x.u&&window.rbEnter&&rbEnter(x.el,x.u))return;x.el.classList.add("fxin");});}
      for(const {el,o,nr,u,lane} of items){
        if(!o) continue;
        const dx=o.r.left-nr.left, dy=o.r.top-nr.top;
        if(full()&&o.lane!==lane&&(Math.abs(dx)>3||Math.abs(dy)>3)&&nr.width){
          el.animate([{transform:`translate(${dx}px,${dy}px)`,zIndex:5},{transform:"translate(0,0)"}],{duration:Math.min(700,320+Math.hypot(dx,dy)*.6),easing:"cubic-bezier(.3,.8,.3,1)"});
        }
        if(u){
          const dd=(u.dmg||0)-(o.dmg||0); if(dd>0) float(nr.left+nr.width/2,nr.top+6,"-"+dd,"bad");
          const dm=might(u)-(o.m==null?might(u):o.m); if(dm&&!dd) float(nr.left+nr.width/2,nr.top+nr.height-26,(dm>0?"+":"")+dm+" Might",dm>0?"good":"bad");
        }
      }
      // unités qui ont quitté le plateau : fantôme qui s'efface
      snap.forEach((o,id)=>{
        if(seen.has(id)) return;
        if(window.rbShown&&rbShown.dead.delete(+id)) return; // mort déjà montrée (fx_sequence.js)
        const L=typeof locate==="function"&&locate(+id); if(L) return; // toujours en jeu (hors écran)
        const g=document.createElement("div"); g.innerHTML=o.html; const el=g.firstElementChild; if(!el) return;
        el.classList.add("fxghost"); el.removeAttribute("data-u"); el.style.left=o.r.left+"px"; el.style.top=o.r.top+"px"; el.style.width=o.r.width+"px"; el.style.height=o.r.height+"px";
        layer.appendChild(el); requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("go"))); setTimeout(()=>el.remove(),650);
      });
      // points
      const sc=[G.P.score,G.O.score];
      if(prevScore){[["P","sP",".score.me"],["O","sO",".score.op"]].forEach(([w,id,sel],i)=>{
        const d=sc[i]-prevScore[i]; if(d>0){const b=$(id), box=document.querySelector(sel);if(box){box.classList.remove("fxpulse");void box.offsetWidth;box.classList.add("fxpulse");}
          if(b){const rr=b.getBoundingClientRect();float(rr.left+rr.width/2,rr.bottom+4,"+"+d,"gold");}}});}
      prevScore=sc;
      // conquêtes
      const ctrl=G.bfs.map(b=>b.ctrl);
      if(prevCtrl){const secs=document.querySelectorAll("#bfs .bf");ctrl.forEach((c,i)=>{if(c&&c!==prevCtrl[i]&&secs[i]){secs[i].classList.remove("fxconq-P","fxconq-O");void secs[i].offsetWidth;secs[i].classList.add("fxconq-"+c);if(full()&&window.rbSweep)rbSweep(secs[i],c);
        if(full()&&!(window.rbCombatResultT&&Date.now()-window.rbCombatResultT<3000)){const rr=secs[i].getBoundingClientRect();float(rr.left+rr.width/2,rr.top+30,c==="P"?"Conquis !":"Conquis par l'adversaire",c==="P"?"gold":"bad");}}});}
      prevCtrl=ctrl;
      // début de combat
      const cb=G.combat?G.combat.b:null;
      if(cb!=null&&prevCombat!==cb&&!window.rbNoCombatBanner) banner("Combat : "+G.bfs[cb].name);
      prevCombat=cb;
      if(prevActive&&G.active!==prevActive&&!G.over&&G.phase!=="mulligan") banner(G.active==="P"?"À toi de jouer":"Tour de l'adversaire","turn");
      prevActive=G.active;
    }catch(e){}});
    return r;
  });

  // --- Carte jouée par l'adversaire : fiche qui apparaît quelques secondes
  function showPlay(k,how){
    return; // fiches « L'adversaire joue… » retirées : le journal (survolable) suffit
    if(off()||!C[k]) return;
    const c=C[k]; const img=typeof cardImg==="function"?cardImg(k):null;
    const d=document.createElement("div"); d.className="fxcard";
    d.innerHTML=`${img&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(img))?`<img src="${img}" alt="" onerror="this.remove()">`:""}<div><div class="fxw">L'adversaire ${how}</div><div class="fxn"></div><div class="fxt"></div></div>`;
    d.querySelector(".fxn").textContent=`${nm(k)}${c.e!=null?` · ${c.e} énergie`:""}${c.might!=null?` · ${c.might} Might`:""}`;
    d.querySelector(".fxt").textContent=c.text||"";
    d.onclick=()=>d.remove();
    const f=plays.firstElementChild; if(f&&f.dataset.k===k&&Date.now()-(+f.dataset.t||0)<4000){return;}
    d.dataset.k=k;d.dataset.t=Date.now();
    plays.prepend(d); while(plays.children.length>3) plays.lastElementChild.remove();
    const ms=(ANIM==="full"?3200:2200)*(!(typeof NET!=="undefined"&&NET.on)?({1:1.7,2:1.15,4:.8})[APP_RUNTIME.preferences.botSpeed()]:1);
    setTimeout(()=>{d.classList.add("out");setTimeout(()=>d.remove(),420);},ms);
  }
  
  RULES.layer("playCard",{id:"anims:137",order:70,file:"legacy/anims.js",note:""},_playCardFX=>async function(s,k,o){
    try{if(s==="O"&&!off()&&!(typeof aiFailed==="function"&&aiFailed(k))){const from=o&&o.from;showPlay(k,from==="hidden"?"révèle":from==="champ"?"joue son champion":C[k]&&C[k].type==="unit"?"joue l'unité":C[k]&&C[k].type==="gear"?"joue l'équipement":"lance");}}catch(e){}
    return _playCardFX.apply(this,arguments);
  });

  // --- Option dans l'accueil (onglet Options)
  
  VIEW.layer("homeTab",{id:"anims:144",order:10,file:"legacy/anims.js",note:""},_homeTabFX=>function(t,p,inGame){
    let h=_homeTabFX.apply(this,arguments);
    if(t==="options"){
      const opt=[["full","Complètes"],["lite","Réduites"],["off","Désactivées"]];
      const row=`<div class="hrow"><span><b>Animations</b></span>${opt.map(([v,l])=>`<button class="btn small ${ANIM===v?"primary":""}" data-anim="${v}">${l}</button>`).join("")}<span class="sum">Complètes : déplacements, bannières de combat et de tour. Réduites : seulement les infos (dégâts, cartes jouées, points).</span></div>`;
      h=h.replace('<div class="hrow">',row+'<div class="hrow">');
    }
    return h;
  });
  
  VIEW.layer("bindHome",{id:"anims:154",order:10,file:"legacy/anims.js",note:""},_bindHomeFX=>function(t,p){
    const r=_bindHomeFX.apply(this,arguments);
    if(t==="options") document.querySelectorAll("[data-anim]").forEach(b=>b.onclick=()=>{setAnim(b.dataset.anim);drawHome();});
    return r;
  });
})();
