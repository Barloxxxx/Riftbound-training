// =====================================================================
// Plateau en relief : l'affichage de base des parties (la vue classique se choisit dans Options ou en pleine partie).
// Le plateau d'origine reste dans la page, invisible : il garde les règles, le bot et tous les clics.
// Ce fichier lit ce plateau après chaque render(), en dessine une version en 3D et lui renvoie les clics.
//
// - Rien n'est créé ni modifié si la vue classique est choisie (réglage par défaut : relief).
// - Elle sert contre le bot, en ligne, dans les puzzles et dans le bac à sable. Ailleurs (voir permis()), la vue classique revient toute seule.
// - De 761 à 999 px (tablettes), arena.js demande rbVue.moyen() pour construire le plateau ; voir ecranMoyen().
// - Règle de mise en page : chaque élément a une zone réservée sur la table (voir PLANS) et rien n'en sort.
//   Dans une zone, ranger() cherche la plus grande taille qui tient sans que deux cartes se touchent
//   (une carte épuisée est couchée, elle compte donc pour sa largeur couchée), sur une ou plusieurs lignes.
// - Contrôle automatique des chevauchements : tests/e2e/plateau-relief.test.mjs.
// =====================================================================
(function(){
"use strict";
const p3dit=(fr,en)=>typeof tl==="function"?tl(fr,en):fr;
const p3haut=1.4,W0=100,H0=140;                       // une carte debout, en unités de la table
const $q=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let on=false,racine,scene,monde,main,mainO,pop,tw=new Map(),fixes={},plan=null,tour=0,U=1;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const p3vign=u=>{try{return imgThumb(u,400)||"";}catch(e){return u||"";}};
const dos=q=>(window.RB_BACKS&&window.RB_BACKS[q])||"";
const tel=()=>plan===PLANS.haut;

/* ---------- plans de table : paysage (ordinateur) et portrait (téléphone) ----------
   Chaque zone : [x, y, largeur, hauteur]. s : "O" adversaire (en haut), "P" joueur (en bas).
   Le plan s'étire pour remplir l'écran : W (paysage) ou H (portrait) varie entre les bornes de « jeu ». */
const PLANS={
  large:{W:1240,H:850,axe:"W",jeu:[1240,1640],bord:16,rx:27,persp:2100,cote:80,champMax:1.24,baseMax:.98,plateauMax:.5,pile:78,
    camp(s){const y=s==="O"?8:688,h=154,W=this.W,jw=Math.max(42,Math.round(30*U)),rw=Math.round(176+(W-1240)*.22),rx=W-202-jw-rw,bw=rx-14-208;return {leg:[14,y,86,h],ch:[108,y,86,h],base:[208,y,bw,h],unites:[218,y+11,bw-134,h-20],plateau:[208+bw-114,y+11,104,h-20],
      runes:[rx,y+2,rw,h-4],jauge:[W-192-jw,y,jw,h],deck:[W-184,y,82,h],def:[W-92,y,82,h]};},
    champ(i){const w=(this.W-24)/2,x=i?16+w:8,y=172,h=506,b=Math.round(Math.max(90,Math.min(118,66*U))),m=(h-b)/2;return {x,y,w,h,bande:[x+8,y+m,w-16,b],O:[x+12,y+11,w-24,m-13],P:[x+12,y+m+b+2,w-24,m-13]};}},
  haut:{W:640,H:900,axe:"H",jeu:[840,1240],bord:9,rx:17,persp:1500,cote:54,champMax:1.14,baseMax:.86,plateauMax:.46,pile:52,
    camp(s){const o=s==="O",H=this.H,h=104,k=Math.round(100+(H-840)*.09),y=o?6:H-6-h,b=o?y+h+8:y-8-k;return {leg:[8,y,54,h],ch:[70,y,54,h],base:[6,b,628,k],unites:[14,b+8,486,k-15],plateau:[512,b+8,114,k-15],
      runes:[134,y,o?224:292,h],jauge:[o?364:432,y,50,h],main:o?[424,y,74,h]:null,deck:[508,y,56,h],def:[574,y,56,h]};},
    champ(i){const o=this.camp("O").base,p=this.camp("P").base,y=o[1]+o[3]+9,h=p[1]-9-y,x=i?323:5,w=312,b=Math.round(Math.max(76,Math.min(96,44*U))),m=(h-b)/2;return {x,y,w,h,bande:[x+5,y+m,w-10,b],O:[x+8,y+8,w-16,m-10],P:[x+8,y+m+b+2,w-16,m-10]};}}};

/* ---------- une carte posée sur la table ----------
   .p3-o : le point où elle est posée (place + taille) ; .p3-i : son emprise, droite ; .p3-ro : la carte, couchée si épuisée */
function objet(id,cls,face,etiq=""){let o=tw.get(id);if(!o){const e=document.createElement("div");e.className="p3-o "+cls;e.innerHTML=`<div class="p3-i"><div class="p3-ro">${face}</div>${etiq}</div>`;monde.appendChild(e);o={id,e,i:e.firstChild,neuf:true,kf:face};o.ro=o.i.firstChild;o.ro.style.transition="none";tw.set(id,o);}
  else if(o.kf!==face){o.kf=face;o.ro.innerHTML=face;}
  o.vu=tour;return o;}
function place(o,x,y,s=1,ex=false,z=2){
  const w=ex?H0:W0,h=ex?W0:H0,t=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z}px) scale(${s.toFixed(3)})`;
  o.pos={x,y,s,ex,z,w:w*s,h:h*s};
  if(o.neuf){o.neuf=false;if(o.depart){o.e.style.transition="none";o.e.style.transform=o.depart(x,y,s);o.e.style.opacity=0;void o.e.offsetWidth;o.e.style.transition="";o.e.style.opacity=1;}void o.ro.offsetWidth;o.ro.style.transition="";}
  if(o.t!==t){o.t=t;o.e.style.transform=t;}
  if(o.ex!==ex){o.ex=ex;o.i.style.cssText=`width:${w}px;height:${h}px;left:${-w/2}px;top:${-h/2}px`;o.ro.style.transform=ex?"rotateZ(90deg)":"none";}
  const px=W0*s/U,k=Math.max(.8,Math.min(px<50?3:2,U/s)),t2=px>=78?"g":px>=48?"m":"p";                       // taille des étiquettes : constante à l'écran
  if(o.k!==k.toFixed(2)){o.k=k.toFixed(2);o.e.style.setProperty("--k",o.k);}if(o.e.dataset.t!==t2)o.e.dataset.t=t2;const ic=px<70?"1":"0";if(o.e.dataset.i!==ic)o.e.dataset.i=ic;
  // un nom long s'écrit plus petit, pour ne jamais être coupé au milieu d'un mot
  if(o.mots){const f=Math.max(t2==="g"?.66:.62,Math.min(1,(w-(t2==="g"?15+14.5*o.chif:9)*k)/(o.mots*7*k))).toFixed(2);if(o.lf!==f){o.lf=f;o.e.style.setProperty("--f",f);}
    const q=(w-(o.st?48:22)*k)/((o.motcle||1)*6.4*k),g=q<.58?"0":Math.min(1,q).toFixed(2);if(o.lg!==g){o.lg=g;o.e.style.setProperty("--g",g);o.z.t.hidden=g==="0";}}}
const classes=(o,l)=>{const c="p3-o "+l.filter(Boolean).join(" ");if(o.e.className!==c)o.e.className=c;};
const lie=(o,orig)=>{o.orig=orig;if(orig)orig.__p3=o;};
const face=(u,nom)=>`<div class="p3-f">${u?`<img src="${esc(p3vign(u))}" alt="" draggable="false" onerror="this.remove()">`:""}<span>${esc(nom||"")}</span></div>`;
const dosCarte=q=>`<div class="p3-f p3-dos" style="background-image:url('${dos(q)}')"></div>`;
const met=(e,t)=>{if(e.textContent!==t)e.textContent=t;e.hidden=!t;};

/* range des cartes dans une zone : la plus grande taille qui tient, sans jamais se toucher */
function coupe(l,s,larg,g){const r=[[]];let w=0;for(const c of l){const k=(c.ex?H0:W0)*s;if(r[r.length-1].length&&w+g+k>larg+.01){r.push([]);w=0;}w+=(r[r.length-1].length?g:0)+k;r[r.length-1].push(c);}return r;}
function ranger(l,[x,y,w,h],smax,g=10,z=6,sens=0){
  if(!l.length)return;const haut=r=>r.every(c=>c.ex)?W0:H0,tient=s=>{if(l.some(c=>(c.ex?H0:W0)*s>w))return null;const r=coupe(l,s,w,g);return r.reduce((a,q)=>a+haut(q)*s,0)+(r.length-1)*g<=h+.01?r:null;};
  let a=.05,b=smax;if(tient(smax))a=smax;else for(let i=0;i<18;i++){const m=(a+b)/2;tient(m)?a=m:b=m;}
  const s=a;let r=coupe(l,s,w,g);
  // autant de lignes, mais équilibrées (3 + 2 plutôt que 4 + 1), sauf si ce mélange de cartes droites et couchées devient trop haut
  if(r.length>1){let lo=0,hi=w;for(let i=0;i<14;i++){const m=(lo+hi)/2,q=coupe(l,s,m,g);q.length<=r.length&&q.every(t=>t.reduce((v,c)=>v+(c.ex?H0:W0)*s+g,-g)<=m+.01)?hi=m:lo=m;}const q=coupe(l,s,hi,g);if(q.reduce((v,t)=>v+haut(t)*s,0)+(q.length-1)*g<=h+.01)r=q;}
  const tot=r.reduce((v,q)=>v+haut(q)*s,0)+(r.length-1)*g;let cy=y+(h-tot)/2,n=0;
  for(const q of r){const lw=q.reduce((v,c)=>v+(c.ex?H0:W0)*s+g,-g),hh=haut(q)*s;let cx=sens>0?x+w-lw:sens<0?x:x+(w-lw)/2;for(const c of q){const k=(c.ex?H0:W0)*s;place(c.o,cx+k/2,cy+hh/2,s*(c.sel?1.04:1),!!c.ex,c.sel?16:z+n*.05);cx+=k+g;n++;}cy+=hh+g;}
  return s;}

/* ---------- lecture du plateau d'origine ---------- */
const MOTS={"ÉTOURDIE":"Étourdie","STUNNED":"Stunned"};
function lireUnite(b,qui,ou){
  const w=b.closest(".unitwrap");if(w&&w.classList.contains("rb-dup"))return null;           // unités identiques : une seule carte et « ×3 », comme à plat
  const uid=b.dataset.u,cl=b.classList,u=(()=>{try{return allUnits().find(x=>String(x.uid)===uid);}catch(e){return null;}})();
  const art=$q(".art",b),src=b.dataset.zoom||(art&&art.src)||"",nom=($q(".n",b)||b).textContent;
  const o=objet("u"+uid,"p3-u",face(src,nom),`<div class="p3-t"></div><button type="button" class="p3-ac" tabindex="-1" hidden>${p3dit("Pouvoir","Ability")}</button><i class="p3-n" hidden></i><div class="p3-h"><div class="p3-l1"><i class="p3-eq" hidden></i><i class="p3-d" hidden></i></div><div class="p3-l2"><span class="p3-nm"></span><span class="p3-nc"></span><b class="p3-m"></b></div></div>`);
  if(!o.pret){o.pret=1;o.z={t:$q(".p3-t",o.i),ac:$q(".p3-ac",o.i),n:$q(".p3-n",o.i),l1:$q(".p3-l1",o.i),eq:$q(".p3-eq",o.i),d:$q(".p3-d",o.i),nm:$q(".p3-nm",o.i),nc:$q(".p3-nc",o.i),m:$q(".p3-m",o.i)};}
  if(o.neuf)o.depart=(x,y,s)=>`translate3d(${x}px,${y+(qui==="P"?170:-120)}px,160px) scale(${s*1.08})`;
  o.qui=qui;o.uid=uid;o.nom=nom;lie(o,b);const m=$q(".m",b),d=$q(".dmg",b),ex=cl.contains("ex"),Z=o.z;
  const mt=m?m.textContent.trim():"";if(Z.m.textContent!==mt){if(Z.m.textContent&&on)Z.m.animate([{scale:1},{scale:1.35},{scale:1}],{duration:480});Z.m.textContent=mt;}
  const mc="p3-m "+(m&&m.classList.contains("up")?"up":m&&m.classList.contains("down")?"down":"");if(Z.m.className!==mc)Z.m.className=mc;Z.m.hidden=!mt;
  const dg=u?u.dmg:d?parseInt(d.textContent)||0:0;met(Z.d,dg?dg+p3dit(" dég."," dmg"):"");if(Z.d.dataset.n!==String(dg)){Z.d.dataset.n=dg;Z.d.classList.toggle("court",dg>9);}
  met(Z.nm,nom);met(Z.nc,nom.split(",")[0]);o.mots=Math.max(...nom.split(/[\s-]+/).map(t=>t.length));o.chif=mt.length;const kw=$$(".cb-kw b",b).map(x=>x.textContent.replace(/\+true/i,"+1").trim()).map(x=>MOTS[x]||x),kt=kw.join("|");o.motcle=Math.max(1,...kw.slice(0,2).map(x=>x.length));if(o.kw!==kt){o.kw=kt;Z.t.innerHTML=kw.slice(0,2).map(x=>`<b>${esc(x)}</b>`).join("");}
  const ge=(u&&u.gear||[]).length;if(o.ge!==ge){o.ge=ge;Z.eq.hidden=!ge;Z.eq.innerHTML=ge?`<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/></svg>${ge}`:"";}
  const st=$q(".rb-stackn",b);met(Z.n,st?st.textContent:"");Z.n.orig=st;o.st=!!st;
  o.actions=w?$$(".ubtn",w).filter(x=>x.textContent.trim()).map(x=>({t:x.textContent.trim(),orig:x})):[];Z.ac.hidden=!o.actions.length;const hp=!!(ge||dg);Z.l1.hidden=!hp;
  const sel=cl.contains("sel");classes(o,["p3-u",qui,ex&&"ex",sel&&"sel",cl.contains("tgt")&&"tgt",cl.contains("cb-go")&&"go",u&&u.stun&&"stun",o.actions.length&&"pv",hp&&"hp"]);
  o.e.dataset.zoom=src;o.e.dataset.p3u=uid;o.e.setAttribute("aria-label",b.getAttribute("aria-label")||nom);o.ou=ou;
  return {o,ex,sel};}
function fixe(id,cls,html,[x,y,w,h],z=0){let f=fixes[id];if(!f){const e=document.createElement("div");monde.appendChild(e);f=fixes[id]={id,e};}
  if(f.h!==html){f.h=html;f.e.innerHTML=html;}const t=`translate3d(${x}px,${y}px,${z}px)`,k=t+w+"/"+h;if(f.t!==k){f.t=k;f.e.style.transform=t;f.e.style.width=w+"px";f.e.style.height=h+"px";}
  f.pos=[x,y,w,h];const c="p3-x "+cls;if(f.c!==c){f.c=c;f.e.className=c;}f.vu=tour;return f;}
/* jetons et équipements : les identiques forment une seule pile avec « ×5 » */
function pilesDe(l){const m=new Map();for(const g of l){const k=g.k+"|"+(g.ok?1:0)+"|"+(g.libre?1:0)+"|"+(g.lock||"");(m.get(k)||m.set(k,{...g,n:0,l:[]}).get(k)).n++;m.get(k).l.push(g);}return [...m.entries()];}
function lireGear(pre,s,l,boite,smax,sens=0){
  const t=pilesDe(l).map(([cle,g])=>{const im=cardImg(g.k)||"",o=objet(pre+s+cle,"p3-g",face(im,nm(g.k)),`<i class="p3-n" hidden></i>`);if(!o.n)o.n=$q(".p3-n",o.i);
    if(o.neuf)o.depart=(x,y,sc)=>`translate3d(${x}px,${y}px,200px) scale(${sc})`;
    o.e.dataset.zoom=im;o.nom=nm(g.k);met(o.n,g.n>1?"×"+g.n:"");const chips=g.l.map(x=>x.chip).filter(Boolean);
    lie(o,g.libre&&s==="P"?$q("#gearpill"):chips[0]||null);chips.forEach(c=>c.__p3=o);
    o.actions=g.libre?[]:chips.flatMap(c=>$$("button",c).filter(b=>!b.disabled&&b.textContent.trim())).map(b=>({t:b.textContent.trim(),orig:b}));
    // cinq Gold identiques proposent cinq fois la même chose : on ne garde qu'un bouton de chaque
    o.actions=o.actions.filter((a,i,q)=>q.findIndex(b=>b.t===a.t)===i);
    classes(o,["p3-g",s,!g.ok&&"ex",(g.libre?s==="P"&&$q("#gearpill.ok"):o.actions.length)&&"go",(o.actions.length||g.libre&&s==="P")&&"act"]);return {o,ex:!g.ok};});
  ranger(t,boite,smax,tel()?6:8,4,sens);}

// décor des champs sans carte (puzzles) : montagnes au nord, dunes au sud
const relief3=(c,l)=>`<svg class="p3-decor" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="320" fill="${c[0]}"/><circle cx="322" cy="58" r="17" fill="${c[1]}" opacity=".32"/>${l.map((d,i)=>`<path d="${d}" fill="${c[i+2]}"/>`).join("")}</svg>`;
const DECOR=[relief3(["#1d3358","#dce9ff","#37578a","#8fb0d8","#26446f","#16294a"],["M0 190L60 110L105 160L165 70L225 150L280 95L340 165L400 120V320H0Z","M165 70L188 101L172 96L160 108L146 95ZM280 95L298 116L282 112L268 118ZM60 110L74 126L60 124L49 126Z","M0 235L70 175L140 230L220 170L300 235L400 180V320H0Z","M0 285L90 240L190 280L290 235L400 275V320H0Z"]),
  relief3(["#5a3420","#ffe2a8","#8a5228","#a4662f","#6b3d1e","#432512"],["M0 170C70 120 130 130 200 165S330 190 400 130V320H0Z","M0 205C90 165 170 215 250 190S360 165 400 185V320H0Z","M0 245C80 215 150 265 240 235S350 215 400 240V320H0Z","M0 290C100 255 190 300 280 272S370 262 400 275V320H0Z"])];
const allume=c=>c.contains("dropzone")?c.contains("dropon")?" pose posee":" pose":"";       // endroit où la carte qu'on déplace peut aller (drag.js)
let attente=0;
// hors de render() aussi, une erreur de dessin rend la vue classique au lieu de bloquer la partie
const suis=()=>{try{lire();}catch(e){console.warn("plateau en relief",e);try{active(false);}catch(_){}}};
function lire(){
  if(!on||!racine||typeof G==="undefined"||!G||!G.P||!G.bfs)return;
  if(!permis()){accorde();return;}
  // le bot réfléchit en simulant des coups sur une copie de la partie : on ne dessine que la vraie
  if((typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH)){if(!attente)attente=setTimeout(()=>{attente=0;suis();},70);return;}
  const A=document.getElementById("arena"),bfs=$$("#bfs .bf");if(!A||bfs.length<2||!A.contains(bfs[0]))return;
  tour++;const p=plan,T=tel();camera();
  // en ligne : le bandeau « Partie en ligne » se range au-dessus de la table, à gauche, au lieu de couvrir la main ou les boutons
  if(enLigne()){const q=rect(racine),de=document.documentElement.style;de.setProperty("--p3nx",(q.left+8).toFixed(0)+"px");de.setProperty("--p3ny",(q.top+(T?5:8)).toFixed(0)+"px");}
  const cb=G.combat?bfs.findIndex((x,j)=>G.combat.b===j||G.combat.bf===j||x.classList.contains("combat")):-1;monde.classList.toggle("cbt",cb>=0&&!G.choose);
  // la pastille « 5 contre 7 » du site se pose pile au centre du champ disputé
  if(cb>=0){const c=p.champ(cb).bande,q=ecran(c[0]+c[2]/2,c[1]+c[3]/2),rr=rect(racine),de=document.documentElement.style;de.setProperty("--p3vx",(rr.left+q[0]).toFixed(0)+"px");de.setProperty("--p3vy",(rr.top+q[1]).toFixed(0)+"px");}
  racine.classList.toggle("choix",!!($q("#tgtbar")&&$q("#tgtbar").classList.contains("show")));
  // champs de bataille
  bfs.forEach((s,i)=>{const c=p.champ(i),b=G.bfs[i];if(!b)return;const cl=s.classList,ctrl=cl.contains("ctrl-P")?"P":cl.contains("ctrl-O")?"O":"";
    const img=$q(".bfart img",s),pk=$q("[data-pickbf]",s),dest=pk||$q(".dest",s),vise=!!pk||dest&&dest.classList.contains("show"),feu=cb===i||cl.contains("combat");
    const pO=$q(".rfpow .op",s),pP=$q(".rfpow .me",s),eff=$q(".bfeff",s),ct=$q(".ctrl",s);
    const f=fixe("bf"+i,`p3-bf ${ctrl} ${vise?"vise":""} ${feu?"feu":""}${allume(cl)}`,`<div class="p3-ch"><div class="p3-art">${img?`<img src="${esc(img.getAttribute("src"))}" alt="" draggable="false">`:DECOR[i%2]}</div></div>`,[c.x,c.y,c.w,c.h],3);
    f.orig=dest;f.e.dataset.bf=i;s.__p3={i:f.e};
    // à la souris, passer sur un champ n'ouvre pas sa carte (comme en vue classique) : clic droit pour la lire, appui long au doigt
    const za=$q(".bfart",s),lu=za&&za.dataset.zoom||"",cl2=matchMedia("(hover:hover)").matches?"lire":"zoom";for(const q of ["lire","zoom"])if(q===cl2&&lu)f.e.dataset[q]=lu;else delete f.e.dataset[q];
    const autres=$$("button",s).filter(x=>x.dataset.bmkt!==undefined&&!x.disabled).map(x=>({t:x.textContent.trim(),orig:x}));
    const n=fixe("bd"+i,`p3-bd ${ctrl}`,`<div class="p3-pw O">${esc(pO?pO.textContent:"0")}</div><div class="p3-nom"><b style="--f:${Math.min(1,(c.bande[2]-(T?50:80)*U-16*U)/(Math.max(...b.name.split(" ").map(t=>t.length))*(T?13:17)*.78*U)).toFixed(2)}">${esc(b.name)}</b>${T?"":`<small>${esc(eff?eff.textContent:"")}</small>`}${autres.length?`<button type="button" class="p3-ac" tabindex="-1">${esc(b.name)}</button>`:!T&&ctrl&&ct?`<em>${esc(ct.textContent)}</em>`:""}</div><div class="p3-pw P">${esc(pP?pP.textContent:"0")}</div>`,c.bande,5);
    // nom + effet + contrôle : si l'ensemble ne tient pas dans la bande, il s'écrit un peu plus petit
    const tn=[b.name,eff&&eff.textContent,ctrl,U.toFixed(2),p.W].join("|");if(n.tn!==tn){n.tn=tn;for(const f of [1,.93,.86,.79,.72]){n.e.style.setProperty("--c",f);if(n.e.scrollHeight<=n.e.offsetHeight)break;}}
    n.actions=autres;n.nom=b.name;if(lu&&cl2==="lire")n.e.dataset.lire=lu;else delete n.e.dataset.lire;
    // de chaque côté : les unités, et une colonne réservée pour les cartes cachées et les équipements posés là
    const gb=[...(G.P.gear||[]).map(g=>["P",g]),...(G.O.gear||[]).map(g=>["O",g])].filter(([,g])=>g.bf===i),chips=$$(".rdeploy .gchip",s),hid=$$(".facedown",s);
    for(const q of ["O","P"]){const z=c[q],hq=hid.filter(h=>h.classList.contains("mine")===(q==="P")),gq=gb.filter(g=>g[0]===q).map(([,g])=>({k:g.k,ok:g.ready,lock:g.lock,chip:chips[gb.findIndex(x=>x[1]===g)]}));
      const us=$$(q==="O"?".lane.op .unit":".lane.me .unit",s).map(u=>lireUnite(u,q,i)).filter(Boolean);
      const col=hq.length||gq.length?p.cote:0,e=col?8:0,x0=q==="O"?z[0]:z[0]+z[2]-col,dh=gq.length?(hq.length?z[3]/2-4:0):z[3];
      const hs=hq.map((h,j)=>{const o=objet("h"+i+"_"+j+q,"p3-cache",dosCarte("card"),`<b class="p3-qm">?</b>`);lie(o,h);o.nom=h.getAttribute("aria-label")||"";if(h.dataset.zoom)o.e.dataset.zoom=h.dataset.zoom;else delete o.e.dataset.zoom;classes(o,["p3-cache",q,h.classList.contains("cb-jouable")&&"go"]);
        if(o.neuf)o.depart=(x,y,sc)=>`translate3d(${x}px,${y+(q==="P"?100:-100)}px,220px) scale(${sc*1.2})`;return {o,ex:false};});
      if(hs.length)ranger(hs,[x0,z[1],col,dh],T?.5:.7,8,6);
      if(gq.length)lireGear("d"+i,q,gq,[x0,z[1]+(hq.length?z[3]/2+4:0),col,hq.length?z[3]/2-4:z[3]],T?.42:.6);
      ranger(us,[q==="O"?z[0]+col+e:z[0],z[1],z[2]-col-e,z[3]],p.champMax,T?8:12,8);}});
  // les deux camps
  for(const s of ["O","P"]){const L=p.camp(s),X=G[s],pw=p.pile,ps=pw/W0,ph=pw*p3haut,haut=z=>z[1]+ph/2+(T?0:4),ty=z=>z[1]+ph+(T?2:6),th=Math.max(T?25:22,Math.round((T?14.5:15)*U));
    const vb=s==="P"&&$q("#toBase.show");
    fixe("base"+s,"p3-base "+s+(vb?" vise":"")+(s==="P"&&$q("#pbase")?allume($q("#pbase").classList):"")+(G[s].base.length||(G[s].gear||[]).some(g=>g.bf==null)||(G[s].gearFree||[]).length?" plein":""),`<span>${s==="P"?p3dit("Ta base","Your base"):p3dit("Base adverse","Opponent's base")}</span>`,L.base,1).orig=s==="P"?$q("#toBase"):null;
    ranger($$((s==="P"?"#pbase":"#obase")+" .unit").map(u=>lireUnite(u,s,-1)).filter(Boolean),L.unites,p.baseMax,T?7:10,6,-1);
    // le coin des jetons et des équipements, à droite de la base
    const chB=$$(s==="P"?"#bgearP .gchip":"#bgearO .gchip"),gB=(X.gear||[]).filter(g=>g.bf==null||g.bf<0);
    lireGear("e",s,[...(X.gearFree||[]).map(k=>({k,ok:true,libre:true})),...gB.map((g,j)=>({k:g.k,ok:g.ready,chip:chB[j]}))],L.plateau,p.plateauMax,1);
    // Légende et champion
    const lz=$q(s==="P"?"#legend":"#oplegend"),lc=lz&&$q(".lcard:not(.champ)",lz),cc=lz&&(s==="P"?$q(".hcard.champ",lz):$$(".lcard",lz)[1]);
    if(lc&&(lc.dataset.zoom||$q("img",lc))){const im=lc.dataset.zoom||($q("img",lc)||{}).src,o=objet("L"+s,"p3-l",face(im,($q("b",lc)||lc).textContent),`<button type="button" class="p3-ac" tabindex="-1" hidden>${p3dit("Pouvoir","Ability")}</button>`);o.nom=($q("b",lc)||lc).textContent;lie(o,lc);o.e.dataset.zoom=im||"";
      o.actions=s==="P"?$$("button",lc).filter(b=>!b.disabled&&b.textContent.trim()).map(b=>({t:b.textContent.trim(),orig:b})):[];$q(".p3-ac",o.i).hidden=!o.actions.length;
      const us=!X.legendReady&&lc.classList.contains("used");classes(o,["p3-l",s,us&&"ex",o.actions.length&&"go act"]);const ls=us?Math.min(ps,L.leg[2]/H0):ps;place(o,L.leg[0]+L.leg[2]/2,haut(L.leg),ls,us,4);
      const xp=X.xp||0;fixe("xp"+s,"p3-txt xp",xp?`<b>${xp} XP</b>`:"",[L.leg[0],ty(L.leg),L.leg[2],th],3);}
    if(cc&&X.champ){const im=cc.dataset.zoom||cardImg(X.champ),o=objet("C"+s,"p3-l",face(im,nm(X.champ)));o.nom=nm(X.champ);lie(o,cc);o.e.dataset.zoom=im||"";classes(o,["p3-l","champ",s,cc.classList.contains("ok")&&"go"]);place(o,L.ch[0]+L.ch[2]/2,haut(L.ch),ps,false,4);}
    // runes : les prêtes d'abord, les épuisées couchées
    const inv=typeof NET!=="undefined"&&NET.on&&NET.role==="guest";
    if(inv)(X.runes||[]).forEach((r,i)=>{if(!r.p3)Object.defineProperty(r,"p3",{value:"r"+s+"i"+i,enumerable:false});});   // en ligne, l'invité reçoit une copie neuve de la partie à chaque action : la place de la rune sert de repère
    const rn=[...(X.runes||[])].sort((a,b)=>b.ready-a.ready);
    ranger(rn.map(r=>{if(!r.p3)Object.defineProperty(r,"p3",{value:"r"+s+(++nr),enumerable:false});const im=runeImg(r.dom)||"",o=objet(r.p3,"p3-r",`<div class="p3-f"><img src="${esc(p3vign(im))}" alt="" draggable="false"></div>`);
      if(o.neuf)o.depart=(x,y,sc)=>`translate3d(${L.jauge[0]+20}px,${L.jauge[1]+100}px,60px) scale(${sc})`;classes(o,["p3-r",r.ready?"":"ex"]);return {o,ex:!r.ready};}),L.runes,T?.34:.46,T?5:6,3,-1);
    const pool=X.pool||{},en=(X.runes||[]).filter(r=>r.ready).length+(pool.e||0),rec=["F","Ca","M","B","Ch","Or","X","L","A"].reduce((a,d)=>a+(pool[d]||0),0),rd=(X.runeDeck||[]).length;
    fixe("jg"+s,"p3-jg",`<b class="en" title="${p3dit("Énergie disponible","Energy available")}">${en}</b>${rec?`<b class="rec" title="${p3dit("Runes recyclées à dépenser","Recycled runes to spend")}">♻${rec}</b>`:""}${rec&&T?"":`<b class="rd" title="${p3dit("Runes restantes","Runes left")}" style="background-image:url('${dos("rune")}')"><u>${rd}</u></b>`}`,L.jauge,3);
    // deck et défausse, avec leur épaisseur ; le nombre est écrit dessous
    const n=(X.deck||[]).length,ep=n?Math.min(6,Math.ceil(n/7)):0,td=X.trash||[];
    const pil=(id,z,couches,vide)=>fixe(id,"p3-pile"+(vide?" vide":""),couches,[z[0]+(z[2]-pw)/2,haut(z)-ph/2,pw,ph],2);
    const dk=pil("dk"+s,L.deck,Array.from({length:ep},(_,i)=>`<i style="transform:translateZ(${i*1.6}px);background-image:url('${dos("card")}')"></i>`).join(""),!n);const od=$q(`.arow.${s==="P"?"me":"op"} .deck .apile`);if(od)od.__p3={i:dk.e};
    const nu=T||U>1.45;fixe("nd"+s,"p3-txt",nu?`<b>${n}</b>`:`Deck <b>${n}</b>`,[L.deck[0]-3,ty(L.deck),L.deck[2]+6,th],3);
    const te=$q("#arTP"+s),dz=te&&te.dataset.zoom||(td.length?cardImg(td[td.length-1]):""),ft=pil("tr"+s,L.def,td.length?`<i><img src="${esc(p3vign(dz||""))}" alt="" draggable="false"></i>`:"",!td.length);
    ft.orig=te;ft.nom=p3dit("Défausse","Trash");ft.actions=s==="P"?$$("#trashplay button,#rbanplay button").filter(b=>!b.disabled&&b.textContent.trim()).map(b=>({t:b.textContent.trim(),orig:b})):[];
    if(ft.actions.length&&te)ft.actions.push({t:p3dit("Voir la défausse","View trash"),orig:te});ft.e.classList.toggle("act",ft.actions.length>0);if(te)te.__p3={i:ft.e};if(dz)ft.e.dataset.zoom=dz;else delete ft.e.dataset.zoom;
    fixe("nt"+s,"p3-txt"+(ft.actions.length?" go":""),nu?`<b>${td.length}</b>`:`${p3dit("Défausse","Trash")} <b>${td.length}</b>`,[L.def[0]-3,ty(L.def),L.def[2]+6,th],3);
    ft.pos=[L.def[0]+(L.def[2]-pw)/2,haut(L.def)-ph/2,pw,ph];
    if(L.main){const k=(X.hand||[]).length,v=Math.min(k,5);const mo=fixe("mo"+s,"p3-mt",`<div>${Array.from({length:v},(_,i)=>`<i style="--i:${i-(v-1)/2};background-image:url('${dos("card")}')"></i>`).join("")}</div>`,[L.main[0],haut(L.main)-ph/2,L.main[2],ph],3);const oh=$q(".ohand");if(oh)oh.__p3={i:mo.e};
      fixe("nm"+s,"p3-txt",`<b>${k}</b>`,[L.main[0],ty(L.main),L.main[2],th],3);}}
  // d'autres boutons du jeu que cette vue ne connaît pas : ils restent accessibles près de « Ta base »
  const inc=$$("#arena button").filter(b=>!b.matches(CONNUS)&&!b.closest("#tgtbar,.hcard,.lcard,.gchip,#trashplay,#rbanplay,.rb-stackn")&&b.offsetWidth>0&&b.offsetHeight>0&&!b.disabled&&b.textContent.trim());
  const fb=fixes.baseP,lab=`<span>${p3dit("Ta base","Your base")}</span>`+(inc.length?`<button type="button" class="p3-ac" tabindex="-1">${p3dit("Autres actions","More actions")}</button>`:"");if(fb.h!==lab){fb.h=lab;fb.e.innerHTML=lab;}fb.actions=inc.map(b=>({t:b.textContent.trim(),orig:b}));fb.nom=p3dit("Autres actions","More actions");
  // ce qui n'est plus là : une unité part vers la défausse, le reste s'efface
  for(const id in fixes)if(fixes[id].vu!==tour){fixes[id].e.remove();delete fixes[id];}
  for(const [id,o] of tw)if(o.vu!==tour){tw.delete(id);if(o.uid&&o.pos){const q=(fixes["tr"+o.qui]||{}).pos;o.e.classList.add("part");if(q)o.e.style.transform=`translate3d(${q[0]+q[2]/2}px,${q[1]+q[3]/2}px,90px) rotateZ(160deg) scale(${p.pile/W0})`;setTimeout(()=>o.e.remove(),760);}else{o.e.classList.add("part","vite");setTimeout(()=>o.e.remove(),240);}}
  lireMain();if(popDe&&!(popDe.actions&&popDe.actions.length))ferme();}
let nr=0;
const CONNUS="[data-pickbf],[data-bmkt],.unit,.hcard,.apile,.dest,.facedown,#decklist,.trbtn,.rfmydl2,#mydecklist,#tgtcancel,#gearpill,.lgc,[data-eq]";

/* ---------- la main : à plat, face au joueur ; toutes les cartes tiennent dans la largeur ---------- */
const enLigne=()=>typeof NET!=="undefined"&&!!NET.on;
function mesures(){const bw=racine.clientWidth,bh=racine.clientHeight,T=tel(),cw=T?Math.min(88,bw/4.3):Math.min(134,bw/7.6,bh*.165);
  return {bw,bh,cw,bas:cw*p3haut*.62+(T?4:8),haut:T?(enLigne()?36:5):Math.max(44,Math.min(58,bh*.07))};}
function lireMain(){
  const h=$$("#hand .hcard"),n=h.length,M=mesures(),T=tel(),box=M.bw;let cw=M.cw;
  // la main se resserre avant de dépasser : angle, puis écart, puis taille
  let A,pas,over;for(let i=0;i<12;i++){A=n>1?Math.min(T?9:12,(n-1)*2.2)*Math.PI/180:0;over=cw/2*Math.cos(A)+cw*p3haut*Math.sin(A);pas=n>1?Math.min(cw*.94,(box/2-8-over)/((n-1)/2)):0;if(n<2||pas>=(T?27:cw*.42))break;cw*=.95;}
  while(main.children.length>n)main.lastChild.remove();
  h.forEach((c,i)=>{let e=main.children[i];if(!e){e=document.createElement("button");e.className="p3-hc";e.innerHTML='<img alt="" draggable="false" onload="this.style.opacity=1" onerror="this.style.opacity=0"><span></span>';main.appendChild(e);}
    const u=c.dataset.zoom||($q(".art",c)||{}).src||"",s=p3vign(u),im=e.firstChild;if(im.getAttribute("src")!==s)im.setAttribute("src",s);met(e.lastChild,($q(".nm",c)||c).textContent);
    e.dataset.zoom=u;e.setAttribute("aria-label",c.getAttribute("aria-label")||"");e.orig=c;c.__p3={i:e};
    const cl="p3-hc"+(c.classList.contains("ok")?" ok":"")+(c.classList.contains("sel")?" sel":"")+(e.classList.contains("pris")?" pris":"");if(e.className!==cl)e.className=cl;
    const m=(n-1)/2,t=m?(i-m)/m:0,css=`width:${cw.toFixed(1)}px;height:${(cw*p3haut).toFixed(1)}px;left:${(box/2+(i-m)*pas-cw/2).toFixed(1)}px;--a:${(t*A*180/Math.PI).toFixed(2)}deg;--y:${(t*t*(m*pas)*Math.tan(A/2)+cw/2*Math.sin(Math.abs(t)*A)).toFixed(1)}px;z-index:${10+i}`;if(e.c!==css){e.c=css;e.style.cssText=css;}});
  main.style.height=M.bas+"px";
  // la main adverse a sa bande à elle, derrière la table (sur téléphone : une place sur la table, voir plus haut)
  const k=((G.O&&G.O.hand)||[]).length,hc=M.haut-12,cle=T?"non":k+"/"+hc.toFixed(0);if(mainO.dataset.n!==cle){mainO.dataset.n=cle;const v=Math.min(k,12);mainO.innerHTML=T?"":Array.from({length:v},(_,i)=>`<i style="width:${(hc/p3haut).toFixed(1)}px;height:${hc.toFixed(1)}px;background-image:url('${dos("card")}')"></i>`).join("")+`<b>${k} ${p3dit("carte","card")}${k>1?"s":""}</b>`;}
  if(!T){const oh=$q(".ohand");if(oh)oh.__p3={i:mainO};}}

/* ---------- le petit menu d'une carte : ses pouvoirs, avec leur texte complet ---------- */
let popDe=null;
function ouvre(d,ancre){popDe=d;pop.innerHTML=`<b>${esc(d.nom||"")}</b>`;d.actions.forEach(a=>{const e=document.createElement("button");e.type="button";e.textContent=a.t;e.orig=a.orig;pop.appendChild(e);});pop.hidden=false;
  const r=rect(racine),q=rect(ancre),w=pop.offsetWidth,h=pop.offsetHeight;pop.style.left=Math.max(8,Math.min(r.width-w-8,q.left+q.width/2-r.left-w/2))+"px";let y=q.top-r.top-h-8;if(y<8)y=Math.min(r.height-h-8,q.bottom-r.top+8);pop.style.top=y+"px";}
function ferme(){popDe=null;if(pop)pop.hidden=true;}

/* ---------- caméra : la table entière tient toujours entre la bande du haut et la main ---------- */
function projette(p,s,rx,x,y){const a=rx*Math.PI/180,X=x-p.W/2,Y=y-p.H/2,f=p.persp/(p.persp-Y*Math.sin(a));return [X*s*f,Y*s*Math.cos(a)*f];}
let cam={};const T0=()=>tel()?2.4:9;                    // très petit téléphone : le texte cesse de grossir avant de déborder
function camera(){
  const M=mesures(),{bw,bh}=M;if(!bw||!bh)return;const cq=racine.classList.contains("choix")&&document.querySelector("#p3 #tgtbar.show");if(cq){const m=tel()?18:32,mx=Math.max(M.bas,bh*.21);const k=[cq.textContent,bw,bh].join("|");if(cq.dataset.k!==k){cq.dataset.k=k;for(const f of tel()?[14,13,12,11]:[15,14,13]){cq.style.setProperty("font-size",f+"px","important");if(cq.offsetHeight+m<=mx)break;}}M.bas=Math.max(M.bas,Math.min(mx,cq.offsetHeight+m));}const p=plan,rx=p.rx,B=p.bord+4,ep=tel()?12:20,h0=M.haut,h1=bh-M.bas-4;
  const taille=()=>{let a=.1,b=3;for(let i=0;i<20;i++){const s=(a+b)/2,g=projette(p,s,rx,-B,p.H+B),h=projette(p,s,rx,0,-B);-g[0]*2<=bw-(tel()?2:8)&&g[1]+ep*s-h[1]<=h1-h0?a=s:b=s;}return a;};
  // la table s'étire dans le sens où il reste de la place, sans que les cartes rapetissent
  const cle=[bw,bh].join("x");if(p.cle!==cle){p.cle=cle;const [d0,d1]=p.jeu;p[p.axe]=d0;const s0=taille();let d=d0;while(d+10<=d1){p[p.axe]=d+10;if(taille()<s0*.985)break;d+=10;}p[p.axe]=d;}
  const a=taille();
  const s=a,hy=projette(p,s,rx,0,-B)[1],by=projette(p,s,rx,0,p.H+B)[1]+ep*s,ty=h0+(h1-h0)/2-(by+hy)/2,tx=bw/2;U=Math.max(.8,Math.min(T0(),1/s));cam={s,rx,tx,ty,p};
  const t=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`,m=`scale(${s.toFixed(4)}) rotateX(${rx}deg) translate(${-p.W/2}px,${-p.H/2}px)`;
  if(scene.t!==t+m){scene.t=t+m;scene.style.transform=t;monde.style.transform=m;scene.style.perspective=p.persp+"px";monde.style.width=p.W+"px";monde.style.height=p.H+"px";monde.style.setProperty("--u",U.toFixed(3));
    const rr=rect(racine),c=p.champ(0),y=v=>(rr.top+projette(p,s,rx,p.W/2,v)[1]+ty).toFixed(0)+"px",de=document.documentElement.style;de.setProperty("--p3cx",(rr.left+bw/2).toFixed(0)+"px");de.setProperty("--p3y1",y(c.O[1]+c.O[3]/2));de.setProperty("--p3y2",y(c.P[1]+c.P[3]/2));mainO.style.height=M.haut+"px";}}
