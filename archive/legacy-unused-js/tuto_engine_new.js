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
function tsPopOn(id,txt,cls="",dy=-18){const p=tsXY(id);tsPop(txt,p.x+p.w/2,p.y+dy,"ctr "+cls);}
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
const tsRuneAt=(id,d,z,i,n,o={})=>{const p=tsSlot(z,i,n,Object.assign({w:RW,gap:10},o));return tsRune(id,d,p.x,p.y,o.w||RW);};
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
