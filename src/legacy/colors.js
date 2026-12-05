// =====================================================================
// « Couleurs » : cartes piliers, duos fréquents et mécaniques par couleur de runes
// (calculé à partir des decklists du simulateur — remplace l'ancien onglet Combos)
// =====================================================================
(function(){
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const DOMS=[["F","Fureur","#e2554f"],["Ca","Calme","#3fae5a"],["M","Esprit","#3a8de0"],["B","Corps","#e8913a"],["Ch","Chaos","#9a5ad8"],["Or","Ordre","#e9c46a"]];
const DN=Object.fromEntries(DOMS.map(d=>[d[0],d[1]])),DC=Object.fromEntries(DOMS.map(d=>[d[0],d[2]]));
const KW=[
 ["Accélération",/accelerate|accélération/i,"Payer un coût en plus pour que l'unité arrive prête à agir."],
 ["Bouclier",/shield|bouclier/i,"Bonus de Might quand l'unité défend."],
 ["Tank",/\btank\b/i,"Doit recevoir les dégâts de combat en premier : protège les autres."],
 ["Protection",/deflect|\bprotection\b/i,"Les sorts adverses qui la ciblent coûtent plus cher."],
 ["Caché",/hidden|caché/i,"Se pose face cachée sur un champ pour être jouée plus tard en surprise."],
 ["Embuscade",/ambush|embuscade/i,"Peut être jouée en réaction directement sur un champ en combat."],
 ["Agonie",/deathknell|agonie/i,"Effet bonus quand l'unité est éliminée."],
 ["Puissante",/mighty|puissante|5\+ ?might|5 might ou plus/i,"Bonus quand une unité atteint 5 Might ou plus."],
 ["Assaut",/assault|assaut/i,"Bonus de Might quand l'unité attaque."],
 ["Gank",/ganking|\bgank\b/i,"Peut se déplacer d'un champ à un autre."],
 ["Légion",/legion|légion/i,"Effet bonus si tu as déjà joué une autre carte ce tour."],
 ["Vision",/vision/i,"Regarde le dessus de ton deck quand tu la joues."],
 ["Temporaire",/temporary|temporaire/i,"Unité qui disparaît au début de ton prochain tour."],
 ["Jetons",/jeton|token/i,"Crée des unités ou équipements supplémentaires."],
 ["Pioche",/pioche|draw/i,"Fait piocher des cartes : garde la main pleine."],
 ["Retrait",/inflige|élimin|tue |détrui|kill|dégât/i,"Retire ou blesse les unités adverses."],
 ["Réaction",/réaction|reaction/i,"Se joue pendant le tour adverse ou en plein combat."],
 ["Équipement",/équipe|equip/i,"S'attache aux unités pour les renforcer."],
];
let DATA=null;
function build(){
  const decks=[];
  for(const [key,D] of Object.entries(DECKS)){
    if(!key.startsWith("m_")||D.aiOnly||!D.list)continue;
    const doms=new Set();const list={};
    for(const [k,q] of Object.entries(D.list)){const c=C[k];if(!c||c.type==="rune"||c.type==="legend"||c.type==="battlefield")continue;list[k]=q;
      (Array.isArray(c.dom)?c.dom:[c.dom]).forEach(x=>x&&DN[x]&&doms.add(x));}
    const ds=[...doms].sort((a,b)=>DOMS.findIndex(d=>d[0]===a)-DOMS.findIndex(d=>d[0]===b));
    decks.push({key,D,list,doms:ds,pair:ds.slice(0,2).join("+")});
  }
  DATA={decks};
}
function pick(sel){ // decks correspondant à 1 ou 2 couleurs
  if(!DATA)build();
  return DATA.decks.filter(d=>sel.every(s=>d.doms.includes(s))&&(sel.length<2||d.doms.length<=2||sel.every(s=>d.doms.slice(0,2).includes(s))));
}
function stats(sel){
  const ds=pick(sel),n=ds.length;
  const cnt={},cop={};
  ds.forEach(d=>Object.entries(d.list).forEach(([k,q])=>{cnt[k]=(cnt[k]||0)+1;cop[k]=(cop[k]||0)+q;}));
  const core=Object.keys(cnt).filter(k=>{const c=C[k];return c&&(sel.length===1?[c.dom].flat().includes(sel[0]):true)&&c.type!=="token";})
    .sort((a,b)=>cnt[b]-cnt[a]||cop[b]-cop[a]).slice(0,16).map(k=>({k,n:cnt[k],avg:cop[k]/cnt[k]}));
  // duos : cartes souvent ensemble (parmi les 30 plus jouées)
  const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||cop[b]-cop[a]).slice(0,30);
  const duo=[];
  for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){const a=top[i],b=top[j];let t=0,w=0;
    ds.forEach(d=>{if(d.list[a]&&d.list[b]){t++;w+=Math.min(d.list[a],d.list[b]);}});
    if(t)duo.push({a,b,t,w,s:t*10+w+(shared(a,b)?6:0)});}
  duo.sort((x,y)=>y.s-x.s);
  const seen={};const duos=[];for(const d of duo){if((seen[d.a]||0)>=2||(seen[d.b]||0)>=2)continue;seen[d.a]=(seen[d.a]||0)+1;seen[d.b]=(seen[d.b]||0)+1;duos.push(d);if(duos.length>=6)break;}
  // mécaniques
  const kw=KW.map(([name,rx,ex])=>{let w=0;ds.forEach(d=>Object.entries(d.list).forEach(([k,q])=>{const c=C[k];if(c&&rx.test(c.text||""))w+=q;}));return {name,ex,w:n?w/n:0};})
    .filter(x=>x.w>=1).sort((a,b)=>b.w-a.w).slice(0,8);
  const legs=ds.map(d=>d);
  return {ds,n,core,duos,kw,legs};
}
function shared(a,b){const ta=(C[a]&&C[a].text)||"",tb=(C[b]&&C[b].text)||"";
  return KW.some(([n,rx])=>n!=="Retrait"&&n!=="Pioche"&&rx.test(ta)&&rx.test(tb))||(C[a]&&C[b]&&C[a].tags&&C[b].tags&&C[a].tags.some(t=>C[b].tags.includes(t)));}
