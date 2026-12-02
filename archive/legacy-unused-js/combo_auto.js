// =====================================================================
// Démos automatiques : le combo se joue tout seul sur le vrai plateau.
// Une entrée par étape (hors « Résultat »), actions séparées par « ; », préférences après « ? ».
//  p:k jouer · p:k@c en Ambush dans le combat · t:k depuis la défausse · m:k+k2>S|N|B déplacer (attaque)
//  oatk:k+k2>N l'adversaire attaque · r résoudre le combat · L Légende · a:k#i capacité d'unité
//  g:k capacité d'équipement · x révéler la carte cachée du Nord · hide:k cacher au Nord · end finir le tour
// =====================================================================
const COMBO_AUTO={
riven:[["p:r105","p:r150?r114,épuis","",""],["m:r114>S;r","a:r114#0?crab","","p:prep?r114"],["","oatk:kinkou+sentry>N;x?heron","","p:disc?heron;r"]],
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
lillia:[["p:u078","","L"],["p:u082;m:u082>S","","p:o043?sentry,N;r"],["p:o060?s036","m:s036>S;p:o046?s036;r"]],
vi:[["p:blade?sentry",""],["","p:u188?o036","m:o036>S;r",""],["m:kaisa>S;r","p:v012?kaisa",""]],
ekko:[["L","end","p:watcher"],["p:r021;m:r021>S;r","a:r021#0",""],["p:watcher","p:v066?watcher"]],
diana:[["p:u198?kinkou","r"],["m:u079>S;L","p:u063?kinkou;r"],["p:o173?u080,S","","r"]],
jarvan:[["p:r156?N,s113","","m:s113>S;r"],["p:r073?o240",""],["","m:r091>S;p:r073","r"]],
ziggs:[["","p:s005?o186",""],["p:r001?S","p:o179",""],["p:r001?N","oatk:kinkou>N","r"]],
ezreal:[["p:stupefy?kinkou","p:s070?sentry","L"],["p:stupefy?sentry;p:s140?s070,kinkou","","L"],["","p:o105?kinkou,sentry"]],
ornn:[["p:o081","p:s046","p:v064"],["p:s058","p:s056?s058",""],["m:o091>S;r","p:s064?o091",""]],
morde:[["","p:o226?s155",""],["L?hopeful","p:r137?kinkou",""],["p:s022","p:o218"]],
seraphine:[["p:stupefy?kinkou;p:o218","","p:r152"],["p:r116","p:o209?recruit"],["p:o221","p:r152?kinkou"]],
mel:[["p:v110;a:v110#0?kinkou","","","L?sentry"],["a:v055#0","p:v059?kinkou"],["",""]],
orianna:[["p:r146?N","end",""],["","p:s064?r042;m:r042>S;r"],["p:r066!x","","p:r146"]],
ksante:[["","m:r045+r078>S","L?r078;r"],["p:r148?r078,kinkou","",""],["","p:r071?u036"]],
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
yasuo:[["m:o205>N","p:o173?o205,S","L?o205",""],["",""],["p:s140?o173,o205,S",""]],
mf:[["p:u118","p:o133"],["p:u142?u118,o192",""],["p:o138","m:o162>S"]],
jax:[["","p:brutal?s054"],["","L?kinkou"],["","p:s095?s113"]],
renata:[["end","a:s088#0"],["p:s202?sentry","m:sentry>N"],["m:o091>S;r;p:u078",""]],
sivir:[["","p:s143"],["p:v083?kinkou,sentry",""],["x",""]]
};
(function(){
const W=ms=>new Promise(r=>setTimeout(r,ms));
const AP={on:false,prefs:[],stop:false,trace:null};
window.CB_AUTO=AP;
const mightOf=u=>{try{return might(u);}catch(e){return 0;}};
const takePref=(test)=>{const i=AP.prefs.findIndex(test);if(i<0)return null;return AP.prefs.splice(i,1)[0];};
const BFI={N:0,S:1};
// --- réponses automatiques aux choix du joueur
const _pu=pickUnitP;pickUnitP=function(prompt,filter,optional){if(!AP.on)return _pu.apply(this,arguments);
  const c=allUnits().filter(u=>{try{return filter(u);}catch(e){return false;}});
  let pick=null;const pr=takePref(p=>c.some(u=>u.k===p));if(pr)pick=c.find(u=>u.k===pr);
  if(!pick){const en=c.filter(u=>u.owner==="O");const al=c.filter(u=>u.owner==="P");
    pick=en.length&&!/alli/i.test(prompt||"")?en.sort((a,b)=>mightOf(b)-mightOf(a))[0]:(al[0]||c[0]||null);}
  AP.trace&&AP.trace.push("unité: "+(prompt||"").slice(0,50)+" → "+(pick?pick.k:"aucune"));
  return Promise.resolve(pick);};
const _pb=pickBFP;pickBFP=function(prompt,filter,optional){if(!AP.on)return _pb.apply(this,arguments);
  const c=G.bfs.map((_,i)=>i).filter(i=>{try{return filter(i);}catch(e){return false;}});
  let pick=null;const pr=takePref(p=>p in BFI&&c.includes(BFI[p]));if(pr)pick=BFI[pr];
  if(pick==null)pick=c.includes(1)?1:(c.length?c[0]:null);
  AP.trace&&AP.trace.push("champ: "+(prompt||"").slice(0,40)+" → "+pick);
  return Promise.resolve(pick);};
const _po=pickOptionP;pickOptionP=function(t,b,opts){if(!AP.on)return _po.apply(this,arguments);
  const ok=opts.filter(o=>!o.disabled);let o=null;const pr=takePref(p=>/^#\d+$/.test(p));if(pr)o=opts[+pr.slice(1)];
  if(!o){const pk=takePref(p=>ok.some(x=>String(x.label||"").toLowerCase().includes(p.toLowerCase())||x.value===p));if(pk)o=ok.find(x=>String(x.label||"").toLowerCase().includes(pk.toLowerCase())||x.value===pk);}
  if(!o){const yes=ok.find(x=>x.value===true);o=yes||ok[0]||opts[0];}
  AP.trace&&AP.trace.push("option: "+(t||"").slice(0,40)+" → "+(o&&o.label));
  return Promise.resolve(o&&o.value);};
const _pay=pay;pay=function(s,cost,isSpell,label){if(!AP.on||s!=="P")return _pay.apply(this,arguments);
  if(isFree(cost))return Promise.resolve(true);
  const plan=planPay("P",cost,isSpell);if(!plan){AP.trace&&AP.trace.push("paiement impossible: "+label);return Promise.resolve(false);}
  const modes=new Map();plan.exhaust.forEach(r=>modes.set(r,1));plan.recycle.forEach(r=>modes.set(r,2));
  applyPayment("P",modes,plan.legend,cost,label);render();return Promise.resolve(true);};
// --- attente que le jeu soit stable
async function settle(max=8000){const t0=Date.now();
  while(Date.now()-t0<max){
    if(G.choose&&G.choose.res){const ch=G.choose;G.choose=null;
      if(ch.kind==="unit")ch.res(await pickUnitP(ch.prompt,ch.filter,ch.optional));else if(ch.kind==="bf")ch.res(await pickBFP(ch.prompt,ch.filter,ch.optional));else ch.res(null);}
    const ob=document.querySelector("#mbox [data-opt]");if(ob&&!G.busy){const all=[...document.querySelectorAll("#mbox [data-opt]")].filter(b=>!b.disabled);(all[0]||ob).click();await W(60);continue;}
    if(document.querySelector("#payOk")&&G.pay){const p=G.pay;G.pay=null;closeModal();p.res(await pay("P",p.cost,p.isSpell,p.label));continue;}
    if(!G.busy&&!G.pay&&!G.choose&&(!G.combat||G.prio==="P"))return true;
    await W(40);}
  return false;}
const unitByKey=(k,own="P")=>allUnits().find(u=>u.k===k&&u.owner===own);
async function act(a){
  const [main,pref]=a.split("?");AP.prefs=pref?pref.split(","):[];
  const [op,arg]=main.includes(":")?[main.slice(0,main.indexOf(":")),main.slice(main.indexOf(":")+1)]:[main,""];
  let ok=true;
  if(op==="p"){const [k0,...mods]=arg.split("!");const [k,at]=k0.split("@");if(!G.P.hand.includes(k))return "pas en main: "+k;
    const o={};if(C[k].acc&&!mods.includes("noacc"))o.acc=true;if(mods.includes("x"))o.extra=true;if(mods.includes("f"))o.extraF=true;if(at==="c"&&G.combat)o.ambush=G.combat.b;else if(at==="N"||at==="S")o.ambush=BFI[at];
    const pr=playCard("P",k,o);ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="t"){const pr=playFromTrash("P",arg);ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="m"||op==="oatk"){const [ks,dst]=arg.split(">");const own=op==="m"?"P":"O";const us=[];ks.split("+").forEach(k=>allUnits().filter(u=>u.k===k&&u.owner===own&&!us.includes(u)).forEach(u=>us.push(u)));
    if(!us.length)return "unité absente: "+ks;const d=dst==="B"?-1:BFI[dst];
    us.forEach(u=>{u.ready=true;const L=locate(u.uid);if(L&&L.bf>=0&&d>=0&&L.bf!==d&&!hasGank(u)){L.arr.splice(L.arr.indexOf(u),1);G[u.owner].base.push(u);}});
    moveUnits(own,us,d);await W(300);}
  else if(op==="r"){let n=0;while(G.combat&&n<6){n++;await settle();if(!G.combat)break;onResolveClick();await W(300);await settle();}}
  else if(op==="L"){if(legendOf("P")==="azir"&&typeof activateAzir==="function"){activateAzir();await W(300);await settle();return true;}const pr=useLegend("P");ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="a"){const [k,i]=arg.split("#");const u=unitByKey(k);if(!u)return "unité absente: "+k;const pr=unitAct("P",u.uid,+(i||0));ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="g"){const g=gearOf("P").find(x=>x.k===arg);if(!g)return "équipement absent: "+arg;const pr=gearAct("P",g.gid);ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="x"){if(!G.bfs[0].hidden)return "pas de carte cachée";G.bfs[0].hidden.turn=Math.min(G.bfs[0].hidden.turn,G.turnNo-1);clickHidden(0);await W(300);}
  else if(op==="hide"){const pr=hideCard("P",arg,0,G.P.hand.indexOf(arg));ok=await Promise.race([pr,W(400).then(()=>"pending")]);if(ok==="pending")ok=true;}
  else if(op==="end"){endTurn("P");const t0=Date.now();await W(300);while(Date.now()-t0<25000&&!(G.active==="P"&&G.phase==="action"&&!G.busy&&!G.combat)){if(G.over)break;await settle(500);await W(80);}}
  await settle();
  return ok===false?"refusé":true;
}
async function runAuto(d,ci,opt={}){
  const script=(COMBO_AUTO[d]||[])[ci];if(!script)return null;
  const fast=!!opt.fast,res=[];
  startComboDemo(d,ci); await W(fast?50:600);
  AP.on=true;AP.stop=false;AP.trace=[];G.cbdemo.auto=true;cbdAutoUI();
  try{
    const steps=COMBOS[d].cb[ci][2];
    for(let si=0;si<steps.length;si++){
      if(AP.stop||!G||!G.cbdemo)break;
      G.cbdemo.si=si;if(typeof window.cbdBubble==="function")window.cbdBubble();cbdAutoUI();
      await W(fast?20:Math.round((1400+32*String(steps[si][1]).length)/(typeof AI_SPEED!=="undefined"?Math.min(AI_SPEED,2):1)));
      const acts=si<script.length&&script[si]?script[si].split(";"):[];
      for(const a of acts){if(AP.stop)break;let r;try{r=await act(a.trim());}catch(e){r="erreur: "+e.message;}res.push([si,a,r]);await W(fast?20:650);}
    }
  }finally{AP.on=false;if(G&&G.cbdemo){G.cbdemo.auto=false;cbdAutoUI();}}
  return {res,trace:AP.trace,log:G?G.log.slice(0,25).map(l=>l.t).reverse():[]};
}
window.runComboAuto=runAuto;window.cbdAutoUI=cbdAutoUI;
function cbdAutoUI(){const b=$("cbdbub");if(!b||!G||!G.cbdemo)return;const btns=b.querySelector(".cbdbtns");if(!btns)return;
  let w=$("cbdwatch");if(!w){btns.insertAdjacentHTML("afterbegin",`<button class="btn small gold" id="cbdwatch"></button>`);w=$("cbdwatch");}
  w.textContent=G.cbdemo.auto?"⏸ Arrêter":"▶ Regarder";
  w.onclick=()=>{if(G.cbdemo.auto){AP.stop=true;}else runAuto(G.cbdemo.d,G.cbdemo.ci);};
  b.classList.toggle("auto",!!G.cbdemo.auto);const tip=b.querySelector(".cbdtip");if(tip&&G.cbdemo.auto)tip.textContent="Regarde : chaque action se joue toute seule sur le plateau. Le journal à droite détaille ce qui se passe.";
  ["cbdprev","cbdnext"].forEach(id=>{const e=$(id);if(e&&G.cbdemo.auto)e.disabled=true;});}
// le bouton « Regarder » s'ajoute à chaque rafraîchissement de la bulle
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(G&&G.cbdemo&&$("cbdbub")&&!$("cbdwatch"))cbdAutoUI();}catch(e){}return r;};
const css=document.createElement("style");css.textContent=`.cbdbub.auto{border-color:#f0d28a;box-shadow:0 0 0 2px #f0d28a55,0 14px 40px #000b}
.cbdbub.auto::after{content:"Démo automatique en cours…";display:block;font-size:11px;color:#e8c674;padding:0 12px 10px}`;document.head.appendChild(css);
})();
