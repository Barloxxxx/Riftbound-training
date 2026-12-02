// Guide pas à pas des démos « Essayer en jeu » : quoi cliquer, où, et vérification de chaque action
const COMBO_GUIDE={
riven:[["p:r105","p:r150?r114,épuis,r105,jeton","","",""],["m:r114>S;r","a:r114#0?crab,r114","","p:prep?r114"],["","oatk:kinkou+sentry>N","x?heron","","p:disc?heron;r"]],
akali:[["","p:v140?kinkou,v021,S","","t:v140?sentry,v021,N"],["m:v021>S","L?v021","r",""],["p:v028","p:s022?v028",""]],
viktor:[["","p:u069;m:usprite>S;r","end",""],["","p:o209?u153","",""],["p:o221","p:s080?kinkou,sentry,o210",""]],
kennen:[["p:v156","t:v156","","L?hopeful"],["p:v113","","p:s140?o173",""],["t:v156;L?o185;p:o173?o185,S","","r"]],
rengar:[["m:hopeful>S;p:inferna@c","","p:rengarTH@c","r"],["m:rengarTH>S","p:thrill?rengarTH,S","","r"],["p:rookie?kinkou","m:kinkou>S;p:punch?kinkou;r"]],
kaisa:[["p:watcher","p:v066?watcher",""],["","p:hextech?kinkou","p:star?sentry"],["p:kaisa;m:kaisa>S","p:stupefy?kinkou","r"]],
leblanc:[["","p:u173?u067",""],["p:u173?s165","",""],["m:u067>S;r","",""]],
evelynn:[["","x","",""],["","x?hopeful",""],["x","p:r070?kinkou"]],
vex:[["","","p:o043?kinkou"],["","","end",""],["","p:r028!x?kinkou"]],
jhin:[["p:u073?kinkou","p:u182","",""],["p:u073?kinkou","p:u089",""],["p:u182","",""]],
khazix:[["m:faefolk>N?kinkou","p:u143@c","r"],["p:u202?u143,N,kinkou","","r"],["m:s113>S;r","p:o173?s113,N"]],
nasus:[["p:r029?crab","p:o047","p:r060"],["p:watcher",""],["m:v063>S","p:s080?sentry","r"]],
azir:[["p:doran","L",""],["","p:arise","m:sand>S;r"],["m:azirS>S","x","r"]],
yi:[["m:u094>S;r","p:u034",""],["","p:u059",""],["p:punch?u094","p:u192?u094",""]],
lillia:[["p:u078","","L"],["p:u082","p:o043?sentry,N","m:u082>S;r"],["p:o060?s036","m:s036>S;p:o046?s036;r"]],
vi:[["p:blade?sentry",""],["","p:u188?o036","m:o036>S;r",""],["m:kaisa>S;r","p:v012?kaisa",""]],
ekko:[["L","end","p:watcher"],["p:r021;m:r021>S;r","a:r021#0",""],["p:watcher","p:v066?watcher"]],
diana:[["p:u198?kinkou","r"],["m:u079>S;L","p:u063?kinkou;r"],["p:o173?u080,S","","r"]],
jarvan:[["p:r156?N,s113","",""],["p:r073?o240",""],["","m:r091>S;p:r073","r"]],
ziggs:[["","p:s005?o186",""],["p:r001?S","p:o179",""],["p:r001?N","oatk:kinkou>N","r"]],
ezreal:[["p:stupefy?kinkou","p:s070?sentry","L"],["p:stupefy?sentry;p:s140?s070,kinkou","","L"],["","p:o105?kinkou,sentry"]],
ornn:[["p:o081","p:s046","p:v064"],["p:s058","p:s056?s058",""],["m:o091>S;r","p:s064?o091",""]],
morde:[["","p:o226?s155",""],["L?hopeful","p:r137?kinkou",""],["p:s022","p:o218"]],
seraphine:[["p:stupefy?kinkou;p:o218","","p:r152"],["p:r116","p:o209?recruit"],["p:o221","p:r152?kinkou"]],
mel:[["p:v110;a:v110#0?kinkou","","","L?sentry"],["a:v055#0","p:v059?kinkou"],["",""]],
orianna:[["p:r146?N","end",""],["","p:s064?r042;m:r042>S;r"],["p:r066!x","","p:r146"]],
ksante:[["","L?r078;m:r045+r078>S","r"],["p:r148?r078,kinkou","",""],["","p:r071?u036"]],
renekton:[["L","p:v019","m:v019>S;r"],["p:u019?kaisa","m:kaisa>S;r"],["m:kaisa>S;r","p:o132?kaisa"]],
jayce:[["g:v075","","L?v075"],["p:v068",""],["p:u118","p:o133"]],
ambessa:[["a:v074#0","m:v074>S;r","L?v074"],["a:v134#0;a:v134#0;a:v134#0",""],["a:v084#0","m:v084>S;p:v126?v084;r"]],
leona:[["p:backoff?kinkou","","m:o079>S;r"],["p:u052!x?kinkou","m:u055>S;r"],["m:vi>S","r"]],
ivern:[["","","","p:u033","p:u196"],["end","a:u160#0",""],["a:u160#0","p:r134"]],
pyke:[["m:r105>S;r","L?r105","p:r105"],["x",""],["p:v114;a:v114#0",""]],
zed:[["m:v112>S;r","a:v112#0",""],["p:r012","","L"],["p:v101!x?stupefy",""]],
reksai:[["m:s029>S;r","",""],["p:o209?u153","","p:r005"],["m:hopeful>S;p:inferna@c","p:s003?inferna;r"]],
shen:[["p:bfsword?o232","",""],["p:prep?s167","m:s167>S;r"],["p:o241?N","L?o241"]],
irelia:[["m:irelia>S;r","p:disc?irelia","",""],["p:s196?irelia,kinkou",""],["p:o173?crab,N","r"]],
poppy:[["p:u180","p:s168;g:s168"],["p:u173?u179","",""],["","p:u116"]],
sett:[["p:o270?rookie,N",""],["p:o207?rookie","",""],["p:rookie?kinkou","p:r073?kinkou"]],
volibear:[["p:o134","p:o138",""],["p:u104","p:u118"],["","p:o250?S"]],
fiora:[["p:s095?o232","",""],["",""],["p:u173?u179","",""]],
rumble:[["m:s021>S;r",""],["m:s021>S;r","p:s062?s021"],["m:s026>S;r",""]],
teemo:[["","hide:o197",""],["p:o264","hide:switch"],["",""]],
draven:[["m:o028>S","r"],["oatk:kinkou+sentry>N","p:rebuke?sentry;r"],["p:v100","t:v100",""]],
lucian:[["p:s030?s113","p:s115?s113","m:s113>S;r"],["p:s184?kaisa,S","","r"],["p:u029","m:s113>S;r"]],
jinx:[["p:o030?o006",""],["p:o003?u025","t:u025"],["",""]],
darius:[["p:o245","L","p:o218"],["m:s165>S;r",""],["p:o245;p:o218","p:s176"]],
ahri:[["","end"],["oatk:kinkou>N","r"],["p:u044","p:u089"]],
leesin:[["L?s113",""],["","p:challenge?o151,kinkou"],["p:s051?s113","m:s113>S;p:punch?s113;r"]],
yasuo:[["m:o205>N","L?o205","p:o173?o205,S",""],["",""],["p:s140?o173,o205,S",""]],
mf:[["p:u118","p:o133"],["p:u142?u118,o192",""],["p:o138","m:o162>S"]],
jax:[["","p:brutal?s054"],["","L?kinkou"],["","p:s095?s113"]],
renata:[["end","a:s088#0"],["p:s202?sentry",""],["m:o091>S;r;p:u078",""]],
sivir:[["","p:s143"],["p:v083?kinkou,sentry",""],["x",""]]
};(function(){
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const N=k=>`<b>${esc((C[k]&&C[k].name)||k)}</b>`;
const BFN={N:"Champ du Nord",S:"Champ du Sud",B:"ta base"};
const parse=a=>{const [main,pref]=a.trim().split("?");const i=main.indexOf(":");const op=i<0?main:main.slice(0,i),arg=i<0?"":main.slice(i+1);return {op,arg,prefs:pref?pref.split(","):[]};};
const actsOf=(d,ci,si)=>{const s=((COMBO_GUIDE[d]||[])[ci]||[])[si];return s?s.split(";").filter(x=>x.trim()).map(parse):[];};
function prefText(prefs){const u=[],o=[];for(const p of prefs){if(C[p])u.push(N(p));else if(BFN[p])u.push(`<b>${BFN[p]}</b>`);else if(/^#\d/.test(p))o.push(`la ${+p.slice(1)+1}ᵉ option`);else o.push(`l'option qui contient « ${esc(p)} »`);}
  return (u.length?` Quand le jeu te demande de choisir : ${u.join(", puis ")}.`:"")+(o.length?` Choisis ${o.join(", puis ")}.`:"");}
function say(x){const {op,arg,prefs}=x;
  if(op==="p"){const [k0,...mods]=arg.split("!");const [k,at]=k0.split("@");const c=C[k]||{};let t;
    if(at==="c")t=`Pendant le combat, clique sur ${N(k)} dans ta main puis sur « Ambush : jouer sur Champ du Sud ».`;
    else if(c.type==="unit")t=`Clique sur ${N(k)} dans ta main, puis sur ${c.acc?"« Jouer prête avec Accelerate »":"« Jouer dans ta base »"}.`;
    else if(c.type==="gear")t=`Clique sur ${N(k)} dans ta main pour jouer cet équipement.`;
    else t=`Clique sur ${N(k)} dans ta main, puis sur « Lancer ».`;
    if(mods.includes("x"))t+=` Accepte de payer le coût supplémentaire proposé.`;
    return t+prefText(prefs)+` Pour payer : « Remplir automatiquement » puis « Payer ».`;}
  if(op==="m"){const ks=arg.split(">")[0].split("+"),d=arg.split(">")[1];return `Clique sur ${ks.map(N).join(" et ")} (sur le plateau) pour ${ks.length>1?"les":"la"} sélectionner, puis sur « Envoyer la sélection ici » au <b>${BFN[d]}</b>.${d==="S"?" Le combat commence.":""}`;}
  if(op==="r")return `Clique sur « J'ai fini : passer la main » : le combat se résout.`;
  if(op==="L")return `Clique sur le bouton de ta <b>Légende</b> (sous son portrait, à gauche de tes runes).`+prefText(prefs);
  if(op==="a"){const [k,i]=arg.split("#");let lb="";try{const u=allUnits().find(x=>x.k===k&&x.owner==="P");const l=u&&window.__actsOf?window.__actsOf(u,"P"):[];lb=l[+i||0]?l[+i||0].label:"";}catch(e){}
    return `Sur ${N(k)}, clique sur le petit bouton${lb?` « ${esc(lb)} »`:" de capacité"}.`+prefText(prefs);}
  if(op==="t")return `Clique sur « Défausse » (en doré, sous ton nom) puis sur « Jouer » sous ${N(arg)}.`+prefText(prefs);
  if(op==="x")return `Clique sur ta carte <b>face cachée</b> au Champ du Nord pour la révéler (gratuit).`+prefText(prefs);
  if(op==="hide")return `Clique sur ${N(arg)} dans ta main, puis sur « Cacher face cachée sur Champ du Nord ».`;
  if(op==="end")return `Clique sur « Finir mon tour ». L'adversaire joue, puis c'est de nouveau à toi.`;
  if(op==="g")return `Dans « Tes équipements en jeu », clique sur le bouton de ${N(arg)}.`;
  if(op==="oatk"){const ks=arg.split(">")[0].split("+");return `Ici, c'est l'adversaire qui attaque avec ${ks.map(N).join(" et ")}. Clique sur « Lancer l'attaque adverse » ci-dessous.`;}
  return "";}
// --- état au début de l'étape, pour savoir si chaque action est faite
function snap(){return {hand:[...G.P.hand],trash:[...G.P.trash],leg:G.P.legendReady,hid:G.bfs[0].hidden?G.bfs[0].hidden.k:null,turn:G.turnNo,log:G.log.length,combat:!!G.combat,where:Object.fromEntries(allUnits().map(u=>[u.uid,bfOf(u)]))};}
const cnt=(a,k)=>a.filter(x=>x===k).length;
function busyPrompt(){return !!(G.pay||G.choose||G.busy||[...document.querySelectorAll("#mbox [data-opt]")].some(b=>b.offsetParent));}
function done(x,S0,L0){if(busyPrompt())return false;const {op,arg}=x;
  if(op==="p"||op==="hide"){const k=arg.split("!")[0].split("@")[0];return cnt(G.P.hand,k)<cnt(S0.hand,k);}
  if(op==="t")return cnt(G.P.trash,arg)<cnt(S0.trash,arg);
  if(op==="m"){const ks=arg.split(">")[0].split("+"),d=arg.split(">")[1],di=d==="B"?-1:d==="N"?0:1;return ks.every(k=>allUnits().some(u=>u.k===k&&u.owner==="P"&&bfOf(u)===di))||(!!G.combat&&!S0.combat);}
  if(op==="r")return !G.combat;
  if(op==="L")return S0.leg&&!G.P.legendReady;
  if(op==="x")return !!S0.hid&&!G.bfs[0].hidden;
  if(op==="end")return G.turnNo>S0.turn&&G.active==="P";
  if(op==="oatk")return !!G.combat||G.log.length>S0.log;
  return G.log.length>(L0!=null?L0:S0.log);}
function hl(x){const {op,arg}=x;const sel=[];
  if(op==="p"||op==="hide"){const k=arg.split("!")[0].split("@")[0];const i=G.P.hand.indexOf(k);if(i>=0)sel.push(`#hand [data-h="${i}"]`);}
  if(op==="m"){const us=[];arg.split(">")[0].split("+").forEach(k=>allUnits().filter(u=>u.k===k&&u.owner==="P").forEach(u=>us.push(u)));const d=arg.split(">")[1];
    const allSel=us.length&&us.every(u=>G.sel&&G.sel.has(u.uid));if(!allSel)us.filter(u=>!(G.sel&&G.sel.has(u.uid))).forEach(u=>sel.push(`[data-u="${u.uid}"]`));else if(d!=="B")sel.push(`[data-dest="${d==="N"?0:1}"]`);}
  if(op==="r")sel.push("#resolve");if(op==="L")sel.push(legendOf("P")==="azir"?"#azirAct":"#legAct");if(op==="end")sel.push("#endturn");if(op==="x")sel.push('[data-hid="0"]');
  if(op==="t"){if(document.querySelector(`[data-trp="${arg}"]`))sel.push(`[data-trp="${arg}"]`);else sel.push('[data-trash="P"]');}
  if(op==="a"){const k=arg.split("#")[0];allUnits().filter(u=>u.k===k&&u.owner==="P").forEach(u=>{const i=+(arg.split("#")[1]||0);sel.push(document.querySelector(`[data-uact="${u.uid}:${i}"]`)?`[data-uact="${u.uid}:${i}"]`:`[data-u="${u.uid}"]`);});}
  if(op==="g"){const g=gearOf("P").find(z=>z.k===arg);if(g)sel.push(`[data-gact="${g.gid}"]`);}
  return sel;}
const tgts=x=>x.prefs.filter(p=>C[p]).flatMap(k=>allUnits().filter(u=>u.k===k).map(u=>`[data-u="${u.uid}"]`));
// --- bloc « À faire » dans la bulle
window.cbdGuideHTML=function(d,ci,si,last){
  if(!G||!G.cbdemo)return "";
  if(G.cbdemo._si!==si||G.cbdemo._ci!==ci){G.cbdemo._si=si;G.cbdemo._ci=ci;G.cbdemo._s0=snap();}
  if(last){const nx=ci<COMBOS[d].cb.length-1;return `<div class="cbdtodo ok cbdend"><b>Combo terminé !</b><span>Regarde le résultat sur le plateau et dans le journal, puis choisis la suite.</span>
    <div class="cbdendb"><button class="btn small primary" id="cbdhome">Retour à l'accueil</button>${nx?`<button class="btn small gold" id="cbdnextc">Combo suivant : ${esc(COMBOS[d].cb[ci+1][0])}</button>`:""}<button class="btn small" id="cbdagain">Refaire ce combo</button><button class="btn small" id="cbdlist">Tous les combos du deck</button></div></div>`;}
  const A=actsOf(d,ci,si);
  if(!A.length)return `<div class="cbdtodo none"><b>Rien à cliquer</b><span>Cet effet se déclenche tout seul. Regarde le journal ou le plateau : la suite arrive toute seule.</span></div>`;
  return `<div class="cbdtodo"><b>À faire</b><ol>${A.map((x,i)=>`<li data-cbdi="${i}">${say(x)}</li>`).join("")}</ol>${A.some(x=>x.op==="oatk")?`<button class="btn small" id="cbdopp">Lancer l'attaque adverse</button>`:""}<div class="cbdok" id="cbdok">Bien joué ! On passe à la suite…</div></div>`;};
window.cbdExit=function(to,d,ci){const b=$("cbdbub");if(b)b.remove();const v=$("cbdveil");if(v)v.classList.remove("on");
  if(G){G.cbdemo=null;G.over=true;G.shownEnd=true;}if(window.cbdRestoreLv)window.cbdRestoreLv();
  document.querySelectorAll(".cbdhl,.cbdtgt,.cbdopt").forEach(e=>e.classList.remove("cbdhl","cbdtgt","cbdopt"));
  try{closeModal();}catch(e){}
  if(typeof showHome==="function")showHome("play");
  if(to==="list"&&d)setTimeout(()=>showCombos(d,ci||0,0),50);};
window.cbdGuideBind=function(d,ci,si){
  const H=$("cbdhome");if(H){H.onclick=()=>window.cbdExit("home");$("cbdagain").onclick=()=>window.startComboDemo(d,ci);$("cbdlist").onclick=()=>window.cbdExit("list",d,ci);
    const n=$("cbdnextc");if(n)n.onclick=()=>window.startComboDemo(d,ci+1);
    ["cbdnext","cbdprev","cbdre","cbdout"].forEach(id=>{const e=$(id);if(e)e.style.display="none";});}const b=$("cbdopp");if(b)b.onclick=()=>{const x=actsOf(d,ci,si).find(a=>a.op==="oatk");if(!x)return;const ks=x.arg.split(">")[0].split("+"),dst=x.arg.split(">")[1];
  const us=[];ks.forEach(k=>allUnits().filter(u=>u.k===k&&u.owner==="O"&&!us.includes(u)).forEach(u=>us.push(u)));if(!us.length)return;
  us.forEach(u=>{u.ready=true;const L=locate(u.uid);if(L&&L.bf>=0&&L.bf!==0&&!hasGank(u)){L.arr.splice(L.arr.indexOf(u),1);G.O.base.push(u);}});
  b.disabled=true;moveUnits("O",us,dst==="N"?0:1);};
  window.cbdGuideTick();};
window.cbdGuideTick=function(){
  document.querySelectorAll(".cbdhl,.cbdtgt").forEach(e=>e.classList.remove("cbdhl","cbdtgt"));
  if(!G||!G.cbdemo||!$("cbdbub"))return;const {d,ci,si}=G.cbdemo;const steps=COMBOS[d].cb[ci][2];if(si>=steps.length-1)return;
  const A=actsOf(d,ci,si),S0=G.cbdemo._s0;
  const key=ci+":"+si,cd=G.cbdemo;
  const autoGo=(ms)=>{if(cd._autoK===key||cd._noauto===key)return;cd._autoK=key;setTimeout(()=>{try{if(!G||G.cbdemo!==cd||cd.ci!==ci||cd.si!==si)return;
      if(G.busy||G.choose||G.pay){cd._autoK=null;return;} cd.si=si+1;cbdBubble();}catch(e){}},ms);};
  if(!A.length){const nx=$("cbdnext");if(nx){nx.textContent="Continuer ▶";nx.classList.add("pulse");}autoGo(4500);return;}
  if(!S0)return;
  let first=-1;A.forEach((x,i)=>{const ok=(G.cbdemo._ok=G.cbdemo._ok||{})[ci+":"+si+":"+i]||(G.cbdemo._ok[ci+":"+si+":"+i]=(first<0||first===i)&&done(x,S0,((G.cbdemo._l0=G.cbdemo._l0||{})[ci+":"+si+":"+i]??=G.log.length)));
    const li=document.querySelector(`[data-cbdi="${i}"]`);if(li)li.classList.toggle("ok",!!ok);if(!ok&&first<0)first=i;});
  const okb=$("cbdok");if(okb)okb.classList.toggle("show",first<0);const nx=$("cbdnext");
  if(nx){nx.disabled=first>=0&&cd._noauto!==key;nx.textContent=first>=0&&cd._noauto!==key?"Fais l'action pour continuer":"Étape suivante ▶";nx.classList.toggle("pulse",first<0);}
  if(first<0&&!G.busy)autoGo(1400);
  if(first>=0){const x=A[first];hl(x).forEach(s=>{try{document.querySelectorAll(s).forEach(e=>e.classList.add("cbdhl"));}catch(e){}});tgts(x).forEach(s=>{try{document.querySelectorAll(s).forEach(e=>e.classList.add("cbdtgt"));}catch(e){}});}};

// ===== Projecteur et verrouillage (comme le tutoriel)
const pending=()=>{if(!G||!G.cbdemo||G.over)return null;const {d,ci,si}=G.cbdemo;const st=COMBOS[d].cb[ci][2];if(si>=st.length-1)return null;
  const A=actsOf(d,ci,si);const ok=G.cbdemo._ok||{};const i=A.findIndex((x,j)=>!ok[ci+":"+si+":"+j]);return {A,i};};
const isLast=()=>!!(G&&G.cbdemo&&G.cbdemo.si>=COMBOS[G.cbdemo.d].cb[G.cbdemo.ci][2].length-1);
const active=()=>!!pending()||isLast();
function veil(){let v=$("cbdveil");let P=pending();if(!P&&isLast())P={A:[],i:-1};
  if(!P||G.choose||G.pay||document.querySelector(".modal.show,#modal[style*='flex']")&&false){if(v)v.classList.remove("on");if(!P){if(v)v.classList.remove("on");return;}}
  if(!v){v=document.createElementNS("http://www.w3.org/2000/svg","svg");v.id="cbdveil";document.body.appendChild(v);}
  if(G.pay){v.classList.remove("on");return;}
  const W=innerWidth,H=innerHeight,pad=6;let holes="",rims="";
  document.querySelectorAll(G.choose&&(G.choose.kind==="unit"||G.choose.kind==="bf")?".cbdopt":(P.i>=0?".cbdhl":"#__none")).forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>H)return;const x=r.left-pad,y=r.top-pad,w=r.width+pad*2,h=r.height+pad*2;
    holes+=`M${x} ${y}h${w}v${h}h${-w}z`;rims+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="rim"/>`;});
  v.setAttribute("viewBox",`0 0 ${W} ${H}`);v.innerHTML=`<path fill-rule="evenodd" d="M0 0H${W}V${H}H0z${holes}" class="dark"/>${rims}`;
  v.classList.add("on");}
setInterval(()=>{try{if(G&&G.cbdemo)veil();else{const v=$("cbdveil");if(v)v.classList.remove("on");}}catch(e){}},250);
window.addEventListener("scroll",()=>{try{veil();}catch(e){}},true);
let lastWarn=0;
function allowed(t){
  if(!active())return true;
  if(!t||!t.closest)return true;
  if(t.closest("#cbdbub,.modal,#mbox,.toast,#toast,.zoombox,#zoom"))return true;
  if(G.pay)return true;
  if(G.choose){if(G.choose.kind!=="unit"&&G.choose.kind!=="bf")return true;return !!t.closest(".cbdopt");}
  const P=pending();if(!P||P.i<0)return false;
  return !!t.closest(".cbdhl");}
function block(e){if(allowed(e.target))return;e.stopPropagation();e.preventDefault();
  if(e.type==="click"&&Date.now()-lastWarn>1500){lastWarn=Date.now();const P=pending();try{toast(P&&P.i<0?"Étape réussie : la suite arrive…":"Suis la bulle : utilise l'élément en surbrillance.");}catch(_){}
    const b=$("cbdbub");if(b){b.classList.remove("nudge");void b.offsetWidth;b.classList.add("nudge");}}}
["click","pointerdown","mousedown","touchstart","dragstart","contextmenu"].forEach(ev=>document.addEventListener(ev,block,true));
document.addEventListener("keydown",e=>{if(active()&&!(e.target&&e.target.closest&&e.target.closest("input,textarea"))&&!e.target.closest?.("#cbdbub")){if(e.key!=="Escape"){e.stopPropagation();e.preventDefault();}}},true);

// ===== Guidage dans les fenêtres de choix (options, cibles, paiement)
const lc=t=>String(t||"").toLowerCase();
function curAction(){const P=pending();return P&&P.i>=0?P.A[P.i]:null;}
function nowHint(html){const t=document.querySelector(".cbdtodo");if(!t)return;let n=$("cbdnow");
  if(!html){if(n)n.remove();return;}if(!n){n=document.createElement("div");n.id="cbdnow";t.appendChild(n);}if(n.innerHTML!==html)n.innerHTML=html;}
function promptGuide(){
  if(G&&G.cbdemo&&G.cbdemo._pc&&G.cbdemo._pc.ch!==G.choose){const pc=G.cbdemo._pc;if(pc.pi>=0){const u=(G.cbdemo._used=G.cbdemo._used||{});(u[pc.key]=u[pc.key]||[]).push(pc.pi);}G.cbdemo._pc=null;}
  document.querySelectorAll(".cbdopt").forEach(e=>e.classList.remove("cbdopt"));
  if(!G||!G.cbdemo||!active()){nowHint("");return;}
  const x=curAction();const prefs=x?x.prefs:[];
  if(G.pay){const a=$("payAuto"),o=$("payOk");const filled=o&&!o.disabled;
    if(!filled&&a)a.classList.add("cbdopt");else if(o)o.classList.add("cbdopt");
    nowHint(`<b>Maintenant :</b> paie le coût. Clique ${!filled?"« Remplir automatiquement », puis ":""}« Payer ».`);return;}
  if(G.choose&&G.choose.kind==="unit"){let c=[];try{c=allUnits().filter(G.choose.filter);}catch(e){}
    const pc=G.cbdemo._pc,used=(G.cbdemo._used=G.cbdemo._used||{}),ak=G.cbdemo.ci+":"+G.cbdemo.si+":"+(pending()||{}).i;used[ak]=used[ak]||[];
    let pi;if(pc&&pc.key===ak&&pc.ch===G.choose)pi=pc.pi;else{pi=prefs.findIndex((p,j)=>!used[ak].includes(j)&&c.some(u=>u.k===p));G.cbdemo._pc={key:ak,ch:G.choose,pi};}
    const want=pi>=0?c.filter(u=>u.k===prefs[pi]):[];const L=want.length?want:c;
    L.forEach(u=>document.querySelectorAll(`[data-u="${u.uid}"]`).forEach(e=>e.classList.add("cbdopt")));
    const names=[...new Set(L.map(u=>(C[u.k]&&C[u.k].name)||u.k))];
    nowHint(`<b>Maintenant :</b> ${esc(G.choose.prompt||"choisis une unité")}<br>Clique sur ${want.length?"":"une de ces unités : "}<b>${esc(names.slice(0,4).join(" ou "))}</b> (entourée en doré).`);return;}
  if(G.choose&&G.choose.kind==="bf"){const pb=prefs.find(p=>p==="N"||p==="S");
    const bs=[...document.querySelectorAll("[data-pickbf]")];const tb=bs.find(b=>pb&&+b.dataset.pickbf===(pb==="N"?0:1))||bs[0];if(tb)tb.classList.add("cbdopt");
    nowHint(`<b>Maintenant :</b> ${esc(G.choose.prompt||"choisis un champ de bataille")}<br>Clique « Choisir ce champ » sur le <b>${tb&&+tb.dataset.pickbf===0?"Champ du Nord":"Champ du Sud"}</b>.`);return;}
  if(x&&x.op==="t"){const b=document.querySelector(`#mbox [data-trp2="${x.arg}"]`);if(b){b.classList.add("cbdopt");nowHint(`<b>Maintenant :</b> clique sur « ${esc(b.textContent.trim())} » sous ${N(x.arg)}.`);return;}}
  const opts=[...document.querySelectorAll("#mbox [data-opt]")].filter(b=>!b.disabled&&b.offsetParent);
  if(opts.length){const txt=b=>lc(b.textContent);let pick=null;
    for(const p of prefs){if(C[p]){pick=opts.find(b=>txt(b).includes(lc(C[p].name)));}else if(!/^[NSB]$/.test(p)&&!/^#/.test(p)){pick=opts.find(b=>txt(b).includes(lc(p)));}if(pick)break;}
    if(!pick&&x){const k=x.arg.split("!")[0].split("@")[0];const at=x.arg.split("@")[1]||"";const c=C[k]||{};
      if(x.arg.includes("!x")&&c.extraLabel)pick=opts.find(b=>txt(b).includes(lc(c.extraLabel).slice(0,20)));
      if(!pick){const re=x.op==="hide"?/cacher/:at==="c"?/ambush/:c.acc?/accelerate/:c.type==="spell"?/lancer/:/jouer|équiper|choisir l'unité/;pick=opts.find(b=>re.test(txt(b)));}}
    if(!pick)pick=opts.find(b=>!/annuler|plus tard|^non/.test(txt(b)))||opts[0];
    pick.classList.add("cbdopt");
    nowHint(`<b>Maintenant :</b> dans la fenêtre, clique sur « ${esc(pick.textContent.trim().slice(0,80))} ».`);return;}
  nowHint("");}
setInterval(()=>{try{promptGuide();}catch(e){}},200);
const _tick=window.cbdGuideTick;window.cbdGuideTick=function(){_tick();try{veil();
  const P=pending();const key=P?G.cbdemo.ci+":"+G.cbdemo.si+":"+P.i:"";
  if(P&&P.i>=0&&key!==G.cbdemo._scrolled){const e=document.querySelector(".cbdhl");if(e){G.cbdemo._scrolled=key;const r=e.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight-40)e.scrollIntoView({behavior:"smooth",block:"center"});}}}catch(e){}};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(G&&G.cbdemo)window.cbdGuideTick();}catch(e){}return r;};
// les unités qui doivent attaquer le Sud démarrent dans ta base (sans Ganking, on ne passe pas d'un champ à l'autre)
const _st=startComboDemo;window.startComboDemo=startComboDemo=function(d,ci){_st(d,ci);try{if(!G||!G.cbdemo)return;
  const keys=new Set();((COMBO_GUIDE[d]||[])[ci]||[]).forEach(s=>s.split(";").map(parse).forEach(x=>{if(x.op==="m"&&x.arg.endsWith(">S"))x.arg.split(">")[0].split("+").forEach(k=>keys.add(k));}));
  for(const u of [...G.bfs[0].units])if(u.owner==="P"&&keys.has(u.k)&&!hasGank(u)){G.bfs[0].units.splice(G.bfs[0].units.indexOf(u),1);G.P.base.push(u);}
  if(!G.bfs[0].units.some(u=>u.owner==="P")&&G.bfs[0].hidden&&G.bfs[0].hidden.owner==="P"){G.bfs[0].units.push(mkUnit("sentry","P",true));}
  render();}catch(e){console.warn(e);}};
const css=document.createElement("style");css.textContent=`
.cbdtodo{margin:8px 0 4px;padding:9px 10px;border-radius:10px;background:#ffffff0d;border:1px solid #e8c67455}
.cbdtodo>b{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#e8c674;margin-bottom:4px}
.cbdtodo ol{margin:0;padding-left:18px}.cbdtodo li{margin:4px 0;line-height:1.4}.cbdtodo li b{color:#ffe6a6}
.cbdtodo li.ok{opacity:.55;text-decoration:line-through}.cbdtodo li.ok::marker{content:"✓ ";color:#7fd39a}
.cbdtodo.none,.cbdtodo.ok{display:flex;flex-direction:column;gap:3px}.cbdtodo.ok{border-color:#7fd39a88}.cbdtodo.ok>b{color:#7fd39a}
.cbdok{display:none;margin-top:6px;color:#7fd39a;font-weight:700}.cbdok.show{display:block}
#cbdopp{margin-top:6px}
.cbdhl{outline:3px solid #f0d28a!important;outline-offset:3px;animation:cbdhl 1.1s ease-in-out infinite;position:relative;z-index:5}
@keyframes cbdhl{50%{outline-color:#f0d28a55;box-shadow:0 0 22px #f0d28a88}}
.cbdtgt{outline:3px dashed #ff8a6a!important;outline-offset:3px}
#cbdnext.pulse{animation:cbdhl 1.1s ease-in-out infinite;outline:2px solid #f0d28a}
.cbdbub{max-height:calc(100vh - 110px);overflow:auto}
#cbdveil{position:fixed;inset:0;width:100vw;height:100vh;z-index:9;pointer-events:none;opacity:0;transition:opacity .3s}
#cbdveil.on{opacity:1}#cbdveil .dark{fill:rgba(5,6,14,.72)}#cbdveil .rim{fill:none;stroke:#f0d28a;stroke-width:2.5;filter:drop-shadow(0 0 8px #f0d28aaa)}
.cbdbub.nudge{animation:cbdnudge .45s}@keyframes cbdnudge{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
#cbdnow{margin-top:8px;padding:7px 9px;border-radius:8px;background:#f0d28a1f;border:1px solid #f0d28a88;color:#fff2cc;line-height:1.4;animation:cbin .3s ease}
#cbdnow b{color:#ffe6a6}
.cbdopt{outline:3px solid #f0d28a!important;outline-offset:3px;animation:cbdhl 1.1s ease-in-out infinite;position:relative;z-index:6}
.cbdendb{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
`;document.head.appendChild(css);
})();