function img(k){try{return cardImg(k)||"";}catch(e){return "";}}
function tag(k){const c=C[k]||{};return c.type==="unit"?`Unité · ${c.e} énergie · ${c.might} Might`:c.type==="spell"?`Sort · ${c.e} énergie`:c.type==="gear"?`Équipement · ${c.e} énergie`:"";}
function cardTile(k,badge){const u=img(k),c=C[k]||{};
  return `<button class="clcard" data-clk="${k}" title="${esc(c.name)}">${u?`<img src="${esc(u)}" alt="" loading="lazy" onerror="this.remove()">`:`<span class="clnoimg">${esc(c.name)}</span>`}${badge?`<span class="clbadge">${badge}</span>`:""}<span class="clname">${esc(c.name||k)}</span></button>`;}
function legThumb(d){const lk=d.D.legend;let u="";try{u=LEGEND_IMG[lk]?imgURL(LEGEND_IMG[lk]):"";}catch(e){}
  return `<button class="clleg" data-cldeck="${d.key}">${u?`<img src="${esc(u)}" alt="" loading="lazy" onerror="this.remove()">`:""}<span><b>${esc(d.D.title||d.D.name)}</b><small>${esc(d.D.arch||"")}</small></span></button>`;}
let SEL=["F","Ch"];
function showColors(sel){
  if(sel)SEL=sel;if(!DATA)build();
  const S=stats(SEL);const lbl=SEL.map(s=>`<span style="color:${DC[s]}">${DN[s]}</span>`).join(" + ");
  const thin=SEL.length===2&&S.n<=1;
  const pills=DOMS.map(([c,n,col])=>`<button class="clpill ${SEL.includes(c)?"on":""}" data-cldom="${c}" style="--c:${col}"><i></i>${n}</button>`).join("");
  const duoRow=d=>`<div class="clduo"><div class="clduoc">${cardTile(d.a)}<span class="clplus">+</span>${cardTile(d.b)}</div>
    <div class="clduot"><div class="clduon">Ensemble dans <b>${d.t} deck${d.t>1?"s":""}</b> sur ${S.n}</div>
    <p><b>${esc(C[d.a].name)}</b> — ${esc(C[d.a].text||"")}</p><p><b>${esc(C[d.b].name)}</b> — ${esc(C[d.b].text||"")}</p></div></div>`;
  openModal(`<h2>Cartes par couleurs</h2>
    <p class="sum">Choisis une ou deux couleurs de runes : on regarde tous les decks du simulateur qui les jouent, et on fait ressortir les cartes, les duos et les mécaniques qui reviennent le plus.</p>
    <div class="clpills">${pills}</div>
    <div class="clhead"><b>${lbl}</b> · ${S.n} deck${S.n>1?"s":""} analysé${S.n>1?"s":""}${thin?` <span class="clthin">peu de données : un seul deck</span>`:""}</div>
    ${S.n?`
    <h3>Les Légendes</h3><div class="cllegs">${S.legs.map(legThumb).join("")}</div>
    <h3>Les cartes piliers <span class="sum">jouées par le plus de decks</span></h3>
    <div class="clgrid">${S.core.map(x=>cardTile(x.k,`${x.n}/${S.n} · ×${x.avg.toFixed(1).replace(".0","")}`)).join("")}</div>
    <div class="cldetail" id="cldetail"><span class="sum">Touche une carte pour lire son effet en français.</span></div>
    <h3>Les duos qui reviennent <span class="sum">cartes souvent jouées ensemble</span></h3>
    ${S.duos.map(duoRow).join("")||'<p class="sum">Pas assez de decks pour en dégager.</p>'}
    <h3>Les mécaniques dominantes</h3>
    <div class="clkw">${S.kw.map(x=>`<div><b>${esc(x.name)}</b><span class="clkwn">${x.w.toFixed(1).replace(".0","")} carte${x.w>=2?"s":""} par deck</span><span class="sum">${esc(x.ex)}</span></div>`).join("")}</div>`
    :`<p class="sum" style="margin:14px 0">Aucun deck du simulateur ne joue ${SEL.length===2?"cette paire":"cette couleur"} pour l'instant.</p>`}
    <div class="b3row">${S.n&&!(G&&G.gid&&!G.over)?`<button class="btn" id="cltest">Tester ${SEL.length===2?"cette paire":"cette couleur"}</button>`:""}<button class="btn primary" id="clclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  document.querySelectorAll("[data-cldom]").forEach(b=>b.onclick=()=>{const c=b.dataset.cldom;let s=SEL.slice();
    if(s.includes(c))s=s.filter(x=>x!==c);else{s.push(c);if(s.length>2)s=s.slice(-2);}
    if(!s.length)s=[c];s.sort((a,b)=>DOMS.findIndex(d=>d[0]===a)-DOMS.findIndex(d=>d[0]===b));showColors(s);});
  document.querySelectorAll("[data-clk]").forEach(b=>b.onclick=()=>{const k=b.dataset.clk,c=C[k]||{};const box=$("cldetail");
    document.querySelectorAll(".clcard.sel").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");
    if(box&&b.closest(".clgrid")){box.innerHTML=`<b>${esc(c.name)}</b> <span class="sum">${esc(tag(k))}</span><p>${esc(c.text||"")}</p>`;}
    else if(window.mShowCard&&matchMedia("(max-width:760px)").matches)window.mShowCard(k);});
  document.querySelectorAll("[data-cldeck]").forEach(b=>b.onclick=()=>{if(typeof showDecklist==="function")showDecklist(b.dataset.cldeck);});
  $("clclose").onclick=()=>closeModal();
  const t=$("cltest");if(t)t.onclick=()=>{const ds=S.ds;const me=ds[Math.floor(Math.random()*ds.length)].key;
    const others=DATA.decks.filter(d=>d.key!==me);const op=others[Math.floor(Math.random()*others.length)].key;closeModal();if(typeof hideHome==="function")try{hideHome();}catch(e){}newGame(me,op);};
}
function defaultSel(){try{if(G&&G.P&&G.P.deckKey){if(!DATA)build();const d=DATA.decks.find(x=>x.key===G.P.deckKey);if(d&&d.doms.length)return d.doms.slice(0,2);}}catch(e){}return null;}
window.showColors=showColors;
window.showMyColors=()=>showColors(defaultSel()||SEL);
// anciennes entrées « Combos » → Couleurs
window.showCombosHub=()=>showColors();window.showCombos=d=>{try{if(!DATA)build();const x=DATA.decks.find(y=>y.key==="m_"+d||y.key===d);showColors(x?x.doms.slice(0,2):SEL);}catch(e){showColors();}};

