// =====================================================================
// Extension Unleashed (UNL) : XP (Hunt, Level), Predict, Legion, unités
// Temporary, jetons Bird / Sprite / Reflection, nouvelles légendes et champs.
// Données officielles : playriftbound.com. Carte bannie non programmée : Star Spring.
// =====================================================================
const UNL_BANNED=new Set(["215"]);
const UNL_EXISTING={"141":"eve","053":"crab","128":"star2","042":"backoff","150":"vexA","176":"vi","111":"dsentry","002":"inferna","112":"faefolk","021":"grim","097":"kinkou","114":"nidalee","028":"pyke","184":"thrill","120":"rengarTH"};
const UNL_BF={uhall:"205",ualtar:"206",recital:"207",flamealtar:"208",duskrose:"209",waste:"210",library:"211",fortress:"212",gardens:"213",rippers:"214",uacademy:"216",trapping:"217",idols:"218",helia:"219"};
const UNL_BF_FR={
  uhall:"Quand un joueur joue un sort, il peut donner +1 Might ce tour-ci à une de ses unités ici.",
  ualtar:"Si une unité ici devait mourir en combat, son contrôleur peut recycler 3 runes pour la soigner, l'épuiser et la rappeler à sa base.",
  recital:"Quand tu tiens ce champ, tu peux renvoyer une unité d'un champ de bataille dans sa base.",
  flamealtar:"Les unités Temporary ici ont Shield (+1 Might en défense).",
  duskrose:"Au début de ta phase de début, tu peux tuer une de tes unités ici pour piocher 1.",
  waste:"Une unité qui défend seule ici a −2 Might.",
  library:"Tant que tu contrôles ce champ, quand tu joues un sort en dépensant 4 énergie ou plus : Predict.",
  fortress:"Au début de la phase de début de chaque joueur, 1 dégât à chaque unité ici.",
  gardens:"Les unités ici ont « Épuiser : gagne 1 XP ».",
  rippers:"Quand une unité d'ici retourne dans la main d'un joueur, il peut payer 1 énergie pour canaliser 1 rune épuisée.",
  uacademy:"Quand tu tiens ce champ, ton prochain sort ce tour-ci a Repeat égal à son coût de base.",
  trapping:"Quand tu conquiers ici avec 3 dégâts en excès ou plus : un jeton Bird 1 Might (Deflect).",
  idols:"Quand un joueur joue une unité ici, il peut payer 1 énergie pour la buffer.",
  helia:"Quand tu tiens ce champ, tes unités non-jetons coûtent 1 énergie de plus ce tour-ci.",
  brush:"Brush (jeton) : les Bird, Cat, Dog, Poro et Ivern ont +1 Might ici. Peut être remplacé par le champ d'origine quand on y marque.",
  baronpit:"Baron Pit (jeton) : les unités peuvent venir ici depuis n'importe où.",
};
// ---------- Jetons ----------
C.bird={name:"Bird",type:"unit",dom:"Ca",e:0,p:{},might:1,token:true,deflect:true,tags:["Bird"],text:"Jeton Bird 1 Might, Deflect."};
C.usprite={name:"Sprite",type:"unit",dom:"M",e:0,p:{},might:3,token:true,tags:["Sprite"],text:"Jeton Sprite 3 Might, Temporary (meurt au début de la phase de début de son contrôleur)."};
const PETS=["Bird","Cat","Dog","Poro"];
const hasTagU=(u,t)=>hasTag(u.k,t)||(u.tag===t);
const petTags=s=>PETS.filter(t=>unitsOf(s).some(u=>hasTagU(u,t)));
function birds(s,n,where=-1,label){for(let i=0;i<n;i++)addToken(s,"bird",where);log(`${label?label+" : ":""}${n} jeton(s) Bird 1 Might (Deflect) ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
function sprites(s,n,where=-1,label){for(let i=0;i<n;i++){const u=addToken(s,"usprite",where,true);u.temp=true;}log(`${label?label+" : ":""}${n} Sprite(s) 3 Might prêt(s), Temporary, ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
function reflectionOf(k){const rk="rfl_"+k;if(!C[rk]){C[rk]=Object.assign({},C[k],{name:`Reflection (${C[k].name})`,token:true,set:undefined});if(FX[k])FX[rk]=FX[k];IMG[rk]=IMG[k];}return rk;}
async function reflection(s,src,where=-1,{ready=true,temp=true,label}={}){const rk=reflectionOf(src.k);const u=addToken(s,rk,where,ready);if(temp)u.temp=true;u.mods=[];log(`${label?label+" : ":""}une Reflection copie de ${nm(src.k)}${temp?" (Temporary)":""} arrive ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);return u;}

// ---------- XP ----------
const xpOf=s=>G[s].xp||0;
const lvl=(s,n)=>xpOf(s)>=n;
function gainXP(s,n,label){if(!n)return;G[s].xp=xpOf(s)+n;G[s].xpTurn=true;log(`${label?label+" : ":""}${SAY(s,"tu gagnes","l'adversaire gagne")} ${n} XP (total ${G[s].xp}).`,s);}
function spendXP(s,n){if(xpOf(s)<n)return false;G[s].xp-=n;log(`${SAY(s,"Tu dépenses","L'adversaire dépense")} ${n} XP.`,s);return true;}

// ---------- Predict ----------
async function predict(s,n=1,label){
  const S=G[s]; const top=S.deck.splice(0,Math.min(n,S.deck.length)); if(!top.length) return;
  const keep=[];
  for(const k of top){const y=await chooseOpt(s,{title:label||`Predict ${n>1?n:""}`,body:`Carte du dessus : <b>${nm(k)}</b>. La recycler sous ton deck ?`,options:[{label:"La garder",value:false},{label:"La recycler",value:true}],ai:()=>C[k].e>=7||(C[k].type==="gear"&&S.hand.length>3)});if(y)S.deck.push(k);else keep.push(k);}
  if(keep.length===2){const f=await chooseOpt(s,{title:label||"Predict",body:"Quelle carte remettre sur le dessus ?",options:keep.map((k,i)=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[keep[a.value]].e-C[keep[b.value]].e)[0].value});if(f===1)keep.reverse();}
  S.deck.unshift(...keep); log(`${label||"Predict"} : ${SAY(s,"tu regardes","l'adversaire regarde")} ${top.length} carte(s) du dessus.`,s);
}
async function lookTop(s,n,filter,title){
  const S=G[s]; const top=await revealTop(s,n); if(!top.length) return null;
  const ok=top.map((k,i)=>[k,i]).filter(([k])=>filter(k));
  let pick=-1; if(ok.length) pick=await chooseOpt(s,{title,body:`Dessus du deck : ${top.map(nm).join(", ")}. Prendre une carte ?`,options:ok.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Aucune",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0]?.value??-1});
  let k=null; if(pick!=null&&pick>=0){k=top.splice(pick,1)[0];S.hand.push(k);log(`${title} : ${SAY(s,"tu prends","l'adversaire prend")} ${nm(k)}.`,s);}
  S.deck.push(...top); return k;
}
// Déplacement par un effet (déclenche les effets « quand je me déplace »)
async function moveFx(s,u,dest,label,{combat=true}={}){
  const L=locate(u.uid); if(!L) return; const from=L.bf; if(from===dest) return;
  L.arr.splice(L.arr.indexOf(u),1); (dest>=0?G.bfs[dest].units:G[u.owner].base).push(u); u.moves=(u.moves||0)+1; (u.tmp=u.tmp||{}).from=from;
  const trig=!!(FX[u.k]&&FX[u.k].onMove); // un déclencheur « quand je me déplace » est en attente : état fermé, le contrôle du champ quitté n'est pas perdu tout de suite
  log(`${label?label+" : ":""}${nm(u.k)} va ${dest>=0?"sur "+G.bfs[dest].name:"dans sa base"}.`,s); if(!trig) normCtrl();
  if(u.owner!==s) await enemyMoved(s,u);
  await XH.moved(u.owner,[u],dest); if(trig) normCtrl();
  if(combat&&dest>=0&&!G.combat) await maybeCombat(dest,u.owner); // c'est l'unité déplacée qui conteste le champ : son contrôleur est l'attaquant (même si un sort adverse l'a déplacée)
}
async function enemyMoved(s,u){const g=gearOf(s).find(x=>x.k==="u133"&&x.ready);if(g&&locate(u.uid)&&await yesNo(s,"Blast Cone",`Épuiser Blast Cone pour étourdir ${nm(u.k)} ?`,true)){g.ready=false;stunBy(s,u);log(`Blast Cone : ${nm(u.k)} est étourdie.`,s);}}
async function pickMoveDest(s,u,label,filter){const here=bfOf(u);const b=await chooseBF(s,{prompt:`${label} : où déplacer ${nm(u.k)} ? (Annuler = vers sa base)`,filter:i=>i!==here&&(!filter||filter(i)),optional:true,ai:c=>u.owner===s?(c.find(i=>G.bfs[i].ctrl!==s)??null):null});return b==null?-1:b;}
const enemyAlone=(s,b)=>{const e=G.bfs[b].units.filter(x=>x.owner!==s);return e.length===1;};
const aloneHere=u=>hereUnits(u).filter(x=>x.owner===u.owner).length===1;

// ---------- Définitions des cartes Unleashed ----------
const tgtEnemyHere=(u,s,label,n)=>chooseUnit(s,{prompt:`${label} : choisis une unité ennemie ici.`,filter:x=>x.owner!==s&&bfOf(x)===bfOf(u),ai:c=>n?(bestKill(s,n,c)?.[0]||strongestOf(c)):strongestOf(c)});
const UDEF={
  // ===== FURY =====
  "001":{f:{entersReady:()=>true},x:{acts:[{label:"Épuiser : +3 Might à une unité",can:u=>u.ready,run:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Arena Kingpin : +3 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&inCombat(x)))||strongestOf(c.filter(x=>x.owner===s))});if(!t)return;u.ready=false;t.mods.push(3);log(`${nm(t.k)} +3 Might ce tour-ci.`,s);},ai:(u,s)=>u.ready&&unitsOf(s).some(atBF)}]}},
  "003":{x:{onPlay:async(u,s)=>{if(!atBF(u))return;const t=await tgtEnemyHere(u,s,"Mischievous Marai",2);if(t){spellDamage(t,2);checkDeaths();}}}},
  "004":{f:{mightFn:u=>G[u.owner].big4?4:0}},
  "005":{},
  "006":{},
  "007":{x:{tg:[{who:"any",at:"bf",prompt:"Smite : 3 dégâts à une unité sur un champ (bannie si elle meurt)."}],run:async(s,T)=>{T[0].tmp.smite=true;spellDamage(T[0],3);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],3):{},aiMain:s=>bestKill(s,3)}},
  "008":{f:{entersReady:()=>!!G.unitDiedTurn}},
  "009":{rep:{e:2},x:{tg:[{who:"any",prompt:"Upstage Comedy : redresse une unité."}],run:async(s,T)=>{readyU(T[0],s);},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>!u.ready&&!atBF(u)));return t?[t]:null;}}},
  "010":{x:{tg:[{who:"any",prompt:"Vault Breaker : Assault 2 et Ganking ce tour-ci."}],run:async(s,T)=>{T[0].assault+=2;T[0].tmp.gank=true;log(`${nm(T[0].k)} gagne Assault 2 et Ganking.`,s);},hyp:(s,T)=>isAttacking(T[0])?{plus:{[T[0].uid]:2}}:{},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>u.ready&&atBF(u)));return t&&G.bfs.some(b=>b.ctrl!==s)?[t]:null;}}},
  "011":{},
  "012":{x:{onPlay:async(u,s)=>{hereUnits(u).filter(x=>x.owner===s&&x!==u).forEach(x=>x.assault+=1);log("Lord Broadmane : tes autres unités ici gagnent Assault ce tour-ci.",s);}}},
  "013":{x:{tg:[{who:"any",prompt:"Lotus Trap : tous les dégâts infligés à cette unité ce tour-ci sont doublés."}],run:async(s,T)=>{T[0].tmp.double=true;log(`Lotus Trap : les dégâts sur ${nm(T[0].k)} sont doublés ce tour-ci.`,s);},hyp:(s,T)=>T[0].owner!==s?{plus:{[T[0].uid]:-Math.ceil(might(T[0])/2)}}:{}}},
  "014":{x:{tg:[{who:"any",at:"bf",prompt:"Monster Harpoon : 2 dégâts (4 si tu contrôles une carte face cachée)."}],run:async(s,T)=>{spellDamage(T[0],G.bfs.some(b=>b.hidden&&b.hidden.owner===s)?4:2);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],G.bfs.some(b=>b.hidden&&b.hidden.owner===s)?4:2):{},aiMain:s=>bestKill(s,G.bfs.some(b=>b.hidden&&b.hidden.owner===s)?4:2)}},
  "015":{x:{run:async(s)=>{drawN(s,1+G.bfs.filter(b=>b.ctrl===s).length,"Right of Conquest");},aiMain:s=>G.bfs.some(b=>b.ctrl===s)?[]:null}},
  "016":{f:{hunt:2,entersReady:s=>lvl(s,3),mightFn:u=>lvl(u.owner,3)?1:0}},
  "017":{repDiscard:true,x:{tg:[{who:"any",prompt:"Square Up : Assault 4 ce tour-ci."}],run:async(s,T)=>{T[0].assault+=4;log(`${nm(T[0].k)} gagne Assault 4.`,s);},hyp:(s,T)=>isAttacking(T[0])?{plus:{[T[0].uid]:4}}:{}}},
  "018":{x:{onConquer:async(u,s)=>{if(G.lastExcess&&G.lastExcess.s===s&&G.lastExcess.n>=3)addGold(s,2,"Yeti Brawler");}}},
  "019":{},
  "020":{x:{tg:[{who:"any",prompt:"Dancing Grenade : 2 dégâts à une unité."}],run:async(s,T)=>{let t=T[0],n=0,cur=s;
      while(t&&locate(t.uid)&&n<12){spellDamage(t,2+n);n++;checkDeaths();const nxt=t.owner;if(!canPay(nxt,{e:0,p:{A:1}},true))break;
        const y=await yesNo(nxt,"Dancing Grenade",`Rejouer Dancing Grenade pour 1 rune à recycler (${3+n-1} dégâts) ?`,()=>unitsOf(ENEMY(nxt)).some(x=>need(x)<=2+n));if(!y||!(await pay(nxt,{e:0,p:{A:1}},true,"Dancing Grenade")))break;
        cur=nxt;t=await chooseUnit(cur,{prompt:`Dancing Grenade : ${2+n} dégâts à une unité.`,filter:()=>true,ai:c=>bestKill(cur,2+n,c.filter(x=>x.owner!==cur))?.[0]||strongestOf(c.filter(x=>x.owner!==cur))});}},
      hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],2):{},aiMain:s=>bestKill(s,2,unitsOf(ENEMY(s)))}},
  "022":{x:{onMove:async(u,s)=>{G[s].pool.e+=1;G[s].pool.X=(G[s].pool.X||0)+1;log("Jhin : +1 énergie et +1 rune recyclée.",s);}}},
  "023":{},
  "024":{},
  "025":{f:{trashPlay:s=>G[s].played>=1?{e:3,p:{F:1}}:null}},
  "026":{x:{acts:[{label:"1 Furie, épuiser : 3 dégâts à une unité",can:(u,s)=>u.ready&&atBF(u)&&canPay(s,{e:0,p:{F:1}},false),run:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Xerath : 3 dégâts à une unité.",filter:x=>x!==u,ai:c=>bestKill(s,3,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))});if(!t||!(await pay(s,{e:0,p:{F:1}},false,"Xerath")))return;u.ready=false;spellDamage(t,3);checkDeaths();},ai:(u,s)=>!!bestKill(s,3,unitsOf(ENEMY(s)))}]}},
  "027":{x:{onConquer:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Inviolus Vox : une unité alliée +8 Might ce tour-ci.",filter:x=>x.owner===s,ai:c=>u});if(t){t.mods.push(8);log(`${nm(t.k)} +8 Might.`,s);}}}},
  "029":{x:{onConquer:async(u,s)=>{const t=strongestOf(unitsOf(s).filter(x=>!x.buff));if(t)buffUnit(t,"Red Brambleback");}}},
  "030":{x:{acts:[{label:"2 énergie + 1 Furie : doubler sa Might",can:(u,s)=>canPay(s,{e:2,p:{F:1}},false),run:async(u,s)=>{if(!(await pay(s,{e:2,p:{F:1}},false,"Vi")))return;u.mods.push(might(u));log(`Vi double sa Might (${might(u)}).`,s);},ai:(u,s)=>inCombat(u)}]}},
  // ===== CALM =====
  "031":{x:{tg:[{who:"any",prompt:"Combat Experience : +1 Might (+3 au niveau 6)."}],run:async(s,T)=>{const n=lvl(s,6)?3:1;T[0].mods.push(n);log(`${nm(T[0].k)} +${n} Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:lvl(s,6)?3:1}})}},
  "032":{rep:{e:2},x:{run:async(s)=>{await lookTop(s,3,k=>C[k].type==="unit","Double Trouble");},aiMain:s=>G[s].hand.length<=3?[]:null}},
  "033":{x:{onPlay:async(u,s)=>{birds(s,1,bfOf(u),"Frisky Hunter");}}},
  "034":{f:{hunt:1},x:{onPlay:async(u,s)=>{gainXP(s,2,"Herald of Spring");}}},
  "035":{f:{costFn:(k,s,e)=>unitsOf(ENEMY(s)).some(u=>u.stun)?Math.max(0,e-2):e,entersReady:s=>unitsOf(ENEMY(s)).some(u=>u.stun)}},
  "036":{},
  "037":{f:{entersReady:s=>!!G[s].diedBeginning}},
  "038":{x:{tg:[{who:"enemy",prompt:"Skyward Strike : déplace une unité ennemie."}],run:async(s,T)=>{const u=T[0];const b=await pickMoveDest(s,u,"Skyward Strike");await moveFx(s,u,b,"Skyward Strike");
      if(lvl(s,6)){const t=await chooseUnit(s,{prompt:"Skyward Strike (niveau 6) : étourdis une unité ennemie.",filter:x=>x.owner!==s,ai:c=>strongestOf(c)});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}},aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&might(t)>=4?[t]:null;}}},
  "039":{},
  "040":{f:{hunt:1},x:{onPlay:async(u,s)=>{if(lvl(s,6))drawN(s,1,"Wuju Apprentice");}}},
  "041":{},
  "043":{x:{onHold:async(u,s)=>{hereUnits(u).forEach(x=>buffUnit(x,"Enthusiastic Promoter"));}}},
  "044":{f:{counterAlt:true},x:{run:async(s)=>{birds(s,4,-1,"Flurry of Feathers");},aiMain:s=>null,hyp:s=>({})}},
  "045":{x:{gact:{label:"Épuiser une de tes unités : déplacer une autre unité à son emplacement",speed:"action",can:(g,s)=>g.ready&&unitsOf(s).some(u=>u.ready)&&unitsOf(s).length>1,run:async(g,s)=>{
      const a=await chooseUnit(s,{prompt:"Forgotten Signpost : épuise une de tes unités (destination).",filter:x=>x.owner===s&&x.ready,ai:c=>c.find(atBF)});if(!a)return;a.ready=false;
      const b=await chooseUnit(s,{prompt:"Forgotten Signpost : quelle autre unité déplacer à son emplacement ?",filter:x=>x.owner===s&&x!==a&&bfOf(x)!==bfOf(a),ai:c=>strongestOf(c)});if(b)await moveFx(s,b,bfOf(a),"Forgotten Signpost");},ai:()=>false}}},
  "046":{x:{tg:[{who:"any",prompt:"Friendship : +1 Might par tag (Bird, Cat, Dog, Poro) parmi tes unités."}],run:async(s,T)=>{const n=petTags(s).length;T[0].mods.push(n);log(`${nm(T[0].k)} +${n} Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:petTags(s).length}})}},
  "047":{f:{hunt:2,mightFn:u=>lvl(u.owner,3)?1:0}},
  "048":{x:{onHold:async(u,s,b)=>{sprites(s,1,b,"Trevor Snoozebottom");}}},
  "049":{f:{entersExhausted:true}},
  "050":{x:{onHold:async(u,s,b)=>{const t=await chooseUnit(s,{prompt:"Iascylla : tu peux déplacer une unité ennemie sur ce champ.",filter:x=>x.owner!==s&&bfOf(x)!==b,optional:true,ai:c=>weakestOf(c.filter(x=>might(x)<might(u)))||null});if(t)await moveFx(s,t,b,"Iascylla");}}},
  "051":{x:{onPlay:async(u,s)=>{await ivernLook(s);},onHold:async(u,s)=>{await ivernLook(s);}}},
  "052":{f:{extraCost:{Ca:1},extraLabel:"Payer 1 Calme de plus : étourdir une unité ennemie"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const t=await chooseUnit(s,{prompt:"Nami : étourdis une unité ennemie.",filter:x=>x.owner!==s,ai:c=>strongestOf(c)});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}},onHold:async(u,s)=>{G[s].nami=true;log("Nami : ta prochaine unité ce tour-ci arrivera prête et buffée.",s);}}},
  "054":{x:{run:async(s)=>{const e=ENEMY(s);const L=[];let tot=0;for(let i=0;i<8;i++){const t=await chooseUnit(s,{prompt:`Tricksy Tentacles : choisis des unités ennemies (Might totale ≤ 8, actuellement ${tot}).`,filter:x=>x.owner===e&&!L.includes(x)&&tot+might(x)<=8,optional:true,ai:c=>strongestOf(c.filter(atBF))||null});if(!t)break;L.push(t);tot+=might(t);}if(!L.length)return;
      const b=await chooseBF(s,{prompt:"Tricksy Tentacles : vers quel emplacement ? (Annuler = leur base)",filter:()=>true,optional:true,ai:()=>null});for(const u of L)await moveFx(s,u,b==null?-1:b,"Tricksy Tentacles",{combat:false});if(b!=null&&!G.combat)await maybeCombat(b,s);},
      aiMain:s=>enemyAtBF(s).reduce((n,u)=>n+might(u),0)>=4?[]:null}},
  "055":{},
  "056":{x:{onAttack:async(u,s,b)=>{await yuumi(u,s,b);},onDefend:async(u,s,b)=>{await yuumi(u,s,b);}}},
  "057":{},
  "058":{f:{tank:false}},
  "059":{f:{costFn:(k,s,e)=>Math.max(0,e-(lvl(s,11)?6:lvl(s,6)?4:lvl(s,3)?2:0)),powFn:(k,s,p)=>{let n=lvl(s,11)?3:lvl(s,6)?2:lvl(s,3)?1:0;const q={...p};while(n>0&&q.Ca>0){q.Ca--;n--;}return q;}}},
  "060":{x:{onHold:async(u,s)=>{drawN(s,1,"Vilemaw");}}},
  // ===== MIND =====
  "061":{rep:{e:2},x:SP.draw(1,{label:"Downstage Dramatics"})},
  "062":{x:{dk:(u,s)=>{later(()=>predict(s,2,"Dramatic Visionary"));}}},
  "063":{x:{tg:[{who:"any",prompt:"Eclipse : −4 Might à une unité ce tour-ci."}],run:async(s,T)=>{T[0].mods.push(-4);log(`${nm(T[0].k)} −4 Might.`,s);await predict(s,1,"Eclipse");},hyp:(s,T)=>({plus:{[T[0].uid]:-4}})}},
  "064":{x:{onPlay:async(u,s)=>{await lookTop(s,4,k=>C[k].type==="spell"&&C[k].e>=4,"Fate Weaver");}}},
  "065":{x:{onAttack:async(u,s,b)=>{if(!canPay(s,{e:1,p:{}},false))return;const t=await chooseUnit(s,{prompt:"Icevale Archer : payer 1 énergie pour donner −1 Might à une unité ici ?",filter:x=>bfOf(x)===b,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))});if(t&&await pay(s,{e:1,p:{}},false,"Icevale Archer")){t.mods.push(-1);log(`${nm(t.k)} −1 Might.`,s);}}}},
  "066":{x:SP.debuff(10,{who:"any",prompt:"Moonlight Affliction : −10 Might à une unité ce tour-ci."})},
  "067":{x:{dk:(u,s)=>{later(async()=>{const t=await chooseUnit(s,{prompt:"Ruined Rex : 4 dégâts à une unité ennemie.",filter:x=>x.owner!==s,ai:c=>bestKill(s,4,c)?.[0]||strongestOf(c)});if(t){spellDamage(t,4);checkDeaths();}});}}},
  "068":{},
  "069":{x:{run:async(s)=>{sprites(s,2,-1,"Sprite Burst");},aiMain:s=>[]}},
  "070":{x:{run:async(s)=>{const r=await chooseGear(s,x=>!C[x.k].token,"Turn to Dust : donner Temporary à un équipement");if(!r)return;if(r.g)r.g.temp=true;else if(r.kind==="free")(G[r.s].tempFree=G[r.s].tempFree||[]).push(r.k);log(`Turn to Dust : ${nm(r.k)} devient Temporary.`,s);},aiMain:s=>allGearRefs().some(r=>r.s!==s&&!C[r.k].token&&C[r.k].e>=3)?[]:null}},
  "071":{f:{shield:0},x:{onPlay:async(u,s)=>{hereUnits(u).filter(x=>x.owner===s&&x!==u).forEach(x=>x.tmp.shield=(x.tmp.shield||0)+1);log("Chakram Dancer : tes autres unités ici gagnent Shield ce tour-ci.",s);}}},
  "072":{x:{tg:[{who:"enemy",at:"bf",prompt:"Crescent Strike : choisis une unité ennemie (4 dégâts, 1 aux autres ennemis là-bas)."}],run:async(s,T)=>{const u=T[0];const b=T.castBf&&T.castBf[0]!=null?T.castBf[0]:bfOf(u);if(b==null||b<0||!G.bfs[b])return;
    const here=locate(u.uid)&&bfOf(u)===b;if(here)spellDamage(u,4);G.bfs[b].units.filter(x=>x.owner!==s&&x!==u).forEach(x=>spellDamage(x,1));}/* q/11113 : champ mémorisé au lancement (T.castBf) */,hyp:(s,T)=>killHypM(T[0],4),aiMain:s=>bestKill(s,4)}},
  "073":{x:{tg:[{who:"enemy",prompt:"Deadly Flourish : 3 dégâts à une unité ennemie."}],run:async(s,T)=>{T[0].tmp.flourish=s;spellDamage(T[0],3);},hyp:(s,T)=>killHypM(T[0],3),aiMain:s=>bestKill(s,3,unitsOf(ENEMY(s)))}},
  "074":{},
  "075":{f:{hunt:2,mightFn:u=>lvl(u.owner,3)?1:0}},
  "076":{f:{mightFn:u=>hereUnits(u).filter(x=>x.owner===u.owner&&x.temp).length}},
  "077":{},
  "078":{f:{tempGear:true},x:{onPlayGear:async(g,s)=>{sprites(s,1,-1,"Sprite Fountain");}}},
  "079":{},
  "080":{x:{onMove:async(u,s)=>{drawN(s,1,"Hwei");const S=G[s];if(!S.hand.length)return;const i=await chooseOpt(s,{title:"Hwei",body:"Défausse 1 carte (sort : pioche 1 ; équipement : redresse 2 runes ; unité : Hwei +3).",options:S.hand.map((k,j)=>({label:nm(k),value:j})),ai:o=>o.sort((a,b)=>C[S.hand[a.value]].e-C[S.hand[b.value]].e)[0].value});
      const k=S.hand[i];await discardCard(s,i,"Hwei");const ty=new Set([C[k].type]);if(k==="v058"){ty.add("gear");ty.add("unit");}if(ty.has("spell"))drawN(s,1,"Hwei");if(ty.has("gear")){let n=0;S.runes.forEach(r=>{if(!r.ready&&n<2){r.ready=true;n++;}});log(`Hwei : ${n} rune(s) se redressent.`,s);}if(ty.has("unit")){u.mods.push(3);log("Hwei +3 Might.",s);}}}},
  "081":{f:{tempUnit:true},x:{onPlay:async(u,s)=>{for(let i=0;i<2;i++)await reflection(s,u,bfOf(u),{ready:u.ready,temp:true,label:"Keeper of Masks"});}}},
  "082":{x:{onMove:async(u,s,dest,from)=>{if(from==null)return;if(from>=0&&G.bfs[from]&&G.bfs[from].key==="rockfall"){log("Lillia : Rockfall Path interdit d'y jouer une unité, pas de Sprite.",s);return;}const t=addToken(s,"usprite",from,false);t.temp=true;log(`Lillia : un Sprite 3 Might (épuisé, Temporary) arrive ${from>=0?"sur "+G.bfs[from].name:SAY(s,"dans ta base","dans sa base")}.`,s);}}},
  "083":{x:{run:async(s)=>{const a=await chooseUnit(s,{prompt:"Smoke and Mirrors : choisis une de tes unités.",filter:x=>x.owner===s,ai:c=>c.find(x=>x.temp)||c[0]});if(!a)return;const b=await chooseUnit(s,{prompt:"Smoke and Mirrors : une autre de tes unités ailleurs.",filter:x=>x.owner===s&&x!==a&&bfOf(x)!==bfOf(a),optional:true,ai:c=>c[0]});
      if(b&&(a.temp||b.temp)){const la=bfOf(a),lb=bfOf(b);moveTo(a,lb);moveTo(b,la);log(`Smoke and Mirrors : ${nm(a.k)} et ${nm(b.k)} échangent de place.`,s);}drawN(s,1,"Smoke and Mirrors");},aiMain:s=>null}},
  "084":{x:{onPlay:async(u,s)=>{sprites(s,1,-1,"Sprite Queen");},onBeginning:async(u,s)=>{sprites(s,1,-1,"Sprite Queen");}}},
  "085":{f:{tempGear:true,reactGear:true}},
  "086":{},
  "087":{x:{onHold:async(u,s)=>{G[s].pool.X=(G[s].pool.X||0)+1;log("Blue Sentinel : +1 rune recyclée pour ta phase d'action.",s);}}},
  "088":{x:{gact:{label:"Défausser 1, épuiser : jeton Bird",can:(g,s)=>g.ready&&G[s].hand.length>0,run:async(g,s)=>{await discardN(s,1,"Gutter Palace");birds(s,1,-1,"Gutter Palace");},ai:(g,s)=>G[s].hand.length>4}}},
  "089":{f:{altCosts:s=>G[s].big4?[{label:"Payer seulement 1 Esprit (4 énergie+ dépensées pour un sort ce tour-ci)",alt:{jhin:true}}]:[]}},
  "090":{},
  // ===== BODY =====
  "091":{f:{costFn:(k,s,e)=>Math.max(0,e-(lvl(s,11)?4:lvl(s,6)?2:0))},x:SP.draw(2,{label:"Concentrate"})},
  "092":{x:{onPlay:async(u,s)=>{gainXP(s,1,"Demacian Diplomat");}}},
  "093":{x:{acts:[{label:"Épuiser : +1 énergie",speed:"reaction",can:u=>u.ready,run:async(u,s)=>{u.ready=false;G[s].pool.e+=1;log("Dragonsoul Sage : +1 énergie.",s);},ai:()=>false}]}},
  "094":{f:{hunt:1,mightFn:u=>lvl(u.owner,6)?1:0}},
  "095":{x:{tg:[{who:"friendly",prompt:"Grim Resolve : +3 Might à une unité alliée."}],run:async(s,T)=>{T[0].mods.push(3);T[0].tmp.grim=true;log(`${nm(T[0].k)} +3 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:3}})}},
  "096":{x:{eq:{onConquer:async(u,s)=>{gainXP(s,1,"Hunter's Machete");},onHold:async(u,s)=>{gainXP(s,1,"Hunter's Machete");}}}},
  "098":{f:{mightFn:u=>lvl(u.owner,11)?4:0}},
  "099":{},
  "100":{f:{hunt:3}},
  "101":{x:{run:async(s)=>{const L=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);if(!L.length)return;const u=await chooseUnit(s,{prompt:"Call to Battle : déplace une de tes unités vers un champ que tu contrôles.",filter:x=>x.owner===s,ai:c=>strongestOf(c)});if(!u)return;
      const b=L.length===1?L[0]:await chooseBF(s,{prompt:"Call to Battle : quel champ ?",filter:i=>L.includes(i),ai:c=>c[0]});if(b==null)return;await moveFx(s,u,b,"Call to Battle",{combat:false});
      const e=ENEMY(s);const t=await chooseUnit(e,{prompt:"Call to Battle : déplace une de tes unités vers ce champ.",filter:x=>x.owner===e&&bfOf(x)!==b,ai:c=>weakestOf(c)});if(t)await moveFx(e,t,b,"Call to Battle",{combat:false});if(!G.combat)await maybeCombat(b,s);},aiMain:s=>null}},
  "102":{f:{hunt:1},x:{acts:[{label:"Dépenser 2 XP : se buffer",can:(u,s)=>!u.buff&&xpOf(s)>=2,run:async(u,s)=>{if(spendXP(s,2))buffUnit(u,nm(u.k));},ai:(u,s)=>xpOf(s)>=4}]}},
  "103":{x:{run:async(s)=>{const e=ENEMY(s);const v=await chooseOpt(s,{title:"Disposal Order",body:"Choisis un effet.",options:[{label:"Recycler jusqu'à 3 cartes de la défausse adverse",value:"r"},{label:"Piocher 1",value:"d"}],ai:()=>"d"});
      if(v==="d"){drawN(s,1,"Disposal Order");return;}for(let i=0;i<3&&G[e].trash.length;i++){const T=G[e].trash;const j=await chooseOpt(s,{title:"Disposal Order",body:"Quelle carte recycler ?",options:T.map((k,x)=>({label:nm(k),value:x})).concat([{label:"Stop",value:-1}]),ai:o=>o[0].value});if(j==null||j<0)break;G[e].deck.push(T.splice(j,1)[0]);}log("Disposal Order : des cartes de la défausse adverse sont recyclées.",s);},aiMain:s=>G[s].hand.length<=2?[]:null}},
  "104":{x:{onPlay:async(u,s)=>{gemReady(s);}}},
  "105":{x:{onMove:async(u,s,dest)=>{const c=hereUnits(u).filter(x=>x.owner!==s&&might(x)<might(u));if(!c.length)return;const t=await chooseUnit(s,{prompt:"Imposing Challenger : tu peux déplacer une unité ennemie plus faible d'ici vers un autre champ.",filter:x=>c.includes(x),optional:true,ai:cc=>strongestOf(cc)});if(!t)return;
      const b=await chooseBF(s,{prompt:"Vers quel autre champ de bataille ?",filter:i=>i!==bfOf(t),optional:true,ai:cc=>cc[0]});if(b!=null)await moveFx(s,t,b,"Imposing Challenger");}}},
  "106":{f:{speed:"counter"}},
  "107":{x:{run:/* q/10370 : n'importe quel champ ; vrai déplacement vers la base ; l'XP est toujours gagnée */async s=>{const u=await chooseUnit(s,{prompt:"Stare Down : choisis une unité alliée.",filter:x=>x.owner===s,ai:c=>strongestOf(c)});
  if(u){const b=await chooseBF(s,{prompt:"Stare Down : quel champ de bataille ?",filter:()=>true,ai:c=>c.slice().sort((a,b2)=>G.bfs[b2].units.filter(x=>x.owner!==s&&might(x)<might(u)).length-G.bfs[a].units.filter(x=>x.owner!==s&&might(x)<might(u)).length)[0]});
    if(b!=null){const m=might(u);for(const x of G.bfs[b].units.filter(x=>x.owner!==s&&might(x)<m))await moveFx(s,x,-1,"Stare Down",{combat:false});}}
  gainXP(s,1,"Stare Down");},aiMain:s=>{const m=strongestOf(unitsOf(s));return m&&enemyAtBF(s).some(x=>might(x)<might(m))?[]:null;}}},
  "108":{f:{mightFn:u=>G[u.owner].xpTurn?1:0}},
  "109":{x:{gact:{label:"Dépenser 3 XP, épuiser : redresser une unité",can:(g,s)=>g.ready&&xpOf(s)>=3,run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Blood Rose : redresse une unité.",filter:x=>!x.ready,ai:c=>strongestOf(c.filter(x=>x.owner===s))});if(t&&spendXP(s,3))readyU(t,s);},ai:(g,s)=>unitsOf(s).some(u=>!u.ready&&might(u)>=4)}}},
  "110":{x:{tg:[{who:"any",prompt:"Clash of Giants : 1ʳᵉ unité."},{who:"any",notSame:true,prompt:"Clash of Giants : 2ᵉ unité."}],run:async(s,T)=>{fight(T[0],T[1],"Clash of Giants");},aiMain:s=>{const m=strongestOf(unitsOf(s));const t=m&&noDeflect(unitsOf(ENEMY(s)),s).filter(x=>need(x)<=might(m)&&might(x)<need(m)).sort((a,b)=>might(b)-might(a))[0];return t?[m,t]:null;}}},
  "113":{f:{hunt:2}},
  "115":{x:{onMove:async(u,s)=>{gainXP(s,1,"Nilah");}}},
  "116":{x:{onPlay:async(u,s)=>{if(G[ENEMY(s)].score>=5){u.ready=true;gainXP(s,3,"Poppy");log("Poppy se redresse.",s);}}}},
  "117":{f:{hunt:2}},
  "118":{x:{onPlay:async(u,s)=>{const locs=[-1,...G.bfs.keys()];for(const b of locs){const L=(b<0?G[ENEMY(s)].base:G.bfs[b].units).filter(x=>x.owner!==s);if(!L.length)continue;const t=await chooseUnit(s,{prompt:`Elder Dragon : 1 dégât à une unité ennemie ${b<0?"dans sa base":"sur "+G.bfs[b].name} ?`,filter:x=>L.includes(x),optional:true,ai:c=>strongestOf(c)});if(t)spellDamage(t,1);}checkDeaths();}}},
  "119":{f:{hunt:1},x:{onAttack:async(u,s,b)=>{if(xpOf(s)<3||!enemyHere(u).length)return;if(!(await yesNo(s,"Kha'Zix","Dépenser 3 XP pour infliger sa Might à une unité ennemie ici ?",true)))return;const t=await tgtEnemyHere(u,s,"Kha'Zix",might(u,true));if(t&&spendXP(s,3)){spellDamage(t,might(u,true));checkDeaths();}}}},
  // ===== CHAOS =====
  "121":{x:{onPlay:async(u,s)=>{const p=await chooseOpt(s,{title:"Bewitching Spirit",body:"Quel joueur défausse 1 carte ?",options:[{label:"L'adversaire",value:ENEMY(s)},{label:"Moi",value:s}],ai:o=>o[0].value});await discardN(p,1,"Bewitching Spirit");}}},
  "123":{x:{onPlay:async(u,s)=>{await discardN(s,1,"Evershade Stalker");drawN(s,1,"Evershade Stalker");}}},
  "124":{x:{tg:[{who:"enemy",at:"bf",prompt:"Isolate : renvoie une unité ennemie d'un champ dans sa base."}],run:async(s,T)=>{const b=bfOf(T[0]);await moveFx(s,T[0],-1,"Isolate");if(enemyAlone(s,b))drawN(s,1,"Isolate");},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&might(t)>=3?[t]:null;}}},
  "125":{x:{run:async(s)=>{await discardN(s,1,"Lunar Boon");drawN(s,2,"Lunar Boon");},aiMain:s=>G[s].hand.length>=2&&G[s].hand.length<=4?[]:null}},
  "126":{x:{acts:[{label:"Dépenser 3 XP : Ganking pour tes unités ici",can:(u,s)=>xpOf(s)>=3,run:async(u,s)=>{if(!spendXP(s,3))return;hereUnits(u).filter(x=>x.owner===s).forEach(x=>x.tmp.gank=true);log("Megatusk : tes unités ici gagnent Ganking.",s);},ai:()=>false}]}},
  "127":{x:{onMove:async(u,s,dest)=>{if(dest>=0)gainXP(s,2,"Mister Root");}}},
  "129":{},
  "130":{x:{onPlay:async(u,s)=>{birds(ENEMY(s),1,-1,"Walking Roost");}}},
  "131":{f:{speed:"counter"}},
  "133":{x:{onPlayGear:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Blast Cone : tu peux déplacer une unité ennemie.",filter:x=>x.owner!==s,optional:true,ai:c=>strongestOf(c.filter(atBF))||null});if(t){const b=await pickMoveDest(s,t,"Blast Cone");await moveFx(s,t,b,"Blast Cone");}}}},
  "134":{rep:{e:2},x:{tg:[{who:"enemy",prompt:"Existential Dread : étourdis une unité ennemie qui attaque (déjà étourdie : renvoyée en main).",filter:u=>isAttacking(u)}],run:async(s,T)=>{const u=T[0];if(u.stun)bounce(u);else{stunBy(s,u);log(`${nm(u.k)} est étourdie.`,s);}},hyp:(s,T)=>T[0].stun?{remove:new Set([T[0].uid])}:{stun:new Set([T[0].uid])}}},
  "135":{x:{onPlay:async(u,s)=>{const e=ENEMY(s),H=G[e].hand;if(!H.length)return;if(s==="P")undoClear("la main adverse a été révélée");log(`Insightful Investigator : main révélée (${H.map(nm).join(", ")}).`,s);if(xpOf(s)<2)return;
      const i=await chooseOpt(s,{title:"Insightful Investigator",body:"Payer 2 XP pour qu'il défausse une carte (puis pioche 1) ?",options:H.map((k,i)=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0]?.value??-1});if(i==null||i<0||!spendXP(s,2))return;await discardCard(e,i,"Insightful Investigator");drawN(e,1,"Insightful Investigator");}}},
  "136":{f:{entersExhausted:true},x:{gact:{label:"Détruire, 1 énergie, épuiser : Predict 2, piocher 1, +1 XP",cost:{e:1,p:{}},can:g=>g.ready,run:async(g,s)=>{killGearRef({s,k:g.k,kind:"board",g},"Scryer's Bloom");await predict(s,2,"Scryer's Bloom");drawN(s,1,"Scryer's Bloom");gainXP(s,1,"Scryer's Bloom");},ai:(g,s)=>G[s].hand.length<=2}}},
  "137":{x:{onAttack:async(u,s,b)=>{if(!canPay(s,{e:1,p:{}},false))return;const t=await chooseUnit(s,{prompt:"Sinister Poro : payer 1 énergie pour renvoyer une unité ennemie d'ici dans sa base ?",filter:x=>x.owner!==s&&bfOf(x)===b,optional:true,ai:c=>strongestOf(c)});if(t&&await pay(s,{e:1,p:{}},false,"Sinister Poro"))await moveFx(s,t,-1,"Sinister Poro");}}},
  "138":{x:{onPlayGear:async(g,s)=>{const tags=[...new Set(unitsOf(ENEMY(s)).concat(G[ENEMY(s)].hand.filter(k=>C[k].type==="unit").map(k=>({k}))).flatMap(u=>C[u.k].tags||[]))];if(!tags.length)return;g.tag=await chooseOpt(s,{title:"The List",body:"Nomme un tag.",options:tags.map(t=>({label:t,value:t})),ai:o=>o[0].value});log(`The List : tag nommé « ${g.tag} ».`,s);},
      gact:{label:"Épuiser : −2 Might à une unité avec le tag nommé",can:g=>g.ready&&g.tag&&allUnits().some(u=>hasTagU(u,g.tag)),run:async(g,s)=>{const t=await chooseUnit(s,{prompt:`The List : −2 Might à une unité « ${g.tag} ».`,filter:u=>hasTagU(u,g.tag),ai:c=>strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){t.mods.push(-2);log(`${nm(t.k)} −2 Might.`,s);}},ai:(g,s)=>!!G.combat}}},
  "139":{x:{run:async(s,T,ctx)=>{const e=ENEMY(s);const b=ctx&&ctx.bf!=null?ctx.bf:await chooseBF(s,{prompt:"Bone Skewer : quel champ de bataille ?",filter:()=>true,ai:c=>c[0]});if(b==null)return;const H=G[e].hand;if(s==="P")undoClear("la main adverse a été révélée");log(`Bone Skewer : main révélée (${H.map(nm).join(", ")||"vide"}).`,s);
      const U=H.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit");if(!U.length)return;const i=await chooseOpt(s,{title:"Bone Skewer",body:"Choisis une unité qu'il joue sur ce champ (étourdie).",options:U.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Aucune",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,c)=>C[H[a.value]].might-C[H[c.value]].might)[0]?.value??-1});
      if(i==null||i<0)return;const k=H.splice(i,1)[0];const u=await putUnit(e,k,{where:b});stunBy(s,u);log(`Bone Skewer : ${nm(k)} est jouée sur ${G.bfs[b].name} et étourdie.`,s);},aiMain:s=>null}},
  "140":{f:{extraCost:{},extraLabel:"Dépenser 5 XP en plus : n'importe quelle unité ennemie"},x:{run:async(s,T,ctx)=>{const any=!!(ctx&&ctx.extra);const t=await chooseUnit(s,{prompt:"Conscription : prends le contrôle d'une unité ennemie sur un champ.",filter:x=>x.owner!==s&&atBF(x)&&(any||might(x)<=3),ai:c=>strongestOf(c)});if(!t)return;const L=locate(t.uid);L.arr.splice(L.arr.indexOf(t),1);t.owner=s;t.ready=false;G[s].base.push(t);log(`Conscription : ${nm(t.k)} passe définitivement sous ton contrôle et rentre dans ta base.`,s);normCtrl();},
      aiMain:s=>noDeflect(enemyAtBF(s),s).some(u=>might(u)<=3&&might(u)>=2)?[]:null}},
  "142":{f:{preCost:async(s,check)=>{if(check)return unitsOf(s).length>0;const t=await chooseUnit(s,{prompt:"Heedless Resurrection : tue une unité alliée (coût supplémentaire).",filter:x=>x.owner===s,ai:c=>weakestOf(c)});if(!t)return false;const tl=G[s].trash.length;G[s].heedless={e:C[t.k].e,p:powerCount(C[t.k].p)};kill(t);if(G[s].trash.length>tl&&G[s].trash[G[s].trash.length-1]===t.k)G[s].heedless.k=t.k,G[s].heedless.idx=G[s].trash.length-1;return true;}},
      x:{run:async(s)=>{const h=G[s].heedless||{e:0,p:0};
        // l'unité tuée pour payer ne peut pas être celle qu'on ramène (elle était encore en jeu quand la cible a été choisie)
        let held=null;if(h.k&&G[s].trash[h.idx]===h.k)held=G[s].trash.splice(h.idx,1)[0];
        let i;try{i=await chooseTrashUnit(s,k=>C[k].e<=h.e&&powerCount(C[k].p)<=h.p,"Heedless Resurrection");}finally{if(held)G[s].trash.push(held);}
        if(i==null)return;const k=G[s].trash.splice(i,1)[0];log(`Heedless Resurrection : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);}}},
  "122":{f:{extraCost:{Ch:1},extraCond:s=>!!G[s].spellTurn,extraLabel:"Payer 1 Chaos de plus : arrive prête"},x:{onPlay:async(u,s,ctx)=>{if(ctx.extra){u.ready=true;log("Crescent Guardian arrive prête.",s);}}}},
  "132":{x:{onPlay:async(u,s)=>{allUnits().filter(x=>x!==u&&might(x)<=2).forEach(x=>bounce(x));log("Angler Beast : les unités de 2 Might ou moins retournent en main.",s);}}},
  "143":{x:{onAttack:async(u,s,b)=>{khaz(u,s,b);},onDefend:async(u,s,b)=>{khaz(u,s,b);}}},
  "145":{},
  "144":{f:{noReady:true},x:{acts:[{label:"1 Chaos : aller sur un champ ennemi (si sa Might dépasse celle des ennemis là-bas)",can:(u,s)=>canPay(s,{e:0,p:{Ch:1}},false)&&G.bfs.some((b,i)=>i!==bfOf(u)&&b.units.some(x=>x.owner!==s)&&might(u)>b.units.filter(x=>x.owner!==s).reduce((n,x)=>n+might(x),0)),
      run:async(u,s)=>{const b=await chooseBF(s,{prompt:"Maduli : vers quel champ ennemi ?",filter:i=>i!==bfOf(u)&&G.bfs[i].units.some(x=>x.owner!==s)&&might(u)>G.bfs[i].units.filter(x=>x.owner!==s).reduce((n,x)=>n+might(x),0),ai:c=>c[0]});if(b==null||!(await pay(s,{e:0,p:{Ch:1}},false,"Maduli")))return;await moveFx(s,u,b,"Maduli");},ai:()=>true}]}},
  "146":{},
  "147":{f:{untargetable:true}},
  "148":{x:{onPlayGear:async(g,s)=>{const S=G[s];g.banished=S.trash.filter(k=>C[k].type==="unit");S.trash=S.trash.filter(k=>C[k].type!=="unit");log(`Cursed Sarcophagus : ${g.banished.length} unité(s) de ta défausse sont bannies avec lui.`,s);},
      gact:{label:"Épuiser : jouer une unité bannie avec lui (en payant)",can:(g,s)=>g.ready&&(g.banished||[]).some(k=>canPay(s,costOf(k,s),false)),run:async(g,s)=>{const L=g.banished.filter(k=>canPay(s,costOf(k,s),false));const k=await chooseOpt(s,{title:"Cursed Sarcophagus",body:"Quelle unité jouer ?",options:L.map(k=>({label:`${nm(k)} (${costLabel(costOf(k,s))})`,value:k})),ai:o=>o.sort((a,b)=>C[b.value].e-C[a.value].e)[0].value});
        if(!(await pay(s,costOf(k,s),false,nm(k))))return;g.banished.splice(g.banished.indexOf(k),1);log(`Cursed Sarcophagus : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);},ai:()=>true}}},
  "149":{},
  // ===== ORDER =====
  "151":{f:{entersReady:s=>lvl(s,3)}},
  "152":{x:{dk:(u,s)=>{channelN(s,1,"Black Rose Dignitary");}}},
  "153":{x:{dk:(u,s)=>{birds(s,1,-1,"Carrion Dredger");}}},
  "154":{},
  "155":{x:{tg:[{who:"friendly",prompt:"Heroic Charge : une unité alliée +1 Might."},{who:"enemy",at:"same",prompt:"Heroic Charge : étourdis une unité ennemie au même endroit."}],run:async(s,T)=>{T[0].mods.push(1);stunBy(s,T[1]);log(`${nm(T[0].k)} +1, ${nm(T[1].k)} étourdie.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:1},stun:new Set([T[1].uid])})}},
  "156":{x:{dk:(u,s,lb)=>{if(u.tmp&&u.tmp.hadPeer){drawN(s,1,"Loyal Poro");return;}/* « si je ne suis pas mort seul » : vérifié au moment de la mort, morts simultanées comprises */const L=lb>=0?G.bfs[lb].units:G[s].base;if(L.some(x=>x.owner===s))drawN(s,1,"Loyal Poro");}}},
  "157":{x:{onPlay:async(u,s)=>{gainXP(s,unitsOf(s).length,"Scrutinizing Sergeant");}}},
  "158":{x:{onPlayGear:async(g,s)=>{gainXP(s,1,"Shepherd's Heirloom");}}},
  "159":{x:{tg:[{who:"any",at:"bf",prompt:"Soul Harvest : tue une unité sur un champ avec 3 Might ou moins.",filter:u=>might(u)<=3}],run:async(s,T)=>{kill(T[0]);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)<=3));return t?[t]:null;}}},
  "160":{x:{acts:[{label:"Épuiser : 2 jetons Bird",can:u=>u.ready&&atBF(u),run:async(u,s)=>{u.ready=false;birds(s,2,-1,"Ultrasoft Poro");},ai:u=>u.ready&&atBF(u)&&!G.combat}]}},
  "161":{x:{onPlayGear:async(g,s)=>{await vision(s,"Divining Shells");},gact:{label:"Détruire, épuiser : +2 Might à une unité",speed:"action",tap:false,can:g=>g.ready&&allUnits().length>0,run:async(g,s)=>{const t=await chooseUnit(s,{prompt:"Divining Shells : +2 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&inCombat(x)))||c[0]});if(!t)return;killGearRef({s,k:g.k,kind:"board",g},"Divining Shells");t.mods.push(2);log(`${nm(t.k)} +2 Might.`,s);},ai:()=>false}}},
  "162":{f:{hunt:1},x:{acts:[{label:"Dépenser 2 XP : se buffer",can:(u,s)=>!u.buff&&xpOf(s)>=2,run:async(u,s)=>{if(spendXP(s,2))buffUnit(u,nm(u.k));},ai:(u,s)=>xpOf(s)>=4}]}},
  "163":{},
  "164":{f:{extraCost:{},extraLabel:"Dépenser 3 XP en plus : tu ne tues pas d'unité"},x:{onPlay:async(u,s,ctx)=>{for(const p of [ENEMY(s),s]){if(p===s&&ctx.extra)continue;const t=await chooseUnit(p,{prompt:"Safety Inspector : tue une de tes unités.",filter:x=>x.owner===p,ai:c=>weakestOf(c.filter(x=>x!==u))||weakestOf(c)});if(t)kill(t);}}}},
  "165":{x:{tg:[{who:"friendly",prompt:"Shadow's Call : donne Temporary à une unité alliée.",filter:u=>!u.temp}],run:async(s,T)=>{T[0].temp=true;log(`${nm(T[0].k)} devient Temporary.`,s);drawN(s,2,"Shadow's Call");},aiMain:s=>{const t=unitsOf(s).find(u=>C[u.k].token&&!u.temp);return t?[t]:null;}}},
  "166":{f:{ambush:true,preCost:async(s,check)=>{const c=unitsOf(s).filter(u=>PETS.some(t=>hasTagU(u,t)));if(check)return c.length>0;const t=await chooseUnit(s,{prompt:"Stalking Wolf : tue un Bird, Cat, Dog ou Poro allié (coût supplémentaire).",filter:x=>c.includes(x),ai:cc=>weakestOf(cc)});if(!t)return false;G[s].wolfAt=bfOf(t);kill(t);return true;}}},
  "167":{x:{onPlay:async(u,s)=>{const S=G[s];const L=S.trash.map((k,i)=>[k,i]).filter(([k])=>PETS.some(t=>hasTag(k,t)));if(!L.length)return;const i=await chooseOpt(s,{title:"Starhound",body:"Reprendre un Bird, Cat, Dog ou Poro de ta défausse.",options:L.map(([k,i])=>({label:nm(k),value:i})),ai:o=>o[0].value});const k=S.trash.splice(i,1)[0];S.hand.push(k);log(`Starhound : ${nm(k)} revient en main.`,s);}}},
  "168":{x:{run:async(s)=>{const i=await chooseTrashUnit(s,k=>C[k].e<=2&&powerCount(C[k].p)<=1,"Undying Loyalty");if(i==null)return;const k=G[s].trash.splice(i,1)[0];log(`Undying Loyalty : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);},aiMain:s=>G[s].trash.some(k=>C[k].type==="unit"&&C[k].e<=2&&C[k].e>=1)?[]:null}},
  "169":{x:{onPlay:async(u,s)=>{const e=ENEMY(s),H=G[e].hand;if(!H.length)return;if(s==="P")undoClear("la main adverse a été révélée");log(`Ashe : main révélée (${H.map(nm).join(", ")}).`,s);const i=await chooseOpt(s,{title:"Ashe",body:"Choisis la carte à bannir (elle reviendra quand il tiendra un champ).",options:H.map((k,i)=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});
      const k=H.splice(i,1)[0];(G[e].asheBan=G[e].asheBan||[]).push(k);log(`Ashe bannit ${nm(k)}.`,s);}}},
  "170":{f:{ganking:true,altCosts:s=>unitsOf(s).length?[{label:"Tuer une unité alliée en plus (coût réduit d'autant)",alt:{atakhan:true}}]:[]},x:{onAttack:async(u,s,b)=>{const e=ENEMY(s);const t=await chooseUnit(e,{prompt:"Atakhan attaque : tu dois tuer une de tes unités ici.",filter:x=>x.owner===e&&bfOf(x)===b,ai:c=>weakestOf(c)});if(t)kill(t);}}},
  "171":{f:{noCombatDmg:true}},
  "172":{x:{dk:(u,s)=>{drawN(s,G.active===s&&G.phase==="B"?2:1,"LeBlanc");}}},
  "173":{f:{preCost:async(s,check)=>{const c=unitsOf(s).filter(mighty);if(check)return c.length>0;const t=await chooseUnit(s,{prompt:"Sacrifice : tue une unité alliée Mighty (coût supplémentaire).",filter:x=>c.includes(x),ai:cc=>AIPICK&&cc.includes(AIPICK.u)?AIPICK.u:weakestOf(cc)});if(!t)return false;kill(t);return true;}},x:{run:async(s)=>{drawN(s,2,"Sacrifice");channelN(s,1,"Sacrifice");}}},
  "174":{},
  "175":{x:{tg:[{who:"friendly",prompt:"Tactical Retreat : la prochaine fois que cette unité devrait mourir ce tour-ci, elle est sauvée et rappelée."}],run:async(s,T)=>{T[0].tmp.retreat=true;log(`${nm(T[0].k)} est protégée (Tactical Retreat).`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:99}})}},
  "177":{x:{onPlay:async(u,s)=>{const miss=PETS.filter(t=>!petTags(s).includes(t));const t=await chooseOpt(s,{title:"Ivern, Friend to All",body:"Choisis le tag que gagne Ivern.",options:PETS.map(x=>({label:x,value:x})),ai:()=>miss[0]||PETS[0]});if(t){u.tag=t;log(`Ivern gagne le tag ${t}.`,s);}},onConquer:async(u,s)=>{ivernScore(u,s);},onHold:async(u,s)=>{ivernScore(u,s);}}},
  "178":{f:{tank:true,ambush:true,altCosts:s=>xpOf(s)>=3?[{label:"Dépenser 3 XP : −3 énergie",alt:{disc:3,xp:3}}]:[]}},
  "179":{x:{onMove:async(u,s,dest)=>{if(dest>=0)await lookTop(s,3,k=>C[k].type==="unit","Rift Herald");},dk:(u,s)=>{later(async()=>{const S=G[s];const L=S.hand.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit"&&canPay(s,{e:0,p:C[k].p},false));if(!L.length)return;
      const i=await chooseOpt(s,{title:"Rift Herald",body:"Jouer une unité de ta main dans ta base sans payer son énergie (tu recycles ses runes) ?",options:L.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[S.hand[b.value]].e-C[S.hand[a.value]].e)[0]?.value??-1});if(i==null||i<0)return;const k=S.hand[i];
      if(!(await pay(s,{e:0,p:C[k].p},false,nm(k))))return;S.hand.splice(i,1);log(`Rift Herald : ${nm(k)} est jouée gratuitement.`,s);await putUnit(s,k);afterPlayed(s,k);});}}},
  "180":{x:{run:async(s)=>{allUnits().forEach(u=>kill(u));log("The Ruination : toutes les unités meurent.",s);},aiMain:s=>{const v=x=>unitsOf(x).reduce((n,u)=>n+C[u.k].e,0);return v(ENEMY(s))>=v(s)+10?[]:null;}}},
  // ===== SIGNATURES =====
  "182":{x:{run:async(s)=>{const used=[];const reps=[null,{e:1,p:{}},{e:0,p:{A:1}},{e:1,p:{A:1}}];
      for(let r=0;r<4&&!G.over;r++){if(r>0){const c=reps[r];if(!canPay(s,c,true)||!(await yesNo(s,"Curtain Call",`Repeat : payer ${costLabel(c)} pour un autre effet ?`,()=>readyE(s)>=c.e+2)))break;if(!(await pay(s,c,true,"Curtain Call (Repeat)")))break;}
        const opts=[{label:"Piocher 1",value:"d"},{label:"2 dégâts à une unité sur un champ",value:"b"},{label:"3 dégâts à une unité dans une base",value:"s"},{label:"−4 Might à une unité sur un champ",value:"m"}].filter(o=>!used.includes(o.value));
        const v=await chooseOpt(s,{title:"Curtain Call",body:"Choisis un effet pas encore choisi.",options:opts,ai:o=>(o.find(x=>x.value==="b"&&bestKill(s,2))||o.find(x=>x.value==="s"&&unitsOf(ENEMY(s)).some(u=>!atBF(u)&&need(u)<=3))||o.find(x=>x.value==="d")||o[0]).value});used.push(v);
        if(v==="d")drawN(s,1,"Curtain Call");else{const at=v!=="s";const t=await chooseUnit(s,{prompt:"Curtain Call : choisis une unité.",filter:u=>at?atBF(u):!atBF(u),ai:c=>bestKill(s,v==="s"?3:2,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||c[0]});if(t){if(v==="m"){t.mods.push(-4);log(`${nm(t.k)} −4 Might.`,s);}else spellDamage(t,v==="s"?3:2);checkDeaths();}}}},aiMain:s=>[]}},
  "186":{x:{tg:[{who:"any",at:"bf",prompt:"Death from Below : tue une unité sur un champ de bataille."}],run:async(s,T)=>{const small=might(T[0])<=3;kill(T[0]);if(small){G[s].dfb=true;log("Death from Below pourra être rejoué depuis ta défausse pour 1 rune à recycler ce tour-ci.",s);}},hyp:(s,T)=>({remove:new Set([T[0].uid])}),
      aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)>=4||C[u.k].e>=4))||strongestOf(noDeflect(enemyAtBF(s),s));return t?[t]:null;}},f:{trashPlay:s=>G[s].dfb?{e:0,p:{A:1}}:null}},
  "188":{f:{eqCostFn:(s,t)=>({e:Math.max(0,3-(t?might(t):0)),p:{A:1}})},x:{eq:{onConquer:async(u,s)=>{if(G.lastExcess&&G.lastExcess.s===s&&G.lastExcess.n>=3)drawN(s,1,"Hextech Gauntlets");}}}},
  "190":{f:{speed:"counter"}},
  "192":{x:{tg:[{who:"friendly",prompt:"Alpha Strike : choisis une unité alliée."}],run:async(s,T)=>{let left=might(T[0]);let kills=0;while(left>0){const t=await chooseUnit(s,{prompt:`Alpha Strike : répartis les dégâts (${left} restants) sur des unités ennemies sur des champs (Deflect : 1 rune à recycler par unité qui l'a).`,filter:x=>x.owner!==s&&atBF(x)&&(!deflectN(x)||canPay(s,{e:0,p:{A:deflectN(x)}},false)),optional:true,ai:c=>c.filter(x=>need(x)<=left).sort((a,b)=>might(b)-might(a))[0]||strongestOf(c)});if(!t)break;if(deflectN(t)){if(!(await pay(s,{e:0,p:{A:deflectN(t)}},false,`Deflect (${nm(t.k)})`)))break;log(`Deflect : ${deflectN(t)} rune(s) recyclée(s) pour choisir ${nm(t.k)}.`,s);}
      const n=s==="O"||isRemote(s)?Math.min(left,need(t)):await chooseOpt(s,{title:"Alpha Strike",body:`Combien de dégâts sur ${nm(t.k)} ?`,options:[...Array(left).keys()].map(i=>({label:String(i+1),value:i+1})),ai:o=>o[0].value});left-=n;spellDamage(t,n);if(lethal(t)){kill(t);if(!locate(t.uid))kills++;}}checkDeaths();if(kills)gainXP(s,kills,"Alpha Strike");},
      aiMain:s=>{const m=strongestOf(unitsOf(s));return m&&enemyAtBF(s).some(u=>need(u)<=might(m))?[m]:null;}}},
  "194":{f:{entersReady:()=>false,playedReady:true},x:{acts:[{label:"1 énergie + 1 rune à recycler, épuiser : étourdir un attaquant ici",speed:"action",can:(u,s)=>u.ready&&atBF(u)&&G.combat&&G.combat.b===bfOf(u)&&G.combat.att!==s&&canPay(s,{e:1,p:{A:1}},false),run:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Shadow : étourdis un attaquant ici.",filter:x=>x.owner!==s&&isAttacking(x)&&bfOf(x)===bfOf(u),ai:c=>strongestOf(c)});if(!t||!(await pay(s,{e:1,p:{A:1}},false,"Shadow")))return;u.ready=false;stunBy(s,t);log(`Shadow étourdit ${nm(t.k)}.`,s);},ai:()=>false}]}},
  "196":{f:{entersReady:()=>true,costFn:(k,s,e)=>Math.max(0,e-petTags(s).length)},x:{onAttack:async(u,s,b)=>{if(petTags(s).length<4)return;const t=await tgtEnemyHere(u,s,"Daisy!");if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "198":{x:{run:async(s)=>{const b=await chooseBF(s,{prompt:"Moonfall : choisis un champ où tu as des unités.",filter:i=>G.bfs[i].units.some(x=>x.owner===s),ai:c=>c[0]});if(b==null)return;const t=await chooseUnit(s,{prompt:"Moonfall : tu peux déplacer une unité ennemie sur ce champ.",filter:x=>x.owner!==s&&bfOf(x)!==b,optional:true,ai:c=>weakestOf(c)||null});
      if(t)await moveFx(s,t,b,"Moonfall",{combat:false});G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>x.mods.push(-2));log(`Moonfall : les ennemis sur ${G.bfs[b].name} ont −2 Might.`,s);if(!G.combat)await maybeCombat(b,s);},hyp:s=>{const p={};if(G.combat)G.bfs[G.combat.b].units.filter(x=>x.owner!==s).forEach(x=>p[x.uid]=-2);return {plus:p};}}},
  "200":{x:{tg:[{who:"any",prompt:"Mirror Image : choisis une unité à copier."}],run:async(s,T)=>{if(!locate(T[0].uid)){if(!C.rfl_blank){C.rfl_blank={name:"Reflection",type:"unit",dom:"",e:0,p:{},might:0,token:true,text:"Jeton Reflection 0 Might (la copie a échoué)."};}const u=addToken(s,"rfl_blank",-1,true);u.temp=true;log("Mirror Image : la cible n'est plus là, la Reflection reste une unité 0 Might (Temporary).",s);return;}await reflection(s,T[0],-1,{ready:true,temp:true,label:"Mirror Image"});},aiMain:s=>{const t=strongestOf(allUnits().filter(u=>!C[u.k].token));return t&&might(t)>=5?[t]:null;}}},
  "202":{x:{run:async(s)=>{const u=await chooseUnit(s,{prompt:"Void Assault : déplace une unité alliée.",filter:x=>x.owner===s,ai:c=>strongestOf(c.filter(x=>!atBF(x)))||c[0]});if(u){const b=await pickMoveDest(s,u,"Void Assault");await moveFx(s,u,b,"Void Assault",{combat:false});}
      const t=await chooseUnit(s,{prompt:"Void Assault : déplace une unité ennemie.",filter:x=>x.owner!==s,ai:c=>weakestOf(c)});if(t){const b=u&&bfOf(u)>=0?bfOf(u):await pickMoveDest(s,t,"Void Assault");await moveFx(s,t,b,"Void Assault",{combat:false});}
      const b=u?bfOf(u):-1;if(b>=0&&!G.combat)await maybeCombat(b,s);},aiMain:s=>null}},
  "204":{x:{tg:[{who:"enemy",at:"bf",prompt:"Keeper's Verdict : choisis une unité ennemie sur un champ."}],run:async(s,T)=>{const u=T[0],o=u.owner;const top=await chooseOpt(o,{title:"Keeper's Verdict",body:`${nm(u.k)} va sur le dessus ou sous ton deck ?`,options:[{label:"Dessus",value:true},{label:"Dessous",value:false}],ai:()=>true});removeUnit(u);if(!C[u.k].token){if(top)G[o].deck.unshift(u.k);else G[o].deck.push(u.k);}log(`Keeper's Verdict : ${nm(u.k)} retourne dans le deck de son propriétaire.`,s);normCtrl();},
      hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s).filter(u=>might(u)>=4));return t?[t]:null;}}},
};
function khaz(u,s,b){if(G.bfs[b].units.filter(x=>x.owner!==s).length===1){u.mods.push(2);log("Kha'Zix +2 Might (ennemi isolé).",s);gainXP(s,2,"Kha'Zix");}}
async function yuumi(u,s,b){const t=await chooseUnit(s,{prompt:"Yuumi : une autre de tes unités ici gagne +3 Might et Tank.",filter:x=>x.owner===s&&x!==u&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t){t.mods.push(3);t.tmp.tank=true;log(`${nm(t.k)} +3 Might et Tank.`,s);}}
async function ivernLook(s){const k=await lookTop(s,3,k=>C[k].type==="unit","Ivern");if(k&&PETS.some(t=>hasTag(k,t))){const t=await chooseUnit(s,{prompt:"Ivern : buffe une unité alliée.",filter:x=>x.owner===s&&!x.buff,ai:c=>strongestOf(c)});if(t)buffUnit(t,"Ivern");}}
function ivernScore(u,s){if(petTags(s).length===4&&!G.over){G[s].score++;log(`Ivern : Bird, Cat, Dog et Poro réunis, ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}
function gemReady(s){let n=0;G[s].runes.forEach(r=>{if(!r.ready&&n<2){r.ready=true;n++;}});if(n)log(`Gentle Gemdragon : ${n} rune(s) se redressent.`,s);}
async function wolfPlace(u,s){const b=G[s].wolfAt;G[s].wolfAt=null;if(b==null||b<0||atBF(u))return;if(await yesNo(s,"Stalking Wolf",`Placer Stalking Wolf sur ${G.bfs[b].name} ?`,true)){moveTo(u,b);u.moves--;log(`Stalking Wolf arrive sur ${G.bfs[b].name}.`,s);if(!G.combat)await maybeCombat(b,s);}}
UDEF["166"].x={onPlay:async(u,s)=>{await wolfPlace(u,s);}};

// ---------- Légendes Unleashed ----------
Object.assign(LEGS,{
  lillia:{id:"unl-189",name:"Lillia, Bashful Bloom",champ:"Lillia",sig:"u190",doms:["Ca","M"],text:"4 énergie, épuiser : un Sprite 3 Might prêt (Temporary). Coûte 1 énergie de moins par unité Temporary alliée.",
    act:{label:"Légende : Sprite 3 Might",cost:{e:4,p:{}},costFn:s=>({e:Math.max(0,4-unitsOf(s).filter(u=>u.temp).length),p:{}}),can:()=>true,run:s=>{sprites(s,1,-1,"Légende Lillia");},ai:s=>readyE(s)>=4}},
  pyke:{id:"unl-185",name:"Pyke, Bloodharbor Ripper",champ:"Pyke",sig:"u186",doms:["F","Ch"],text:"1 énergie, épuiser : renvoie une unité alliée d'un champ dans ta main et crée un jeton Gold épuisé.",
    act:{label:"Légende (1 énergie) : reprendre une unité + Gold",cost:{e:1,p:{}},can:s=>unitsOf(s).some(atBF),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Pyke : reprends une unité alliée d'un champ.",filter:x=>x.owner===s&&atBF(x),ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:c.find(x=>x.dmg>0)||weakestOf(c)});if(t){bounce(t);addGold(s,1,"Légende Pyke");}},ai:s=>unitsOf(s).some(u=>atBF(u)&&u.dmg>0)}},
  leblanc:{id:"unl-199",name:"LeBlanc, Deceiver",champ:"LeBlanc",sig:"u200",doms:["M","Or"],text:"Quand tu conquiers ou tiens un champ, tu peux défausser 1 carte et épuiser ta Légende : une Reflection prête arrive là, copie d'une autre unité présente (Temporary)."},
  ivern:{id:"unl-195",name:"Ivern, Green Father",champ:"Ivern",sig:"u196",doms:["Ca","Or"],text:"Quand tu conquiers ou tiens un champ, tu peux épuiser ta Légende pour le remplacer par un Brush (Bird, Cat, Dog, Poro et Ivern +1 Might là-bas). Il peut redevenir le champ d'origine quand on y marque."},
  poppy:{id:"unl-203",name:"Poppy, Keeper of the Hammer",champ:"Poppy",sig:"u204",doms:["B","Or"],text:"Quand tu tiens un champ, gagne 1 XP. Dépenser 3 XP, épuiser : pioche 1.",
    act:{label:"Légende (3 XP) : piocher 1",cost:{e:0,p:{}},can:s=>xpOf(s)>=3,run:s=>{if(spendXP(s,3))drawN(s,1,"Légende Poppy");},ai:s=>xpOf(s)>=6||G[s].hand.length<=1}},
  vi:{id:"unl-187",name:"Vi, Piltover Enforcer",champ:"Vi",sig:"u188",doms:["F","Or"],text:"Quand tu conquiers avec 3 dégâts en excès ou plus, tu peux épuiser ta Légende pour redresser une unité."},
  diana:{id:"unl-197",name:"Diana, Scorn of the Moon",champ:"Diana",sig:"u198",doms:["M","Ch"],text:"Réaction, épuiser : +1 énergie, utilisable seulement pendant un combat.",
    act:{label:"Légende : +1 énergie (combat)",reaction:true,cost:{e:0,p:{}},can:()=>!!G.combat,run:s=>{G[s].pool.e+=1;G[s].dianaE=(G[s].dianaE||0)+1;log("Légende Diana : +1 énergie pour ce combat.",s);},ai:()=>false}},
  jhin:{id:"unl-181",name:"Jhin, Virtuoso",champ:"Jhin",sig:"u182",doms:["F","M"],text:"Quand tu joues un sort en dépensant 4 énergie ou plus, tu peux le bannir. Au 4ᵉ sort banni : ils vont tous dans ta défausse, tu canalises 4 runes et tu pioches 1."},
  khazix:{id:"unl-201",name:"Kha'Zix, Voidreaver",champ:"Kha'Zix",sig:"u202",doms:["B","Ch"],text:"Quand tu gagnes un combat, gagne 1 XP. Dépenser 1 XP, épuiser : buffe une unité. Dépenser 2 XP, épuiser : renvoie une unité alliée épuisée d'un champ dans ta base.",
    act:{label:"Légende (1 XP) : buffer une unité",cost:{e:0,p:{}},can:s=>xpOf(s)>=1&&allUnits().some(u=>!u.buff),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Kha'Zix : buffe une unité.",filter:x=>!x.buff,ai:c=>strongestOf(c.filter(x=>x.owner===s))});if(t&&spendXP(s,1))buffUnit(t,"Légende Kha'Zix");},ai:s=>xpOf(s)>=2&&unitsOf(s).some(u=>!u.buff)},
    acts:[{label:"Légende (2 XP) : rappeler une unité épuisée",cost:{e:0,p:{}},can:s=>xpOf(s)>=2&&unitsOf(s).some(u=>atBF(u)&&!u.ready),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Kha'Zix : renvoie une unité alliée épuisée dans ta base.",filter:x=>x.owner===s&&atBF(x)&&!x.ready,ai:c=>c[0]});if(t&&spendXP(s,2))await moveFx(s,t,-1,"Légende Kha'Zix");},ai:()=>false}]},
  yi:{id:"unl-191",name:"Master Yi, Wuju Master",champ:"Master Yi",sig:"u192",doms:["Ca","B"],text:"Niveau 6 : tes unités ont +1 Might. Niveau 11 : tes unités arrivent prêtes."},
});
Object.assign(LEG_CHAMPS,{lillia:["u058","u082"],pyke:["pyke","u145"],leblanc:["u090","u172"],ivern:["u051","u177"],poppy:["u116","u178"],vi:["vi","u030"],diana:["u079","u149"],jhin:["u022","u089"],khazix:["u119","u143"],yi:["u059","u113"]});
LEG_CHAMPS.vex=(LEG_CHAMPS.vex||[]).concat(["u055"]);LEG_CHAMPS.rengar=(LEG_CHAMPS.rengar||[]).concat(["u024"]);
RULES.layer("legActs",{id:"unleashed:337",order:10,file:"legacy/unleashed.js",note:""},()=>function(s){const L=LEGS[legendOf(s)];const a=[];if(L&&L.act)a.push(L.act);if(L&&L.acts)a.push(...L.acts);if(G&&G.bfs.some(b=>b.key==="forge"&&b.ctrl===s))a.push(FORGE_ACT);return a;});
const actCost=(a,s)=>a.costFn?a.costFn(s):a.cost;
RULES.layer("useLegend",{id:"unleashed:339",order:30,file:"legacy/unleashed.js",note:""},()=>async function(s,i=0){
  const a=legActs(s)[i]; if(!a||!G[s].legendReady||!a.can(s)) return false;
  if(!(await pay(s,actCost(a,s),false,"Légende"))) return false;
  G[s].legendReady=false; if(s==="P"&&ST())G.st.legend++;
  await a.run(s); checkDeaths(); await flushLater(); render(); return true;
});
(function(){
  
  VIEW.layer("legendCard",{id:"unleashed:347",order:40,file:"legacy/unleashed.js",note:""},_lc=>function(s){
    let h=_lc(s).replace(/<button class="btn small" (id="legAct"|data-legi="\d+")>[^<]*<\/button>/g,"");
    if(G&&G[s]) h=h.replace(/<\/div>$/,`<span class="pill xp" title="Points d'expérience">XP ${xpOf(s)}</span></div>`);
    if(s!=="P"||!G.P.legendReady) return h;
    const btns=legActs("P").map((a,i)=>a.can("P")&&(a.reaction?reactOK():mainOK())&&canPay("P",actCost(a,"P"),false)?`<button class="btn small" ${i===0?'id="legAct"':`data-legi="${i}"`}>${a.label}</button>`:"").join("");
    return btns?h.replace(/<\/div>$/,btns+"</div>"):h;
  });
})();

// ---------- Hooks moteur (Unleashed) ----------
const protectedFrom=(u,s)=>u.owner!==s&&((u.k==="u059"&&lvl(u.owner,16))||(C[u.k].untargetable)||hereUnits(u).some(x=>x.owner===u.owner&&x.k==="u057"&&x!==u&&might(u)<might(x)));
async function brushIt(s,b){const bf=G.bfs[b];if(bf.key==="brush")return;bf.orig={key:bf.key,name:bf.name,eff:bf.eff};bf.key="brush";bf.name="Brush";bf.eff=UNL_BF_FR.brush;log(`Légende Ivern : ${bf.orig.name} devient un Brush.`,s);}
async function leblancLeg(s,b){if(!hasLeg(s,"leblanc")||!G[s].legendReady||!G[s].hand.length)return;const others=G.bfs[b].units.filter(x=>!C[x.k].token||true);if(!others.length)return;
  if(!(await yesNo(s,"Légende LeBlanc","Défausser 1 carte et épuiser ta Légende pour créer une Reflection ici ?",()=>G[s].hand.length>=3)))return;
  const t=await chooseUnit(s,{prompt:"Légende LeBlanc : quelle unité copier ?",filter:x=>bfOf(x)===b,ai:c=>strongestOf(c)});if(!t)return;await discardN(s,1,"Légende LeBlanc");G[s].legendReady=false;await reflection(s,t,b,{ready:true,temp:true,label:"Légende LeBlanc"});}
async function ivernLeg(s,b){if(!hasLeg(s,"ivern")||!G[s].legendReady||G.bfs[b].key==="brush")return;if(await yesNo(s,"Légende Ivern",`Épuiser ta Légende pour transformer ${G.bfs[b].name} en Brush ?`,()=>petTags(s).length>=2||unitsOf(s).some(u=>hasTag(u.k,"Ivern")))){G[s].legendReady=false;await brushIt(s,b);}}
async function huntXP(s,b){for(const u of G.bfs[b].units.filter(x=>x.owner===s)){const n=C[u.k].hunt||0;if(n)gainXP(s,n,`Hunt (${nm(u.k)})`);}}
let UNL_REPEAT=0;
(function(){
  const X={...XH};
  RULES.layer("XH.might",{id:"unleashed:367",order:30,file:"legacy/unleashed.js",note:""},__suivante=>(u,asAtt,m)=>{
    m=__suivante(u,asAtt,m); const s=u.owner, here=hereUnits(u), b=bfOf(u), bf=b>=0?G.bfs[b]:null;
    if(hasLeg(s,"yi")&&lvl(s,6)) m+=1;
    if(C[u.k].token) m+=unitsOf(s).filter(x=>x.k==="u077").length;
    if(u.k!=="u147") m+=2*unitsOf(s).filter(x=>x.k==="u147").length;
    if(u.k==="u154"&&asAtt&&here.some(x=>x.owner===s&&x!==u&&isAttacking(x))) m+=2;
    if(bf&&bf.key==="flamealtar"&&u.temp&&isDefending(u)) m+=1;
    if(bf&&bf.key==="waste"&&isDefending(u)&&aloneHere(u)) m-=2;
    if(bf&&bf.key==="brush"&&(PETS.some(t=>hasTagU(u,t))||hasTag(u.k,"Ivern"))) m+=1;
    return m;
  });
  RULES.layer("XH.gank",{id:"unleashed:378",order:20,file:"legacy/unleashed.js",note:""},__suivante=>u=>__suivante(u)||(u.k==="u075"&&lvl(u.owner,3))||(u.k==="u113"&&lvl(u.owner,6))||(u.k==="u108"&&G[u.owner].xpTurn));
  RULES.layer("XH.deflect",{id:"unleashed:379",order:30,file:"legacy/unleashed.js",note:""},__suivante=>u=>{let n=__suivante(u);if((u.k==="u047"&&lvl(u.owner,3))||(u.k==="u113"&&lvl(u.owner,6)))n=Math.max(n,1);if(atBF(u))n+=hereUnits(u).filter(x=>x.owner===u.owner&&x!==u&&x.k==="u041").length;return n;}); // Allay : les Deflect s'additionnent (RiftJudge q/10216, q/11343)
  RULES.layer("XH.tank",{id:"unleashed:380",order:10,file:"legacy/unleashed.js",note:""},__suivante=>u=>__suivante(u)||(C[u.k].token&&unitsOf(u.owner).some(x=>x.k==="u058")));
  RULES.layer("XH.entersReady",{id:"unleashed:381",order:30,file:"legacy/unleashed.js",note:""},__suivante=>(s,u)=>__suivante(s,u)||(hasLeg(s,"yi")&&lvl(s,11)));
  RULES.layer("XH.cost",{id:"unleashed:382",order:30,file:"legacy/unleashed.js",note:""},__suivante=>(k,s,e)=>{e=__suivante(k,s,e);if(G[s].helia&&C[k].type==="unit"&&!C[k].token)e+=1;return e;});
  RULES.layer("XH.unitPlayed",{id:"unleashed:383",order:20,file:"legacy/unleashed.js",note:""},__suivante=>async(u,s)=>{await __suivante(u,s);
    if(G[s].nami){G[s].nami=false;u.ready=true;buffUnit(u,"Nami");log(`Nami : ${nm(u.k)} arrive prête et buffée.`,s);}
    if(C[u.k].playedReady&&atBF(u)){u.ready=true;}
    for(const g of gearOf(s).filter(x=>x.k==="u109")) if(await payMaybe(s,{e:1,p:{}},"Blood Rose","Payer 1 énergie pour gagner 1 XP ?",()=>readyE(s)>=3)) gainXP(s,1,"Blood Rose");
    if(hasTag(u.k,"Dragon")) unitsOf(s).filter(x=>x.k==="u104"&&x!==u).forEach(()=>gemReady(s));
    const b=bfOf(u); if(b>=0&&G.bfs[b].key==="idols"&&await payMaybe(s,{e:1,p:{}},"Valley of Idols",`Payer 1 énergie pour buffer ${nm(u.k)} ?`,true)) buffUnit(u,"Valley of Idols");
    if(G.combat){const g=gearOf(s).find(x=>x.k==="u011"&&x.ready);if(g&&await yesNo(s,"Fresh Beans","Épuiser Fresh Beans pour piocher 1 ?",true)){g.ready=false;drawN(s,1,"Fresh Beans");}}
  });
  RULES.layer("XH.played",{id:"unleashed:391",order:40,file:"legacy/unleashed.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);const c=C[k];
    if(G.abandon&&G.abandon.k===k&&G.abandon.s===s){const T=G[s].trash,i=T.lastIndexOf(k);if(i>=0){T.splice(i,1);G[s].hand.push(k);log(`Abandon : ${nm(k)} retourne dans la main de ${SAY(s,"son propriétaire (toi)","l'adversaire")}.`,s);}G.abandon=null;}
    if(c.type!=="spell") return;
    G[s].spellTurn=true; const big=(G[s].lastSpellE||0)>=4; G[s].lastSpellE=0; if(big) G[s].big4=true;
    unitsOf(s).filter(u=>u.k==="u149").forEach(u=>{u.mods.push(2);log("Diana +2 Might.",s);});
    if(big) unitsOf(s).filter(u=>u.k==="u005"&&!u.ready).forEach(u=>{u.ready=true;log("Revna se redresse.",s);});
    if(big&&G.bfs.some(b=>b.key==="library"&&b.ctrl===s)) later(()=>predict(s,1,"Forgotten Library"));
    if(big&&hasLeg(s,"jhin")&&G[s].trash.includes(k)) later(async()=>{if(!G[s].trash.includes(k))return;if(!(await yesNo(s,"Légende Jhin",`Bannir ${nm(k)} avec ta Légende ?`,true)))return;G[s].trash.splice(G[s].trash.lastIndexOf(k),1);(G[s].virt=G[s].virt||[]).push(k);log(`Légende Jhin : ${nm(k)} est banni (${G[s].virt.length}/4).`,s);
      if(G[s].virt.length>=4){G[s].trash.push(...G[s].virt);G[s].virt=[];channelN(s,4,"Légende Jhin",true);drawN(s,1,"Légende Jhin");}});
    for(const p of ["P","O"]) G.bfs.forEach((bf,i)=>{if(bf.key==="uhall"&&p===s&&bf.units.some(u=>u.owner===p)) later(async()=>{const t=await chooseUnit(p,{prompt:"Abandoned Hall : +1 Might à une de tes unités ici ?",filter:x=>x.owner===p&&bfOf(x)===i,optional:true,ai:c=>strongestOf(c)});if(t){t.mods.push(1);log(`${nm(t.k)} +1 Might.`,p);}});});
  });
  RULES.layer("XH.attack",{id:"unleashed:402",order:30,file:"legacy/unleashed.js",note:""},__suivante=>async(att,b,A,D)=>{await __suivante(att,b,A,D);
    // Diana (u079) : gérée une seule fois dans radiance.js (« Diana, Lunari »)
  });
  RULES.layer("XH.conquer",{id:"unleashed:405",order:40,file:"legacy/unleashed.js",note:""},__suivante=>async(s,b)=>{
    G.bfs[b].units.filter(x=>x.owner===s).forEach(u=>u.tmp.conq=true);
    await __suivante(s,b); await huntXP(s,b);
    const ex=G.lastExcess&&G.lastExcess.s===s?G.lastExcess.n:0;
    if(G.bfs[b].key==="trapping"&&ex>=3) birds(s,1,b,"Trapping Grounds");
    if(hasLeg(s,"vi")&&ex>=3&&G[s].legendReady){const t=await chooseUnit(s,{prompt:"Légende Vi : épuiser ta Légende pour redresser une unité ?",filter:x=>!x.ready,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner===s))||null});if(t){G[s].legendReady=false;readyU(t,s);}}
    await leblancLeg(s,b); await ivernLeg(s,b);
    if(!UNL_REPEAT&&G.bfs[b].units.some(u=>u.owner===s&&u.k==="u029")){UNL_REPEAT++;log("Red Brambleback : les effets de conquête se déclenchent une 2ᵉ fois.",s);try{await XH.conquer(s,b);}finally{UNL_REPEAT--;}}
  });
  RULES.layer("XH.hold",{id:"unleashed:414",order:30,file:"legacy/unleashed.js",note:""},__suivante=>async(s,b)=>{
    await __suivante(s,b); await huntXP(s,b); const bf=G.bfs[b];
    if(!UNL_REPEAT){
      if(hasLeg(s,"poppy")) gainXP(s,1,"Légende Poppy");
      const e=ENEMY(s);
      if((G[s].asheBan||[]).length){G[s].hand.push(...G[s].asheBan);log(`Ashe : ${G[s].asheBan.map(nm).join(", ")} ${SAY(s,"revient dans ta main","revient dans la main adverse")}.`,s);G[s].asheBan=[];}
      if(bf.key==="recital"){const t=await chooseUnit(s,{prompt:"Amateur Recital : tu peux renvoyer une unité d'un champ dans sa base.",filter:atBF,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||null});if(t)await moveFx(s,t,-1,"Amateur Recital");}
      if(bf.key==="uacademy"){G[s].portal=true;log("The Academy : ton prochain sort ce tour-ci a Repeat.",s);}
      if(bf.key==="helia"){G[s].helia=true;log("Vaults of Helia : tes unités coûtent 1 énergie de plus ce tour-ci.",s);}
    }
    await leblancLeg(s,b); await ivernLeg(s,b);
    if(!UNL_REPEAT&&bf.units.some(u=>u.owner===s&&u.k==="u087")){UNL_REPEAT++;log("Blue Sentinel : les effets de tenue se déclenchent une 2ᵉ fois.",s);try{await XH.hold(s,b);}finally{UNL_REPEAT--;}}
  });
  RULES.layer("XH.died",{id:"unleashed:427",order:30,file:"legacy/unleashed.js",note:""},__suivante=>(u,lb)=>{__suivante(u,lb); const s=u.owner, e=ENEMY(s);
    G.unitDiedTurn=true; if(G.active===s&&G.phase==="B"){G[s].diedBeginning=true;
      if(!G[s].shardUsed&&gearOf(s).some(g=>g.k==="u174")){G[s].shardUsed=true;later(async()=>{const t=await chooseUnit(e,{prompt:"Shard of Undoing : tu dois tuer une de tes unités.",filter:x=>x.owner===e,ai:c=>weakestOf(c)});if(t)kill(t);});}}
    unitsOf(s).filter(x=>x.k==="u068").forEach(x=>{x.mods.push(2);log("Spectral Centaur +2 Might.",s);});
    unitsOf(s).filter(x=>x.k==="u129").forEach(()=>gainXP(s,1,"Vicious Snapjaws"));
    if(u.tmp&&u.tmp.flourish) addGold(u.tmp.flourish,1,"Deadly Flourish");
    const pk=unitsOf(e).find(x=>x.k==="u145"&&atBF(x)&&!(x.tmp&&x.tmp.dyingNow));if(pk&&!G[e].pykeGold){G[e].pykeGold=true;addGold(e,1,"Pyke, Returned");}
    if(u.k==="crab") gainXP(s,1,"Scuttle Crab");
  });
  RULES.layer("XH.save",{id:"unleashed:436",order:20,file:"legacy/unleashed.js",note:""},__suivante=>u=>{
    if(u.tmp&&u.tmp.retreat){u.tmp.retreat=false;u.dmg=0;u.ready=false;const L=locate(u.uid);if(L&&L.bf>=0){L.arr.splice(L.arr.indexOf(u),1);G[u.owner].base.push(u);}log(`Tactical Retreat : ${nm(u.k)} est sauvée et rappelée.`,u.owner);normCtrl();return true;}
    const b=bfOf(u);
    if(G.combat&&b>=0&&G.bfs[b].key==="ualtar"){const s=u.owner,cost={e:0,p:{A:3}},plan=planPay(s,cost,false);
      if(plan&&(s!=="O"||C[u.k].e>=4)){const m=new Map();plan.exhaust.forEach(r=>m.set(r,1));plan.recycle.forEach(r=>m.set(r,2));applyPayment(s,m,plan.legend,cost,"Altar of Blood");u.dmg=0;u.ready=false;const L=locate(u.uid);L.arr.splice(L.arr.indexOf(u),1);G[s].base.push(u);log(`Altar of Blood : ${nm(u.k)} est sauvée et rappelée.`,s);normCtrl();return true;}}
    return __suivante(u);
  });
  RULES.layer("XH.beginning",{id:"unleashed:443",order:30,file:"legacy/unleashed.js",note:""},__suivante=>async s=>{
    const S=G[s];
    for(const bf of G.bfs) if(bf.key==="fortress"){bf.units.forEach(u=>spellDamage(u,1));checkDeaths();}
    const dr=G.bfs.findIndex(b=>b.key==="duskrose");
    if(dr>=0&&G.bfs[dr].units.some(u=>u.owner===s)){const t=await chooseUnit(s,{prompt:"Dusk Rose Lab : tu peux tuer une de tes unités ici pour piocher 1.",filter:x=>x.owner===s&&bfOf(x)===dr,optional:true,ai:c=>c.find(x=>x.temp||C[x.k].token)||null});if(t){kill(t);drawN(s,1,"Dusk Rose Lab");}}
    const lbB=new Set(unitsOf(s).filter(u=>u.k==="u090"&&atBF(u)).map(bfOf));
    for(const u of unitsOf(s).filter(x=>x.temp)){if(lbB.has(bfOf(u)))continue;log(`${nm(u.k)} (Temporary) meurt.`,s);kill(u);}
    for(const g of [...gearOf(s)]) if(g.temp) killGearRef({s,k:g.k,kind:"board",g},"Temporary");
    for(const u of unitsOf(s)) for(const g of [...u.gear]) if(g.temp){u.gear.splice(u.gear.indexOf(g),1);S.trash.push(g.k);log(`${nm(g.k)} (Temporary) est détruit.`,s);}
    if(S.tempFree&&S.tempFree.length){for(const k of S.tempFree){const i=S.gearFree.indexOf(k);if(i>=0){S.gearFree.splice(i,1);S.trash.push(k);log(`${nm(k)} (Temporary) est détruit.`,s);}}S.tempFree=[];}
    await __suivante(s);
    unitsOf(s).filter(u=>C[u.k].noReady).forEach(u=>u.ready=false);
    if(gearOf(s).some(g=>g.k==="u088")&&S.hand.length===4&&unitsOf(s).filter(atBF).length===4&&!G.over){G.over=true;G.winner=s;log("Gutter Palace : 4 cartes en main et 4 unités sur les champs, victoire !",s);}
  });
  RULES.layer("XH.endTurn",{id:"unleashed:457",order:40,file:"legacy/unleashed.js",note:""},__suivante=>s=>{
    for(const u of unitsOf(s)) for(const g of [...u.gear]) if(g.k==="u019"&&!(u.tmp&&u.tmp.conq)){u.gear.splice(u.gear.indexOf(g),1);G[s].gearFree.push(g.k);log(`Blighted Battleaxe se détache de ${nm(u.k)} et lui inflige 4 dégâts.`,s);spellDamage(u,4);checkDeaths();}
    __suivante(s);
    for(const x of ["P","O"]){Object.assign(G[x],{spellTurn:false,big4:false,lastSpellE:0,nami:false,helia:false,noSpells:false,xpTurn:false,diedBeginning:false,shardUsed:false,pykeGold:false,dfb:false,drawsTurn:0,zileanUsed:false});}
    G.unitDiedTurn=false;
  });
  RULES.layer("XH.fromHidden",{id:"unleashed:463",order:20,file:"legacy/unleashed.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);unitsOf(s).filter(u=>u.k==="u023").forEach(()=>later(async()=>{const t=await chooseUnit(s,{prompt:"Katarina : 2 dégâts à une unité ennemie.",filter:x=>x.owner!==s,ai:c=>bestKill(s,2,c)?.[0]||strongestOf(c)});if(t){spellDamage(t,2);checkDeaths();}}));});
  RULES.layer("XH.unitOptions",{id:"unleashed:464",order:30,file:"legacy/unleashed.js",note:""},__suivante=>(s,k,src,opts,okCost)=>{__suivante(s,k,src,opts,okCost);const c=C[k];
    if(c.extraCond&&!c.extraCond(s)) for(let i=opts.length-1;i>=0;i--) if(opts[i].label.startsWith(c.extraLabel)) opts.splice(i,1);
    if(mainOK(s)){const b=costOf(k,s);
      const arach=k==="u117"||unitsOf(s).some(u=>u.k==="u117");
      if(arach&&okCost(b,false)) G.bfs.forEach((bf,i)=>{if(bf.key!=="rockfall"&&enemyAlone(s,i)&&!bf.units.some(u=>u.owner===s)&&!opts.some(o=>o.label.includes("sur "+bf.name)))opts.push({label:`Jouer sur ${bf.name} (ennemi isolé) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
      if(k==="u147"&&okCost(b,false)) opts.push({label:`Jouer sur le Baron Pit (${costLabel(b)})`,go:()=>playCard(s,k,{...src,baron:true})});
    }});
  RULES.layer("XH.altCost",{id:"unleashed:471",order:10,file:"legacy/unleashed.js",note:""},__suivante=>async(s,k,alt)=>{if(alt.xp&&!spendXP(s,alt.xp))return false;if(alt.atakhan){const t=allUnits().find(x=>x.uid===alt.atakhan);if(!t)return false;kill(t);}return __suivante(s,k,alt);});
  RULES.layer("XH.moved",{id:"unleashed:472",order:30,file:"legacy/unleashed.js",note:""},__suivante=>async(s,moved,dest)=>{await __suivante(s,moved,dest);});
})();
// Coûts : Jhin (1 Esprit), Atakhan, XP de Poppy, Gauntlets
(function(){
  const _co=costOf;
  costOf=function(k,s,o={}){
    if(o.alt&&o.alt.jhin) return {e:0,p:{M:1}};
    const r=_co(k,s,o);
    if(o.alt&&o.alt.atakhan){const t=allUnits().find(x=>x.uid===o.alt.atakhan);if(t){r.e=Math.max(0,r.e-C[t.k].e);let n=powerCount(C[t.k].p);while(n>0&&(r.p.Or||0)>0){r.p.Or--;n--;}}}
    return r;};
   RULES.layer("equipCostOf",{id:"unleashed:482",order:10,file:"legacy/unleashed.js",note:""},_ec=>function(gk,s,t){const c=C[gk];if(c.eqCostFn)return c.eqCostFn(s,t);return _ec(gk,s);});
  // Coût de sort réellement payé (sorts à 4 énergie ou plus)
   RULES.layer("applyPayment",{id:"unleashed:484",order:20,file:"legacy/unleashed.js",note:"Coût de sort réellement payé (sorts à 4 énergie ou plus)"},_ap=>function(s,modes,useLeg,cost,label){_ap(s,modes,useLeg,cost,label);if(G.payingSpell&&G.payingSpell.s===s&&label===nm(G.payingSpell.k))G[s].lastSpellE=cost.e;});
  
  RULES.layer("playCard",{id:"unleashed:486",order:30,file:"legacy/unleashed.js",note:""},_pc=>async function(s,k,o={}){const c=C[k];
    if(c&&c.type==="spell"){if(G[s].noSpells){if(s==="P")toast("Lilting Lullaby : tu ne peux plus jouer de sort ce tour-ci.");return false;}G.payingSpell={s,k};try{return await _pc(s,k,o);}finally{G.payingSpell=null;}}
    if(c&&c.type==="unit"&&o.baron){return baronPlay(s,k,o);}
    return _pc(s,k,o);});
  
  RULES.layer("playOptionsS",{id:"unleashed:491",order:40,file:"legacy/unleashed.js",note:""},_po=>function(s,k,src){let o=_po(s,k,src);const c=C[k];
    if(c.type==="spell"&&G[s].noSpells) o=[];
    if(c.type==="gear"&&c.reactGear&&!mainOK(s)&&reactOK(s)){const b=costOf(k,s);if(canPay(s,b,false))o.push({label:`Jouer en réaction (${costLabel(b)})`,go:()=>playCard(s,k,{...src})});}
    return o;});
  // Repeat : Syndra en combat
   RULES.layer("repCostOf",{id:"unleashed:496",order:10,file:"legacy/unleashed.js",note:"Repeat : Syndra en combat"},_rc=>function(s,k,f){let c=_rc(s,k,f);if(!c&&G.combat&&unitsOf(s).some(u=>u.k==="u146"&&inCombat(u))){c={e:2,p:{Ch:1}};if(G.bfs.some(b=>b.key==="marai"&&b.ctrl===s))c.e=1;}return c;});
  // Dégâts : Lotus Trap (doublés), Smite (bannie), Elder Dragon
   RULES.layer("spellDamage",{id:"unleashed:498",order:20,file:"legacy/unleashed.js",note:"Dégâts : Lotus Trap (doublés), Smite (bannie), Elder Dragon"},_sd=>function(u,n){if(u.tmp&&u.tmp.double)n*=2;return _sd(u,n);});
  // Lotus Trap en combat : géré directement dans assign() (doublement pris en compte à l'assignation)
   RULES.layer("lethal",{id:"unleashed:500",order:10,file:"legacy/unleashed.js",note:"Lotus Trap en combat : géré directement dans assign() (doublement pris en compte à l'assignation)"},_le=>function(u){if(u.dmg>0&&!XH.immune(u)&&unitsOf(ENEMY(u.owner)).some(x=>x.k==="u118"))return true;return _le(u);});
   RULES.layer("kill",{id:"unleashed:501",order:30,file:"legacy/unleashed.js",note:""},_k=>function(u){if(u.tmp&&u.tmp.smite&&locate(u.uid)&&!(u.tmp&&u.tmp.retreat)){removeUnit(u);log(`Smite : ${nm(u.k)} est bannie au lieu de mourir.`,"S");return;}return _k(u);});
  // Jetons : Lillia (calme) et Zilean
  
  RULES.layer("addToken",{id:"unleashed:504",order:20,file:"legacy/unleashed.js",note:""},_at=>function(s,k,where=-1,ready=false){const u=_at(s,k,where,ready);
    unitsOf(s).filter(x=>x.k==="u058"&&x!==u).forEach(x=>{x.mods.push(1);});
    if(!G[s].zileanUsed&&unitsOf(s).some(x=>x.k==="u086"&&atBF(x))){G[s].zileanUsed=true;const tw=_at(s,k,where,ready);log(`Zilean : un 2ᵉ jeton ${nm(k)} arrive.`,s);Promise.resolve().then(()=>{tw.temp=u.temp;tw.mods=[...u.mods];});}
    return u;});
  // Vex (calme) : se déplace vers l'unité étourdie
   RULES.layer("stunBy",{id:"unleashed:509",order:10,file:"legacy/unleashed.js",note:"Vex (calme) : se déplace vers l'unité étourdie"},_st=>function(s,u){_st(s,u);if(u.owner!==s&&atBF(u)){const b=bfOf(u);unitsOf(s).filter(x=>x.k==="u055"&&bfOf(x)!==b).forEach(v=>later(async()=>{if(await yesNo(s,"Vex, Mocking",`Déplacer Vex sur ${G.bfs[b].name} ?`,true))await moveFx(s,v,b,"Vex");}));}});
  // Katarina : cacher une carte la redresse
   RULES.layer("hideCard",{id:"unleashed:511",order:10,file:"legacy/unleashed.js",note:"Katarina : cacher une carte la redresse"},_hc=>async function(s,k,b,idx){const r=await _hc(s,k,b,idx);if(r)unitsOf(s).filter(u=>u.k==="u023"&&!u.ready).forEach(u=>{u.ready=true;log("Katarina se redresse.",s);});return r;});
  // Ripper's Bay
   RULES.layer("bounce",{id:"unleashed:513",order:10,file:"legacy/unleashed.js",note:"Ripper's Bay"},_bo=>function(u){const b=bfOf(u);_bo(u);if(b>=0&&G.bfs[b].key==="rippers"){const p=u.owner;later(async()=>{if(await payMaybe(p,{e:1,p:{}},"Ripper's Bay","Payer 1 énergie pour canaliser 1 rune épuisée ?",true))channelN(p,1,"Ripper's Bay");});}});
  // Pioche : Frigid Jewel (2ᵉ carte du tour)
   RULES.layer("draw",{id:"unleashed:515",order:10,file:"legacy/unleashed.js",note:"Pioche : Frigid Jewel (2ᵉ carte du tour)"},_dr=>function(s,silent){const n=G[s].deck.length+G[s].trash.length;_dr(s,silent);if(!G||!G[s])return;G[s].drawsTurn=(G[s].drawsTurn||0)+1;if(G[s].drawsTurn===2)gearOf(s).filter(g=>g.k==="u074").forEach(()=>later(async()=>{const t=await chooseUnit(s,{prompt:"Frigid Jewel : +2 Might à une unité alliée.",filter:x=>x.owner===s,ai:c=>strongestOf(c.filter(atBF))||c[0]});if(t){t.mods.push(2);log(`Frigid Jewel : ${nm(t.k)} +2 Might.`,s);}}));});
  // Déplacements : Mageseeker Investigator, Baron Pit
  const _mu=moveUnits;
  moveUnits=async function(s,units,dest){
    if(dest>=0&&G.bfs[dest].key==="baronpit") units.forEach(u=>u.tmp.gank=true);
    if(dest>=0&&units.length>1&&unitsOf(ENEMY(s)).some(x=>x.k==="u163"&&bfOf(x)===dest)){const n=units.length-1;
      if(!(await payMaybe(s,{e:0,p:{A:n}},"Mageseeker Investigator",`Recycler ${n} rune(s) pour déplacer ${units.length} unités ensemble ?`,true))){units=units.slice(0,1);log("Mageseeker Investigator : une seule unité se déplace.",s);}}
    return _mu(s,units,dest);};
  // Combat : Vilemaw, victoire (Grim Resolve, Légende Kha'Zix), énergie de Diana
  
  RULES.layer("resolveCombat",{id:"unleashed:525",order:20,file:"legacy/unleashed.js",note:""},_rco=>async function(){
    const C0=G.combat; if(!C0) return _rco();
    const b=C0.b, att=C0.att, before=[...G.bfs[b].units];
    const vm=before.filter(u=>u.k==="u060");const sil=before.filter(u=>!u.stun&&vm.some(v=>v.owner!==u.owner&&might(u,u.owner===att)<might(v,v.owner===att)));sil.forEach(u=>u.stun=true);
    await _rco(); sil.forEach(u=>{u.stun=false;});
    for(const s of ["P","O"]) if(G[s].dianaE){const x=Math.min(G[s].dianaE,G[s].pool.e);G[s].pool.e-=x;G[s].dianaE=0;}
    const aA=before.filter(u=>u.owner===att&&locate(u.uid)&&bfOf(u)===b), dA=before.filter(u=>u.owner!==att&&locate(u.uid)&&bfOf(u)===b);
    const hadA=before.some(u=>u.owner===att),hadD=before.some(u=>u.owner!==att); if(!hadA||!hadD||G.over) return;
    const w=aA.length&&!dA.length?att:(dA.length&&!aA.length?ENEMY(att):null); if(!w) return;
    if(hasLeg(w,"khazix")) gainXP(w,1,"Légende Kha'Zix");
    (w===att?aA:dA).filter(u=>u.tmp&&u.tmp.grim).forEach(()=>gainXP(w,2,"Grim Resolve"));
    render();
  });
  // Score : Brush (retour au champ d'origine), Sumpworks Map
  
  RULES.layer("scoreBF",{id:"unleashed:540",order:20,file:"legacy/unleashed.js",note:""},_sb=>function(s,b,how){const before=G[s].score;_sb(s,b,how);const bf=G.bfs[b];
    if(G[s].score>before){gearOf(ENEMY(s)).filter(g=>g.k==="u085").forEach(()=>drawN(ENEMY(s),1,"Sumpworks Map"));
      if(bf.key==="brush"&&bf.orig){const o=bf.orig;later(async()=>{if(bf.key!=="brush"||bf.orig!==o)return;if(!(await yesNo(s,"Brush",`Tu as marqué ici : remplacer le Brush par ${o.name} ?`,()=>!hasLeg(s,"ivern"))))return;bf.key=o.key;bf.name=o.name;bf.eff=o.eff;bf.orig=null;log(`Le Brush redevient ${o.name}.`,s);render();});}}});
   RULES.layer("tgFilter",{id:"unleashed:543",order:30,file:"legacy/unleashed.js",note:""},_tg=>function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&!protectedFrom(u,s);});
   RULES.layer("chooseUnit",{id:"unleashed:544",order:20,file:"legacy/unleashed.js",note:""},_cu=>async function(s,o){const f=o.filter;if(o.noChoose)return _cu(s,o);return _cu(s,{...o,filter:x=>f(x)&&!(protectedFrom(x,s)&&!/tu dois|tue une de tes|choisis une de tes/i.test(o.prompt||""))});});
   RULES.layer("readyU",{id:"unleashed:545",order:10,file:"legacy/unleashed.js",note:""},_ru=>function(u,s){if(C[u.k].noReady)return;return _ru(u,s);});
})();
// Baron Nashor : ajoute le champ Baron Pit
async function baronPlay(s,k,o){
  const cost=costOf(k,s); if(!(await pay(s,cost,false,nm(k)))) return false;
  takeCard(s,k,o);
  let b=G.bfs.findIndex(x=>x.key==="baronpit");
  if(b<0){G.bfs.push({key:"baronpit",name:"Baron Pit",eff:UNL_BF_FR.baronpit,owner:null,ctrl:null,units:[],hidden:null});b=G.bfs.length-1;log("Le champ Baron Pit apparaît !","S");}
  log(`${SAY(s,"Tu joues","L'adversaire joue")} ${nm(k)} sur le Baron Pit.`,s);
  await putUnit(s,k,{where:b}); afterPlayed(s,k); checkDeaths(); await flushLater(); render();
  if(!G.combat) await maybeCombat(b,s); return true;
}
// Contres Unleashed : Abandon, Flurry of Feathers, Lilting Lullaby, Repulse
async function unlCounter(ck,caster,k,T){
  const d=ENEMY(caster), S=G[d], c=C[k], cost=costOf(ck,d);
  if(ck==="u106"){const f=T.filter(u=>u.owner===d);if(f.length!==1||!atBF(f[0]))return false;}
  if(!canPay(d,cost,true)) return false;
  const body=`L'adversaire joue <b>${nm(k)}</b>${T.length?" sur "+T.map(u=>nm(u.k)).join(" et "):""}. ${c.text||""}`, title=`Contrer avec ${nm(ck)} ?`; let y;
  if(d==="P") y=await pickOptionP(title,body,[{label:`Contrer avec ${nm(ck)}`,value:true},{label:"Laisser passer",value:false}]);
  else if(isRemote(d)) y=await chooseOpt(d,{title,body,options:[{label:"Contrer",value:true},{label:"Laisser passer",value:false}]});
  else y=T.some(u=>u.owner===d)||c.e>=4||(G.combat&&c.e>=2);
  if(!y||!(await pay(d,cost,true,nm(ck)))) return false;
  S.hand.splice(S.hand.indexOf(ck),1); S.trash.push(ck); afterPlayed(d,ck); if(d==="O")undoClear("l'adversaire a réagi");
  log(`${SAY(d,"Tu contres","L'adversaire contre")} ${nm(k)} avec ${nm(ck)} !`,d);
  if(ck==="u131"){G.abandon={s:caster,k};later(()=>predict(d,1,"Abandon"));}
  if(ck==="u190"){G[caster].noSpells=true;log(`${SAY(caster,"Tu ne peux","L'adversaire ne peut")} plus jouer de sort ce tour-ci.`,d);}
  if(d==="O") toast(`${nm(ck)} ! L'adversaire contre ${nm(k)}.`);
  return true;
}
(function(){RULES.layer("counterWindow",{id:"unleashed:574",order:30,file:"legacy/unleashed.js",note:""},_cw=>async function(caster,k,T){const d=ENEMY(caster);for(const ck of ["u131","u190","u106","u044"])if(G[d].hand.includes(ck)&&await unlCounter(ck,caster,k,T))return true;return _cw(caster,k,T);});})();
// Square Up : Repeat en défaussant 1 carte
function fixSquareUp(){const f=FX.u017;if(!f)return;const run=f.run;f.__rep=true;f.run=async(s,T,ctx)=>{await run(s,T,ctx);let i=0;while(G[s].hand.length&&i++<5){const y=await yesNo(s,"Square Up : Repeat","Défausser 1 carte pour répéter l'effet ?",()=>G[s].hand.length>=4);if(!y)break;const t=await chooseUnit(s,{prompt:"(Repeat) Square Up : Assault 4 ce tour-ci.",filter:()=>true,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&isAttacking(x)))});if(!t)break;await discardN(s,1,"Square Up");await run(s,[t],ctx);}};}
// Cartes jouables depuis la défausse (Undying Legion, Death from Below)
const trashOpts=s=>[...new Set(G[s].trash)].map(k=>({k,cost:C[k]&&C[k].trashPlay?C[k].trashPlay(s):null})).filter(o=>o.cost&&canPay(s,o.cost,C[o.k].type==="spell")&&(C[o.k].type!=="spell"||hasTargets(o.k,s,{})));
async function playFromTrash(s,k){
  const o=trashOpts(s).find(x=>x.k===k); if(!o) return false;
  let AT; if(s!=="P"&&!isRemote(s)&&C[k].type==="spell"&&FX[k]&&FX[k].tg){AT=FX[k].aiMain?FX[k].aiMain(s):null;if(!AT||!AT.length)return false;}
  if(!(await pay(s,o.cost,C[k].type==="spell",`${nm(k)} (défausse)`))) return false;
  const T=G[s].trash; T.splice(T.lastIndexOf(k),1); G[s].hand.push(k); if(k==="u186")G[s].dfb=false;
  log(`${SAY(s,"Tu joues","L'adversaire joue")} ${nm(k)} depuis la défausse.`,s);
  const r=await playCard(s,k,{from:"hand",free:true,T:AT}); if(!r){const i=G[s].hand.lastIndexOf(k);if(i>=0){G[s].hand.splice(i,1);G[s].trash.push(k);}} return r;
}
// Capacités d'unités ajoutées par un champ (Gardens of Becoming)
const extraActs=(u,s)=>{const b=bfOf(u);return b>=0&&G.bfs[b].key==="gardens"?[{label:"Gardens : épuiser, +1 XP",can:()=>u.ready,run:async()=>{u.ready=false;gainXP(s,1,"Gardens of Becoming");}}]:[];};
async function gxAct(s,uid,i){const u=allUnits().find(x=>x.uid===uid);if(!u||u.owner!==s)return;const a=extraActs(u,s)[i];if(a&&a.can()){await a.run();render();}}
(function(){
  
  VIEW.layer("unitHTML",{id:"unleashed:592",order:50,file:"legacy/unleashed.js",note:""},_uh=>function(u){let h=_uh(u);if(u.owner==="P"&&(mainOK()||reactOK())){const b=extraActs(u,"P").map((a,i)=>a.can()?`<span class="ubtn" data-gx="${u.uid}:${i}">${a.label}</span>`:"").join("");if(b)h=h.replace(/<\/div>$/,b+"</div>");}return h;});
  
  VIEW.layer("render",{id:"unleashed:594",order:80,file:"legacy/unleashed.js",note:""},_r=>function(){_r();if(!G||!G.P)return;const host=$("gearfree");if(!host)return;let el=$("trashplay");const L=mainOK()?trashOpts("P"):[];
    if(L.length){if(!el){el=document.createElement("div");el.id="trashplay";el.className="bgear";host.after(el);}el.innerHTML=`<span class="sum">Depuis ta défausse :</span> `+L.map(o=>`<button class="btn small" data-trp="${o.k}">${nm(o.k)} (${costLabel(o.cost)})</button>`).join(" ");}
    else if(el) el.remove();});
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-trp],[data-gx]");if(!t)return;e.stopPropagation();
    if(t.dataset.trp){const k=t.dataset.trp;if(NET.on&&NET.role==="guest"){guestAct({cmd:"trp",k});return;}runP(()=>playFromTrash("P",k));}
    else{const [uid,i]=t.dataset.gx.split(":").map(Number);if(NET.on&&NET.role==="guest"){guestAct({cmd:"gx",uid,i});return;}runP(()=>gxAct("P",uid,i));}},true);
   VIEW.layer("execGuestAction",{id:"unleashed:600",order:50,file:"legacy/unleashed.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="trp")return await playFromTrash("O",cmd.k);if(cmd&&cmd.cmd==="gx")return await gxAct("O",cmd.uid,cmd.i);return _ex(cmd,w);});
   RULES.layer("XH.aiTurn",{id:"unleashed:601",order:40,file:"legacy/unleashed.js",note:""},_ai=>async()=>{await _ai();const s="O";
    for(const o of trashOpts(s)){if(o.k==="u186"&&!(FX.u186.aiMain&&FX.u186.aiMain(s)))continue;await playFromTrash(s,o.k);await wait(300);}
    for(const u of unitsOf(s)) if(extraActs(u,s).length&&u.ready&&!G.combat&&bfOf(u)>=0&&G.bfs[bfOf(u)].ctrl===s) await gxAct(s,u.uid,0);
    if(hasLeg(s,"lillia")&&G[s].legendReady&&canPay(s,actCost(LEGS.lillia.act,s),false)&&actCost(LEGS.lillia.act,s).e<=readyE(s)-1) await useLegend(s,0);
  });
  // Sumpworks Map / jetons Gold de Pyke : rien à afficher de plus
})();
(function(){
   RULES.layer("XH.unitPlayed",{id:"unleashed:609",order:30,file:"legacy/unleashed.js",note:""},_up=>async(u,s)=>{if(C[u.k].tempUnit)u.temp=true;await _up(u,s);});
  RULES.layer("gearBonus",{id:"unleashed:610",order:20,file:"legacy/unleashed.js",note:""},()=>function(u){return u.gear.reduce((n,g)=>n+((C[g.k].bonus||0)+(g.k==="u039"&&lvl(u.owner,3)?1:0))*(u.k==="s068"?2:1)+(C[g.k].brutal&&g.turn===G.turnNo?2:0),0);});
})();

