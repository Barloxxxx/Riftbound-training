// =====================================================================
// Statistiques de matchups : tes vrais résultats par deck et par adversaire
// =====================================================================
let MU={mode:"all",lvl:"all",deck:"all"};
function muFilter(H){
  return H.filter(x=>(MU.mode==="all"||x.mode===MU.mode)&&(MU.lvl==="all"||x.mode!=="ia"||String(x.lvl||2)===MU.lvl)&&(MU.deck==="all"||x.me===MU.deck));
}
function muAgg(H,key){const o={};for(const x of H){const k=key(x);const a=o[k]=o[k]||{n:0,w:0,t:0,leg:null};a.n++;if(x.win)a.w++;a.t+=x.turns||0;}return o;}
const muPct=a=>a.n?Math.round(100*a.w/a.n):0;
const muCls=p=>p>=60?"good":p<=40?"bad":"mid";
const muLeg=(H,field,val)=>{const x=H.find(y=>y[field==="me"?"me":"opp"]===val);return x?(field==="me"?x.meLeg:x.oppLeg):"";};
function muBar(a){const p=muPct(a);return `<span class="mubar"><i class="${muCls(p)}" style="width:${p}%"></i></span><b class="${muCls(p)}">${p} %</b>`;}
function muThumb(leg){const u=leg&&LEGEND_IMG[leg]?imgURL(LEGEND_IMG[leg]):"";return u?`<img class="muimg" src="${u}" alt="" onerror="this.remove()">`:"";}
function matchupPanelHTML(p){
  const all=p.history||[];
  const H=muFilter(all);
  const decks=[...new Set(all.map(x=>x.me))].sort();
  const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(([v,l])=>`<option value="${v}" ${String(cur)===String(v)?"selected":""}>${l}</option>`).join("")}</select>`;
  const filters=`<div class="hrow mufilters">${sel("mumode",[["all","Toutes les parties"],["ia","Contre le bot"],["online","En ligne"]],MU.mode)}${sel("mulvl",[["all","Tous niveaux de bot"],["1","Bot Facile"],["2","Bot Normal"],["3","Bot Difficile"]],MU.lvl)}${sel("mudeck",[["all","Tous mes decks"],...decks.map(d=>[d,d])],MU.deck)}</div>`;
  if(!H.length) return `<section class="hpanel"><h3>Mes matchups</h3>${filters}<p class="sum">${all.length?"Aucune partie avec ces filtres.":"Joue quelques parties : tes résultats par deck et par adversaire s'afficheront ici."}</p></section>`;
  const W=H.filter(x=>x.win).length;
  const byMe=muAgg(H,x=>x.me), byOpp=muAgg(H,x=>x.opp), pairs=muAgg(H,x=>x.me+"\u0001"+x.opp);
  const firstA=muAgg(H,x=>x.first===undefined?"?":x.first?"1":"2");
  const rowsMe=Object.entries(byMe).sort((a,b)=>b[1].n-a[1].n).map(([k,a])=>`<tr><td>${muThumb(muLeg(H,"me",k))}${esc(k)}</td><td>${a.w}-${a.n-a.w}</td><td>${muBar(a)}</td><td>${(a.t/a.n).toFixed(1)}</td></tr>`).join("");
  const rowsOpp=Object.entries(byOpp).sort((a,b)=>b[1].n-a[1].n).map(([k,a])=>`<tr><td>${muThumb(muLeg(H,"opp",k))}${esc(k)}</td><td>${a.w}-${a.n-a.w}</td><td>${muBar(a)}</td><td>${(a.t/a.n).toFixed(1)}</td></tr>`).join("");
  const P=Object.entries(pairs).map(([k,a])=>{const [m,o]=k.split("\u0001");return {m,o,a,p:muPct(a)};});
  const rowsPair=P.sort((x,y)=>y.a.n-x.a.n||y.p-x.p).slice(0,40).map(x=>`<tr><td>${esc(x.m)}</td><td>${muThumb(muLeg(H,"opp",x.o))}${esc(x.o)}</td><td>${x.a.w}-${x.a.n-x.a.w}</td><td>${muBar(x.a)}</td></tr>`).join("");
  const enough=P.filter(x=>x.a.n>=2);
  const best=[...enough].sort((x,y)=>y.p-x.p||y.a.n-x.a.n).filter(x=>x.p>=50).slice(0,3), worst=[...enough].sort((x,y)=>x.p-y.p||y.a.n-x.a.n).filter(x=>x.p<50).slice(0,3);
  const pill=x=>`<li><b>${esc(x.m)}</b> contre <b>${esc(x.o)}</b> : ${x.a.w}-${x.a.n-x.a.w} (${x.p} %)</li>`;
  const f1=firstA["1"],f2=firstA["2"];
  return `<section class="hpanel"><h3>Mes matchups</h3>${filters}
    <div class="hstats"><div><b>${H.length}</b><span>parties</span></div><div><b>${W}-${H.length-W}</b><span>bilan</span></div><div><b>${Math.round(100*W/H.length)} %</b><span>de victoires</span></div>${f1&&f2?`<div><b>${muPct(f1)} %</b><span>quand tu commences</span></div><div><b>${muPct(f2)} %</b><span>quand tu joues en second</span></div>`:""}</div>
    ${enough.length?`<div class="mubest"><div><h4>✓ Tes meilleurs matchups</h4><ul>${best.map(pill).join("")||"<li>Aucun pour l'instant.</li>"}</ul></div><div><h4>Tes matchups difficiles</h4><ul>${worst.map(pill).join("")||"<li>Aucun pour l'instant.</li>"}</ul></div></div>`:`<p class="sum">Joue au moins 2 parties sur un même matchup pour voir tes meilleurs et tes pires matchups.</p>`}
    <details open><summary><b>Par deck joué</b></summary><table class="htable mutable"><tr><th>Mon deck</th><th>V-D</th><th>Victoires</th><th>Tours moy.</th></tr>${rowsMe}</table></details>
    <details><summary><b>Par deck adverse</b></summary><table class="htable mutable"><tr><th>Adversaire</th><th>V-D</th><th>Victoires</th><th>Tours moy.</th></tr>${rowsOpp}</table></details>
    <details><summary><b>Détail de chaque matchup</b></summary><table class="htable mutable"><tr><th>Mon deck</th><th>Adversaire</th><th>V-D</th><th>Victoires</th></tr>${rowsPair}</table></details>
    <p class="sum">Calculé sur ton historique enregistré dans ce navigateur (200 dernières parties). Sur peu de parties, les pourcentages bougent beaucoup.</p></section>`;
}
// Onglet Profil : panneau ajouté après les statistiques générales
const _homeTabMU=homeTab;
homeTab=function(t,p,inGame){const h=_homeTabMU.apply(this,arguments);if(t!=="profile")return h;const i=h.indexOf('<section class="hpanel"><h3>Historique</h3>');const panel=matchupPanelHTML(p);return i>=0?h.slice(0,i)+panel+h.slice(i):h+panel;};
const _bindHomeMU=bindHome;
bindHome=function(t,p){const r=_bindHomeMU.apply(this,arguments);if(t==="profile"){[["mumode","mode"],["mulvl","lvl"],["mudeck","deck"]].forEach(([id,k])=>{const e=$(id);if(e)e.onchange=()=>{MU[k]=e.value;drawHome();};});}return r;};
// Fiche d'un deck : tes vrais résultats avec ce deck
const _sdlMU=showDecklist;
showDecklist=function(dk,mine){
  _sdlMU.apply(this,arguments);
  try{
    const D=DECKS[dk]; if(!D) return;
    const H=(profile().history||[]).filter(x=>x.meKey?x.meKey===dk:x.me===D.title);
    const box=$("mbox"); if(!box) return;
    const vs=G&&G.O&&G.P&&G.P.deckKey===dk?DECKS[G.O.deckKey]:null;
    let html;
    if(!H.length) html=`<p class="runekey">Tu n'as encore joué aucune partie avec ce deck.</p>`;
    else{
      const w=H.filter(x=>x.win).length, by=muAgg(H,x=>x.opp);
      const top=Object.entries(by).sort((a,b)=>b[1].n-a[1].n).slice(0,6).map(([k,a])=>`${esc(k)} ${a.w}-${a.n-a.w}`).join(" · ");
      const cur=vs&&by[vs.title]?` <b>Contre ${esc(vs.title)} : ${by[vs.title].w}-${by[vs.title].n-by[vs.title].w}.</b>`:"";
      html=`<p class="runekey"><b>Tes résultats avec ce deck :</b> ${w}-${H.length-w} (${Math.round(100*w/H.length)} %).${cur} ${top?"Par adversaire : "+top+".":""}</p>`;
    }
    const anchor=[...box.querySelectorAll("h3")].find(h=>/Matchups favorables|Comment jouer ce deck/.test(h.textContent));
    if(anchor) anchor.insertAdjacentHTML("beforebegin",html); else box.insertAdjacentHTML("beforeend",html);
  }catch(e){}
};
(function(){const s=document.createElement("style");s.textContent=`
.mufilters select{font:inherit;padding:4px 6px;border-radius:7px;background:var(--panel2);color:var(--ink);border:1px solid var(--line)}
.mubar{display:inline-block;width:90px;height:8px;border-radius:5px;background:var(--panel2);vertical-align:middle;margin-right:6px;overflow:hidden}.mubar i{display:block;height:100%}
.mubar i.good{background:#4caf6a}.mubar i.mid{background:#c8a24a}.mubar i.bad{background:#c05050}
b.good{color:#7fd08f}b.mid{color:#e0c070}b.bad{color:#e07a7a}
.muimg{width:22px;height:22px;object-fit:cover;object-position:50% 20%;border-radius:5px;vertical-align:middle;margin-right:6px}
.mubest{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0}.mubest h4{margin:4px 0}.mubest ul{margin:0;padding-left:18px}
@media(max-width:700px){.mubest{grid-template-columns:1fr}}.mutable td{vertical-align:middle}`;document.head.appendChild(s);})();
