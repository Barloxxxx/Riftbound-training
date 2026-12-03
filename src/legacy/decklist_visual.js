// =====================================================================
// Decklists visuelles : cartes en image (avec le nombre d'exemplaires),
// Légende, champion et champs de bataille illustrés. Bascule Cartes / Liste.
// =====================================================================
let DLV_MODE=(()=>{try{return APP_RUNTIME.storage.getItem("rb_dlview")||"img";}catch(e){return "img";}})();

VIEW.layer("showDecklist",{id:"decklist_visual:7",order:20,file:"legacy/decklist_visual.js",note:""},_showDecklistV=>function(dk,mine){
  const r=_showDecklistV.apply(this,arguments);
  try{
    const D=DECKS[dk], box=$("mbox"); if(!D||!box||box.querySelector(".dlv")) return r;
    const tables=[...box.querySelectorAll("table.dl")]; if(!tables.length) return r;
    const img=(u,cls,extra="")=>u&&!(typeof IMG_FAIL!=="undefined"&&IMG_FAIL.has(u))?`<img src="${u}" alt="" loading="lazy" class="${cls}" ${extra} onerror="this.closest('.dlvc')&&this.closest('.dlvc').classList.add('noimg');this.remove()">`:"";
    const card=(k,n)=>{const u=cardImg(k);const c=C[k];return `<div class="dlvc" data-zoom="${u||""}">${img(u,"")}<span class="dlvn">${nm(k)}<small>${c.e!=null?c.e+" énergie":""}${c.might!=null?" · "+c.might+" Might":""}</small></span>${n?`<b class="dlvx">×${n}</b>`:""}</div>`;};
    const lu=typeof LEGEND_IMG!=="undefined"&&imgURL(LEGEND_IMG[D.legend]);
    const head=`<div class="dlvhead">
      <div class="dlvc big" data-zoom="${lu||""}">${img(lu,"")}<span class="dlvn">${D.legendName||""}<small>Légende</small></span></div>
      ${D.champ?`<div class="dlvc big" data-zoom="${cardImg(D.champ)||""}">${img(cardImg(D.champ),"")}<span class="dlvn">${nm(D.champ)}<small>Champion</small></span></div>`:""}
      <div class="dlvbfs">${(D.bfs||[]).map(b=>{const u=typeof BF_IMG!=="undefined"&&imgURL(BF_IMG[b]);return `<div class="dlvbf" data-zoom="${u||""}" data-wide="1">${u?`<img src="${u}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${BFS[b].name}</span></div>`;}).join("")}</div>
      <div class="dlvrunes">${Object.entries(D.runes||{}).filter(([,n])=>n).map(([d,n])=>`<span class="dlvrune d-${d}">${n} ${typeof DOMLABEL!=="undefined"?DOMLABEL[d]||d:d}</span>`).join("")}</div>
    </div>`;
    const groups={unit:"Unités",gear:"Équipements",spell:"Sorts"};
    const grids=Object.entries(groups).map(([t,l])=>{const L=Object.entries(D.list).filter(([k])=>C[k]&&C[k].type===t).sort((a,b)=>C[a[0]].e-C[b[0]].e||nm(a[0]).localeCompare(nm(b[0])));if(!L.length)return "";const n=L.reduce((a,[,x])=>a+x,0);return `<h3>${l} <span class="sum" style="width:auto;display:inline">(${n})</span></h3><div class="dlvgrid">${L.map(([k,x])=>card(k,x)).join("")}</div>`;}).join("");
    const wrap=document.createElement("div"); wrap.className="dlv"; wrap.innerHTML=head+grids;
    const tog=document.createElement("div"); tog.className="dlvtog";
    tog.innerHTML=`<button class="btn small" data-dlv="img">Cartes</button><button class="btn small" data-dlv="list">Liste détaillée</button>`;
    // les titres de groupe d'origine précèdent chaque tableau : on les regroupe dans un bloc « liste »
    const listBox=document.createElement("div"); listBox.className="dlvlist";
    const firstH=tables[0].previousElementSibling&&tables[0].previousElementSibling.tagName==="H3"?tables[0].previousElementSibling:tables[0];
    firstH.before(listBox); const h2=box.querySelector("h2"); (h2||box.firstChild).after(tog); tog.after(wrap);
    tables.forEach(t=>{const h=t.previousElementSibling;if(h&&h.tagName==="H3")listBox.appendChild(h);listBox.appendChild(t);});
    const apply=()=>{wrap.style.display=DLV_MODE==="img"?"":"none";listBox.style.display=DLV_MODE==="img"?"none":"";tog.querySelectorAll("[data-dlv]").forEach(b=>b.classList.toggle("primary",b.dataset.dlv===DLV_MODE));};
    tog.querySelectorAll("[data-dlv]").forEach(b=>b.onclick=()=>{DLV_MODE=b.dataset.dlv;try{APP_RUNTIME.storage.setItem("rb_dlview",DLV_MODE);}catch(e){}apply();});
    apply(); box.classList.add("wide");
  }catch(e){}
  return r;
});
(function(){const s=document.createElement("style");s.textContent=`
.dlvtog{display:flex;gap:6px;margin:12px 0 6px}
.dlvhead{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;margin:6px 0 10px}
.dlvgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin:6px 0 12px}
.dlvc{position:relative;border-radius:10px;overflow:hidden;aspect-ratio:744/1039;background:linear-gradient(160deg,#2a2350,#171b2c);border:1px solid var(--line);box-shadow:0 6px 16px rgba(0,0,0,.45);transition:transform .15s,box-shadow .15s;cursor:zoom-in}
.dlvc:hover{transform:translateY(-4px) scale(1.03);box-shadow:0 12px 28px rgba(0,0,0,.6),0 0 0 2px var(--gold)}
.dlvc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.dlvc .dlvn{position:absolute;left:0;right:0;bottom:0;padding:16px 7px 6px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.9));font-size:11.5px;font-weight:700;line-height:1.15;opacity:0;transition:opacity .15s}
.dlvc .dlvn small{display:block;font-weight:500;color:var(--muted);font-size:10px}
.dlvc:hover .dlvn,.dlvc.noimg .dlvn{opacity:1}.dlvc.noimg .dlvn{top:0;background:none;padding:10px 42px 10px 8px}
.dlvx{position:absolute;top:6px;right:6px;min-width:30px;height:30px;padding:0 6px;border-radius:15px;display:grid;place-items:center;background:var(--gold);color:#1a1300;font:800 14px var(--body-font);box-shadow:0 2px 8px rgba(0,0,0,.6)}
.dlvc.big{width:150px}
.dlvbfs{display:flex;flex-direction:column;gap:6px;flex:1;min-width:220px}
.dlvbf{position:relative;height:64px;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#1d1838}
.dlvbf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75}
.dlvbf span{position:absolute;left:10px;bottom:6px;font:700 14px var(--display);text-shadow:0 2px 6px #000}
.dlvrunes{display:flex;flex-direction:column;gap:6px}
.dlvrune{padding:6px 12px;border-radius:999px;font-weight:700;font-size:13px;background:var(--panel2);border:1px solid var(--line)}
.dlvrune.d-F{border-color:var(--fury)}.dlvrune.d-M{border-color:var(--mind)}.dlvrune.d-B{border-color:var(--body)}.dlvrune.d-Ca{border-color:var(--calm)}.dlvrune.d-Ch{border-color:#9b59b6}.dlvrune.d-Or{border-color:#d8b25a}
@media (max-width:700px){.dlvgrid{grid-template-columns:repeat(3,1fr);gap:6px}.dlvc.big{width:110px}.dlvx{min-width:24px;height:24px;font-size:12px}}`;document.head.appendChild(s);})();