const ecran=(x,y)=>{const q=projette(cam.p,cam.s,cam.rx,x,y);return [q[0]+cam.tx,q[1]+cam.ty];};

/* ---------- les effets du site visent les cartes en relief ---------- */
const rect0=Element.prototype.getBoundingClientRect,rect=e=>rect0.call(e),anim0=Element.prototype.animate;
function detourne(){                              // appelé une seule fois, par creer() : sans relief, rien n'est modifié
Element.prototype.getBoundingClientRect=function(){const o=on&&this.__p3;return o&&o.i&&o.i.isConnected?rect0.call(o.i):rect0.call(this);};
Element.prototype.animate=function(k,o){const q=on&&this.__p3;if(q&&q.e&&q.pos&&this.classList.contains("unit"))try{const e=U/q.pos.s,kk=Array.isArray(k)?k.map(f=>typeof f.transform==="string"?{...f,transform:f.transform.replace(/(-?[\d.]+)px/g,(_,v)=>(v*e).toFixed(1)+"px")}:f):k;anim0.call(q.i,kk,o);}catch(e){}return anim0.call(this,k,o);};}

/* ---------- toucher et glisser ---------- */
let g=null;const agir=o=>{ferme();if(o&&o.isConnected){o.click();setTimeout(lire,30);}};
const fixeDe=e=>{for(const id in fixes)if(fixes[id].e===e)return fixes[id];return null;};
const origine=t=>{const h=t.closest(".p3-hc");if(h)return {e:h,orig:h.orig,main:true};const c=t.closest(".p3-o");if(c)for(const o of tw.values())if(o.e===c)return {e:c,o,orig:o.orig};return null;};
function bas(ev){if(ev.button)return;const c=origine(ev.target);if(!c||!c.orig||ev.target.closest(".p3-ac,.p3-n"))return;g={...c,x:ev.clientX,y:ev.clientY,id:ev.pointerId,glisse:false};}
function bouge(ev){if(!g||ev.pointerId!==g.id)return;const dx=ev.clientX-g.x,dy=ev.clientY-g.y;
  if(!g.glisse){if(Math.hypot(dx,dy)<9)return;const u=g.o&&g.o.uid&&g.o.qui==="P"&&!g.e.classList.contains("tgt"),ch=g.o&&g.o.id==="CP";
    g.d=g.main||u||ch?rbGlisse.prend(g.orig,u?"unit":"card",{clientX:g.x,clientY:g.y,pointerId:g.id}):null;if(!g.d){g=null;return;}
    g.glisse=true;ferme();document.body.classList.add("dragging");try{dispatchEvent(new Event("rb-drag"));}catch(_){}rbGlisse.allume(g.d);racine.classList.toggle("sort",!!g.d.sort);const z=document.getElementById("cardzoom");if(z)z.classList.remove("show");const q=rect(g.main?g.e:g.o.i),f=document.createElement("div");f.className="p3-fant";f.innerHTML=`<img src="${esc(p3vign(g.e.dataset.zoom))}" alt="">`;f.style.width=Math.max(70,Math.min(q.width,q.height))+"px";document.body.appendChild(f);g.f=f;g.e.classList.add("pris");}
  rbGlisse.vise(g.d,ev.clientX,ev.clientY);
  g.f.style.transform=`translate(${ev.clientX}px,${ev.clientY}px) translate(-50%,-60%) rotate(${Math.max(-12,Math.min(12,dx/22))}deg)`;}
