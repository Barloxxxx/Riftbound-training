// Animations dans l'ordre : l'affichage attend l'impact.
//  - pendant qu'un sort ou un combat se résout, le plateau garde son ancien aspect (render() est retenu) et chaque
//    événement est noté : dégât, mort, dégât venu d'un Deathknell ;
//  - puis tout est rejoué, une étape après l'autre : trajet, impact (le chiffre et le badge apparaissent là), morts,
//    vague du Deathknell, nouvelles morts ; le plateau n'est redessiné qu'à la fin.
// Un choix du joueur au milieu d'un effet joue d'abord ce qui est en attente. Un appui fait passer l'animation.
// Seulement en « Animations complètes » ; rien pendant les simulations du bot ; l'écran de combat du téléphone garde la sienne.
(function(){
  const reduced=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sim=()=>(typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH);
  const can=()=>!sim()&&typeof ANIM!=="undefined"&&ANIM==="full"&&!!G&&!G.over&&!document.body.classList.contains("athome")&&!document.hidden&&!reduced();
  const lite=()=>!!(window.rbLight&&rbLight());
  const speed=()=>{let b=1;try{if(G.active==="O"&&!(typeof NET!=="undefined"&&NET.on))b=({1:1,2:.72,4:.5})[APP_RUNTIME.preferences.botSpeed()]||1;}catch(e){}return 1.6*b;};
  const sfx=k=>{try{if(typeof SND!=="undefined")SND.play(k);}catch(e){}};
  const R=(a,b)=>a+Math.random()*(b-a);
  const METEOR=new Set(["Falling Star","Icathian Rain"]); // sorts qui tombent du ciel, un impact après l'autre ; les autres : rayon

  const st=document.createElement("style");st.id="rb-seq";st.textContent=`
#rbseq{position:fixed;inset:0;z-index:43;pointer-events:none;overflow:hidden}
#rbseq i{position:absolute;display:block;will-change:transform,opacity}
#rbseq .clip{overflow:hidden;border-radius:14px}
#rbseq .num{width:160px;margin-left:-80px;text-align:center;font:900 40px/1 var(--body-font,system-ui);font-style:normal;color:#ff6a4d;-webkit-text-stroke:6px #0b0712;paint-order:stroke fill}
#rbseq .tag{transform:translate(-50%,-50%);padding:4px 10px;border-radius:7px;background:#e8c265;color:#1d1606;font:800 12px/1 var(--body-font,system-ui);letter-spacing:.14em}
.bf .rbq-sweep{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;overflow:hidden}
.bf .rbq-sweep::before{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 20%,var(--qc) 50%,transparent 80%);transform:translateX(-100%);animation:rbqSweep .9s ease-out forwards}
@keyframes rbqSweep{0%{opacity:.75}100%{transform:translateX(100%);opacity:.15}}`;document.head.appendChild(st);
  let L=null;const lay=()=>{if(!L||!L.isConnected){L=document.createElement("div");L.id="rbseq";document.body.appendChild(L);}return L;};
  const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height,x:r.left+r.width/2,y:r.top+r.height/2};};
  const mcb=()=>document.querySelector("#mcb.on");
  const elOf=uid=>{const m=mcb();const e=m?m.querySelector(`[data-mcu="${uid}"]`):document.querySelector(`.unit[data-u="${uid}"]`);return e&&e.getBoundingClientRect().width?e:null;};
  // élément éphémère : une seule animation, retiré à la fin
  function bit(css,kf,ms,o={}){const d=document.createElement("i");d.style.cssText=css;if(o.cls)d.className=o.cls;if(o.txt)d.textContent=o.txt;(o.in||lay()).appendChild(d);
    const a=d.animate(kf,{duration:ms,delay:o.delay||0,easing:o.ease||"ease-out",fill:"both"});a.onfinish=a.oncancel=()=>d.remove();return d;}
  const disc=(x,y,s,bg,extra)=>`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;border-radius:50%;background:${bg};${extra||""}`;
  function shake(p){const t=document.querySelector(".board");if(t&&t.animate)t.animate([{transform:"none"},{transform:`translate(${-p}px,${p*.6}px)`},{transform:`translate(${p*.8}px,${-p*.5}px)`},{transform:`translate(${-p*.4}px,${p*.3}px)`},{transform:"none"}],{duration:340});}

  // ---------- file d'événements
  let F=null;const src=[];
  const shown=window.rbShown={dead:new Set()};
  const locOf=u=>{try{return bfOf(u);}catch(e){return -2;}};
  function look(){const m=new Map();try{allUnits().forEach(u=>m.set(u.uid,{u,b:locOf(u),dmg:u.dmg||0,stun:!!u.stun,m:might(u),sh:(u.tmp&&u.tmp.shield)||0}));}catch(e){}return m;}
  function settle(){try{render();window.rbFlushFrame&&rbFlushFrame();}catch(e){}}
  function begin(kind){if(F&&(F.g!==G||Date.now()-F.t>40000))F=null;if(F||!can())return false;settle();
    let go;const skip=new Promise(r=>go=r);
    F={g:G,kind,ev:[],from:look(),disp:new Map(),hold:true,dirty:false,playing:false,skipped:false,skip,t:Date.now()};F.pass=()=>{F&&(F.skipped=true);go();};
    F.from.forEach((o,id)=>{F.disp.set(id,o.dmg);shown.dead.delete(id);});return true;}
  const live=()=>F&&F.g===G&&!sim();
  const wait=ms=>F&&!F.skipped?Promise.race([new Promise(r=>setTimeout(r,ms*speed())),F.skip]):Promise.resolve();
  function thaw(){if(!F)return;F.hold=false;if(F.dirty){F.dirty=false;window.rbSeqQuiet=true;try{render();window.rbFlushFrame&&rbFlushFrame();}finally{window.rbSeqQuiet=false;}}}

  VIEW.layer("render",{id:"fx_sequence:hold",order:9000,file:"legacy/fx_sequence.js",note:"Plateau retenu pendant la résolution d'un sort ou d'un combat"},_r=>function(){
    if(F&&!sim()){if(F.g!==G&&F.suit)F.g=G;if(F.g!==G)F=null;else if(F.hold&&!G.choose&&!G.pay&&Date.now()-F.t<25000){F.dirty=true;if(typeof NET!=="undefined"&&NET.on&&NET.role==="host")scheduleSync(); /* en ligne, l'invité n'attend pas */return;}}
    return _r.apply(this,arguments);});
  RULES.layer("spellDamage",{id:"fx_sequence:dmg",order:9000,file:"legacy/fx_sequence.js",note:"Note les dégâts pour l'animation"},_s=>function(u){
    if(!live())return _s.apply(this,arguments);const a=u.dmg||0,r=_s.apply(this,arguments),n=(u.dmg||0)-a;
    if(n>0)F.ev.push({t:"dmg",uid:u.uid,n,src:src.length?src[src.length-1]:null});return r;});
  RULES.layer("assign",{id:"fx_sequence:assign",order:9000,file:"legacy/fx_sequence.js",note:"Note les dégâts de combat"},_a=>function(d,list,asAtt){
    if(!live()||!Array.isArray(list))return _a.apply(this,arguments);const b=list.map(u=>u.dmg||0),r=_a.apply(this,arguments);
    list.forEach((u,i)=>{const n=(u.dmg||0)-b[i];if(n>0)F.ev.push({t:"hit",uid:u.uid,n,side:u.owner,tank:hasTank(u),sh:!asAtt&&typeof shieldOf==="function"&&shieldOf(u)>0});});return r;});
  RULES.layer("kill",{id:"fx_sequence:kill",order:9000,file:"legacy/fx_sequence.js",note:"Note les morts ; les dégâts notés pendant une mort viennent de son Deathknell"},_k=>function(u){
    if(!live())return _k.apply(this,arguments);const e={t:"die",uid:u.uid},f=F;f.ev.push(e);src.push(u.uid);
    try{return _k.apply(this,arguments);}finally{src.pop();if(locate(u.uid))e.t="saved";}});
  // le joueur doit choisir : on lui montre d'abord ce qui vient de se passer
  const ask=(name,local)=>_c=>async function(s){
    if(!live()||!F.hold||F.playing||(!local&&s!=="P"&&!isRemote(s)))return _c.apply(this,arguments);
    const f=F;try{await play();}catch(e){}if(F===f){f.dirty=true;thaw();}
    try{return await _c.apply(this,arguments);}finally{if(F===f){settle();F.from=look();F.from.forEach((o,id)=>F.disp.set(id,o.dmg));F.hold=true;F.t=Date.now();}}};
  for(const name of ["chooseUnit","chooseOpt","pay"])RULES.layer(name,{id:"fx_sequence:"+name,order:9000,file:"legacy/fx_sequence.js",note:"Joue les animations en attente avant une question au joueur"},ask(name,false));
  for(const name of ["pickUnitP","pickBFP","pickOptionP"])VIEW.layer(name,{id:"fx_sequence:"+name,order:9000,file:"legacy/fx_sequence.js",note:"Joue les animations en attente avant une question au joueur"},ask(name,true));
  // toute autre fenêtre : le plateau à jour se dessine derrière elle
  VIEW.layer("openModal",{id:"fx_sequence:openModal",order:9000,file:"legacy/fx_sequence.js",note:"Plateau à jour derrière une fenêtre"},_o=>function(){if(live()&&F.hold&&!F.playing){F.dirty=true;thaw();F.hold=true;}return _o.apply(this,arguments);});

  // ---------- étapes
  function badge(el,uid){if(el.dataset.mcu)return;let d=el.querySelector(".dmg");if(!d){d=document.createElement("span");d.className="dmg";const m=el.querySelector(".m");m?m.before(d):el.appendChild(d);}d.textContent=(F.disp.get(uid)||0)+" dég.";}
  function num(q,txt,o={}){const s=o.size||1;bit(`left:${q.x}px;top:${q.y-24}px;${o.col?"color:"+o.col:""}`,[{transform:`scale(${2.2*s})`,opacity:0},{transform:`scale(${.9*s})`,opacity:1,offset:.12},{transform:`scale(${s})`,opacity:1,offset:.7},{transform:`translateY(-26px) scale(${s})`,opacity:0}],1000*speed(),{cls:"num",txt});}
  function impact(uid,n,col,o={}){const el=elOf(uid);F.disp.set(uid,(F.disp.get(uid)||0)+n);if(!el)return;const q=box(el),fx=window.rbFx||{},big=Math.min(1.5,.8+n*.09);
    badge(el,uid);num(q,"-"+n,{size:big});
    if(fx.glow){fx.glow(q,"#ffffff",40+n*5,360,{grow:1.4});fx.glow(q,col,70+n*8,650,{grow:.8,alpha:.75});fx.sparks(q,col,14+n*3,7+n*.5);}
    el.animate([{filter:"brightness(2.6)",transform:"scale(.93)"},{filter:"brightness(1.3)",transform:"translateX(-4px) rotate(-1.5deg)",offset:.35},{transform:"translateX(3px)",offset:.65},{filter:"none",transform:"none"}],{duration:420*speed()});
    if(o.burn&&fx.burn)fx.burn(el);if(n>=4||o.shake)shake(Math.min(10,3+n));}
  function die(uids){uids.forEach(id=>{shown.dead.add(id);const el=elOf(id);if(el&&window.rbShatter)rbShatter(el,!!mcb());});}
  // cercle qui s'élargit dans son champ de bataille ; chaque unité réagit quand il l'atteint
  async function wave(p,field,hits,C){const f=box(field),far=Math.hypot(Math.max(p.x-f.l,f.l+f.w-p.x),Math.max(p.y-f.t,f.t+f.h-p.y)),D=760,k=speed();
    const clip=document.createElement("i");clip.className="clip";clip.style.cssText=`left:${f.l}px;top:${f.t}px;width:${f.w}px;height:${f.h}px`;lay().appendChild(clip);setTimeout(()=>clip.remove(),(D*1.6+300)*k);
    bit("inset:0;background:#08030f",[{opacity:0},{opacity:.5,offset:.2},{opacity:.4,offset:.7},{opacity:0}],D*1.5*k,{in:clip});
    for(let i=0;i<(lite()?1:3);i++)bit(disc(p.x-f.l,p.y-f.t,far*2,i?"transparent":`radial-gradient(circle,transparent 54%,${C[0]}55 78%,${C[0]}bb 94%,${C[1]} 98%,transparent 100%)`,i?`border:${8-i*2}px solid ${C[i%2]}`:""),
      [{transform:"scale(.02)",opacity:1},{transform:"scale(1)",opacity:.85,offset:.75},{transform:"scale(1.1)",opacity:0}],D*1.35*k,{in:clip,delay:i*90*k,ease:"linear"});
    shake(8);const L2=hits.map(h=>{const e=elOf(h.uid),q=e&&box(e);return {h,at:q?Math.min(1,Math.hypot(q.x-p.x,q.y-p.y)/far)*D:0};}).sort((a,b)=>a.at-b.at);
    let t=0;for(const {h,at} of L2){if(at>t){await wait(at-t);t=at;}if(!F)return;sfx("burn");impact(h.uid,h.n,C[1]);}
    await wait(420);}
  async function deathknell(uid,hits){const el=elOf(uid),field=el&&el.closest(".bf"),C=["#b06cff","#c7ff5e"];
    if(!field){die([uid]);await wait(260);hits.forEach(h=>impact(h.uid,h.n,C[1]));await wait(420);return;}
    const p=box(el),k=speed();sfx("charge");
    el.animate([{transform:"none",filter:"none"},{transform:"scale(1.08) rotate(-3deg)",filter:"brightness(1.5)",offset:.35},{transform:"scale(1.03) rotate(3deg)",filter:"brightness(1.4)",offset:.6},{transform:"scale(1.35)",filter:"brightness(3.2) saturate(2)"}],{duration:520*k,easing:"ease-in"});
    bit(disc(p.x,p.y,230,`radial-gradient(circle,${C[1]}cc,${C[0]}77 38%,transparent 68%)`),[{transform:"scale(.2)",opacity:0},{transform:"scale(.9)",opacity:.9,offset:.6},{transform:"scale(2.1)",opacity:0}],760*k,{ease:"ease-in"});
    await wait(510);if(!F)return;die([uid]);if(window.rbFx)rbFx.sparks(p,C[1],36,12);await wave(p,field,hits,C);}
  async function meteor(h){const el=elOf(h.uid);if(!el){impact(h.uid,h.n,"#ff6a3d");return;}const q=box(el),k=speed(),T=400,dx=Math.min(430,innerWidth*.4),dy=-Math.min(560,q.y+80),ang=Math.atan2(-dy,-dx)*180/Math.PI;sfx("beam");
    const kf=r=>[{transform:`translate(${dx}px,${dy}px) ${r} scale(.6)`,opacity:0},{opacity:1,offset:.12},{transform:`translate(0,0) ${r} scale(1)`,opacity:1}],ease="cubic-bezier(.5,0,.9,.6)";
    bit(`left:${q.x-280}px;top:${q.y-15}px;width:280px;height:30px;border-radius:30px;transform-origin:100% 50%;background:linear-gradient(90deg,transparent,#ff3d8b88 35%,#ff6a3d 75%,#fff)`,kf(`rotate(${ang}deg)`),T*k,{ease});
    bit(disc(q.x,q.y,58,"radial-gradient(circle,#fff 25%,#ffd86a 50%,#ff6a3d88 70%,transparent 72%)"),kf(""),T*k,{ease});
    await wait(T);if(!F)return;for(let i=0;i<2;i++)bit(disc(q.x,q.y,260,"transparent",`border:6px solid ${i?"#ffd86a":"#ff6a3d"}`),[{transform:"scale(.1)",opacity:1},{transform:"scale(1)",opacity:0}],480*k,{delay:i*80*k});
    sfx("burn");await wait(50);impact(h.uid,h.n,"#ff6a3d",{burn:1,shake:1});await wait(260);}
  async function rays(hits,c){const fx=window.rbFx||{};sfx("beam");hits.forEach(h=>{const e=elOf(h.uid);if(e&&fx.bolt)fx.bolt(c.pos,box(e),c.pos.col,400,()=>{});});
    await wait(400);if(!F)return;sfx("burn");await wait(50);hits.forEach(h=>impact(h.uid,h.n,c.pos.col,{burn:1}));await wait(300);}
  async function clash(hits){const fx=window.rbFx||{},hasT=s=>hits.some(h=>h.side===s&&h.tank)&&hits.some(h=>h.side===s&&!h.tank);
    const one=h=>{const e=elOf(h.uid);if(e&&h.sh&&fx.shield)fx.shield(e);impact(h.uid,h.n,"#ff8a5a");};
    // Tank encaisse visiblement en premier
    const late=hits.filter(h=>!h.tank&&hasT(h.side));hits.filter(h=>!late.includes(h)).forEach(h=>{one(h);if(h.tank&&hasT(h.side)){const e=elOf(h.uid);if(e){const q=box(e);bit(`left:${q.x}px;top:${q.t-4}px`,[{opacity:0,transform:"translate(-50%,-50%) scale(1.8)"},{opacity:1,transform:"translate(-50%,-50%) scale(1)",offset:.2},{opacity:1,offset:.75},{opacity:0,transform:"translate(-50%,-90%)"}],900*speed(),{cls:"tag",txt:"TANK"});}}});
    if(late.length){await wait(260);if(F)late.forEach(one);}await wait(420);}
  function gust(el,out){const q=box(el),k=speed();for(let i=0;i<(lite()?5:10);i++){const y=q.t+R(0,q.h),w=R(50,120);bit(`left:${q.x-w}px;top:${y}px;width:${w}px;height:${R(2,4)}px;border-radius:4px;background:linear-gradient(90deg,transparent,#d8fff2,transparent)`,[{transform:"translateX(-60px)",opacity:0},{opacity:.9,offset:.35},{transform:"translateX(130px)",opacity:0}],R(320,520)*k,{delay:R(0,160)*k});}
    el.animate([{transform:"none",opacity:1},{transform:"translateX(8px) rotate(4deg)",opacity:1,offset:.45},out?{transform:"translate(40px,-60px) rotate(14deg) scale(.7)",opacity:0}:{transform:"translate(6px,-6px) rotate(2deg)",opacity:1}],{duration:420*k,easing:"ease-in",fill:out?"forwards":"none"});}

  async function play(c){if(!F||!F.ev.length)return;const f=F,q=f.ev;f.ev=[];f.playing=true;
    try{for(let i=0;i<q.length&&F===f;){const e=q[i];
      if(e.t==="hit"){const a=[];while(q[i]&&q[i].t==="hit")a.push(q[i++]);await clash(a);}
      else if(e.t==="die"||e.t==="saved"){const a=[];let bell=null;while(q[i]&&(q[i].t==="die"||q[i].t==="saved")){const d=q[i++];if(d.t==="saved")continue;if(q[i]&&q[i].t==="dmg"&&q[i].src===d.uid){bell=d.uid;break;}a.push(d.uid);}
        if(a.length){die(a);await wait(bell!=null?380:300);}
        if(bell!=null){const h=[];while(q[i]&&q[i].t==="dmg"&&q[i].src===bell)h.push(q[i++]);await deathknell(bell,h);}}
      else {const a=[e];i++;const star=c&&c.meteor&&e.src==null;while(!star&&q[i]&&q[i].t==="dmg"&&q[i].src===e.src&&!a.some(x=>x.uid===q[i].uid))a.push(q[i++]);
        if(star)await meteor(e);
        else if(c&&e.src==null){const fs=new Set(a.map(h=>{const x=elOf(h.uid);return x&&x.closest(".bf");}));const [fd]=fs;
          if(a.length>=3&&fs.size===1&&fd){const b=box(fd);sfx("beam");await wave({x:b.x,y:b.y},fd,a,[c.pos.col,"#ffffff"]);}else await rays(a,c);}
        else{sfx("burn");a.forEach(h=>impact(h.uid,h.n,"#ff8a5a"));await wait(380);}}}
    }finally{if(F===f)f.playing=false;}}

  // ---------- fin d'un sort : flèche, événements, puis bonus, étourdissement, déplacements ; le plateau est redessiné à ce moment
  async function endSpell(c){const f=F;if(!f)return;try{
      const now=look(),fx=window.rbFx||{},diff=[],moved=[],dead=new Set(f.ev.filter(e=>e.t==="die").map(e=>e.uid)),aim=new Set();c.meteor=METEOR.has((C[c.k]||{}).name);
      f.from.forEach((b,id)=>{const a=now.get(id);if(!a){if(!dead.has(id)&&!shown.dead.has(id))moved.push([id,true]);return;}
        if(a.b!==b.b)moved.push([id,false]);if(a.stun&&!b.stun)diff.push(["stun",id]);if(a.dmg<b.dmg)diff.push(["heal",id]);
        if(a.sh>b.sh)diff.push(["shield",id]);else if(a.b===b.b&&a.m!==b.m&&a.dmg===b.dmg)diff.push([a.m>b.m?"buff":"debuff",id,a.m-b.m]);});
      f.ev.forEach(e=>{if((e.t==="dmg"&&e.src==null&&!c.meteor)||(e.t==="die"&&!f.ev.some(x=>x.uid===e.uid&&x.t==="dmg")))aim.add(e.uid);});[...diff,...moved].forEach(x=>aim.add(x[1]!==true&&x[1]!==false?x[1]:x[0]));
      if(aim.size&&fx.arrow){[...aim].slice(0,8).forEach(id=>{const e=elOf(id);if(e)fx.arrow(c.pos,box(e),c.pos.col);});await wait(270);}
      await play(c);if(F!==f)return;
      if(moved.length){let any=false;moved.forEach(([id,out])=>{const e=elOf(id);if(!e)return;any=true;gust(e,out);if(out)shown.dead.add(id);});if(any){sfx("move");await wait(400);}}
      if(diff.length){diff.forEach(([t,id,n])=>{const e=elOf(id);if(!e||!fx[t])return;fx[t](e,c.pos.col);if(n)num(box(e),(n>0?"+":"")+n,{size:.75,col:n>0?"#6be39a":"#c79bff"});});await wait(170);}
      const did=f.dirty&&(aim.size||c.meteor);if(F===f)thaw();if(did)await wait(200);
    }catch(e){}finally{if(F===f){thaw();F=null;}}}

  // appels : engine2.js (effet d'un sort), card-fx.js (fin d'un sort), resolveCombat
  window.rbSeqSpell=(args,run)=>{begin("spell");return run();};
  window.rbSeq={on:()=>!!(F&&F.g===G),kind:()=>F&&F.kind,endSpell,peut:can,
    // sort déjà résolu ailleurs (net_fx.js) : on garde l'ancien plateau à l'écran, on applique le nouveau, puis endSpell rejoue les événements
    distant(applique,ev){if(!begin("spell"))return false;const f=F;f.suit=true;applique();f.suit=false;if(F!==f)return false;f.ev=ev.slice();return true;},flush:async()=>{const f=F;if(!f||f.playing)return;await play();if(F===f)settle();},abort:()=>{const f=F;if(f){thaw();if(F===f)F=null;}}};
  RULES.layer("resolveCombat",{id:"fx_sequence:combat",order:55,file:"legacy/fx_sequence.js",note:"Combat rejoué dans l'ordre : coups, morts, Deathknells, nouvelles morts, puis bandeau"},_rc=>async function(){
    if(mcb()||F||!G||!G.combat||!begin("combat"))return _rc.apply(this,arguments);const f=F;
    try{return await _rc.apply(this,arguments);}finally{if(F===f){try{await play();}catch(e){}if(F===f){thaw();F=null;}}}});
  // un appui fait passer l'animation (et ne touche pas le plateau, encore dans son ancien état)
  const block=e=>{if(!F||!F.playing||!e.target.closest||!e.target.closest(".app,.rbc-stage"))return;F.pass();if(L)L.replaceChildren();e.preventDefault();e.stopPropagation();};
  addEventListener("click",block,true);

  // ---------- arrivée d'une unité : la carte descend et se pose, plus lourdement si elle coûte cher (anims.js)
  window.rbEnter=function(el,u){const c=C[u.k]||{};if(c.token||mcb())return false;const img=typeof cardImg==="function"&&cardImg(u.k);if(!img||(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(img)))return false;
    const q=box(el);if(!q.w||q.t>innerHeight||q.t+q.h<0)return false;const art=el.querySelector("img.art"),small=(art&&(art.currentSrc||art.src))||img; // petite image déjà à l'écran, le temps que la grande arrive
    const w=innerWidth<700?120:170,h=w*1.4,T=380*speed(),k=q.w/w,heavy=Math.min(1.6,.6+(c.e||0)*.13),col=u.owner==="P"?"#d9b45f":"#e39a5a";
    bit(`left:${q.x-w/2}px;top:${q.y-h/2}px;width:${w}px;height:${h}px;border-radius:11px;background:url("${typeof imgThumb==="function"?imgThumb(img,320):img}") center/cover,url("${small}") center/cover;box-shadow:0 20px 44px #000b,0 0 0 2px ${col}`,
      [{transform:"translateY(-170px) scale(.85) rotate(-8deg)",opacity:0},{transform:"translateY(-130px) scale(1.06) rotate(-3deg)",opacity:1,offset:.5},{transform:`translateY(0) scale(${k})`,opacity:1}],T,{ease:"ease-in"});
    el.animate([{opacity:0},{opacity:0}],{duration:T});el.animate([{transform:`scale(${1+.08*heavy},${1-.12*heavy})`},{transform:"scale(.97,1.04)",offset:.4},{transform:"none"}],{duration:260,delay:T});
    for(let i=0;i<(lite()?6:12);i++){const s=R(10,22),d=i%2?1:-1;bit(disc(q.x+d*R(0,q.w*.5),q.y+q.h*.48,s,i%3?"#a79c8a77":col+"66"),[{transform:"scale(.4)",opacity:0},{opacity:.85,offset:.05},{transform:`translate(${d*R(24,80)*heavy}px,${-R(0,24)}px) scale(1.4)`,opacity:0}],R(380,620),{delay:T});}
    if((c.e||0)>=6)setTimeout(()=>shake(5),T);return true;};
  // conquête : la couleur du joueur balaie le champ
  window.rbSweep=function(sec,s){const d=document.createElement("div");d.className="rbq-sweep";d.style.setProperty("--qc",s==="P"?"#d9b45faa":"#e2554faa");sec.appendChild(d);setTimeout(()=>d.remove(),950);};
})();
