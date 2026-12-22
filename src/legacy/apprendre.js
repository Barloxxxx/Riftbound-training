// Les règles en animation : 8 chapitres. Les textes anglais sont dans data/i18n_apprendre_en.js (clé = la phrase française).
// Un plein écran, une idée à la fois, une petite table en relief avec une caméra, et une question à la fin de chaque chapitre.
// Ne touche ni au moteur ni aux règles : tout est dessiné ici.
(function(){
 "use strict";
 const tr=window.apT;
 const T=600;                                   // la table est un carré de 600 × 600, mis à l'échelle
 const LENT=1.35;                                // vitesse générale : plus grand = plus lent
 const CWD=96, RWD=62, R=1039/744;
 const rm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
 let A=null;                                    // lecture en cours
 const COUL={F:"#ff6a4d",M:"#5aa9ff",Ca:"#4fdc8f",Ch:"#b57bff",Or:"#f2cf5b",B:"#ff9d45"};
 const DOMF={F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"};

 /* ---------- temps : si on touche pendant une animation, elle se termine d'un coup ---------- */
 const vite=()=>!A||A.vite||rm();
 // un chapitre quitté ne doit plus rien faire : ses attentes ne se terminent jamais
 const vivant=(a,v)=>a&&a.mort?new Promise(()=>{}):v;
 const pause=ms=>new Promise(r=>{if(vite())return r();const a=A;const f=()=>{clearTimeout(t);a.attentes.delete(f);if(!a.mort)r();};const t=setTimeout(f,ms*LENT);a.attentes.add(f);});
 function anime(el,k,o){
   const an=el.animate(k,{fill:"forwards",easing:"cubic-bezier(.3,.7,.25,1)",...o,duration:vite()?1:(o.duration||500)*LENT});
   if(A){A.anims.add(an);an.finished.catch(()=>{}).then(()=>A&&A.anims.delete(an));}
   const a=A;return an.finished.catch(()=>{}).then(()=>vivant(a));
 }
 const son=k=>{if(vite())return;try{SND.play(k);}catch(e){}};

 /* ---------- objets posés sur la table ---------- */
 const tf=s=>`translate3d(${s.x}px,${s.y}px,${s.z||0}px) translate(-50%,-50%) rotateZ(${s.r||0}deg) rotateY(${s.ry||0}deg) scale(${s.s==null?1:s.s})`;
 function pose(id,cls,html,x,y,o={}){
   const e=document.createElement("div");e.className="ap-o "+cls;e.innerHTML=html;e.st={x,y,z:0,r:0,ry:0,s:1,...o.st};
   if(o.w)e.style.width=o.w+"px";if(o.h)e.style.height=o.h+"px";e.style.transform=tf(e.st);
   A.monde.appendChild(e);if(id)A.o[id]=e;return e;}
 const O=id=>typeof id==="string"?A.o[id]:id;
 function va(id,but,ms=620,haut=0){const e=O(id);if(!e)return Promise.resolve();const a={...e.st},b={...e.st,...but};e.st=b;e.style.setProperty("--r",b.r);
   const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:Math.max(a.z,b.z)+haut,r:(a.r+b.r)/2,ry:(a.ry+b.ry)/2,s:((a.s+b.s)/2)*(haut?1.12:1)};
   return anime(e,haut?[{transform:tf(a)},{transform:tf(m)},{transform:tf(b)}]:[{transform:tf(a)},{transform:tf(b)}],{duration:ms});}
 const entre=(id,ms=420)=>{const e=O(id);const b={...e.st};return anime(e,[{transform:tf({...b,s:.3,z:60}),opacity:0},{transform:tf({...b,s:b.s*1.12,z:30}),opacity:1,offset:.6},{transform:tf(b),opacity:1}],{duration:ms});};
 const sort=(id,ms=300)=>{const e=O(id);if(!e)return Promise.resolve();if(typeof id==="string")delete A.o[id];return anime(e,[{opacity:1},{opacity:0}],{duration:ms}).then(()=>e.remove());};
 const cl=(id,plus,moins)=>{const e=O(id);if(!e)return;if(plus)e.classList.add(...plus.split(" "));if(moins)e.classList.remove(...moins.split(" "));};
 const img=u=>`<img src="${u}" alt="" draggable="false">`;
 function carte(id,k,x,y,o={}){const w=o.w||CWD;return pose(id,"ap-c "+(o.cls||""),`<div class="ap-f">${img(cardImg(k))}</div>${C[k].might!=null?`<b class="ap-m">${C[k].might}</b>`:""}`,x,y,{w,h:w*R,...o});}
 function force(id,n,cls="plus"){const m=O(id).querySelector(".ap-m");m.textContent=n;m.className="ap-m "+cls;anime(m,[{transform:"scale(1)"},{transform:"scale(1.9)"},{transform:"scale(1)"}],{duration:500});}
 function rune(id,d,x,y,o={}){const w=o.w||RWD;return pose(id,"ap-r",`<div class="ap-f">${img(runeImg(d))}</div>`,x,y,{w,h:w*R,...o});}
 function pile(id,x,y,txt,w=RWD){return pose(id,"ap-p",`<i></i><i></i><i></i><span>${tr(txt)}</span>`,x,y,{w,h:w*R});}
 function champ(id,x,y,art,nom,w=270,h=200){return pose(id,"ap-b",`<div class="ap-bi">${art?img(art):""}</div><span>${tr(nom)}</span>`,x,y,{w,h});}
 function base(id,x,y,nom,cls="",w=420,h=130){return pose(id,"ap-z "+cls,`<span>${tr(nom)}</span>`,x,y,{w,h});}
 function camera(x,y,s=1,rx=26,ms=1000){const b={x,y,s,rx},a=A.cam;A.cam=b;const f=c=>`scale(${c.s}) rotateX(${c.rx}deg) translate3d(${T/2-c.x}px,${T/2-c.y}px,0)`;
   return anime(A.monde,[{transform:f(a)},{transform:f(b)}],{duration:ms,easing:"cubic-bezier(.45,.05,.2,1)"});}

 /* ---------- calque du dessus : textes, chiffres, étincelles (toujours de face) ---------- */
 function ou(id){const e=O(id).getBoundingClientRect(),s=A.scene.getBoundingClientRect(),k=s.width/T;return{x:(e.x+e.width/2-s.x)/k,y:(e.y+e.height/2-s.y)/k,w:e.width/k,h:e.height/k};}
 const pos=p=>typeof p==="string"||p instanceof Element?ou(p):p;
 function haut(cls,html,p,o={}){const q=pos(p);const e=document.createElement("div");e.className="ap-h "+cls;e.innerHTML=tr(html);e.style.left=q.x+(o.dx||0)+"px";e.style.top=q.y+(o.dy||0)+"px";A.dessus.appendChild(e);if(o.id)A.o[o.id]=e;return e;}
 function bulle(html,p,o={}){if(vite())return Promise.resolve();const e=haut("ap-t "+(o.cls||""),html,p,o);
   return anime(e,[{transform:"translate(-50%,-30%) scale(.5)",opacity:0},{transform:"translate(-50%,-60%) scale(1.12)",opacity:1,offset:.16},{transform:"translate(-50%,-60%) scale(1)",opacity:1,offset:.75},{transform:"translate(-50%,-110%) scale(1)",opacity:0}],{duration:o.ms||1500}).then(()=>e.remove());}
 function eclat(p,col="#ffd873",n=22,r=110){if(vite())return;const q=pos(p);
   const an=haut("ap-an","",q);an.style.borderColor=col;anime(an,[{transform:"translate(-50%,-50%) scale(.2)",opacity:1},{transform:`translate(-50%,-50%) scale(${r/60})`,opacity:0}],{duration:650}).then(()=>an.remove());
   for(let i=0;i<n;i++){const e=haut("ap-e","",q);e.style.background=col;const a=Math.random()*6.283,d=r*(.4+Math.random()*.8),s=2+Math.random()*5;e.style.width=e.style.height=s+"px";
     anime(e,[{transform:"translate(-50%,-50%)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+30}px) scale(.2)`,opacity:0}],{duration:500+Math.random()*500}).then(()=>e.remove());}}
 // un point part du champ et rejoint le compteur
 async function point(id,qui,n){const e=vite()?null:haut("ap-pt","+1",id);if(e){eclat(id,"#ffd873",18,120);const a=ou(id),b=ou(qui==="P"?"sP":"sO");
     await anime(e,[{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:"translate(-50%,-50%) scale(1.5)",opacity:1,offset:.25},{transform:"translate(-50%,-50%) scale(1.3)",opacity:1,offset:.5},{transform:`translate(calc(-50% + ${b.x-a.x}px),calc(-50% + ${b.y-a.y}px)) scale(.5)`,opacity:1}],{duration:1150,easing:"ease-in-out"});e.remove();}
   son("point");score(qui,n);}
 function scores(p,o){A.sc={P:p,O:o};haut("ap-s P","",{x:88,y:566},{id:"sP"});haut("ap-s O","",{x:512,y:30},{id:"sO"});score("P",p,1);score("O",o,1);}
 function score(q,n,muet){A.sc[q]=n;const e=O("s"+q);e.innerHTML=`<span>${tr(q==="P"?"Toi":"Adversaire")}</span><b>${n}</b><i>/ 8</i><u>${Array.from({length:8},(_,i)=>`<s class="${i<n?"on":""}"></s>`).join("")}</u>`;
   if(!muet)anime(e,[{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(1.22)"},{transform:"translate(-50%,-50%) scale(1)"}],{duration:450});}
 function prend(id,qui){cl(id,qui,qui==="P"?"O":"P");}
 async function tombe(id){const e=O(id);if(!e)return;eclat(id,"#ff7a5c",26,110);son("shatter");
   await anime(e,[{transform:tf(e.st),opacity:1,filter:"none"},{transform:tf({...e.st,z:26,r:e.st.r+7}),opacity:1,filter:"grayscale(1) brightness(1.5)",offset:.35},{transform:tf({...e.st,z:-20,r:e.st.r+16,s:.7}),opacity:0,filter:"grayscale(1) brightness(.4)"}],{duration:750});delete A.o[id];e.remove();}
 // attend que le joueur touche un des éléments ; {id:message} pour les mauvaises réponses
 function touche(bons,faux={}){const a=A;if(a.vite)return Promise.resolve(bons[0]);
   return new Promise(res=>{const tous=[...bons,...Object.keys(faux)];a.jeu=true;boutons();
     const nettoie=()=>{a.jeu=false;a.finJeu=null;tous.forEach(i=>{const e=O(i);if(e){e.classList.remove("ap-ok");e.onclick=null;e.removeAttribute("role");e.removeAttribute("tabindex");e.onkeydown=null;}});};
     a.finJeu=()=>{nettoie();res(null);};
     tous.forEach(i=>{const e=O(i);if(!e)return;e.classList.add("ap-ok");e.setAttribute("role","button");e.tabIndex=0;
       const f=ev=>{ev.stopPropagation();if(bons.includes(i)){nettoie();son("click");res(i);}else{dit(faux[i],"non");anime(e,[{translate:"0 0"},{translate:"-9px 0"},{translate:"9px 0"},{translate:"-5px 0"},{translate:"0 0"}],{duration:380});}};
       e.onclick=f;e.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" ")f(ev);};});});}
 // espaces insécables à la française : jamais de « : » ou de « ! » seul en début de ligne
 const fr=t=>t.replace(/ ([:;!?»])/g,"\u00a0$1").replace(/« /g,"«\u00a0");
 function dit(t,cls=""){t=fr(tr(t));const p=A.txt;p.className="ap-say "+cls;p.innerHTML=t;if(!vite())anime(p,[{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:300});}
 const BF=k=>{try{const u=(typeof BF_IMG==="object"&&BF_IMG[k])?imgURL(BF_IMG[k]):null;return u;}catch(e){return null;}};

 /* =====================================================================
    Chapitres. Une étape = [phrase, animation]. « A toi » = le joueur doit toucher quelque chose.
    ===================================================================== */
 const plateau=(x={})=>{champ("n",155,235,BF("targon"),"Champ de bataille");champ("s",445,235,BF("bandle"),"Champ de bataille");base("ob",300,62,"Base adverse","O",300,96);base("pb",300,470,"Ta base","P",380,170);};
 const CH=[
 {id:"but",titre:"Le but du jeu",sous:"Prendre les champs, puis les garder.",
  pret(){plateau();camera(300,285,.96,24,1);scores(0,0);},
  pas:[
   ["Tout se joue ici : <b>deux champs de bataille</b>, au milieu de la table.",async()=>{camera(300,260,1.04,32);await pause(300);cl("n","lum");cl("s","lum");eclat("n","#8fb4ff",14,150);await pause(200);eclat("s","#8fb4ff",14,150);await pause(700);}],
   ["Tes unités attendent <b>dans ta base</b>. L'adversaire a la sienne, en face.",async()=>{cl("n","","lum");cl("s","","lum");camera(300,310,.98,24);carte("a","o175",235,478);carte("b","o219",365,478);carte("e","o049",300,66,{w:66});entre("a");await pause(160);entre("b");await pause(160);await entre("e");}],
   ["Prends un champ : c'est une <b>Conquête</b>, <b>+1 point</b>.",async()=>{camera(300,290,1,28);await pause(450);son("move");await va("a",{x:155,y:262,r:0},900,90);eclat("a","#cfd8ff",10,70);prend("n","P");await va("a",{r:90},300);await point("n","P",1);}],
   ["<b>À toi !</b> Touche le champ encore libre pour y envoyer ta deuxième unité.",async()=>{camera(300,285,.96,24);cl("b","sel");await touche(["s"],{n:"Celui-là est déjà à toi. Touche l'autre champ, à droite."});cl("b","","sel");dit("Deuxième Conquête : <b>2 points</b> dès ce tour !","oui");son("move");await va("b",{x:445,y:262},850,90);prend("s","P");va("b",{r:90},300);await point("s","P",2);}],
   ["Et si tu les gardes ? À ton tour suivant, <b>chaque champ tenu</b> te redonne <b>+1 point</b>.",async()=>{await bulle("Ton tour suivant",{x:300,y:300},{cls:"bt",ms:1300});va("a",{r:0},350);await va("b",{r:0},350);cl("n","lum");cl("s","lum");point("n","P",3);await pause(260);await point("s","P",4);cl("n","","lum");cl("s","","lum");}],
   ["Le premier à <b>8 points</b> gagne la partie.",async()=>{camera(300,300,1.02,16);for(const t of [6,8]){await bulle("Encore un tour",{x:300,y:300},{cls:"bt",ms:900});point("n","P",t-1);await pause(200);await point("s","P",t);}cl("sP","gagne");son("conquer");for(let i=0;i<5;i++){eclat({x:90+Math.random()*420,y:120+Math.random()*300},["#ffd873","#8fb4ff","#ff9d6e"][i%3],24,150);await pause(130);}await bulle("Victoire !",{x:300,y:290},{cls:"gd",ms:1900});}]],
  retiens:"Prendre un champ : +1. Le garder jusqu'à ton prochain tour : encore +1."},

 {id:"runes",titre:"Payer avec tes runes",sous:"Une rune peut servir deux fois.",
  pret(){camera(300,300,1,20,1);},
  pas:[
   ["Voici <b>Falling Star</b>. Son prix est dans le coin, en haut à gauche.",async()=>{carte("c","star",300,235,{w:230,cls:"gr"});await entre("c",650);await pause(150);camera(300,232,1.45,8);await pause(900);}],
   ["Le chiffre, c'est l'<b>énergie</b> : ici <b>2</b>, de n'importe quelle couleur.",async()=>{anneau("a1","c",[2,2.5,19,13]);await pause(500);await bulle("Énergie : 2",coin("c",.44,.09),{cls:"or",ms:1700});}],
   ["Les symboles en dessous, ce sont les runes à <b>recycler</b> : ici <b>2 Furie</b>, la bonne couleur obligatoire.",async()=>{sort("a1");anneau("a2","c",[2.5,13.5,13,13],"F");await pause(500);await bulle("Furie : 2",coin("c",.4,.2),{cls:"F",ms:1700});}],
   ["Tu as <b>4 runes</b>. Voyons comment payer.",async()=>{sort("a2");camera(300,300,1,20);pile("pl",500,470,"Paquet de runes",66);entre("pl");va("c",{x:300,y:170,s:.82},700);["F","F","Ca","Ca"].forEach((d,i)=>{rune("r"+i,d,500,470,{w:66});O("r"+i).style.opacity=1;});for(let i=0;i<4;i++){son("rune");va("r"+i,{x:92+i*94,y:470},520,50);await pause(130);}await pause(420);compte(0,0);}],
   ["<b>À toi !</b> Touche une rune <b>rouge</b> : elle se couche et donne <b>1 énergie</b>.",async()=>{const k=await touche(["r0","r1"],{r2:"Elle donnerait bien de l'énergie, mais garde-la : commence par une rouge, tu vas voir pourquoi.",r3:"Elle donnerait bien de l'énergie, mais garde-la : commence par une rouge, tu vas voir pourquoi."})||"r0";A.pr=k;await couche(k,1);}],
   ["Couche aussi <b>l'autre rouge</b> : les 2 énergies sont payées.",async()=>{const k=A.pr==="r1"?"r0":"r1";await touche([k]);await couche(k,2);dit("Énergie payée ! Il manque encore les <b>2 Furie</b>.","oui");}],
   ["Le secret : une rune <b>déjà couchée</b> peut encore être <b>recyclée</b>. Elle repart sous ton paquet et paie sa couleur.",async()=>{for(const [i,k] of ["r0","r1"].entries()){cl(k,"feu");await pause(350);eclat(k,COUL.F,16,80);son("rune");await va(k,{x:500,y:470,r:0,z:-2},800,110);sort(k,150);compte(2,i+1);}}],
   ["Payé avec <b>2 runes seulement</b>. Il t'en reste 2 pour jouer autre chose !",async()=>{sort("cp");son("charge");await va("c",{s:1,z:80},350);eclat("c",COUL.F,40,230);await va("c",{y:150,s:.86,z:0},300);cl("r2","lum");cl("r3","lum");await bulle("Encore prêtes",{x:320,y:385},{cls:"Ca",ms:1700});}],
   ["Attention : la rune <b>couchée</b> se redresse à ton prochain tour. La rune <b>recyclée</b>, elle, est repartie dans ton paquet.",async()=>{sort("c",250);cl("r2","","lum");cl("r3","","lum");const a=rune("x1","M",185,215,{w:104}),b=rune("x2","F",415,215,{w:104});entre("x1");await entre("x2");va("x1",{r:90},400);haut("ap-l","Couchée",{x:185,y:118});haut("ap-l F","Recyclée",{x:415,y:118});await pause(700);await bulle("Ton tour suivant",{x:300,y:330},{cls:"bt",ms:1200});eclat("x1","#7fe3a6",12,80);await va("x1",{r:0},450);await va("x2",{x:500,y:470,s:.7,z:-2},800,90);sort("x2",150);}]],
  retiens:"Coucher donne 1 énergie. Recycler paie une couleur. La même rune peut faire les deux."},

 {id:"combat",titre:"Le combat",sous:"Might contre Might, en même temps.",
  pret(){champ("s",300,235,BF("bandle"),"Champ de bataille",400,300);prend("s","O");base("pb",300,505,"Ta base","P",400,150);carte("e","o175",300,160);carte("a","o219",300,508);camera(300,320,.95,24,1);},
  pas:[
   ["Ce champ est à l'adversaire. Pour le prendre, il faut <b>attaquer</b>.",async()=>{cl("e","mal");camera(300,300,1.0,28);await pause(900);cl("e","","mal");}],
   ["Le gros chiffre, c'est sa <b>Might</b> : les dégâts qu'elle fait, et ceux qu'il faut pour la détruire.",async()=>{for(const k of ["a","e"]){const m=O(k).querySelector(".ap-m");anime(m,[{transform:"scale(1)"},{transform:"scale(2)"},{transform:"scale(1)"}],{duration:800});await pause(420);}await pause(500);}],
   ["<b>À toi !</b> Touche le champ pour lancer l'attaque.",async()=>{camera(300,320,.95,24);cl("a","sel");await touche(["s","e"]);cl("a","","sel");dit("4 contre 3. Le combat commence !");son("clash");await va("a",{x:300,y:318},700,110);cl("s","feu");camera(300,270,1.12,32,700);eclat({x:300,y:300},"#ff7a5c",26,150);await vs(4,3);}],
   ["Avant les coups, <b>chacun peut jouer</b> des sorts Action ou Réaction. L'adversaire tente <b>Hextech Ray</b>, tu réponds ?",null]],
  retiens:""}
 ];
 CH[2].pas[3]=["Avant les coups, <b>chacun peut réagir</b> avec des sorts. Ici, tu joues <b>Discipline</b> : <b>+2 Might</b>.",async()=>{carte("d","disc",490,450,{w:140,st:{r:8}});await entre("d");son("charge");await va("d",{x:455,y:320,z:60,r:0},600,60);eclat("d",COUL.Ca,26,130);sort("d",250);eclat("a",COUL.Ca,20,90);force("a",6);await vs(6,3);}];
 CH[2].pas.push(
   ["Puis tout le monde frappe <b>en même temps</b>.",async()=>{sort("vs",200);const a=O("a"),e=O("e"),sa={...a.st},se={...e.st};va("a",{y:350},260);await va("e",{y:125},260);va("a",{y:275,z:40},170);await va("e",{y:200,z:40},170);son("impact");anime(A.scene,[{translate:"0 0"},{translate:"-8px 5px"},{translate:"7px -5px"},{translate:"-3px 2px"},{translate:"0 0"}],{duration:380});eclat({x:300,y:290},"#fff0c0",46,220);va("a",sa,300);va("e",se,300);bulle("−6","e",{cls:"dg",ms:1300,dx:75});await bulle("−3","a",{cls:"dg",ms:1300,dx:75});}],
   ["6 dégâts sur 3 Might : <b>détruit</b>. Ton unité a pris 3 dégâts sur 6 : elle <b>survit</b>.",async()=>{await tombe("e");cl("a","lum");await pause(500);cl("a","","lum");}],
   ["Plus aucun défenseur : le champ est à toi. <b>Conquête, +1 point</b>, et les dégâts s'effacent.",async()=>{cl("s","","feu");camera(300,320,.95,24);scores(0,0);prend("s","P");force("a",6,"plus");await va("a",{y:240},400);await point("s","P",1);}],
   ["Et contre <b>deux</b> défenseurs ? Tes 4 dégâts n'en détruisent qu'<b>un</b>. L'autre reste, donc il <b>garde le champ</b>.",async()=>{sort("sP");sort("sO");prend("s","O");force("a",4,"");va("a",{y:318},400);carte("e","o175",235,165);carte("f","o175",365,165);entre("e");await entre("f");await vs(4,6);await pause(500);sort("vs",200);await va("a",{y:350},250);await va("a",{y:285,z:40},170);son("impact");eclat({x:300,y:250},"#fff0c0",34,190);bulle("−4","e",{cls:"dg",ms:1200});await bulle("−6","a",{cls:"dg",ms:1200,dx:75});tombe("e");await tombe("a");cl("f","mal");await bulle("Champ gardé",{x:300,y:300},{cls:"bt",ms:1500});cl("f","","mal");}],
   ["<b>À toi !</b> Ton unité a <b>4 Might</b>. Quel champ peut-elle prendre, sans sort ?",async()=>{for(const k of ["f","s"])sort(k,150);await pause(200);camera(300,300,.95,22);champ("n",155,215,BF("targon"),"",270,250);champ("s",445,215,BF("bandle"),"",270,250);prend("n","O");prend("s","O");carte("q1","o175",155,220);carte("q2","o049",445,220);carte("a","o219",300,500);cl("a","sel");entre("q1");entre("q2");await touche(["n","q1"],{s:"5 Might en face : tes 4 dégâts ne suffisent pas, et elle serait détruite. Essaie l'autre.",q2:"5 Might en face : tes 4 dégâts ne suffisent pas, et elle serait détruite. Essaie l'autre."});cl("a","","sel");dit("Exact ! Tes 4 dégâts la détruisent, et ses 3 dégâts ne suffisent pas contre tes 4 Might.","oui");son("clash");await va("a",{x:155,y:275,z:20},600,100);son("impact");await tombe("q1");prend("n","P");await va("a",{y:220,z:0},300);eclat("n","#ffd873",30,160);son("point");}]);
 CH[2].retiens="Compare les Might avant d'attaquer. À égalité, les deux unités sont détruites.";

 /* ---------- chapitres 3, 4, 6, 7 et 8 ---------- */
 const ligne=(ids,y=500,x0=112,pas=78)=>ids.forEach(([id,d,r],i)=>{rune(id,d,x0+i*pas,y,{w:58,st:{r:r?90:0}});if(r)cl(id,"ep");});
 const fantome=(id,t,x,y)=>haut("ap-l",t,{x,y},{id});
 const legende=(id,l,x,y,o={})=>{const w=o.w||CWD;return pose(id,"ap-c",`<div class="ap-f">${img(imgURL(LEGEND_IMG[l]))}</div>`,x,y,{w,h:w*R,...o});};
 const cachee=(id,x,y,o={})=>pose(id,"ap-c ap-dos",`<div class="ap-f"></div>`,x,y,{w:o.w||74,h:(o.w||74)*R,...o});
 CH.push(
 {id:"tour",titre:"Ton tour",sous:"Quatre gestes, puis tu joues.",
  pret(){champ("s",235,120,BF("targon"),"Champ de bataille",330,190);prend("s","P");base("pb",235,325,"Ta base","P",330,165);carte("a","o219",235,130,{st:{r:90}});carte("b","o175",150,330,{st:{r:90}});pile("dk",490,325,"Ton deck",70);pile("pl",490,500,"Paquet de runes",58);ligne([["r0","Or",1],["r1","Or",1],["r2","Or"]]);haut("ap-s P","",{x:490,y:80},{id:"sP"});A.sc={P:1,O:0};score("P",1,1);camera(300,300,.94,22,1);},
  pas:[
   ["Au début de ton tour, <b>tout se redresse</b> : tes unités et tes runes.",async()=>{await bulle("Ton tour",{x:300,y:290},{cls:"bt",ms:1200});son("turn");for(const k of ["r0","r1","a","b"]){cl(k,"","ep");va(k,{r:0},430);await pause(170);}await pause(400);}],
   ["Ensuite, tu marques : <b>+1 point</b> par champ que tu tiens encore.",async()=>{cl("s","lum");await point("s","P",2);cl("s","","lum");}],
   ["Puis tu ajoutes <b>2 runes</b> de ton paquet. On dit « <b>canaliser</b> ».",async()=>{for(const [i,k] of ["r3","r4"].entries()){rune(k,"Or",490,500,{w:58});son("rune");await va(k,{x:112+(3+i)*78,y:500},560,60);}sort("pl",300);cl("r3","lum");cl("r4","lum");await pause(600);cl("r3","","lum");cl("r4","","lum");}],
   ["Et tu <b>pioches 1 carte</b>. Maintenant, à toi de jouer !",async()=>{carte("c","s127",490,325,{w:80});son("draw");await va("c",{x:490,y:455,s:1.35,z:60},650,60);cl("c","lum");await pause(500);cl("c","","lum");sort("c",250);}],
   ["Pendant ton tour, tu joues des cartes et tu déplaces tes unités, <b>dans l'ordre que tu veux</b>.",async()=>{carte("n","o175",330,560,{w:CWD});for(const k of ["r0","r1","r2"]){son("rune");va(k,{r:90},300);cl(k,"ep");await pause(130);}son("slam");await va("n",{x:320,y:330},620,90);eclat("n","#cfd8ff",14,90);}],
   ["Une unité qui arrive est <b>épuisée</b>, donc couchée. Elle bougera à ton prochain tour.",async()=>{await va("n",{r:90},420);cl("n","mal");await bulle("Épuisée",{x:320,y:270},{cls:"dg2",ms:1500});cl("n","","mal");}],
   ["<b>À toi !</b> Dans ta base, laquelle peut partir sur un champ <b>maintenant</b> ?",async()=>{await touche(["b"],{n:"Elle vient d'arriver : elle est couchée, donc épuisée. Elle attend ton prochain tour."});dit("Oui ! Elle est debout, donc <b>prête</b> à partir.","oui");son("move");va("a",{x:165},400);await va("b",{x:310,y:130},750,90);va("b",{r:90},300);eclat("b","#ffd873",20,110);await pause(500);}]],
  retiens:"Redresser, marquer, canaliser 2 runes, piocher 1 carte. Puis tu joues."},

 {id:"tenir",titre:"Conquérir et tenir",sous:"Où envoyer tes unités ?",
  pret(){plateau();camera(300,285,.96,24,1);scores(0,0);carte("a","o175",215,478);carte("b","o219",385,478);},
  pas:[
   ["Déplacer une unité vers un champ <b>l'épuise</b> : un seul trajet par tour, en général.",async()=>{son("move");await va("a",{x:155,y:262},850,90);prend("n","P");await va("a",{r:90},350);await point("n","P",1);}],
   ["Un champ ne te rapporte qu'<b>un point par tour</b>. Pour 2 points, il te faut <b>les deux</b>.",async()=>{son("move");await va("b",{x:445,y:262},850,90);prend("s","P");va("b",{r:90},350);await point("s","P",2);}],
   ["Mais une unité seule est plus <b>fragile</b> : l'adversaire peut venir la chercher.",async()=>{carte("e","o049",300,66,{w:80});entre("e");await pause(300);cl("a","mal");cl("b","mal");await va("e",{y:130,z:40},500);await pause(700);await va("e",{y:66,z:0},400);cl("a","","mal");cl("b","","mal");}],
   ["À ton tour suivant, elle peut <b>rentrer à la base</b>. Mais si le champ est vide, tu ne le tiens plus.",async()=>{await bulle("Ton tour suivant",{x:300,y:300},{cls:"bt",ms:1200});va("a",{r:0},300);await va("b",{r:0},300);point("n","P",3);await pause(220);await point("s","P",4);son("move");await va("b",{x:385,y:478},750,80);cl("s","","P");va("b",{r:90},300);await pause(500);}],
   ["Passer d'un champ à l'autre ? <b>Interdit</b>, sauf avec le mot-clé <b>Ganking</b>, « Gank » en français.",async()=>{cl("a","sel");await va("a",{x:290,y:235,z:50},500);son("clash");eclat({x:300,y:250},"#ff7a5c",16,80);await va("a",{x:155,y:262,z:0},400);cl("a","","sel");await pause(300);}],
   ["<b>À toi !</b> Quelle unité peut prendre le champ de droite <b>ce tour-ci</b> ?",async()=>{carte("c","o175",225,478);await entre("c");await touche(["c"],{a:"Elle est déjà sur un champ. Pour passer à l'autre, il faudrait Ganking.",b:"Elle est couchée, donc épuisée : elle ne bouge plus ce tour-ci."});dit("Exact : debout, et dans ta base.","oui");son("move");await va("c",{x:445,y:262},800,90);prend("s","P");va("c",{r:90},300);eclat("s","#ffd873",26,150);await bulle("Champ repris",{x:445,y:215},{cls:"bt",ms:1300});dit("Mais <b>pas de point</b> ici : ce champ t'en a déjà donné un ce tour-ci.","oui");await pause(1500);}]],
  retiens:"Deux champs, c'est plus de points. Un seul bien gardé, c'est plus sûr."},

 {id:"sorts",titre:"Sorts et réactions",sous:"Quand as-tu le droit de jouer ?",
  pret(){camera(300,300,1,14,1);},
  pas:[
   ["Un sort <b>sans mot-clé</b> se joue pendant <b>ton tour</b>, en dehors des combats.",async()=>{carte("c1","star",110,215,{w:158});await entre("c1");haut("ap-l","Ton tour",{x:110,y:352},{id:"l1"});await pause(700);}],
   ["Avec <b>Action</b>, tu peux aussi le jouer <b>pendant un combat</b>, même au tour de l'adversaire.",async()=>{carte("c2","hextech",300,215,{w:158});await entre("c2");haut("ap-l","Action",{x:300,y:352},{id:"l2"});await pause(700);}],
   ["Avec <b>Réaction</b>, tu peux même <b>répondre à un autre sort</b>, avant qu'il n'agisse.",async()=>{carte("c3","disc",490,215,{w:158});await entre("c3");haut("ap-l Ca","Réaction",{x:490,y:352},{id:"l3"});await pause(700);}],
   ["Regarde. Tu attaques, et l'adversaire joue <b>Hextech Ray</b> : 3 dégâts sur ton unité à <b>3 Might</b>.",async()=>{["c1","c2","c3","l1","l2","l3"].forEach(k=>sort(k,200));await pause(260);champ("s",300,300,BF("bandle"),"Champ de bataille",440,250);cl("s","feu");camera(300,300,.98,20);carte("a","o175",210,330);carte("e","o219",390,270);await entre("a");carte("h","hextech",470,70,{w:112});await entre("h");son("charge");await va("h",{x:400,y:95,z:50},450);cl("a","mal");await bulle("3 dégâts ?","a",{cls:"dg2",ms:1300,dy:-70});}],
   ["<b>À toi !</b> Le sort n'a pas encore agi. Laquelle peux-tu jouer <b>en réponse</b> ?",async()=>{carte("p","punch",190,500,{w:122});carte("d","disc",410,500,{w:122});entre("p");await entre("d");await touche(["d"],{p:"Punch First est une Action : elle ne peut pas répondre à un sort. Cherche le mot Réaction."});dit("Oui, <b>Discipline</b> est une Réaction : <b>+2 Might</b>.","oui");sort("p",200);son("charge");await va("d",{x:210,y:190,z:60},600,60);await pause(300);}],
   ["Le <b>dernier sort joué agit en premier</b> : ton unité passe d'abord à 5 Might…",async()=>{cl("d","lum");await pause(500);eclat("a",COUL.Ca,26,120);sort("d",250);force("a",5);cl("a","","mal");await pause(700);}],
   ["…puis les 3 dégâts arrivent. 3 sur 5 : elle <b>survit</b> !",async()=>{son("impact");eclat("a",COUL.F,30,130);sort("h",250);await bulle("−3","a",{cls:"dg",ms:1300,dx:70});cl("a","lum");await bulle("Sauvée !",{x:300,y:180},{cls:"Ca",ms:1500});cl("a","","lum");}]],
  retiens:"Rien : ton tour. Action : aussi en combat. Réaction : même en réponse à un sort."},

 {id:"dernier",titre:"Le dernier point",sous:"Le 8e se mérite.",
  pret(){plateau();camera(300,285,.96,24,1);scores(7,5);carte("a","o219",300,478);carte("e","o049",155,235);prend("n","O");},
  pas:[
   ["Tu as <b>7 points</b>. Plus qu'un ! Mais le dernier a une règle spéciale.",async()=>{anime(O("sP"),[{scale:"1"},{scale:"1.35"},{scale:"1"}],{duration:900});eclat("sP","#ffd873",20,90);await pause(900);}],
   ["Si tu ne prends <b>qu'un seul champ</b>, tu ne marques pas : tu <b>pioches une carte</b>.",async()=>{son("move");await va("a",{x:445,y:262},850,90);prend("s","P");va("a",{r:90},300);await pause(250);carte("c","s127",560,470,{w:70});son("draw");await va("c",{x:470,y:480,s:1.4,z:50},600,50);await bulle("1 carte, pas de point",{x:300,y:380},{cls:"bt",ms:1700});}],
   ["Première solution : <b>tenir</b>. S'il est encore à toi au début de ton tour, c'est le 8e point.",async()=>{sort("c",200);await bulle("Ton tour suivant",{x:300,y:300},{cls:"bt",ms:1300});await va("a",{r:0},300);await point("s","P",8);cl("sP","gagne");son("conquer");await bulle("Victoire !",{x:300,y:290},{cls:"gd",ms:1500});}],
   ["Deuxième solution : marquer avec <b>les deux champs</b> pendant le <b>même tour</b>.",async()=>{cl("sP","","gagne");score("P",7,1);cl("n","","O");cl("s","","P");sort("e",200);va("a",{x:235,y:478},500);carte("b","o175",365,478);await entre("b");son("move");await va("b",{x:445,y:262},700,80);prend("s","P");await bulle("Carte piochée",{x:445,y:190},{cls:"bt",ms:1100});son("move");await va("a",{x:155,y:262},700,80);prend("n","P");await point("n","P",8);cl("sP","gagne");await bulle("Victoire !",{x:300,y:290},{cls:"gd",ms:1500});}],
   ["<b>À toi !</b> 7 points, une seule unité à <b>4 Might</b>. Quel est le meilleur champ ?",async()=>{cl("sP","","gagne");score("P",7,1);sort("b",200);cl("s","","P");prend("n","O");carte("e","o049",155,235);entre("e");await va("a",{x:300,y:478,r:0},500);cl("a","sel");const m="5 Might en face : elle serait détruite. Et même en gagnant, une seule Conquête ne donne pas le 8e point.";await touche(["s"],{n:m,e:m});cl("a","","sel");dit("Bien vu : tu pioches, et si tu <b>tiens</b> le champ jusqu'à ton prochain tour, tu gagnes.","oui");son("move");await va("a",{x:445,y:262},800,90);prend("s","P");eclat("s","#ffd873",26,150);await pause(900);}]],
  retiens:"À 7 points : tiens un champ, ou marque avec les deux dans le même tour."},

 {id:"special",titre:"Légende, champion, carte cachée",sous:"Tes atouts en plus du deck.",
  pret(){camera(300,300,1,14,1);},
  pas:[
   ["Voici ta <b>Légende</b>. Elle est là dès le début, n'attaque pas, et donne un <b>pouvoir</b>.",async()=>{legende("l","mf",175,235,{w:215});await entre("l",600);await pause(600);}],
   ["Miss Fortune : couche-la pour donner <b>Ganking</b> à une unité. Elle se redresse à ton prochain tour.",async()=>{son("charge");await va("l",{r:90},500);eclat("l","#ffd873",26,190);await bulle("Ganking !",{x:175,y:235},{cls:"or",ms:1400});await va("l",{r:0},500);}],
   ["Ton <b>champion</b> attend à côté du deck. Tu le joues comme une unité, en payant son prix.",async()=>{va("l",{x:150,s:.8},500);carte("c","o193",430,235,{w:172});await entre("c",600);cl("c","lum");await bulle("Toujours disponible",{x:430,y:90},{cls:"or",ms:1700});cl("c","","lum");}],
   ["Certaines cartes ont <b>Hidden</b>, « Caché ». Tu recycles <b>1 rune</b> pour en poser une sur un champ à toi.",async()=>{sort("l",200);sort("c",200);await pause(220);champ("s",300,240,BF("bandle"),"Champ de bataille",440,290);prend("s","P");base("pb",300,505,"Ta base","P",400,130);camera(300,300,.96,20);carte("a","o175",300,310);entre("a");carte("k","switch",190,470,{w:110});rune("r","Ch",420,505,{w:58});entre("r");await entre("k");son("rune");va("r",{x:640,y:560},700,60);sort("r",650);await va("k",{ry:90,y:380,z:50},330);sort("k",1);cachee("h",430,310);O("h").st.ry=90;await va("h",{ry:0},380);eclat("h","#b57bff",24,110);}],
   ["Dès le tour <b>suivant</b>, même chez l'adversaire, tu peux la révéler pour <b>0 énergie</b>. En <b>Réaction</b> !",async()=>{await bulle("Tour de l'adversaire",{x:300,y:240},{cls:"bt",ms:1300});cl("h","lum");eclat("h","#b57bff",16,90);await pause(600);cl("h","","lum");}],
   ["<b>À toi !</b> Il attaque avec <b>5 Might</b> contre 3. Comment sauver ton unité ?",async()=>{carte("e","o049",300,60);son("clash");await va("e",{y:180},650,90);cl("s","feu");await touche(["h"],{a:"Seule, elle perd : 3 contre 5. Cherche plutôt ta surprise.",e:"Celle-là est à l'adversaire. Ta surprise est face cachée."});dit("<b>Switcheroo</b> échange la Might des deux unités !","oui");son("charge");await va("h",{ry:90,z:50},260);sort("h",1);carte("k2","switch",430,300,{w:118});O("k2").st.ry=90;await va("k2",{ry:0,z:50},300);await pause(500);eclat("a","#b57bff",22,100);eclat("e","#b57bff",22,100);sort("k2",300);force("a",5);force("e",3,"moins");await pause(900);}],
   ["Maintenant, c'est <b>toi</b> qui as 5 contre 3. L'attaque est repoussée.",async()=>{const s={...O("e").st};await va("e",{y:150},200);await va("e",{y:225,z:40},160);son("impact");eclat({x:300,y:245},"#fff0c0",40,200);va("e",s,250);bulle("−5","e",{cls:"dg",ms:1200,dx:75});await bulle("−3","a",{cls:"dg",ms:1200,dx:-75});await tombe("e");cl("s","","feu");await bulle("Champ gardé",{x:300,y:200},{cls:"bt",ms:1500});}]],
  retiens:"Ta Légende agit, ton champion t'attend. Et si tu perds le champ, sa carte cachée part à la défausse."});
 {const o=["but","runes","tour","tenir","combat","sorts","dernier","special"];CH.sort((a,b)=>o.indexOf(a.id)-o.indexOf(b.id));}

 /* ---------- petits outils des chapitres ---------- */
 const coin=(id,fx,fy)=>{const q=ou(id);return{x:q.x-q.w/2+q.w*fx,y:q.y-q.h/2+q.h*fy};};
 function anneau(id,c,[l,t,w,h],cls=""){const e=document.createElement("div");e.className="ap-ring "+cls;e.style.cssText=`left:${l}%;top:${t}%;width:${w}%;height:${h}%`;O(c).appendChild(e);A.o[id]=e;anime(e,[{transform:"scale(2.4)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:450});}
 function compte(e,f){let c=O("cp");if(!c)c=haut("ap-cp","",{x:300,y:352},{id:"cp"});c.innerHTML=`<span class="${e>=2?"ok":""}">${tr("Énergie")} <b>${e}</b> / 2</span><span class="F ${f>=2?"ok":""}">${tr("Furie")} <b>${f}</b> / 2</span>`;if(e||f)anime(c,[{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(1.13)"},{transform:"translate(-50%,-50%) scale(1)"}],{duration:380});}
 async function couche(k,n){son("rune");bulle("+1",k,{cls:"or",dy:-48,ms:1300});await va(k,{r:90},380,30);cl(k,"ep");compte(n,0);await pause(300);}
 async function vs(a,b){let v=O("vs");if(!v)v=haut("ap-vs","",{x:300,y:560},{id:"vs"});v.innerHTML=`<b class="P">${a}</b><span>${tr("contre")}</span><b class="O">${b}</b>`;await anime(v,[{transform:"translate(-50%,-50%) scale(.6)"},{transform:"translate(-50%,-50%) scale(1.2)"},{transform:"translate(-50%,-50%) scale(1)"}],{duration:480});}

 /* ---------- lecteur ---------- */
 function vu(id){TU.regles={...TU.regles,[id]:1};tuSave();}
 let FIN=null;                                   // après « À retenir » : fonction appelée avec le numéro du chapitre (la leçon qui suit)
 function ouvre(i=0,fin=null){ferme();FIN=fin;const d=document.createElement("div");d.id="ap";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",tr("Les règles en animation"));d.setAttribute("data-noi18n","");
   d.innerHTML=`<div class="ap-top"><div class="ap-bar"></div><button class="ap-x" aria-label="${tr("Fermer")}">✕</button></div><div class="ap-corps"><div class="ap-cote"><small class="ap-n"></small><h2></h2><p class="ap-say" aria-live="polite"></p><div class="ap-bt"><button class="ap-prec" aria-label="${tr("Étape précédente")}">◀</button><button class="ap-suiv"></button></div></div><div class="ap-cadre"><div class="ap-scene"><div class="ap-monde"></div><div class="ap-dessus"></div></div></div></div>`;
   document.body.appendChild(d);document.documentElement.classList.add("ap-ouvert");d.querySelector(".ap-x").onclick=ferme;d.querySelector(".ap-suiv").onclick=e=>{e.stopPropagation();suivant();};d.querySelector(".ap-prec").onclick=e=>{e.stopPropagation();recule();};
   d.querySelector(".ap-cadre").onclick=()=>{if(A&&!A.jeu)suivant();};
   addEventListener("keydown",clavier,true);d.onkeydown=e=>e.stopPropagation();taille();d.querySelector(".ap-suiv").focus({preventScroll:true});new ResizeObserver(taille).observe(d.querySelector(".ap-cadre"));
   for(const u of [BF("targon"),BF("bandle"),runeImg("F"),runeImg("Ca"),runeImg("M"),runeImg("Or"),runeImg("Ch"),...["star","disc","o175","o219","o049","s127","hextech","punch","switch","o193"].map(cardImg)])if(u)new Image().src=u;
   chapitre(i);}
 function ferme(){if(A)stoppe();const d=document.getElementById("ap");if(d)d.remove();document.documentElement.classList.remove("ap-ouvert");removeEventListener("keydown",clavier,true);A=null;}
 function clavier(e){if(!A)return;if(e.key==="Escape")ferme();else if(e.key==="ArrowRight"&&!A.jeu)suivant();else if(e.key==="ArrowLeft")recule();else{if(!e.target.closest||!e.target.closest("#ap"))e.stopPropagation();return;}e.preventDefault();e.stopPropagation();}
 function taille(){const c=document.querySelector("#ap .ap-cadre");if(!c)return;const k=Math.min(c.clientWidth,c.clientHeight)/T;const s=c.querySelector(".ap-scene");s.style.transform=`translate(-50%,-50%) scale(${k})`;}
 function stoppe(){const a=A;a.mort=true;a.attentes.clear();a.anims.forEach(x=>{try{x.cancel();}catch(e){}});}
 function chapitre(i,jusqua=0){if(A)stoppe();const d=document.getElementById("ap"),c=CH[i];const g=q=>d.querySelector(q);
   A={i,pas:-1,vite:false,attentes:new Set(),anims:new Set(),o:{},cam:{x:300,y:300,s:1,rx:20},scene:g(".ap-scene"),monde:g(".ap-monde"),dessus:g(".ap-dessus"),txt:g(".ap-say"),jeu:false,fin:FIN};
   A.monde.innerHTML="";A.dessus.innerHTML="";g(".ap-n").textContent=tl(`Chapitre ${i+1} sur ${CH.length}`,`Chapter ${i+1} of ${CH.length}`);g("h2").textContent=tr(c.titre);
   A.vite=true;c.pret();A.vite=false;return joue(jusqua);}
 async function joue(n){const a=A,c=CH[a.i];const file=a.file=(async()=>{
     for(let k=a.pas+1;k<=n;k++){if(a.mort)return;a.pas=k;a.vite=k<n;a.fini=false;barre();dit(c.pas[k][0]);boutons();try{await c.pas[k][1]();}catch(e){if(!a.mort)console.warn("apprendre",e);}}
     if(a.mort)return;a.vite=false;a.fini=true;boutons();})();return file;}
 async function suivant(){const a=A;if(!a||a.jeu||a.attend)return;const c=CH[a.i];
   if(!a.fini){a.vite=true;[...a.attentes].forEach(f=>f());a.anims.forEach(x=>{try{x.finish();}catch(e){}});return;} // 1er appui : l'animation se termine
   if(a.bilan){const f=A.fin,i=a.i;if(f){ferme();f(i);}else if(i<CH.length-1)chapitre(i+1);else{ferme();if(typeof showTutoHub==="function")showTutoHub();}return;}
   if(a.pas<c.pas.length-1)joue(a.pas+1);else{a.bilan=true;vu(c.id);barre();dit(`<em>${tr("À retenir")}</em>${tr(c.retiens)}`,"bilan");boutons();}}
 function recule(){const a=A;if(!a)return;if(a.pas<=0){if(a.i)chapitre(a.i-1);else chapitre(0);return;}chapitre(a.i,a.bilan?a.pas:a.pas-1);}
 function barre(){const c=CH[A.i];document.querySelector("#ap .ap-bar").innerHTML=c.pas.map((_,k)=>`<i class="${k<A.pas||A.bilan?"ok":k===A.pas?"on":""}"></i>`).join("");}
 function boutons(){const d=document.getElementById("ap");if(!d||!A)return;const b=d.querySelector(".ap-suiv"),c=CH[A.i];b.classList.toggle("pret",!!A.fini);b.disabled=!!A.jeu;
   b.textContent=A.jeu?tr("À toi de jouer…"):A.bilan?A.fin?tr("À toi sur le plateau ▶"):(A.i<CH.length-1?`${tr("Chapitre suivant")}${tl(" : ",": ")}${tr(CH[A.i+1].titre)} ▶`:tr("Passer aux leçons ▶")):tr(A.fini?"Continuer ▶":"Passer");}

 /* ---------- style ---------- */
 const st=document.createElement("style");st.textContent=`
 html.ap-ouvert{overflow:hidden}
 #ap{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;color:#f5f3ee;font-family:Manrope,system-ui,sans-serif;background:radial-gradient(120% 90% at 65% 45%,#22264d 0,#12132a 48%,#090a14 100%)}
 #ap button{font-family:inherit;color:inherit;cursor:pointer}
 .ap-top{display:flex;align-items:center;gap:14px;padding:calc(12px + env(safe-area-inset-top)) 16px 6px}
 .ap-bar{flex:1;display:flex;gap:5px}.ap-bar i{flex:1;height:4px;border-radius:9px;background:#ffffff24}.ap-bar .ok{background:#d9b45f}.ap-bar .on{background:linear-gradient(90deg,#d9b45f 50%,#ffffff24 0)}
 .ap-x{width:44px;height:44px;border-radius:50%;border:1px solid #ffffff30;background:#0006;font-size:17px}
 .ap-corps{flex:1;min-height:0;display:grid;grid-template-columns:minmax(330px,34%) 1fr;gap:12px;padding:0 34px 26px}
 .ap-cote{align-self:center;padding-left:14px;z-index:2}
 .ap-n{color:#d9b45f;font-weight:700;font-size:14px}
 #ap h2{font:700 clamp(28px,2.9vw,46px)/1.12 Cinzel,serif;margin:6px 0 20px;color:#f7e7bd}
 .ap-say{font-size:clamp(19px,1.75vw,28px);line-height:1.45;min-height:6.2em;margin:0 0 20px;max-width:27em}.ap-say b{color:#ffd873}
 .ap-say.non{color:#ffc0ae}.ap-say.oui{color:#b9f2cf}.ap-say em{display:block;font-style:normal;color:#d9b45f;font-weight:800;font-size:.75em;margin-bottom:6px}
 .ap-bt{display:flex;gap:10px}.ap-prec{width:52px;height:52px;border-radius:13px;border:1px solid #ffffff30;background:#ffffff0d}
 .ap-suiv{min-height:52px;padding:0 24px;border-radius:13px;border:1px solid #ffffff30;background:#ffffff12;font-weight:800;font-size:17px;transition:background .25s,color .25s}
 #ap .ap-suiv.pret{background:#e0ba62;color:#1a1408;border-color:#e0ba62}.ap-suiv:disabled{opacity:.75;border-style:dashed}
 .ap-cadre{position:relative;min-width:0;min-height:0;overflow:visible}
 .ap-scene{position:absolute;left:50%;top:50%;width:${T}px;height:${T}px;perspective:1100px;user-select:none;-webkit-user-select:none}
 .ap-monde,.ap-dessus{position:absolute;inset:0}.ap-monde{transform-style:preserve-3d;transform-origin:50% 50%}.ap-dessus,.ap-monde{pointer-events:none}
 .ap-o{pointer-events:none;position:absolute;left:0;top:0;transform-style:preserve-3d;will-change:transform}
 .ap-o img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
 .ap-f{width:100%;height:100%;border-radius:6%/4.4%;overflow:hidden;box-shadow:0 10px 18px #000a}
 .ap-c.gr .ap-f{box-shadow:0 26px 50px #000c}
 .ap-m{rotate:calc(var(--r,0)*-1deg);transition:rotate .4s;position:absolute;right:-9px;bottom:-9px;min-width:36px;height:36px;padding:0 5px;border-radius:12px;background:#14121c;border:2px solid #f7e7bd;display:grid;place-items:center;font-size:23px;font-weight:800;color:#fff}
 .ap-m.moins{background:#5a1a16;border-color:#ff8d78;color:#ffd5cc}
 .ap-dos .ap-f{background:#053a5c center/100% 100%;border:2px solid #b57bff;box-sizing:border-box}.ap-l.Ca{color:#c6ffdf}
 .ap-m.plus{background:#0f4a2c;border-color:#7ff0b0;color:#c9ffdf}
 .ap-o.sel .ap-f,.ap-r.lum .ap-f,.ap-c.lum .ap-f{box-shadow:0 0 0 3px #ffd873,0 0 26px #ffd873a0}
 .ap-c.mal .ap-f{box-shadow:0 0 0 3px #ff7a5c,0 0 26px #ff7a5ca0}.ap-r.feu .ap-f{box-shadow:0 0 0 3px #ff6a4d,0 0 26px #ff6a4d}
 .ap-r.ep .ap-f img{filter:brightness(.62) saturate(.7)}
 .ap-b{border-radius:16px;border:2px solid #55608f;background:#151a36;transition:border-color .4s,box-shadow .4s}
 .ap-bi{position:absolute;inset:0;border-radius:14px;overflow:hidden;opacity:.62}.ap-bi img{position:absolute;left:0;height:240%;top:-62%}
 .ap-b>span,.ap-z>span{position:absolute;left:12px;top:7px;font-size:14px;font-weight:700;text-shadow:0 1px 4px #000,0 0 8px #000}
 .ap-b.P{border-color:#ffd873;box-shadow:0 0 34px #ffd87366,inset 0 0 34px #ffd87333}.ap-b.O{border-color:#ff8f61;box-shadow:0 0 26px #ff8f6144}
 .ap-b.lum{border-color:#cfe0ff;box-shadow:0 0 44px #8fb4ffaa}.ap-b.feu{border-color:#ff5b45;box-shadow:0 0 60px #ff5b45aa,inset 0 0 50px #ff5b4555}
 .ap-z{border-radius:16px;border:2px dashed #ffffff2e;background:#ffffff08}.ap-z.P{border-color:#ffd87355}.ap-z.O{border-color:#ff8f6155}
 .ap-p i{position:absolute;inset:0;border-radius:7%/5%;background:#053a5c center/100% 100%;border:1px solid #b8893a;box-shadow:0 6px 12px #0008}.ap-p i:nth-child(2){translate:3px -4px}.ap-p i:nth-child(3){translate:6px -8px}
 .ap-p span{position:absolute;left:50%;top:calc(100% + 8px);translate:-50% 0;white-space:nowrap;font-size:14px;font-weight:700}
 .ap-ok{cursor:pointer;pointer-events:auto}.ap-ok::after{content:"";position:absolute;inset:-9px;border-radius:18px;border:3px solid #ffd873;animation:apok 1.15s ease-in-out infinite}
 @keyframes apok{50%{inset:-15px;opacity:.3}}
 .ap-ok:focus-visible{outline:3px solid #fff;outline-offset:6px}
 .ap-h{position:absolute;transform:translate(-50%,-50%);white-space:nowrap}
 .ap-t{font-weight:800;font-size:26px;padding:7px 17px;border-radius:13px;background:#0d0e1ae8;border:2px solid #ffd873}
 .ap-t.or{color:#ffe7a8}.ap-t.F{border-color:#ff6a4d;color:#ffc3b5}.ap-t.Ca{border-color:#4fdc8f;color:#c6ffdf}.ap-t.bt{background:#e0ba62;color:#1a1408;border-color:#fff3cf}
 .ap-t.dg{background:none;border:0;font-size:50px;color:#ff6a55;text-shadow:0 0 5px #000,0 3px 12px #000,0 0 26px #ff3b2f}.ap-t.dg2{color:#ffc0ae;border-color:#ff7a5c}.ap-t.gd{background:none;border:0;font:700 74px Cinzel,serif;color:#ffe08a;text-shadow:0 3px 18px #000,0 0 44px #ffb300}
 .ap-e{border-radius:50%}.ap-an{width:120px;height:120px;border-radius:50%;border:4px solid}
 .ap-pt{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:27px;color:#1a1408;background:radial-gradient(circle at 35% 30%,#fff6d6,#ffd873 55%,#c98f1d);box-shadow:0 0 34px #ffc84a}
 .ap-s{padding:8px 13px;border-radius:13px;background:#0b0c17d9;border:1px solid #ffd87366;font-size:14px;font-weight:700}.ap-s b{font-size:29px;margin:0 3px 0 9px;color:#ffd873}.ap-s i{font-style:normal;opacity:.7}.ap-s.O{border-color:#ff8f6166}.ap-s.O b{color:#ff9d6e}
 .ap-s u{display:flex;gap:3px;margin-top:4px;text-decoration:none}.ap-s s{flex:1;height:5px;border-radius:9px;background:#ffffff22}.ap-s s.on{background:#ffd873}.ap-s.gagne{border-color:#ffd873;box-shadow:0 0 44px #ffc84a}
 .ap-ring{position:absolute;border-radius:14px;border:4px solid #ffd873;box-shadow:0 0 22px #ffd873}.ap-ring.F{border-color:#ff6a4d;box-shadow:0 0 22px #ff6a4d}
 .ap-cp{display:flex;gap:10px;font-size:19px;font-weight:700}.ap-cp span{padding:8px 15px;border-radius:12px;background:#0b0c17e0;border:2px solid #ffffff30}.ap-cp b{font-size:24px}.ap-cp .ok{border-color:#7ff0b0;color:#c9ffdf}.ap-cp .F{color:#ffb3a2}
 .ap-l{font-weight:800;font-size:22px;color:#ffe7a8}.ap-l.F{color:#ffb3a2}
 .ap-vs{display:flex;align-items:center;gap:14px;font-weight:700;font-size:20px;padding:6px 20px;border-radius:16px;background:#0b0c17e6;border:2px solid #ffffff30}.ap-vs b{font-size:46px;line-height:1.1}.ap-vs .P{color:#ffd873}.ap-vs .O{color:#ff9d6e}
 @media(max-width:820px),(orientation:portrait){.ap-corps{grid-template-columns:1fr;grid-template-rows:1fr auto;padding:0 14px calc(14px + env(safe-area-inset-bottom));gap:4px}.ap-cadre{order:-1;overflow:hidden;margin:0 -14px}.ap-cote{align-self:end;padding:0}
  #ap h2{font-size:23px;margin:2px 0 8px}.ap-say{font-size:18px;min-height:5.9em;margin-bottom:10px;max-width:none}.ap-suiv{flex:1;padding:0 12px;font-size:16px}.ap-n{font-size:13px}}
 `;
 if(window.RB_BACK)st.textContent+=`.ap-p i,.ap-dos .ap-f{background-image:url("${window.RB_BACK}")}`;
 document.head.appendChild(st);
 window.rbApprendre={ouvre,ferme,chapitre,CH,etat:()=>A&&{i:A.i,pas:A.pas,fini:!!A.fini,jeu:!!A.jeu,bilan:!!A.bilan},etape:(i,n)=>chapitre(i,n)};
})();