function haut(ev){if(!g||ev.pointerId!==g.id)return;const d=g;g=null;if(!d.glisse)return;ev.preventDefault();d.f.remove();d.e.classList.remove("pris");racine.classList.remove("sort");document.body.classList.remove("dragging");muet=Date.now();
  if(ev.type==="pointercancel")rbGlisse.eteint();else rbGlisse.pose(d.d,ev.clientX,ev.clientY);setTimeout(suis,30);}
let muet=0;
function clic(ev){if(Date.now()-muet<350)return;const t=ev.target,p=t.closest(".p3-pop button");if(p)return agir(p.orig);if(t.closest(".p3-pop"))return;
  const deja=popDe;ferme();const c=origine(t),x=t.closest(".p3-x"),fx=x&&fixeDe(x);
  if(t.closest(".p3-n")&&t.closest(".p3-n").orig)return agir(t.closest(".p3-n").orig);                       // « ×3 » : déplie le groupe
  const d=c&&c.o||fx;if(d&&d.actions&&d.actions.length&&d!==deja&&(t.closest(".p3-ac")||!d.uid&&!G.choose&&!/^(bf|base)/.test(d.id)))return ouvre(d,d.i||t.closest(".p3-ac")||d.e);
  if(t.closest(".p3-ac"))return;
  if(c&&c.orig&&!(c.o&&/^([LC]O|LP|e|d)/.test(c.o.id)&&c.orig.id!=="gearpill")){
    // une unité posée sur un champ où l'on peut envoyer la sélection : le clic vise le champ
    const f=c.o&&c.o.ou>=0&&!c.e.classList.contains("tgt")&&!c.e.classList.contains("sel")&&fixes["bf"+c.o.ou];if(f&&f.orig&&(f.orig.dataset.pickbf||f.orig.classList.contains("show")&&c.o.qui==="O"))return agir(f.orig);return agir(c.orig);}
  if(c&&c.o&&c.o.ou==null&&/^(d\d)/.test(c.o.id)){const f=fixes["bf"+c.o.id[1]];if(f&&f.orig&&(f.orig.dataset.pickbf||f.orig.classList.contains("show")))return agir(f.orig);}
  const f=fx&&(/^bd/.test(fx.id)?fixes["bf"+fx.id[2]]:fx);if(f&&f.orig){const b=f.orig;if(b.classList.contains("dest")&&!b.classList.contains("show"))return;return agir(b);}}

