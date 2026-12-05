// =====================================================================
// Match BO3 contre le bot : 2 manches gagnantes, sideboard de 10 cartes max
// (échanges 1 pour 1 entre les manches), un champ de bataille différent à
// chaque manche, le perdant de la manche précédente choisit qui commence.
// =====================================================================
let MATCH=null;
let BO3_FMT=(()=>{try{return APP_RUNTIME.storage.getItem("rb_format")||"bo1";}catch(e){return "bo1";}})();
let BO3_ARM=false; let BO3_LAUNCH=false;
const SIDE_MAX=10;
const LSx={get:(k,d)=>{try{return JSON.parse(APP_RUNTIME.storage.getItem(k))??d;}catch(e){return d;}},set:(k,v)=>{try{APP_RUNTIME.storage.setItem(k,JSON.stringify(v));}catch(e){}}};

// ---------- Outils cartes ----------
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const legalPool=D=>typeof poolFor==="function"?poolFor({legend:D.legend}):[];
function copiesByName(main,side,champ){const m={};const add=(k,n)=>{m[nm(k)]=(m[nm(k)]||0)+n;};for(const [k,n] of Object.entries(main||{}))add(k,n);for(const [k,n] of Object.entries(side||{}))add(k,n);if(champ)add(champ,1);return m;}
function canAddSide(D,side,k){
  if(sum(side)>=SIDE_MAX) return false;
  const by=copiesByName(D.list,side,D.champ); const c=C[k];
  if((by[nm(k)]||0)>=(c&&c.unique?1:3)&&nm(k)!=="Spiderling") return false;
  if(sigLegend(k)){const sig=[...Object.entries(D.list),...Object.entries(side)].filter(([x])=>sigLegend(x)).reduce((a,[,n])=>a+n,0);if(sig>=3)return false;}
  return true;
}
function tagsOf(k){
  const c=C[k]||{}, t=(c.text||"").toLowerCase().replace(/recycl\w* (?:autant de |\d+ )?runes?/g,"");
  return {gearHate:/équipement|gear/.test(t)&&/(détrui|tue|élimin|bannis|recycle|renvoie)/.test(t),
    counter:c.speed==="counter"||/contre (un|le) sort|counter/.test(t),
    removal:c.type==="spell"&&/(inflige|tue|détrui|élimin|bannis|étourdi)/.test(t),
    react:c.speed==="reaction"||c.speed==="counter", cheap:(c.e||0)<=2, unit:c.type==="unit"};
}
// sideboard suggéré automatiquement (decks de tournoi sans sideboard publié)
function autoSide(D){
  const score=k=>{const g=tagsOf(k),c=C[k];let s=0;if(g.counter)s+=3;if(g.gearHate)s+=3;if(g.removal)s+=2;if(g.react)s+=1.5;if(g.cheap)s+=0.8;if(g.unit&&c.might>=4&&c.e<=4)s+=0.6;if(D.list[k])s-=1.2;return s;};
  const cand=legalPool(D).filter(k=>score(k)>1.5).sort((a,b)=>score(b)-score(a)||nm(a).localeCompare(nm(b)));
  const side={};
  for(const k of cand){for(let i=0;i<2&&canAddSide(D,side,k);i++)side[k]=(side[k]||0)+1;if(sum(side)>=SIDE_MAX)break;}
  return side;
}
function sideOf(key){
  const D=DECKS[key]; const saved=LSx.get("rb_sides",{})[key];
  if(saved) return {...saved};
  if(D.side&&sum(D.side)) return {...D.side};
  return autoSide(D);
}
function saveSide(key,side){
  const all=LSx.get("rb_sides",{}); all[key]=side; LSx.set("rb_sides",all);
  if(key.startsWith("u_")&&typeof loadDecks==="function"){const id=key.slice(2);const ds=loadDecks();const d=ds.find(x=>x.id===id);if(d){d.side=side;saveDecks(ds);}}
}
// profil de l'adversaire (pour le sideboarding du bot)
function deckProfile(list){
  let gear=0,spells=0,units=0,cheap=0;
  for(const [k,n] of Object.entries(list)){const c=C[k];if(!c)continue;if(c.type==="gear")gear+=n;else if(c.type==="spell")spells+=n;else if(c.type==="unit"){units+=n;if(c.e<=2)cheap+=n;}}
  return {gear,spells,units,cheap};
}
function cardValueVs(k,P){
  const g=tagsOf(k);let v=1;
  if(g.gearHate) v+=P.gear>=5?1.2:-0.8;
  if(g.counter) v+=P.spells>=12?0.8:-0.4;
  if(g.removal) v+=P.cheap>=10?0.5:0.2;
  if(g.cheap&&g.unit) v+=P.cheap>=10?0.3:0;
  return v;
}
function aiSideboard(main,side,oppList){
  const P=deckProfile(oppList); main={...main}; side={...side}; let swaps=0;
  for(let it=0;it<4;it++){
    const sideBest=Object.keys(side).filter(k=>side[k]>0).sort((a,b)=>cardValueVs(b,P)-cardValueVs(a,P))[0];
    const mainWorst=Object.keys(main).filter(k=>main[k]>0).sort((a,b)=>cardValueVs(a,P)-cardValueVs(b,P))[0];
    if(!sideBest||!mainWorst||cardValueVs(sideBest,P)<=cardValueVs(mainWorst,P)+0.6) break;
    main[mainWorst]--; if(!main[mainWorst])delete main[mainWorst]; side[mainWorst]=(side[mainWorst]||0)+1;
    side[sideBest]--; if(!side[sideBest])delete side[sideBest]; main[sideBest]=(main[sideBest]||0)+1; swaps++;
  }
  return {main,side,swaps};
}
// ---------- Déroulé du match ----------
function startBo3(pk,ok){
  MATCH={on:true,pk,ok,lvl:typeof AI_LEVEL!=="undefined"?AI_LEVEL:2,n:1,wins:{P:0,O:0},games:[],used:{P:[],O:[]},
    mainP:{...DECKS[pk].list},mainO:{...DECKS[ok].list},sideP:sideOf(pk),sideO:sideOf(ok),startP:null,
    coin:Math.random()<.5?"P":"O"};
  MATCH.startP={main:{...MATCH.mainP},side:{...MATCH.sideP}};
  showBetween();
}
function aiPickBF(){const free=DECKS[MATCH.ok].bfs.filter(b=>!MATCH.used.O.includes(b));return free[Math.floor(Math.random()*free.length)]||DECKS[MATCH.ok].bfs[0];}
function showBetween(){
  const M=MATCH, n=M.n, DP=DECKS[M.pk], DO=DECKS[M.ok];
  const last=M.games[M.games.length-1];
  // qui choisit de commencer : manche 1 = pile ou face ; ensuite le perdant de la manche précédente
  const chooser=n===1?M.coin:(last.win==="P"?"O":"P");
  let first=chooser==="O"?"O":null; // le bot choisit toujours de commencer
  const free=DP.bfs.filter(b=>!M.used.P.includes(b));
  let bf=free[0], sel=null;
  const work={main:{...M.mainP},side:{...M.sideP}};
  const draw=()=>{
    const mainRows=Object.entries(work.main).sort((a,b)=>(C[a[0]].e-C[b[0]].e)||nm(a[0]).localeCompare(nm(b[0])));
    const sideRows=Object.entries(work.side).filter(([,v])=>v>0).sort((a,b)=>(C[a[0]].e-C[b[0]].e)||nm(a[0]).localeCompare(nm(b[0])));
    const chip=(k,v,zone)=>{const c=C[k];const diff=zone==="m"?(v-(M.startP.main[k]||0)):0;return `<button class="b3c ${zone==="m"&&sel===k?"on":""} ${diff>0?"in":""}" data-b${zone}="${k}" title="${(c.text||"").replace(/"/g,"&quot;")}"><span class="b3e">${c.e}</span><span class="b3n">${nm(k)}</span><span class="b3x">×${v}</span></button>`;};
    const changed=Object.keys({...work.main,...M.startP.main}).reduce((a,k)=>a+Math.max(0,(work.main[k]||0)-(M.startP.main[k]||0)),0);
    openModal(`<div class="b3top"><h2 style="margin:0">BO3 · Manche ${n}</h2><span class="b3score">Toi <b>${M.wins.P}</b> – <b>${M.wins.O}</b> Bot</span></div>
      <p class="sum">${DP.title} contre ${DO.title}. Premier à 2 manches gagnées. ${n>1?`Manche ${n-1} : ${last.win==="P"?"victoire":"défaite"} ${last.score}.`:""}</p>
      <div class="b3grid">
       <div class="b3box"><h3>1. Qui commence ?</h3>
        ${chooser==="P"?`<p class="sum">${n===1?"Tu as gagné le tirage au sort":"Tu as perdu la manche précédente"} : à toi de choisir.</p>
          <div class="b3row"><button class="btn small ${first==="P"?"primary":""}" data-first="P">Je commence</button><button class="btn small ${first==="O"?"primary":""}" data-first="O">Je joue en second</button></div>`
        :`<p class="sum">${n===1?"Le bot a gagné le tirage au sort":"Le bot a perdu la manche précédente"} : elle choisit de <b>commencer</b>.</p>`}
       </div>
       <div class="b3box"><h3>2. Ton champ de bataille</h3><p class="sum">${n>1?"Un champ déjà joué dans ce match n'est plus disponible.":"Choisis-en un parmi tes 3."}</p>
        <div class="b3row">${DP.bfs.map(b=>{const u=M.used.P.includes(b);return `<button class="btn small ${bf===b?"primary":""}" data-bf="${b}" ${u?"disabled":""} title="${(BFS[b].text||BFS[b].eff||"").replace(/"/g,"&quot;")}">${BFS[b].name}${u?" (joué)":""}</button>`;}).join("")}</div>
        <p class="sum b3bfeff">${BFS[bf]?BFS[bf].eff||"":""}</p></div>
      </div>
      <div class="b3box"><h3>3. Sideboard ${n===1?"":"(échanges 1 pour 1)"}</h3>
       ${n===1?`<p class="sum">Ton sideboard (${sum(work.side)}/${SIDE_MAX}) servira entre les manches. ${LSx.get("rb_sides",{})[M.pk]||DP.side&&sum(DP.side)?"":"Les decks de tournoi n'ont pas de sideboard publié : celui-ci est une <b>suggestion automatique</b> (réactions, anti-équipement, dégâts)."} Tu peux le modifier.</p>
         <div class="b3list">${sideRows.map(([k,v])=>chip(k,v,"s")).join("")||"<i class='sum'>vide</i>"}</div>
         <div class="b3row"><button class="btn small" id="b3edit">Modifier mon sideboard</button></div>`
       :`<p class="sum">Clique une carte de ton deck, puis une carte du sideboard pour les échanger. ${changed?`<b>${changed} carte(s) changée(s)</b> par rapport au deck d'origine.`:""} Le bot ajuste aussi son deck.</p>
         <div class="b3cols"><div><h4>Deck (${sum(work.main)+1} cartes, champion compris)</h4><div class="b3list">${mainRows.map(([k,v])=>chip(k,v,"m")).join("")}</div></div>
         <div><h4>Sideboard (${sum(work.side)})</h4><div class="b3list">${sideRows.map(([k,v])=>chip(k,v,"s")).join("")||"<i class='sum'>vide</i>"}</div></div></div>
         <div class="b3row"><button class="btn small" id="b3reset">↺ Revenir au deck d'origine</button></div>`}
      </div>
      <div class="b3row" style="margin-top:10px"><button class="btn primary" id="b3go" ${chooser==="P"&&!first?"disabled":""}>Lancer la manche ${n}</button><button class="btn" id="b3quit">${n===1?"Annuler":"Abandonner le match"}</button></div>`);
    $("mbox").classList.add("wide");
    document.querySelectorAll("[data-first]").forEach(b=>b.onclick=()=>{first=b.dataset.first;draw();});
    document.querySelectorAll("[data-bf]").forEach(b=>b.onclick=()=>{bf=b.dataset.bf;draw();});
    document.querySelectorAll("[data-bm]").forEach(b=>b.onclick=()=>{sel=sel===b.dataset.bm?null:b.dataset.bm;draw();});
    document.querySelectorAll("[data-bs]").forEach(b=>b.onclick=()=>{
      if(n===1) return; const k=b.dataset.bs;
      if(!sel){toast("Clique d'abord la carte de ton deck à sortir.");return;}
      work.main[sel]--; if(!work.main[sel])delete work.main[sel]; work.side[sel]=(work.side[sel]||0)+1;
      work.side[k]--; if(!work.side[k])delete work.side[k]; work.main[k]=(work.main[k]||0)+1; sel=null; draw();});
    if($("b3reset")) $("b3reset").onclick=()=>{work.main={...M.startP.main};work.side={...M.startP.side};sel=null;draw();};
    if($("b3edit")) $("b3edit").onclick=()=>editSide(M.pk,work.side,s=>{work.side=s;M.sideP=s;M.startP.side={...s};saveSide(M.pk,s);showBetweenKeep();});
    $("b3quit").onclick=()=>{if(n>1&&!confirm("Abandonner le match ?"))return;MATCH=null;closeModal();if(typeof showHome==="function"&&!G)showHome();};
    $("b3go").onclick=()=>{
      M.mainP=work.main; M.sideP=work.side;
      if(n>1){const r=aiSideboard(M.mainO,M.sideO,M.mainP);M.mainO=r.main;M.sideO=r.side;M.aiSwaps=r.swaps;}
      const ob=(()=>{let b=aiPickBF();if(b===bf){const alt=DO.bfs.filter(x=>x!==bf&&!M.used.O.includes(x));if(alt.length)b=alt[0];}return b;})();
      M.cur={first:first||"O",pb:bf,ob};
      launchGame();
    };
  };
  const showBetweenKeep=()=>draw();
  draw();
}
function launchGame(){
  const M=MATCH;
  const def=(k,v)=>Object.defineProperty(DECKS,k,{value:v,enumerable:false,configurable:true,writable:true});
  def("bo3P",Object.assign({},DECKS[M.pk],{list:{...M.mainP},bo3base:M.pk}));
  def("bo3O",Object.assign({},DECKS[M.ok],{list:{...M.mainO},bo3base:M.ok}));
  window.NG_FORCE={first:M.cur.first,pb:M.cur.pb,ob:M.cur.ob};
  closeModal(); BO3_LAUNCH=true;
  try{APP_RUNTIME.preferences.setDecks(M.pk,M.ok);newGame("bo3P","bo3O");}finally{BO3_LAUNCH=false;}
  try{log(`BO3 · Manche ${M.n} — score du match : toi ${M.wins.P} – ${M.wins.O} bot.${M.n>1&&M.aiSwaps?` Le bot a échangé ${M.aiSwaps} carte(s) avec son sideboard.`:""}`,"S");render();}catch(e){}
}
function editSide(key,side,done){
  const D=DECKS[key]; let s={...side}, q="";
  const pool=legalPool(D);
  const draw=()=>{
    const list=pool.filter(k=>!q||nm(k).toLowerCase().includes(q)||(C[k].text||"").toLowerCase().includes(q)).sort((a,b)=>(C[a].e-C[b].e)||nm(a).localeCompare(nm(b)));
    $("b3pool").innerHTML=list.slice(0,150).map(k=>{const c=C[k],inMain=D.list[k]||0,n=s[k]||0,ok=canAddSide(D,s,k);
      return `<div class="b3pr"><span class="b3e">${c.e}</span><span class="b3n" title="${(c.text||"").replace(/"/g,"&quot;")}">${nm(k)}${inMain?` <small>(${inMain} dans le deck)</small>`:""}</span><button class="btn small" data-rm="${k}" ${n?"":"disabled"}>−</button><b>${n}</b><button class="btn small" data-add="${k}" ${ok?"":"disabled"}>+</button></div>`;}).join("")||"<p class='sum'>Aucune carte.</p>";
    $("b3sn").textContent=`${sum(s)}/${SIDE_MAX}`;
    document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const k=b.dataset.add;if(canAddSide(D,s,k)){s[k]=(s[k]||0)+1;draw();}});
    document.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const k=b.dataset.rm;if(s[k]){s[k]--;if(!s[k])delete s[k];draw();}});
  };
  openModal(`<h2>Sideboard : ${D.title} (<span id="b3sn"></span>)</h2>
    <p class="sum">10 cartes maximum. La limite de 3 exemplaires (1 pour les Uniques) compte le deck et le sideboard ensemble.</p>
    <div class="b3row"><input id="b3q" placeholder="Chercher une carte ou un mot (ex. équipement, contre)…"><button class="btn small" id="b3auto">Suggestion automatique</button><button class="btn small" id="b3clr">Vider</button></div>
    <div id="b3pool" class="b3pool"></div>
    <div class="b3row" style="margin-top:10px"><button class="btn primary" id="b3ok">Enregistrer ce sideboard</button><button class="btn" id="b3cancel">Annuler</button></div>`);
  $("mbox").classList.add("wide");
  $("b3q").oninput=e=>{q=e.target.value.toLowerCase().trim();draw();};
  $("b3auto").onclick=()=>{s=autoSide(D);draw();};
  $("b3clr").onclick=()=>{s={};draw();};
  $("b3ok").onclick=()=>{closeModal();done(s);};
  $("b3cancel").onclick=()=>{closeModal();done(side);};
  draw();
}
// fin d'une manche : on l'enregistre dans le match et on adapte la fenêtre de fin
function bo3OnEnd(){
  const M=MATCH; if(!M||!M.on||!G||!G.over||M.recorded===G.gid+"|"+M.n) return;
  if(G.P.deckKey!=="bo3P") return;
  M.recorded=G.gid+"|"+M.n;
  const win=G.winner==="P"?"P":"O";
  M.wins[win]++; M.games.push({win,score:`${G.P.score}-${G.O.score}`,first:G.first,pb:M.cur.pb,ob:M.cur.ob});
  M.used.P.push(M.cur.pb); M.used.O.push(M.cur.ob);
  M.over=M.wins.P>=2||M.wins.O>=2;
  try{const p=profile();p.bo3=p.bo3||{w:0,l:0};if(M.over){M.wins.P>=2?p.bo3.w++:p.bo3.l++;saveProfile(p);}}catch(e){}
}
function bo3EndPanel(){
  const M=MATCH; const box=$("mbox"); if(!M||!box||$("b3panel")) return;
  const again=$("again"), pick=$("pick"); if(!again) return;
  const rows=M.games.map((g,i)=>`<span class="b3g ${g.win==="P"?"w":"l"}">M${i+1} ${g.win==="P"?"✓":"✗"} ${g.score}</span>`).join("");
  const d=document.createElement("div"); d.id="b3panel"; d.className="b3box";
  d.innerHTML=M.over?`<h3>${M.wins.P>=2?"Match gagné !":"Match perdu"} ${M.wins.P}–${M.wins.O}</h3><div class="b3row">${rows}</div>`
    :`<h3>BO3 : toi ${M.wins.P} – ${M.wins.O} bot</h3><div class="b3row">${rows}</div><p class="sum">Prochaine manche : ${M.games[M.games.length-1].win==="P"?"le bot a perdu, c'est lui qui choisit qui commence":"tu as perdu, c'est toi qui choisis qui commence"} ; chacun change de champ de bataille et peut utiliser son sideboard.</p>`;
  (box.querySelector("h2")||box.firstChild).after(d);
  if(M.over){
    again.textContent="Nouveau BO3 (mêmes decks)"; again.onclick=()=>{closeModal();startBo3(M.pk,M.ok);};
    pick.textContent="Changer de decks"; const op=pick.onclick; pick.onclick=()=>{MATCH=null;op&&op();};
  } else {
    again.textContent=`Manche ${M.n+1} →`; again.onclick=()=>{M.n++;showBetween();};
    pick.textContent="Abandonner le match"; pick.onclick=()=>{if(!confirm("Abandonner le match ?"))return;MATCH=null;closeModal();showDeckPicker();};
  }
}
// ---------- Branchements ----------

