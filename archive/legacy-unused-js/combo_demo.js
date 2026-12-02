// =====================================================================
// Démo en jeu de chaque combo : vraie partie préparée + bulle guide pas à pas
// Codes de placement (un caractère par carte du combo, dans l'ordre) :
//  h main · b base · n champ du Nord (le tien) · x cachée au Nord · t défausse · k dessus du deck
//  f équipement libre (à équiper) · g équipement en jeu · G équipement en jeu épuisé · e attaché à ta 1re unité · - Légende
// Extras : h,b,n,t = cartes en plus ; oS / oB = unités adverses au Sud / dans sa base ; score ; xp
// =====================================================================
const COMBO_DEMOS={
riven:[["hhn"],["nbh"],["xbh",{n:["crab"]}]],
akali:[["nh"],["-n"],["hh"]],
viktor:[["bh"],["bhb"],["hh",{oS:["kinkou","sentry","o210"]}]],
kennen:[["h-",{t:["v156"],b:["hopeful"]}],["hh-",{t:["o173","o169"]}],["bh-",{oS:["kinkou"],t:["v156"]}]],
rengar:[["hh-",{n:["hopeful"]}],["nh-"],["hh",{n:["kinkou"]}]],
kaisa:[["hh"],["-hh"],["hh"]],
leblanc:[["bnh"],["ntb",{h:["u173"]}],["-n"]],
evelynn:[["nx-",{t:["kinkou"]}],["x-",{n:["sentry"]}],["xh",{n:["kinkou"]}]],
vex:[["nh"],["nx-"],["bh"]],
jhin:[["hh-",{h:["o083"]}],["hh"],["h-"]],
khazix:[["bh"],["hb-"],["bh",{oS:["sentry"]}]],
nasus:[["hhh",{b:["crab"]}],["h-"],["bh"]],
azir:[["h-"],["ffh"],["nx",{b:["sand","sand"],n:["sentry"]}]],
yi:[["bhh",{oS:["sentry"]}],["-h",{xp:6}],["hh",{n:["u094"]}]],
lillia:[["h-"],["hh"],["hh",{n:["s036"]}]],
vi:[["ht"],["nh-",{t:["kaisa","hopeful","star"]}],["bh"]],
ekko:[["-h"],["h",{h:["stupefy"]}],["hh"]],
diana:[["hn"],["-h",{n:["u079"]}],["hb"]],
jarvan:[["h-",{b:["s113"]}],["hn"],["nh"]],
ziggs:[["gh"],["hh"],["nh"]],
ezreal:[["hh-"],["ht-",{h:["stupefy"]}],["nh"]],
ornn:[["hhh"],["hh-"],["nh"]],
morde:[["ht"],["-h",{t:["hopeful"],h:["stupefy"]}],["hh"]],
seraphine:[["hh-",{b:["captain","o211"],h:["stupefy"]}],["hh"],["hh"]],
mel:[["h-",{h:["stupefy"]}],["nh"],["hh"]],
orianna:[["h-"],["nh"],["hg"]],
ksante:[["nb-"],["nh"],["nh"]],
renekton:[["-h"],["nh"],["nh"]],
jayce:[["g-"],["hG"],["hh"]],
ambessa:[["n-",{oS:["sentry"]}],["n"],["nh"]],
leona:[["h-n"],["hb"],["n-"]],
ivern:[["nnnhh"],["-n"],["nh"]],
pyke:[["n-",{oS:["sentry"]}],["nx",{t:["kinkou"]}],["h"]],
zed:[["n-"],["h-",{h:["stupefy"]}],["h-",{t:["stupefy"]}]],
reksai:[["n-k"],["bhh"],["hh",{n:["hopeful"]}]],
shen:[["nhb"],["nh"],["h-"]],
irelia:[["nh-",{oS:["sentry"]}],["hn"],["hh",{b:["crab"]}]],
poppy:[["hh"],["hnh"],["h",{score:[3,5]}]],
sett:[["hn",{b:["rookie"]}],["h-",{n:["rookie"]}],["hh",{n:["kinkou"]}]],
volibear:[["hh-"],["hh",{runes:24}],["bh"]],
fiora:[["nh-"],["hn"],["hn",{h:["u118"]}]],
rumble:[["nb"],["hn"],["nt",{b:["kinkou"]}]],
teemo:[["-h"],["ht"],["hh"]],
draven:[["n-",{score:[5,3]}],["nh"],["h-"]],
lucian:[["bhh"],["hf",{b:["kaisa"]}],["hb"]],
jinx:[["hh"],["hh"],["-h"]],
darius:[["h-n",{h:["o218"]}],["nt",{oS:["u118"]}],["hh",{h:["o245"]}]],
ahri:[["nh"],["n-"],["hh"]],
leesin:[["-n",{n:["s113"]}],["nh"],["hh",{n:["s113"]}]],
yasuo:[["bh-"],["hn"],["ht",{b:["o205"]}]],
mf:[["hh"],["ht",{n:["u118"]}],["bh"]],
jax:[["nh"],["f-",{n:["s113"],b:["kinkou"]}],["nh"]],
renata:[["-n"],["h"],["nh"]],
sivir:[["-h"],["h-",{n:["kinkou"]}],["nx",{t:["kinkou"]}]]
};
(function(){
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function startComboDemo(d,ci){
  const cb=COMBOS[d]&&COMBOS[d].cb[ci], spec=(COMBO_DEMOS[d]||[])[ci]; if(!cb||!spec) return;
  if(typeof NET!=="undefined"&&NET.on){toast("Termine d'abord ta partie en ligne.");return;}
  const [codes,ex={}]=spec, cards=cb[1];
  closeModal();
  try{localStorage.setItem("rb_toss_once","0");}catch(e){}
  window.CB_DEMO_LAUNCH=true;
  try{newGame("m_"+d,"train");}finally{window.CB_DEMO_LAUNCH=false;}
  closeModal();
  const P=G.P,O=G.O,D=DECKS["m_"+d],L=LEGS[D.legend||D.leg]||{};
  G.gid=null; G.shownEnd=true; G.first="P"; G.turnNo=9; G.active="P"; G.phase="action"; G.combat=null; G.choose=null; G.pay=null; G.busy=false; G.over=false;
  for(const X of [P,O]){X.turns=4;X.played=0;X.legendReady=true;X.scored=new Set();X.gear=[];X.gearFree=[];X.trash=[];X.pool=emptyPool();X.lpw=0;}
  const doms=(L.doms&&L.doms.length?L.doms:["F","Ca"]);
  P.runes=Array.from({length:ex.runes||16},(_,i)=>({dom:doms[i%doms.length],ready:true})); P.runeDeck=doms.flatMap(x=>[x,x]);
  O.runes=[]; O.runeDeck=[]; O.hand=[]; P.score=(ex.score||[3,3])[0]; O.score=(ex.score||[3,3])[1];
  if(ex.xp){P.xp=ex.xp;}
  P.hand=[...(ex.h||[])]; P.base=(ex.b||[]).map(k=>mkUnit(k,"P",true)); P.trash=[...(ex.t||[])];
  const north=(ex.n||[]).map(k=>mkUnit(k,"P",true));
  const oS=(ex.oS||["sentry","sentry"]).map(k=>mkUnit(k,"O",true)), oB=(ex.oB||["kinkou"]).map(k=>mkUnit(k,"O",true));
  O.base=oB;
  G.bfs=[{key:"plaine",...BFS.plaine,name:"Champ du Nord",owner:"P",ctrl:"P",units:north,hidden:null},
         {key:"plaine",...BFS.plaine,name:"Champ du Sud",owner:"O",ctrl:"O",units:oS,hidden:null}];
  const top=[];
  cards.forEach((k,i)=>{const c=codes[i]||"h";if(k==="L"||c==="-")return;
    if(c==="h")P.hand.push(k);else if(c==="b")P.base.push(mkUnit(k,"P",true));else if(c==="n")G.bfs[0].units.push(mkUnit(k,"P",true));
    else if(c==="x")G.bfs[0].hidden={k,owner:"P",turn:G.turnNo-1};else if(c==="t")P.trash.push(k);else if(c==="k")top.push(k);
    else if(c==="f")P.gearFree.push(k);else if(c==="g"||c==="G")P.gear.push({gid:++uidc,k,ready:c==="g"});
    else if(c==="e"){const u=G.bfs[0].units[0]||P.base[0];if(u)u.gear.push({k,turn:G.turnNo-1});else P.gearFree.push(k);}});
  P.deck=[...top,...(P.deck||[]).filter(k=>!top.includes(k))].slice(0,30);
  O.deck=["sentry","kinkou","hopeful","o210","sentry","kinkou"];
  P.hand=P.hand.slice(0,10);
  if(typeof AI_LEVEL!=="undefined"){if(window.CBD_LV==null)window.CBD_LV=AI_LEVEL;AI_LEVEL=1;}
  G.st=newStats(); G.log=[]; G.cbdemo={d,ci,si:0};
  log(`Démo du combo « ${cb[0]} » (${D.title||d}). Suis la bulle étape par étape.`,"S");
  if(typeof UNDO!=="undefined"){UNDO=[];}
  if(typeof REPLAY!=="undefined"&&typeof rpNew==="function"){try{rpNew();rpSnap("Début de la démo.","S");}catch(e){}}
  render(); cbdBubble();
}
function cbdBubble(){
  let b=$("cbdbub");
  if(!G||!G.cbdemo||G.over&&!G.cbdemo){if(b)b.remove();return;}
  const {d,ci,si}=G.cbdemo, cb=COMBOS[d].cb[ci], steps=cb[1+1], last=si>=steps.length-1;
  if(!b){b=document.createElement("div");b.id="cbdbub";b.className="cbdbub";document.body.appendChild(b);}
  const nm_=k=>k==="L"?"ta Légende":(C[k]&&C[k].name)||k;
  const [hi,txt]=steps[si];
  b.innerHTML=`<div class="cbdh"><b>Démo : ${esc(cb[0])}</b><button class="cbdmin" id="cbdmin" title="Réduire">–</button></div>
    <div class="cbdbody"><div class="cbdcards">${cb[1].map((k,i)=>`<span class="${hi===-1||hi===i?"on":""}">${esc(nm_(k))}</span>`).join("")}</div>
    <div class="cbdnum">${last?"Résultat":`Étape ${si+1} / ${steps.length-1}`}</div><p>${esc(last?String(txt).replace(/^Résultat\s*:\s*/,""):txt)}</p>
    ${window.cbdGuideHTML?window.cbdGuideHTML(d,ci,si,last):""}${si===0&&!last?`<p class="cbdtip">Les éléments à utiliser clignotent en doré, les cibles à choisir sont entourées en orange. Tu peux aussi glisser les cartes.</p>`:""}
    <div class="cbdbtns"><button class="btn small" id="cbdprev" ${si?"":"disabled"}>◀</button><button class="btn small primary" id="cbdnext" ${last?"disabled":""}>Étape suivante ▶</button>
    <button class="btn small" id="cbdre">↺ Recommencer</button><button class="btn small" id="cbdout">Quitter</button></div></div>`;
  $("cbdprev").onclick=()=>{G.cbdemo.si=Math.max(0,si-1);G.cbdemo._noauto=ci+":"+G.cbdemo.si;cbdBubble();};
  $("cbdnext").onclick=()=>{G.cbdemo.si=si+1;cbdBubble();};
  $("cbdre").onclick=()=>window.startComboDemo(d,ci);
  $("cbdout").onclick=()=>window.cbdExit("home");
  $("cbdmin").onclick=()=>b.classList.toggle("min");
  if(window.cbdGuideBind)window.cbdGuideBind(d,ci,si);
}
function restoreLv(){if(window.CBD_LV!=null&&typeof AI_LEVEL!=="undefined"){AI_LEVEL=window.CBD_LV;window.CBD_LV=null;}}
window.startComboDemo=startComboDemo;window.cbdBubble=cbdBubble;window.cbdRestoreLv=restoreLv;
// le tirage au sort et les modales de début ne s'affichent pas pendant le lancement de la démo
if(typeof showToss==="function"){const _t=showToss;showToss=function(){if(window.CB_DEMO_LAUNCH)return;return _t.apply(this,arguments);};}
if(typeof showMulligan==="function"){const _m=showMulligan;showMulligan=function(){if(window.CB_DEMO_LAUNCH||(G&&G.cbdemo))return;return _m.apply(this,arguments);};}
const _ng=newGame;newGame=function(){const r=_ng.apply(this,arguments);if(!window.CB_DEMO_LAUNCH){const b=$("cbdbub");if(b)b.remove();restoreLv();}return r;};
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(G&&G.cbdemo&&!$("cbdbub"))cbdBubble();if((!G||!G.cbdemo)&&$("cbdbub"))$("cbdbub").remove();
  if(document.body.classList.contains("athome")&&$("cbdbub")){$("cbdbub").remove();}}catch(e){}return r;};