/* ---------- mise en place ---------- */
function creer(){detourne();const b=$q(".board");racine=document.createElement("div");racine.id="p3";racine.innerHTML='<div class="p3-fond"></div><div class="p3-mo"></div><div class="p3-scene"><div class="p3-monde"><div class="p3-table"></div></div></div><div class="p3-main"></div><div class="p3-pop" role="dialog" aria-label="'+p3dit("Pouvoirs","Abilities")+'" hidden></div><div class="p3-bas">'+p3dit("Tourne ton téléphone à la verticale pour voir la table.","Turn your phone upright to see the table.")+'</div>';b.appendChild(racine);
  scene=$q(".p3-scene",racine);monde=$q(".p3-monde",racine);main=$q(".p3-main",racine);pop=$q(".p3-pop",racine);mainO=$q(".p3-mo",racine);
  racine.addEventListener("click",clic);racine.addEventListener("pointerdown",bas);addEventListener("pointermove",bouge);addEventListener("pointerup",haut);addEventListener("pointercancel",haut);racine.addEventListener("contextmenu",e=>{e.preventDefault();const c=e.target.closest("[data-zoom],[data-lire]"),u=c&&(c.dataset.zoom||c.dataset.lire);if(u&&matchMedia("(hover:hover)").matches)lirecarte(u);});racine.addEventListener("dragstart",e=>e.preventDefault());
  new MutationObserver(()=>suis()).observe(document.getElementById("arena"),{childList:true,subtree:true,attributes:true,attributeFilter:["class"],characterData:true});
  new ResizeObserver(()=>{taille();lire();}).observe(b);addEventListener("resize",()=>{ecranMoyen();if(on){taille();suis();}});}
