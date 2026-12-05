// =====================================================================
// Didacticiel : « Les règles en animation » (explications pas à pas animées)
// + « Leçons interactives » (situations guidées sur le vrai plateau)
// =====================================================================
const TU=(()=>{try{return JSON.parse(APP_RUNTIME.storage.getItem("rb_tuto")||"{}");}catch(e){return {};}})();
function tuSave(){try{APP_RUNTIME.storage.setItem("rb_tuto",JSON.stringify(TU));}catch(e){}}

// ---------------------------------------------------------------------
// 1. Scènes animées
// ---------------------------------------------------------------------
// Petit moteur : une scène = des éléments posés sur une scène 640×300 + une suite d'étapes
// (délai, légende surlignée, action). Les éléments bougent grâce aux transitions CSS.
// Petit moteur v2 : une scène 720×340, des cartes aux vraies illustrations, des runes avec leur
// vrai skin, une loupe qui zoome sur une partie d'une carte (coût, Might, mot-clé…), des emplacements
// centrés automatiquement dans les zones.
const TSW=720, TSH=340, CW=58;
const tsH=w=>Math.round(w*1039/744);
const TS={stage:null,timers:[],els:{},geo:{}};
function tsClear(){TS.timers.forEach(t=>{clearTimeout(t);clearInterval(t);});TS.timers=[];TS.els={};TS.geo={};if(TS.stage)TS.stage.innerHTML="";}
function tsLater(ms,fn){TS.timers.push(setTimeout(()=>{try{fn();}catch(e){}},ms));}
function tsEl(id,cls,html,x,y,st=""){const d=document.createElement("div");d.className="ts-el "+cls;d.innerHTML=html;d.style.cssText=`left:${x}px;top:${y}px;${st}`;TS.stage.appendChild(d);if(id)TS.els[id]=d;return d;}
const tsE=id=>TS.els[id];
function tsMv(id,x,y){const e=tsE(id);if(e){e.style.left=x+"px";e.style.top=y+"px";}}
function tsC(id,add,rm){const e=tsE(id);if(!e)return;(add||"").split(" ").filter(Boolean).forEach(c=>e.classList.add(c));(rm||"").split(" ").filter(Boolean).forEach(c=>e.classList.remove(c));}
function tsT(id,html){const e=tsE(id);if(e)e.innerHTML=html;}
function tsXY(id){const e=tsE(id);return e?{x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:e.offsetWidth,h:e.offsetHeight}:{x:0,y:0,w:0,h:0};}
function tsPop(txt,x,y,cls=""){if(!TS.stage)return;const d=document.createElement("div");d.className="ts-pop "+cls;d.innerHTML=txt;d.style.left=x+"px";d.style.top=y+"px";TS.stage.appendChild(d);setTimeout(()=>d.remove(),cls.includes("long")?2600:1700);}
// texte flottant centré au-dessus d'un élément
function tsPopOn(id,txt,cls="",dy=-18){const p=tsXY(id);const e=tsE(id);if(e&&e.classList.contains("ts-zone")&&dy<20)dy=p.y>=60?-22:p.h-22;tsPop(txt,p.x+p.w/2,p.y+dy,"ctr "+cls);}
function tsDel(id){const e=tsE(id);if(e){e.style.opacity=0;setTimeout(()=>e.remove(),450);delete TS.els[id];}}
// --- cartes
const TS_ART={"Lucian":"s113","Fiora":"o232","Darius":"darius","Bingwen":"s127","Coup brutal":"punch","Cri de guerre":"disc","Falling Star":"star","Defy":"defy","Kai'Sa":"kaisa","Carte Hidden":"switch","Sentry":"sentry","Doran":"s095","Xin Zhao":"s176"};
const tsKey=k=>C[k]?k:(TS_ART[k]||k);
const tsImgOK=u=>u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u));
const tsImg=k=>{const u=typeof IMG!=="undefined"&&IMG[k]&&cardImg(k);return tsImgOK(u)?u:null;};
const tsArt=name=>{const k=tsKey(name);const u=tsImg(k);return u?{k,u}:null;};
const tsName=name=>{const k=tsKey(name);return C[k]?nm(k):name;};
const TS_TY={unit:"Unité",spell:"Sort",gear:"Équipement"};
function tsCardHTML(k,u){const c=C[k]||{name:k};
  const pw=Object.entries(c.p||{}).map(([d,n])=>`<i class="d-${d}"></i>`.repeat(n)).join("");
  return (u?`<img class="ts-cimg" src="${u}" alt="" onerror="this.parentNode.classList.remove('art');this.remove()">`:"")+
    `<span class="ts-cost">${c.e!=null?c.e:""}</span><span class="ts-pws">${pw}</span>${c.might!=null?`<span class="ts-mt">${c.might}</span>`:""}<b class="ts-nm">${esc(c.name||k)}</b><small class="ts-ty">${TS_TY[c.type]||""}</small>`;}
function tsCard(id,k,x,y,o={}){k=tsKey(k);const c=C[k]||{};const w=o.w||CW,h=tsH(w);const u=o.url||tsImg(k);
  const e=tsEl(id,`ts-card d-${o.dom||c.dom||"B"} ${u?"art":""} ${o.cls||""}`,o.html||tsCardHTML(k,u),x,y,`width:${w}px;height:${h}px;font-size:${(w/58*9.5).toFixed(1)}px`);e.dataset.k=k;return e;}
