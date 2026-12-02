// =====================================================================
// Personnalités du bot (s'ajoutent au niveau) : Équilibrée, Agressive, Défensive, Imprévisible
// =====================================================================
const AI_PERSONAS={
  eq:{ico:"",name:"Équilibrée",desc:"Le style habituel du bot, sans penchant particulier.",hi:["Bonne partie !","Que le meilleur gagne."],conq:["Celui-là est pour moi."]},
  agg:{ico:"",name:"Agressive",desc:"Ne garde jamais d'énergie en réserve, attaque même sur un échange égal et envoie tout ce qui reste en fin de tour. Les parties vont vite : défends-toi tôt.",hi:["Je ne suis pas venue pour défendre.","Prépare-toi, ça va cogner !"],conq:["Et un de plus !","Trop lent !"]},
  def:{ico:"",name:"Défensive",desc:"Garde de l'énergie pour réagir, contre souvent tes sorts, n'attaque qu'avec une nette avance et renforce ses champs de bataille menacés. Il faudra la déloger.",hi:["Viens me chercher.","Patience…"],conq:["Je prends, et je garde."]},
  rnd:{ico:"",name:"Imprévisible",desc:"Change de plan d'un tour à l'autre : parfois tout en attaque, parfois elle temporise, cache plus de cartes. Impossible de lire son jeu.",hi:["Tu ne devineras jamais.","On verra bien…"],conq:["Surprise !","Tu ne l'avais pas vu venir ?"]}
};
let AI_PERS=(()=>{try{const v=localStorage.getItem("rb_ai_pers");return AI_PERSONAS[v]?v:"eq";}catch(e){return "eq";}})();
function setAIPers(p){AI_PERS=p;try{localStorage.setItem("rb_ai_pers",p);}catch(e){}}
// personnalité du camp qui joue « O » (en simulation : celle du camp A ou B)
function persNow(){
  if(typeof NET!=="undefined"&&NET.on) return "eq";
  if(typeof SIM!=="undefined"&&SIM) return (SIM.flip?SIM.persA:SIM.persB)||"eq";
  return AI_PERS;
}
const persPick=a=>a[Math.floor(Math.random()*a.length)];
let PERS_MOOD=null, PERS_CONQ0=null; // Imprévisible : humeur du tour ("all"|"calm"|"norm")
function persSay(kind){const P=AI_PERSONAS[persNow()];if(!P||persNow()==="eq"&&kind!=="hi")return;const t=P[kind];if(t&&!(typeof SIM!=="undefined"&&SIM))log(`${P.ico} L'adversaire : « ${persPick(t)} »`,"O");}

