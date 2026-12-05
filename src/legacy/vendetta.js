// =====================================================================
// Extension Vendetta (VEN) : Empower / Disempower, Flow, Burn, jetons
// Shadow Clone et Tentacle, 9 nouvelles légendes et 10 champs.
// Aucune carte bannie dans cette extension.
// =====================================================================
const VEN_EXISTING={"043":"paws","044":"heron","099":"tornado"};
const VEN_BF={roost:"157",heisho:"158",kinkou:"159",vortex:"160",pforge:"161",psands:"162",raltar:"163",stomb:"164",stemple:"165",threshold:"166"};
const VEN_BF_FR={
  roost:"Tout joueur peut recycler 2 runes en plus pour jouer un Dragon directement sur ce champ.",
  heisho:"On ignore Deflect en payant les sorts et capacités qui choisissent quelque chose ici.",
  kinkou:"Les unités avec Tank ici ont +1 Might.",
  vortex:"Pendant un combat ici, les cartes jouées en réaction coûtent 1 rune à recycler de plus.",
  pforge:"Tant que tu contrôles ce champ, la première capacité d'équipement que tu actives chaque tour coûte 1 énergie de moins.",
  psands:"Quand tu conquiers ici, si tu contrôles 4 runes ou moins, tu peux payer 1 énergie pour piocher 1.",
  raltar:"Les coûts d'Empower de tes unités ici coûtent 1 énergie (ou 1 rune à recycler) de moins.",
  stomb:"Un sort qui choisit une ou plusieurs de tes unités ici coûte 1 rune à recycler de moins.",
  stemple:"Quand tu tiens ce champ : Burn 3 (les 3 cartes du dessus de ton deck vont à la défausse).",
  threshold:"Quand un combat commence ici, l'attaquant et le défenseur gagnent chacun 1 énergie.",
};
C.vclone={name:"Shadow Clone",type:"unit",dom:"F",e:0,p:{},might:0,token:true,tags:["Shadow Clone"],text:"Jeton 0 Might. Quand il attaque, tu peux bannir une unité de ta défausse pour lui donner Assault 4 ce tour-ci."};
C.vtentacle={name:"Tentacle",type:"unit",dom:"Ch",e:0,p:{},might:1,token:true,tags:["Tentacle","Bilgewater"],text:"Jeton Tentacle 1 Might."};
const runesOf=s=>G[s].runes.length;

// ---------- Empower ----------
const isEmpU=u=>u.k==="paws"?(u.emp||0)>0:(u.pw||0)>0;
function empCount(u){return u.k==="paws"?((u.emp||0)>0?1:0):(u.pw||0);}
function isEmpAny(s){return unitsOf(s).some(isEmpU)||gearOf(s).some(g=>g.pw)||!!G[s].lpw;}
async function empowerUnit(u,s,label,{chain=true}={}){
  if(!u||!locate(u.uid)) return false;
  const max=u.k==="v134"?3:1; if(empCount(u)>=max) return false;
  if(u.k==="paws") u.emp=7; else u.pw=(u.pw||0)+1;
  log(`${label?label+" : ":""}${nm(u.k)} est Empowered${max>1?` (×${u.pw})`:""}.`,u.owner);
  const f=FX[u.k]&&FX[u.k].onEmpower; if(f) later(()=>f(u,u.owner));
  if(chain) empChain(s);
  return true;
}
function disempowerUnit(u,label){if(!isEmpU(u))return false;if(u.k==="paws")u.emp=0;else u.pw=Math.max(0,(u.pw||0)-1);log(`${label?label+" : ":""}${nm(u.k)} n'est plus Empowered.`,u.owner);return true;}
function empowerGear(g,s,label,{chain=true}={}){if(g.pw)return false;g.pw=1;log(`${label?label+" : ":""}${nm(g.k)} est Empowered.`,s);if(chain)empChain(s);return true;}
function disempowerGear(g,s,label){if(!g.pw)return false;g.pw=0;log(`${label?label+" : ":""}${nm(g.k)} n'est plus Empowered.`,s);return true;}
function empowerLegend(s,label){if(G[s].lpw)return false;G[s].lpw=1;log(`${label?label+" : ":""}${SAY(s,"ta Légende","la Légende adverse")} est Empowered.`,s);return true;}
function empChain(s){const L=legendOf(s);if((L==="mel"||L==="ambessa")&&!G[s].lpw)empowerLegend(s,`Légende ${LEGS[L].champ}`);}
function banishedOwn(s,n=1){if(hasLeg(s,"zed")&&!G[s].lpw)empowerLegend(s,"Légende Zed");}
// Choisir « quelque chose » (unité, équipement posé, Légende) à empower / disempower
async function chooseEmpTarget(s,{own=true,empowered=false,label="Empower",kinds=["unit","gear","legend"],exclude=null}={}){
  const opts=[];
  if(kinds.includes("unit")) for(const u of allUnits()) if((!own||u.owner===s)&&u!==exclude&&(empowered?isEmpU(u):empCount(u)<(u.k==="v134"?3:1))) opts.push({label:`${nm(u.k)} (${u.owner===s?"à toi":"adverse"})`,value:{kind:"unit",u}});
  if(kinds.includes("gear")) for(const p of ["P","O"]) if(!own||p===s) for(const g of gearOf(p)) if(g!==exclude&&(empowered?g.pw:!g.pw)) opts.push({label:`${nm(g.k)} (équipement ${p===s?"à toi":"adverse"})`,value:{kind:"gear",g,s:p}});
  if(kinds.includes("legend")) for(const p of ["P","O"]) if((!own||p===s)&&LEGS[legendOf(p)]&&(empowered?G[p].lpw:!G[p].lpw)) opts.push({label:`Légende ${p===s?"à toi":"adverse"}`,value:{kind:"legend",s:p}});
  if(!opts.length) return null;
  return chooseOpt(s,{title:label,body:"Choisis la cible.",options:opts.concat([{label:"Aucune",value:null}]),ai:o=>(o.find(x=>x.value&&x.value.kind==="unit"&&x.value.u.owner===s)||o[0]).value});
}
async function empowerTarget(t,s,label){if(!t)return false;if(t.kind==="unit")return empowerUnit(t.u,s,label);if(t.kind==="gear")return empowerGear(t.g,t.s,label);return empowerLegend(t.s,label);}
function disempowerTarget(t,label){if(!t)return false;if(t.kind==="unit")return disempowerUnit(t.u,label);if(t.kind==="gear")return disempowerGear(t.g,t.s,label);if(G[t.s].lpw){G[t.s].lpw=0;log(`${label} : Légende plus Empowered.`,t.s);return true;}return false;}
// Coût d'Empower d'une unité (Risen Altar : 1 de moins)
function empCostU(u,s){const c=C[u.k];let cost=typeof c.emp==="function"?c.emp(s,u):{e:c.emp.e||0,p:{...(c.emp.p||{})}};
  const b=bfOf(u);if(b>=0&&G.bfs[b].key==="raltar"&&u.owner===s){if(cost.e>0)cost.e--;else cost=reducePower(cost,1);}return cost;}

// ---------- Burn, Flow ----------
function burn(s,n,label){const S=G[s];const out=[];for(let i=0;i<n;i++){if(!S.deck.length)break;const k=S.deck.shift();S.trash.push(k);out.push(k);(S.burnOK=S.burnOK||[]).push(k);}
  if(out.length)log(`${label?label+" : ":""}Burn ${n} — ${out.map(nm).join(", ")} ${out.length>1?"vont":"va"} à la défausse.`,s);return out;}
function flowCost(s,k){const c=C[k];let f=c.flow?{e:c.flow.e||0,p:{...(c.flow.p||{})}}:null;
  if(!f&&(G[s].kflow||[]).includes(k)) f=costOf(k,s);
  if(f&&C[k].type==="spell"&&unitsOf(s).some(u=>u.k==="v098")) f.e=Math.max(1,f.e-2*unitsOf(s).filter(u=>u.k==="v098").length);
  return f;}
function clones(s,n,where=-1,label){for(let i=0;i<n;i++)addToken(s,"vclone",where);log(`${label?label+" : ":""}${n} Shadow Clone 0 Might ${where>=0?"sur "+G.bfs[where].name:SAY(s,"dans ta base","dans sa base")}.`,s);}
function tentacles(s,n,where=-1,label){for(let i=0;i<n;i++)addToken(s,"vtentacle",where);log(`${label?label+" : ":""}${n} Tentacle 1 Might ${SAY(s,"dans ta base","dans sa base")}.`,s);}
const hasDom=(k,d)=>C[k].dom===d||(C[k].doms||[]).includes(d);
const immovable=(u,s)=>u.owner!==s&&u.gear.some(g=>g.k==="v073");

