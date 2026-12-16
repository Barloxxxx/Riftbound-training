// =====================================================================
// Défi du jour : le même défi pour tout le monde (tiré à partir de la date).
// Decks, champs de bataille, joueur qui commence et niveau du bot sont fixés.
// 1 étoile pour la victoire + 1 par objectif bonus réussi (2 objectifs tirés chaque jour).
// Série de jours gagnés, calendrier des 14 derniers jours, partage du résultat.
// =====================================================================
(function(){
const tr=(fr,en)=>(typeof isEN==="function"&&isEN())?en:fr;
const es=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>keyOf(new Date());
const dayBefore=k=>{const [y,m,d]=k.split("-").map(Number);return keyOf(new Date(y,m-1,d-1));};
function rng(seed){let h=1779033703^seed.length;for(let i=0;i<seed.length;i++){h=Math.imul(h^seed.charCodeAt(i),3432918353);h=h<<13|h>>>19;}
  return ()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296;};}

// --- Objectifs bonus (vérifiés à la fin de la partie, seulement en cas de victoire)
const OBJ={
  turns:{mk:r=>({n:8+Math.floor(r()*3)}),label:o=>tr(`Gagner en ${o.n} tours ou moins`,`Win in ${o.n} turns or fewer`),
    ok:(g,o)=>Math.ceil(g.turnNo/2)<=o.n},
  cap:{mk:r=>({n:4+Math.floor(r()*2)}),label:o=>tr(`Laisser l'adversaire à ${o.n} points ou moins`,`Keep the opponent at ${o.n} points or fewer`),
    ok:(g,o)=>(g.O.score||0)<=o.n},
  clean:{mk:()=>({}),label:()=>tr("Sans utiliser « Annuler » ni « Rejouer le tour »","Without using Undo or Replay turn"),
    ok:g=>!UNDO.has(g.gid)},
  army:{mk:()=>({n:3}),label:o=>tr(`Finir avec au moins ${o.n} unités en jeu`,`End with at least ${o.n} units in play`),
    ok:(g,o)=>myUnits(g)>=o.n},
  both:{mk:()=>({}),label:()=>tr("Contrôler les deux champs de bataille à la fin","Control both battlefields at the end"),
    ok:g=>(g.bfs||[]).every(b=>b.ctrl==="P")}
};
function myUnits(g){const isU=u=>u&&(!C[u.k]||C[u.k].type!=="gear");
  return (g.P.base||[]).filter(isU).length+(g.bfs||[]).reduce((n,b)=>n+(b.units||[]).filter(u=>u.owner==="P"&&isU(u)).length,0);}

// --- Le défi d'un jour donné
function challenge(k){
  const r=rng("rbdaily:"+k);
  const pool=Object.keys(DECKS).filter(x=>DECKS[x].meta&&!DECKS[x].aiOnly).sort();
  if(pool.length<2) return null;
  const P=pool[Math.floor(r()*pool.length)];
  let O=P;for(let i=0;i<20&&(O===P||DECKS[O].legend===DECKS[P].legend);i++)O=pool[Math.floor(r()*pool.length)];
  const pbL=DECKS[P].bfs||[],obL=(DECKS[O].bfs||[]);
  const pb=pbL[Math.floor(r()*pbL.length)];const obF=obL.filter(b=>b!==pb);const ob=(obF.length?obF:obL)[Math.floor(r()*(obF.length||obL.length))];
  const first=r()<.5?"P":"O";
  const [y,m,d]=k.split("-").map(Number);const dow=new Date(y,m-1,d).getDay();
  const lvl=(dow===0||dow===6)?3:2; // le week-end, le bot joue en Difficile
  const ids=Object.keys(OBJ);const a=ids.splice(Math.floor(r()*ids.length),1)[0];const b=ids[Math.floor(r()*ids.length)];
  const obj=[a,b].map(id=>({id,...OBJ[id].mk(r)}));
  return {k,P,O,pb,ob,first,lvl,obj};
}
const objLabel=o=>OBJ[o.id]?OBJ[o.id].label(o):"";
const lc=s=>s?s[0].toLowerCase()+s.slice(1):s;

// --- Sauvegarde (dans le profil)
function store(){const p=profile();if(!p.daily)p.daily={days:{},best:0};return p;}
function dayRes(k){const p=profile();return (p.daily&&p.daily.days&&p.daily.days[k])||null;}
function streak(){const p=profile();const days=(p.daily&&p.daily.days)||{};let k=today();if(!(days[k]&&days[k].s>0))k=dayBefore(k);let n=0;while(days[k]&&days[k].s>0){n++;k=dayBefore(k);}return n;}
const stars=(s,max=3)=>`<span class="dlst" aria-label="${s}/${max}">${"★".repeat(s)}<i>${"★".repeat(max-s)}</i></span>`;
const starsTxt=s=>"★".repeat(s)+"☆".repeat(3-s);
function untilNext(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);const s=Math.max(0,Math.round((m-n)/1000));const h=Math.floor(s/3600),mi=Math.floor(s%3600/60);return tr(`${h} h ${pad(mi)}`,`${h}h ${pad(mi)}m`);}
const legName=dk=>{const D=DECKS[dk]||{};return ((LEGS[D.legend]&&LEGS[D.legend].name)||D.title||dk).split(",")[0];};
const portrait=dk=>{const D=DECKS[dk]||{};const u=typeof avatarURL==="function"?avatarURL(D.legend):"";return `<span class="dlpic">${u?`<img src="${u}" alt="" onerror="this.remove()">`:""}</span>`;};
const dateLabel=k=>{const [y,m,d]=k.split("-").map(Number);try{return new Date(y,m-1,d).toLocaleDateString(tr("fr-FR","en-US"),{weekday:"long",day:"numeric",month:"long"});}catch(e){return k;}};