// --- Réserve d'énergie
const _aiReserveP=aiReserve;
aiReserve=function(){
  const r=_aiReserveP(),p=persNow(),O=G.O;
  if(p==="agg"||p==="rnd"&&PERS_MOOD==="all") return 0;
  if(p==="def"&&O.runes.length>=3&&O.hand.some(k=>REACT_KEYS.includes(k))) return Math.max(r,2);
  if(p==="rnd"&&PERS_MOOD==="calm") return Math.max(r,1);
  return r;
};
// --- Contres
const _aiWantsCounterP=aiWantsCounter;
aiWantsCounter=function(caster,k,T){
  const base=_aiWantsCounterP(caster,k,T);
  if(persNow()==="def"&&!base){const c=C[k];return !!c&&c.type==="spell"&&(c.e>=2||(T||[]).some(u=>u.owner==="O"));}
  return base;
};
// --- Cartes cachées : l'Imprévisible cache davantage (même hors priorité)
const _hideCardP=hideCard;
hideCard=async function(s,k,b,idx){
  if(s==="O"&&persNow()==="agg"&&Math.random()<0.5) return false; // préfère garder ses cartes pour attaquer
  return _hideCardP(s,k,b,idx);
};
// --- Attaques : la Défensive n'attaque qu'avec une marge, l'Imprévisible temporise parfois
const _moveUnitsP=moveUnits;
moveUnits=async function(s,units,dest){
  const p=persNow();
  if(s==="O"&&G.active==="O"&&dest>=0&&!G.combat&&(p==="def"||p==="rnd")){
    const bf=G.bfs[dest];const foes=bf&&bf.units.filter(u=>u.owner==="P");
    if(foes&&foes.length){
      const camp=bf.key==="warcamp"?1:0;
      const def=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0), att=units.reduce((n,u)=>n+might(u,true)+camp,0);
      if(p==="def"&&att<def+2&&G.O.base.filter(u=>u.ready&&!u.noMove).length>units.length) return [];
      if(p==="rnd"&&PERS_MOOD==="calm"&&att<def+3) return [];
    }
  }
  const r=await _moveUnitsP(s,units,dest);
  return r;
};
// --- Début du tour du bot : humeur de l'Imprévisible
const _aiTurnP=XH.aiTurn;
XH.aiTurn=async()=>{
  if(persNow()==="rnd"){const x=Math.random();PERS_MOOD=x<0.35?"all":x<0.6?"calm":"norm";}else PERS_MOOD=null;
  PERS_CONQ0=G.bfs.map(b=>b.ctrl);
  await _aiTurnP();
};
// --- Fin du tour : Agressive envoie tout, Défensive renforce
async function persAllIn(trades){
  const O=G.O;
  const order=[...G.bfs.keys()].sort((a,b)=>{const v=x=>G.bfs[x].ctrl==="P"?2:G.bfs[x].ctrl?0:1;return v(b)-v(a);});
  for(const b of order){
    if(G.over) break;
    const bf=G.bfs[b]; if(bf.ctrl==="O") continue;
    const avail=O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(y,true)-might(x,true));
    if(!avail.length) break;
    const foes=bf.units.filter(u=>u.owner==="P"); const camp=bf.key==="warcamp"?1:0;
    if(!foes.length){if(!bf.units.some(u=>u.owner==="O")){await moveUnits("O",[avail[avail.length-1]],b);await wait(250);}continue;}
    const defSum=foes.reduce((n,u)=>n+(u.stun?0:might(u)+camp),0);
    const team=[];let sum=0;
    for(const u of avail){team.push(u);sum+=might(u,true)+camp;if(sum>defSum)break;}
    if(sum>defSum||trades&&sum>=defSum&&sum>0){await moveUnits("O",team,b);await wait(250);}
  }
}
async function persGuard(){
  const O=G.O,P=G.P;
  const threat=P.base.filter(u=>!u.noMove).reduce((n,u)=>n+might(u,true),0);
  if(!threat) return;
  for(let b=0;b<G.bfs.length&&!G.over;b++){
    const bf=G.bfs[b]; if(bf.ctrl!=="O") continue;
    const mine=()=>bf.units.filter(u=>u.owner==="O").reduce((n,u)=>n+might(u),0);
    const avail=O.base.filter(u=>u.ready&&!u.noMove).sort((x,y)=>might(y)-might(x));
    const team=[];let add=0;
    for(const u of avail){if(mine()+add>threat)break;team.push(u);add+=might(u);}
    if(team.length){await moveUnits("O",team,b);await wait(250);}
  }
}
const _aiEndP=XH.aiEnd;
XH.aiEnd=async()=>{
  const p=persNow(),conq0=PERS_CONQ0||G.bfs.map(b=>b.ctrl);
  if(!G.over&&(p==="agg"||p==="rnd"&&PERS_MOOD==="all")) await persAllIn(true);
  if(_aiEndP&&!G.over) await _aiEndP();
  if(!G.over&&p==="def") await persGuard();
  if(!G.over&&G.bfs.some((b,i)=>b.ctrl==="O"&&conq0[i]!=="O")) persSay("conq");
};
// --- Annonce en début de partie
const _newGameP=newGame;
newGame=function(pk,ok){
  const r=_newGameP(pk,ok);
  try{if(G&&persNow()!=="eq"&&!(typeof SIM!=="undefined"&&SIM)){log(`Personnalité du bot : ${AI_PERSONAS[persNow()].ico} ${AI_PERSONAS[persNow()].name}.`,"S");persSay("hi");}}catch(e){}
  return r;
};
// --- Choix dans « Nouvelle partie » (sous le niveau)
(function(){
  const box=$("mbox");
  const add=()=>{
    const lv=box.querySelector("#ailevel"); if(!lv||box.querySelector("#aipers")) return;
    const d=document.createElement("div"); d.id="aipers"; d.className="ailevel";
    const draw=()=>{d.innerHTML=`<h3>Personnalité du bot</h3><div class="ailvl">${Object.entries(AI_PERSONAS).map(([k,v])=>`<button class="btn small ${k===AI_PERS?"primary":""}" data-aipers="${k}">${v.ico} ${v.name}</button>`).join("")}</div><p class="sum">${AI_PERSONAS[AI_PERS].desc}</p>`;
      d.querySelectorAll("[data-aipers]").forEach(el=>el.onclick=()=>{setAIPers(el.dataset.aipers);draw();});};
    draw(); lv.after(d);
  };
  new MutationObserver(add).observe(box,{childList:true,subtree:true});
})();
