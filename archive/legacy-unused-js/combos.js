// =====================================================================
// Tutoriel « Combos des decks » : plan de jeu, mulligan et combos animés pas à pas
// =====================================================================
(function(){
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const deckOf=d=>DECKS["m_"+d];
const legKey=d=>{const D=deckOf(d);return D&&(D.legend||D.leg);};
function cardInfo(d,k){
  if(k==="L"){const lk=legKey(d),L=LEGS[lk]||{};let u="";try{u=LEGEND_IMG[lk]?imgURL(LEGEND_IMG[lk]):"";}catch(e){}return {name:L.name||"Légende",img:u,text:L.text||"",tag:"Légende"};}
  const c=C[k]||{};let u="";try{u=cardImg(k)||"";}catch(e){}
  const tx=(typeof FR_TXT!=="undefined"&&FR_TXT[k])||c.text||"";
  const tag=c.type==="unit"?`Unité · ${c.e} énergie · ${c.might} Might`:c.type==="spell"?`Sort · ${c.e} énergie`:c.type==="gear"?`Équipement · ${c.e} énergie`:"";
  return {name:c.name||k,img:u,text:tx,tag};
}
const decksSorted=()=>Object.keys(COMBOS).filter(d=>deckOf(d)).sort((a,b)=>(typeof deckRank==="function"?deckRank("m_"+a)-deckRank("m_"+b):0));

function showCombosHub(){
  const list=decksSorted();
  const card=d=>{const D=deckOf(d);const lk=legKey(d);let u="";try{u=LEGEND_IMG[lk]?imgURL(LEGEND_IMG[lk]):"";}catch(e){}
    return `<button class="cbdeck" data-cbd="${d}"><span class="cbth">${u?`<img src="${u}" alt="" loading="lazy" onerror="this.remove()">`:""}</span><span class="cbtx"><b>${esc(D.title||D.name||d)}</b><span>${esc(D.arch||"")}</span></span></button>`;};
  openModal(`<h2>Combos des decks</h2>
    <p class="sum">Pour chaque deck de tournoi : son plan de jeu, quoi garder au mulligan et ses combos clés, expliqués étape par étape avec les cartes.</p>
    <input id="cbq" class="cbq" placeholder="Rechercher un deck ou une carte…" autocomplete="off">
    <div class="cbgrid">${list.map(card).join("")}</div>
    <div class="b3row"><button class="btn" id="cbback">Didacticiel</button><button class="btn primary" id="cbclose">Fermer</button></div>`);
  $("mbox").classList.add("wide");
  document.querySelectorAll("[data-cbd]").forEach(b=>b.onclick=()=>showCombos(b.dataset.cbd,0,0));
  $("cbclose").onclick=()=>closeModal();
  $("cbback").onclick=()=>{if(typeof showTutoHub==="function")showTutoHub();else closeModal();};
  $("cbq").oninput=e=>{const q=e.target.value.toLowerCase().trim();document.querySelectorAll("[data-cbd]").forEach(b=>{const d=b.dataset.cbd,D=deckOf(d);
    const hay=(D.title+" "+(D.arch||"")+" "+COMBOS[d].cb.map(c=>c[0]+" "+c[1].map(k=>k==="L"?"":(C[k]&&C[k].name)||"").join(" ")).join(" ")).toLowerCase();
    b.style.display=!q||hay.includes(q)?"":"none";});};
}

function showCombos(d,ci,si){
  const G0=COMBOS[d], D=deckOf(d); if(!G0||!D) return;
  ci=Math.max(0,Math.min(ci,G0.cb.length-1));
  const [title,cards,steps]=G0.cb[ci]; si=Math.max(0,Math.min(si,steps.length-1));
  const [hi,txt]=steps[si], last=si===steps.length-1;
  const infos=cards.map(k=>cardInfo(d,k));
  const cardsHTML=infos.map((c,i)=>{const on=hi===-1||hi===i;
    return `${i?`<span class="cbplus">+</span>`:""}<div class="cbcard ${on?"on":"dim"} ${hi===i?"pop":""}" ${c.img?`data-zoom="${c.img}"`:""} title="${esc(c.name)} — ${esc(c.text)}">
      <div class="cbimg">${c.img?`<img src="${c.img}" alt="" onerror="this.parentNode.classList.add('noimg');this.remove()">`:""}<span class="cbfb">${esc(c.name)}</span></div>
      <b>${esc(c.name)}</b><span class="cbtag">${esc(c.tag)}</span></div>`;}).join("");
  const focus=hi>=0?infos[hi]:null;
  openModal(`<div class="cbhead"><h2 style="margin:0">${esc(D.title||d)}</h2><span class="sum">${esc(D.arch||"")}</span></div>
    <div class="cbplan"><div><b>Plan de jeu</b><span>${esc(G0.plan)}</span></div><div><b>Mulligan</b><span>${esc(G0.mull)}</span></div></div>
    <div class="cbtabs">${G0.cb.map((c,i)=>`<button class="btn small ${i===ci?"primary":""}" data-cbi="${i}">${i+1}. ${esc(c[0])}</button>`).join("")}</div>
    <div class="cbstage"><div class="cbrow">${cardsHTML}</div>
      <div class="cbstep ${last?"res":""}"><span class="cbnum">${last?"Résultat":`Étape ${si+1} / ${steps.length-1}`}</span><p>${esc(last?txt.replace(/^Résultat\s*:\s*/,""):txt)}</p>
      ${focus&&!last?`<p class="cbfx"><b>${esc(focus.name)} :</b> ${esc(focus.text)}</p>`:""}</div>
      <div class="cbdots">${steps.map((s,i)=>`<i class="${i===si?"on":i<si?"done":""}" data-cbs="${i}"></i>`).join("")}</div></div>
    <div class="b3row">
      ${typeof COMBO_DEMOS!=="undefined"&&COMBO_DEMOS[d]&&COMBO_DEMOS[d][ci]&&!(G&&!G.over&&!document.body.classList.contains("athome"))?`<button class="btn gold" id="cbdemo">Essayer en jeu</button>`:""}
      <button class="btn" id="cbprev" ${si===0&&ci===0?"disabled":""}>◀ Précédent</button>
      <button class="btn primary" id="cbnext">${last?(ci<G0.cb.length-1?"Combo suivant ▶":"Terminer"):"Suivant ▶"}</button>
      ${G&&!G.over&&!document.body.classList.contains("athome")?"":`<button class="btn" id="cbplay">Jouer ce deck</button>`}
      <button class="btn" id="cbhub">Tous les decks</button></div>`);
  $("mbox").classList.add("wide");
  document.querySelectorAll("[data-cbi]").forEach(b=>b.onclick=()=>showCombos(d,+b.dataset.cbi,0));
  document.querySelectorAll("[data-cbs]").forEach(b=>b.onclick=()=>showCombos(d,ci,+b.dataset.cbs));
  $("cbprev").onclick=()=>{if(si>0)showCombos(d,ci,si-1);else if(ci>0)showCombos(d,ci-1,G0.cb[ci-1][2].length-1);};
  $("cbnext").onclick=()=>{if(!last)showCombos(d,ci,si+1);else if(ci<G0.cb.length-1)showCombos(d,ci+1,0);else showCombosHub();};
  $("cbhub").onclick=showCombosHub;
  if($("cbdemo"))$("cbdemo").onclick=()=>startComboDemo(d,ci);
  if($("cbplay"))$("cbplay").onclick=()=>{try{lastP="m_"+d;}catch(e){}closeModal();if(typeof showDeckPicker==="function")showDeckPicker();};
  try{if(typeof SND!=="undefined")SND.play("card");}catch(e){}
}
window.showCombos=showCombos; window.showCombosHub=showCombosHub;

// --- Entrées : didacticiel, fiche du deck, menu en partie
if(typeof showTutoHub==="function"){const _h=showTutoHub;showTutoHub=function(){_h.apply(this,arguments);try{const hub=document.querySelector(".tuhub");if(hub&&!$("tucombos")){
  hub.insertAdjacentHTML("beforeend",`<button class="tucard" id="tucombos"><span class="tuico"></span><b>Combos des decks</b><span class="sum">Les ${Object.keys(COMBOS).length} decks de tournoi : plan de jeu, mulligan et 3 combos chacun, expliqués carte par carte.</span><span class="tuprog">Pas à pas</span></button>`);
  $("tucombos").onclick=showCombosHub;}}catch(e){}};}
if(typeof showDecklist==="function"){const _s=showDecklist;showDecklist=function(dk){const r=_s.apply(this,arguments);try{const d=String(dk||"").replace(/^m_/,"");const box=$("mbox");
  if(COMBOS[d]&&box&&!$("dlcombos")){const b=`<div class="cbentry"><button class="btn primary" id="dlcombos">Voir les combos de ce deck</button><span class="sum">${esc(COMBOS[d].plan)}</span></div>`;
    const h=box.querySelector("h2");if(h)h.insertAdjacentHTML("afterend",b);else box.insertAdjacentHTML("afterbegin",b);$("dlcombos").onclick=()=>showCombos(d,0,0);}}catch(e){}return r;};}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{const m=document.querySelector(".rfmore");if(m&&!$("rfcombos")&&G&&G.P){const d=String(G.P.deckKey||"").replace(/^m_/,"");
  if(COMBOS[d]){const b=document.createElement("button");b.id="rfcombos";b.className="btn small";b.textContent="Combos de mon deck";b.onclick=()=>showCombos(d,0,0);m.appendChild(b);}}}catch(e){}return r;};

const css=document.createElement("style");css.textContent=`
.cbq{width:100%;margin:6px 0 10px;padding:9px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel2);color:inherit;font:inherit}
.cbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;max-height:58vh;overflow:auto;padding:2px}
.cbdeck{display:flex;gap:10px;align-items:center;text-align:left;padding:7px;border-radius:12px;border:1px solid var(--line);background:var(--panel2);color:inherit;cursor:pointer;font:inherit;transition:transform .15s,border-color .15s}
.cbdeck:hover{transform:translateY(-2px);border-color:var(--gold,#d9b45a)}
.cbth{width:46px;height:64px;border-radius:7px;overflow:hidden;flex:none;background:#0003}.cbth img{width:100%;height:100%;object-fit:cover}
.cbtx{display:flex;flex-direction:column;gap:2px;min-width:0}.cbtx b{font-size:14px}.cbtx span{font-size:11.5px;opacity:.75}
.cbhead{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.cbplan{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}.cbplan>div{border:1px solid var(--line);border-radius:10px;padding:9px 11px;background:var(--panel2);display:flex;flex-direction:column;gap:3px;font-size:13px}
.cbplan b{color:var(--gold,#d9b45a);font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.cbtabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.cbstage{border:1px solid var(--line);border-radius:14px;padding:16px 12px 12px;background:radial-gradient(ellipse at 50% 0%,#d9b45a14,transparent 70%)}
.cbrow{display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;min-height:250px}
.cbplus{font-size:28px;font-weight:700;color:var(--gold,#d9b45a);opacity:.8}
.cbcard{width:150px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;transition:transform .35s cubic-bezier(.2,.9,.3,1.3),opacity .3s,filter .3s;cursor:zoom-in}
.cbcard.dim{opacity:.38;filter:grayscale(.6) brightness(.7);transform:scale(.92)}
.cbcard.on .cbimg{box-shadow:0 0 0 2px var(--gold,#d9b45a),0 10px 30px #d9b45a55}
.cbcard.pop{transform:scale(1.08) translateY(-6px);animation:cbpop .45s ease}
@keyframes cbpop{0%{transform:scale(.9)}60%{transform:scale(1.13) translateY(-8px)}100%{transform:scale(1.08) translateY(-6px)}}
.cbimg{width:100%;aspect-ratio:744/1039;border-radius:9px;overflow:hidden;position:relative;background:var(--panel2);display:flex;align-items:flex-end;justify-content:center}
.cbimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cbimg .cbfb{display:none;padding:8px;font-size:12px}.cbimg.noimg .cbfb{display:block}
.cbcard b{font-size:12.5px;line-height:1.2}.cbtag{font-size:10.5px;opacity:.7}
.cbstep{margin:14px auto 6px;max-width:720px;text-align:center;animation:cbin .35s ease}
@keyframes cbin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.cbnum{display:inline-block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#d9b45a);border:1px solid #d9b45a66;border-radius:20px;padding:2px 10px}
.cbstep p{margin:8px 0 0;font-size:15px;line-height:1.45}.cbstep .cbfx{font-size:12.5px;opacity:.75;margin-top:6px}
.cbstep.res p{font-size:16px;font-weight:600}.cbstep.res .cbnum{background:var(--gold,#d9b45a);color:#1b1408}
.cbdots{display:flex;justify-content:center;gap:6px;margin-top:8px}.cbdots i{width:9px;height:9px;border-radius:50%;background:var(--line);cursor:pointer}.cbdots i.done{background:#d9b45a88}.cbdots i.on{background:var(--gold,#d9b45a);transform:scale(1.25)}
.cbentry{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0 10px;padding:9px 11px;border:1px solid #d9b45a66;border-radius:10px;background:linear-gradient(90deg,#d9b45a1a,transparent)}
@media(max-width:700px){.cbplan{grid-template-columns:1fr}.cbcard{width:104px}.cbrow{min-height:180px}.cbplus{font-size:20px}}
body.th-grim .mbox .cbdeck,body.th-grim .mbox .cbplan>div{background:rgba(255,250,235,.45);border-color:#b08d5b;color:#2e2014}
`;document.head.appendChild(css);
})();