// --- Suivi d'« Annuler » / « Rejouer le tour » pendant une partie du défi
const UNDO=new Set();
(function hook(){const H=typeof APP_RUNTIME!=="undefined"&&APP_RUNTIME.history;if(!H){setTimeout(hook,500);return;}
  for(const m of ["undo","replayTurn"]){const f=H[m];if(typeof f!=="function")continue;H[m]=function(){try{if(G&&G.daily&&!G.over)UNDO.add(G.gid);}catch(e){}return f.apply(this,arguments);};}})();

// --- Lancer le défi
let armed=null, lvlOverride=false;
function play(){
  const c=challenge(today());if(!c)return;
  armed=c;window.NG_FORCE={first:c.first,pb:c.pb,ob:c.ob};
  try{closeModal();}catch(e){}
  if(typeof AI_LEVEL!=="undefined"){AI_LEVEL=c.lvl;lvlOverride=true;} // pour cette partie seulement (le réglage enregistré ne change pas)
  newGame(c.P,c.O);
}
VIEW.layer("newGame",{id:"daily:1",order:913,file:"legacy/daily.js",note:"défi du jour : marque la partie et rappelle les objectifs"},_ng=>function(){
  const c=armed;armed=null;
  if(!c&&lvlOverride){lvlOverride=false;try{AI_LEVEL=+APP_RUNTIME.storage.getItem("rb_ai_level")||2;}catch(e){AI_LEVEL=2;}}
  const r=_ng.apply(this,arguments);
  try{if(c&&G){G.daily={k:c.k,obj:c.obj,lvl:c.lvl};
    log(tr(`Défi du jour : gagne (★), puis ${c.obj.map(o=>lc(objLabel(o))).join(" et ")} (★ chacun).`,`Daily challenge: win (★), then ${c.obj.map(o=>lc(objLabel(o))).join(" and ")} (★ each).`),"P");}}catch(e){}
  return r;});

