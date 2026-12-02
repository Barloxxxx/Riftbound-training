// =====================================================================
// Comparer deux versions d'un deck : différences, stats, résultats, duel simulé
// =====================================================================
function cmpCards(D){const a=[];for(const [k,n] of Object.entries(D.list||{}))for(let i=0;i<n;i++)a.push(k);if(D.champ&&C[D.champ])a.push(D.champ);return a;}
function cmpSummary(D){
  const c=cmpCards(D), N=Object.values(D.list||{}).reduce((x,y)=>x+y,0);
  const t={unit:0,spell:0,gear:0};let e=0;c.forEach(k=>{t[C[k].type]=(t[C[k].type]||0)+1;e+=C[k].e||0;});
  const cheap=Object.entries(D.list||{}).filter(([k])=>(C[k].e||0)<=2).reduce((x,[,n])=>x+n,0);
  const cheapU=Object.entries(D.list||{}).filter(([k])=>C[k].type==="unit"&&(C[k].e||0)<=2).reduce((x,[,n])=>x+n,0);
  const pStart=K=>N?Math.round(100*(1-hgMiss(N,K,4))):0, pT3=K=>N?Math.round(100*(1-hgMiss(N,K,7))):0;
  return {n:c.length,avg:c.length?e/c.length:0,t,cheap,cheapU,pCheap:pStart(cheap),pCheapU3:pT3(cheapU),late:c.filter(k=>(C[k].e||0)>=6).length};
}
function cmpResults(key){
  const D=DECKS[key];const H=(profile().history||[]).filter(x=>x.meKey?x.meKey===key:x.me===D.title);
  const w=H.filter(x=>x.win).length;return {n:H.length,w};
}
function showCompare(preA,preB){
  const keys=Object.keys(DECKS).filter(k=>k!=="train"&&k!=="net_guest").sort((a,b)=>(DECKS[a].custom?0:1)-(DECKS[b].custom?0:1)||DECKS[a].title.localeCompare(DECKS[b].title));
  const customs=keys.filter(k=>DECKS[k].custom);
  const A0=preA||customs[0]||"m_riven", B0=preB||customs.find(k=>k!==A0&&DECKS[k].legend===DECKS[A0].legend)||(DECKS["m_"+DECKS[A0].legend]&&"m_"+DECKS[A0].legend!==A0?"m_"+DECKS[A0].legend:keys.find(k=>k!==A0));
  const opt=sel=>keys.map(k=>`<option value="${k}" ${k===sel?"selected":""}>${DECKS[k].custom?"":""}${DECKS[k].title}</option>`).join("");
  openModal(`<h2>Comparer deux versions</h2><p class="sum">Choisis deux decks (par exemple ton deck et sa copie modifiée, ou ton deck et la liste de tournoi de la même Légende).</p>
   <div class="simform"><label>Version A<select id="cmpA">${opt(A0)}</select></label><label>Version B<select id="cmpB">${opt(B0)}</select></label></div>
   <div id="cmpbody"></div><button class="btn" id="cmpclose" style="margin-top:10px">Fermer</button>`);
  $("mbox").classList.add("wide");
  $("cmpclose").onclick=()=>{if(SIM)SIM.cancel=true;closeModal();};
  const draw=()=>{
    const a=$("cmpA").value,b=$("cmpB").value,DA=DECKS[a],DB2=DECKS[b];
    const LA=DA.list||{},LB=DB2.list||{};
    const all=[...new Set([...Object.keys(LA),...Object.keys(LB)])].sort((x,y)=>(C[x].e-C[y].e)||nm(x).localeCompare(nm(y)));
    const onlyA=[],onlyB=[],chg=[];let same=0;
    for(const k of all){const x=LA[k]||0,y=LB[k]||0;if(x===y){same+=x;continue;}if(!y)onlyA.push(`${x}× ${nm(k)}`);else if(!x)onlyB.push(`${y}× ${nm(k)}`);else chg.push(`${nm(k)} : ${x} → ${y}`);}
    const champ=DA.champ!==DB2.champ?`<p>Champion : <b>${nm(DA.champ)}</b> → <b>${nm(DB2.champ)}</b></p>`:"";
    const bfA=DA.bfs||[],bfB=DB2.bfs||[];const bfDiff=bfA.filter(x=>!bfB.includes(x)).length||bfB.filter(x=>!bfA.includes(x)).length;
    const rn=D=>Object.entries(D.runes||{}).filter(([,n])=>n).map(([d,n])=>`${n} ${DOMLABEL[d]}`).join(", ");
    const sA=cmpSummary(DA),sB=cmpSummary(DB2),rA=cmpResults(a),rB=cmpResults(b);
    const row=(l,va,vb,better)=>{const ca=better==="hi"?(va>vb?"good":va<vb?"bad":""):better==="lo"?(va<vb?"good":va>vb?"bad":""):"";const cb=better==="hi"?(vb>va?"good":vb<va?"bad":""):better==="lo"?(vb<va?"good":vb>va?"bad":""):"";return `<tr><td>${l}</td><td class="${ca}">${typeof va==="number"&&!Number.isInteger(va)?va.toFixed(1):va}</td><td class="${cb}">${typeof vb==="number"&&!Number.isInteger(vb)?vb.toFixed(1):vb}</td></tr>`;};
    const legSame=DA.legend===DB2.legend;
    $("cmpbody").innerHTML=`${legSame?"":`<p class="rvflag warn">Ces deux decks n'ont pas la même Légende : la comparaison reste possible, mais ce ne sont pas deux versions du même deck.</p>`}
     <div class="cmpgrid"><div><h3>Différences de liste</h3>
      ${!onlyA.length&&!onlyB.length&&!chg.length&&!champ?`<p class="sum">Les deux listes sont identiques (${same} cartes en commun).</p>`:`<p class="sum">${same} cartes en commun.</p>${champ}
      ${onlyA.length?`<p><b class="bad">− Seulement dans A :</b> ${onlyA.join(", ")}</p>`:""}${onlyB.length?`<p><b class="good">+ Seulement dans B :</b> ${onlyB.join(", ")}</p>`:""}${chg.length?`<p><b class="mid">≠ Nombre différent :</b> ${chg.join(", ")}</p>`:""}`}
      ${bfDiff?`<p>Champs de bataille : ${bfA.map(x=>BFS[x]?BFS[x].name:x).join(", ")} → ${bfB.map(x=>BFS[x]?BFS[x].name:x).join(", ")}</p>`:""}
      ${rn(DA)!==rn(DB2)?`<p>Runes : ${rn(DA)} → ${rn(DB2)}</p>`:""}</div>
     <div><h3>Stats</h3><table class="htable cmptable"><tr><th></th><th>A</th><th>B</th></tr>
      ${row("Coût moyen (énergie)",sA.avg,sB.avg,"lo")}${row("Unités",sA.t.unit||0,sB.t.unit||0)}${row("Sorts",sA.t.spell||0,sB.t.spell||0)}${row("Équipements",sA.t.gear||0,sB.t.gear||0)}
      ${row("Cartes à 2 énergie ou moins",sA.cheap,sB.cheap,"hi")}${row("Cartes à 6+ énergie",sA.late,sB.late,"lo")}
      ${row("% de main de départ avec une carte ≤ 2",sA.pCheap+" %",sB.pCheap+" %")}${row("% d'unité ≤ 2 énergie au tour 3",sA.pCheapU3+" %",sB.pCheapU3+" %")}
      ${row("Tes parties (V-D)",rA.n?`${rA.w}-${rA.n-rA.w} (${Math.round(100*rA.w/rA.n)} %)`:"—",rB.n?`${rB.w}-${rB.n-rB.w} (${Math.round(100*rB.w/rB.n)} %)`:"—")}</table></div></div>
     <h3>Duel simulé</h3><p class="sum">L'IA joue la version A puis la version B contre le même adversaire, le même nombre de fois.</p>
     <div class="simform"><label>Adversaire<select id="cmpO">${opt(G&&G.O&&DECKS[G.O.deckKey]&&G.O.deckKey!=="train"?G.O.deckKey:"m_kennen")}</select></label><label>Parties par version<select id="cmpN"><option>20</option><option selected>40</option><option>100</option></select></label></div>
     <div style="display:flex;gap:8px;margin:8px 0"><button class="btn primary" id="cmpgo">▶ Lancer le duel</button><button class="btn" id="cmpstop" disabled>■ Arrêter</button></div><div id="cmpout"></div>`;
    $("cmpgo").onclick=async()=>{
      if(G&&!G.over&&G.phase!=="mulligan"&&(G.active!=="P"||G.busy||G.combat||G.pay||G.choose)){$("cmpout").innerHTML=`<p class="rvflag warn">Lance le duel pendant ton tour, quand rien n'est en attente dans ta partie.</p>`;return;}
      const o=$("cmpO").value,n=+$("cmpN").value;$("cmpgo").disabled=true;$("cmpstop").disabled=false;
      const res={};
      const show=(cur,i)=>{const line=(k,lab)=>{const R=res[k];if(!R)return `<p>${lab} : ${cur===k?`en cours… ${i}/${n}`:"en attente"}</p>`;const s=simStats(R);const p=Math.round(100*s.p);return `<div class="cmpline"><b>${lab}</b><span class="mubar"><i class="${p>=55?"good":p<=45?"bad":"mid"}" style="width:${p}%"></i></span><b>${p} %</b><span class="sum">${s.wa}-${s.wb} · ± ${Math.round(100*s.ci)} pts${cur===k?` · ${i}/${n}`:""}</span></div>`;};
        let verdict="";if(res.A&&res.B&&!cur){const a2=simStats(res.A),b2=simStats(res.B);const d=Math.round(100*(b2.p-a2.p));const m=Math.round(100*Math.sqrt(a2.ci**2+b2.ci**2));verdict=`<p><b>${Math.abs(d)<=m?`Pas de différence nette entre les deux versions (écart de ${Math.abs(d)} pts, dans la marge de ± ${m} pts). Joue plus de parties pour départager.`:d>0?`La version B fait mieux : +${d} pts de victoires contre ${DECKS[o].title}.`:`La version A fait mieux : +${-d} pts de victoires contre ${DECKS[o].title}.`}</b></p>`;}
        $("cmpout")&&($("cmpout").innerHTML=line("A",`A · ${DECKS[a].title}`)+line("B",`B · ${DECKS[b].title}`)+verdict+`<p class="sum">Contre ${DECKS[o].title}, IA niveau Difficile. Rappel : l'IA joue les deux camps avec ses limites.</p>`);};
      for(const [k,d] of [["A",a],["B",b]]){
        res[k]=[];show(k,0);
        const R=await runSimulation(d,o,n,3,(i,R)=>{res[k]=R.slice();show(k,i);});
        res[k]=R; if(!$("cmpout")||R.length<n)break;
      }
      show(null,0); if($("cmpgo")){$("cmpgo").disabled=false;$("cmpstop").disabled=true;}
    };
    $("cmpstop").onclick=()=>{if(SIM)SIM.cancel=true;};
  };
  $("cmpA").onchange=draw;$("cmpB").onchange=draw;draw();
}
// Accès : gestionnaire de decks (bouton « Comparer ») et constructeur
const _sdmCMP=showDeckManager;
showDeckManager=function(){const r=_sdmCMP.apply(this,arguments);try{const imp=$("dimp");if(imp&&!$("dcmp")){imp.insertAdjacentHTML("afterend",'<button class="btn" id="dcmp">Comparer deux versions</button>');$("dcmp").onclick=()=>showCompare();}
  document.querySelectorAll("[data-ddup]").forEach(el=>{if(el.nextElementSibling&&el.nextElementSibling.dataset.dcmp)return;el.insertAdjacentHTML("afterend",`<button class="btn small" data-dcmp="${el.dataset.ddup}">Comparer</button>`);});
  document.querySelectorAll("[data-dcmp]").forEach(el=>el.onclick=()=>showCompare("u_"+el.dataset.dcmp));}catch(e){}return r;};
(function(){const s=document.createElement("style");s.textContent=`
.cmpgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:800px){.cmpgrid{grid-template-columns:1fr}}
.cmptable td.good{color:#7fd08f}.cmptable td.bad{color:#e07a7a}.cmpline{display:flex;gap:8px;align-items:center;margin:4px 0;flex-wrap:wrap}`;document.head.appendChild(s);})();
if(typeof drawHome==="function"){const _dhCMP=drawHome;drawHome=function(){const r=_dhCMP.apply(this,arguments);try{const m=$("hdman");if(m&&!$("hdcmp")){m.insertAdjacentHTML("afterend",'<button class="btn" id="hdcmp">Comparer</button>');$("hdcmp").onclick=()=>showCompare();}}catch(e){}return r;};}