const css=document.createElement("style");css.textContent=`
.cbdbub{position:fixed;right:18px;bottom:84px;width:min(380px,calc(100vw - 24px));z-index:60;background:linear-gradient(180deg,#1d1810f2,#120f0af2);border:1px solid #d9b45a99;border-radius:14px;box-shadow:0 14px 40px #000b;color:#f4ead2;font-size:13.5px}
.cbdh{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-bottom:1px solid #d9b45a44}.cbdh b{color:#e8c674}
.cbdmin{background:none;border:0;color:#e8c674;font-size:20px;line-height:1;cursor:pointer;padding:0 4px}
.cbdbub.min .cbdbody{display:none}
.cbdbody{padding:10px 12px 12px}.cbdbody p{margin:6px 0;line-height:1.45}
.cbdcards{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px}.cbdcards span{font-size:11px;padding:2px 8px;border-radius:20px;border:1px solid #ffffff22;opacity:.55}.cbdcards span.on{opacity:1;border-color:#e8c674;background:#e8c67422;color:#ffe6a6}
.cbdnum{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#e8c674}
.cbdtip{font-size:11.5px;opacity:.7}
.cbdbtns{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
#cbdemo.gold,.btn.gold{background:linear-gradient(180deg,#f0d28a,#c99a3e);color:#1b1408;border-color:#c99a3e}
@media(max-width:700px){.cbdbub{bottom:70px;right:12px}}
`;document.head.appendChild(css);
})();