// ---------- Définitions des cartes Vendetta ----------
const vEnemyHere=(u,s,label,n)=>chooseUnit(s,{prompt:`${label} : choisis une unité ennemie ici.`,filter:x=>x.owner!==s&&bfOf(x)===bfOf(u),ai:c=>n?(bestKill(s,n,c)?.[0]||strongestOf(c)):strongestOf(c)});
const VDEF={
  // ===== FURY =====
  "001":{f:{emp:(s)=>({e:runesOf(s)<=4?2:5,p:{}}),mightFn:u=>0}},
  "002":{x:{onMove:async(u,s)=>{if(u.tmp.twirl)return;u.tmp.twirl=true;const p=await chooseOpt(s,{title:"Blade Twirler",body:"Quel joueur fait Burn 1 ?",options:[{label:"L'adversaire",value:ENEMY(s)},{label:"Moi",value:s}],ai:o=>o[0].value});burn(p,1,"Blade Twirler");}}},
  "003":{f:{flow:{e:4,p:{F:1}}},x:{run:async(s)=>{const r=await chooseGear(s,x=>true,"Brittle Steel : détruire un équipement");if(r)killGearRef(r,"Brittle Steel");},aiMain:s=>allGearRefs().some(r=>r.s!==s&&!C[r.k].token)?[]:null}},
  "004":{},
  "005":{x:{onBeginning:async(u,s)=>{if(runesOf(s)<runesOf(ENEMY(s))){u.mods.push(1);log("Forsaken Baccai +1 Might.",s);}}}},
  "006":{x:{onBeginning:async(u,s)=>{if(runesOf(s)<runesOf(ENEMY(s))){u.mods.push(2);u.tmp.gank=true;log("Oasis Raider +2 Might et Ganking.",s);}}}},
  "007":{f:{empSpecial:"discard"}},
  "008":{x:{tg:[{who:"any",at:"bf",prompt:"Ruthless Strike : 3 dégâts (5 si tu défausses 1 carte) à une unité sur un champ."}],run:async(s,T)=>{let n=3;if(G[s].hand.length&&await yesNo(s,"Ruthless Strike","Défausser 1 carte pour infliger 5 dégâts au lieu de 3 ?",()=>need(T[0])>3&&need(T[0])<=5)){await discardN(s,1,"Ruthless Strike");n=5;}spellDamage(T[0],n);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],3):{},aiMain:s=>bestKill(s,3)||(G[s].hand.length>2?bestKill(s,5):null)}},
  "009":{x:{onAttack:async(u,s)=>{if(await payMaybe(s,{e:0,p:{F:1}},"Baccai Reaper","Payer 1 Furie pour Assault 2 ?",true)){u.assault+=2;log("Baccai Reaper gagne Assault 2.",s);}}}},
  "010":{x:{tg:[{who:"any",at:"bf",prompt:"Consuming Curse : dégâts à une unité sur un champ."}],run:async(s,T)=>{spellDamage(T[0],2+G[s].trash.filter(k=>k==="v010").length);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],2+G[s].trash.filter(k=>k==="v010").length):{},aiMain:s=>bestKill(s,2+G[s].trash.filter(k=>k==="v010").length)}},
  "011":{x:{eq:{onMove:async(u,s,dest)=>{if(dest>=0){u.mods.push(2);log("Pendulum Blade : +2 Might.",s);}}}}},
  "012":{f:{flow:{e:3,p:{F:1}}},x:{tg:[{who:"any",prompt:"Perfect Execution : redresse une unité (Assault 3 ce tour-ci)."}],run:async(s,T)=>{if(!T[0])return;readyU(T[0],s);T[0].assault+=3;log(`${nm(T[0].k)} se redresse avec Assault 3.`,s);},aiMain:s=>{const t=strongestOf(unitsOf(s).filter(u=>!u.ready));return t?[t]:null;}}},
  "013":{f:{entersReady:s=>G[s].trash.includes("v013")}},
  "014":{f:{emp:{e:2,p:{F:1}}}},
  "015":{f:{noCounter:true},x:{tg:[{who:"enemy",prompt:"Decree of Rage : 4 dégâts à une unité Calme ennemie.",filter:u=>hasDom(u.k,"Ca")}],run:async(s,T)=>{spellDamage(T[0],4);},hyp:(s,T)=>killHypM(T[0],4),aiMain:s=>bestKill(s,4,unitsOf(ENEMY(s)).filter(u=>hasDom(u.k,"Ca")))}},
  "016":{x:{onMove:async(u,s)=>{if(runesOf(s)<=4)drawN(s,1,"Eclipse Dragon");}}},
  "017":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Morgana : inflige à une unité les dégâts déjà marqués sur elle.",filter:x=>x.dmg>0,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||null});if(t){spellDamage(t,t.dmg);checkDeaths();}}}},
  "018":{f:{emp:{e:6,p:{F:1}}}},
  "019":{x:{onAttack:async(u,s,b)=>{if(runesOf(s)<=4){G.bfs[b].units.filter(x=>x.owner!==s).forEach(x=>spellDamage(x,2));log("Renekton : 2 dégâts à chaque ennemi ici.",s);checkDeaths();}}}},
  "020":{x:{onAttack:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Twilight Reveler : redresse une autre unité alliée.",filter:x=>x.owner===s&&x!==u&&!x.ready,optional:true,ai:c=>strongestOf(c)});if(t)readyU(t,s);}}},
  "021":{f:{emp:{e:2,p:{F:1}},mightFn:u=>isEmpU(u)?1:0},x:{onMove:async(u,s,dest,from)=>{const L=[dest,from].filter(b=>b!=null&&b>=0);if(!L.length)return;const n=isEmpU(u)?2:1;const t=await chooseUnit(s,{prompt:`Akali : ${n} dégât(s) à une unité d'un champ d'où elle vient ou où elle va.`,filter:x=>L.includes(bfOf(x))&&x!==u,optional:true,ai:c=>bestKill(s,n,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))||null});if(t){spellDamage(t,n);checkDeaths();}}}},
  "022":{x:{onPlayGear:async(g,s)=>{const S=G[s];const n=S.hand.length+S.trash.length;S.banished=(S.banished||[]).concat(S.hand,S.trash);S.hand=[];S.trash=[];log(`Endless Riches : ta main et ta défausse sont bannies (${n} cartes).`,s);if(n)banishedOwn(s,n);S.riches=true;S.burnOK=[];burn(s,7,"Endless Riches");}}},
  "023":{f:{extraCost:{},extraLabel:"Défausser 1 carte en plus : jeton Shadow Clone"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra||!G[s].hand.length)return;await discardN(s,1,"Zed");clones(s,1,-1,"Zed");}}},
  // ===== CALM =====
  "024":{},
  "025":{},
  "026":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Field Musicians : +3 Might à une unité ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&atBF(x)))||c.find(x=>x.owner===s)});if(t){t.mods.push(3);log(`${nm(t.k)} +3 Might.`,s);}}}},
  "027":{},
  "028":{f:{mightFn:u=>isEmpU(u)?2:0}},
  "029":{},
  "030":{f:{emp:{e:3,p:{}}}},
  "031":{f:{flow:{e:2,p:{}}},x:{tg:[{who:"friendly",prompt:"Twilight Shroud : +1 Might, ne peut plus être choisie par l'adversaire ce tour-ci."}],run:async(s,T)=>{T[0].mods.push(1);T[0].tmp.shroud=true;log(`${nm(T[0].k)} +1 Might et protégée.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:1}})}},
  "032":{f:{emp:(s)=>({e:Math.max(0,12-runesOf(s)),p:{}}),mightFn:u=>isEmpU(u)?3:0}},
  "033":{x:{onMove:async(u,s)=>{const S=G[s];const k=(await revealTop(s,1))[0];if(!k)return;if(C[k].type==="unit"){S.hand.push(k);log(`Pakaa Protector révèle ${nm(k)} et la pioche.`,s);}else{S.trash.push(k);u.mods.push(2);log(`Pakaa Protector révèle ${nm(k)} (défaussée) : +2 Might.`,s);}}}},
  "034":{x:{run:async(s,T,ctx)=>{const L=G.bfs.map((b,i)=>i).filter(i=>G.bfs[i].ctrl===s);if(!L.length)return;const b=L.length===1?L[0]:await chooseBF(s,{prompt:"Resonating Strike : quel champ que tu contrôles ?",filter:i=>L.includes(i),ai:c=>c[0]});if(b==null)return;
      const u=await chooseUnit(s,{prompt:"Resonating Strike : une de tes unités ailleurs.",filter:x=>x.owner===s&&bfOf(x)!==b,ai:c=>strongestOf(c)});if(!u)return;await moveFx(s,u,b,"Resonating Strike",{combat:false});u.mods.push(2);log(`${nm(u.k)} +2 Might.`,s);},
      hyp:s=>{const u=strongestOf(unitsOf(s).filter(x=>!inCombat(x)));return u?{add:[{owner:s,m:might(u)+2}]}:{};}}},
  "035":{x:{run:async(s)=>{const v=await chooseOpt(s,{title:"Sanction",body:"Choisis un mode.",options:[{label:"Empower une unité (disempower en fin de tour)",value:"e"},{label:"Disempower une unité Empowered (empower en fin de tour)",value:"d"}],ai:o=>allUnits().some(u=>u.owner!==s&&isEmpU(u))?"d":"e"});
      const t=await chooseUnit(s,{prompt:"Sanction : choisis une unité.",filter:u=>v==="e"?empCount(u)<(u.k==="v134"?3:1):isEmpU(u),ai:c=>v==="e"?strongestOf(c.filter(x=>x.owner===s)):strongestOf(c.filter(x=>x.owner!==s))});if(!t)return;
      if(v==="e"){if(await empowerUnit(t,s,"Sanction"))(G.eotEmp=G.eotEmp||[]).push({u:t,act:"dis"});}else{disempowerUnit(t,"Sanction");(G.eotEmp=G.eotEmp||[]).push({u:t,act:"emp"});}},hyp:()=>({})}},
  "036":{},
  "037":{x:{onPlay:async(u,s)=>{if(runesOf(s)<7)return;const r=await chooseGear(s,x=>x.s!==s,"Tomb-Raider Barbara : un équipement ennemi");if(!r)return;if(r.g&&r.g.pw)disempowerGear(r.g,r.s,"Tomb-Raider Barbara");else killGearRef(r,"Tomb-Raider Barbara");}}},
  "038":{x:{onMove:async(u,s,dest)=>{if(dest>=0){u.mods.push(2);log("Akali +2 Might.",s);}}}},
  "039":{f:{speed:"counter"}},
  "040":{x:{tg:[{who:"friendly",prompt:"Decree of Focus : une unité alliée en combat contre une unité Furie (+4).",filter:u=>inCombat(u)&&hereUnits(u).some(x=>x.owner!==u.owner&&hasDom(x.k,"F"))}],run:async(s,T)=>{T[0].mods.push(4);log(`${nm(T[0].k)} +4 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:4}})}},
  "041":{x:{onAttack:async(u,s,b)=>{const n=2*u.gear.filter(g=>C[g.k].equip).length;if(!n)return;const t=await vEnemyHere(u,s,"Riven",n);if(t){spellDamage(t,n);checkDeaths();}}}},
  "042":{x:{onHold:async(u,s)=>{if(hereUnits(u).filter(x=>x.owner===s&&x!==u).length===1)drawN(s,1,"Shen");}}},
  "045":{f:{emp:{e:4,p:{Ca:1}}}},
  "046":{f:{emp:{e:8,p:{}}},x:{onConquer:async(u,s)=>{if(isEmpU(u)&&!G.over){G[s].score++;log(`Nasus (Empowered) : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}}},
  // ===== MIND =====
  "047":{f:{emp:{e:2,p:{}},mightFn:u=>isEmpU(u)?1:0},x:{onEmpower:async(u,s)=>{await predict(s,2,"Apprentice Mage");}}},
  "048":{x:{onPlay:async(u,s)=>{drawN(s,1,"Cloud Drake");}}},
  "049":{f:{flow:{e:2,p:{}}},x:SP.draw(1,{label:"Dredge Up"})},
  "050":{f:{emp:(s)=>({e:Math.max(0,12-runesOf(s)),p:{}})}},
  "051":{f:{flow:{e:2,p:{M:1}}},x:{run:async(s)=>{mechs(s,1,-1,"Iterative Design");},aiMain:s=>[]}},
  "052":{x:{run:async(s)=>{const v=await chooseOpt(s,{title:"Mesmerize",body:"Choisis un mode.",options:[{label:"Renvoyer une unité alliée dans ta main",value:"b"},{label:"−2 Might à une unité ennemie",value:"m"}],ai:()=>"m"});
      if(v==="b"){const t=await chooseUnit(s,{prompt:"Mesmerize : renvoie une unité alliée en main.",filter:x=>x.owner===s,ai:c=>c.find(x=>lethal(x))||weakestOf(c)});if(t)bounce(t);}else{const t=await chooseUnit(s,{prompt:"Mesmerize : −2 Might à une unité ennemie.",filter:x=>x.owner!==s,ai:c=>strongestOf(c.filter(inCombat))||strongestOf(c)});if(t){t.mods.push(-2);log(`${nm(t.k)} −2 Might.`,s);}}},
      hyp:s=>{const p={};if(G.combat){const t=strongestOf(G.bfs[G.combat.b].units.filter(x=>x.owner!==s));if(t)p[t.uid]=-2;}return {plus:p};}}},
  "053":{},
  "054":{f:{empSpecial:"exhaust"},x:{gact:{label:"Disempower, 1 énergie, épuiser : piocher 1",cost:{e:1,p:{}},can:g=>g.ready&&g.pw,run:async(g,s)=>{disempowerGear(g,s,"Questionable Tome");drawN(s,1,"Questionable Tome");},ai:(g,s)=>G[s].hand.length<=3}}},
  "055":{f:{emp:{e:3,p:{}}}},
  "056":{x:{run:async(s)=>{await predict(s,5,"Clairvoyance");drawN(s,2,"Clairvoyance");},aiMain:s=>G[s].hand.length<=2?[]:null}},
  "057":{f:{emp:{e:3,p:{}}},x:{onMove:async(u,s)=>{if(isEmpU(u))drawN(s,1,"Covert Informant");}}},
  "058":{x:{onPlay:async(u,s)=>{if(gearCount(s)>=3)drawN(s,1,"Patched Porobot");}}},
  "059":{f:{costFn:(k,s,e)=>isEmpAny(s)?Math.max(0,e-2):e},x:{tg:[{who:"any",at:"bf",prompt:"Shock Blast : 4 dégâts à une unité sur un champ."}],run:async(s,T)=>{spellDamage(T[0],4);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],4):{},aiMain:s=>bestKill(s,4)}},
  "060":{x:{acts:[{label:"Défausser un équipement, 1 énergie, épuiser : 4 dégâts",can:(u,s)=>u.ready&&G[s].hand.some(k=>C[k].type==="gear")&&canPay(s,{e:1,p:{}},false),run:async(u,s)=>{const S=G[s];const i=await chooseOpt(s,{title:"Sky Cruiser",body:"Quel équipement défausser ?",options:S.hand.map((k,j)=>[k,j]).filter(([k])=>C[k].type==="gear").map(([k,j])=>({label:nm(k),value:j})),ai:o=>o[0].value});
      const t=await chooseUnit(s,{prompt:"Sky Cruiser : 4 dégâts à une unité sur un champ.",filter:atBF,ai:c=>bestKill(s,4,c.filter(x=>x.owner!==s))?.[0]||strongestOf(c.filter(x=>x.owner!==s))});if(!t||!(await pay(s,{e:1,p:{}},false,"Sky Cruiser")))return;await discardCard(s,i,"Sky Cruiser");u.ready=false;spellDamage(t,4);checkDeaths();},ai:(u,s)=>!!bestKill(s,4)}]}},
  "061":{f:{ignoreDeflect:true},x:{tg:[{who:"enemy",prompt:"Decree of Insight : −5 Might à une unité Corps ennemie.",filter:u=>hasDom(u.k,"B")}],run:async(s,T)=>{T[0].mods.push(-5);log(`${nm(T[0].k)} −5 Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:-5}})}},
  "062":{f:{entersExhausted:true},x:{gact:{label:"Épuiser : Empower un autre équipement",can:(g,s)=>g.ready&&gearOf(s).some(x=>x!==g&&!x.pw),run:async(g,s)=>{const L=gearOf(s).filter(x=>x!==g&&!x.pw);const x=L.length===1?L[0]:await chooseOpt(s,{title:"Hextech Formula",body:"Quel équipement ?",options:L.map(y=>({label:nm(y.k),value:y})),ai:o=>o[0].value});if(x)empowerGear(x,s,"Hextech Formula");},ai:()=>true}}},
  "063":{},
  "064":{f:{costFn:(k,s,e)=>Math.max(0,e-gearCount(s))}},
  "065":{x:{onConquer:async(u,s)=>{const S=G[s];if(S.pUnit&&S.pGear&&S.spellTurn&&!G.over){S.score++;log(`Swain : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}}},
  "066":{x:{tg:[{who:"any",prompt:"Temporal Breach : bannis une unité, son propriétaire la rejoue au même endroit."}],run:async(s,T)=>{const u=T[0],o=u.owner,b=bfOf(u);removeUnit(u);if(C[u.k].token){log(`Temporal Breach : ${nm(u.k)} disparaît.`,s);return;}if(o===s)banishedOwn(s);log(`Temporal Breach : ${nm(u.k)} est bannie puis rejouée.`,s);await putUnit(o,u.k,{where:b});},aiMain:s=>null}},
  "067":{},
  "068":{x:{onPlay:async(u,s)=>{await jayceReady(u,s);}}},
  "069":{f:{emp:{e:3,p:{}}},x:{onPlay:async(u,s)=>{drawN(s,1,"Mel");}}},
  // ===== BODY =====
  "070":{f:{emp:{e:3,p:{}},mightFn:u=>isEmpU(u)?2:0}},
  "071":{},
  "072":{x:{tg:[{who:"any",prompt:"Guttural Roar : +2 Might (+4 si Empowered)."}],run:async(s,T)=>{const n=isEmpU(T[0])?4:2;T[0].mods.push(n);log(`${nm(T[0].k)} +${n} Might.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:isEmpU(T[0])?4:2}})}},
  "073":{},
  "074":{f:{empSpecial:"either",mightFn:u=>isEmpU(u)?1:0}},
  "075":{f:{entersExhausted:true,empSpecial:"energyExhaust"},x:{gact:{label:"Épuiser : +1 énergie (+2 si Empowered)",speed:"reaction",can:g=>g.ready,run:async(g,s)=>{const n=g.pw?2:1;G[s].pool.e+=n;log(`Platewyrm Egg : +${n} énergie.`,s);},ai:()=>false}}},
  "076":{},
  "077":{f:{emp:{e:2,p:{}}},x:{gact:{label:"Épuiser : +2 Might à une unité (+4 si Empowered)",can:g=>g.ready&&allUnits().length>0,run:async(g,s)=>{const n=g.pw?4:2;const t=await chooseUnit(s,{prompt:`Tools of Empire : +${n} Might ce tour-ci.`,filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&atBF(x)))||c.find(x=>x.owner===s)});if(t){t.mods.push(n);log(`${nm(t.k)} +${n} Might.`,s);}},ai:(g,s)=>unitsOf(s).some(atBF)}}},
  "078":{f:{emp:{e:1,p:{A:2}},mightFn:u=>isEmpU(u)?2:0},x:{dk:(u,s)=>{if(u.pw)channelN(s,2,"Baccai Witherclaw");}}},
  "079":{f:{emp:{e:5,p:{B:1}}},x:{onAttack:async(u,s,b)=>{await dame(u,s,b);},onDefend:async(u,s,b)=>{await dame(u,s,b);}}},
  "080":{x:{onConquer:async(u,s)=>{const r=await chooseGear(s,x=>C[x.k].e<=might(u),"Noxian Demolitionist : détruire un équipement (coût ≤ sa Might) ?");if(r)killGearRef(r,"Noxian Demolitionist");}}},
  "081":{f:{flow:{e:4,p:{}}},x:SP.pump(6,{who:"any",prompt:"Onslaught : +6 Might à une unité ce tour-ci."})},
  "082":{x:{onPlay:async(u,s)=>{const d=await chooseEmpTarget(s,{own:true,empowered:true,label:"Profiteer : disempower quelque chose à toi ?"});if(!d)return;disempowerTarget(d,"Profiteer");const t=await chooseEmpTarget(s,{own:true,label:"Profiteer : empower une Légende, unité ou équipement"});await empowerTarget(t,s,"Profiteer");}}},
  "083":{x:{tg:[{who:"friendly",prompt:"Rampage : une unité alliée."},{who:"enemy",prompt:"Rampage : une unité ennemie."}],run:async(s,T)=>{if(await payMaybe(s,{e:0,p:{B:1}},"Rampage","Payer 1 Corps pour donner +2 Might à ton unité ?",true,true)){T[0].mods.push(2);log(`${nm(T[0].k)} +2 Might.`,s);}fight(T[0],T[1],"Rampage");},
      aiMain:s=>{const m=strongestOf(unitsOf(s));const t=m&&noDeflect(unitsOf(ENEMY(s)),s).filter(x=>need(x)<=might(m)&&might(x)<need(m)).sort((a,b)=>might(b)-might(a))[0];return t?[m,t]:null;}}},
  "084":{f:{emp:{e:3,p:{B:1}},mightFn:u=>isEmpU(u)?3:0}},
  "085":{x:{run:async(s)=>{const e=ENEMY(s),H=G[e].hand;if(s==="P")undoClear("la main adverse a été révélée");log(`Decree of Strength : main révélée (${H.map(nm).join(", ")||"vide"}).`,s);const L=H.map((k,i)=>[k,i]).filter(([k])=>hasDom(k,"M"));if(!L.length)return;
      const i=await chooseOpt(s,{title:"Decree of Strength",body:"Quelle carte Esprit recycler ?",options:L.map(([k,i])=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[H[b.value]].e-C[H[a.value]].e)[0].value});G[e].deck.push(H.splice(i,1)[0]);log("Decree of Strength : la carte est recyclée.",s);},aiMain:s=>G[ENEMY(s)].hand.length>=3?[]:null}},
  "086":{f:{emp:{e:0,p:{B:2}}}},
  "087":{f:{empSpecial:"exhaust"},x:{gact:{label:"Disempower, 1 énergie, épuiser : jeton Mech 3",cost:{e:1,p:{}},can:g=>g.ready&&g.pw,run:async(g,s)=>{disempowerGear(g,s,"Hextech Disc");mechs(s,1,-1,"Hextech Disc");},ai:()=>true}}},
  "088":{},
  "089":{x:{run:async(s)=>{const top=await revealTop(s,5);if(!top.length)return;const ok=top.map((k,i)=>[k,i]).filter(([k])=>C[k].type!=="spell");
      const i=ok.length?await chooseOpt(s,{title:"Wild Claw",body:`Dessus : ${top.map(nm).join(", ")}. Bannir une unité ou un équipement pour le jouer (5 énergie de moins) ?`,options:ok.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Aucun",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0]?.value??-1}):-1;
      let k=null;if(i!=null&&i>=0)k=top.splice(i,1)[0];G[s].deck.push(...top);if(!k)return;banishedOwn(s);const before=new Set(allUnits().map(u=>u.uid)),bg=new Set(gearOf(s));
      if(await playFromReveal(s,k,{discE:5,label:"Wild Claw"})){const nu=allUnits().find(u=>!before.has(u.uid)&&u.k===k);const ng=gearOf(s).find(g=>!bg.has(g));
        if((nu||ng)&&await yesNo(s,"Wild Claw",`Empower ${nm(k)} ?`,true)){if(nu)await empowerUnit(nu,s,"Wild Claw");else empowerGear(ng,s,"Wild Claw");}}},aiMain:s=>[]}},
  "090":{x:{run:async(s)=>{const keep=[];for(const p of [s,ENEMY(s)]){if(!unitsOf(p).length)continue;const t=await chooseUnit(p,{prompt:"Cataclysmic Duel : choisis l'unité que tu gardes.",filter:x=>x.owner===p,ai:c=>strongestOf(c)});if(t)keep.push(t);}allUnits().filter(u=>!keep.includes(u)).forEach(u=>kill(u));log("Cataclysmic Duel : toutes les autres unités meurent.",s);},
      aiMain:s=>{const v=x=>unitsOf(x).reduce((n,u)=>n+C[u.k].e,0)-(strongestOf(unitsOf(x))?C[strongestOf(unitsOf(x)).k].e:0);return v(ENEMY(s))>=v(s)+8?[]:null;}}},
  "091":{f:{entersReady:s=>G[s].score<5},x:{onAttack:async(u,s,b)=>{const L=G.bfs[b].units.filter(x=>x.owner!==s&&might(x)<=5);for(const t of L)if(await yesNo(s,"Corrupted Dragon",`Renvoyer ${nm(t.k)} dans sa base ?`,true))recallU(t,"Corrupted Dragon");}}},
  "092":{f:{mightFn:u=>0},x:{acts:[{label:"1 énergie : +1 Might",can:(u,s)=>canPay(s,{e:1,p:{}},false),run:/* q/11768, q/12423 : il faut PASSER de moins de 10 à 10 ou plus */async(u,s)=>{if(!(await pay(s,{e:1,p:{}},false,"Renekton")))return;const before=might(u);u.mods.push(1);log("Renekton +1 Might.",s);if(before<10&&might(u)>=10&&!isEmpU(u))await empowerUnit(u,s,"Renekton");},ai:(u,s)=>inCombat(u)&&readyE(s)>=2}]}},
  // ===== CHAOS =====
  "093":{f:{emp:{e:2,p:{}},mightFn:u=>isEmpU(u)?1:0}},
  "094":{},
  "095":{x:{onMove:async(u,s)=>{if(G[s].deck.length&&await yesNo(s,"Shadow Order Disciple","Burn 1 pour +1 Might ?",true)){burn(s,1,"Shadow Order Disciple");u.mods.push(1);}}}},
  "096":{f:{costFn:(k,s,e)=>Math.max(0,e-2*Math.max(0,G[s].trash.filter(x=>x==="v096").length-(G.__fromTrash?1:0)))/* q/11999 : jouée depuis la défausse, elle ne se compte pas (G.__fromTrash posé par lastRites, regles.js) */}},
  "097":{f:{mightFn:u=>hereUnits(u).filter(x=>x.owner===u.owner&&x!==u&&x.k==="v097").length,unlimited:true}},
  "098":{},
  "100":{f:{flow:{e:3,p:{}}},x:{run:async(s)=>{tentacles(s,2,-1,"Up from the Deep");},aiMain:s=>[]}},
  "101":{f:{extraCost:{},extraE:1,extraLabel:"Payer 1 énergie de plus : bannir une carte d'une défausse pour Assault 2"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const L=[];for(const p of ["P","O"])G[p].trash.forEach((k,i)=>L.push({p,k,i}));if(!L.length)return;
      const c=await chooseOpt(s,{title:"Gust Monk",body:"Quelle carte bannir ?",options:L.map((x,j)=>({label:`${nm(x.k)} (${x.p===s?"ta défausse":"défausse adverse"})`,value:j})),ai:o=>o[o.length-1].value});const x=L[c];G[x.p].trash.splice(x.i,1);if(x.p===s)banishedOwn(s);
      const t=await chooseUnit(s,{prompt:"Gust Monk : une unité gagne Assault 2 ce tour-ci.",filter:()=>true,ai:cc=>strongestOf(cc.filter(y=>y.owner===s))});if(t){t.assault+=2;log(`${nm(t.k)} gagne Assault 2.`,s);}}}},
  "102":{},
  "103":{x:{run:async(s)=>{for(let i=0;i<2;i++){const L=[];for(const p of ["P","O"])G[p].trash.forEach((k,j)=>{if(C[k].type==="unit")L.push({p,k,j});});if(!L.length)break;
      const c=await chooseOpt(s,{title:"Shadows of the Past",body:"Quelle unité renvoyer dans la main de son propriétaire ?",options:L.map((x,j)=>({label:`${nm(x.k)} (${x.p===s?"à toi":"adverse"})`,value:j})).concat([{label:"Stop",value:-1}]),ai:o=>o.filter(x=>x.value>=0&&L[x.value].p===s).sort((a,b)=>C[L[b.value].k].e-C[L[a.value].k].e)[0]?.value??-1});if(c==null||c<0)break;const x=L[c];G[x.p].trash.splice(x.j,1);G[x.p].hand.push(x.k);log(`Shadows of the Past : ${nm(x.k)} revient en main.`,s);}},
      aiMain:s=>G[s].trash.filter(k=>C[k].type==="unit"&&C[k].e>=3).length>=2?[]:null}},
  "104":{f:{emp:{e:2,p:{Ch:1}}},x:{onEmpower:async(u,s)=>{const i=await chooseTrashUnit(s,k=>C[k].e<=3&&powerCount(C[k].p)<=1,"Tail-Cloaked Matriarch");if(i==null)return;const k=G[s].trash.splice(i,1)[0];log(`Tail-Cloaked Matriarch : ${nm(k)} revient en jeu.`,s);await putUnitNH(s,k);}}},
  "105":{f:{flow:{e:4,p:{Ch:1}}},x:{tg:[{who:"any",prompt:"Twilight Step : déplace une unité de 3 Might ou moins.",filter:u=>might(u)<=3}],run:async(s,T)=>{const u=T[0];if(immovable(u,s))return;const b=await pickMoveDest(s,u,"Twilight Step");await moveFx(s,u,b,"Twilight Step");},aiMain:s=>null}},
  "106":{x:{tg:[{who:"any",at:"bf",prompt:"Wind and Ghosts : bannie (3 Might ou moins) ou renvoyée en main."}],run:async(s,T)=>{const u=T[0];if(might(u)<=3){removeUnit(u);log(`Wind and Ghosts : ${nm(u.k)} est bannie.`,s);if(u.owner===s)banishedOwn(s);normCtrl();}else bounce(u);},hyp:(s,T)=>({remove:new Set([T[0].uid])}),aiMain:s=>{const t=strongestOf(noDeflect(enemyAtBF(s),s));return t&&(might(t)<=3||C[t.k].e>=4)?[t]:null;}}},
  "107":{x:{run:async(s)=>{let tot=0;for(let i=0;i<6;i++){const t=await chooseUnit(s,{prompt:`Decree of Discord : renvoie une unité Ordre ennemie (total ${tot}/5).`,filter:u=>u.owner!==s&&hasDom(u.k,"Or")&&tot+might(u)<=5,optional:true,ai:c=>strongestOf(c)||null});if(!t)break;tot+=might(t);bounce(t);}},aiMain:s=>unitsOf(ENEMY(s)).some(u=>hasDom(u.k,"Or")&&might(u)<=5&&might(u)>=3)?[]:null}},
  "108":{x:{onPlayGear:async(g,s)=>{await relic(s);}}},
  "109":{f:{mightFn:u=>unitsOf(u.owner).filter(x=>C[x.k].token).length},x:{onPlay:async(u,s)=>{tentacles(s,1,-1,"Illaoi");}}},
  "110":{f:{empSpecial:"discardSpell"},x:{onEmpower:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Mel : bannis une unité ennemie (3 Might ou moins) sur un champ.",filter:x=>x.owner!==s&&atBF(x)&&might(x)<=3,ai:c=>strongestOf(c)});if(t){removeUnit(t);log(`Mel bannit ${nm(t.k)}.`,s);normCtrl();}}}},
  "111":{x:{onMove:async(u,s,dest)=>{if(dest<0)return;const v=await chooseOpt(s,{title:"Minah Swiftfoot",body:"Choisis un effet.",options:[{label:"Chaque joueur défausse 1",value:"d"},{label:"Chaque joueur pioche 1",value:"p"}],ai:()=>G[s].hand.length<=G[ENEMY(s)].hand.length?"p":"d"});
      for(const p of [s,ENEMY(s)]){if(v==="p")drawN(p,1,"Minah");else await discardN(p,1,"Minah");}}}},
  "112":{x:{onConquer:async(u,s)=>{clones(s,1,-1,"Zed");},acts:[{label:"1 énergie + 1 Chaos : échanger avec un Shadow Clone",speed:"action",can:(u,s)=>unitsOf(s).some(x=>x.k==="vclone"&&bfOf(x)!==bfOf(u))&&canPay(s,{e:1,p:{Ch:1}},false),run:async(u,s)=>{const c=await chooseUnit(s,{prompt:"Zed : quel Shadow Clone ?",filter:x=>x.owner===s&&x.k==="vclone"&&bfOf(x)!==bfOf(u),ai:cc=>cc[0]});if(!c||!(await pay(s,{e:1,p:{Ch:1}},false,"Zed")))return;const a=bfOf(u),b=bfOf(c);moveTo(u,b);moveTo(c,a);log("Zed échange de place avec son Shadow Clone.",s);if(b>=0&&!G.combat)await maybeCombat(b,s);},ai:()=>false}]}},
  "113":{x:{onPlay:async(u,s)=>{burn(s,2,"Kennen");},onConquer:async(u,s)=>{const L=[...new Set(G[s].trash.filter(k=>C[k].type==="spell"&&!C[k].flow))];if(!L.length)return;const k=await chooseOpt(s,{title:"Kennen",body:"Quel sort de ta défausse gagne Flow (égal à son coût) ce tour-ci ?",options:L.map(x=>({label:nm(x),value:x})),ai:o=>o.sort((a,b)=>C[b.value].e-C[a.value].e)[0].value});(G[s].kflow=G[s].kflow||[]).push(k);log(`Kennen : ${nm(k)} peut être joué depuis ta défausse ce tour-ci.`,s);}}},
  "114":{f:{emp:{e:6,p:{Ch:2}}},x:{onEmpower:async(u,s)=>{const e=ENEMY(s);burn(e,3,"Kharox");const L=G[e].trash.map((k,i)=>[k,i]).filter(([k])=>C[k].type==="unit");if(!L.length)return;const i=await chooseOpt(s,{title:"Kharox",body:"Jouer gratuitement une unité de sa défausse (sous ton contrôle) ?",options:L.map(([k,i])=>({label:nm(k),value:i})).concat([{label:"Non",value:-1}]),ai:o=>o.filter(x=>x.value>=0).sort((a,b)=>C[G[e].trash[b.value]].might-C[G[e].trash[a.value]].might)[0]?.value??-1});
      if(i==null||i<0)return;const k=G[e].trash.splice(i,1)[0];log(`Kharox : ${SAY(s,"tu joues","l'adversaire joue")} ${nm(k)} depuis la défausse adverse.`,s);await putUnit(s,k);}}},
  "115":{x:{onPlay:async(u,s)=>{const t=await chooseUnit(s,{prompt:"Ocean Drake : tu peux renvoyer une unité non-Dragon dans la main de son propriétaire.",filter:x=>!hasTag(x.k,"Dragon"),optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s))||null});if(t)bounce(t);}}},
  // ===== ORDER =====
  "116":{f:{flow:{e:3,p:{}}},x:{tg:[{who:"any",prompt:"Dragon Form : sa Might de base devient 5 ce tour-ci."}],run:async(s,T)=>{const u=T[0];u.mods.push(5-C[u.k].might);log(`${nm(u.k)} a une Might de base de 5 ce tour-ci.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:5-C[T[0].k].might}})}},
  "117":{},
  "118":{},
  "119":{f:{costFn:(k,s,e)=>G.bfs.some(b=>b.ctrl===s&&b.units.length===2)?Math.max(0,e-2):e,powFn:(k,s,p)=>{if(!G.bfs.some(b=>b.ctrl===s&&b.units.length===2))return p;const q={...p};if(q.Or>0)q.Or--;return q;}}},
  "120":{f:{extraCost:{Or:1},extraLabel:"Payer 1 Ordre de plus : étourdir une unité ennemie sur un champ"},x:{onPlay:async(u,s,ctx)=>{if(!ctx.extra)return;const t=await chooseUnit(s,{prompt:"Masa : étourdis une unité ennemie sur un champ.",filter:x=>x.owner!==s&&atBF(x),ai:c=>strongestOf(c)});if(t){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}}},
  "121":{},
  "122":{f:{emp:{e:2,p:{}},mightFn:u=>isEmpU(u)?1:0}},
  "123":{},
  "124":{f:{empSpecial:"kill",mightFn:u=>isEmpU(u)?2:0}},
  "125":{x:{acts:[{label:"1 Ordre : se redresser, +1 Might",can:(u,s)=>(G[s].chosenEnemy||0)>0&&!u.tmp.wolf&&canPay(s,{e:0,p:{Or:1}},false),run:async(u,s)=>{if(!(await pay(s,{e:0,p:{Or:1}},false,"Hungry Wolf")))return;u.tmp.wolf=true;readyU(u,s);u.mods.push(1);log("Hungry Wolf se redresse, +1 Might.",s);},ai:u=>!u.ready}]}},
  "126":{x:{tg:[{who:"any",prompt:"Ki Barrier : empêche les 7 prochains dégâts sur cette unité ce tour-ci."}],run:async(s,T)=>{T[0].tmp.ki=(T[0].tmp.ki||0)+7;log(`${nm(T[0].k)} est protégée (7 dégâts).`,s);},hyp:(s,T)=>T[0].owner===s?{plus:{[T[0].uid]:7}}:{}}},
  "127":{f:{flow:{e:4,p:{Or:2}}},x:{tg:[{who:"any",prompt:"Lacerate : choisis une unité (disempower, puis tuée si 3 Might ou moins)."}],run:async(s,T)=>{const u=T[0];if(isEmpU(u))disempowerUnit(u,"Lacerate");if(might(u)<=3)kill(u);},hyp:(s,T)=>might(T[0])<=3?{remove:new Set([T[0].uid])}:{},aiMain:s=>{const t=strongestOf(noDeflect(unitsOf(ENEMY(s)),s).filter(u=>might(u)-(u.pw?2:0)<=3));return t?[t]:null;}}},
  "128":{f:{emp:{e:1,p:{Or:1}}},x:{dk:(u,s)=>{if(u.pw)recruits(s,2,-1,"Noxian Emissary");}}},
  "129":{},
  "130":{f:{emp:{e:3,p:{Or:1}}}},
  "131":{x:{run:async(s)=>{const opts=[];unitsOf(ENEMY(s)).filter(u=>hasDom(u.k,"Ch")).forEach(u=>opts.push({label:nm(u.k),value:{u}}));allGearRefs().filter(r=>r.s!==s&&hasDom(r.k,"Ch")).forEach(r=>opts.push({label:`${nm(r.k)} (équipement)`,value:{r}}));if(!opts.length)return;
      const v=await chooseOpt(s,{title:"Decree of Unity",body:"Tue une unité ou un équipement Chaos ennemi.",options:opts,ai:o=>(o.filter(x=>x.value.u).sort((a,b)=>might(b.value.u)-might(a.value.u))[0]||o[0]).value});if(v.u)kill(v.u);else killGearRef(v.r,"Decree of Unity");},aiMain:s=>unitsOf(ENEMY(s)).some(u=>hasDom(u.k,"Ch")&&might(u)>=3)?[]:null}},
  "132":{x:{onPlay:async(u,s)=>{const names=[...new Set(Object.keys(C).filter(k=>C[k].type==="spell"&&C[k].set&&(G[ENEMY(s)].hand.includes(k)||C[k].set===C[u.k].set)).map(k=>C[k].name))].sort();const n=await chooseOpt(s,{title:"Fallen Feline",body:"Nomme un sort.",options:names.slice(0,40).map(x=>({label:x,value:x})),ai:o=>{const h=G[ENEMY(s)].hand.find(k=>C[k].type==="spell");return h?C[h].name:o[0].value;}});u.named=n;log(`Fallen Feline nomme « ${n} ».`,s);}}},
  "133":{f:{emp:{e:0,p:{A:2}}},x:{gact:{label:"Disempower, épuiser : donner Glowstone à un joueur",can:g=>g.ready&&g.pw,run:async(g,s)=>{const p=await chooseOpt(s,{title:"Glowstone",body:"Qui en prend le contrôle ?",options:[{label:"L'adversaire",value:ENEMY(s)},{label:"Moi",value:s}],ai:o=>o[0].value});disempowerGear(g,s,"Glowstone");if(p!==s){gearOf(s).splice(gearOf(s).indexOf(g),1);gearOf(p).push(g);log(`Glowstone passe sous le contrôle ${SAY(p,"du joueur (toi)","de l'adversaire")}.`,s);}},ai:()=>true}}},
  "134":{f:{emp:{e:3,p:{}},mightFn:u=>2*(u.pw||0)}},
  "135":{x:{onPlay:async(u,s)=>{await kennenStun(u,s);},onAttack:async(u,s)=>{await kennenStun(u,s);}},f:{mightFn:u=>hereUnits(u).some(x=>x.owner!==u.owner&&x.stun)?2:0}},
  "136":{f:{emp:{e:1,p:{Or:2}}},x:{onAttack:async(u,s,b)=>{if(!isEmpU(u))return;const t=await chooseUnit(s,{prompt:"Ambessa : tue une unité ennemie ici avec moins de Might.",filter:x=>x.owner!==s&&bfOf(x)===b&&might(x)<might(u,true),ai:c=>strongestOf(c)});if(t)kill(t);}}},
  "137":{},
  "138":{x:{onHold:async(u,s)=>{if(hereUnits(u).filter(x=>x.owner===s&&x!==u).length===1&&!G.over){G[s].score++;log(`Shen : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}}},
  // ===== SIGNATURES =====
  "140":{f:{flow:{e:3,p:{A:1}}},x:{run:async(s)=>{const t=await chooseUnit(s,{prompt:"Shuriken Flip : 2 dégâts à jusqu'à une unité ennemie sur un champ.",filter:x=>x.owner!==s&&atBF(x),optional:true,ai:c=>bestKill(s,2,c)?.[0]||strongestOf(c)||null});if(t){spellDamage(t,2);checkDeaths();}
      const u=await chooseUnit(s,{prompt:"Shuriken Flip : déplace une unité alliée.",filter:x=>x.owner===s,optional:true,ai:c=>strongestOf(c.filter(x=>!atBF(x)&&x.ready))||null});if(u){const b=await pickMoveDest(s,u,"Shuriken Flip");await moveFx(s,u,b,"Shuriken Flip");}},aiMain:s=>bestKill(s,2)?[]:null}},
  "142":{x:{tg:[{who:"any",prompt:"Dominus : double la Might d'une unité ce tour-ci."}],run:async(s,T)=>{const u=T[0];u.mods.push(might(u));u.tmp.dominus=true;log(`Dominus : ${nm(u.k)} double sa Might (${might(u)}) et peut se redresser pour 2 runes à recycler.`,s);},hyp:(s,T)=>({plus:{[T[0].uid]:might(T[0])}})}},
  "144":{f:{flow:{e:1,p:{A:2}}},x:{run:async(s)=>{burn(s,3,"Death Mark");clones(s,1,-1,"Death Mark");},aiMain:s=>[]}},
  "146":{x:{tg:[{who:"any",at:"bf",prompt:"Siphoning Strike : 4 dégâts (7 avec 7 runes ou plus)."}],run:async(s,T)=>{T[0].tmp.siphon=s;spellDamage(T[0],runesOf(s)>=7?7:4);},hyp:(s,T)=>T[0].owner!==s?killHypM(T[0],runesOf(s)>=7?7:4):{},aiMain:s=>bestKill(s,runesOf(s)>=7?7:4)}},
  "148":{f:{flow:{e:5,p:{A:2}}},x:{tg:[{who:"enemy",prompt:"Shadow Dash : déplace une unité ennemie vers un champ où tu as des unités."}],run:async(s,T)=>{const u=T[0];if(immovable(u,s))return;const b=await chooseBF(s,{prompt:"Shadow Dash : vers quel champ ?",filter:i=>G.bfs[i].units.some(x=>x.owner===s)&&i!==bfOf(u),ai:c=>c[0]});if(b==null)return;await moveFx(s,u,b,"Shadow Dash",{combat:false});
      const mine=G.bfs[b].units.filter(x=>x.owner===s);if(mine.length===2){mine.forEach(x=>x.mods.push(1));log("Shadow Dash : tes deux unités ici gagnent +1 Might.",s);}if(!G.combat)await maybeCombat(b,s);},aiMain:s=>{const t=weakestOf(noDeflect(unitsOf(ENEMY(s)),s));return t&&G.bfs.some(b=>b.units.some(x=>x.owner===s))?[t]:null;}}},
  "150":{x:{run:async(s)=>{let n=0;for(let i=0;i<4;i++){const opts=[];unitsOf(s).filter(u=>!u.ready).forEach(u=>opts.push({label:nm(u.k),value:{u}}));gearOf(s).filter(g=>!g.ready).forEach(g=>opts.push({label:`${nm(g.k)} (équipement)`,value:{g}}));if(G[s].runes.some(r=>!r.ready))opts.push({label:"Une rune",value:{r:true}});if(!opts.length)break;
      const v=await chooseOpt(s,{title:"Acceleration Gate",body:`Redresser quoi ? (${i+1}/4)`,options:opts.concat([{label:"Stop",value:null}]),ai:o=>(o.find(x=>x.value&&x.value.r)||o[0]).value});if(!v)break;if(v.u)readyU(v.u,s);else if(v.g)v.g.ready=true;else{const r=G[s].runes.find(x=>!x.ready);if(r)r.ready=true;}n++;}log(`Acceleration Gate : ${n} élément(s) redressé(s).`,s);},aiMain:s=>G[s].runes.filter(r=>!r.ready).length>=4?[]:null}},
  "152":{f:{speed:"counter"}},
  "154":{f:{flow:{e:5,p:{A:2}}},x:{tg:[{who:"friendly",prompt:"Public Execution : choisis une unité alliée."},{who:"enemy",prompt:"Public Execution : tue une unité ennemie avec moins de Might.",filter:u=>true,filterP:(u,p)=>!!p[0]&&might(u)<might(p[0])/* q/12199 */}],run:async(s,T)=>{if(might(T[1])<might(T[0]))kill(T[1]);},hyp:(s,T)=>might(T[1])<might(T[0])?{remove:new Set([T[1].uid])}:{},
      aiMain:s=>{const m=strongestOf(unitsOf(s));const t=m&&strongestOf(noDeflect(unitsOf(ENEMY(s)),s).filter(x=>might(x)<might(m)));return t?[m,t]:null;}}},
  "156":{f:{flow:{e:2,p:{A:1}}},x:{run:async(s)=>{const S=G[s];const top=await revealTop(s,3);if(!top.length)return;const i=await chooseOpt(s,{title:"Lightning Rush",body:`Dessus : ${top.map(nm).join(", ")}. Laquelle piocher ? (les autres vont à la défausse)`,options:top.map((k,i)=>({label:nm(k),value:i})),ai:o=>o.sort((a,b)=>C[top[b.value]].e-C[top[a.value]].e)[0].value});
      S.hand.push(top.splice(i,1)[0]);S.trash.push(...top);(S.burnOK=S.burnOK||[]).push(...top);log("Lightning Rush : une carte piochée, le reste à la défausse.",s);},aiMain:s=>[]}},
};
async function dame(u,s,b){if(!isEmpU(u))return;const t=await chooseUnit(s,{prompt:"Dame the Despoiler : choisis une unité ici (sa Might devient la tienne, +1).",filter:x=>bfOf(x)===b&&x!==u,ai:c=>strongestOf(c)});if(!t)return;const d=Math.max(0,might(t)-might(u));u.mods.push(d+1);log(`Dame the Despoiler monte à ${might(u)} Might.`,s);}
async function kennenStun(u,s){if(!canPay(s,{e:2,p:{}},false))return;const t=await chooseUnit(s,{prompt:"Kennen : payer 2 énergie pour étourdir une unité ?",filter:()=>true,optional:true,ai:c=>strongestOf(c.filter(x=>x.owner!==s&&inCombat(x)))||null});if(t&&await pay(s,{e:2,p:{}},false,"Kennen")){stunBy(s,t);log(`${nm(t.k)} est étourdie.`,s);}}
async function jayceReady(u,s){const opts=[];unitsOf(s).filter(x=>x!==u&&!x.ready).forEach(x=>opts.push({label:nm(x.k),value:{u:x}}));gearOf(s).filter(g=>!g.ready).forEach(g=>opts.push({label:`${nm(g.k)} (équipement)`,value:{g}}));if(G[s].runes.some(r=>!r.ready))opts.push({label:"Une rune",value:{r:true}});if(!opts.length)return;
  const v=await chooseOpt(s,{title:"Jayce, Brilliant Inventor",body:"Redresser quelque chose d'épuisé ?",options:opts.concat([{label:"Non",value:null}]),ai:o=>(o.find(x=>x.value&&x.value.r)||o[0]).value});if(!v)return;if(v.u)readyU(v.u,s);else if(v.g)v.g.ready=true;else{const r=G[s].runes.find(x=>!x.ready);r.ready=true;log("Jayce : une rune se redresse.",s);}}
async function relic(s){const b=burn(s,1,"Forgotten Relic");const k=b[0];if(k&&C[k].type==="unit"){const t=await chooseUnit(s,{prompt:`Forgotten Relic : +${C[k].might} Might à une unité alliée.`,filter:x=>x.owner===s,ai:c=>strongestOf(c.filter(atBF))||c[0]});if(t){t.mods.push(C[k].might);log(`${nm(t.k)} +${C[k].might} Might.`,s);}}}
VDEF["108"].x.onBeginningGear=true;

// ---------- Légendes Vendetta ----------
const legEmpAct=(cost)=>({label:`Empower la Légende (${costLabel(cost)})`,noExhaust:true,cost,can:s=>!G[s].lpw,run:s=>{empowerLegend(s,"Empower");},ai:s=>readyE(s)>=cost.e+2});
const actionOK=()=>mainOK()||(G.combat&&reactOK());
Object.assign(LEGS,{
  akali:{id:"ven-139",name:"Akali, Rogue Assassin",champ:"Akali",sig:"v140",doms:["F","Ca"],text:"Empower : 3 énergie + 1 rune à recycler. Action, épuiser : pendant ton tour, ramène une unité alliée d'un combat à ta base ; si la Légende est Empowered, elle se redresse.",
    act:{label:"Légende : sortir une unité du combat",reaction:true,cost:{e:0,p:{}},can:s=>!!G.combat&&G.active===s&&unitsOf(s).some(inCombat),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Akali : ramène une unité alliée du combat à ta base.",filter:x=>x.owner===s&&inCombat(x),ai:c=>c.find(lethal)||c[0]});if(!t)return;await moveFx(s,t,-1,"Légende Akali",{combat:false});if(G[s].lpw&&locate(t.uid)&&bfOf(t)<0){t.ready=true;log(`Légende Akali (Empowered) : ${nm(t.k)} se redresse.`,s);}},ai:()=>false},
    acts:[legEmpAct({e:3,p:{A:1}})]},
  renekton:{id:"ven-141",name:"Renekton, Butcher of the Sands",champ:"Renekton",sig:"v142",doms:["F","B"],text:"Réaction, 2 runes à recycler, épuiser : +2 énergie, utilisable seulement pour jouer des unités ou activer des capacités d'unités.",
    act:{label:"Légende (2 runes à recycler) : +2 énergie (unités)",reaction:true,cost:{e:0,p:{A:2}},can:()=>true,run:s=>{G[s].pool.e+=2;G[s].butcherE=(G[s].butcherE||0)+2;log("Légende Renekton : +2 énergie pour des unités.",s);},ai:s=>G[s].hand.some(k=>C[k].type==="unit"&&C[k].e>readyE(s)&&C[k].e<=readyE(s)+2)}},
  zed:{id:"ven-143",name:"Zed, Master of Shadows",champ:"Zed",sig:"v144",doms:["F","Ch"],text:"Quand tu bannis une de tes cartes, ta Légende devient Empowered. Action, disempower, épuiser : défausse 1, puis pioche 1.",
    act:{label:"Légende : défausser 1, piocher 1",cost:{e:0,p:{}},can:s=>G[s].lpw&&G[s].hand.length>0,run:async s=>{G[s].lpw=0;await discardN(s,1,"Légende Zed");drawN(s,1,"Légende Zed");},ai:()=>true}},
  nasus:{id:"ven-145",name:"Nasus, Curator of the Sands",champ:"Nasus",sig:"v146",doms:["Ca","M"],text:"Quand tu joues une unité, un équipement ou une capacité à 7 énergie ou plus, tu peux épuiser ta Légende pour redresser jusqu'à 2 runes."},
  shen:{id:"ven-147",name:"Shen, Eye of Twilight",champ:"Shen",sig:"v148",doms:["Ca","Or"],text:"Action, épuiser : une unité alliée gagne Tank ce tour-ci.",
    act:{label:"Légende : Tank à une unité",reaction:true,cost:{e:0,p:{}},can:s=>unitsOf(s).length>0&&(G.active===s||!!G.combat),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Shen : une unité alliée gagne Tank ce tour-ci.",filter:x=>x.owner===s,ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:strongestOf(c)});if(t){t.tmp.tank=true;log(`${nm(t.k)} gagne Tank.`,s);}},ai:()=>false}},
  jayce:{id:"ven-149",name:"Jayce, Defender of Tomorrow",champ:"Jayce",sig:"v150",doms:["M","B"],text:"Empower : 2 énergie + 2 runes à recycler. 1 énergie, épuiser : redresse un équipement (2 si la Légende est Empowered).",
    act:{label:"Légende (1 énergie) : redresser un équipement",cost:{e:1,p:{}},can:s=>gearOf(s).some(g=>!g.ready),run:async s=>{const n=G[s].lpw?2:1;gearOf(s).filter(g=>!g.ready).slice(0,n).forEach(g=>{g.ready=true;log(`Légende Jayce : ${nm(g.k)} se redresse.`,s);});},ai:s=>gearOf(s).some(g=>!g.ready&&FX[g.k]&&FX[g.k].gact)},
    acts:[legEmpAct({e:2,p:{A:2}})]},
  mel:{id:"ven-151",name:"Mel, Soul's Reflection",champ:"Mel",sig:"v152",doms:["M","Ch"],text:"Quand tu empowers autre chose, ta Légende devient Empowered. Disempower, épuiser : une unité sur un champ a −2 Might ce tour-ci.",
    act:{label:"Légende : −2 Might à une unité",reaction:true,cost:{e:0,p:{}},can:s=>G[s].lpw&&allUnits().some(atBF),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Mel : −2 Might à une unité sur un champ.",filter:atBF,ai:c=>AIPICK&&c.includes(AIPICK.u)?AIPICK.u:strongestOf(c.filter(x=>x.owner!==s&&(!G.combat||bfOf(x)===G.combat.b)))||strongestOf(c.filter(x=>x.owner!==s))});if(!t)return;G[s].lpw=0;const n=2+(t.owner!==s&&unitsOf(s).some(u=>u.k==="v069"&&isEmpU(u))?1:0);t.mods.push(-n);log(`${nm(t.k)} −${n} Might.`,s);},ai:()=>!!G.combat}},
  ambessa:{id:"ven-153",name:"Ambessa, Matriarch of War",champ:"Ambessa",sig:"v154",doms:["B","Or"],text:"Quand tu empowers autre chose, ta Légende devient Empowered. Disempower, 1 rune à recycler, épuiser : redresse une unité.",
    act:{label:"Légende (1 rune à recycler) : redresser une unité",cost:{e:0,p:{A:1}},can:s=>G[s].lpw&&unitsOf(s).some(u=>!u.ready),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Ambessa : redresse une unité.",filter:x=>!x.ready,ai:c=>strongestOf(c.filter(x=>x.owner===s))});if(t){G[s].lpw=0;readyU(t,s);}},ai:s=>unitsOf(s).some(u=>!u.ready&&might(u)>=4)}},
  kennen:{id:"ven-155",name:"Kennen, Heart of the Tempest",champ:"Kennen",sig:"v156",doms:["Or","Ch"],text:"Quand tu joues une carte depuis ailleurs que ta main, ta Légende devient Empowered. Action, disempower, épuiser : une unité gagne Assault 2 ce tour-ci.",
    act:{label:"Légende : Assault 2 à une unité",reaction:true,cost:{e:0,p:{}},can:s=>G[s].lpw&&allUnits().length>0&&(G.active===s||!!G.combat),run:async s=>{const t=await chooseUnit(s,{prompt:"Légende Kennen : Assault 2 ce tour-ci.",filter:()=>true,ai:c=>strongestOf(c.filter(x=>x.owner===s&&isAttacking(x)))||strongestOf(c.filter(x=>x.owner===s))});if(t){G[s].lpw=0;t.assault+=2;log(`${nm(t.k)} gagne Assault 2.`,s);}},ai:s=>!!G.combat&&G.combat.att===s}},
});
Object.assign(LEG_CHAMPS,{akali:["v021","v038"],renekton:["v019","v092"],zed:["v023","v112"],nasus:["v046","v063"],shen:["v042","v138"],jayce:["v068","v088"],mel:["v069","v110"],ambessa:["v084","v136"],kennen:["v113","v135"]});
RULES.layer("useLegend",{id:"vendetta:283",order:40,file:"legacy/vendetta.js",note:""},()=>async function(s,i=0){
  const a=legActs(s)[i]; if(!a||!a.can(s)) return false;
  if(!a.noExhaust&&!G[s].legendReady) return false;
  if(!(await pay(s,actCost(a,s),false,"Légende"))) return false;
  if(!a.noExhaust){G[s].legendReady=false; if(s==="P"&&ST())G.st.legend++;}
  await a.run(s); checkDeaths(); await flushLater(); render(); return true;
});
(function(){
  
  VIEW.layer("legendCard",{id:"vendetta:292",order:50,file:"legacy/vendetta.js",note:""},_lc=>function(s){
    let h=_lc(s).replace(/<button class="btn small" (id="legAct"|data-legi="\d+")>[^<]*<\/button>/g,"");
    if(G&&G[s]&&G[s].lpw) h=h.replace(/<\/div>$/,`<span class="pill">Empowered</span></div>`);
    if(s!=="P") return h;
    const btns=legActs("P").map((a,i)=>a.can("P")&&(a.noExhaust||G.P.legendReady)&&(a.reaction?(mainOK()||reactOK()):mainOK())&&canPay("P",actCost(a,"P"),false)?`<button class="btn small" ${i===0?'id="legAct"':`data-legi="${i}"`}>${a.label}</button>`:"").join("");
    return btns?h.replace(/<\/div>$/,btns+"</div>"):h;
  });
})();

// ---------- Actions d'Empower (unités et équipements) ----------
function unitEmpAct(k){const c=C[k];const sp=c.empSpecial;
  const max=k==="v134"?3:1;
  const label=sp==="discard"?"Empower (défausser 1)":sp==="kill"?"Empower (tuer une unité alliée)":sp==="discardSpell"?"Empower (défausser un sort)":sp==="either"?"Empower (1 énergie ou 1 Corps)":null;
  return {label:"Empower",dyn:true,can:(u,s)=>{if(empCount(u)>=max)return false;if(sp==="discard")return G[s].hand.length>0;if(sp==="kill")return unitsOf(s).some(x=>x!==u);if(sp==="discardSpell")return G[s].hand.some(x=>C[x].type==="spell");if(sp==="either")return canPay(s,{e:1,p:{}},false)||canPay(s,{e:0,p:{B:1}},false);return canPay(s,empCostU(u,s),false);},
    labelFn:(u,s)=>label||`Empower (${costLabel(empCostU(u,s))})`,
    run:async(u,s)=>{
      if(sp==="discard"){await discardN(s,1,"Empower");}
      else if(sp==="kill"){const t=await chooseUnit(s,{prompt:"Empower : tue une unité alliée.",filter:x=>x.owner===s&&x!==u,ai:c=>weakestOf(c)});if(!t)return;kill(t);}
      else if(sp==="discardSpell"){const S=G[s];const L=S.hand.map((x,i)=>[x,i]).filter(([x])=>C[x].type==="spell");const i=await chooseOpt(s,{title:"Empower",body:"Quel sort défausser ?",options:L.map(([x,i])=>({label:nm(x),value:i})),ai:o=>o[0].value});await discardCard(s,i,"Empower");}
      else if(sp==="either"){const opts=[];if(canPay(s,{e:1,p:{}},false))opts.push({label:"1 énergie",value:{e:1,p:{}}});if(canPay(s,{e:0,p:{B:1}},false))opts.push({label:"1 Corps",value:{e:0,p:{B:1}}});const c=await chooseOpt(s,{title:"Empower",body:"Quel coût payer ?",options:opts,ai:o=>o[0].value});if(!(await pay(s,c,false,"Empower")))return;}
      else if(!(await pay(s,empCostU(u,s),false,"Empower")))return;
      await empowerUnit(u,s,"Empower");},
    ai:(u,s)=>sp?(sp==="discard"?G[s].hand.length>4:sp==="either"):readyE(s)>=empCostU(u,s).e+1};}
function gearEmpAct(k){const c=C[k];const sp=c.empSpecial;
  return {label:sp==="exhaust"?"Empower (épuiser)":sp==="energyExhaust"?"Empower (1 énergie, épuiser)":`Empower (${costLabel(c.emp)})`,tap:false,
    cost:sp==="energyExhaust"?{e:1,p:{}}:sp==="exhaust"?null:c.emp,can:g=>!g.pw&&(sp?g.ready:true),
    run:async(g,s)=>{if(sp)g.ready=false;empowerGear(g,s,"Empower");},ai:(g,s)=>sp?true:readyE(s)>=(c.emp.e||0)+2};}
const gearActs=(g)=>{const f=FX[g.k]||{};const L=[];if(f.gact)L.push(f.gact);if((C[g.k].emp||C[g.k].empSpecial)&&!g.pw)L.push(gearEmpAct(g.k));if(f.gacts)L.push(...f.gacts);return L;};
RULES.layer("gearAct",{id:"vendetta:320",order:30,file:"legacy/vendetta.js",note:""},()=>async function(s,gid,i=0){
  const g=gearOf(s).find(x=>x.gid===gid); if(!g) return false;
  const a=gearActs(g)[i]; if(!a||!a.can(g,s)) return false;
  let cost=a.cost?{e:a.cost.e||0,p:{...a.cost.p}}:null;
  const forge=G.bfs.some(b=>b.key==="pforge"&&b.ctrl===s)&&!G[s].forgeUsed&&!a.label.startsWith("Empower");
  if(cost&&forge&&cost.e>0){cost.e--;}
  if(cost&&!(await payGear(s,cost,nm(g.k)))) return false;
  if(forge&&!a.label.startsWith("Empower")) G[s].forgeUsed=true;
  if(a.tap!==false) g.ready=false;
  await a.run(g,s); if(!a.label.startsWith("Empower")) prizeOf(s); checkDeaths(); await flushLater(); render(); return true;
});
(function(){
  
  VIEW.layer("render",{id:"vendetta:333",order:90,file:"legacy/vendetta.js",note:""},_r=>function(){_r();if(!G||!G.P)return;
    for(const s of ["P","O"]){const el=document.getElementById("bgear"+s);if(!el)continue;const L=gearOf(s);
      el.innerHTML=L.length?`<span class="sum">${s==="P"?"Tes équipements en jeu":"Équipements adverses en jeu"} :</span> `+L.map(g=>{const u=cardImg(g.k);
        const btns=s==="P"?gearActs(g).map((a,i)=>a.can(g,"P")&&((a.speed==="reaction"||a.speed==="action")?(mainOK()||reactOK()):mainOK())&&(!a.cost||canPay("P",a.cost,false)||ornnCan("P",a.cost))?` <button class="btn small" ${i===0?`data-gact="${g.gid}"`:`data-gacti="${g.gid}:${i}"`}>${a.label}</button>`:"").join(""):"";
        return `<span class="gchip ${g.ready?"":"ex"}" data-zoom="${u||""}">${nm(g.k)}${g.pw?" · Empowered":""}${g.ready?"":" (épuisé)"}${btns}</span>`;}).join(" "):"";}
  });
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-gacti]");if(!b)return;e.stopPropagation();const [gid,i]=b.dataset.gacti.split(":").map(Number);
    if(NET.on&&NET.role==="guest"){guestAct({cmd:"gact",gid,i});return;}runP(()=>gearAct("P",gid,i));},true);
   VIEW.layer("execGuestAction",{id:"vendetta:341",order:60,file:"legacy/vendetta.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="gact")return await gearAct("O",cmd.gid,cmd.i||0);return _ex(cmd,w);});
  // Libellés dynamiques des boutons d'Empower des unités
   VIEW.layer("unitHTML",{id:"vendetta:343",order:60,file:"legacy/vendetta.js",note:"Libellés dynamiques des boutons d'Empower des unités"},_uh=>function(u){let h=_uh(u);const a=FX[u.k]&&FX[u.k].acts;if(Array.isArray(a))a.forEach(x=>{if(x.dyn&&x.labelFn)h=h.split(`>${x.label}<`).join(`>${x.labelFn(u,u.owner)}<`);});if(isEmpU(u)&&u.k!=="paws"&&!/Empowered/.test(h))h=h.replace(/(<span class="tags">[^<]*)/,`$1 · Empowered${u.pw>1?" ×"+u.pw:""}`);return h;});
})();

// ---------- Hooks moteur (Vendetta) ----------
(function(){
  const X={...XH};
  RULES.layer("XH.might",{id:"vendetta:349",order:40,file:"legacy/vendetta.js",note:""},__suivante=>(u,asAtt,m)=>{
    m=__suivante(u,asAtt,m); const s=u.owner, k=u.k, here=hereUnits(u), b=bfOf(u);
    for(const g of gearOf(s)) if(g.k==="v018") m+=g.pw?2:1;
    if(isEmpU(u)&&unitsOf(s).some(x=>x.k==="v130"&&isEmpU(x))) m+=2;
    if(u.gear.some(g=>g.k==="v027")&&atBF(u)&&here.filter(x=>x.owner===s&&x!==u).length===1) m+=2;
    if(k==="v076"&&asAtt) m+=gearCount(s);
    if(b>=0&&G.bfs[b].key==="kinkou"&&hasTank(u)) m+=1;
    if(asAtt){if(k==="v001"&&isEmpU(u))m+=2;if(k==="v014"&&isEmpU(u))m+=3;if(k==="v136"&&isEmpU(u))m+=2;if(u.tmp&&u.tmp.jA)m+=2;}
    if(isDefending(u)){if((k==="v030"||k==="v050")&&isEmpU(u))m+=3;if(k==="v117"&&atBF(u)&&here.filter(x=>x.owner===s&&x!==u).length===1)m+=3;}
    return m;
  });
  RULES.layer("XH.deflect",{id:"vendetta:360",order:40,file:"legacy/vendetta.js",note:""},__suivante=>u=>{const b=bfOf(u);if(b>=0&&G.bfs[b].key==="heisho")return 0;let n=__suivante(u);const e=isEmpU(u);
    if(e&&["v001","v030","v050","v092"].includes(u.k))n=Math.max(n,1);if(e&&u.k==="v122")n=Math.max(n,2);if(u.k==="v134"&&(u.pw||0)>=3)n=Math.max(n,3);if(u.tmp&&u.tmp.jD)n=Math.max(n,2);return n;});
  RULES.layer("XH.gank",{id:"vendetta:362",order:30,file:"legacy/vendetta.js",note:""},__suivante=>u=>__suivante(u)||(isEmpU(u)&&["v070","v093","v092"].includes(u.k))||(u.k==="v134"&&(u.pw||0)>=3)||(u.tmp&&u.tmp.jG));
  RULES.layer("XH.tank",{id:"vendetta:363",order:20,file:"legacy/vendetta.js",note:""},__suivante=>u=>{if(G.combat&&bfOf(u)===G.combat.b&&G.bfs[G.combat.b].units.some(x=>x.owner!==u.owner&&x.k==="v004"))return false;return __suivante(u);});
  RULES.layer("XH.cost",{id:"vendetta:364",order:40,file:"legacy/vendetta.js",note:""},__suivante=>(k,s,e)=>{e=__suivante(k,s,e);const c=C[k];
    if(c.type==="spell"){for(const g of gearOf(ENEMY(s)))if(g.k==="v045")e+=1;if(unitsOf(s).some(u=>u.k==="v055"&&isEmpU(u)))e=Math.max(1,e-1);}
    return e;});
  RULES.layer("XH.played",{id:"vendetta:367",order:50,file:"legacy/vendetta.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);const c=C[k],S=G[s];
    if(c.type==="spell") S.spellsTurn=(S.spellsTurn||0)+1;
    if(c.type==="unit"&&!c.token) S.pUnit=true; if(c.type==="gear"&&!c.token) S.pGear=true;
    if((c.type==="unit"||c.type==="gear")&&(c.e||0)>=7) nasusTrig(s);
    if(G.lastFrom&&G.lastFrom.s===s&&G.lastFrom.k===k&&G.lastFrom.from!=="hand"&&hasLeg(s,"kennen")&&!S.lpw) empowerLegend(s,"Légende Kennen");
    G.lastFrom=null;
    if(c.type==="gear"&&!c.token&&!S.jayceGear){S.jayceGear=true;unitsOf(s).filter(u=>u.k==="v068").forEach(u=>later(()=>jayceReady(u,s)));}
    if(c.type==="gear"){const e=ENEMY(s);const pr=unitsOf(e).find(u=>u.k==="v102");if(pr)later(async()=>{const g=gearOf(s).find(x=>x.k===k)||null;const fr=G[s].gearFree.includes(k);if(!g&&!fr)return;if(!(await yesNo(e,"Ravenbloom Prefect",`Bannir Ravenbloom Prefect pour bannir ${nm(k)} ?`,()=>C[k].e>=3)))return;removeUnit(pr);banishedOwn(e);if(g)gearOf(s).splice(gearOf(s).indexOf(g),1);else G[s].gearFree.splice(G[s].gearFree.indexOf(k),1);log(`Ravenbloom Prefect bannit ${nm(k)}.`,e);});}
  });
  RULES.layer("XH.unitPlayed",{id:"vendetta:376",order:40,file:"legacy/vendetta.js",note:""},__suivante=>async(u,s)=>{await __suivante(u,s);unitsOf(s).filter(x=>x.k==="v121"&&x!==u).forEach(x=>{x.mods.push(2);log("Reluctant Leader +2 Might.",s);});});
  RULES.layer("XH.fromHidden",{id:"vendetta:377",order:30,file:"legacy/vendetta.js",note:""},__suivante=>(s,k)=>{__suivante(s,k);if(hasLeg(s,"kennen")&&!G[s].lpw)empowerLegend(s,"Légende Kennen");});
  RULES.layer("XH.attack",{id:"vendetta:378",order:40,file:"legacy/vendetta.js",note:""},__suivante=>async(att,b,A,D)=>{if(G.bfs[b].key==="threshold"){G[att].pool.e+=1;G[ENEMY(att)].pool.e+=1;log("Threshold of the Gray : chaque joueur gagne 1 énergie.","S");}await __suivante(att,b,A,D);
    for(const u of A.filter(x=>x.k==="vclone")) {const T=G[att].trash;const i=T.findIndex(x=>C[x].type==="unit");if(i>=0&&await yesNo(att,"Shadow Clone","Bannir une unité de ta défausse pour donner Assault 4 au Shadow Clone ?",true)){T.splice(i,1);banishedOwn(att);u.assault+=4;log("Shadow Clone gagne Assault 4.",att);}}});
  RULES.layer("XH.conquer",{id:"vendetta:380",order:50,file:"legacy/vendetta.js",note:""},__suivante=>async(s,b)=>{await __suivante(s,b);if(G.bfs[b].key==="psands"&&runesOf(s)<=4&&await payMaybe(s,{e:1,p:{}},"Protective Sands","Payer 1 énergie pour piocher 1 ?",true))drawN(s,1,"Protective Sands");});
  RULES.layer("XH.hold",{id:"vendetta:381",order:40,file:"legacy/vendetta.js",note:""},__suivante=>async(s,b)=>{await __suivante(s,b);if(G.bfs[b].key==="stemple")burn(s,3,"Shadow Temple");});
  RULES.layer("XH.died",{id:"vendetta:382",order:40,file:"legacy/vendetta.js",note:""},__suivante=>(u,lb)=>{__suivante(u,lb);const s=u.owner,e=ENEMY(s);
    if(u.tmp&&u.tmp.siphon)channelN(u.tmp.siphon,1,"Siphoning Strike");
    if(lb>=0){const n=unitsOf(e).find(x=>x.k==="v063"&&bfOf(x)===lb);if(n&&!G[e].nasusCh){G[e].nasusCh=true;channelN(e,1,"Nasus");}}});
  RULES.layer("XH.beginning",{id:"vendetta:385",order:40,file:"legacy/vendetta.js",note:""},__suivante=>async s=>{
    const S=G[s];S.runesAtBeg=runesOf(s);
    for(const u of unitsOf(s)) if(u.wasEx){u.wasEx=false;await becameReady(u,s);}
    await __suivante(s);
    for(const g of gearOf(s)) if(g.k==="v108") await relic(s);
    for(const g of [...gearOf(s)]) if(g.k==="v067"){const L=unitsOf(s).length+gearOf(s).length-1;if(L>=3&&!G.over&&await yesNo(s,"Bottled Constellation","Tuer 3 autres unités et/ou équipements pour marquer 1 point ?",()=>S.score>=6)){for(let i=0;i<3;i++){const opts=unitsOf(s).map(u=>({label:nm(u.k),value:{u}})).concat(gearOf(s).filter(x=>x!==g).map(x=>({label:`${nm(x.k)} (équipement)`,value:{g:x}})));const v=await chooseOpt(s,{title:"Bottled Constellation",body:`Que tuer ? (${i+1}/3)`,options:opts,ai:o=>(o.filter(x=>x.value.u).sort((a,b)=>might(a.value.u)-might(b.value.u))[0]||o[0]).value});if(v.u)kill(v.u);else killGearRef({s,k:v.g.k,kind:"board",g:v.g},"Bottled Constellation");}S.score++;log(`Bottled Constellation : ${SAY(s,"tu marques","l'adversaire marque")} 1 point !`,s);checkWin();}}
  });
  RULES.layer("XH.endTurn",{id:"vendetta:392",order:50,file:"legacy/vendetta.js",note:""},__suivante=>s=>{
    for(const g of [...gearOf(s)]) if(g.k==="v133"){killGearRef({s,k:g.k,kind:"board",g},"Glowstone");unitsOf(s).forEach(u=>spellDamage(u,5));log("Glowstone explose : 5 dégâts à chacune de tes unités.",s);checkDeaths();}
    for(const x of (G.eotEmp||[])) if(locate(x.u.uid)){if(x.act==="dis")disempowerUnit(x.u,"Fin de tour");else empowerUnit(x.u,x.u.owner,"Fin de tour",{chain:false});}G.eotEmp=[];
    __suivante(s);
    unitsOf(ENEMY(s)).forEach(u=>{u.wasEx=!u.ready;});
    for(const p of ["P","O"]) Object.assign(G[p],{spellsTurn:0,spellsFin:0,pUnit:false,pGear:false,jayceGear:false,butcherE:0,kflow:[],forgeUsed:false,nasusCh:false,richesSkip:false});
  });
  RULES.layer("XH.unitOptions",{id:"vendetta:399",order:40,file:"legacy/vendetta.js",note:""},__suivante=>(s,k,src,opts,okCost)=>{__suivante(s,k,src,opts,okCost);const c=C[k];
    if(k==="v029"&&G[s].turns<=3){opts.length=0;return;}
    if(!mainOK(s)) return; const b=costOf(k,s);
    if(hasTag(k,"Dragon")){const r=G.bfs.findIndex(x=>x.key==="roost");if(r>=0){const c2={e:b.e,p:{...b.p,A:(b.p.A||0)+2}};if(okCost(c2,false))opts.push({label:`Jouer sur Dragon Roost (+2 runes recyclées) (${costLabel(c2)})`,go:()=>playCard(s,k,{...src,at:r,roost:true})});}}
    if(k==="v115"&&okCost(b,false))G.bfs.forEach((bf,i)=>{if(!bf.units.length&&!opts.some(o=>o.label.includes("sur "+bf.name)))opts.push({label:`Jouer sur ${bf.name} (champ libre) (${costLabel(b)})`,go:()=>playCard(s,k,{...src,at:i})});});
  });
})();
async function becameReady(u,s){
  if(u.k==="v071"){u.mods.push(2);log("Fretful Feline +2 Might.",s);}
  if(u.k==="irelia"){u.mods.push(1);log("Irelia, Fervent +1 Might (redressée).",s);}
  if(u.k==="v088"){const v=await chooseOpt(s,{title:"Jayce, Hammer in Hand",body:"Choisis ce qu'il gagne ce tour-ci.",options:[{label:"Assault 2",value:"jA"},{label:"Deflect 2",value:"jD"},{label:"Ganking",value:"jG"}],ai:()=>"jA"});u.tmp[v]=true;log(`Jayce gagne ${v==="jA"?"Assault 2":v==="jD"?"Deflect 2":"Ganking"}.`,s);}
}
(function(){
   RULES.layer("readyU",{id:"vendetta:412",order:20,file:"legacy/vendetta.js",note:""},_ru=>function(u,s){const was=u.ready;const r=_ru(u,s);if(!was&&u.ready)later(()=>becameReady(u,u.owner));return r;});
  // Coûts : Vortex, Tomb, Roost, Helm (Puissance), Researchers (Puissance)
  const _co=costOf;
  costOf=function(k,s,o={}){const r=_co(k,s,o),c=C[k];if(o.free)return r;
    if(o.roost) r.p={...r.p,A:(r.p.A||0)+2};
    if(c.type==="spell"){for(const g of gearOf(ENEMY(s)))if(g.k==="v045"&&g.pw)r.p={...r.p,A:(r.p.A||0)+1};if(unitsOf(s).some(u=>u.k==="v055"&&isEmpU(u)))r.p=reducePower(r,1).p;}
    if(G&&G.combat&&G.bfs[G.combat.b]&&G.bfs[G.combat.b].key==="vortex"&&(c.speed==="reaction"||c.ambush||c.quickDraw)) r.p={...r.p,A:(r.p.A||0)+1};
    return r;};
   RULES.layer("spellCost",{id:"vendetta:420",order:20,file:"legacy/vendetta.js",note:""},_sc=>function(s,k,T,o){const r=_sc(s,k,T,o);if(!(o&&o.free)&&T.some(u=>u&&u.owner===s&&bfOf(u)>=0&&G.bfs[bfOf(u)].key==="stomb"))r.p=reducePower(r,1).p;return r;});
  // Dégâts : Ki Barrier, Hierophant, Ambessa (Wolf), suivi des blessures
   RULES.layer("spellDamage",{id:"vendetta:422",order:30,file:"legacy/vendetta.js",note:"Dégâts : Ki Barrier, Hierophant, Ambessa (Wolf), suivi des blessures"},_sd=>function(u,n){
    if(u.k==="v025"&&runesOf(u.owner)>=7&&(G.casting||G.active)!==u.owner){log("Esteemed Hierophant : dégâts empêchés.","S");return;}
    if(u.k==="v084"&&isEmpU(u)&&!inCombat(u)){log("Ambessa : elle ne peut pas subir de dégâts hors combat.","S");return;}
    if(u.tmp&&u.tmp.ki){const a=Math.min(u.tmp.ki,n);u.tmp.ki-=a;n-=a;if(a)log(`Ki Barrier : ${a} dégât(s) empêché(s).`,"S");if(n<=0)return;}
    u.tmp.hurt=true;return _sd(u,n);});
   RULES.layer("assign",{id:"vendetta:427",order:30,file:"legacy/vendetta.js",note:""},_as=>function(dmg,targets,asAtt){const before=new Map(targets.map(t=>[t,t.dmg]));_as(dmg,targets,asAtt);targets.forEach(t=>{const d=t.dmg-before.get(t);if(d>0){t.tmp.hurt=true;if(t.tmp.ki){const a=Math.min(t.tmp.ki,d);t.tmp.ki-=a;t.dmg-=a;}}});});
  // Contres
  
  RULES.layer("counterWindow",{id:"vendetta:430",order:40,file:"legacy/vendetta.js",note:""},_cw=>async function(caster,k,T){
    if(C[k].noCounter||unitsOf(caster).some(u=>u.k==="v069"&&isEmpU(u))){const d0=ENEMY(caster);if(G[d0].hand.includes("v152")&&(C[k].e||0)<=4&&await rebuttal(caster,k,T,true))return true;await chooseTriggers(caster,k,T);return false;}
    const d=ENEMY(caster);
    if(G[d].hand.includes("v039")&&(G[caster].spellsFin||0)>=1&&await unlCounter("v039",caster,k,T)) return true;
    if(G[d].hand.includes("v152")&&(C[k].e||0)<=4&&await rebuttal(caster,k,T)) return true;
    return _cw(caster,k,T);});
  // Mel (Empowered) et Gangplank : modifications de Might par les sorts
  
  RULES.layer("playCard",{id:"vendetta:438",order:40,file:"legacy/vendetta.js",note:""},_pc=>async function(s,k,o={}){const c=C[k];
    if(c&&c.type==="spell"&&unitsOf(ENEMY(s)).some(u=>u.k==="v132"&&atBF(u)&&u.named===c.name)){if(s==="P")toast(`Fallen Feline : tu ne peux pas jouer ${c.name}.`);return false;}
    G.lastFrom={s,k,from:o.from||"hand"};
    let be=0; if(c&&c.type!=="unit"&&G[s].butcherE){be=Math.min(G[s].butcherE,G[s].pool.e);G[s].pool.e-=be;}
    const snap=c&&c.type==="spell"?new Map(allUnits().map(u=>[u,u.mods.length])):null;
    let r; try{r=await _pc(s,k,o);}finally{if(be)G[s].pool.e+=be;}
    if(snap) for(const [u,n] of snap){if(!locate(u.uid))continue;const neg=u.mods.slice(n).filter(x=>x<0);if(!neg.length)continue;
      if(u.owner!==s&&u.k==="v086"&&isEmpU(u)){u.mods.splice(n);u.mods.push(3);log("Gangplank (Empowered) : +3 Might au lieu du malus.",u.owner);}
      else if(u.owner!==s&&unitsOf(s).some(x=>x.k==="v069"&&isEmpU(x))){u.mods.push(-1);log(`Mel : ${nm(u.k)} subit −1 Might de plus.`,s);}}
    return r;});
   RULES.layer("playOptionsS",{id:"vendetta:448",order:50,file:"legacy/vendetta.js",note:""},_po=>function(s,k,src){const o=_po(s,k,src);if(C[k].type==="spell"&&unitsOf(ENEMY(s)).some(u=>u.k==="v132"&&atBF(u)&&u.named===C[k].name))return [];return o;});
   RULES.layer("stunBy",{id:"vendetta:449",order:20,file:"legacy/vendetta.js",note:""},_st=>function(s,u){if(u.k==="v086"&&isEmpU(u)&&s!==u.owner){u.mods.push(3);log("Gangplank (Empowered) : +3 Might au lieu d'être étourdi.",u.owner);return;}return _st(s,u);});
   RULES.layer("bounce",{id:"vendetta:450",order:20,file:"legacy/vendetta.js",note:""},_bo=>function(u){if(u.k==="v086"&&isEmpU(u)&&G.casting&&G.casting!==u.owner){u.mods.push(3);log("Gangplank (Empowered) : +3 Might au lieu de retourner en main.",u.owner);return;}return _bo(u);});
  // Cibles : Akali (Silent), Twilight Shroud
   RULES.layer("tgFilter",{id:"vendetta:452",order:40,file:"legacy/vendetta.js",note:"Cibles : Akali (Silent), Twilight Shroud"},_tg=>function(spec,s,picks,ctx){const f=_tg(spec,s,picks,ctx);return u=>f(u)&&!vProt(u,s);});
   RULES.layer("chooseUnit",{id:"vendetta:453",order:30,file:"legacy/vendetta.js",note:""},_cu=>async function(s,o){const f=o.filter;if(o.noChoose)return _cu(s,o);return _cu(s,{...o,filter:x=>f(x)&&!(vProt(x,s)&&!/tu dois|tue une de tes|choisis une de tes|garde/i.test(o.prompt||""))});});
  // Déplacements : Jagged Cutlass
   RULES.layer("moveFx",{id:"vendetta:455",order:10,file:"legacy/vendetta.js",note:"Déplacements : Jagged Cutlass"},_mf=>async function(s,u,dest,label,opt){if(immovable(u,s)){log(`${nm(u.k)} ne peut pas être déplacée (Jagged Cutlass).`,s);return;}return _mf(s,u,dest,label,opt);});
   RULES.layer("moveAny",{id:"vendetta:456",order:20,file:"legacy/vendetta.js",note:""},_ma=>async function(s,u,label){if(immovable(u,s)){log(`${nm(u.k)} ne peut pas être déplacée (Jagged Cutlass).`,s);return;}return _ma(s,u,label);});
  // Combat : Sacred Protector, Affectionate Poro, Mournful Witness
  
  RULES.layer("resolveCombat",{id:"vendetta:459",order:30,file:"legacy/vendetta.js",note:""},_rc=>async function(){const C0=G.combat;if(!C0)return _rc();const b=C0.b,before=[...G.bfs[b].units];
    const sp=before.filter(u=>u.k==="v129"&&!u.stun&&hereUnits(u).filter(x=>x.owner===u.owner&&x!==u).length!==1);sp.forEach(u=>u.stun=true);
    await _rc(); sp.forEach(u=>{u.stun=false;});
    for(const u of before) if(locate(u.uid)){if(u.k==="v024"&&!u.tmp.hurt)drawN(u.owner,1,"Affectionate Poro");if(u.k==="v028")await empowerUnit(u,u.owner,"Mournful Witness");}
    render();});
  // Score : Otterpus, Illaoi
   RULES.layer("scoreBF",{id:"vendetta:465",order:30,file:"legacy/vendetta.js",note:"Score : Otterpus, Illaoi"},_sb=>function(s,b,how){
    if(!G.over&&!G[s].scored.has(b)&&allUnits().some(u=>u.k==="v053")&&G[s].turns+(G.active===s&&G.phase==="action"?0:1)<=2){G[s].scored.add(b);log(`Otterpus : ${SAY(s,"tu pioches","l'adversaire pioche")} 1 carte au lieu de marquer.`,s);drawN(s,1,"Otterpus");return;}
    const before=G[s].score;_sb(s,b,how);if(G[s].score>before)G.bfs[b].units.filter(u=>u.owner===s&&u.k==="v109").forEach(()=>tentacles(s,1,-1,"Illaoi"));});
  // Pioche : Endless Riches (pas de pioche), Sandstone Chimera (1 rune canalisée)
   RULES.layer("draw",{id:"vendetta:469",order:20,file:"legacy/vendetta.js",note:"Pioche : Endless Riches (pas de pioche), Sandstone Chimera (1 rune canalisée)"},_dr=>function(s,silent){
    if(G&&G.phase==="D"&&G.active===s){const S=G[s];
      if(allUnits().some(u=>u.k==="v036"&&atBF(u))&&S.runesAtBeg!=null){let extra=runesOf(s)-S.runesAtBeg-1;while(extra>0){const r=S.runes.pop();S.runeDeck.unshift(r.dom);extra--;log("Sandstone Chimera : une seule rune canalisée.",s);}S.runesAtBeg=null;}
      if(S.riches&&!S.richesSkip){S.richesSkip=true;log("Endless Riches : pas de phase de pioche.",s);return;}}
    return _dr(s,silent);});
  // Mask Mother : défaussée
   RULES.layer("discardCard",{id:"vendetta:475",order:10,file:"legacy/vendetta.js",note:"Mask Mother : défaussée"},_dc=>async function(s,i,label){const k=G[s].hand[i];const r=await _dc(s,i,label);if(k==="v094")later(async()=>{const t=unitsOf(s).length&&await payMaybe(s,{e:1,p:{}},"Mask Mother","Payer 1 énergie pour donner +2 Might à une unité alliée ?",true);if(t){const u=await chooseUnit(s,{prompt:"Mask Mother : +2 Might à une unité alliée.",filter:x=>x.owner===s,ai:c=>strongestOf(c)});if(u){u.mods.push(2);log(`${nm(u.k)} +2 Might.`,s);}}});return r;});
  // Tornado Warrior : version complète (empower quelque chose ici jusqu'à la fin du tour)
  FX.tornado={onPlay:async(u,s,ctx)=>{if(!ctx.fromHidden)return;const b=bfOf(u);const t=await chooseUnit(s,{prompt:"Tornado Warrior : empower une unité ici (jusqu'à la fin du tour).",filter:x=>bfOf(x)===b&&empCount(x)<(x.k==="v134"?3:1),optional:true,ai:c=>c.find(x=>x.k==="paws")||strongestOf(c.filter(x=>x.owner===s))||null});if(t&&await empowerUnit(t,s,"Tornado Warrior"))(G.eotEmp=G.eotEmp||[]).push({u:t,act:"dis"});}};
  C.tornado.text="Hidden. Quand tu la joues depuis la face cachée, tu peux empower une unité ici ; elle est disempowered en fin de tour.";
  // Endless Riches : les cartes qui iraient à la défausse (hors deck) sont bannies ; on peut jouer depuis la défausse
   RULES.layer("flushLater",{id:"vendetta:480",order:20,file:"legacy/vendetta.js",note:"Endless Riches : les cartes qui iraient à la défausse (hors deck) sont bannies ; on peut jouer depui"},_fl=>async function(){richesClean();return _fl();});
})();
const vProt=(u,s)=>u.owner!==s&&((u.k==="v038"&&!inCombat(u))||(u.tmp&&u.tmp.shroud));
function richesClean(){if(!G||!G.P)return;for(const s of ["P","O"]){const S=G[s];if(!S.riches)continue;const ok=[...(S.burnOK||[])];const keep=[];let b=0;for(const k of S.trash){const i=ok.indexOf(k);if(i>=0){ok.splice(i,1);keep.push(k);}else{(S.banished=S.banished||[]).push(k);b++;}}if(b){S.trash=keep;S.burnOK=keep.slice();banishedOwn(s,b);}}}
async function rebuttal(caster,k,T,stealOnly=false){
  const d=ENEMY(caster),cost=costOf("v152",d);if(!canPay(d,cost,true))return false;
  if(stealOnly){ // le sort ne peut pas être contré, mais Rebuttal peut quand même en prendre le contrôle (ce n'est pas un contre)
    const full={e:cost.e,p:{...cost.p,A:(cost.p.A||0)+1}};if(!canPay(d,full,true))return false;
    const body=`L'adversaire joue <b>${nm(k)}</b>, qui ne peut pas être contré. Rebuttal peut quand même en prendre le contrôle (1 rune à recycler de plus).`;
    const y2=d==="P"?await pickOptionP("Rebuttal ?",body,[{label:"Voler le sort",value:true},{label:"Laisser passer",value:false}]):isRemote(d)?await chooseOpt(d,{title:"Rebuttal",body,options:[{label:"Voler",value:true},{label:"Laisser passer",value:false}]}):(C[k].e||0)>=3;
    if(!y2||!(await pay(d,full,true,"Rebuttal")))return false;
    G[d].hand.splice(G[d].hand.indexOf("v152"),1);G[d].trash.push("v152");afterPlayed(d,"v152");
    log(`${SAY(d,"Tu prends","L'adversaire prend")} le contrôle de ${nm(k)} avec Rebuttal !`,d);await castFree(d,k,{payPower:false});return true;}
  const y=d==="P"?await pickOptionP("Rebuttal ?",`L'adversaire joue <b>${nm(k)}</b>. Le contrer, ou recycler 1 rune de plus pour en prendre le contrôle ?`,[{label:"Contrer",value:"c"},{label:"Voler (1 rune à recycler de plus)",value:"v"},{label:"Laisser passer",value:false}]):isRemote(d)?await chooseOpt(d,{title:"Rebuttal",body:`L'adversaire joue ${nm(k)}.`,options:[{label:"Contrer",value:"c"},{label:"Voler (+1 rune recyclée)",value:"v"},{label:"Laisser passer",value:false}]}):(T.some(u=>u.owner===d)||C[k].e>=3?"c":false);
  if(!y||!(await pay(d,cost,true,"Rebuttal")))return false;
  G[d].hand.splice(G[d].hand.indexOf("v152"),1);G[d].trash.push("v152");afterPlayed(d,"v152");
  if(y==="v"&&await payMaybe(d,{e:0,p:{A:1}},"Rebuttal","Recycler 1 rune pour prendre le contrôle du sort ?",true,true)){log(`${SAY(d,"Tu prends","L'adversaire prend")} le contrôle de ${nm(k)} !`,d);await castFree(d,k,{payPower:false});return true;}
  log(`${SAY(d,"Tu contres","L'adversaire contre")} ${nm(k)} avec Rebuttal !`,d);return true;
}

// ---------- Shady Spectacles : l'unité équipée devient une copie ----------
(function(){
  
  RULES.layer("attachGear",{id:"vendetta:503",order:10,file:"legacy/vendetta.js",note:""},_ag=>async function(u,gk,s,label){await _ag(u,gk,s,label);if(gk!=="v137")return;const t=await chooseUnit(s,{prompt:"Shady Spectacles : l'unité équipée devient une copie de quelle autre unité alliée ?",filter:x=>x.owner===s&&x!==u&&!C[x.k].token,optional:true,ai:c=>strongestOf(c)});
    if(t){if(!u.origK)u.origK=u.k;u.k=t.k;log(`Shady Spectacles : ${nm(u.origK)} devient une copie de ${nm(t.k)}.`,s);}});
  const restore=u=>{if(u.origK){u.k=u.origK;delete u.origK;}};
   RULES.layer("kill",{id:"vendetta:506",order:40,file:"legacy/vendetta.js",note:""},_k=>function(u){if(u.origK&&!(u.tmp&&u.tmp.retreat)){const g=u.gear.some(x=>x.k==="v137");if(g)restore(u);}return _k(u);});
   RULES.layer("bounce",{id:"vendetta:507",order:30,file:"legacy/vendetta.js",note:""},_b=>function(u){restore(u);return _b(u);});
   VIEW.layer("render",{id:"vendetta:508",order:100,file:"legacy/vendetta.js",note:""},_r=>function(){if(G&&G.P)allUnits().forEach(u=>{if(u.origK&&!u.gear.some(g=>g.k==="v137"))restore(u);});_r();});
  // Jouer depuis la défausse : Flow (puis bannie), Kennen, Endless Riches
  
  RULES.layer("playFromTrash",{id:"vendetta:511",order:10,file:"legacy/vendetta.js",note:""},_pt=>async function(s,k){const flow=!G[s].riches&&(C[k].flow||(G[s].kflow||[]).includes(k));G.trashPlaying=true;let r;try{r=await _pt(s,k);}finally{G.trashPlaying=false;}
    if(r&&flow){const T=G[s].trash,i=T.lastIndexOf(k);if(i>=0){T.splice(i,1);log(`${nm(k)} est bannie (Flow).`,s);banishedOwn(s);}if(G[s].kflow)G[s].kflow=G[s].kflow.filter(x=>x!==k);}return r;});
   RULES.layer("playCard",{id:"vendetta:513",order:50,file:"legacy/vendetta.js",note:""},_pc=>async function(s,k,o={}){if(G.trashPlaying){const r=await _pc(s,k,{...o});return r;}return _pc(s,k,o);});
   RULES.layer("XH.played",{id:"vendetta:514",order:60,file:"legacy/vendetta.js",note:""},_pl=>(s,k)=>{if(G.trashPlaying&&hasLeg(s,"kennen")&&!G[s].lpw)empowerLegend(s,"Légende Kennen");_pl(s,k);});
})();

// ---------- Chargement ----------
(function loadVEN(){
  const DM={fury:"F",calm:"Ca",mind:"M",body:"B",chaos:"Ch",order:"Or"};
  const imgOf=x=>{const [h,sz]=x.split(":");return `${h}-${sz||"744x1039"}.png`;};
  for(const [id,r] of Object.entries(VRAW)){
    const [n,sub,type,sup,doms0,e,p,m,mb,txt,eff,tags,img]=r;
    if(type==="legend"||type==="bf") continue;
    const name=sub?`${n}, ${sub}`:n;
    if(VEN_EXISTING[id]){const k=VEN_EXISTING[id];if(C[k]){Object.assign(C[k],{set:"ven",num:id,tags:tags?tags.split("|"):[]});if(!IMG[k])IMG[k]=imgOf(img);}continue;}
    const def=VDEF[id]; if(!def) continue;
    const key="v"+id, doms=doms0.split("|").map(d=>DM[d]).filter(Boolean), dom=doms[0]||"A";
    const pw=p?(doms.length>1?{A:p}:{[dom]:p}):{};
    const full=txt+(eff?" "+eff:"")+(mb?` (+${mb} Might)`:"");
    const c={name,type,dom,doms,e:e||0,p:pw,text:full,tags:tags?tags.split("|"):[],set:"ven",num:id,sup:sup==="signature"?"Signature":sup==="champion"?"Champion":"",hidden:/^\[Hidden\]/.test(txt)};
    const base=txt.split("[Empowered]")[0];
    if(type==="unit"){c.might=m||0;
      if(/\[Accelerate\]/.test(base))c.acc=dom; const dm=base.match(/\[Deflect ?(\d)?\]/);if(dm){c.deflect=true;c.deflectN=dm[1]?+dm[1]:1;}
      if(/\[Tank\]/.test(base))c.tank=true; const sh=base.match(/\[Shield ?(\d)?\]/);if(sh)c.shield=sh[1]?+sh[1]:1; const as=base.match(/\[Assault ?(\d)?\]/);if(as)c.assaultKw=as[1]?+as[1]:1;
      if(/\[Ganking\]/.test(base))c.ganking=true; if(/\[Ambush\]/.test(base))c.ambush=true; if(/\[Weaponmaster\]/.test(base))c.weaponmaster=true; if(/^\[Vision\]/.test(base))c.vision=true;}
    if(type==="spell") c.speed=/\[Reaction\]/.test(txt.slice(0,40))?"reaction":/\[Action\]/.test(txt.slice(0,40))?"action":"normal";
    if(type==="gear"&&/Equipment/.test(tags)){c.equip=true;c.bonus=mb||0;}
    Object.assign(c,def.f||{});
    C[key]=c; if(def.x){APP_RUNTIME.effects.register(key,def.x);} else if(type==="spell") APP_RUNTIME.effects.register(key,{run:async()=>{}});
    IMG[key]=imgOf(img);
  }
  const off=(k,o)=>{if(C[k])Object.assign(C[k],o);};
  off("v076",{assaultKw:0}); off("v134",{deflect:false,deflectN:0,ganking:false}); off("v117",{shield:0}); off("v088",{assaultKw:0,deflect:false,deflectN:0,ganking:false});
  off("v011",{eqCost:{e:0,p:{F:1}}}); off("v027",{eqCost:{e:0,p:{Ca:1}}}); off("v073",{eqCost:{e:0,p:{B:1}}}); off("v137",{eqCost:{e:1,p:{Or:1}},bonus:0});
  off("v058",{entersExhausted:true});
  // Boutons d'Empower des unités
  for(const k of Object.keys(C)) if(C[k].set==="ven"&&C[k].type==="unit"&&(C[k].emp||C[k].empSpecial)){FX[k]=FX[k]||{};FX[k].acts=(FX[k].acts||[]).concat([unitEmpAct(k)]);}
  if(FX.v142) {}
  // Jouer depuis la défausse : Flow, Kennen, Endless Riches
  for(const k of Object.keys(C)){const c=C[k];if(!c||c.token||!c.type||c.type==="legend")continue;const prev=c.trashPlay;
    c.trashPlay=s=>{if(G[s].riches)return costOf(k,s);const f=flowCost(s,k);if(f)return f;return prev?prev(s):null;};}
  for(const k of Object.keys(FX)) if(C[k]&&C[k].type==="spell"&&FX[k].run&&C[k].set==="ven") withRepeat(k);
  for(const k of ["akali","renekton","zed","nasus","shen","jayce","mel","ambessa","kennen"]){const L=LEGS[k],r=VRAW[L.id.slice(4)];if(r){LEGEND_IMG[k]=imgOf(r[12]);if(L.sig&&C[L.sig])C[L.sig].sigOf=k;}}
  for(const [k,id] of Object.entries(VEN_BF)){const r=VRAW[id];BFS[k]={name:r[0],eff:VEN_BF_FR[k]};BF_IMG[k]=imgOf(r[12]);}
})();
// Dominus : « 2 Puissance : redresse-moi » ce tour-ci
async function dominusAct(s,uid){const u=allUnits().find(x=>x.uid===uid);if(!u||u.owner!==s||!u.tmp.dominus||u.ready)return;if(await pay(s,{e:0,p:{A:2}},false,"Dominus")){readyU(u,s);render();}}
(function(){
   VIEW.layer("unitHTML",{id:"vendetta:559",order:70,file:"legacy/vendetta.js",note:""},_uh=>function(u){let h=_uh(u);if(u.owner==="P"&&u.tmp&&u.tmp.dominus&&!u.ready&&(mainOK()||reactOK())&&canPay("P",{e:0,p:{A:2}},false))h=h.replace(/<\/div>$/,`<span class="ubtn" data-dom="${u.uid}">Dominus : se redresser (2 runes à recycler)</span></div>`);return h;});
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-dom]");if(!b)return;e.stopPropagation();const uid=+b.dataset.dom;if(NET.on&&NET.role==="guest"){guestAct({cmd:"dom",uid});return;}runP(()=>dominusAct("P",uid));},true);
   VIEW.layer("execGuestAction",{id:"vendetta:561",order:70,file:"legacy/vendetta.js",note:""},_ex=>async function(cmd,w){if(cmd&&cmd.cmd==="dom")return await dominusAct("O",cmd.uid);return _ex(cmd,w);});
  // bot : Empower des unités et des équipements
   RULES.layer("XH.aiTurn",{id:"vendetta:563",order:50,file:"legacy/vendetta.js",note:"bot : Empower des unités et des équipements"},_ai=>async()=>{await _ai();const s="O";
    for(const u of unitsOf(s)){const a=(FX[u.k]&&FX[u.k].acts||[]).find(x=>x.dyn);if(a&&a.can(u,s)&&a.ai(u,s)){await a.run(u,s);await wait(250);}}
    for(const g of [...gearOf(s)]) gearActs(g).forEach(async(a,i)=>{});
    for(const g of [...gearOf(s)]){const L=gearActs(g);for(let i=0;i<L.length;i++){const a=L[i];if(i>0&&a.can(g,s)&&a.ai&&a.ai(g,s)&&(!a.cost||canPay(s,a.cost,false))){await gearAct(s,g.gid,i);await wait(250);}}}
  });
})();

// Légende Nasus : unité, équipement OU capacité activée avec un coût de 7 énergie ou plus
function nasusTrig(s){if(!hasLeg(s,"nasus")||!G[s].legendReady)return;later(async()=>{if(G[s].legendReady&&await yesNo(s,"Légende Nasus","Épuiser ta Légende pour redresser jusqu'à 2 runes ?",true)){G[s].legendReady=false;let n=0;G[s].runes.forEach(r=>{if(!r.ready&&n<2){r.ready=true;n++;}});log(`Légende Nasus : ${n} rune(s) se redressent.`,s);}});}

// --- Légende Nasus : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Nasus : capacités activées (unités, équipements, Légende) payées 7 énergie ou plus
(function(){
   RULES.layer("pay",{id:"regles:91",order:20,file:"legacy/vendetta.js",note:""},_p=>function(s,cost,isSpell,label){if(G&&G.abPay&&G.abPay.s===s&&!isSpell&&cost&&(cost.e||0)>G.abPay.e)G.abPay.e=cost.e||0;return _p.apply(this,arguments);});
  const wrap=f=>async function(s,...a){const prev=G.abPay;G.abPay={s,e:0};let r;try{r=await f.call(this,s,...a);}finally{const ab=G.abPay;G.abPay=prev;if(r&&ab.e>=7&&typeof nasusTrig==="function"){nasusTrig(s);await flushLater();render();}}return r;};
  RULES.layer("unitAct",{id:"regles:93",order:30,file:"legacy/vendetta.js",note:""},__suivante=>wrap(__suivante)); RULES.layer("gearAct",{id:"regles:93",order:50,file:"legacy/vendetta.js",note:""},__suivante=>wrap(__suivante)); RULES.layer("useLegend",{id:"regles:93",order:70,file:"legacy/vendetta.js",note:""},__suivante=>wrap(__suivante));
})();
// --- Crumbling Sands (v039) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Crumbling Sands (FAQ #11661, #11957, les plus récentes) : « a joué un autre sort » = un sort finalisé sur la chaîne ce tour-ci, même s'il a ensuite été contré
(function(){RULES.layer("counterWindow",{id:"regles:141",order:70,file:"legacy/vendetta.js",note:"Crumbling Sands (FAQ #11661, #11957, les plus récentes) : « a joué un autre sort » = un sort finalis"},_cw=>async function(caster,k,T){const r=await _cw.apply(this,arguments);if(C[k]&&C[k].type==="spell")G[caster].spellsFin=(G[caster].spellsFin||0)+1;return r;});})();
// --- Shadowblade Lurker (v096) : couche(s) du registre des règles (déplacée(s) depuis regles.js, même position) ---
// Shadowblade Lurker (q/11999) : jouée depuis la défausse, elle ne se compte pas elle-même
(function(){
  RULES.layer("lastRites",{id:"regles:157",order:10,file:"legacy/vendetta.js",note:""},_lr=>async function(){G.__fromTrash=true;try{return await _lr.apply(this,arguments);}finally{G.__fromTrash=false;}});})();
