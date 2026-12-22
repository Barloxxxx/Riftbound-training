// Sorts : un seul système pour toutes les cartes, sans animation écrite carte par carte.
//   1. LANCER  : la carte sort de la main, son illustration devient un sceau rond (donc chaque sort est reconnaissable) ;
//   2. TRAJET  : une façon de voyager par domaine (Furie, Esprit, Calme, Chaos, Ordre, Corps) ;
//   3. EFFET   : une façon d'arriver par famille (dégâts, bonus, malus, étourdi, bouclier, soin, renvoi, pioche, jeton, contre).
// À charger après legacy/fx_sequence.js. Ne touche ni aux règles ni au moteur : lit l'avant / après et habille.
// Seulement en « Animations complètes » (rbSeq ne tourne que dans ce mode). transform et opacité uniquement.
(function(){
  if(window.rbSceau||!window.rbSeq||!window.rbFx)return;
  const mob=()=>innerWidth<700, lite=()=>!!(window.rbLight&&rbLight());
  const speed=()=>{let b=1;try{if(G.active==="O"&&!(typeof NET!=="undefined"&&NET.on))b=({1:1,2:.72,4:.5})[APP_RUNTIME.preferences.botSpeed()]||1;}catch(e){}return b;};
  const sim=()=>(typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH);
  const sfx=k=>{try{SND.play(k);}catch(e){}};
  const R=(a,b)=>a+Math.random()*(b-a), N=n=>Math.max(1,Math.round(n*(lite()?.45:mob()?.7:1)));
  // c : couleur du domaine, h : cœur clair, d : ombre, p : particule
  const DOM={F:{c:"#ff5a36",h:"#ffd27a",d:"#7a1408",p:"braise"},M:{c:"#4aa3ff",h:"#e2f4ff",d:"#0d2f73",p:"eclat"},Ca:{c:"#3fcf86",h:"#dcffe6",d:"#0b4a30",p:"feuille"},
    Ch:{c:"#a866ff",h:"#f0c8ff",d:"#2c0c57",p:"brume"},Or:{c:"#f0c64a",h:"#fffbe0",d:"#6d4a08",p:"rayon"},B:{c:"#f0923c",h:"#ffe6c0",d:"#5f2f0b",p:"roche"},N:{c:"#c9b98f",h:"#fff",d:"#3a3222",p:"eclat"}};
  const domOf=k=>String((C[k]||{}).dom||"").split(/\s+/).find(d=>DOM[d])||"N";

  const st=document.createElement("style");st.id="rb-sceau";st.textContent=`
#sceau{position:fixed;inset:0;z-index:44;pointer-events:none;overflow:hidden;contain:strict}
#sceau i,#sceau svg{position:absolute;display:block;will-change:transform,opacity}
#sceau .carte{border-radius:11px;background-size:cover;background-position:center}
#sceau .rond{border-radius:50%;background-size:150%;background-position:50% 17%}
#sceau svg *{fill:none;stroke-linecap:round;stroke-linejoin:round}
#sceau .mot{font:900 26px/1 var(--display,Georgia),serif;letter-spacing:.14em;color:#fff;white-space:nowrap;text-shadow:0 2px 0 #000,0 0 18px var(--c),0 0 4px #000}
#sceau .nom{font:700 14px/1 var(--body-font,system-ui),sans-serif;color:#fff;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 8px #000}`;document.head.appendChild(st);

  // ---------- petites briques
  let Lr=null;const lay=()=>{if(!Lr||!Lr.isConnected){Lr=document.createElement("div");Lr.id="sceau";document.body.appendChild(Lr);}return Lr;};
  const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height,x:r.left+r.width/2,y:r.top+r.height/2};};
  const uEl=id=>{const e=document.querySelector(`#mcb.on [data-mcu="${id}"]`)||document.querySelector(`.unit[data-u="${id}"]`);return e&&e.getBoundingClientRect().width?e:null;};
  function bit(css,kf,ms,o={}){const d=document.createElement("i");d.style.cssText=css;if(o.cls)d.className=o.cls;if(o.txt)d.textContent=o.txt;(o.in||lay()).appendChild(d);
    const a=d.animate(kf,{duration:ms,delay:o.delay||0,easing:o.ease||"linear",fill:o.keep?"both":"both"});if(!o.keep)a.onfinish=a.oncancel=()=>d.remove();return d;}
  const at=(x,y,w,h)=>`left:${(x-w/2).toFixed(1)}px;top:${(y-h/2).toFixed(1)}px;width:${w}px;height:${h}px;`;
  const EA="cubic-bezier(.2,.8,.2,1)", EIN="cubic-bezier(.6,0,.9,.5)";
  // textures dessinées une seule fois
  const TX=new Map();function tex(kind,D){const key=kind+D.c;if(TX.has(key))return TX.get(key);const c=document.createElement("canvas");c.width=c.height=96;const g=c.getContext("2d");g.translate(48,48);
    const rg=(r,s)=>{const q=g.createRadialGradient(0,0,0,0,0,r);s.forEach(([a,b])=>q.addColorStop(a,b));return q;};
    if(kind==="halo"){g.fillStyle=rg(48,[[0,"#fff"],[.22,D.h],[.45,D.c+"bb"],[.75,D.c+"33"],[1,D.c+"00"]]);g.fillRect(-48,-48,96,96);}
    if(kind==="braise"){g.fillStyle=rg(44,[[0,"#fff"],[.25,D.h],[.6,D.c],[1,D.c+"00"]]);g.scale(.62,1);g.beginPath();g.moveTo(0,-46);g.bezierCurveTo(46,-4,34,44,0,44);g.bezierCurveTo(-34,44,-46,-4,0,-46);g.fill();}
    if(kind==="eclat"){g.fillStyle=D.h;g.shadowColor=D.c;g.shadowBlur=14;g.beginPath();[[0,-40],[7,-7],[40,0],[7,7],[0,40],[-7,7],[-40,0],[-7,-7]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();}
    if(kind==="feuille"){const l=g.createLinearGradient(-40,0,40,0);l.addColorStop(0,D.c);l.addColorStop(1,D.h);g.fillStyle=l;g.beginPath();g.moveTo(-42,0);g.quadraticCurveTo(0,-32,42,0);g.quadraticCurveTo(0,32,-42,0);g.fill();g.strokeStyle=D.d;g.lineWidth=3;g.beginPath();g.moveTo(-38,0);g.lineTo(34,0);g.stroke();}
    if(kind==="brume"){g.fillStyle=rg(46,[[0,D.h+"dd"],[.3,D.c+"cc"],[.65,D.d+"99"],[1,D.d+"00"]]);g.fillRect(-48,-48,96,96);}
    if(kind==="rayon"){g.fillStyle=rg(46,[[0,"#fff"],[.4,D.h],[1,D.c+"00"]]);g.scale(.16,1);g.fillRect(-288,-48,576,96);}
    if(kind==="roche"){g.fillStyle=D.d;g.strokeStyle=D.c;g.lineWidth=5;g.beginPath();[[-30,-18],[-4,-38],[30,-20],[34,14],[6,36],[-30,22]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();g.stroke();g.fillStyle=D.c;g.beginPath();g.moveTo(-4,-38);g.lineTo(30,-20);g.lineTo(2,-4);g.fill();}
    const u=`url(${c.toDataURL()}) center/100% 100% no-repeat`;TX.set(key,u);return u;}
  const halo=(p,D,s,ms,o={})=>bit(at(p.x,p.y,s,s)+"background:"+tex("halo",D),[{transform:`scale(${o.a??.2})`,opacity:0},{transform:"scale(.8)",opacity:o.al??1,offset:.25},{transform:`scale(${o.b??1.25})`,opacity:0}],ms,{delay:o.delay,ease:"ease-out"});
  const anneau=(p,col,s,ms,o={})=>bit(at(p.x,p.y,s,s*(o.plat||1))+`border-radius:50%;box-sizing:border-box;border:${o.w||4}px solid ${col}`,[{transform:"scale(.12)",opacity:1},{transform:"scale(1)",opacity:0}],ms,{delay:o.delay,ease:EA});
  // gerbe de particules du domaine
  function gerbe(p,D,n,dist,ms,o={}){for(let i=0;i<N(n);i++){const a=o.dir!=null?o.dir+R(-o.cone,o.cone):R(0,6.283),d=R(dist*.35,dist),s=R(o.s0||9,o.s1||20)*(mob()?.8:1),x=Math.cos(a)*d,y=Math.sin(a)*d,r=D.p==="feuille"||D.p==="roche"?R(-400,400):a*57.3+90;
    bit(at(p.x+R(-6,6),p.y+R(-6,6),s,s)+"background:"+tex(D.p,D),[{transform:`rotate(${r*.3}deg) scale(.4)`,opacity:1},{transform:`translate(${x*.75}px,${y*.75}px) rotate(${r*.8}deg) scale(1)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y+(o.g??18)}px) rotate(${r}deg) scale(.2)`,opacity:0}],ms*R(.6,1.1),{ease:EA,delay:(o.delay||0)+R(0,60)});}}
  // particules qui montent (ou descendent) le long d'une unité
  function voile(q,D,n,ms,o={}){const up=o.down?-1:1;for(let i=0;i<N(n);i++){const s=R(8,17),x=q.l+R(0,q.w),y=o.down?q.t+R(-10,q.h*.3):q.t+q.h*R(.6,1.05);
    bit(at(x,y,s,s)+"background:"+tex(o.p||D.p,D),[{transform:"scale(.3)",opacity:0},{opacity:1,offset:.2},{transform:`translate(${R(-14,14)}px,${-up*R(q.h*.6,q.h*1.2)}px) rotate(${R(-160,160)}deg) scale(1)`,opacity:0}],ms*R(.7,1.1),{delay:R(0,ms*.45),ease:"ease-out"});}}
  const NS="http://www.w3.org/2000/svg";
  function dessin(html,ms){const s=document.createElementNS(NS,"svg");s.setAttribute("style","left:0;top:0;width:100%;height:100%");s.innerHTML=html;lay().appendChild(s);setTimeout(()=>s.remove(),ms);return s;}
  const trace=(el,ms,o={})=>{const L=el.getTotalLength();el.style.strokeDasharray=L;return el.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:ms,delay:o.delay||0,easing:o.ease||"ease-out",fill:"both"});};
  function secoue(p){const t=document.querySelector(".board");if(t)t.animate([{transform:"none"},{transform:`translate(${-p}px,${p*.5}px)`},{transform:`translate(${p*.7}px,${-p*.4}px)`},{transform:"none"}],{duration:280});}

  // ---------- un appui fait passer
  let passe=null,actif=false;
  const wait=ms=>passe&&passe.oui?Promise.resolve():Promise.race([new Promise(r=>setTimeout(r,ms*speed())),passe?passe.p:new Promise(()=>{})]);
  const neuf=()=>{let go;const p=new Promise(r=>go=r);passe={p,oui:false,go:()=>{passe.oui=true;go();}};};
  addEventListener("click",e=>{if(!actif||!passe||passe.oui||!e.target.closest||!e.target.closest(".app"))return;passe.go();if(Lr)Lr.replaceChildren();e.preventDefault();e.stopPropagation();},true);

  // ---------- 1. LANCER : la carte, puis le sceau
  const imgOf=k=>{const u=typeof cardImg==="function"?cardImg(k):"";return u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u))?u:"";};
  const petit=u=>typeof imgThumb==="function"?imgThumb(u,400):u;
  const charge=u=>u?Promise.race([new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=petit(u);}),new Promise(r=>setTimeout(r,350))]):Promise.resolve();
  const main=s=>{const e=document.querySelector(s==="P"?"#hand":".ohand, .arow.op .az.leg, .arow.op");return e?box(e):{x:innerWidth/2,y:s==="P"?innerHeight:0};};
  const TS=()=>mob()?86:120;
  // le sceau se pose loin des cibles : du côté opposé, à cheval sur le bord du plateau
  function foyer(s,vise){const b=document.querySelector("#bfs"),q=b?box(b):{x:innerWidth/2,y:innerHeight/2,t:200,h:300};const w=q.w||innerWidth;let f=.5;if(vise&&vise.length){const m=vise.reduce((a,e)=>a+box(e).x,0)/vise.length;f=m>q.x?.3:.7;if(mob())f=m>q.x?.28:.72;}
    return {x:q.x+w*(f-.5),y:s==="P"?q.t+q.h*(mob()?1.02:.96):q.t+q.h*(mob()?.06:.12)};}
  function sceau(p,k,D){const S=TS(),k0=speed(),u=imgOf(k),d=domOf(k);
    const g=document.createElement("i");g.style.cssText=at(p.x,p.y,S,S);lay().appendChild(g);
    bit(at(S/2,S/2,S*2.3,S*2.3)+"background:"+tex("halo",D),[{transform:"scale(.3)",opacity:0},{transform:"scale(1)",opacity:.75}],260*k0,{in:g,keep:1,ease:EA});
    const im=bit(at(S/2,S/2,S,S)+(u?`background-image:url("${petit(u)}");`:`background-color:${D.d};`)+`box-shadow:0 0 0 3px ${D.h},0 0 0 7px ${D.d},0 0 0 9px ${D.c},0 10px 30px #000a`,[{transform:"scale(.9)",opacity:1},{transform:"scale(1)",opacity:1}],200*k0,{in:g,keep:1,cls:"rond"});
    // couronne graduée, qui se dessine puis tourne
    const s=document.createElementNS(NS,"svg"),W=S*1.62;s.setAttribute("viewBox","-100 -100 200 200");s.setAttribute("style",at(S/2,S/2,W,W));
    let m="";for(let i=0;i<24;i++){const a=i*Math.PI/12,l=i%6?7:15;m+=`M${(Math.cos(a)*(94-l)).toFixed(1)} ${(Math.sin(a)*(94-l)).toFixed(1)}L${(Math.cos(a)*94).toFixed(1)} ${(Math.sin(a)*94).toFixed(1)}`;}
    s.innerHTML=`<circle r="96" stroke="${D.c}" stroke-width="2.5"/><path d="${m}" stroke="${D.h}" stroke-width="2.5"/><path d="M0-90L78 45L-78 45ZM0 90L78-45L-78-45Z" stroke="${D.c}" stroke-opacity=".55" stroke-width="1.5"/>`;g.insertBefore(s,im);
    s.animate([{transform:"rotate(-120deg) scale(.5)",opacity:0},{transform:"rotate(0deg) scale(1)",opacity:1}],{duration:380*k0,easing:EA,fill:"backwards"});s.animate([{transform:"rotate(0)"},{transform:"rotate(150deg)"}],{duration:3600,delay:380*k0});
    // la vraie rune du domaine, en médaille
    const ru=typeof runeImg==="function"&&d!=="N"?runeImg(d):null;if(ru)bit(at(S/2,S*1.02,S*.3,S*.3)+`border-radius:50%;background:url("${petit(ru)}") 50% 44%/210%;box-shadow:0 0 0 2px ${D.h},0 3px 8px #000`,[{transform:"scale(0)"},{transform:"scale(1.25)",offset:.7},{transform:"scale(1)"}],300*k0,{in:g,keep:1,delay:160*k0});
    return {el:g,p,S,part(){g.animate([{transform:"scale(1)",opacity:1},{transform:"scale(1.14)",opacity:1,offset:.35},{transform:"scale(.2)",opacity:0}],{duration:300*speed(),easing:EIN,fill:"both"}).onfinish=()=>g.remove();},pousse(q){const a=Math.atan2(q.y-p.y,q.x-p.x);g.animate([{transform:"none"},{transform:`translate(${-Math.cos(a)*14}px,${-Math.sin(a)*14}px) scale(1.06)`,offset:.45},{transform:`translate(${Math.cos(a)*9}px,${Math.sin(a)*9}px) scale(.97)`,offset:.65},{transform:"none"}],{duration:320*speed()});}};}
  async function lancer(s,k,D,vise,montre){const u=imgOf(k),p=foyer(s,vise),k0=speed();if(u)await charge(u);
    const w=mob()?118:158,h=w*1.4;
    if(montre){const o=main(s);sfx("pickup");
      const c=bit(at(p.x,p.y,w,h)+(u?`background-image:url("${petit(u)}");`:`background-color:${D.d};`)+`box-shadow:0 0 0 2px ${D.c},0 18px 44px #000b,0 0 46px ${D.c}88`,
        [{transform:`translate(${o.x-p.x}px,${o.y-p.y}px) scale(.55) rotate(${s==="P"?9:-9}deg)`,clipPath:"circle(100% at 50% 34%)",opacity:.2,easing:EA},{transform:"translate(0,-8px) scale(1.06) rotate(-2deg)",opacity:1,offset:.42},{transform:"scale(1)",clipPath:"circle(100% at 50% 34%)",opacity:1,offset:.74,easing:EIN},{transform:`translateY(${h*.16}px) scale(1)`,clipPath:"circle(36% at 50% 34%)",opacity:1,offset:.97},{transform:`translateY(${h*.16}px)`,clipPath:"circle(34% at 50% 34%)",opacity:0}],860*k0,{cls:"carte"});
      bit(at(p.x,p.y+h/2+14,10,16)+"display:grid;place-items:center",[{opacity:0},{opacity:1,offset:.35},{opacity:1,offset:.7},{opacity:0,offset:.8},{opacity:0}],860*k0,{cls:"nom",txt:(C[k]||{}).name||""});
      await wait(810);if(passe.oui)return null;}
    sfx("charge");gerbe(p,D,14,TS()*1.25,620*k0,{s0:8,s1:16});anneau(p,D.h,TS()*2.6,480*k0,{w:3});const S=sceau(p,k,D);await wait(400);return passe.oui?null:S;}

  // ---------- 2. TRAJET : un par domaine. Renvoie la durée avant impact (ms, hors vitesse)
  const mix=(a,b,t)=>a+(b-a)*t;
  function suit(p,q,pt,D,ms,n,o={}){ // particules semées le long d'une courbe, chacune au passage
    for(let i=0;i<N(n);i++){const t=(i+.5)/N(n),e=pt(t),s=R(o.s0||10,o.s1||24);bit(at(e.x+R(-5,5),e.y+R(-5,5),s,s)+"background:"+tex(o.p||D.p,D),[{transform:`rotate(${R(0,360)}deg) scale(.3)`,opacity:0},{transform:`rotate(${R(0,360)}deg) scale(1)`,opacity:1,offset:.2},{transform:`translate(${R(-16,16)}px,${R(-14,22)}px) rotate(${R(0,500)}deg) scale(.2)`,opacity:0}],R(320,560)*speed(),{delay:t*ms});}}
  const courbe=(p,q,k)=>{const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,cx=(p.x+q.x)/2-dy/L*k,cy=(p.y+q.y)/2+dx/L*k;return t=>({x:(1-t)*(1-t)*p.x+2*t*(1-t)*cx+t*t*q.x,y:(1-t)*(1-t)*p.y+2*t*(1-t)*cy+t*t*q.y});};
  const le_long=(pt,f,n=14)=>Array.from({length:n+1},(_,i)=>f(pt(i/n),i/n,pt(Math.min(1,i/n+.02)),pt(Math.max(0,i/n-.02))));
  const TRAJET={
    F(p,q,D,ms,i){ // comète : boule de feu lourde, queue de flammes
      const pt=courbe(p,q,(i%2?-1:1)*R(50,90)*(q.x<p.x?-1:1)),s=mob()?34:46;
      suit(p,q,pt,D,ms,26,{s0:16,s1:36});
      for(const [z,o] of [[s*2.6,.8],[s,1]])bit(at(0,0,z,z)+"background:"+tex("halo",D),le_long(pt,(e,t)=>({transform:`translate(${e.x}px,${e.y}px) scale(${mix(.5,1.1,t)})`,opacity:o})),ms,{ease:"cubic-bezier(.5,0,.8,.6)"});},
    M(p,q,D,ms){ // arc électrique ramifié : il cherche sa cible puis claque
      const zig=(a,b,amp,n)=>{let d=`M${a.x} ${a.y}`;const L=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/L,ny=(b.x-a.x)/L;for(let i=1;i<n;i++){const k=R(-amp,amp);d+=`L${(mix(a.x,b.x,i/n)+nx*k).toFixed(1)} ${(mix(a.y,b.y,i/n)+ny*k).toFixed(1)}`;}return d+`L${b.x} ${b.y}`;};
      for(let i=0;i<3;i++){const t0=ms*(.12+i*.29),b=i<2?{x:mix(p.x,q.x,.45+i*.3)+R(-34,34),y:mix(p.y,q.y,.45+i*.3)+R(-26,26)}:q;setTimeout(()=>{if(passe&&passe.oui)return;const d=zig(p,b,i<2?16:22,9),m={x:mix(p.x,b.x,.55),y:mix(p.y,b.y,.55)};
        const s=dessin(`<path d="${d}" stroke="${D.c}" stroke-opacity=".45" stroke-width="${i<2?9:16}"/><path d="${d}" stroke="${D.h}" stroke-width="${i<2?2.5:4.5}"/><path d="${zig(m,{x:m.x+R(-70,70),y:m.y+R(-50,50)},9,5)}" stroke="${D.h}" stroke-width="2" stroke-opacity=".8"/>`,(i<2?170:360)*speed());
        s.animate(i<2?[{opacity:1},{opacity:.3},{opacity:.9},{opacity:0}]:[{opacity:1},{opacity:.35,offset:.2},{opacity:1,offset:.35},{opacity:0}],{duration:(i<2?160:340)*speed(),fill:"both"});halo(b,D,i<2?46:90,220*speed());},t0);}},
    Ca(p,q,D,ms){ // deux rubans de vent qui se croisent, avec des feuilles
      for(const k of [-1,1]){const pt=courbe(p,q,k*(mob()?46:80));const P=le_long(pt,e=>`${e.x.toFixed(1)} ${e.y.toFixed(1)}`,18).join("L");
        const s=dessin(`<path d="M${P}" stroke="${D.c}" stroke-opacity=".5" stroke-width="13"/><path d="M${P}" stroke="${D.h}" stroke-width="3"/>`,ms*1.75);
        s.querySelectorAll("path").forEach((e,i)=>{const L=e.getTotalLength(),v=L*.42;e.style.strokeDasharray=`${v} ${L*2}`;e.animate([{strokeDashoffset:v},{strokeDashoffset:-L}],{duration:ms*1.5,delay:i*30,easing:"ease-in-out",fill:"both"});});
        suit(p,q,pt,D,ms*1.05,11,{s0:12,s1:24});}},
    Ch(p,q,D,ms){ // trois ombres en spirale qui convergent
      const L=Math.hypot(q.x-p.x,q.y-p.y)||1,nx=-(q.y-p.y)/L,ny=(q.x-p.x)/L,A=mob()?40:66;
      for(let j=0;j<3;j++){const pt=t=>{const a=Math.sin(t*6.5+j*2.094)*A*Math.sin(Math.PI*Math.min(1,t*.96+.04));return {x:mix(p.x,q.x,t)+nx*a,y:mix(p.y,q.y,t)+ny*a};};
        suit(p,q,pt,D,ms,12,{s0:18,s1:38});bit(at(0,0,38,38)+"background:"+tex("halo",D),le_long(pt,(e,t)=>({transform:`translate(${e.x}px,${e.y}px) scale(${mix(.6,1,t)})`,opacity:1}),24),ms,{ease:"cubic-bezier(.4,0,.7,.8)"});}},
    Or(p,q,D,ms){ // le sceau appelle, la lumière tombe du ciel sur la cible
      const H=Math.max(160,q.y+(q.h||80)/2),w=(q.w||80)*1.15,k=speed(),b=q.y+(q.h||80)/2;suit(p,{x:p.x,y:p.y-150},t=>({x:p.x+R(-16,16),y:p.y-150*t}),D,ms*.4,9,{p:"halo",s0:12,s1:26});
      bit(at(q.x,b,w*1.7,w*.5)+`border-radius:50%;border:2px solid ${D.h};box-shadow:0 0 18px ${D.c},inset 0 0 18px ${D.c}`,[{transform:"scale(1.7)",opacity:0},{transform:"scale(1)",opacity:1,offset:.45},{transform:"scale(1)",opacity:1,offset:.8},{transform:"scale(1.2)",opacity:0}],ms*1.7);
      for(const [z,o,dl] of [[.16,1,.42],[1,.9,.66]])bit(`left:${q.x-w*z/2}px;top:${b-H}px;width:${w*z}px;height:${H}px;transform-origin:50% 0;background:linear-gradient(90deg,transparent,${D.c}88 22%,${D.h} 50%,${D.c}88 78%,transparent);border-radius:0 0 50% 50%/0 0 14px 14px`,[{transform:"scaleY(0)",opacity:o},{transform:"scaleY(1)",opacity:o,offset:.28},{transform:"scaleY(1) scaleX(1)",opacity:o,offset:.6},{transform:"scaleY(1) scaleX(.1)",opacity:0}],(z===1?620:420)*k,{delay:ms*dl,ease:"ease-out"});},
    B(p,q,D,ms){ // onde de choc au sol : des roches jaillissent jusqu'à la cible
      const n=mob()?6:9;secoue(3);for(let i=1;i<=n;i++){const t=i/(n+.4),x=mix(p.x,q.x,t),y=mix(p.y,q.y,t),dl=t*ms*.96,s=mix(24,50,t)*(mob()?.75:1);
        for(let j=0;j<2;j++)bit(at(x+R(-13,13),y+R(-6,6),s*R(.7,1.1),s*R(.8,1.2))+"background:"+tex("roche",D),[{transform:"translateY(16px) scale(0)",opacity:1},{transform:`translateY(-14px) rotate(${R(-30,30)}deg) scale(1.1)`,opacity:1,offset:.3},{transform:`translateY(-6px) rotate(${R(-40,40)}deg) scale(1)`,opacity:1,offset:.6},{transform:`translateY(14px) rotate(${R(-60,60)}deg) scale(.4)`,opacity:0}],R(420,600)*speed(),{delay:dl+j*30,ease:"ease-out"});
        bit(at(x,y+8,s*2,s*.8)+"background:"+tex("halo",D),[{transform:"scale(.2)",opacity:0},{transform:"scale(1)",opacity:.9,offset:.3},{transform:"scale(1.4)",opacity:0}],360*speed(),{delay:dl});}}
  };TRAJET.N=TRAJET.M;

  // ---------- 3. EFFET
  const saut=(e,kf,ms)=>e.animate(kf,{duration:ms*speed(),easing:"ease-out"});
  const EFFET={
    // marque de l'impact, selon le domaine (les chiffres de dégâts et la secousse restent ceux du site)
    burn(e,D){const q=box(e),k=speed();anneau(q,D.h,q.w*2.4,460*k,{w:5});anneau(q,D.c,q.w*3,620*k,{w:3,delay:70*k});gerbe(q,D,20,q.w*1.35,720*k,{s0:12,s1:28});halo(q,D,q.w*2.5,420*k);
      const r=Math.min(q.w,q.h);let d="";if(D.p==="eclat"||D.p==="roche")for(let i=0;i<5;i++){let a=R(0,6.28),x=q.x,y=q.y;d+=`M${x} ${y}`;for(let j=0;j<3;j++){a+=R(-.7,.7);x+=Math.cos(a)*r*.2;y+=Math.sin(a)*r*.2;d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;}}
      if(d){const s=dessin(`<path d="${d}" stroke="${D.h}" stroke-width="3"/>`,900*k);trace(s.firstChild,140*k);s.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0}],{duration:880*k,fill:"both"});}
      else bit(at(q.x,q.y,q.w*1.5,q.h*1.4)+"background:"+tex("brume",D),[{transform:"scale(.4)",opacity:.9},{transform:"scale(1.2)",opacity:0}],900*k,{ease:"ease-out"});},
    buff(e,D){const q=box(e),k=speed(),b=q.t+q.h;sfx("buff"); // des anneaux montent autour de l'unité, qui se soulève
      saut(e,[{transform:"none",filter:"none"},{transform:"translateY(-9px) scale(1.12)",filter:"brightness(1.5)",offset:.4},{transform:"translateY(-7px) scale(1.09)",filter:"brightness(1.25)",offset:.7},{transform:"none",filter:"none"}],820);
      for(let i=0;i<3;i++)bit(at(q.x,b,q.w*1.55,q.w*.46)+`border-radius:50%;box-sizing:border-box;border:${4-i}px solid ${i%2?D.c:D.h};box-shadow:0 0 12px ${D.c}`,[{transform:"scale(.5)",opacity:0},{transform:"scale(1)",opacity:1,offset:.2},{transform:`translateY(${-q.h*.95}px) scale(.96)`,opacity:.9,offset:.8},{transform:`translateY(${-q.h*1.12}px) scale(.6)`,opacity:0}],720*k,{delay:i*120*k,ease:"ease-in-out"});
      const w=q.w*.34;for(const [x,dl] of [[-.36,60],[.36,170],[0,280]]){const s=dessin(`<path d="M${q.x+x*q.w-w/2} ${b}l${w/2} ${-w*.55}l${w/2} ${w*.55}M${q.x+x*q.w-w/2} ${b+w*.5}l${w/2} ${-w*.55}l${w/2} ${w*.55}" stroke="${D.h}" stroke-width="5"/>`,1100*k);s.animate([{transform:"none",opacity:0},{opacity:1,offset:.25},{transform:`translateY(${-q.h*.85}px)`,opacity:0}],{duration:760*k,delay:dl*k,fill:"both",easing:"ease-out"});}
      voile(q,D,12,900*k);},
    debuff(e,D){const q=box(e),k=speed();sfx("debuff"); // un poids s'abat : les anneaux descendent et se resserrent, l'unité s'écrase
      saut(e,[{transform:"none",filter:"none"},{transform:"translateY(5px) scale(1.05,.84)",filter:"grayscale(.7) brightness(.6)",offset:.4},{transform:"translateY(3px) scale(1.02,.92)",filter:"grayscale(.6) brightness(.7)",offset:.7},{transform:"none",filter:"none"}],900);
      for(let i=0;i<3;i++)bit(at(q.x,q.t,q.w*1.8,q.w*.5)+`border-radius:50%;box-sizing:border-box;border:4px solid ${i%2?D.c:D.d};box-shadow:0 0 12px ${D.c}`,[{transform:"translateY(-26px) scale(1.25)",opacity:0},{opacity:1,offset:.25},{transform:`translateY(${q.h*(.35+i*.25)}px) scale(.72)`,opacity:1,offset:.65},{transform:`translateY(${q.h*(.4+i*.25)}px) scale(.6)`,opacity:0}],820*k,{delay:i*90*k,ease:"cubic-bezier(.5,0,.6,1)"});
      voile(q,D,12,900*k,{down:1,p:"brume"});},
    stun(e,D){const q=box(e),k=speed();try{SND.hit("zap",0);}catch(x){} // choc, puis des étoiles tournent au-dessus
      saut(e,[{transform:"none"},{transform:"rotate(-7deg) translateX(-5px)",filter:"brightness(1.9)",offset:.12},{transform:"rotate(5deg)",offset:.35},{transform:"rotate(-3deg)",filter:"brightness(.8)",offset:.65},{transform:"none"}],1000);
      halo(q,D,q.w*2.3,360*k);anneau(q,D.h,q.w*2.2,420*k,{w:4});const E=DOM.Or,rx=q.w*.52,ry=q.w*.15,y=q.t+4,n=5;
      bit(at(q.x,y,rx*2,ry*2)+`border-radius:50%;box-sizing:border-box;border:2px solid ${E.c}aa`,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],1300*k);
      for(let i=0;i<n;i++)bit(at(q.x,y,20,20)+"background:"+tex("eclat",E),Array.from({length:17},(_,j)=>{const a=i/n*6.283+j/16*9.4,z=(Math.sin(a)+1)/2;return {transform:`translate(${(Math.cos(a)*rx).toFixed(1)}px,${(Math.sin(a)*ry).toFixed(1)}px) scale(${(.55+z*.6).toFixed(2)})`,opacity:j===0||j===16?0:.55+z*.45};}),1300*k);},
    shield(e,D){const q=box(e),k=speed(),S=Math.max(q.w,q.h)*1.28;sfx("shield"); // dôme d'hexagones qui se ferme
      let h="";const hex=(x,y,r)=>"M"+Array.from({length:6},(_,i)=>`${(x+r*Math.cos(i*1.0472+.5236)).toFixed(1)} ${(y+r*Math.sin(i*1.0472+.5236)).toFixed(1)}`).join("L")+"Z";
      const g=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=(a+b/2)*31.2,y=b*27;if(Math.hypot(x,y)<60)g.push([x,y]);}
      h=g.map(([x,y])=>`<path d="${hex(x,y,16.5)}" stroke="${D.h}" stroke-width="1.6" style="fill:${D.c}2e"/>`).join("");const s=document.createElementNS(NS,"svg");s.setAttribute("viewBox","-82 -82 164 164");s.setAttribute("style",at(q.x,q.y,S,S));s.innerHTML=`<circle r="78" stroke="${D.h}" stroke-width="3" style="fill:${D.c}22"/>`+h;lay().appendChild(s);
      [...s.querySelectorAll("path")].forEach((p,i)=>{p.style.transformBox="fill-box";p.style.transformOrigin="center";p.animate([{transform:"scale(0)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.6},{transform:"scale(1)",opacity:.8}],{duration:260*k,delay:Math.hypot(...g[i])*3.6*k,easing:"ease-out",fill:"both"});});
      s.animate([{transform:"scale(1.25)",opacity:0},{transform:"scale(1)",opacity:1,offset:.25},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(1.1)",opacity:0}],{duration:1250*k,fill:"both"}).onfinish=()=>s.remove();},
    heal(e){const q=box(e),k=speed(),D=DOM.Ca;sfx("heal");voile(q,D,16,1000*k);halo(q,D,q.w*2,800*k,{al:.8});for(let i=0;i<4;i++){const x=q.x+R(-.4,.4)*q.w,y=q.t+q.h*R(.4,.9);const s=dessin(`<path d="M${x-7} ${y}h14M${x} ${y-7}v14" stroke="${D.h}" stroke-width="5"/>`,1100*k);s.animate([{opacity:0},{opacity:1,offset:.3},{transform:`translateY(${-q.h*.6}px)`,opacity:0}],{duration:900*k,delay:i*80*k,fill:"both"});}},
    renvoi(e,D){const q=box(e),k=speed(),b=q.t+q.h*.95; // un cercle s'ouvre sous l'unité (le souffle du site l'emporte ensuite)
      bit(at(q.x,b,q.w*1.9,q.w*.62)+`border-radius:50%;background:radial-gradient(closest-side,${D.h},${D.c} 45%,${D.d}cc 75%,transparent)`,[{transform:"scale(0) rotate(0)",opacity:1},{transform:"scale(1)",opacity:1,offset:.35},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(0)",opacity:0}],1000*k,{ease:"ease-in-out"});voile(q,D,14,800*k);},
    jeton(e,D){const q=box(e),k=speed(),b=q.t+q.h; // colonne de lumière, l'unité en sort
      saut(e,[{transform:"translateY(26px) scale(.6)",opacity:0,filter:"brightness(3)"},{transform:"translateY(-6px) scale(1.08)",opacity:1,filter:"brightness(1.8)",offset:.6},{transform:"none",opacity:1,filter:"none"}],560);
      bit(`left:${q.l-6}px;top:${q.t-q.h*.7}px;width:${q.w+12}px;height:${q.h*1.7}px;transform-origin:50% 100%;background:linear-gradient(0deg,${D.h},${D.c}77 45%,transparent)`,[{transform:"scaleY(0)",opacity:.95},{transform:"scaleY(1)",opacity:.8,offset:.4},{transform:"scale(.2,1)",opacity:0}],720*k);anneau({x:q.x,y:b},D.h,q.w*2.2,620*k,{plat:.35});gerbe({x:q.x,y:b},D,8,q.w*.9,620*k,{dir:-1.57,cone:.9});}
  };
  // pioche : des étincelles rejoignent la main ; aucun autre effet : le sceau s'ouvre en grand
  function pioche(p,s,D,n){const h=main(s);for(let i=0;i<Math.min(4,n);i++){const q={x:h.x+(i-(n-1)/2)*46,y:h.y};const pt=courbe(p,q,(i%2?-1:1)*90),ms=520*speed();bit(at(0,0,34,46)+`border-radius:6px;background:linear-gradient(145deg,${D.h},${D.c});box-shadow:0 0 18px ${D.c}`,le_long(pt,(e,t)=>({transform:`translate(${e.x}px,${e.y}px) rotate(${t*360}deg) scale(${mix(.4,1,t)})`,opacity:t>.95?0:1})),ms,{delay:i*110*speed(),ease:"ease-in-out"});suit(p,q,pt,D,ms,8,{p:"halo",s0:8,s1:16});}sfx("draw");}
  function ouvre(p,D){const k=speed();for(let i=0;i<3;i++)anneau(p,i%2?D.c:D.h,TS()*(4+i*1.6),760*k,{w:5-i,delay:i*110*k});gerbe(p,D,30,TS()*2.3,900*k,{s0:12,s1:28});halo(p,D,TS()*4,560*k);}

  // ---------- CONTRE : le sort contré est montré, puis brisé en deux (avant : la croix barrait la carte qui contre)
  const attente=[];
  async function contre(s,k,vise){const k0=speed(),D=DOM[domOf(k)],V=DOM[domOf(vise)],u=imgOf(vise),c=imgOf(k),b=document.querySelector("#bfs"),q=b?box(b):{x:innerWidth/2,y:innerHeight/2};
    const w=mob()?128:178,h=w*1.4,y=q.y,x1=q.x-(mob()?w*.56:w*.72),x2=q.x+(mob()?w*.56:w*.72);await Promise.all([charge(u),charge(c)]);
    const face=(img,Z)=>(img?`background-image:url("${petit(img)}");`:`background-color:${Z.d};`)+`box-shadow:0 0 0 2px ${Z.c},0 18px 44px #000c;`;
    bit("inset:0;background:#05030c",[{opacity:0},{opacity:.62,offset:.12},{opacity:.62,offset:.86},{opacity:0}],2300*k0);
    const A=bit(at(x1,y,w,h)+face(u,V),[{transform:`translateY(${s==="P"?-120:120}px) scale(.7)`,opacity:0},{transform:"scale(1)",opacity:1}],260*k0,{cls:"carte",ease:EA,keep:1});sfx("pickup");await wait(480);
    const B=bit(at(x2,y,w,h)+face(c,D),[{transform:`translate(${innerWidth*.4}px,${s==="P"?120:-120}px) rotate(20deg)`,opacity:0},{transform:"translateX(0) rotate(0)",opacity:1,offset:.55},{transform:"translateX(22px) rotate(4deg)",opacity:1,offset:.75,easing:EIN},{transform:`translateX(${-w*.34}px) rotate(-7deg) scale(1.05)`,opacity:1}],620*k0,{cls:"carte",ease:EA,keep:1});await wait(620);
    if(!passe||!passe.oui){sfx("shatter");secoue(8);const p={x:q.x-w*.2,y};halo(p,D,w*2.6,480*k0);anneau(p,D.h,w*3,560*k0,{w:6});gerbe(p,D,26,w*1.4,800*k0,{s0:12,s1:26});A.remove();
      // le sort visé se brise le long d'une cassure
      for(const [cl,dx,r] of [["polygon(0 0,62% 0,44% 34%,58% 60%,36% 100%,0 100%)",-46,-13],["polygon(62% 0,100% 0,100% 100%,36% 100%,58% 60%,44% 34%)",26,11]])bit(at(x1,y,w,h)+face(u,V)+`clip-path:${cl}`,[{transform:"none",filter:"brightness(2.4)",opacity:1},{transform:`translateX(${dx*.4}px) rotate(${r*.4}deg)`,filter:"grayscale(1) brightness(.8)",opacity:1,offset:.35},{transform:`translate(${dx}px,150px) rotate(${r*2}deg)`,filter:"grayscale(1) brightness(.4)",opacity:0}],980*k0,{cls:"carte",ease:"ease-in"});
      const m=document.createElement("i");m.className="mot";m.textContent=tl("CONTRÉ","COUNTERED");m.style.cssText=`left:${q.x}px;top:${y+h/2+26}px;--c:${D.c}`;lay().appendChild(m);m.animate([{transform:"translate(-50%,-50%) scale(2)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.18},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.8},{transform:"translate(-50%,-50%)",opacity:0}],{duration:1050*k0,fill:"both"}).onfinish=()=>m.remove();
      B.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1050*k0,fill:"both"});await wait(1080);}
    A.remove();B.remove();}
  const estContre=k=>/contre (un|le|ce|cette|une) (sort|carte)|counter (a|that|target) spell/i.test((C[k]||{}).text||"");
  const pile=[];let resultat=null;
  RULES.layer("playCard",{id:"sorts:pile",order:94.5,file:"legacy/sorts.js",note:"Retient le sort en cours, l'état d'avant et le résultat"},_p=>async function(s,k){
    if(sim())return _p.apply(this,arguments);const e={s,k,contre:false};pile.push(e);if((C[k]||{}).type==="spell"&&typeof ANIM!=="undefined"&&ANIM==="full")charge(imgOf(k)); /* l'illustration du sceau arrive pendant le paiement */try{const r=await _p.apply(this,arguments);if(e.contre&&attente.length)await Promise.all(attente.splice(0));resultat={...e,montre:e.montre,ok:r!==false};return r;}finally{pile.splice(pile.indexOf(e),1);}});
  const _ap=afterPlayed;
  afterPlayed=function(s,k){const top=pile[pile.length-1];
    if(sim()||!top||top.k===k||!estContre(k)||typeof ANIM==="undefined"||ANIM!=="full"||document.hidden||matchMedia("(prefers-reduced-motion:reduce)").matches)return _ap.apply(this,arguments);
    // card-fx.js ne montre pas sa croix : ici, c'est le sort contré qui se brise
    window.rbContre=true;let r;try{r=_ap.apply(this,arguments);}finally{window.rbContre=false;}
    top.contre=true;if(!actif)neuf();actif=true;const p=contre(s,k,top.k).catch(()=>{}).then(()=>{actif=false;});attente.push(p);return r;};

  // ---------- l'état d'avant, comparé à la fin du sort
  const etat=()=>{const m=new Map();try{allUnits().forEach(u=>m.set(u.uid,{b:bfOf(u),dmg:u.dmg||0,stun:!!u.stun,m:might(u),sh:(u.tmp&&u.tmp.shield)||0,ready:u.ready}));}catch(e){}return {m,P:G.P.hand.length,O:G.O.hand.length};};
  let avant=null;const degats=new Set(),morts=new Set();
  const _seqSpell=window.rbSeqSpell;window.rbSeqSpell=(a,run)=>{if(!sim()){avant=etat();degats.clear();morts.clear();}return _seqSpell(a,run);};
  RULES.layer("spellDamage",{id:"sorts:degats",order:9001,file:"legacy/sorts.js",note:"Note les cibles des dégâts"},_s=>function(u){const a=u.dmg||0,r=_s.apply(this,arguments);if(!sim()&&(u.dmg||0)>a)degats.add(u.uid);return r;});

  RULES.layer("kill",{id:"sorts:morts",order:9001,file:"legacy/sorts.js",note:"Distingue une mort d'un renvoi en main"},_k=>function(u){if(!sim()&&u)morts.add(u.uid);return _k.apply(this,arguments);});
  // sort qui pose une question pendant son effet (Icathian Rain…) : on montre la carte avant la question, pas à la fin
  const annonce=async()=>{const t=pile[pile.length-1];if(sim()||actif||!t||t.montre||!rbSeq.on()||rbSeq.kind()!=="spell"||(C[t.k]||{}).type!=="spell")return;t.montre=true;neuf();actif=true;
    try{const D=DOM[domOf(t.k)],S=await lancer(t.s,t.k,D,[],t.s==="P");if(S){S.part();gerbe(S.p,D,20,TS()*1.8,700*speed());await wait(220);}}catch(e){}finally{actif=false;}};
  for(const [reg,noms] of [[RULES,["chooseUnit","chooseOpt"]],[VIEW,["pickUnitP","pickBFP","pickOptionP"]]])for(const n of noms)
    reg.layer(n,{id:"sorts:"+n,order:9001,file:"legacy/sorts.js",note:"Montre la carte avant une question posée pendant l'effet"},_c=>function(){if(sim()||!rbSeq.on())return _c.apply(this,arguments);return annonce().then(()=>_c.apply(this,arguments));});
  const _end=rbSeq.endSpell, base={...rbFx};
  rbSeq.endSpell=async function(c){
    const res=resultat;resultat=null;const w0=avant;avant=null;
    if(attente.length){await Promise.all(attente.splice(0));}
    if(!res||res.k!==c.k||!res.ok||res.contre||!w0||(C[c.k]||{}).type!=="spell")return _end.call(this,c);
    neuf();actif=true;const D=DOM[domOf(c.k)],dn=domOf(c.k),after=etat(),k0=speed();let S=null;
    try{
      const plan=[]; // [uid, effet]
      w0.m.forEach((b,id)=>{const a=after.m.get(id);if(degats.has(id))return;if(!a){plan.push([id,morts.has(id)?"mort":"renvoi"]);return;}
        if(a.b!==b.b)plan.push([id,"renvoi"]);else if(a.stun&&!b.stun||a.sh>b.sh||a.m!==b.m||a.dmg<b.dmg)plan.push([id,"autre"]);});
      const neufs=[...after.m.keys()].filter(id=>!w0.m.has(id)), n=c.s==="P"?after.P-w0.P:after.O-w0.O;
      // le site a déjà montré la carte adverse en grand : on repart d'elle ; les tiennes sont montrées ici
      S=res.montre?null:await lancer(c.s,c.k,D,[...plan.map(x=>x[0]),...degats].map(uEl).filter(Boolean),c.s==="P"&&!document.querySelector(".rbc-stage"));
      if(res.montre){Object.assign(rbFx,{arrow:null});}
      const p=S?S.p:foyer(c.s);c.pos={x:p.x,y:p.y,col:D.c};
      const vole=(e,ms,i)=>{const q=box(e);if(S)S.pousse(q);(TRAJET[dn]||TRAJET.N)(p,q,D,ms,i||0);};
      let i=0;const T=480;
      if(S&&plan.length){sfx("beam");plan.slice(0,8).forEach(([id])=>{const e=uEl(id);if(e)vole(e,T*k0,i++);});await wait(T);plan.forEach(([id,t])=>{const e=uEl(id);if(!e||passe.oui)return;if(t==="renvoi")EFFET.renvoi(e,D);if(t==="mort"){sfx("burn");EFFET.burn(e,D);}});}
      const rien=!plan.length&&!degats.size;
      if(S&&!passe.oui){if(n>0)pioche(p,c.s,D,n);if(rien){S.part();ouvre(p,D);await wait(n>0?620:480);}}
      // le site garde l'ordre (impact, chiffres, morts) ; il dessine avec nos effets le temps de ce sort
      rbFx.arrow=null; // la flèche fine est remplacée par le trajet
      rbFx.bolt=(o,q,col,ms)=>{const L=ms*1.6*k0;if(S)S.pousse(q);(TRAJET[dn]||TRAJET.N)(p,q,D,L,i++);};
      for(const t of ["burn","buff","debuff","stun","shield","heal"])rbFx[t]=e=>{try{EFFET[t](e,D);}catch(x){base[t](e,D.c);}};
      if(S&&!rien)setTimeout(()=>S.part(),degats.size?620*k0:60);
      await _end.call(this,c);
      neufs.forEach(id=>{const e=uEl(id);if(e)EFFET.jeton(e,D);});if(neufs.length)await wait(420);
    }catch(e){console.warn("sorts",e);await _end.call(this,c);}finally{Object.assign(rbFx,base);actif=false;degats.clear();morts.clear();if(S)setTimeout(()=>S.el.remove(),900);}
  };
  // en ligne, chez l'ami qui rejoint : le sort a été résolu chez l'hôte (net_fx.js)
  const distant=m=>{avant=etat();degats.clear();morts.clear();m.ev.forEach(e=>{if(e.t==="dmg")degats.add(e.uid);if(e.t==="die")morts.add(e.uid);});resultat={s:m.s,k:m.k,ok:true,montre:!!m.suite};};
  const montreContre=async(s,k,vise)=>{neuf();actif=true;try{await contre(s,k,vise);}catch(e){}finally{actif=false;}};
  window.rbSceau={DOM,TRAJET,EFFET,estContre,distant,montreContre,centre:s=>{const q=main(s);return {x:q.x,y:q.y,col:"#fff"};}};
})();
