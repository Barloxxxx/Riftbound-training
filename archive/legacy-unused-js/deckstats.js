// ---------- Constructeur : courbe de coût et répartition ----------
function deckStatsHTML(d){
  const cards=[];for(const [k,n] of Object.entries(d.list||{})) for(let i=0;i<n;i++) cards.push(k);
  if(d.champ&&C[d.champ]) cards.push(d.champ);
  if(!cards.length) return `<div class="dstats"><p class="sum">Ajoute des cartes pour voir la courbe de coût et la répartition.</p></div>`;
  const B=[0,1,2,3,4,5,6,7], col={unit:"#4f8fbf",spell:"#c8a24a",gear:"#8f6fbf"};
  const bins=B.map(()=>({unit:0,spell:0,gear:0}));
  let sumE=0;const types={unit:0,spell:0,gear:0},doms={},pw={};
  for(const k of cards){const c=C[k];const e=Math.min(7,c.e||0);bins[e][c.type]=(bins[e][c.type]||0)+1;types[c.type]=(types[c.type]||0)+1;sumE+=c.e||0;
    (c.doms||[c.dom]).forEach(x=>{if(x)doms[x]=(doms[x]||0)+1;});
    for(const [x,n] of Object.entries(c.p||{})) if(n>0) pw[x]=Math.max(pw[x]||0,n);}
  const max=Math.max(1,...bins.map(b=>b.unit+b.spell+b.gear));
  const bars=bins.map((b,i)=>{const t=b.unit+b.spell+b.gear;return `<div class="dsb" title="${t} carte(s) à ${i}${i===7?"+":""} énergie : ${b.unit} unité(s), ${b.spell} sort(s), ${b.gear} équipement(s)"><span class="dsn">${t||""}</span><div class="dsc">${["gear","spell","unit"].map(ty=>b[ty]?`<i style="height:${100*b[ty]/max}%;background:${col[ty]}"></i>`:"").join("")}</div><small>${i}${i===7?"+":""}</small></div>`;}).join("");
  const early=bins.slice(0,3).reduce((a,b)=>a+b.unit+b.spell+b.gear,0), late=bins.slice(6).reduce((a,b)=>a+b.unit+b.spell+b.gear,0);
  const L=LEGS[d.legend], runes=d.runes||{};
  const domRows=(L?L.doms:Object.keys(doms)).map(x=>`<span><b style="color:${({F:"#e0745a",Ca:"#6fbf8f",M:"#5fa8e0",B:"#d0a050",Ch:"#b07ad8",Or:"#e0d070"})[x]||"#ccc"}">●</b> ${DOMLABEL[x]} : ${doms[x]||0} carte(s) · ${runes[x]||0} rune(s)${pw[x]?` · jusqu'à ${pw[x]} Puissance par carte`:""}</span>`).join("");
  const tips=[];
  if(cards.length>=20){
    if(early<8) tips.push("Peu de cartes à 0-2 énergie : tes premiers tours risquent d'être vides.");
    if(late>8) tips.push("Beaucoup de cartes à 6+ énergie : main lourde en début de partie.");
    if(types.unit<12) tips.push("Moins de 12 unités : difficile de tenir les champs de bataille (sauf deck de contrôle avec des sorts qui créent des unités).");
    if(L) for(const x of L.doms){const need=pw[x]||0;if(need>=2&&(runes[x]||0)<4) tips.push(`Des cartes demandent ${need} Puissance ${DOMLABEL[x]} mais tu n'as que ${runes[x]||0} rune(s) ${DOMLABEL[x]}.`);
      if((doms[x]||0)>0&&(runes[x]||0)===0) tips.push(`Tu joues des cartes ${DOMLABEL[x]} sans rune ${DOMLABEL[x]}.`);}
  }
  return `<div class="dstats"><div class="dshead"><b>Courbe de coût</b><span class="sum">moyenne ${(sumE/cards.length).toFixed(1)} énergie</span></div>
   <div class="dsbars">${bars}</div>
   <div class="dslegend"><span><i style="background:${col.unit}"></i>Unités ${types.unit||0}</span><span><i style="background:${col.spell}"></i>Sorts ${types.spell||0}</span><span><i style="background:${col.gear}"></i>Équipements ${types.gear||0}</span></div>
   <div class="dsdoms">${domRows}</div>
   ${tips.length?`<div class="dstips">${tips.map(t=>`<p>${t}</p>`).join("")}</div>`:""}</div>`;
}
(function(){const s=document.createElement("style");s.textContent=`
.dstats{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:4px 0 10px}
.dshead{display:flex;justify-content:space-between;align-items:baseline}
.dsbars{display:flex;gap:4px;align-items:flex-end;height:96px;margin:6px 0 2px}
.dsb{flex:1;display:flex;flex-direction:column;align-items:center;height:100%}.dsb small{font-size:11px;color:var(--muted)}.dsn{font-size:11px;color:var(--ink);min-height:14px}
.dsc{flex:1;width:100%;display:flex;flex-direction:column-reverse;border-bottom:1px solid var(--line)}.dsc i{display:block;width:100%;border-radius:2px 2px 0 0}
.dslegend{display:flex;gap:10px;flex-wrap:wrap;font-size:12px;margin:4px 0}.dslegend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:middle}
.dsdoms{display:flex;flex-direction:column;gap:2px;font-size:12px}.dstips p{margin:4px 0;font-size:12px;color:#e0c070}
.dline .sum{width:auto!important;flex:none;display:inline!important}`;document.head.appendChild(s);})();
// ---------- Constructeur : probabilités de pioche ----------
let DSP_MULL=false;
function hgMiss(N,K,n){if(n>=N)return K>0?0:1;let p=1;for(let i=0;i<n;i++){p*=(N-K-i)/(N-i);if(p<=0)return 0;}return p;}
function dsProbHTML(d){
  const list=Object.entries(d.list||{}).filter(([,n])=>n>0);
  const N=list.reduce((a,[,n])=>a+n,0);
  if(N<10) return `<div class="dprob" id="dprob"><b>Probabilités de pioche</b><p class="sum">Ajoute au moins 10 cartes pour voir tes chances de piocher chaque carte.</p></div>`;
  const cols=[["Départ",0],["T1",1],["T2",2],["T3",3],["T5",5]];
  const base=DSP_MULL?6:4; // main de 4, + 2 cartes vues en plus si tu renvoies 2 cartes au mulligan
  const pct=K=>cols.map(([,t])=>{const p=1-hgMiss(N,K,base+t);const v=Math.round(100*p);return `<td class="${v>=75?"good":v>=45?"mid":"bad"}">${v}</td>`;}).join("");
  const cnt=f=>list.filter(([k])=>f(C[k])).reduce((a,[,n])=>a+n,0);
  const groups=[["Carte ≤ 2 énergie",cnt(c=>(c.e||0)<=2)],["Unité ≤ 2 énergie",cnt(c=>c.type==="unit"&&(c.e||0)<=2)],["Une unité",cnt(c=>c.type==="unit")],["Une réaction",cnt(c=>c.type==="spell"&&c.speed==="reaction")]].filter(([,K])=>K>0);
  const rows=list.sort((a,b)=>(C[a[0]].e-C[b[0]].e)||nm(a[0]).localeCompare(nm(b[0]))).map(([k,n])=>`<tr><td title="${nm(k)}">${n}× ${nm(k)}</td>${pct(n)}</tr>`).join("");
  return `<div class="dprob" id="dprob"><div class="dshead"><b>Probabilités de pioche</b><label class="sum"><input type="checkbox" id="dpmull" ${DSP_MULL?"checked":""}> avec mulligan</label></div>
   <p class="sum">Chance d'avoir au moins une copie en main, à ton tour (main de 4 cartes, puis 1 carte piochée à chaque tour, T1 = ton 1er tour ; ${N} cartes dans le deck hors champion).${DSP_MULL?" Avec mulligan : tu renvoies 2 cartes qui ne t'intéressent pas pour en voir 2 de plus.":""}</p>
   <table class="dptable"><tr><th>en %</th>${cols.map(([l])=>`<th>${l}</th>`).join("")}</tr>
   ${groups.map(([l,K])=>`<tr class="grp"><td title="${l}">${l} (${K})</td>${pct(K)}</tr>`).join("")}
   ${rows}</table></div>`;
}
(function(){
  // le bloc se place sous la courbe de coût ; la case « avec mulligan » le recalcule sur place
  const _dsh=deckStatsHTML;
  deckStatsHTML=function(d){return _dsh(d)+dsProbHTML(d);};
  document.addEventListener("change",e=>{if(e.target&&e.target.id==="dpmull"){DSP_MULL=e.target.checked;const b=$("dprob");if(b&&DB&&DB.deck){b.outerHTML=dsProbHTML(DB.deck);}}});
  const s=document.createElement("style");s.textContent=`
.dprob{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:0 0 10px}.dprob label{display:flex;gap:4px;align-items:center;width:auto!important;cursor:pointer}
.dptable{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px;table-layout:fixed}.dptable th{font-weight:600;color:var(--muted);font-size:11px;text-align:right}.dptable th:first-child{width:42%}
.dptable td{padding:2px 3px;white-space:nowrap;border-bottom:1px solid var(--line);text-align:right}.dptable td:first-child{text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dptable tr.grp td{font-weight:600;background:rgba(200,162,74,.06)}.dptable td.good{color:#7fd08f}.dptable td.mid{color:#e0c070}.dptable td.bad{color:#e07a7a}`;document.head.appendChild(s);
})();