VIEW.layer("newGame",{id:"bo3:204",order:80,file:"legacy/bo3.js",note:""},_newGameB3=>function(pk,ok){
  const inSim=typeof SIM!=="undefined"&&SIM;
  if(BO3_ARM&&!BO3_LAUNCH&&!inSim&&!(typeof NET!=="undefined"&&NET.on)){BO3_ARM=false;startBo3(pk,ok);return;}
  BO3_ARM=false;
  if(!BO3_LAUNCH&&!inSim&&MATCH&&pk!=="bo3P") MATCH=null; // une autre partie annule le match en cours
  return _newGameB3.apply(this,arguments);
});

VIEW.layer("recordGame",{id:"bo3:212",order:10,file:"legacy/bo3.js",note:""},_recordGameB3=>function(){
  const r=_recordGameB3.apply(this,arguments);
  try{const p=profile();const h=p.history[0];if(h&&(h.meKey==="bo3P"||h.oppKey==="bo3O")){h.meKey=DECKS.bo3P.bo3base;h.oppKey=DECKS.bo3O.bo3base;h.bo3=MATCH?MATCH.n:1;saveProfile(p);}}catch(e){}
  return r;
});

VIEW.layer("render",{id:"bo3:218",order:210,file:"legacy/bo3.js",note:""},_renderB3=>function(){
  const r=_renderB3.apply(this,arguments);
  try{if(MATCH&&G&&G.over&&G.P.deckKey==="bo3P"){bo3OnEnd();if($("modal").classList.contains("show")&&$("again"))bo3EndPanel();}}catch(e){}
  return r;
});
// choix du format dans « Nouvelle partie »
(function(){
  const box=$("mbox");
  const add=()=>{
    const st=box.querySelector("#startgame"); if(!st||box.querySelector("#b3fmt")||$("mbox").dataset.lobby) return;
    const anchor=box.querySelector("#ailevel"); if(!anchor) return;
    const d=document.createElement("div"); d.id="b3fmt"; d.className="ailevel";
    const draw=()=>{d.innerHTML=`<h3>Format</h3><div class="ailvl"><button class="btn small ${BO3_FMT==="bo1"?"primary":""}" data-fmt="bo1">Partie simple</button><button class="btn small ${BO3_FMT==="bo3"?"primary":""}" data-fmt="bo3">BO3 avec sideboard</button></div><p class="sum">${BO3_FMT==="bo3"?"Comme en tournoi : 2 manches gagnantes, tu choisis ton champ de bataille (un différent à chaque manche), et entre les manches tu échanges des cartes avec ton sideboard (10 max, 1 pour 1). Le perdant d'une manche choisit qui commence la suivante.":"Une seule partie, champs de bataille tirés au hasard."}</p>`;
      d.querySelectorAll("[data-fmt]").forEach(el=>el.onclick=()=>{BO3_FMT=el.dataset.fmt;try{APP_RUNTIME.storage.setItem("rb_format",BO3_FMT);}catch(e){}draw();});};
    draw(); anchor.before(d);
  };
  new MutationObserver(add).observe(box,{childList:true,subtree:true});
  document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest("#startgame")&&BO3_FMT==="bo3"&&$("b3fmt"))BO3_ARM=true;},true);
  const s=document.createElement("style");
  s.textContent=`.b3top{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.b3score{font-family:var(--display);font-size:18px;margin-left:auto}.b3score b{color:var(--gold);font-size:22px}
.b3grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:700px){.b3grid{grid-template-columns:1fr}}
.b3box{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0}.b3box h3{margin:0 0 4px}
.b3row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:4px 0}.b3row input{flex:1;min-width:180px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px 9px;font:inherit}
.b3cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:700px){.b3cols{grid-template-columns:1fr}}.b3cols h4{margin:4px 0;font-size:13px;color:var(--muted)}
.b3list{display:flex;flex-wrap:wrap;gap:4px;max-height:260px;overflow:auto}
.b3c{display:inline-flex;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:7px;padding:3px 7px;color:var(--ink);font:inherit;font-size:12px;cursor:pointer}
.b3c.on{outline:2px solid var(--gold)}.b3c.in{border-color:var(--good)}.b3c:hover{border-color:var(--gold)}
.b3e{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#fff;color:#111;font-size:11px;font-weight:700;flex:0 0 auto}.b3x{color:var(--muted)}
.b3pool{max-height:50vh;overflow:auto;display:flex;flex-direction:column;gap:3px}
.b3pr{display:flex;gap:8px;align-items:center;padding:3px 6px;border-radius:6px;background:var(--panel2)}.b3pr .b3n{flex:1;font-size:13px}.b3pr small{color:var(--muted)}.b3pr b{min-width:14px;text-align:center}
.b3g{padding:3px 8px;border-radius:999px;border:1px solid var(--line);font-size:12px;font-weight:700}.b3g.w{border-color:var(--good);color:var(--good)}.b3g.l{border-color:var(--bad);color:#f2a3a0}`;
  document.head.appendChild(s);
})();