// Entrées : didacticiel, fiche de deck, menu en partie
if(typeof showTutoHub==="function"){VIEW.layer("showTutoHub",{id:"colors:118",order:10,file:"legacy/colors.js",note:"Entrées : didacticiel, fiche de deck, menu en partie"},_h=>function(){_h.apply(this,arguments);try{const hub=document.querySelector(".tuhub");if(hub&&!$("tucolors")){
  hub.insertAdjacentHTML("beforeend",`<button class="tucard" id="tucolors"><span class="tuico"></span><b>Cartes par couleurs</b><span class="sum">Pour chaque couleur ou paire de runes : les cartes piliers, les duos qui reviennent et les mécaniques à connaître.</span><span class="tuprog">Statistiques</span></button>`);
  $("tucolors").onclick=()=>showColors();}}catch(e){}});}
if(typeof showDecklist==="function"){VIEW.layer("showDecklist",{id:"colors:121",order:30,file:"legacy/colors.js",note:""},_s=>function(dk){const r=_s.apply(this,arguments);try{const box=$("mbox");if(!DATA)build();const d=DATA.decks.find(x=>x.key===dk);
  if(d&&box&&!$("dlcolors")&&!box.querySelector(".clpills")){const b=`<div class="cbentry"><button class="btn" id="dlcolors">Cartes ${esc(d.doms.slice(0,2).map(x=>DN[x]).join(" + "))} les plus jouées</button></div>`;
    const h=box.querySelector("h2");if(h)h.insertAdjacentHTML("afterend",b);$("dlcolors").onclick=()=>showColors(d.doms.slice(0,2));}}catch(e){}return r;});}