// --- Résultat à la fin de la partie
let reveal=null;
VIEW.layer("recordGame",{id:"daily:2",order:914,file:"legacy/daily.js",note:"défi du jour : étoiles, série"},_rg=>function(){
  const r=_rg.apply(this,arguments);
  try{const g=G;if(!g||!g.daily||!g.over||g.dailyDone)return r;g.dailyDone=true;
    const win=g.winner==="P";const met=g.daily.obj.map(o=>win&&!!(OBJ[o.id]&&OBJ[o.id].ok(g,o)));
    const s=win?1+met.filter(Boolean).length:0;
    const p=store();const d=p.daily.days[g.daily.k]||(p.daily.days[g.daily.k]={s:0,tries:0,first:null,met:[false,false]});
    d.tries++;if(d.first==null)d.first=s;if(s>d.s){d.s=s;d.t=Math.ceil(g.turnNo/2);d.sc=`${g.P.score}-${g.O.score}`;}
    d.met=d.met.map((x,i)=>x||met[i]);
    const keys=Object.keys(p.daily.days).sort();if(keys.length>90)for(const k of keys.slice(0,keys.length-90))delete p.daily.days[k];
    saveProfile(p);const st=streak();if(st>(p.daily.best||0)){const q=store();q.daily.best=st;saveProfile(q);}
    reveal={k:g.daily.k,s,win};
    setTimeout(()=>{try{toast(win?tr(`Défi du jour : ${starsTxt(s)} · série de ${st} jour${st>1?"s":""}`,`Daily challenge: ${starsTxt(s)} · ${st}-day streak`):tr("Défi du jour perdu : tu peux le retenter autant que tu veux aujourd'hui.","Daily challenge lost: you can retry as often as you like today."));}catch(e){}},1200);
  }catch(e){}
  return r;});

// --- Partage
async function share(){
  const c=challenge(today()),d=dayRes(today())||{s:0};const st=streak();
  const [y,m,dd]=c.k.split("-");
  const txt=[tr(`Riftbound Training · Défi du ${dd}/${m}`,`Riftbound Training · Daily ${m}/${dd}`),
    `${starsTxt(d.s)} · ${legName(c.P)} ${tr("contre","vs")} ${legName(c.O)}${d.t?` · ${d.t} ${tr("tours","turns")}`:""}`,
    tr(`Série : ${st} jour${st>1?"s":""}`,`Streak: ${st} day${st>1?"s":""}`),"https://riftboundtraining.com"].join("\n");
  try{if(navigator.share&&matchMedia("(hover:none)").matches){await navigator.share({text:txt});return;}}catch(e){}
  try{await navigator.clipboard.writeText(txt);toast(tr("Résultat copié : colle-le où tu veux.","Result copied: paste it anywhere."));}catch(e){prompt(tr("Copie ton résultat :","Copy your result:"),txt);}
}