// carte face cachée
function tsBack(id,x,y,w=CW){return tsEl(id,"ts-card back","",x,y,`width:${w}px;height:${tsH(w)}px`);}
// carte illustrée quelconque (Légende…)
function tsPic(id,url,label,x,y,w=CW,cls=""){return tsEl(id,`ts-card ${tsImgOK(url)?"art":""} ${cls}`,`${tsImgOK(url)?`<img class="ts-cimg" src="${url}" alt="" onerror="this.parentNode.classList.remove('art');this.remove()">`:""}<b class="ts-nm">${label}</b>`,x,y,`width:${w}px;height:${tsH(w)}px;font-size:${(w/58*9.5).toFixed(1)}px`);}
// pastille (Might modifiée, dégâts…) dans le coin d'une carte
function tsBadge(id,txt,cls="",pos="tr"){const e=tsE(id);if(!e)return;let b=e.querySelector(".ts-bdg."+pos);if(!txt){if(b)b.remove();return;}if(!b){b=document.createElement("span");b.className="ts-bdg "+pos;e.appendChild(b);}b.className=`ts-bdg ${pos} ${cls}`;b.innerHTML=txt;b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump");}
// --- zones et emplacements centrés
function tsZone(id,label,x,y,w,h,cls=""){TS.geo[id]={x,y,w,h};return tsEl(id,"ts-zone "+cls,`<span>${label}</span>`,x,y,`width:${w}px;height:${h}px`);}
function tsSlot(z,i,n,o={}){const g=TS.geo[z];const w=o.w||CW,h=o.h||tsH(w),gap=o.gap!=null?o.gap:14,top=o.top!=null?o.top:16;const tot=n*w+(n-1)*gap;return {x:Math.round(g.x+(g.w-tot)/2+i*(w+gap)),y:Math.round(g.y+top+(g.h-top-h)/2)};}
const tsPut=(id,z,i,n,o)=>{const p=tsSlot(z,i,n,o);tsMv(id,p.x,p.y);};
const tsCardAt=(id,k,z,i,n,o={})=>{const p=tsSlot(z,i,n,o);return tsCard(id,k,p.x,p.y,o);};
// --- runes (vrai skin choisi dans « Skin des runes »)
const RW=36;
function tsRuneURL(d){const u=typeof runeImg==="function"?runeImg(d):null;return tsImgOK(u)?u:null;}
function tsRune(id,d,x,y,w=RW){const u=tsRuneURL(d);return tsEl(id,`ts-rune d-${d} ${u?"img":""}`,u?`<img src="${u}" alt="" onerror="this.parentNode.classList.remove('img');this.remove()">`:`<b>${({F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"})[d]}</b>`,x,y,`width:${w}px;height:${tsH(w)}px`);}
const tsRuneAt=(id,d,z,i,n,o={})=>{const p=tsSlot(z,i,n,Object.assign({w:RW,gap:20},o));return tsRune(id,d,p.x,p.y,o.w||RW);};
// --- paquets (deck, paquet de runes) avec compteur
function tsPile(id,label,x,y,n,w=50){const e=tsEl(id,"ts-pile",`<i></i><i></i><i></i><span>${label}</span><em>${n}</em>`,x,y,`width:${w}px;height:${tsH(w)}px`);return e;}
function tsPileN(id,n){const e=tsE(id);const m=e&&e.querySelector("em");if(m){m.textContent=n;m.classList.remove("bump");void m.offsetWidth;m.classList.add("bump");}}
// --- réserve d'énergie / Puissance
const DOMFR={F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"};
function tsPool(id,x,y){return tsEl(id,"ts-pool2",`<span class="pe">Énergie <b>0</b></span>`,x,y);}
function tsPoolSet(id,e,p={},note=""){tsT(id,`<span class="pe">Énergie <b>${e}</b></span>${Object.entries(p).map(([d,n])=>`<span class="pp d-${d}">${DOMFR[d]} <b>${n}</b></span>`).join("")}${note?`<small>${note}</small>`:""}`);const el=tsE(id);if(el){el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump");}}
// --- loupe : grande carte + anneaux sur une partie précise
const RING={cost:[2.5,3,18,12.5],power:[3,13.5,12,12.5],might:[73,3,23,11],name:[2,54.5,96,10],accel:[7,67.5,84,9.5],text:[6,66,88,24],type:[2,50.5,70,5.5]};
function tsLens(id,k,x,y,w=150){const e=tsCard(id,k,x,y,{w,cls:"lens pop"});return e;}
function tsRing(lid,part,label,o={}){const L=tsE(lid);if(!L)return;const r=RING[part];const p=tsXY(lid);
  const d=document.createElement("div");d.className="ts-ring "+(o.cls||"");d.style.cssText=`left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;L.appendChild(d);
  if(label){const cy=p.y+(r[1]+r[3]/2)/100*p.h;const right=o.side!=="left";
    const lx=right?p.x+p.w+16:p.x-16;
    const line=tsEl(null,"ts-rline"+(o.cls?" "+o.cls:""),"",right?p.x+(r[0]+r[2])/100*p.w:lx,cy,`width:${right?lx-(p.x+(r[0]+r[2])/100*p.w):p.x+r[0]/100*p.w-lx}px`);
    const lb=tsEl(null,"ts-rlab "+(right?"r":"l")+(o.cls?" "+o.cls:""),label,lx,cy,o.maxw?`max-width:${o.maxw}px`:"");
    d._extra=[line,lb];}
  return d;}
function tsRingsOff(lid){const L=tsE(lid);if(!L)return;L.querySelectorAll(".ts-ring").forEach(r=>{(r._extra||[]).forEach(x=>{x.style.opacity=0;setTimeout(()=>x.remove(),400);});r.remove();});}
function tsLensOff(lid){tsRingsOff(lid);tsC(lid,"gone");setTimeout(()=>tsDel(lid),350);}
// --- divers
function tsScore(id,label,v,x,y,cls=""){return tsEl(id,"ts-score "+cls,`${label} <b>${v}</b>/8`,x,y);}
function tsScoreSet(id,label,v){tsT(id,`${label} <b>${v}</b>/8`);tsC(id,"bump");setTimeout(()=>tsC(id,"","bump"),500);}
function tsPhases(y=8){["Réveil","Début","Canalisation","Pioche","Action","Fin"].forEach((p,i)=>tsEl("ph"+i,"ts-ph",p,36+i*108,y));}
function tsPhase(i){for(let j=0;j<6;j++){tsC("ph"+j,j===i?"on":"",j===i?"":"on");if(j<i)tsC("ph"+j,"past");else tsC("ph"+j,"","past");}}
function tsDmg(id,n){const p=tsXY(id);tsPop("−"+n,p.x+p.w/2,p.y+p.h/2-14,"ctr dmg");tsC(id,"hit");setTimeout(()=>tsC(id,"","hit"),500);}
// flèche de mouvement (pointillés)
function tsArrow(x1,y1,x2,y2,cls=""){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*180/Math.PI;const e=tsEl(null,"ts-arrow "+cls,"",x1,y1,`width:${L}px;transform:rotate(${a}deg)`);setTimeout(()=>{e.style.opacity=0;setTimeout(()=>e.remove(),400);},1600);return e;}
function tsArrowEl(a,b,cls=""){const p=tsXY(a),q=tsXY(b);return tsArrow(p.x+p.w/2,p.y+p.h/2,q.x+q.w/2,q.y+q.h/2,cls);}
function tsVs(id,x,y){return tsEl(id,"ts-vs",`<span class="me">Toi <b>0</b></span><i>contre</i><span class="op"><b>0</b> Adv.</span>`,x,y);}
function tsVsSet(id,a,b){tsT(id,`<span class="me">Toi <b>${a}</b></span><i>contre</i><span class="op"><b>${b}</b> Adv.</span>`);tsC(id,"bump");setTimeout(()=>tsC(id,"","bump"),500);}
const tsLegURL=k=>typeof LEGEND_IMG!=="undefined"&&LEGEND_IMG[k]?imgURL(LEGEND_IMG[k]):null;

const SCENES=[
 {id:"but",title:"Le but du jeu",
  caps:["Deux joueurs, deux champs de bataille au milieu de la table.","Chacun a sa base (ses unités pas encore parties) et sa main de cartes.","On marque des points en prenant les champs de bataille (Conquête)…","…et en les gardant : chaque début de tour, chaque champ tenu rapporte 1 point.","Le premier à 8 points gagne la partie."],
  build(){
    const w=44;
    tsZone("ob","Base adverse",210,6,300,80,"op");tsZone("bf1","Champ de bataille",40,98,300,140,"zbf");tsZone("bf2","Champ de bataille",380,98,300,140,"zbf");tsZone("mb","Ta base",210,250,300,84,"me");
    tsScore("s1","Toi",0,22,292);tsScore("s2","Adv.",0,594,16,"op");
    ["ob","mb"].forEach(k=>tsC(k,"dim"));
    return [[300,0,()=>{tsC("bf1","glow");tsC("bf2","glow");}],
      [2400,1,()=>{tsC("bf1","","glow");tsC("bf2","","glow");tsC("ob","","dim");tsC("mb","","dim");
        tsCardAt("u1","s113","mb",0,2,{w,cls:"pop"});tsCardAt("u2","o232","mb",1,2,{w,cls:"pop"});tsCardAt("e1","s127","ob",0,1,{w,cls:"pop"});}],
      [2600,2,()=>{tsArrowEl("u1","bf1");tsPut("u1","bf1",0,1,{w});}],
      [900,null,()=>{tsC("bf1","mine");tsPopOn("bf1","+1 point : Conquête","gold",4);tsScoreSet("s1","Toi",1);}],
      [1500,null,()=>{tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});}],
      [900,null,()=>{tsC("bf2","mine");tsPopOn("bf2","+1 point : Conquête","gold",4);tsScoreSet("s1","Toi",2);}],
      [2000,3,()=>{tsC("bf1","glow");tsC("bf2","glow");tsPop("Tour suivant : +1 par champ tenu",360,170,"ctr btn");}],
      [1200,null,()=>{tsPopOn("bf1","+1 : Tenir","gold",4);tsPopOn("bf2","+1 : Tenir","gold",4);tsScoreSet("s1","Toi",4);}],
      [2400,4,()=>{tsC("bf1","","glow");tsC("bf2","","glow");let v=4;const it=setInterval(()=>{v++;tsScoreSet("s1","Toi",v);if(v>=8){clearInterval(it);tsC("s1","win");tsPop("Victoire !",360,160,"ctr big");}},380);TS.timers.push(it);}]];
  }},
 {id:"tour",title:"Ton tour, phase par phase",
  caps:["Réveil : tout ce qui était épuisé (couché) se redresse : unités et runes.","Début : chaque champ de bataille que tu contrôles te rapporte 1 point (« Tenir »).","Canalisation : tu poses 2 runes du dessus de ton paquet de runes (3 au tout premier tour du second joueur).","Pioche : tu pioches 1 carte.","Action : tu joues tes cartes et tu déplaces tes unités, dans l'ordre que tu veux.","Fin : tu cliques « Finir mon tour ». Les dégâts disparaissent, c'est à l'adversaire."],
  build(){
    const w=50;tsPhases(8);
    tsZone("bf","Champ (à toi)",30,50,250,128,"zbf mine");tsZone("hz","Ta main",300,50,390,128,"me");
    tsZone("mb","Ta base",30,196,250,128,"me");tsZone("rz","Tes runes",300,196,240,128,"me");
    tsPile("rd","Paquet de runes",556,214,10,48);tsPile("dk","Deck",630,214,30,48);
    tsScore("s","Toi",3,566,300);
    tsCardAt("u0","o232","bf",0,1,{w,cls:"ex"});tsCardAt("u1","s113","mb",0,2,{w,gap:30,cls:"ex"});
    tsRuneAt("r0","F","rz",0,4);tsRuneAt("r1","M","rz",1,4);tsC("r0","ex");tsC("r1","ex");
    tsCardAt("c0","sentry","hz",0,3,{w});tsCardAt("c1","star","hz",1,3,{w});
    return [[500,0,()=>{tsPhase(0);["u0","u1","r0","r1"].forEach((k,i)=>tsLater(i*200,()=>{tsC(k,"","ex");tsPopOn(k,"↻","good",-6);}));}],
      [2700,1,()=>{tsPhase(1);tsC("bf","glow");tsPopOn("bf","+1 point : Tenir","gold",6);tsScoreSet("s","Toi",4);}],
      [2700,2,()=>{tsPhase(2);tsC("bf","","glow");const p=tsXY("rd");["F","M"].forEach((d,i)=>{tsRune("r"+(2+i),d,p.x+6,p.y+8);tsC("r"+(2+i),"pop");tsLater(400+i*450,()=>{tsPut("r"+(2+i),"rz",2+i,4,{w:RW,gap:20});tsPileN("rd",9-i);});});}],
      [2800,3,()=>{tsPhase(3);const p=tsXY("dk");tsBack("dr",p.x,p.y,w);tsPileN("dk",29);tsLater(450,()=>{tsPut("dr","hz",2,3,{w});tsC("dr","flip");});tsLater(950,()=>{tsDel("dr");tsCardAt("c2","darius","hz",2,3,{w,cls:"pop"});});}],
      [2900,4,()=>{tsPhase(4);tsC("c0","lift glow");}],
      [800,null,()=>{tsC("r0","ex");tsPopOn("r0","+1","good",-6);tsLater(300,()=>{tsC("r1","ex");tsPopOn("r1","+1","good",-6);});}],
      [900,null,()=>{tsC("c0","ex","lift glow");tsPut("c0","mb",1,2,{w,gap:30});tsPopOn("mb","Watchful Sentry arrive dans ta base",'',6);tsPut("c1","hz",0,2,{w});tsPut("c2","hz",1,2,{w});}],
      [1700,null,()=>{tsC("u1","sel");tsArrowEl("u1","bf");}],
      [700,null,()=>{tsC("u1","ex","sel");tsPut("u0","bf",0,2,{w,gap:30});tsPut("u1","bf",1,2,{w,gap:30});tsPopOn("bf","Lucian rejoint Fiora (se déplacer l'épuise)",'',6);}],
      [2600,5,()=>{tsPhase(5);tsPop("Finir mon tour ▶",600,96,"ctr btn long");}]];
  }},
 {id:"runes",title:"Les runes : payer tes cartes",
  caps:["Regarde le coin de la carte : le chiffre est le coût en énergie, de n'importe quelle couleur.","En dessous, les symboles colorés : les runes à recycler, qui doivent être de CETTE couleur.","Épuiser une rune (la coucher) donne 1 énergie. Elle se redressera à ton prochain tour.","Recycler une rune paie 1 symbole de sa couleur, mais elle repart sous ton paquet de runes.","Falling Star est payée : 2 énergie + 2 runes Furie à recycler."],
  build(){
    tsLens("L","star",30,30,160);
    tsZone("rz","Tes runes",404,150,230,116,"me");for(let i=0;i<4;i++)tsRuneAt("r"+i,"F","rz",i,4,{w:40});
    tsPile("rd","Paquet de runes",650,164,8,50);
    tsPool("pool",404,66);
    return [[600,0,()=>{tsRing("L","cost","Coût : <b>2 énergie</b>",{maxw:190});}],
      [2800,1,()=>{tsRing("L","power","+ <b>2 runes Furie à recycler</b>",{cls:"red",maxw:190});}],
      [2800,2,()=>{tsC("r0","glow");tsPop("Épuiser = coucher la rune",519,282,"ctr long");}],
      [700,null,()=>{tsC("r0","ex","glow");tsPopOn("r0","+1 énergie","good",-8);tsPoolSet("pool",1);}],
      [1100,null,()=>{tsC("r1","ex");tsPopOn("r1","+1 énergie","good",-8);tsPoolSet("pool",2,{},"✓ les 2 énergie sont payées");tsC("L","okc");}],
      [2300,3,()=>{tsC("r2","glow lift");tsPop("Recycler = la remettre sous le paquet",519,282,"ctr long");}],
      [900,null,()=>{const p=tsXY("rd");tsC("r2","under","glow lift");tsMv("r2",p.x+7,p.y+4);tsPopOn("r2","+1 Furie","red",-10);tsPoolSet("pool",2,{F:1});tsLater(700,()=>{tsDel("r2");tsPileN("rd",9);});}],
      [1500,null,()=>{const p=tsXY("rd");tsC("r3","under");tsMv("r3",p.x+7,p.y+4);tsPopOn("r3","+1 Furie","red",-10);tsPoolSet("pool",2,{F:2},"✓ les runes aussi");tsLater(700,()=>{tsDel("r3");tsPileN("rd",10);});}],
      [2000,4,()=>{tsRingsOff("L");tsC("L","cast");tsPop("✓ Payée !",110,120,"ctr big");tsPoolSet("pool",0,{},"2 runes couchées (prêtes au prochain tour), 2 parties sous le paquet");}]];
  }},
 {id:"unite",title:"Jouer une unité",
  caps:["Une unité : son coût en haut à gauche, sa Might (sa force) en haut à droite.","Tu paies, et elle arrive dans ta base épuisée (couchée) : elle ne peut pas bouger ce tour-ci.","À ton prochain tour, elle se redresse et peut partir au combat.","Le mot-clé Accelerate (ici sur Kai'Sa) : tu peux payer un supplément…","…et l'unité arrive prête : elle peut attaquer tout de suite !"],
  build(){
    const w=52;
    tsZone("hz","Ta main",24,232,250,102,"me");tsCardAt("c0","o232","hz",0,2,{w});tsCardAt("c1","kaisa","hz",1,2,{w});
    tsZone("rz","Tes runes",388,10,262,92,"me");["F","F","F","M","M","M"].forEach((d,i)=>tsRuneAt("r"+i,d,"rz",i,6,{w:30,gap:13}));
    tsPile("rd","Paquet de runes",664,20,6,40);
    tsZone("mb","Ta base",388,128,320,124,"me");
    const ready=()=>{for(let i=0;i<6;i++)tsC("r"+i,"","ex");};
    return [[500,0,()=>{tsC("c0","glow");tsLens("L","o232",36,14,140);tsLater(500,()=>{tsRing("L","cost","Coût : <b>4</b>");tsRing("L","might","Might : <b>4</b><br><small>sa force en combat</small>");});}],
      [3400,1,()=>{tsLensOff("L");[0,1,2,3].forEach(i=>tsLater(i*220,()=>{tsC("r"+i,"ex");tsPopOn("r"+i,"+1","good",-6);}));}],
      [1300,null,()=>{tsC("c0","","glow");tsPut("c0","mb",0,2,{w,gap:40});tsLater(700,()=>{tsC("c0","ex");tsPopOn("c0","Épuisée : ne bouge pas ce tour","",-14);});}],
      [2800,2,()=>{tsPop("Tour suivant…",548,280,"ctr btn");ready();tsLater(500,()=>{tsC("c0","","ex");tsPopOn("c0","↻ prête","good",-14);});}],
      [2700,3,()=>{tsC("c1","glow");tsLens("L","kaisa",36,14,140);tsLater(500,()=>{tsRing("L","cost","Coût : <b>4</b>");tsRing("L","accel","<b>Accelerate</b> : paie<br>+1 énergie +1 Furie<br>pour qu'elle arrive prête",{cls:"green"});});}],
      [3600,4,()=>{tsLensOff("L");[0,1,3,4,5].forEach((i,j)=>tsLater(j*180,()=>{tsC("r"+i,"ex");tsPopOn("r"+i,"+1","good",-6);}));
        tsLater(1000,()=>{const p=tsXY("rd");tsC("r2","under");tsMv("r2",p.x+5,p.y+4);tsPopOn("r2","+1 Furie","red",-8);tsLater(600,()=>{tsDel("r2");tsPileN("rd",7);});});}],
      [2000,null,()=>{tsC("c1","","glow");tsPut("c1","mb",1,2,{w,gap:40});tsLater(700,()=>{tsC("c1","glow");tsPopOn("c1","Accelerate : prête tout de suite !","gold",-14);});}],
      [2600,null,()=>{tsPop("Payé : 4 + 1 énergie, et 1 Furie (rune recyclée)",548,268,"ctr long");}]];
  }},
 {id:"conq",title:"Se déplacer et conquérir",
  caps:["Clique une unité prête (debout) dans ta base pour la sélectionner…","…puis « Envoyer la sélection ici » sur un champ. Se déplacer l'épuise.","Si le champ est libre, tu le prends : c'est une Conquête, +1 point.","Plus tard, une unité sur un champ peut revenir dans ta base (« Ramener en base »)."],
  build(){
    const w=56;
    tsZone("bf","Champ du Nord",200,14,320,140,"zbf");tsZone("mb","Ta base",200,196,320,130,"me");
    tsCardAt("u","s113","mb",0,2,{w,gap:40});tsCardAt("u2","s127","mb",1,2,{w,gap:40});tsScore("s","Toi",0,560,296);
    return [[600,0,()=>{tsC("u","sel");tsPopOn("u","sélectionné","gold",-14);}],
      [2400,1,()=>{tsArrowEl("u","bf");tsLater(300,()=>{tsC("u","","sel");tsPut("u","bf",0,1,{w});});tsLater(1000,()=>{tsC("u","ex");tsPopOn("u","épuisé par le déplacement","",-14);});}],
      [2600,2,()=>{tsC("bf","mine glow");tsPopOn("bf","+1 point : Conquête","gold",6);tsScoreSet("s","Toi",1);}],
      [2600,3,()=>{tsC("bf","","glow");tsPop("plus tard…",600,120,"ctr btn");tsLater(600,()=>{tsC("u","","ex");});tsLater(1100,()=>{tsArrowEl("u","mb");tsPut("u","mb",0,2,{w,gap:40});});}]];
  }},
 {id:"combat",title:"Le combat",
  caps:["Envoie une unité sur un champ occupé par l'ennemi : un combat commence.","Avant les dégâts, chacun peut jouer des sorts Action ou Réaction pour changer la Might.","Chaque camp inflige sa Might totale à l'autre. Une unité meurt si ses dégâts atteignent sa Might.","Si seuls tes attaquants survivent, tu conquiers le champ : +1 point.","Si c'est le défenseur qui survit, il garde le champ. À égalité (3 contre 3), les deux meurent."],
  build(){
    const w=56;
    tsZone("bf","Champ du Sud (adverse)",190,8,340,196,"zbf op");tsZone("mb","Ta base",190,222,340,112,"me");
    tsVs("vs",552,90);tsC("vs","dim");tsScore("s","Toi",5,566,296);
    const ey=24, my=112;
    tsCard("e","s113",332,ey,{w});tsCardAt("a","o232","mb",0,1,{w});
    tsZone("hz","Ta main",20,222,150,112,"me");tsCardAt("sp","disc","hz",0,1,{w:50});tsC("sp","dim");
    return [[600,0,()=>{tsArrowEl("a","bf");tsLater(300,()=>{tsMv("a",332,my);});tsLater(1100,()=>{tsC("bf","fight");tsC("vs","","dim");tsVsSet("vs",4,3);tsPopOn("bf","Combat !","bad",70);});}],
      [2800,1,()=>{tsC("sp","","dim");tsLens("L","disc",20,30,124);tsLater(450,()=>tsRing("L","text","Réaction :<br><b>+2 Might</b> à une<br>unité alliée",{cls:"green",maxw:120}));}],
      [2800,null,()=>{tsLensOff("L");tsDel("sp");tsBadge("a","6","up");tsPopOn("a","+2 Might","good",-14);tsVsSet("vs",6,3);}],
      [2200,2,()=>{tsArrowEl("a","e","red");tsLater(500,()=>tsDmg("e",6));tsLater(900,()=>{tsArrowEl("e","a","red");});tsLater(1400,()=>{tsDmg("a",3);tsBadge("a","3 dégâts","dmgb","bl");});}],
      [2600,null,()=>{tsPopOn("e","6 dégâts ≥ 3 : détruit","bad",-14);tsC("e","dead");tsPopOn("a","3 dégâts < 6 : survit","good",tsH(w)+18);}],
      [2600,3,()=>{tsC("bf","mine","fight op");tsMv("a",332,64);tsBadge("a","",null,"bl");tsPopOn("bf","+1 point : Conquête","gold",6);tsScoreSet("s","Toi",6);}],
      [2800,4,()=>{tsBadge("a","");tsC("bf","op fight","mine");tsMv("a",332,my);tsCard("e2","s127",332,ey,{w,cls:"pop"});tsVsSet("vs",4,6);tsPop("Autre combat : Fiora 4 contre Master Bingwen 6",360,212,"ctr long");}],
      [2300,null,()=>{tsDmg("e2",4);tsDmg("a",6);tsLater(700,()=>{tsC("a","dead");tsPopOn("e2","4 < 6 : Bingwen tient","bad",-14);tsC("bf","","fight");});}]];
  }},
 {id:"tenir",title:"Tenir et le 8ᵉ point",
  caps:["Au début de chacun de tes tours, chaque champ que tu contrôles rapporte 1 point : c'est « Tenir ».","Tenir deux champs, c'est 2 points par tour : l'adversaire doit venir te déloger.","À 7 points, une Conquête ne donne le 8ᵉ point que si tu as déjà marqué sur TOUS les champs ce tour-ci.","Sinon tu pioches juste une carte. Le plus simple : tenir un champ, puis conquérir l'autre."],
  build(){
    const w=52;
    tsZone("bf1","Nord (à toi)",40,36,290,140,"zbf mine");tsZone("bf2","Sud",390,36,290,140,"zbf");tsZone("mb","Ta base",390,196,290,130,"me");
    tsCardAt("u","s113","bf1",0,1,{w});tsCardAt("u2","o232","mb",0,1,{w});tsScore("s","Toi",5,40,294);
    tsEl("ph","ts-ph on wide","Début de ton tour",120,200);
    return [[700,0,()=>{tsC("bf1","glow");tsPopOn("bf1","+1 : Tenir","gold",6);tsScoreSet("s","Toi",6);}],
      [2800,1,()=>{tsC("bf1","","glow");tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});tsLater(700,()=>{tsC("bf2","mine");tsScoreSet("s","Toi",7);tsPopOn("bf2","+1 : Conquête","gold",6);});}],
      [2800,2,()=>{tsC("bf2","","mine");tsPut("u2","mb",0,1,{w});tsT("ph","Le tour suivant, à 7 points…");tsPopOn("bf2","L'adversaire a repris le Sud","bad",6);}],
      [3000,3,()=>{tsC("bf1","glow");tsPopOn("bf1","Nord : +1 (Tenir) ✓ déjà marqué","gold",6);tsLater(1200,()=>{tsC("bf1","","glow");tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});});tsLater(2000,()=>{tsC("bf2","mine");tsPopOn("bf2","Sud conquis : 8ᵉ point !","gold",6);tsScoreSet("s","Toi",8);tsC("s","win");});}]];
  }},
 {id:"sorts",title:"Les sorts et leur vitesse",
  caps:["Sort normal : seulement pendant ton tour, hors combat.","Action : aussi pendant un combat, même celui de l'adversaire.","Réaction : n'importe quand, même pendant le tour adverse ou en réponse à son sort.","Contre (ex. Defy) : annule un sort adverse. Le simulateur te le propose automatiquement."],
  build(){
    const rows=[["star","Sort normal","n"],["punch","Action","a"],["disc","Réaction","r"],["defy","Contre","c"]];
    rows.forEach(([k,lab,cls],i)=>{tsCard("c"+i,k,24,6+i*83,{w:52});tsC("c"+i,"dim");tsEl("l"+i,"ts-lab "+cls,lab,90,34+i*83);tsC("l"+i,"dim");});
    tsEl("tl","ts-time",`<span>Ton tour</span><span>Combat</span><span>Tour adverse</span>`,300,6);
    rows.forEach((_,i)=>tsEl("b"+i,"ts-bar","",300,40+i*83,"width:0px"));
    const grow=(i,w)=>{const e=tsE("b"+i);if(e)e.style.width=w+"px";};
    const on=i=>{for(let j=0;j<4;j++){tsC("c"+j,j===i?"glow":"",j===i?"dim":"glow");tsC("l"+j,"",j===i?"dim":"");}};
    return [[500,0,()=>{on(0);grow(0,128);}],[2600,1,()=>{on(1);grow(1,256);}],[2600,2,()=>{on(2);grow(2,384);}],
      [2600,3,()=>{on(3);grow(3,384);tsLater(700,()=>tsPop("Sort adverse contré !",492,312,"ctr bad"));}]];
  }},
 {id:"legende",title:"Ta Légende et ton champion",
  caps:["Ta Légende est posée à côté de toi dès le début : elle a une capacité spéciale, souvent une fois par tour.","Ton champion attend dans sa zone : tu peux le jouer comme une unité quand tu veux.","Exemple : Kai'Sa (Légende) donne +1 rune recyclée de n'importe quelle couleur pour payer un sort.","Ton deck est construit autour d'eux : leurs couleurs fixent les cartes que tu peux jouer."],
  build(){
    tsPic("leg",tsLegURL("kaisa"),"Kai'Sa (Légende)",40,20,118);
    tsCard("ch","kaisa",210,20,{w:118});
    tsZone("mb","Ta base",400,200,290,124,"me");
    tsCard("sp","star",560,24,{w:72});tsC("sp","dim");
    return [[500,0,()=>{tsC("leg","glow");tsPopOn("leg","Ta Légende","gold",-14);}],
      [2600,1,()=>{tsC("leg","","glow");tsC("ch","glow");tsPopOn("ch","Ton champion","gold",-14);}],
      [1900,null,()=>{tsC("ch","","glow");tsArrowEl("ch","mb");tsLater(300,()=>{const p=tsSlot("mb",0,1,{w:58});tsMv("ch",p.x,p.y);const e=tsE("ch");if(e){e.style.width="58px";e.style.height=tsH(58)+"px";e.style.fontSize="9.5px";}});}],
      [2400,2,()=>{tsC("leg","glow");tsC("sp","glow","dim");tsArrowEl("leg","sp","gold");tsLater(600,()=>tsPopOn("sp","+1 rune recyclée (n'importe quelle couleur)","red",-14));}],
      [3000,3,()=>{tsC("leg","","glow");tsC("sp","","glow");tsPop("Couleurs du deck = couleurs de la Légende",360,170,"ctr gold long");}]];
  }},
 {id:"cachees",title:"Les cartes cachées (Hidden)",
  caps:["Certaines cartes ont « Hidden » : tu peux les poser face cachée sur un champ que tu contrôles, pour 1 rune à recycler.","L'adversaire ne sait pas ce que c'est : c'est un piège.","À partir de ton prochain tour, tu peux la révéler gratuitement, même pendant son tour (en réaction).","Attention : si tu perds le champ, la carte cachée est perdue."],
  build(){
    const w=56;
    tsZone("bf","Nord (à toi)",250,16,300,170,"zbf mine");tsCard("u","s113",290,66,{w});
    tsZone("hz","Ta main",250,214,300,116,"me");tsCardAt("c","switch","hz",0,1,{w});
    tsZone("ob","Base adverse",570,16,140,130,"op");tsCardAt("e","s127","ob",0,1,{w});
    return [[600,0,()=>{tsLens("L","switch",20,30,130);tsLater(450,()=>tsRing("L","text","<b>Hidden</b>",{cls:"green"}));}],
      [2200,null,()=>{tsLensOff("L");tsArrowEl("c","bf");tsLater(300,()=>{tsMv("c",450,66);});tsLater(900,()=>{tsC("c","facedown");tsPopOn("c","posée face cachée","",-14);});}],
      [2400,1,()=>{tsArrowEl("e","bf","red");tsLater(300,()=>tsMv("e",450,66));tsLater(300,()=>tsMv("c",370,66));tsPopOn("bf","L'adversaire attaque…","bad",150);}],
      [2600,2,()=>{tsC("c","","facedown");tsC("c","glow");tsPopOn("c","Révélée gratuitement !","gold",-14);}],
      [2800,3,()=>{tsC("c","","glow");tsC("bf","","mine");tsC("bf","op");tsC("c","dead");tsPopOn("bf","Champ perdu : la carte cachée aussi","bad",150);}]];
  }},
 {id:"recap",title:"Récap : à ton tour, tu peux…",
  caps:["Jouer des unités, des équipements et des sorts en payant avec tes runes.","Déplacer tes unités prêtes de ta base vers un champ de bataille (conquérir ou attaquer).","Ramener des unités d'un champ vers ta base.","Utiliser ta Légende, poser une carte cachée sur un champ à toi.","Puis « Finir mon tour ». Et pendant le tour adverse : réagir avec tes sorts Action/Réaction !"],
  build(){
    const it=["Jouer des cartes","→ Déplacer / attaquer","↩ Revenir en base","Légende, cacher","▶▶ Finir mon tour"];
    it.forEach((t,i)=>{tsEl("i"+i,"ts-check",t,210,16+i*62);tsC("i"+i,"dim");});
    return it.map((_,i)=>[i?2300:500,i,()=>{tsC("i"+i,"on","dim");tsPop("✓",186,28+i*62,"good");}]);
  }}
];
let TS_IDX=0, TS_STEP=-1, TS_SET="regles";
const tsList=()=>TS_SET==="deck"?DECK_SCENES:SCENES;
function playScene(){
  tsClear(); const sc=tsList()[TS_IDX]; TS_STEP=-1;
  const steps=sc.build()||[]; let t=0;
  document.querySelectorAll(".tscap").forEach(c=>c.classList.remove("on","done"));
  steps.forEach(([d,cap,fn])=>{t+=d;TS.timers.push(setTimeout(()=>{try{if(cap!=null){document.querySelectorAll(".tscap").forEach((c,i)=>{c.classList.toggle("on",i===cap);c.classList.toggle("done",i<cap);});}fn();}catch(e){}},t));});
  TS.timers.push(setTimeout(()=>{document.querySelectorAll(".tscap").forEach(c=>{c.classList.remove("on");c.classList.add("done");});const n=$("tsnext");if(n)n.classList.add("pulse");},t+1800));
  TU.seen=TU.seen||{}; TU.seen[sc.id]=1; tuSave();
}
function showRulesAnim(i,set){
  if(set)TS_SET=set; const SC=tsList();
  TS_IDX=Math.max(0,Math.min(SC.length-1,i||0));
  const sc=SC[TS_IDX];
  openModal(`<div class="tstop"><h2 style="margin:0">${sc.title}</h2><span class="sum">${TS_IDX+1}/${SC.length}</span></div>
    <div class="tsdots">${SC.map((s,j)=>`<button class="tsdot ${j===TS_IDX?"on":""} ${TU.seen&&TU.seen[s.id]?"seen":""}" data-tsi="${j}" title="${s.title}"></button>`).join("")}</div>
    <div class="tswrap"><div class="tsstage" id="tsstage"></div></div>
    <ol class="tscaps">${sc.caps.map(c=>`<li class="tscap">${c}</li>`).join("")}</ol>
    <div class="b3row"><button class="btn" id="tsprev" ${TS_IDX?"":"disabled"}>◀ Précédent</button><button class="btn" id="tsreplay">↻ Rejouer</button>
     ${TS_IDX<SC.length-1?`<button class="btn primary" id="tsnext">Suivant : ${SC[TS_IDX+1].title} ▶</button>`:`<button class="btn primary" id="tsend">${TS_SET==="deck"?"✓ Terminé : construire mon deck guidé":"✓ Terminé : passer aux leçons"}</button>`}
     <button class="btn" id="tsclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  TS.stage=$("tsstage");
  const fit=()=>{const w=TS.stage.parentElement.clientWidth;const sc=Math.min(1.45,w/TSW);TS.stage.style.transform=`scale(${sc})`;TS.stage.style.left=Math.max(0,(w-TSW*sc)/2)+"px";TS.stage.parentElement.style.height=(TSH*sc)+"px";};
  fit(); if(window.ResizeObserver){const ro=new ResizeObserver(fit);ro.observe(TS.stage.parentElement);}
  playScene();
  document.querySelectorAll("[data-tsi]").forEach(b=>b.onclick=()=>showRulesAnim(+b.dataset.tsi));
  $("tsprev").onclick=()=>showRulesAnim(TS_IDX-1);
  $("tsreplay").onclick=playScene;
  if($("tsnext")) $("tsnext").onclick=()=>showRulesAnim(TS_IDX+1);
  if($("tsend")) $("tsend").onclick=()=>{tsClear();if(TS_SET==="deck"){TU.danim=1;tuSave();startDeckLesson();}else{TU.anim=1;tuSave();showTutoHub();}};
  $("tsclose").onclick=()=>{tsClear();closeModal();};
}

// ---------------------------------------------------------------------
// 2. Leçons interactives sur le vrai plateau
// ---------------------------------------------------------------------
const uOn=(b,k,w="P")=>G.bfs[b].units.some(u=>u.k===k&&u.owner===w);
const inBase=k=>G.P.base.some(u=>u.k===k);
const handEl=k=>[...document.querySelectorAll("#hand .hcard")][G.P.hand.indexOf(k)];
const unitEl=k=>{const u=G.P.base.find(x=>x.k===k);return u&&document.querySelector(`[data-u="${u.uid}"]`);};
const LESSONS=[
 {id:"l1",title:"Découvrir le plateau",desc:"Une visite guidée de l'écran de jeu.",
  setup:{score:[0,0],bfs:[{name:"Champ du Nord",ctrl:null,units:[]},{name:"Champ du Sud",ctrl:"O",units:[["O","v118"]]}],base:["s113"],hand:["o232","s127","disc"],runes:["Or","Or","Or"],oBase:["s176"],oRunes:2,oHand:3},
  steps:[
   {say:"Bienvenue ! Voici le plateau. <b>Le but : être le premier à 8 points.</b> Les scores sont ici.",target:".scores"},
   {say:"Au milieu, les <b>deux champs de bataille</b>. Tu marques des points en les prenant et en les gardant. Le Sud est contrôlé par l'adversaire : ses Horns of the Dragon le gardent.",target:"#bfs"},
   {say:"En haut, le camp de l'<b>adversaire</b> : sa base, ses runes, sa Légende. Tu ne vois pas sa main, seulement le nombre de cartes.",target:".board>.zone:first-of-type"},
   {say:"En bas, <b>ta base</b> : tes unités qui ne sont pas encore parties au combat. Lucian y attend.",target:"#pbase"},
   {say:"Tes <b>runes</b> : elles servent à payer tes cartes. Tu en as 3, toutes prêtes.",target:"#prunes"},
   {say:"<b>Ta main</b> : les cartes que tu peux jouer. Le chiffre en haut à gauche est le coût en énergie ; pour une unité, le chiffre à droite est sa Might (sa force). <b>Survole une carte</b> pour la voir en grand avec son texte en français (sur téléphone : appui long).",target:"#hand"},
   {say:"Cette <b>barre</b> te dit ce qui se passe et ce que tu peux faire. Là, c'est à toi : tu peux jouer tes cartes et déplacer tes unités.",target:"#phasebar"},
   {say:"Quand tu as fini, tu cliques <b>« Finir mon tour »</b>. Tu peux aussi <b>annuler</b> ta dernière action si tu t'es trompé. C'est tout pour la visite !",target:"#endturn"}]},
 {id:"l2",title:"Les runes et ta première unité",desc:"Payer avec tes runes, jouer une unité, comprendre « épuisée ».",
  setup:{score:[0,0],bfs:[{name:"Champ du Nord",ctrl:null,units:[]},{name:"Champ du Sud",ctrl:null,units:[]}],base:[],hand:["s113","o232"],runes:["Or","Or","Or"],runeDeck:["Or","Or","Or","Or"],deck:["s127","disc","s113","o232"]},
  steps:[
   {say:"Tu as <b>3 runes</b>. Chaque rune <b>épuisée</b> (couchée) donne 1 énergie. <b>Lucian, Merciless</b> coûte 3 : parfait.",target:"#prunes"},
   {say:"<b>Clique sur Lucian</b> dans ta main.",target:()=>handEl("s113"),allow:["card:s113"],check:()=>inBase("s113")||!!$("payOk")||!!document.querySelector("#mbox [data-opt]")},
   {say:"Choisis <b>Jouer</b> si on te le demande, puis <b>clique tes 3 runes</b> pour les épuiser (ou « Remplir automatiquement ») et valide avec <b>Payer</b>.",target:()=>$("payOk")?document.querySelector(".payrunes")||$("payOk"):document.querySelector("#mbox [data-opt]"),allow:[],check:()=>inBase("s113")},
   {say:"Lucian est dans ta base. Il est <b>épuisé</b> (couché, grisé) : une unité qui vient d'arriver <b>ne peut pas bouger ce tour-ci</b>. Tes runes sont épuisées aussi.",target:"#pbase"},
   {say:"Fiora coûte 4 : plus assez d'énergie. <b>Clique « Finir mon tour »</b>. L'adversaire n'a rien à jouer dans cette leçon, ce sera vite à toi.",target:"#endturn",endTurn:true,allow:[],check:()=>G.active==="P"&&G.phase==="action"&&G.P.turns>=5},
   {say:"Nouveau tour ! Regarde : tes runes se sont <b>redressées</b>, tu as <b>canalisé 2 nouvelles runes</b> (5 en tout) et <b>pioché une carte</b>. Lucian est prêt.",target:"#prunes"},
   {say:"Maintenant <b>joue Fiora, Victorious</b> (4 énergie).",target:()=>handEl("o232"),allow:["card:o232"],check:()=>inBase("o232")}]},
 {id:"l3",title:"Conquérir et tenir",desc:"Déplacer tes unités, prendre un champ, marquer en le gardant.",
  setup:{score:[0,0],bfs:[{name:"Champ du Nord",ctrl:null,units:[]},{name:"Champ du Sud",ctrl:null,units:[]}],base:["s113","s127"],hand:[],runes:["Or","Or"],runeDeck:["Or","Or","Or","Or"],deck:["o232","disc","s113","s127"]},
  steps:[
   {say:"Tes deux unités sont <b>prêtes</b> (debout). Les deux champs sont <b>libres</b>.",target:"#pbase"},
   {say:"<b>Clique sur Lucian</b> pour le sélectionner (il se surligne).",target:()=>unitEl("s113"),allow:["unit:s113"],check:()=>[...G.sel].some(id=>{const L=locate(id);return L&&L.u.k==="s113";})},
   {say:"Sur le <b>Champ du Nord</b>, clique <b>« Envoyer la sélection ici »</b>.",target:'[data-dest="0"]',allow:["move:0","unit:s113"],check:()=>uOn(0,"s113")},
   {say:"Le Nord est à toi : <b>+1 point</b>, c'est une <b>Conquête</b>. Normalement, se déplacer <b>épuise</b> l'unité… mais Lucian se redresse : son effet dit « la première fois que je conquiers à chaque tour, redresse-moi ». <b>Lis toujours le texte de tes cartes !</b>",target:".scores"},
   {say:"Toujours pendant ce tour, prenons aussi le Sud. <b>Clique sur Master Bingwen</b> dans ta base pour le sélectionner.",target:()=>unitEl("s127"),allow:["unit:s127"],check:()=>[...G.sel].some(id=>{const L=locate(id);return L&&L.u.k==="s127";})},
   {say:"Sur le <b>Champ du Sud</b>, clique <b>« Envoyer la sélection ici »</b>.",target:'[data-dest="1"]',allow:["move:1","unit:s127"],check:()=>uOn(1,"s127")},
   {say:"Le Sud est à toi aussi : <b>2 points</b> ! Et ce n'est pas fini : <b>au début de chacun de tes tours, chaque champ que tu contrôles rapporte 1 point</b> (« Tenir »). <b>Finis ton tour</b> pour le voir.",target:"#endturn",endTurn:true,allow:[],check:()=>G.active==="P"&&G.phase==="action"&&G.P.score>=4},
   {say:"<b>+2 points</b> en tenant tes deux champs : tu es à 4. Garder un champ, c'est marquer à chaque tour. L'adversaire devra venir te déloger… ce qu'on verra dans la leçon sur le combat !",target:".scores"}]}
];
// --- Pendant une leçon, seules les actions demandées par la bulle sont possibles
function tuAllowed(tok){
  if(!TUL||!G||!G.tuto||G.active!=="P") return true;
  const st=LESSONS[TUL.i].steps[TUL.step];
  if(st.check&&!st.allow) return true;
  if(st.allow&&st.allow.includes(tok)) return true;
  toast(st.check?"Pas tout de suite : fais d'abord ce que demande la bulle ":"Lis la bulle puis clique « Suivant ▶ » ");
  const b=$("tububble"); if(b){b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");}
  return false;
}
 VIEW.layer("clickCard",{id:"tutorial:343",order:20,file:"legacy/tutorial.js",note:""},_clickCardTU=>function(i){const k=G&&G.P.hand[i];if(!tuAllowed("card:"+k))return;return _clickCardTU.apply(this,arguments);});
 VIEW.layer("clickUnit",{id:"tutorial:344",order:10,file:"legacy/tutorial.js",note:""},_clickUnitTU=>function(uid){const L=G&&locate(uid);if(L&&L.u.owner==="P"&&!tuAllowed("unit:"+L.u.k))return;return _clickUnitTU.apply(this,arguments);});
 VIEW.layer("moveSelP",{id:"tutorial:345",order:20,file:"legacy/tutorial.js",note:""},_moveSelTU=>function(dest){if(!tuAllowed("move:"+dest))return;return _moveSelTU.apply(this,arguments);});
let TUL=null; // leçon en cours {i, step}
function tuSetup(cfg){
  newGame("train","train"); closeModal();
  const P=G.P,O=G.O;
  G.gid=null; G.shownEnd=true; G.first="P"; G.turnNo=9; G.active="P"; G.phase="action"; G.combat=null; G.choose=null; G.pay=null;
  P.turns=4; O.turns=4; P.played=0; O.played=0; P.legendReady=true; O.legendReady=true;
  P.hand=[...cfg.hand]; P.trash=[]; P.champ=null; P.score=cfg.score[0]; P.scored=new Set();
  P.base=cfg.base.map(k=>mkUnit(k,"P",true)); P.runes=cfg.runes.map(d=>({dom:d,ready:true})); P.gear=[]; P.gearFree=[]; P.runeDeck=[...(cfg.runeDeck||[])];
  if(cfg.deck) P.deck=[...cfg.deck];
  O.hand=Array(cfg.oHand||0).fill("o139"); O.trash=[]; O.champ=null; O.score=cfg.score[1]; O.base=(cfg.oBase||[]).map(k=>mkUnit(k,"O",true)); O.runes=Array(cfg.oRunes||0).fill(0).map(()=>({dom:"B",ready:true})); O.gear=[]; O.gearFree=[]; O.runeDeck=[];
  G.bfs=cfg.bfs.map((b,j)=>({key:"plaine",...BFS.plaine,name:b.name,owner:j?"O":"P",ctrl:b.ctrl,units:b.units.map(([w,k])=>mkUnit(k,w,true)),hidden:null}));
  G.st=newStats(); G.log=[]; G.tuto=true;
  APP_RUNTIME.history.reset(false);
  if(typeof REPLAY!=="undefined") REPLAY=null;
}
function startLesson(i){
  if(typeof NET!=="undefined"&&NET.on){toast("Termine d'abord ta partie en ligne.");return;}
  const L=LESSONS[i]; if(!L) return;
  if(typeof hideHome==="function") hideHome();
  tuSetup(L.setup); TUL={i,step:0};
  log(`Leçon ${i+1} : ${L.title}`,"S");
  render(); tuBubble();
}
function tuTarget(st){
  try{const t=typeof st.target==="function"?st.target():st.target?document.querySelector(st.target):null;return t||null;}catch(e){return null;}
}
function tuBubble(){
  let b=$("tububble");
  if(!TUL||!G||!G.tuto){if(b)b.remove();document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));tuSpot(null);return;}
  const L=LESSONS[TUL.i], st=L.steps[TUL.step];
  if(!b){b=document.createElement("div");b.id="tububble";document.body.appendChild(b);}
  const last=TUL.step===L.steps.length-1;
  b.innerHTML=`<div class="tuh"><b>Leçon ${TUL.i+1} · ${L.title}</b><span>${TUL.step+1}/${L.steps.length}</span></div>
    <div class="tut">${st.say}</div>
    <div class="tub">${st.check?`<span class="sum">${st.endTurn?"À toi de jouer…":"À toi : fais l'action indiquée."}</span>`:`<button class="btn small primary" id="tunext">${last?"Terminer la leçon ✓":"Suivant ▶"}</button>`}
     <button class="btn small" id="tuprev" ${TUL.step?"":"disabled"} title="Étape précédente">◀</button><button class="btn small" id="turetry" title="Recommencer la leçon">↺</button><button class="btn small" id="tuquit">Quitter</button></div>`;
  if($("tunext")) $("tunext").onclick=()=>tuAdvance(true);
  $("tuprev").onclick=()=>{if(TUL.step&&!L.steps[TUL.step-1].check){TUL.step--;tuBubble();}else toast("Pour revenir en arrière, recommence la leçon (↺).");};
  $("turetry").onclick=()=>startLesson(TUL.i);
  $("tuquit").onclick=()=>{TUL=null;G.tuto=false;tuBubble();if(typeof showHome==="function")showHome();};
  tuHighlight();
}
// --- Projecteur : assombrit tout sauf la zone expliquée
let TU_SPOT_EL=null;
function tuSpot(el){
  let s=$("tuspot");
  TU_SPOT_EL=el||null;
  if(!el){if(s)s.classList.remove("on");return;}
  if(!s){s=document.createElement("div");s.id="tuspot";document.body.appendChild(s);}
  const r=el.getBoundingClientRect(), pad=8;
  if(!r.width&&!r.height){s.classList.remove("on");return;}
  s.style.left=(r.left-pad)+"px";s.style.top=(r.top-pad)+"px";s.style.width=(r.width+pad*2)+"px";s.style.height=(r.height+pad*2)+"px";
  s.classList.add("on");
}
const tuSpotRefresh=()=>{if(TU_SPOT_EL&&document.body.contains(TU_SPOT_EL))tuSpot(TU_SPOT_EL);else if(TU_SPOT_EL)tuSpot(null);};
window.addEventListener("scroll",tuSpotRefresh,true); window.addEventListener("resize",tuSpotRefresh);
function tuHighlight(){
  document.querySelectorAll(".tuhl").forEach(e=>e.classList.remove("tuhl"));
  if(!TUL){tuSpot(null);return;} const st=LESSONS[TUL.i].steps[TUL.step]; const t=tuTarget(st);
  // projecteur : seulement quand la zone est à regarder (pas pendant un paiement ou une fenêtre)
  tuSpot(t&&!$("modal").classList.contains("show")?t:null);
  const bb=$("tububble"); if(bb){let top=false;if(t){const r=t.getBoundingClientRect();top=r.bottom>innerHeight-210&&r.top>220;}bb.classList.toggle("tutop",top);bb.classList.remove("top");}
  if(t){t.classList.add("tuhl");
    if(!TUL.scrolled||TUL.scrolled!==TUL.step){TUL.scrolled=TUL.step;const r=t.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-180)t.scrollIntoView({behavior:"smooth",block:"center"});}}
}
function tuAdvance(manual){
  if(!TUL) return; const L=LESSONS[TUL.i];
  if(TUL.step>=L.steps.length-1){tuDone();return;}
  TUL.step++; tuBubble();
}
function tuDone(){
  const i=TUL.i, L=LESSONS[i]; TU.les=TU.les||{}; TU.les[L.id]=1; tuSave();
  TUL=null; if(G){G.tuto=false;G.over=true;G.shownEnd=true;G.replayed=true;} tuBubble();
  const next=LESSONS[i+1];
  openModal(`<h2>✓ Leçon terminée : ${L.title}</h2><p>${next?`Prochaine leçon : <b>${next.title}</b> — ${next.desc}`:"Tu as fait toutes les leçons disponibles. Lance une vraie partie contre le bot Facile pour t'entraîner !"}</p>
    <div class="b3row">${next?`<button class="btn primary" id="tunx">Leçon suivante ▶</button>`:`<button class="btn primary" id="tuplay">Jouer contre le bot Facile</button>`}<button class="btn" id="tuhome">Retour à l'accueil</button><button class="btn" id="tuhub">Autres leçons</button></div>`);
  window.__tuEnd=true; // fermer cette fenêtre, quelle que soit la façon, ramène à l'accueil : la partie d'exemple ne continue pas
  $("tuhome").onclick=()=>{closeModal();};
  if($("tunx")) $("tunx").onclick=()=>{window.__tuEnd=false;closeModal();startLesson(i+1);};
  if($("tuplay")) $("tuplay").onclick=()=>{window.__tuEnd=false;closeModal();if(typeof setAILevel==="function")setAILevel(1);showDeckPicker();};
  $("tuhub").onclick=()=>{window.__tuEnd=false;showTutoHub();};
}
// vérification des étapes : à chaque rendu et régulièrement (pendant un paiement, rien n'est redessiné)
function tuCheck(){
  if(!TUL||!G||!G.tuto) return false; const st=LESSONS[TUL.i].steps[TUL.step];
  let ok=false; try{ok=!!(st.check&&st.check());}catch(e){}
  if(ok&&!TUL.pending){TUL.pending=true;setTimeout(()=>{if(TUL){TUL.pending=false;if(LESSONS[TUL.i].steps[TUL.step]===st)tuAdvance();}},450);}
  return ok;
}
setInterval(()=>{if(TUL){if(!tuCheck())tuHighlight();}},500);

VIEW.layer("render",{id:"tutorial:437",order:220,file:"legacy/tutorial.js",note:""},_renderTU=>function(){
  const r=_renderTU.apply(this,arguments);
  try{
    if(TUL&&G&&G.tuto){
      const st=LESSONS[TUL.i].steps[TUL.step];
      if(!tuCheck()) tuHighlight();
    } else if($("tububble")) tuBubble();
  }catch(e){}
  return r;
});
// pas de fin de tour avant l'étape prévue

RULES.layer("playerEndTurn",{id:"tutorial:449",order:40,file:"legacy/tutorial.js",note:""},_petTU=>async function(){
  if(TUL&&G&&G.tuto){const st=LESSONS[TUL.i].steps[TUL.step];if(!st.endTurn){toast("Pas encore : suis la bulle de la leçon ");return;}}
  return _petTU.apply(this,arguments);
});
$("endturn").onclick=()=>playerEndTurn();
// une vraie partie fait quitter la leçon

VIEW.layer("newGame",{id:"tutorial:456",order:90,file:"legacy/tutorial.js",note:""},_ngTU=>function(){const r=_ngTU.apply(this,arguments);if(!(G&&G.tuto)){TUL=null;}setTimeout(tuBubble,0);return r;});

// ---------------------------------------------------------------------
// 3. Accueil du didacticiel, première visite, carte d'accueil
// ---------------------------------------------------------------------
function showTutoHub(){
  const nL=LESSONS.filter(l=>TU.les&&TU.les[l.id]).length, nS=SCENES.filter(s=>TU.seen&&TU.seen[s.id]).length;
  openModal(`<h2>Apprendre à jouer</h2>
    <p class="sum">Nouveau sur Riftbound ? Commence par les règles en animation (10 minutes), puis fais les leçons sur le vrai plateau.</p>
    <div class="tuhub">
     <button class="tucard" id="tuanim"><span class="tuico"></span><b>Les règles en animation</b><span class="sum">${SCENES.length} chapitres courts, pas à pas : le but, ton tour, les runes, le combat, les points…</span><span class="tuprog">${nS}/${SCENES.length} vus</span></button>
     <div class="tucard nob"><span class="tuico"></span><b>Leçons interactives</b><span class="sum">Tu joues pour de vrai, une bulle te guide.</span>
      <div class="tulist">${LESSONS.map((l,i)=>`<button class="tuitem ${TU.les&&TU.les[l.id]?"done":""}" data-tul="${i}"><b>${TU.les&&TU.les[l.id]?"✓":(i+1)+"."} ${l.title}</b><span class="sum">${l.desc}</span></button>`).join("")}
       <div class="tuitem soon"><b>Bientôt :</b><span class="sum">combat, sorts et réactions, Légende et champion, cartes cachées, première vraie partie.</span></div></div>
      <span class="tuprog">${nL}/${LESSONS.length} terminées</span></div>
    </div>
    <div class="b3row" style="margin-top:10px"><button class="btn" id="tugloss">Guide des termes</button><button class="btn" id="tuclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  $("tuanim").onclick=()=>{const f=SCENES.findIndex(s=>!(TU.seen&&TU.seen[s.id]));showRulesAnim(f>=0?f:0,"regles");};
  document.querySelectorAll("[data-tul]").forEach(b=>b.onclick=()=>{closeModal();startLesson(+b.dataset.tul);});
  $("tugloss").onclick=showGlossary;
  $("tuclose").onclick=()=>closeModal();
}
const GLOSSARY=[["Might","La force d'une unité : les dégâts qu'elle inflige et ceux qu'elle encaisse avant de mourir."],["Épuisée / prête","Une carte couchée et grisée est épuisée : une unité ne peut plus bouger, une rune ne peut plus donner d'énergie. Tout se redresse au début de ton tour."],["Énergie","Ce qu'on obtient en épuisant une rune. Le chiffre en haut à gauche d'une carte."],["Recycler","Renvoyer une rune sous ton paquet de runes : elle donne 1 énergie et paie 1 symbole de sa couleur. Certaines cartes demandent des runes à recycler en plus de l'énergie."],["Canaliser","Poser de nouvelles runes depuis ton paquet de runes (2 par tour)."],["Conquête","Prendre le contrôle d'un champ de bataille : 1 point."],["Tenir (Hold)","Contrôler un champ au début de ton tour : 1 point."],["Combat","Quand des unités ennemies se retrouvent sur le même champ. Chaque camp inflige sa Might totale."],["Tank","Une unité Tank doit recevoir les dégâts en premier."],["Assault","Bonus de Might quand l'unité attaque."],["Accelerate","Payer un coût en plus pour que l'unité arrive prête."],["Ambush","Unité qu'on peut jouer pendant un combat, directement sur le champ."],["Hidden","Carte qu'on peut poser face cachée sur un champ à soi, puis révéler gratuitement plus tard."],["Deflect","Les sorts qui ciblent cette unité coûtent plus cher."],["Légende","Ta carte de base, avec une capacité spéciale. Elle fixe les couleurs de ton deck."],["Champion","Une unité spéciale liée à ta Légende, jouable depuis sa zone."],["Action / Réaction","Vitesses de sort : jouables aussi pendant les combats, même au tour adverse."],["Sideboard","Cartes de réserve échangées 1 pour 1 entre les manches d'un BO3."]];
function showGlossary(){
  openModal(`<h2>Guide des termes</h2><div class="tugl">${GLOSSARY.map(([k,v])=>`<div><b>${k}</b><span>${v}</span></div>`).join("")}</div><div class="b3row"><button class="btn" id="tuglb">◀ Didacticiel</button><button class="btn" id="tuglc">Fermer</button></div>`);
  $("tuglb").onclick=showTutoHub; $("tuglc").onclick=()=>closeModal();
}
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"tutorial:484",order:50,file:"legacy/tutorial.js",note:""},_dhTU=>function(){const r=_dhTU.apply(this,arguments);try{
  const grid=document.querySelector("#home .hgrid");
  if(grid&&!$("htuto")){const nL=LESSONS.filter(l=>TU.les&&TU.les[l.id]).length;const b=document.createElement("button");b.className="hcardx big tuhome";b.id="htuto";b.innerHTML=`${hico("tuto")}<b>Apprendre à jouer</b><span>Les règles en animation et des leçons guidées. ${nL}/${LESSONS.length} leçons faites.</span>`;b.onclick=showTutoHub;grid.prepend(b);}
}catch(e){}return r;});}
// première visite : on propose le didacticiel
setTimeout(()=>{try{
  const p=profile(); const q=new URLSearchParams(location.search);
  if(TU.welcomed||(typeof G!=="undefined"&&G)||q.get("partie")||q.get("rejeu")||q.get("regarder")||(p.history&&p.history.length)) return;
  TU.welcomed=1; tuSave();
  openModal(`<h2>Bienvenue sur Riftbound Entraînement !</h2><p>Tu découvres le jeu ? En quelques minutes, on t'explique tout, en animation puis sur le vrai plateau.</p>
    <div class="b3row"><button class="btn primary" id="tuw1">Apprendre à jouer</button><button class="btn" id="tuw2">Je connais déjà le jeu</button></div><p class="sum">Tu retrouveras le didacticiel à tout moment sur l'accueil.</p>`);
  $("tuw1").onclick=showTutoHub; $("tuw2").onclick=()=>closeModal();
}catch(e){}},1200);

(function(){const s=document.createElement("style");s.textContent=`
.tstop{display:flex;align-items:center;gap:10px}.tstop .sum{margin-left:auto;width:auto}
.tsdots{display:flex;gap:5px;margin:8px 0}.tsdot{width:22px;height:8px;border-radius:4px;border:0;background:var(--line);cursor:pointer;padding:0}.tsdot.seen{background:#5a5f8a}.tsdot.on{background:var(--gold)}
.tswrap{position:relative;width:100%;overflow:hidden;border-radius:14px;background:radial-gradient(700px 340px at 50% 40%,#211a44,#0d0e19);border:1px solid var(--line)}
.tsstage{position:absolute;left:0;top:0;width:720px;height:340px;transform-origin:0 0}
.ts-el{position:absolute;transition:left .75s cubic-bezier(.3,.8,.3,1),top .75s cubic-bezier(.3,.8,.3,1),transform .5s cubic-bezier(.3,.8,.3,1),opacity .45s,box-shadow .4s,background .4s,width .6s,height .6s,filter .4s}
.ts-zone{border:1px dashed #4a4f78;border-radius:12px;background:rgba(255,255,255,.025)}.ts-zone>span{position:absolute;left:9px;top:4px;font-size:11px;color:#9a97b6;font-weight:600}
.ts-zone.zbf{background:linear-gradient(180deg,#1f1a3d,#141a2e);border-style:solid;border-color:#39406a}.ts-zone.zbf.mine{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.ts-zone.zbf.op{border-color:#a0583f;box-shadow:0 0 0 1px rgba(224,120,80,.5) inset}.ts-zone.op:not(.zbf){border-color:#7a4a3a}
.ts-zone.fight{animation:tsfight .8s infinite}@keyframes tsfight{50%{box-shadow:0 0 26px #e2554f,0 0 0 2px #e2554f inset}}
.tsstage .dim{opacity:.3;filter:grayscale(.5)}.tsstage .glow{box-shadow:0 0 0 2px var(--gold),0 0 24px rgba(216,178,90,.75)!important}
/* cartes : transform composé par variables pour cumuler les états */
.ts-card{--r:0deg;--s:1;--ty:0px;transform:translateY(var(--ty)) rotate(var(--r)) scale(var(--s));border-radius:7px;background:linear-gradient(170deg,#262a40,#171a28);border:1px solid #3a3f5c;border-top:4px solid #888;padding:4px 5px;line-height:1.15;display:flex;flex-direction:column;gap:2px;color:var(--ink);box-shadow:0 6px 14px rgba(0,0,0,.45);overflow:visible}
.ts-card.d-F{border-top-color:var(--fury)}.ts-card.d-M{border-top-color:var(--mind)}.ts-card.d-B{border-top-color:var(--body)}.ts-card.d-Ca{border-top-color:var(--calm)}.ts-card.d-Ch{border-top-color:var(--chaos)}.ts-card.d-Or{border-top-color:var(--order)}
.ts-card .ts-cost{display:inline-grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;background:#f3efe4;color:#111;font-weight:800;font-size:1em}
.ts-card .ts-pws{display:flex;flex-direction:column;gap:2px;position:absolute;left:5px;top:2.6em}.ts-pws i{width:1.2em;height:1.2em;border-radius:50%;display:block;border:1px solid rgba(255,255,255,.5)}
.ts-pws i.d-F{background:var(--fury)}.ts-pws i.d-M{background:var(--mind)}.ts-pws i.d-B{background:var(--body)}.ts-pws i.d-Ca{background:var(--calm)}.ts-pws i.d-Ch{background:var(--chaos)}.ts-pws i.d-Or{background:var(--order)}
.ts-card .ts-mt{position:absolute;right:5px;top:3px;font:800 1.5em var(--display);color:#f0d79a}
.ts-card .ts-nm{margin-top:auto;font-size:1em;font-weight:700}.ts-card .ts-ty{font-size:.8em;color:var(--muted);text-transform:uppercase;letter-spacing:.05em}
.ts-card.art{padding:0;border:0;background:none}.ts-card.art>:not(img):not(.ts-ring):not(.ts-bdg){display:none}
.ts-cimg{width:100%;height:100%;object-fit:cover;border-radius:6px;display:block;pointer-events:none}
.ts-card.ex{--r:90deg;filter:brightness(.72) saturate(.7)}
.ts-card.lift{--ty:-12px}.ts-card.sel{--ty:-10px;box-shadow:0 0 0 2px var(--gold),0 0 22px rgba(216,178,90,.75)}
.ts-card.dead{--s:.35;opacity:0}.ts-card.gone{--s:.6;opacity:0}
.ts-card.cast{--s:1.06;box-shadow:0 0 34px var(--fury),0 0 0 2px var(--fury)}
.ts-card.okc{box-shadow:0 0 0 2px #59d48a,0 10px 24px rgba(0,0,0,.5)}
.ts-card.hit{animation:tshit .45s}@keyframes tshit{20%{translate:-5px 0}40%{translate:5px 0}60%{translate:-3px 0}80%{translate:3px 0}}
.ts-card.back,.ts-card.facedown{background:repeating-linear-gradient(45deg,#2c2458 0 6px,#1c1838 6px 12px)!important;border:1px solid #5a4a9a!important}
.ts-card.facedown>*{opacity:0}.ts-card.facedown::after{content:"?";position:absolute;inset:0;display:grid;place-items:center;font:700 28px var(--display);color:#9c8ad8}
.ts-card.flip{animation:tsflip .5s}@keyframes tsflip{50%{transform:scaleX(0)}}
.ts-card.lens{z-index:6;box-shadow:0 18px 40px rgba(0,0,0,.7),0 0 0 2px rgba(216,178,90,.5)}
.ts-card.pop,.ts-rune.pop{animation:tspop .5s cubic-bezier(.2,1.5,.4,1)}@keyframes tspop{0%{transform:scale(.2);opacity:0}}
.ts-bdg{position:absolute;z-index:3;font:800 15px var(--display);padding:1px 7px;border-radius:999px;background:#10131f;border:2px solid #59d48a;color:#7ef0a8;box-shadow:0 2px 8px #000;white-space:nowrap}
.ts-bdg.tr{right:-9px;top:-9px}.ts-bdg.bl{left:-8px;bottom:-9px;font:700 10px var(--body-font);border-color:#e2554f;color:#ff8a80}
.ts-bdg.bump{animation:tspop .45s cubic-bezier(.2,1.5,.4,1)}
/* loupe */
.ts-ring{position:absolute;border:3px solid var(--gold);border-radius:10px;box-shadow:0 0 0 999px rgba(5,5,14,.0),0 0 16px rgba(216,178,90,.9);animation:tsring 1.3s infinite;z-index:4}
.ts-ring.red{border-color:#ff7a62;box-shadow:0 0 16px rgba(255,122,98,.9)}.ts-ring.green{border-color:#59d48a;box-shadow:0 0 16px rgba(89,212,138,.9)}
@keyframes tsring{50%{transform:scale(1.06)}}
.ts-rline{height:2px;background:var(--gold);transform-origin:0 50%;z-index:5;animation:tsline .35s}.ts-rline.red{background:#ff7a62}.ts-rline.green{background:#59d48a}@keyframes tsline{0%{opacity:0}}
.ts-rlab{z-index:7;transform:translateY(-50%);background:#14121f;border:1px solid var(--gold);border-radius:9px;padding:5px 9px;font-size:13px;line-height:1.3;color:var(--ink);box-shadow:0 6px 16px rgba(0,0,0,.6);animation:tsfade .4s;max-width:220px}
.ts-rlab.l{transform:translate(-100%,-50%)}.ts-rlab.red{border-color:#ff7a62}.ts-rlab.green{border-color:#59d48a}.ts-rlab b{color:var(--gold)}.ts-rlab.red b{color:#ff9a86}.ts-rlab.green b{color:#7ef0a8}.ts-rlab small{color:var(--muted)}
@keyframes tsfade{0%{opacity:0;transform:translateY(-50%) translateX(-8px)}}
/* runes */
.ts-rune{border-radius:5px;overflow:hidden;border:1px solid rgba(255,255,255,.25);display:grid;place-items:center;font-size:8px;color:#fff;box-shadow:0 4px 10px rgba(0,0,0,.45);transform:translateY(var(--ty,0)) rotate(var(--r,0deg))}
.ts-rune img{width:100%;height:100%;object-fit:cover;display:block}
.ts-rune:not(.img).d-B{background:var(--body)}.ts-rune:not(.img).d-F{background:var(--fury)}.ts-rune:not(.img).d-M{background:var(--mind)}.ts-rune:not(.img).d-Ca{background:var(--calm)}.ts-rune:not(.img).d-Ch{background:var(--chaos)}.ts-rune:not(.img).d-Or{background:var(--order)}
.ts-rune.ex{--r:90deg;filter:grayscale(.7) brightness(.6)}.ts-rune.lift{--ty:-10px}
.ts-rune.under{z-index:0;opacity:.0;--r:0deg;transition:left .8s,top .8s,opacity .8s .2s}
/* paquets */
.ts-pile{z-index:1}.ts-pile i{position:absolute;inset:0;border-radius:6px;background:repeating-linear-gradient(45deg,#2c2458 0 6px,#1c1838 6px 12px);border:1px solid #4a3f80}
.ts-pile i:nth-child(1){transform:translate(4px,4px)}.ts-pile i:nth-child(2){transform:translate(2px,2px)}
.ts-pile span{position:absolute;left:-24px;right:-24px;white-space:nowrap;top:100%;margin-top:7px;text-align:center;font-size:10px;color:var(--muted);line-height:1.15}
.ts-pile em{position:absolute;right:-8px;top:-8px;font:700 12px var(--body-font);font-style:normal;background:#10131f;border:1px solid var(--line);border-radius:999px;padding:1px 6px;color:var(--ink)}.ts-pile em.bump{animation:tspop .4s}
.ts-pool2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:300px;font-size:13px}.ts-pool2 span{padding:4px 9px;border-radius:999px;background:#14121f;border:1px solid var(--line)}
.ts-pool2 .pe b{color:#ffe38a}.ts-pool2 .pp.d-F{border-color:var(--fury)}.ts-pool2 .pp.d-F b{color:#ff9a86}.ts-pool2 small{flex-basis:100%;color:#c9cade;font-size:12px}
.ts-pool2.bump span:last-of-type{animation:tspop .4s}
.ts-score{padding:4px 12px;border-radius:10px;background:#14121f;border:1px solid var(--line);font-size:13px;white-space:nowrap}.ts-score b{font:700 22px var(--display);color:var(--gold)}.ts-score.op b{color:#e39a5a}.ts-score.win{box-shadow:0 0 26px var(--gold);border-color:var(--gold)}.ts-score.bump b{display:inline-block;animation:tspop .45s}
.ts-ph{padding:6px 0;width:100px;text-align:center;border-radius:8px;background:#14121f;border:1px solid var(--line);font-size:12px;font-weight:700;color:var(--muted)}.ts-ph.past{color:#6f6c86}.ts-ph.on{background:var(--gold);color:#1a1300;border-color:var(--gold);transform:scale(1.1);box-shadow:0 0 18px rgba(216,178,90,.6)}.ts-ph.wide{width:auto;padding:6px 12px}
.ts-vs{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:12px;background:#14121f;border:1px solid var(--line);font-size:12px}.ts-vs b{font:800 22px var(--display)}.ts-vs .me b{color:var(--gold)}.ts-vs .op b{color:#e39a5a}.ts-vs i{font-style:normal;font-size:16px}.ts-vs.bump{animation:tspop .4s}
.ts-arrow{height:0;border-top:3px dashed rgba(216,178,90,.85);transform-origin:0 50%;z-index:5;pointer-events:none}.ts-arrow::after{content:"";position:absolute;right:-2px;top:-8px;border:7px solid transparent;border-left:11px solid rgba(216,178,90,.95)}
.ts-arrow.red{border-top-color:rgba(255,110,90,.9)}.ts-arrow.red::after{border-left-color:#ff6e5a}
.ts-lab{font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;background:#14121f;border:1px solid var(--line)}.ts-lab.a{color:#f0c060}.ts-lab.r{color:#6be39a}.ts-lab.c{color:#7ab8ff}
.ts-time{display:flex;width:384px;font-size:11.5px;color:var(--muted)}.ts-time span{flex:1;text-align:center;border-bottom:1px solid var(--line);padding-bottom:3px}
.ts-bar{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--gold),#f0d79a);transition:width 1.1s cubic-bezier(.3,.8,.3,1)}
.ts-check{font-size:17px;padding:9px 16px;border-radius:10px;background:#14121f;border:1px solid var(--line);min-width:300px}.ts-check.on{border-color:var(--good);transform:translateX(12px)}
.ts-pop{position:absolute;font:700 15px var(--display);color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;animation:tspopup 1.6s ease-out forwards;white-space:nowrap;pointer-events:none;z-index:9}
.ts-pop.ctr{translate:-50% 0}.ts-pop.long{animation-duration:2.5s}
.ts-pop.gold{color:var(--gold)}.ts-pop.red{color:#ff8a72}.ts-pop.bad{color:#ff6b62}.ts-pop.good{color:#6be39a}.ts-pop.dmg{color:#ff5a50;font-size:24px}.ts-pop.big{font-size:34px;color:var(--gold)}.ts-pop.btn{padding:5px 12px;border-radius:8px;background:var(--gold);color:#1a1300;text-shadow:none;font:700 13px var(--body-font)}
@keyframes tspopup{0%{opacity:0;transform:translateY(8px) scale(.8)}12%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-22px)}}
.tscaps{margin:10px 0;padding-left:22px;display:flex;flex-direction:column;gap:4px}.tscap{color:var(--muted);transition:color .3s;font-size:14px}.tscap.on{color:var(--ink);font-weight:600}.tscap.on::marker{color:var(--gold)}.tscap.done{color:#c9cade}
#tsnext.pulse{animation:fxpulse 1.4s infinite}
.tuhub{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(max-width:1000px){.tuhub{grid-template-columns:1fr 1fr}}@media(max-width:700px){.tuhub{grid-template-columns:1fr}}
.tucard{display:flex;flex-direction:column;gap:6px;text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:12px;color:var(--ink);font:inherit}button.tucard{cursor:pointer}button.tucard:hover{border-color:var(--gold)}
.tucard b{font:700 16px var(--display)}.tuico{font-size:30px}.tuico:empty{display:none}.tuprog{font-size:12px;color:var(--gold);font-weight:700}
.tulist{display:flex;flex-direction:column;gap:5px}.tuitem{display:flex;flex-direction:column;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:6px 9px;color:var(--ink);font:inherit;cursor:pointer}.tuitem:hover{border-color:var(--gold)}.tuitem.done{border-color:var(--good)}.tuitem.soon{opacity:.6;cursor:default}
.tugl{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;max-height:60vh;overflow:auto}@media(max-width:700px){.tugl{grid-template-columns:1fr}}.tugl div{display:flex;flex-direction:column;padding:5px 0;border-bottom:1px solid var(--line)}.tugl span{font-size:13px;color:#c9cade}
body.rb-modal-open:not(#rb-none) #tububble,#tububble.tutop{top:10px;bottom:auto!important}
#tububble{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:42;width:min(560px,94vw);background:linear-gradient(160deg,#2b2140,#171b2c);border:2px solid var(--gold);border-radius:14px;padding:10px 12px;box-shadow:0 12px 40px rgba(0,0,0,.6);animation:fxcardin .35s}
#tububble .tuh{display:flex;justify-content:space-between;font-size:12px;color:var(--gold);margin-bottom:4px}#tububble .tut{font-size:15px;line-height:1.4}#tububble .tub{display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap}#tububble .tub .sum{flex:1;width:auto}
@media(max-width:700px){#tububble{bottom:74px}#tububble .tut{font-size:14px}}
#tuspot{position:fixed;z-index:40;pointer-events:none;border-radius:14px;box-shadow:0 0 0 200vmax rgba(5,6,14,.68);opacity:0;transition:opacity .35s,left .35s cubic-bezier(.3,.8,.3,1),top .35s cubic-bezier(.3,.8,.3,1),width .35s,height .35s}
#tuspot.on{opacity:1}#tuspot::after{content:"";position:absolute;inset:0;border-radius:14px;border:2px solid var(--gold);box-shadow:0 0 24px rgba(216,178,90,.55) inset,0 0 24px rgba(216,178,90,.55);animation:tuhl 1.6s infinite}
.tuhl{position:relative;outline:3px solid var(--gold)!important;outline-offset:3px;border-radius:10px;animation:tuhl 1.2s infinite;z-index:3}
#tububble.shake{animation:tushake .4s}@keyframes tushake{25%{transform:translateX(calc(-50% - 8px))}75%{transform:translateX(calc(-50% + 8px))}}
@keyframes tuhl{50%{outline-color:rgba(216,178,90,.25);box-shadow:0 0 24px rgba(216,178,90,.6)}}
.hcardx.tuhome{border-color:var(--gold);background:linear-gradient(160deg,#3a2d10,#1b1838)}`;document.head.appendChild(s);})();
try{const h=$("home");if(h&&getComputedStyle(h).display!=="none")drawHome();}catch(e){}