VIEW.layer("render",{id:"colors:124",order:290,file:"legacy/colors.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{const m=document.querySelector(".rfmore");if(m&&!$("rfcolors")&&G&&G.P){
  const b=document.createElement("button");b.id="rfcolors";b.className="btn small";b.textContent="Cartes de mes couleurs";b.onclick=()=>showMyColors();m.appendChild(b);}}catch(e){}return r;});

const css=document.createElement("style");css.textContent=`
.clpills{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.clpill{display:inline-flex;align-items:center;gap:6px;border:1px solid #ffffff26;background:#ffffff0a;color:inherit;border-radius:999px;padding:7px 12px;font:700 13px Manrope,system-ui;cursor:pointer}
.clpill i{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}
.clpill.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 22%,transparent);box-shadow:0 0 0 1px var(--c) inset}
.clhead{margin:6px 0 2px;font-size:14px}.clhead b{font-size:16px}
.clthin{font-size:11px;padding:2px 8px;border-radius:999px;background:#7a2e2e;color:#ffd0c8;margin-left:6px}
#mbox h3{margin:16px 0 6px}#mbox h3 .sum{font-size:12px;font-weight:400;margin-left:6px}
.cllegs{display:flex;gap:8px;flex-wrap:wrap}
.clleg{display:flex;align-items:center;gap:8px;border:1px solid #ffffff1f;background:#ffffff08;color:inherit;border-radius:12px;padding:6px 10px 6px 6px;cursor:pointer;text-align:left;font:inherit}
.clleg img{width:40px;aspect-ratio:744/1039;object-fit:cover;border-radius:5px}
.clleg span{display:flex;flex-direction:column;line-height:1.2}.clleg small{opacity:.7;font-size:11px}
.clgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}
.clcard{position:relative;border:0;padding:0;background:none;color:inherit;cursor:pointer;display:flex;flex-direction:column;gap:3px;font:inherit;text-align:center}
.clcard img,.clcard .clnoimg{width:100%;aspect-ratio:744/1039;object-fit:cover;border-radius:7px;box-shadow:0 4px 10px #0008,0 0 0 1px #d9b45f44;display:block}
.clcard .clnoimg{display:grid;place-items:center;background:#2a2238;font-size:11px;padding:4px}
.clcard.sel img{box-shadow:0 0 0 2px #f0cf7a,0 0 14px #f0cf7a88}
.clbadge{position:absolute;top:4px;right:4px;font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;background:#000c;color:#f0cf7a;border:1px solid #f0cf7a66}
.clname{font-size:11px;line-height:1.15;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cldetail{margin:8px 0 2px;padding:8px 10px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff1a;font-size:13px;min-height:38px}.cldetail p{margin:4px 0 0}
.clduo{display:grid;grid-template-columns:190px 1fr;gap:10px;align-items:start;padding:8px;border-radius:12px;background:#ffffff06;border:1px solid #ffffff14;margin-bottom:8px}
.clduoc{display:flex;align-items:center;gap:4px}.clduoc .clcard{width:84px}.clplus{font:900 20px Georgia;color:#f0cf7a}
.clduot{font-size:12.5px;line-height:1.35}.clduot p{margin:4px 0}.clduon{color:#e8c674}
.clkw{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.clkw>div{padding:8px 10px;border-radius:10px;background:#ffffff08;border:1px solid #ffffff14;display:flex;flex-direction:column;gap:2px}
.clkwn{font-size:11px;color:#f0cf7a}
@media(max-width:760px){.clduo{grid-template-columns:1fr}.clduoc{justify-content:center}.clgrid{grid-template-columns:repeat(3,1fr)}}
`;document.head.appendChild(css);
})();