// --- Fenêtre du défi
function show(){
  const c=challenge(today());if(!c)return;const d=dayRes(c.k);const st=streak(),best=Math.max(st,(profile().daily||{}).best||0);
  const lvlName=(typeof AI_LEVELS!=="undefined"&&AI_LEVELS[c.lvl]&&AI_LEVELS[c.lvl].name)||c.lvl;
  const met=(d&&d.met)||[false,false];
  const rows=[[tr("Gagner la partie","Win the game"),!!(d&&d.s>0)],...c.obj.map((o,i)=>[objLabel(o),!!met[i]])];
  let cal="";{let k=c.k;const arr=[];for(let i=0;i<14;i++){arr.unshift(k);k=dayBefore(k);}
    cal=arr.map(k=>{const r=dayRes(k);const s=r?r.s:0;const [,,dd]=k.split("-");return `<span class="dlday ${k===c.k?"now":""} ${s?"s"+s:(r?"lost":"")}" title="${es(dateLabel(k))}${r?` · ${starsTxt(s)}`:""}"><b>${+dd}</b><i>${s?"★".repeat(s):(r?"✕":"")}</i></span>`;}).join("");}
  const bf=k=>(BFS[k]&&BFS[k].name)||k;
  openModal(`<div class="dlmodal"><p class="dlkick">${tr("Défi du jour","Daily challenge")} · ${es(dateLabel(c.k))}</p>
  <div class="dlvs">${portrait(c.P)}<div><small>${tr("Ton deck","Your deck")}</small><b>${es((DECKS[c.P]||{}).title||c.P)}</b></div><span class="dlx">${tr("contre","vs")}</span><div><small>${tr("Le bot","The bot")} · ${es(lvlName)}</small><b>${es((DECKS[c.O]||{}).title||c.O)}</b></div>${portrait(c.O)}</div>
  <p class="dlsub">${tr("Champs","Battlefields")} : ${es(bf(c.pb))} · ${es(bf(c.ob))}. ${c.first==="P"?tr("Tu commences.","You go first."):tr("Le bot commence.","The bot goes first.")} ${tr("Tout le monde a le même défi aujourd'hui.","Everyone gets the same challenge today.")}</p>
  <ul class="dlobj">${rows.map(([l,ok])=>`<li class="${ok?"ok":""}"><span class="dlstar">★</span>${es(l)}${ok?`<em>${tr("réussi","done")}</em>`:""}</li>`).join("")}</ul>
  <div class="dlstats"><div><b>${d?d.s:0}<small>/3</small></b><span>${tr("étoiles aujourd'hui","stars today")}</span></div><div><b>${st}</b><span>${tr("jours de série","day streak")}</span></div><div><b>${best}</b><span>${tr("meilleure série","best streak")}</span></div><div><b>${d?d.tries:0}</b><span>${tr("essais","tries")}</span></div></div>
  <div class="dlcal">${cal}</div>
  <p class="dlnext">${tr("Prochain défi dans","Next challenge in")} ${untilNext()}</p>
  <div class="dlbtns"><button class="btn primary" id="dlplay">${d&&d.s===3?tr("Rejouer le défi","Play it again"):d&&d.s?tr("Retenter pour plus d'étoiles","Try again for more stars"):d?tr("Retenter le défi","Try again"):tr("Relever le défi","Take the challenge")}</button>${d&&d.s?`<button class="btn" id="dlshare">${tr("Partager mon résultat","Share my result")}</button>`:""}</div></div>`);
  const b=$("dlplay");if(b)b.onclick=play;const sh=$("dlshare");if(sh)sh.onclick=share;
}
window.showDaily=show;window.dailyChallenge=challenge;

// --- Bandeau sur l'accueil
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"daily:3",order:915,file:"legacy/daily.js",note:"accueil : bandeau « Défi du jour »"},_dh=>function(){const r=_dh.apply(this,arguments);try{
  const row=document.querySelector("#home .htoprow");if(!row||$("hdaily"))return r;
  const c=challenge(today());if(!c)return r;const d=dayRes(c.k);const st=streak();
  const b=document.createElement("button");b.id="hdaily";b.className="hdaily"+(d&&d.s?" done":"");
  b.innerHTML=`<span class="dlpics">${portrait(c.P)}${portrait(c.O)}</span><span class="dlmid"><small>${tr("Défi du jour","Daily challenge")}${st?` · ${tr("série","streak")} ${st}`:""}</small><b>${es(legName(c.P))} ${tr("contre","vs")} ${es(legName(c.O))}</b><span>${es(c.obj.map(objLabel).join(" · "))}</span></span><span class="dlright">${stars(d?d.s:0)}<small>${d&&d.s?tr("Partager ou retenter","Share or retry"):tr("Relever le défi","Take it")} →</small></span>`;
  b.onclick=show;row.insertAdjacentElement("afterend",b);
  if(reveal&&reveal.k===c.k){reveal=null;setTimeout(show,300);} // en revenant d'une partie du défi : afficher le résultat
}catch(e){}return r;});}