// ---------- Chargement ----------
(function loadUNL(){
  const RUNE={fury:"F",calm:"Ca",mind:"M",body:"B",chaos:"Ch",order:"Or"};
  const parseEq=t=>{const m=(t||"").match(/\[Equip\]\s*—?\s*(.*?)\s*\(/);if(!m)return null;const x=m[1];const c={e:0,p:{}};
    const e=x.match(/(\d+)\s*energy/);if(e)c.e=+e[1];x.replace(/(\d+)\s*(fury|calm|mind|body|chaos|order)\s*rune/g,(z,n,d)=>{c.p[RUNE[d]]=(c.p[RUNE[d]]||0)+(+n);});
    const a=x.match(/(\d+)\s*rune of any type/);if(a)c.p.A=+a[1];return c;};
  const D=x=>x.map(d=>DOMKEY[d[0].toUpperCase()+d.slice(1)]).filter(Boolean);
  for(const [id,d] of Object.entries(UDATA)){
    if(UNL_BANNED.has(id)||d.t==="legend"||d.t==="bf") continue;
    if(UNL_EXISTING[id]){const k=UNL_EXISTING[id];if(C[k]){Object.assign(C[k],{set:"unl",num:id,tags:d.tags,sup:C[k].sup||d.sup});if(!IMG[k])IMG[k]=d.img;}continue;}
    const def=UDEF[id]; if(!def) continue;
    const key="u"+id, T=d.txt||"";
    const doms=D(d.d), dom=doms[0]||"A", type=d.t;
    const pw=d.p?(doms.length>1?{A:d.p}:{[dom]:d.p}):{};
    const c={name:d.n,type,dom,doms,e:d.e||0,p:pw,text:T,tags:d.tags,set:"unl",num:id,sup:d.sup,hidden:/\[Hidden\]/.test(T)};
    if(type==="unit") c.might=d.m!=null?d.m:0;
    if(type==="spell") c.speed=/^\[Hidden\][^\[]*\[Reaction\]|^\[Reaction\]/.test(T)?"reaction":/^\[Hidden\][^\[]*\[Action\]|^\[Action\]/.test(T)?"action":"normal";
    const kw=re=>{const m=T.match(re);return m?(m[1]?+m[1]:1):0;};
    if(type==="unit"){
      if(/\[Accelerate\]/.test(T)) c.acc=dom;
      if(kw(/\[Deflect ?(\d)?\]/)){c.deflect=true;c.deflectN=kw(/\[Deflect ?(\d)?\]/);}
      if(/\[Tank\]/.test(T)) c.tank=true;
      if(kw(/\[Shield ?(\d)?\]/)) c.shield=kw(/\[Shield ?(\d)?\]/);
      if(kw(/\[Assault ?(\d)?\]/)) c.assaultKw=kw(/\[Assault ?(\d)?\]/);
      if(/\[Ganking\]/.test(T)) c.ganking=true;
      if(/\[Ambush\]/.test(T)) c.ambush=true;
      if(/\[Backline\]/.test(T)) c.backline=true;
      if(/^\[Vision\]/.test(T)) c.vision=true;
      if(kw(/\[Hunt ?(\d)?\]/)) c.hunt=kw(/\[Hunt ?(\d)?\]/);
    }
    if(type==="gear"&&d.mb!=null){c.equip=true;c.bonus=d.mb;c.eqCost=parseEq(T)||{e:0,p:{[dom]:1}};}
    Object.assign(c,def.f||{});
    C[key]=c;
    if(def.x){FX[key]=def.x;if(def.rep)FX[key].rep=def.rep;} else if(type==="spell") FX[key]={run:async()=>{}};
    IMG[key]=d.img;
  }
  // Mots-clés mal détectés (rappels de jetons, effets conditionnels)
  const off=(k,o)=>{if(C[k])Object.assign(C[k],o);};
  off("u012",{assaultKw:0}); off("u153",{deflect:false,deflectN:0}); off("u033",{deflect:false,deflectN:0}); off("u160",{deflect:false,deflectN:0});
  off("u126",{ganking:false}); off("u108",{ganking:false}); off("u056",{tank:false}); off("u075",{ganking:false}); off("u047",{deflect:false,deflectN:0}); off("u113",{deflect:false,deflectN:0,ganking:false}); off("u058",{tank:false}); off("u084",{});
  if(C.u158){C.u158.eqCost={e:0,p:{}};C.u158.eqExtra=async(s,check)=>{if(check)return xpOf(s)>=1;return spendXP(s,1);};}
  if(C.u170) C.u170.altCosts=s=>unitsOf(s).map(u=>({label:`Tuer ${nm(u.k)} en plus (coût réduit d'autant)`,alt:{atakhan:u.uid}}));
  if(C.u140) C.u140.extraCost=undefined;
  if(C.thrill) C.thrill.p={A:1};
  fixSquareUp();
  for(const k of Object.keys(FX)) if(C[k]&&C[k].type==="spell"&&FX[k].run&&C[k].set==="unl") withRepeat(k);
  // Death from Below (q/10865) : si la cible n'est plus sur un champ de bataille à la résolution, rien ne se passe
  // (ni effet, ni Repeat, ni rejeu depuis la défausse) : vérifié AVANT la mécanique Repeat, d'où sa place ici.
  if(FX.u186){const _r=FX.u186.run;FX.u186.run=async(s,T,ctx)=>{const u=T[0];if(!u||!locate(u.uid)||!atBF(u)){log("Death from Below : la cible n'est plus sur un champ de bataille, sans effet.",s);return;}return _r(s,T,ctx);};}
  for(const k of ["lillia","pyke","leblanc","ivern","poppy","vi","diana","jhin","khazix","yi"]){const L=LEGS[k],d=UDATA[L.id.slice(4)];if(d){LEGEND_IMG[k]=d.img;if(L.sig&&C[L.sig])C[L.sig].sigOf=k;}}
  if(C.u194) C.u194.sigOf="vex"; if(C.thrill) C.thrill.sigOf="rengar";
  for(const k of ["vex","rengar"]){const id=k==="vex"?"193":"183";if(UDATA[id]&&!LEGEND_IMG[k])LEGEND_IMG[k]=UDATA[id].img;}
  for(const [k,id] of Object.entries(UNL_BF)){const d=UDATA[id];if(!d)continue;BFS[k]={name:d.n,eff:UNL_BF_FR[k]};BF_IMG[k]=d.img;}
})();
(function(){RULES.layer("killGearRef",{id:"unleashed:667",order:20,file:"legacy/unleashed.js",note:""},_kg=>function(ref,label){_kg(ref,label);if(ref.k==="u078")sprites(ref.s,1,-1,"Sprite Fountain (Deathknell)");});})();
(function(){RULES.layer("moveAny",{id:"unleashed:668",order:10,file:"legacy/unleashed.js",note:""},_ma=>async function(s,u,label){await _ma(s,u,label);if(u.owner!==s&&locate(u.uid))await enemyMoved(s,u);});})();

// Jetons Reflection créés dynamiquement chez l'hôte : les recréer côté invité
{VIEW.layer("guestApply",{id:"unleashed:671",order:10,file:"legacy/unleashed.js",note:"Jetons Reflection créés dynamiquement chez l'hôte : les recréer côté invité"},_ga=>function(t){try{(String(t).match(/"rfl_[^"]+"/g)||[]).forEach(q=>{const rk=q.slice(1,-1),k=rk.slice(4);if(!C[rk]&&C[k])reflectionOf(k);});}catch(e){}return _ga.apply(this,arguments);});}