let parImage=null;function lirecarte(u){if(!parImage){parImage=new Map();for(const k of Object.keys(C)){try{const v=cardImg(k);if(v&&!parImage.has(v))parImage.set(v,k);}catch(e){}}}
  const k=parImage.get(u);if(k&&window.mShowCard)return mShowCard(k);const z=document.getElementById("mzoom");if(z){z.innerHTML=`<img src="${esc(u)}" alt=""><div class="mzh">${p3dit("Touche pour fermer","Tap to close")}</div>`;z.classList.add("show");}}
function taille(){const a=plan,bd=racine.parentNode,vis=innerHeight-(rect(bd).top+scrollY)-8;racine.style.bottom=innerWidth>=1000&&!document.body.classList.contains("p3tab")&&vis>=430&&vis<bd.clientHeight-2?bd.clientHeight-vis+"px":"0";plan=racine.clientWidth<700||racine.clientHeight>racine.clientWidth*1.05?PLANS.haut:PLANS.large;racine.classList.toggle("tel",plan===PLANS.haut);racine.classList.toggle("bas",racine.clientHeight<230);if(a!==plan)ferme();
  monde.style.setProperty("--b",plan.bord+"px");}
/* la consigne « Choisis une unité » vit dans le plateau d'origine : on la prête à la vue en relief */
let consigne=null;function preteConsigne(v){const t=document.getElementById("tgtbar");if(!t)return;if(v&&t.parentNode!==racine){consigne=document.createComment("tgtbar");t.before(consigne);racine.appendChild(t);new MutationObserver(()=>suis()).observe(t,{attributes:true,attributeFilter:["class"]});}else if(!v&&consigne&&consigne.isConnected){consigne.replaceWith(t);consigne=null;}}
/* contre le bot, en ligne, dans les puzzles et dans le bac à sable. Leçons et première partie guidée posent leurs propres repères sur le plateau
   d'origine : elles restent en vue classique. Pour en ouvrir un, retirer sa condition et le tester. */
const permis=()=>permisHors()&&!!document.getElementById("arena");
function permisHors(){
  if(typeof G==="undefined"||!G||!G.P||!G.bfs)return false;
  if(G.tuto||G.guide)return false;
  if(typeof TUL!=="undefined"&&TUL)return false;
  const b=document.body.classList;return !b.contains("lc-on");}
const accorde=()=>{const v=vue==="relief"&&permis();if(v!==on)active(v);};
function active(v){on=!!v;if(!on&&racine){preteConsigne(false);ferme();}if(on&&!document.getElementById("arena")){on=false;return;}document.body.classList.toggle("p3on",on);if(on){if(!racine)creer();preteConsigne(true);ecranMoyen();taille();lire();}}
VIEW.layer("render",{id:"plateau-relief:render",order:9900,file:"legacy/plateau-relief.js",note:"Plateau en relief (3D), sauf si la vue classique est choisie"},_r=>function(){const r=_r.apply(this,arguments);if(vue==="relief"||on){try{accorde();if(on)lire();}catch(e){console.warn("plateau en relief",e);try{active(false);}catch(_){}}}try{if(racine)ecranMoyen();bouton();}catch(e){console.warn("plateau en relief : bouton",e);}return r;});
window.rbRelief={base:()=>fixes.baseP?rect(fixes.baseP.e):null,main:()=>rect(main),permis,active,actif:()=>on,lire,tw,fixes,ecran,plan:()=>plan,cam:()=>cam};