const st=document.createElement("style");st.textContent=`
.hdaily{display:flex;align-items:center;gap:16px;width:100%;margin:14px 0 4px;padding:14px 18px;border-radius:16px;border:1px solid #d9b45f88;background:linear-gradient(110deg,#2a2033,#17131f 55%,#1d1810);color:var(--ink,#f1e7cf);font:inherit;text-align:left;cursor:pointer;box-shadow:0 10px 30px #0006;transition:border-color .15s,transform .15s}
.hdaily:hover{border-color:#e8c674;transform:translateY(-1px)}
.hdaily:focus-visible{outline:2px solid #e8c674;outline-offset:2px}
.dlpics{display:flex;flex:none}.dlpics .dlpic:last-child{margin-left:-14px}
.dlpic{width:52px;height:52px;border-radius:50%;overflow:hidden;border:2px solid #d9b45f;background:#0b0a12;display:block;flex:none}
.dlpic img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block}
.dlmid{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.dlmid small{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#e8c674}
.dlmid b{font:700 18px Cinzel,Georgia,serif;color:#f4ead2}
.dlmid>span{font-size:13px;color:var(--muted,#a9a6b5)}
.dlright{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}
.dlright small{font-size:12px;color:#e8c674;font-weight:700}
.dlst{font-size:22px;letter-spacing:2px;color:#f0c75e;line-height:1}.dlst i{font-style:normal;color:#ffffff26}
.hdaily.done{border-color:#7fd18b88}
@media (max-width:640px){.hdaily{gap:10px;padding:12px}.dlpic{width:40px;height:40px}.dlmid b{font-size:15px}.dlmid>span{font-size:12px}.dlright small{display:none}.dlst{font-size:17px}}
.dlmodal .dlkick{margin:0 0 10px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#e8c674}
.dlvs{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.dlvs>div{display:flex;flex-direction:column;min-width:0;flex:1}.dlvs>div:last-of-type{text-align:right}
.dlvs small{font-size:11px;color:var(--muted,#a9a6b5);text-transform:uppercase;letter-spacing:.08em}.dlvs b{font:700 17px Cinzel,Georgia,serif}
.dlvs .dlpic{width:64px;height:64px}.dlx{font-weight:800;color:#e8c674}
.dlsub{font-size:13px;color:var(--muted,#a9a6b5);margin:10px 0}
.dlobj{list-style:none;padding:0!important;margin:12px 0!important;display:flex;flex-direction:column;gap:8px}
.dlobj li{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #ffffff1a;background:#ffffff08}
.dlobj li em{margin-left:auto;font-style:normal;font-size:12px;font-weight:800;color:#7fd18b}
.dlstar{font-size:18px;color:#ffffff30}.dlobj li.ok .dlstar{color:#f0c75e}.dlobj li.ok{border-color:#7fd18b66}
.dlstats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}
.dlstats>div{display:flex;flex-direction:column;align-items:center;padding:8px;border-radius:10px;background:#ffffff08;text-align:center}
.dlstats b{font-size:22px;color:#f4ead2}.dlstats b small{font-size:13px;color:var(--muted,#a9a6b5)}.dlstats span{font-size:11.5px;color:var(--muted,#a9a6b5)}
.dlcal{display:grid;grid-template-columns:repeat(14,1fr);gap:4px;margin:6px 0}
.dlday{display:flex;flex-direction:column;align-items:center;padding:4px 0;border-radius:7px;background:#ffffff08;font-size:11px;color:var(--muted,#a9a6b5);min-width:0}
.dlday b{font-weight:700}.dlday i{font-style:normal;font-size:9px;letter-spacing:-1px;color:#f0c75e;min-height:12px}
.dlday.lost i{color:#e0787088}.dlday.now{outline:1px solid #e8c674}.dlday.s1,.dlday.s2,.dlday.s3{background:#f0c75e1f;color:#f4ead2}
.dlnext{font-size:12.5px;color:var(--muted,#a9a6b5);margin:8px 0}
.dlbtns{display:flex;gap:8px;flex-wrap:wrap}
@media (max-width:640px){.dlstats{grid-template-columns:repeat(2,1fr)}.dlcal{grid-template-columns:repeat(7,1fr)}.dlvs{gap:8px;flex-wrap:nowrap}.dlvs .dlpic{width:42px;height:42px}.dlvs b{font-size:14px;overflow-wrap:anywhere}.dlvs small{font-size:10px}.dlx{font-size:12px}}
`;document.head.appendChild(st);
})();