/* ---------- le réglage, dans Options : Classique ou En relief ---------- */
const CLE="rb_vue";let vue=(()=>{try{return APP_RUNTIME.storage.getItem(CLE);}catch(e){return null;}})()==="classique"?"classique":"relief";
function choisis(v){vue=v==="classique"?"classique":"relief";try{APP_RUNTIME.storage.setItem(CLE,vue);}catch(e){}try{accorde();if(typeof G!=="undefined"&&G&&G.P)render();}catch(e){}$$("[data-rbvue]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.rbvue===vue)));}
const ligneVue=()=>`<h3>${p3dit("Vue du plateau","Board view")}</h3><div class="rb-themes rb-vues" role="group" aria-label="${p3dit("Vue du plateau","Board view")}">${[["relief",p3dit("En relief (3D)","3D table"),p3dit("Une table vue de haut, avec les cartes posées dessus. Se change aussi en pleine partie.","A table seen from above, with the cards laid on it. You can also switch during a game.")],["classique",p3dit("Classique","Classic"),p3dit("Le plateau à plat.","The flat board.")]].map(([k,n,d])=>`<button type="button" data-rbvue="${k}" aria-pressed="${vue===k}"><b>${n}</b><span>${d}</span></button>`).join("")}</div>`;
const branche=()=>$$("[data-rbvue]").forEach(b=>b.onclick=()=>choisis(b.dataset.rbvue));
VIEW.layer("homeTab",{id:"plateau-relief:options",order:50,file:"legacy/plateau-relief.js",note:"Vue du plateau dans Options"},_h=>function(t){let h=_h.apply(this,arguments);if(t==="options"){const a="<h3>Apparence",b=h.includes(a)?a:'<div class="hrow">';h=h.replace(b,()=>ligneVue()+b);};return h;});
VIEW.layer("bindHome",{id:"plateau-relief:options",order:50,file:"legacy/plateau-relief.js",note:""},_b=>function(){const r=_b.apply(this,arguments);branche();return r;});
/* ---------- changer de vue en pleine partie : colonne d'actions (ordinateur, tablette) et menu ☰ (téléphone) ---------- */
const possible=()=>{const a=document.getElementById("arena")||moyen(true);return !!a&&(permis()||!document.getElementById("arena")&&permisHors());};
const bascule=()=>{choisis(vue==="relief"?"classique":"relief");};
const mot=()=>vue==="relief"?p3dit("Passer en vue classique","Switch to classic view"):p3dit("Passer en vue 3D","Switch to 3D view");
const icone='<svg viewBox="0 0 20 16" width="17" height="14" aria-hidden="true"><path d="M5 2h10l4 11H1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M3 7.5h14M10 2v11" stroke="currentColor" stroke-width="1.3"/></svg>';
function bouton(){
  const row=$q(".app>aside .actions .rfactrow");if(!row)return;let b=document.getElementById("rbvuebtn");
  if(!b){b=document.createElement("button");b.id="rbvuebtn";b.type="button";b.className="btn small";b.onclick=bascule;row.after(b);}
  const t=mot();if(b.dataset.t!==t){b.dataset.t=t;b.innerHTML=icone+`<span>${esc(t)}</span>`;}b.hidden=!possible();}
document.addEventListener("click",e=>{if(!e.target.closest||!e.target.closest("#mmenu,#mmsheet"))return;setTimeout(()=>{      // le menu ☰ se redessine à chaque ouverture
  const x=$q("#mmsheet.on .mmbox");if(!x||$q("#mmvue",x)||!possible())return;const b=document.createElement("button");b.id="mmvue";b.type="button";b.innerHTML=icone+`<span>${esc(mot())}</span>`;
  b.onclick=()=>{const f=document.getElementById("mmx");if(f)f.click();bascule();};$q("h4",x).after(b);},0);});

/* ---------- écrans moyens (761 à 999 px : tablettes, petites fenêtres) : la partie tient dans l'écran, les actions sur une ligne en bas ---------- */
const moyen=v=>(v||vue==="relief")&&innerWidth>760&&innerWidth<1000&&innerHeight>=500;
function ecranMoyen(){
  const b=document.body.classList,v=!!racine&&moyen(true)&&!!document.getElementById("arena")&&!b.contains("athome");if(b.contains("p3tab")!==v)b.toggle("p3tab",v);
  if(!v){if(b.contains("p3plus"))b.remove("p3plus");return;}
  const acts=$q(".app>aside .mactbar .actions");if(acts&&!document.getElementById("p3plusb")){const x=document.createElement("button");x.id="p3plusb";x.type="button";x.className="btn small";acts.appendChild(x);
    x.onclick=()=>{b.toggle("p3plus");plus();if(b.contains("p3plus"))x.closest(".panel").scrollIntoView({block:"start",behavior:"smooth"});else scrollTo({top:0,behavior:"smooth"});};}
  plus();const bd=$q(".app>.board"),pn=acts&&acts.closest(".panel");if(!bd||!pn)return;
  const h=Math.max(380,Math.floor(innerHeight-(rect(bd).top+scrollY)-(b.contains("p3plus")?64:rect(pn).height)-16))+"px",d=document.documentElement.style;if(d.getPropertyValue("--p3h")!==h)d.setProperty("--p3h",h);}
const plus=()=>{const x=document.getElementById("p3plusb"),o=document.body.classList.contains("p3plus");if(x){const t=o?p3dit("Fermer ▴","Close ▴"):p3dit("Plus ▾","More ▾");if(x.textContent!==t)x.textContent=t;x.setAttribute("aria-expanded",String(o));}};
new MutationObserver(()=>{const h=document.body.classList.contains("athome");if(h!==chezSoi){chezSoi=h;if(racine)ecranMoyen();}}).observe(document.body,{attributes:true,attributeFilter:["class"]});let chezSoi=document.body.classList.contains("athome");
window.rbVue={choisis,actuelle:()=>vue,moyen:()=>moyen()&&permisHors()};
const st=document.createElement("style");st.textContent=`
.board{position:relative}#p3{display:none}
body.p3on #arena{visibility:hidden}
body.p3on #p3{display:block;position:absolute;inset:0;border-radius:16px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;background:#07070f;isolation:isolate}
#p3 [hidden]{display:none!important}
#p3 button{letter-spacing:0;text-transform:none}
.p3-fond{position:absolute;inset:0;background:radial-gradient(60% 46% at 50% 34%,#3a2c78 0,#1a1640 46%,#07070f 100%)}
.p3-fond::after{content:"";position:absolute;inset:-20%;background:radial-gradient(circle at 22% 30%,#e8c67422 0,transparent 22%),radial-gradient(circle at 80% 62%,#4fa8ff1f 0,transparent 26%);animation:p3-lu 14s ease-in-out infinite alternate}
@keyframes p3-lu{to{transform:translate(5%,-4%) scale(1.12)}}
.p3-scene{position:absolute;left:0;top:0;width:0;height:0;perspective-origin:0 0}
.p3-monde{position:absolute;left:0;top:0;transform-style:preserve-3d;transform-origin:0 0;font-family:Manrope,system-ui,sans-serif;color:#fff}
.p3-table{position:absolute;inset:calc(var(--b,16px)*-1);border-radius:calc(var(--b,16px)*2);background:radial-gradient(90% 80% at 50% 50%,#2b2850,#17152f 70%,#100e22);border:3px solid #a8864a;box-sizing:border-box;box-shadow:inset 0 0 0 3px #0c0b1a,inset 0 0 90px #000a,0 7px 0 #3a2d18,0 12px 0 #20190e,0 40px 70px 6px #000}
.p3-x,.p3-o{position:absolute;left:0;top:0}
.p3-x{transform-style:preserve-3d}
/* carte : place et taille, puis emprise droite, puis la carte elle-même (couchée si épuisée) */
.p3-o{width:0;height:0;transition:transform .62s cubic-bezier(.3,.75,.25,1),opacity .3s;cursor:pointer}
.p3-i{position:absolute}
.p3-ro{position:absolute;left:50%;top:50%;width:100px;height:140px;margin:-70px 0 0 -50px;transition:transform .45s cubic-bezier(.3,.75,.25,1)}
.p3-f{position:absolute;inset:0;border-radius:7px;overflow:hidden;background:#231d3d center/100% 100%;box-shadow:0 0 0 1px #000,0 4px 7px #000a}.p3-f img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.p3-f span{padding:6px;display:block;font:700 12px/1.2 Manrope,sans-serif}.p3-f img+span{display:none}
.p3-dos{border-radius:7px}
/* unités : l'illustration, le nom et la Might (lisibles quelle que soit la taille) */
.p3-u .p3-f img{transform:scale(1.5);transform-origin:50% 31%}.p3-u.ex .p3-f img{transform:scale(1.95);transform-origin:50% 17%}
.p3-u.P .p3-f{box-shadow:0 0 0 2.5px #d9b45f,0 4px 8px #000b}.p3-u.O .p3-f{box-shadow:0 0 0 2.5px #d9713f,0 4px 8px #000b}
.ex>.p3-i>.p3-ro .p3-f img{filter:brightness(.82) saturate(.75)}.p3-l.ex>.p3-i>.p3-ro .p3-f img{filter:brightness(.7) saturate(.7)}.p3-r.ex>.p3-i>.p3-ro .p3-f img{filter:brightness(.55) saturate(.6)}.p3-g.ex>.p3-i>.p3-ro .p3-f img{filter:brightness(.72) saturate(.8)}
.p3-u.go .p3-f,.p3-g.go .p3-f,.p3-l.go .p3-f,.p3-cache.go .p3-f{box-shadow:0 0 0 2.5px #ffe08a,0 0 15px #ffcf5acc,0 4px 8px #000b}
.p3-u.sel .p3-f{box-shadow:0 0 0 4px #fff3c4,0 0 24px #ffd45e,0 18px 18px #000a}
.p3-u.tgt .p3-f{box-shadow:0 0 0 4px #ff5b45,0 0 22px #ff5b45;animation:p3-vi 1s ease-in-out infinite}
@keyframes p3-vi{50%{box-shadow:0 0 0 2px #ff5b45,0 0 8px #ff5b45}}
.p3-u.stun .p3-f{box-shadow:0 0 0 3px #a5d4ff,0 4px 8px #000b}
.p3-h{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;justify-content:flex-end;gap:calc(2px*var(--k,1));padding:calc(20px*var(--k,1)) calc(5px*var(--k,1)) calc(4px*var(--k,1));background:linear-gradient(transparent,#0a0913cc 26%,#0a0913f5 48%,#0a0913);border-radius:0 0 7px 7px;min-height:50%;max-height:100%;box-sizing:border-box;pointer-events:none}
.p3-l1,.p3-l2{display:flex;align-items:flex-end;justify-content:space-between;gap:calc(4px*var(--k,1))}
.p3-l1[hidden]{display:none}
.p3-nm{flex:1;min-width:0;font:700 calc(11.5px*var(--k,1)*var(--f,1))/1.14 Manrope,sans-serif;color:#fff;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;text-shadow:0 1px 2px #000}
.p3-m{flex:none;margin-left:auto;font:800 calc(23px*var(--k,1))/.9 Manrope,sans-serif;color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000}.p3-m.up{color:#74f0a8}.p3-m.down{color:#ff9d8a}
.p3-d{margin-left:auto;font:800 calc(11px*var(--k,1))/1 Manrope,sans-serif;padding:calc(3px*var(--k,1)) calc(5px*var(--k,1));border-radius:calc(5px*var(--k,1));background:#d63a2e;color:#fff;white-space:nowrap}
.p3-eq{display:flex;align-items:center;gap:calc(2px*var(--k,1));font:800 calc(11px*var(--k,1))/1 Manrope,sans-serif;padding:calc(2px*var(--k,1)) calc(5px*var(--k,1));border-radius:calc(8px*var(--k,1));background:#14121ce6;border:1px solid #e8c674;color:#ffe7a8}.p3-eq svg{width:calc(11px*var(--k,1));height:calc(11px*var(--k,1));fill:none;stroke:currentColor;stroke-width:2.6}
.p3-t{position:absolute;left:calc(4px*var(--k,1));top:calc(4px*var(--k,1));display:flex;flex-direction:column;align-items:flex-start;gap:calc(2px*var(--k,1));pointer-events:none}.p3-t b{font:700 calc(10.5px*var(--k,1)*var(--g,1))/1 Manrope,sans-serif;padding:calc(3px*var(--k,1)) calc(5px*var(--k,1));border-radius:calc(5px*var(--k,1));background:#0c0a18e0;color:#fff;white-space:nowrap}
.ex .p3-t b:nth-child(2){display:none}.p3-u.ex .p3-h{min-height:44%;background:linear-gradient(transparent,#0a0913b3 40%,#0a0913f0)}
.p3-n{position:absolute;right:calc(4px*var(--k,1));top:calc(4px*var(--k,1));font:800 calc(13px*var(--k,1))/1 Manrope,sans-serif;padding:calc(3px*var(--k,1)) calc(5px*var(--k,1));border-radius:calc(7px*var(--k,1));background:#11131c;border:1.5px solid #e8c674;color:#ffe08a;cursor:pointer}
/* petites cartes : seulement l'essentiel, plus gros */
.p3-nc,.p3-o[data-t=p] .p3-nm,.p3-o[data-t=p] .p3-t,.p3-o[data-t=p] .p3-eq{display:none}
.p3-o[data-t=m] .p3-t b:nth-child(2){display:none}.p3-u.ex.hp[data-t=m] .p3-t{display:none}.p3-o[data-t=m] .p3-m{font-size:calc(21px*var(--k,1))}
.p3-o[data-t=m] .p3-h,.p3-o[data-t=p] .p3-h{padding-top:calc(8px*var(--k,1))}
.p3-o[data-t=p] .p3-h{padding:calc(2px*var(--k,1));gap:0}.p3-o[data-t=p] .p3-m{font-size:calc(17px*var(--k,1))}.p3-o[data-t=p] .p3-d{font-size:0;padding:calc(1px*var(--k,1)) calc(3px*var(--k,1))}.p3-o[data-t=p] .p3-d::before{content:"−" attr(data-n);font-size:calc(11px*var(--k,1))}
.p3-o[data-t=p] .p3-n{top:calc(1px*var(--k,1));right:calc(1px*var(--k,1));font-size:calc(10px*var(--k,1));padding:calc(1px*var(--k,1)) calc(3px*var(--k,1))}
.p3-o.p3-g .p3-n{right:50%;top:50%;translate:50% -50%;font-size:calc(14px*var(--k,1))}
/* le nom passe au-dessus de la Might ; sur les plus petites, seulement le début (« Fiora »), sur une ligne */
.p3-o:is([data-t=m],[data-t=p]) .p3-l2{flex-wrap:wrap;gap:0}.p3-o[data-t=m] .p3-nm{flex:1 0 100%;overflow-wrap:anywhere}
.p3-o[data-t=p] .p3-nc{display:block;flex:1 0 100%;min-width:0;width:100%;font:700 calc(8.5px*var(--k,1))/1.15 Manrope,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-shadow:0 1px 2px #000}.p3-u.ex.hp[data-t=p] .p3-nc{display:none}
/* bouton « Pouvoir » : toujours dans la carte */
.p3-ac{position:absolute;left:50%;top:calc(4px*var(--k,1));translate:-50% 0;z-index:3;border:1.5px solid #fff3c4;background:#e8c674;color:#1a1408;border-radius:calc(8px*var(--k,1));font:800 calc(11px*var(--k,1))/1 Manrope,sans-serif;padding:calc(6px*var(--k,1)) calc(7px*var(--k,1));margin:0;min-height:0;min-width:0;cursor:pointer;white-space:nowrap;max-width:calc(100% - 6px);box-sizing:border-box;box-shadow:0 2px 6px #000a}
.p3-u.pv .p3-t{display:none}
.p3-u[data-t=m] .p3-ac,.p3-u[data-t=p] .p3-ac{font-size:0;padding:0;width:calc(25px*var(--k,1));height:calc(25px*var(--k,1));border-radius:50%;left:calc(3px*var(--k,1));top:calc(3px*var(--k,1));translate:none}.p3-u[data-t=m] .p3-ac::before,.p3-u[data-t=p] .p3-ac::before{content:"✦";font-size:calc(17px*var(--k,1));line-height:calc(22px*var(--k,1))}
.p3-l .p3-ac{top:auto;bottom:calc(5px*var(--k,1))}.p3-l[data-i="1"] .p3-ac{font-size:0;padding:0;width:calc(24px*var(--k,1));height:calc(24px*var(--k,1));border-radius:50%}.p3-l[data-i="1"] .p3-ac::before{content:"✦";font-size:calc(16px*var(--k,1));line-height:calc(21px*var(--k,1))}.tel .p3-l .p3-ac{font-size:0;padding:0;width:44px;height:44px;border-radius:50%}.tel .p3-l .p3-ac::before{content:"✦";font-size:30px;line-height:40px}
.p3-o.part{transition:transform .72s cubic-bezier(.5,0,.6,1),opacity .3s .46s;opacity:0!important;pointer-events:none}.p3-o.part .p3-f img{filter:grayscale(1) brightness(.8)}.p3-o.part.vite{transition:opacity .22s}.p3-o.part .p3-h>*,.p3-o.part .p3-t,.p3-o.part .p3-ac,.p3-o.part .p3-n{visibility:hidden}
/* champs de bataille */
.p3-bf{cursor:default}.p3-bf *{pointer-events:none}.p3-ch{position:absolute;inset:0;border-radius:14px;background:#151a36;border:2.5px solid #55608f;box-shadow:0 5px 0 #0b0b18,0 9px 16px #000b;transition:border-color .4s,box-shadow .4s;box-sizing:border-box}
.p3-art{position:absolute;inset:0;border-radius:12px;overflow:hidden}.p3-art img{position:absolute;left:50%;top:-51%;height:250%;transform:translateX(-50%);min-width:115%;object-fit:cover;opacity:.62}.p3-art::after{content:"";position:absolute;inset:0;background:linear-gradient(#07070f55,#07070f33 36%,#07070fb8 42% 58%,#07070f33 64%,#07070f55)}
.p3-bf.P .p3-ch{border-color:#ffd873;box-shadow:0 5px 0 #5c4519,0 0 20px #ffd87355}.p3-bf.O .p3-ch{border-color:#ff8f61;box-shadow:0 5px 0 #5a2c16,0 0 18px #ff8f6144}
.p3-bf.vise{cursor:pointer}.p3-bf.vise .p3-ch{border-color:#fff3c4;box-shadow:0 5px 0 #5c4519,0 0 0 4px #ffe08a88,0 0 26px #ffd45e;animation:p3-pu 1.1s ease-in-out infinite}@keyframes p3-pu{50%{filter:brightness(1.35)}}
/* pendant qu'on déplace une carte : les endroits possibles s'allument, celui où elle va tomber encore plus */
.p3-bf.pose .p3-ch{border:3px dashed #ffd873;box-shadow:0 5px 0 #5c4519,0 0 26px #ffd45eaa,inset 0 0 60px #ffd45e66}.p3-bf.posee .p3-ch{border:4px solid #fff3c4;box-shadow:0 5px 0 #5c4519,0 0 0 4px #ffe08a88,0 0 34px #ffd45e,inset 0 0 70px #ffd45e77}
.p3-base.pose{border:3px dashed #ffd873;background:#ffd45e1f;box-shadow:0 0 22px #ffd45e66}.p3-base.posee{border:4px solid #fff3c4;background:#ffd45e4d;box-shadow:0 0 0 4px #ffe08a88,0 0 34px #ffd45e}.p3-base.pose>span{color:#ffe9b0}
#p3.sort .p3-table{border-color:#ffe08a;box-shadow:0 0 0 4px #ffe08a88,0 0 60px #ffd45eaa}#p3.sort .p3-base.pose{border:2px dashed #ffffff26;background:#ffffff07;box-shadow:none}
.p3-bf.feu .p3-ch{border-color:#ff5b45;box-shadow:0 5px 0 #551611,0 0 28px #ff5b45aa,inset 0 0 60px #ff5b4544}
.p3-bd{display:flex;align-items:center;gap:calc(8px*var(--u,1));pointer-events:none}
.p3-nom{flex:1;min-width:0;text-align:center;text-shadow:0 1px 3px #000,0 0 8px #000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(2px*var(--u,1))}.p3-nom b{font:700 calc(17px*var(--u,1)*var(--f,1)*var(--c,1))/1.05 Cinzel,serif;color:#fff;display:block}.p3-nom small{font:500 calc(12px*var(--u,1)*var(--c,1))/1.22 Manrope,sans-serif;color:#eee6d2;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}.p3-nom>*{max-width:100%;box-sizing:border-box}.p3-nom em{font:700 calc(11px*var(--u,1)*var(--c,1))/1 Manrope,sans-serif;color:#ffd873}
.p3-bd.P .p3-nom b{color:#ffe08a}.p3-bd.O .p3-nom b,.p3-bd.O .p3-nom em{color:#ffb08a}.tel .p3-nom b{font-size:calc(13px*var(--u,1)*var(--f,1)*var(--c,1))}
.p3-pw{flex:none;min-width:calc(34px*var(--u,1));padding:0 .28em;height:calc(32px*var(--u,1));border-radius:calc(9px*var(--u,1));display:grid;place-items:center;font:800 calc(20px*var(--u,1))/1 Manrope,sans-serif;color:#1a1408;box-sizing:border-box}.p3-pw.O{background:#ef9566}.p3-pw.P{background:#e8c674}.tel .p3-pw{min-width:calc(25px*var(--u,1));height:calc(25px*var(--u,1));font-size:calc(16px*var(--u,1))}
.p3-bd .p3-ac,.p3-base .p3-ac{--k:var(--u,1);position:static;translate:none;pointer-events:auto}
.cbt .p3-bf:not(.feu) .p3-ch{filter:brightness(.5)}
/* bases, piles, compteurs */
.p3-base{border-radius:13px;border:2px dashed #ffffff26;background:#ffffff07;box-sizing:border-box}.p3-base{display:grid;place-items:center}.p3-base>span{font:700 calc(13px*var(--u,1))/1.15 Manrope,sans-serif;color:#ffffff80}.p3-base.plein>span{display:none}.p3-base .p3-ac{position:absolute;right:14px;top:0;translate:0 -56%;padding:3px 8px;left:auto}.p3-base.vise{border:3px solid #ffe08a;background:#ffd45e22;cursor:pointer}

.p3-pile{cursor:pointer}.p3-pile i{position:absolute;inset:0;border-radius:6px;background:#053a5c center/100% 100%;box-shadow:0 0 0 1px #000,0 2px 4px #0008;overflow:hidden}.p3-pile i img{width:100%;height:100%;object-fit:cover;display:block}.p3-pile.vide{border:2px dashed #ffffff2e;border-radius:8px;box-sizing:border-box}.p3-pile.act i{box-shadow:0 0 0 2.5px #ffe08a,0 0 15px #ffcf5acc}
.p3-txt{display:flex;align-items:center;justify-content:center;gap:.3em;font:600 calc(11px*var(--u,1))/.8 Manrope,sans-serif;color:#d9d3e8;white-space:nowrap;pointer-events:none}.p3-txt b{font-weight:800;font-size:1.12em;line-height:.8;color:#fff}.p3-txt.xp b{color:#ffe08a;font-size:1.05em}.tel .p3-txt{font-size:calc(12.5px*var(--u,1))}.tel .p3-txt b{font-size:1em}.p3-txt.go,.p3-txt.go b{color:#ffe08a}
.p3-jg{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(5px*var(--u,1));pointer-events:none}.p3-jg b{display:grid;place-items:center;font:800 calc(15px*var(--u,1))/1 Manrope,sans-serif;box-sizing:border-box}
.p3-jg .en{width:calc(26px*var(--u,1));height:calc(26px*var(--u,1));border-radius:50%;background:#f6f1e2;color:#1b1730;box-shadow:0 0 0 2px #1b1730,0 0 0 3.5px #f6f1e2}
.p3-jg .rec{font-size:calc(12px*var(--u,1));padding:calc(3px*var(--u,1)) calc(4px*var(--u,1));border-radius:calc(6px*var(--u,1));background:#2c1f52;color:#e6d8ff;border:1px solid #a78bfa}
.p3-jg .rd{width:calc(24px*var(--u,1));height:calc(33px*var(--u,1));border-radius:calc(3px*var(--u,1));background:#f3f0ff center/100% 100%;box-shadow:0 0 0 1px #000}.p3-jg .rd u{text-decoration:none;font-size:calc(12px*var(--u,1));background:#0b0c17e6;color:#fff;border-radius:calc(4px*var(--u,1));padding:calc(2px*var(--u,1)) calc(3px*var(--u,1))}
.tel .p3-jg{gap:calc(3px*var(--u,1))}.tel .p3-jg .en{width:calc(21px*var(--u,1));height:calc(21px*var(--u,1));font-size:calc(13px*var(--u,1))}.tel .p3-jg .rd{width:calc(17px*var(--u,1));height:calc(24px*var(--u,1))}.tel .p3-jg .rd u{font-size:calc(10px*var(--u,1));padding:calc(1px*var(--u,1)) calc(2px*var(--u,1))}
.p3-qm{position:absolute;inset:0;display:grid;place-items:center;font:800 70px/1 Manrope,sans-serif;color:#fff;text-shadow:0 2px 6px #000,0 0 4px #000;pointer-events:none}.p3-cache.P .p3-f{box-shadow:0 0 0 3px #d9b45f,0 4px 7px #000a}.p3-cache.O .p3-f{box-shadow:0 0 0 3px #d9713f,0 4px 7px #000a}
.p3-mt>div{position:absolute;inset:0}.p3-mt i{position:absolute;left:50%;top:6px;width:38px;height:53px;margin-left:-19px;border-radius:4px;background:#053a5c center/100% 100%;box-shadow:0 0 0 1px #000,0 2px 4px #0008;transform-origin:50% 130%;transform:rotate(calc(var(--i)*10deg))}
/* main adverse : une bande réservée derrière la table */
.p3-mo{position:absolute;left:0;right:0;top:0;height:50px;display:flex;align-items:center;justify-content:center;gap:3px;pointer-events:none}.p3-mo i{flex:none;border-radius:4px;background:#053a5c center/100% 100%;box-shadow:0 0 0 1px #000,0 3px 7px #000a}.p3-mo b{margin-left:8px;font:700 13px/1 Manrope,sans-serif;color:#e9e4f5}.tel .p3-mo{display:none}
/* ma main */
.p3-main{position:absolute;left:0;right:0;bottom:0;pointer-events:none;z-index:5;transition:transform .35s cubic-bezier(.3,.75,.25,1),opacity .3s}.choix .p3-main{transform:translateY(105%);opacity:0}.choix .p3-main .p3-hc{pointer-events:none}
.p3-hc{position:absolute;bottom:0;padding:0;border:0;background:#231d3d;border-radius:8px;overflow:hidden;pointer-events:auto;transform:translateY(calc(38% + var(--y))) rotate(var(--a));transform-origin:50% 100%;transition:transform .22s,left .4s,filter .2s;filter:brightness(.6);box-shadow:0 5px 18px #000c;touch-action:none;color:#fff}.p3-hc img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.p3-hc span{position:absolute;left:4px;top:4px;right:4px;font:700 11px Manrope,sans-serif;z-index:-1}
.p3-hc.ok{filter:none;box-shadow:0 0 0 2px #ffe08a,0 0 12px #ffcf5a88}.p3-hc.pris,.p3-o.pris{opacity:.25}
@media(hover:hover){.p3-hc:hover{transform:translateY(-4%) scale(1.14);z-index:60!important;filter:none}.p3-u:hover .p3-f{filter:brightness(1.13)}}
.p3-fant{position:fixed;left:0;top:0;z-index:9999;pointer-events:none}.p3-fant img{width:100%;border-radius:8px;box-shadow:0 0 0 3px #ffe08a,0 26px 50px #000}
.p3-pop{position:absolute;z-index:40;display:flex;flex-direction:column;gap:7px;width:max-content;max-width:min(300px,calc(100% - 16px));padding:11px;border-radius:13px;border:1.5px solid #e8c674;background:#17142ffa;box-shadow:0 14px 40px #000d;font-family:Manrope,sans-serif;box-sizing:border-box}.p3-pop>b{font:700 14px/1.2 Manrope,sans-serif;color:#ffe7a8}.p3-pop button{min-height:42px;padding:8px 13px;border-radius:9px;border:0;background:#e8c674;color:#1a1408;font:700 14px/1.25 Manrope,sans-serif;text-align:left;cursor:pointer}.p3-pop button:hover{background:#ffe08a}
/* le site */
@media(prefers-reduced-motion:reduce){#p3 *{animation:none!important;transition-duration:.01s!important}}
@media(hover:hover){body.p3on #mzoom.show{display:flex}}
body.p3on .fxghost{opacity:0!important;transition:none!important}
body.p3on .cfx-shard,body.p3on .cfx-crack>:not(svg){display:none!important}
#p3 #tgtbar.show{position:absolute!important;left:50%!important;right:auto!important;top:auto!important;bottom:22px!important;transform:translateX(-50%);width:max-content!important;max-width:calc(100% - 20px);z-index:30;display:flex!important;align-items:center;gap:12px;margin:0!important;padding:9px 14px;border-radius:12px;border:2px solid #ffe08a;background:#14121cf2;color:#fff;font:700 15px/1.3 Manrope,sans-serif;box-shadow:0 8px 26px #000c;box-sizing:border-box}#p3.tel #tgtbar.show{bottom:10px!important;padding:6px 8px 6px 13px;font-size:14px}#p3 #tgtbar.show{flex-direction:row!important;flex-wrap:nowrap}#p3 #tgtbar #tgtcancel{flex:none;margin:0}
/* annonces du site : centrées sur la table (et non sur la fenêtre), chacune à sa hauteur, sur un fond qui les détache */
body.p3on .cfx-res{left:var(--p3cx,50%);top:var(--p3y1,30%);background:linear-gradient(90deg,transparent,#07060ff2 12% 88%,transparent)!important}
body.p3on .fxbanner{left:var(--p3cx,50%);top:var(--p3y2,60%)}
.rb-vues button{align-content:start;justify-content:flex-start}.rb-vues button b,.rb-vues button span{display:block}
body.p3on .cfx-vs{left:var(--p3vx,50%)!important;top:var(--p3vy,45%)!important;background:#080912!important}
/* deux annonces à la suite : la nouvelle remplace la précédente */
body.p3on .cfx-res:has(~ .cfx-res),body.p3on .fxbanner:has(~ .fxbanner){display:none!important}
/* 10 dégâts et plus : forme courte ; écran trop bas : un message plutôt qu'une table illisible */
.p3-o:not([data-t=p]) .p3-d.court{font-size:0}.p3-o:not([data-t=p]) .p3-d.court::before{content:"−" attr(data-n);font-size:calc(14px*var(--k,1))}
.p3-bas{display:none;position:absolute;inset:0;place-items:center;text-align:center;padding:12px;font:700 15px/1.35 Manrope,sans-serif;color:#ffe9b0}#p3.bas>.p3-bas{display:grid}#p3.bas>:not(.p3-fond):not(.p3-bas){visibility:hidden}
.p3-decor{position:absolute;inset:0;width:100%;height:100%;opacity:.8}
/* bouton « Passer en vue 3D » */
#rbvuebtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;color:#f1d999;border-color:#8a743f}#rbvuebtn[hidden]{display:none!important}#rbvuebtn:hover{border-color:#e8c674;color:#ffe9b0}#mmvue{display:flex;align-items:center;justify-content:center;gap:8px;color:#ffe9b0!important;border-color:#8a743f!important}
/* puzzles sur téléphone : le bandeau prend moins de place, la table en gagne */
@media(max-width:760px){body.p3on.pzon .pzbanner{padding:6px 8px;gap:5px 4px;margin-bottom:4px;align-items:baseline}body.p3on.pzon .pzbanner b{font-size:12.5px}body.p3on.pzon .pzbanner span{min-width:0;flex:1 1 60%;font-size:12.5px;line-height:1.25}body.p3on.pzon .pzbanner .btn{flex:1 1 auto;padding:6px 3px;min-height:36px;font-size:11.5px;white-space:nowrap}}
body.p3on.rbfit.pzon:not(.athome) .app>.board{height:var(--fitH)!important;max-height:var(--fitH)!important}
/* écrans moyens */
body.p3tab:not(.athome) .app{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:none!important;align-content:start!important;gap:8px!important;padding:6px 10px!important;max-width:none}
body.p3tab:not(.athome) .app>*{grid-column:1/-1!important;min-width:0}
body.p3tab:not(.athome) .app>.top{padding:4px 12px!important;margin:0!important;min-height:0!important}
body.p3tab:not(.athome) .app>.board,body.p3tab:not(.athome) #arena{height:var(--p3h)!important;min-height:0!important;max-height:none!important;box-sizing:border-box}
body.p3tab:not(.athome) .app>.board{overflow:hidden}
body.p3tab:not(.athome) .app>.top .phasebar{flex:1 1 0;min-width:0}body.p3tab:not(.athome) .app>.top .phasebar .ph{font-size:11px;letter-spacing:.02em;line-height:1.25;padding:5px 10px}
body.p3tab:not(.athome) .app>aside{display:flex!important;flex-direction:column;gap:8px;position:static!important}
body.p3tab:not(.athome) .app>aside>.mactbar{padding:8px 10px!important;margin:0!important}
body.p3tab:not(.athome) .app>aside>.mactbar>h3{display:none!important}
body.p3tab:not(.athome) .app>aside .mactbar .actions{display:grid!important;grid-template-columns:minmax(0,2.2fr) minmax(0,1.9fr) minmax(0,1.9fr) auto;gap:8px!important;align-items:stretch;padding-right:50px}
body.p3tab:not(.athome) .app>aside .mactbar .actions>*{margin:0!important}
body.p3tab.pzon:not(.athome):not(.sandbox) .app>aside .mactbar .actions{grid-template-columns:minmax(0,1.7fr) minmax(0,1.4fr) auto minmax(0,1.7fr) auto}   /* puzzles : un bouton de plus, toujours sur une ligne */
body.p3tab:not(.athome) .app>aside .mactbar .actions>#endturn{min-height:46px}
body.p3tab:not(.athome) #rbvuebtn,body.p3tab:not(.athome) #p3plusb{min-height:44px;margin:0;font-size:13px}
body:not(.p3tab) #p3plusb{display:none!important}
body.p3tab.p3plus .app>aside .mactbar .actions>:is(.rfmore,#replayturn,#qgDraw,#qgAband,#qgFull,#aispd){grid-column:1/-1}
body.p3tab:not(.athome):not(.p3plus) .app>aside .mactbar .actions>:is(.rfmore,#replayturn,#fitmore,#qgDraw,#qgAband,#qgFull,#aispd,.hrow),body.p3tab:not(.athome):not(.p3plus) .app>aside .aispd,body.p3tab:not(.athome):not(.p3plus) .app>aside>.panel:not(.mactbar):not(.combatbox){display:none!important}
/* combat : une bande basse à la place de la ligne d'actions ; la main reste visible et cliquable pour réagir */
body.p3tab:not(.athome) .panel.combatbox{position:fixed!important;left:10px;right:10px;bottom:6px;top:auto;z-index:45;margin:0!important;padding:8px 60px 8px 12px!important;box-sizing:border-box;height:88px;overflow:hidden;box-shadow:0 -4px 22px #0009}
body.p3tab:not(.athome) .panel.combatbox:not([style*="none"]){display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,1.25fr) auto;grid-template-rows:auto minmax(0,1fr);gap:2px 12px;align-items:start}
body.p3tab:not(.athome) .combatbox>*{margin:0!important}
body.p3tab:not(.athome) .combatbox>h3{grid-area:1/1;font-size:13px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.p3tab:not(.athome) .combatbox>p{display:none}
body.p3tab:not(.athome) .combatbox>p:first-of-type{grid-area:2/1;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;line-height:1.3}
body.p3tab:not(.athome) .combatbox>.rbchain{grid-area:1/2/span 2;max-height:72px;overflow:auto;box-sizing:border-box;padding:4px 8px!important;font-size:12px}
body.p3tab:not(.athome) .combatbox>:is(#resolve,.btn){grid-area:1/3/span 2;align-self:center;min-height:46px;max-width:190px}
body.p3tab:not(.athome) .combatbox .hkey,body.p3tab:not(.athome) .combatbox kbd{display:none}
/* vue classique après la 3D, à ces tailles : les zones gardent une largeur utile */
body.p3tab:not(.athome) .arow{grid-template-columns:128px minmax(0,2fr) minmax(0,1.5fr) 58px 68px!important;gap:6px!important;margin-top:0!important}body.p3tab:not(.athome) .az.pts{display:none!important}
body.p3tab:not(.athome) #arena{padding:8px!important;gap:6px!important;display:flex!important;flex-direction:column!important}body.p3tab:not(.athome) #arena>.zone{flex:none}body.p3tab:not(.athome) #arena>#bfs{flex:1 1 0;min-height:0;align-items:stretch!important;align-content:stretch!important;grid-auto-rows:minmax(0,1fr)}body.p3tab:not(.athome) #arena>#bfs>.bf{height:auto!important;max-height:none!important;min-height:0;display:flex!important;flex-direction:column}body.p3tab:not(.athome) #arena>#bfs .lane{flex:1 1 auto!important;min-height:44px}
body.p3tab:not(.athome):not(.p3on) .app>.board,body.p3tab:not(.athome):not(.p3on) #arena{height:auto!important;min-height:var(--p3h)!important}body.p3tab:not(.athome):not(.p3on) #arena>#bfs{flex:1 0 auto;min-height:250px}body.p3tab:not(.athome):not(.p3on) .arow{zoom:.84}
/* en ligne */
body.p3on #netbar{left:var(--p3nx,12px)!important;top:var(--p3ny,80px)!important;bottom:auto!important;max-width:min(46vw,440px);font-size:12px;padding:4px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-width:999px){body.p3on #netbar{max-width:calc(100vw - 32px);font-size:11px}}
`;document.head.appendChild(st);
})();
