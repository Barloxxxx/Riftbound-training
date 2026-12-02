// =====================================================================
// Revoir une partie : plateau en images, tour par tour, deux mains et deux decks visibles
// =====================================================================
(function(){
  const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const DOMC={F:"#e0573f",Ca:"#4fae7a",M:"#4f8fe0",B:"#e39a3b",Ch:"#a05ad8",Or:"#e7c66b",X:"#9aa",L:"#e7c66b",A:"#bbb"};
  const dl=x=>(typeof DOMLABEL!=="undefined"&&DOMLABEL[x])||x;
  let ov=null,R=null,S=[],i=0,play=null,deckTab="P";
  const turnKey=s=>s.n||0;
  const turnLab=s=>`Tour ${Math.ceil((s.n||1)/2)}`;
  function legImg(dk){try{const D=DECKS[dk];return D&&LEGEND_IMG[D.legend]?imgURL(LEGEND_IMG[D.legend]):"";}catch(e){return "";}}
  function legName(dk){try{const D=DECKS[dk];return (LEGS[D.legend]||{}).name||D.legendName||D.title||dk;}catch(e){return dk;}}
  const img=k=>{try{return cardImg(k)||"";}catch(e){return "";}};
  // carte en image ; nom affiché si l'image manque
  function card(k,o={}){
    if(!k)return "";const c=C[k]||{};const u=img(k);
    return `<div class="r2c ${o.cls||""} ${o.ex?"ex":""} ${o.isNew?"nw":""}" data-r2k="${E(k)}" title="${E(nm(k))}">
      ${u?`<img src="${E(u)}" alt="" loading="eager" draggable="false" onerror="this.remove()">`:""}<span class="r2n">${E(nm(k))}</span>
      ${o.m!=null?`<b class="r2m">${o.m}</b>`:""}${o.tag?`<i class="r2t">${E(o.tag)}</i>`:""}${o.cnt>1?`<b class="r2cnt">×${o.cnt}</b>`:""}</div>`;}
  const unitCard=(u,prevIds)=>{const [k,m,rd,stn,dmg,gear,uid]=u;const tags=[];if(!rd)tags.push("épuisée");if(stn)tags.push("étourdie");if(dmg)tags.push(dmg+" dég.");if(gear&&gear.length)tags.push("+"+gear.map(nm).join(", "));
    return card(k,{m,ex:!rd,tag:tags.join(" · "),isNew:uid!=null&&prevIds&&!prevIds.has(uid)});};
  function idsOf(s){const L=new Set();if(!s)return L;for(const x of ["P","O"])s[x].b.forEach(u=>u[6]!=null&&L.add(u[6]));s.bf.forEach(b=>b.u.forEach(u=>u[7]!=null&&L.add(u[7])));return L;}
  function newHand(cur,prev){const left={};(prev||[]).forEach(k=>left[k]=(left[k]||0)+1);return cur.map(k=>{if(left[k]){left[k]--;return false;}return !!prev;});}
  function runes(s){const by={};(s.rd||[]).forEach(([d,r])=>{by[d]=by[d]||[0,0];by[d][r?0:1]++;});
    const ks=Object.keys(by);if(!ks.length)return `<span class="r2st">Runes ${s.rr}/${s.r}</span>`;
    return `<span class="r2st r2runes">${ks.map(d=>`<span title="${E(dl(d))}"><i style="background:${DOMC[d]||"#888"}"></i>${by[d][0]}${by[d][1]?`<small>/${by[d][0]+by[d][1]}</small>`:""}</span>`).join("")}</span>`;}
  const secret=()=>!!(R&&typeof REPLAY!=="undefined"&&R===REPLAY&&G&&!G.over);
  function side(s,ps,who,dk){
    const nh=newHand(s.h,ps&&ps.h),pid=idsOf(ps?S[i-1]:null);
    const lab=who==="P"?(R.lab?R.lab.P:"Toi"):(R.lab?R.lab.O:"Adversaire");
    const gear=[...(s.gf||[]).map(k=>card(k,{tag:"équip. libre",cls:"sm"})),...(s.gr||[]).map(k=>card(k,{tag:"en base",cls:"sm"}))].join("");
    return `<section class="r2side ${who==="P"?"me":"op"}">
      <div class="r2head"><img class="r2leg" src="${E(legImg(dk))}" alt="" onerror="this.remove()" data-r2leg="${E(dk)}"><div><b>${E(lab)}</b><small>${E(legName(dk))}</small></div>
        <span class="r2sc">${s.sc}<small>/8</small></span></div>
      <div class="r2stats">${runes(s)}<span class="r2st">Deck ${s.d}</span><span class="r2st">Défausse ${s.tr}</span>${s.lr?"":`<span class="r2st">Légende épuisée</span>`}</div>
      <div class="r2zone"><em>Main (${s.h.length})${who==="O"&&secret()?" · visible à la fin de la partie":""}</em><div class="r2row">${who==="O"&&secret()?s.h.map(()=>`<div class="r2c back"></div>`).join(""):s.h.map((k,j)=>card(k,{isNew:nh[j]})).join("")||`<span class="r2e">vide</span>`}</div></div>
      <div class="r2zone"><em>Base</em><div class="r2row">${s.c?card(s.c,{tag:"champion",cls:"sm"}):""}${s.b.map(u=>unitCard(u,pid)).join("")}${gear}${!s.b.length&&!s.c&&!gear?`<span class="r2e">vide</span>`:""}</div></div>
    </section>`;}
  function bfs(s){const pid=idsOf(S[i-1]);
    return `<div class="r2bfs">${s.bf.map(b=>{let bi="";try{bi=BF_IMG[b.k]?imgURL(BF_IMG[b.k]):"";}catch(e){}
      const own=b.c==="P"?"à toi":b.c==="O"?"adverse":"libre";
      return `<div class="r2bf c${b.c||"N"}">${bi?`<img class="r2bfi" src="${E(bi)}" alt="" onerror="this.remove()">`:""}
        <div class="r2bfh"><b>${E(b.n)}</b><span>${own}</span></div>
        <div class="r2row op">${b.u.filter(u=>u[0]==="O").map(u=>unitCard(u.slice(1),pid)).join("")||`<span class="r2e">—</span>`}</div>
        ${b.h?`<div class="r2hid">${card(b.h[1],{tag:"cachée "+(b.h[0]==="P"?"(à toi)":"(adverse)"),cls:"sm hid"})}</div>`:""}
        <div class="r2row me">${b.u.filter(u=>u[0]==="P").map(u=>unitCard(u.slice(1),pid)).join("")||`<span class="r2e">—</span>`}</div></div>`;}).join("")}</div>`;}
  function turns(){const L=[];S.forEach((s,j)=>{const k=turnKey(s);if(!L.length||L[L.length-1].k!==k)L.push({k,a:s.a,start:j,end:j});else L[L.length-1].end=j;});return L;}
  function decks(){const M=R.meta;if(deckTab==="O"&&secret())deckTab="P";const tab=deckTab;const dk=tab==="P"?M.p:M.o;const D=DECKS[dk];if(!D)return `<p class="r2e">Deck introuvable.</p>`;
    const list=typeof D.list==="string"?JSON.parse(D.list):D.list||{};const s=S[i],side=s[tab];
    const seen={},dead={};[...side.h].forEach(k=>seen[k]=(seen[k]||0)+1);(side.tl||[]).forEach(k=>dead[k]=(dead[k]||0)+1);
    const ks=Object.keys(list).filter(k=>C[k]).sort((a,b)=>(C[a].e||0)-(C[b].e||0)||nm(a).localeCompare(nm(b)));
    const grp={unit:"Unités",spell:"Sorts",gear:"Équipements"};
    return `<div class="r2tabs"><button class="${tab==="P"?"on":""}" data-r2dt="P">${E(M.pt||"Toi")}</button><button class="${tab==="O"?"on":""}" data-r2dt="O" ${secret()?"disabled":""}>${E(M.ot||"Adversaire")}</button></div>
      <p class="r2note">${Object.values(list).reduce((a,b)=>a+b,0)} cartes. Au moment affiché : contour bleu = en main, grisé = toutes les copies sont déjà en défausse. Le reste peut encore être pioché (ou est déjà en jeu).</p>
      ${Object.entries(grp).map(([t,lab])=>{const g=ks.filter(k=>(C[k].type||"unit")===t||(t==="unit"&&!grp[C[k].type]));return g.length?`<h4>${lab} (${g.reduce((a,k)=>a+list[k],0)})</h4><div class="r2grid">${g.map(k=>card(k,{cnt:list[k],cls:(seen[k]?"inh ":"")+(dead[k]>=list[k]?"gone":""),tag:[seen[k]?seen[k]+" en main":"",dead[k]?dead[k]+" défausse":""].filter(Boolean).join(" · ")})).join("")}</div>`:"";}).join("")}`;}
  function draw(){
    if(!ov)return;i=Math.max(0,Math.min(S.length-1,i));
    const s=S[i],ps=S[i-1],M=R.meta,T=turns(),ti=T.findIndex(t=>i>=t.start&&i<=t.end),tc=T[ti];
    const fl=((R.flags||{})[Math.ceil((s.n||1)/2)]||[]);
    const step=i-tc.start+1,nstep=tc.end-tc.start+1;
    ov.querySelector(".r2turns").innerHTML=T.map((t,j)=>{const f=(R.flags||{})[Math.ceil((t.k||1)/2)];const an=anaOf(t.k);const bad=t.a==="P"&&((f&&f.length)||an);
      return `<button class="r2tb ${t.a==="P"?"me":"op"} ${j===ti?"on":""} ${an&&t.a==="P"?"an"+an.c:""}" data-r2t="${j}">${t.k?`T${Math.ceil(t.k/2)}`:"Début"}<small>${t.k?(t.a==="P"?"toi":"adv."):""}</small>${bad?"<i></i>":""}</button>`;}).join("");
    const on=ov.querySelector(".r2tb.on");if(on)on.scrollIntoView({inline:"center",block:"nearest"});
    ov.querySelector(".r2ev").innerHTML=`<div class="r2evh"><b>${s.n?`${turnLab(s)} · ${s.a==="P"?"ton tour":"tour adverse"}`:"Mise en place"}</b><span>Action ${step}/${nstep}</span></div>
      <div class="r2evt ${s.w==="P"?"me":s.w==="O"?"op":""}">${E(s.t||"")}</div>
      ${(()=>{const a=s.a==="P"&&anaOf(s.n);if(!a)return "";const t=a.t;return `<div class="r2anl ${a.c}"><b>Analyse : ${a.lab}</b> · ${Math.round(t.act*100)} % après ton tour${Math.abs(t.d)>=0.03?`, ${Math.round(t.ai*100)} % si le bot l'avait joué`:""}. <a href="#" data-r2="ana">Détails</a></div>`;})()}
      ${fl.length&&s.a==="P"?`<details class="r2fl"><summary>${fl.length} remarque${fl.length>1?"s":""} sur ce tour</summary>${fl.map(f=>`<p class="${f.lvl}">${E(f.txt)}</p>`).join("")}</details>`:""}`;
    ov.querySelector(".r2board").innerHTML=side(s.O,ps&&ps.O,"O",M.o)+bfs(s)+side(s.P,ps&&ps.P,"P",M.p);
    const dp=ov.querySelector(".r2decks");if(dp.classList.contains("on"))dp.querySelector(".r2dbody").innerHTML=decks();
    ov.querySelector("[data-r2=play]").textContent=play?"❚❚ Pause":"▶ Lecture";
    ov.querySelector("[data-r2=prev]").disabled=i<=0;ov.querySelector("[data-r2=next]").disabled=i>=S.length-1;
  }
  function anaOf(n){const r=window.anaState&&R&&anaState(R);if(!r||r.st!=="done")return null;const t=r.res.turns.find(x=>x.n===n);if(!t)return null;const d=t.d,c=d>=0.15?"bad":d>=0.07?"warn":d<=-0.04?"good":null;if(!c)return null;return {c,t,lab:c==="bad"?"erreur":c==="warn"?"imprécision":"mieux que le bot"};}
  function anaDraw(){if(!ov)return;const p=ov.querySelector(".r2ana");if(p.classList.contains("on"))p.querySelector(".r2abody").innerHTML=window.anaPanelHTML?anaPanelHTML(R):"";}
  function anaUpd(){if(!ov)return;anaDraw();draw();}
  function go(j){i=j;draw();}
  function stop(){if(play){clearInterval(play);play=null;}}
  function act(a){const T=turns(),ti=T.findIndex(t=>i>=t.start&&i<=t.end);
    if(a==="prev")go(i-1);else if(a==="next")go(i+1);
    else if(a==="pt"){go(i>T[ti].start?T[ti].start:(T[ti-1]||T[0]).start);}
    else if(a==="nt"){go(T[ti+1]?T[ti+1].start:S.length-1);}
    else if(a==="end"){go(T[ti].end);}
    else if(a==="play"){if(play)stop();else{if(i>=S.length-1)i=0;play=setInterval(()=>{if(i>=S.length-1){stop();draw();return;}i++;draw();},1300);}draw();}
    else if(a==="ana"){const d=ov.querySelector(".r2ana");d.classList.toggle("on");anaDraw();}
    else if(a==="decks"){const d=ov.querySelector(".r2decks");d.classList.toggle("on");draw();}
    else if(a==="close"){close();}}
  function close(){stop();if(ov){ov.remove();ov=null;}document.body.classList.remove("r2open");if(R)R.onUpdate=null;}
  function zoom(k){if(window.mShowCard&&document.getElementById("mzoom")){window.mShowCard(k);return;}
    const z=document.createElement("div");z.className="r2zoom";const u=img(k),c=C[k]||{};
    z.innerHTML=`${u?`<img src="${E(u)}" alt="">`:""}<div><b>${E(nm(k))}</b><p>${E((typeof FR_TXT!=="undefined"&&FR_TXT[k])||c.text||"")}</p><small>Touche pour fermer</small></div>`;z.onclick=()=>z.remove();ov.appendChild(z);}
  window.showReplay=function(rep,startIdx){
    if(!rep||!rep.snaps||!rep.snaps.length){toast("Pas de partie enregistrée à revoir.");return;}
    try{closeModal();}catch(e){}
    close();R=rep;S=rep.snaps;i=Math.min(startIdx??0,S.length-1);deckTab="P";
    ov=document.createElement("div");ov.id="rp2";const M=R.meta;
    ov.innerHTML=`<div class="r2top"><button class="r2x" data-r2="close">✕</button><div class="r2ti"><b>${E(M.pt)} contre ${E(M.ot)}</b><small>${M.score?`${M.win==="P"?"Victoire":M.win==="O"?"Défaite":"Égalité"} ${M.score[0]}-${M.score[1]}`:"Partie en cours"}</small></div><button class="r2db r2ab" data-r2="ana">Analyse</button><button class="r2db" data-r2="decks">Decks</button></div>
      <div class="r2turns"></div><div class="r2ev"></div><div class="r2board"></div>
      <div class="r2ana"><div class="r2dh"><b>Analyse de la partie</b><button data-r2="ana">Fermer</button></div><div class="r2abody"></div></div>
      <div class="r2decks"><div class="r2dh"><b>Les deux decks</b><button data-r2="decks">Fermer</button></div><div class="r2dbody"></div></div>
      <div class="r2bar"><button data-r2="pt">◀◀ Tour</button><button data-r2="prev">◀</button><button data-r2="play" class="pl">▶ Lecture</button><button data-r2="next">▶</button><button data-r2="nt">Tour ▶▶</button></div>`;
    document.body.appendChild(ov);document.body.classList.add("r2open");if(typeof RB_BACK!=="undefined")ov.style.setProperty("--back",`url("${RB_BACK}")`);
    ov.addEventListener("click",e=>{if(e.target.closest("a[data-r2]"))e.preventDefault();const an=e.target.closest("[data-ana],[data-ann]");if(an){if(an.dataset.ana==="go"){window.anaStart&&anaStart(R);anaDraw();}else{const n=+an.dataset.ann,T=turns(),j=T.findIndex(t=>t.k===n);if(j>=0){stop();ov.querySelector(".r2ana").classList.remove("on");go(T[j].start);}}return;}
      const b=e.target.closest("[data-r2],[data-r2t],[data-r2k],[data-r2dt]");if(!b)return;
      if(b.dataset.r2){if(b.dataset.r2!=="play")stop();act(b.dataset.r2);}
      else if(b.dataset.r2t!=null){stop();const T=turns();go(T[+b.dataset.r2t].start);}
      else if(b.dataset.r2dt){deckTab=b.dataset.r2dt;draw();}
      else if(b.dataset.r2k){zoom(b.dataset.r2k);}});
    if(window.ANA){ANA.listeners.clear();ANA.listeners.add(anaUpd);}
    R.onUpdate=()=>{if(!ov)return false;if(i>=S.length-2)i=S.length-1;draw();return true;};
    draw();
  };
  document.addEventListener("keydown",e=>{if(!ov)return;if(e.key==="ArrowRight"){stop();act("next");e.preventDefault();}else if(e.key==="ArrowLeft"){stop();act("prev");e.preventDefault();}else if(e.key==="Escape")close();});
  // menu du téléphone : revoir la partie en cours
  // (ajouté au menu ☰ si présent)
  window.rpReviewNow=()=>{if(typeof REPLAY!=="undefined"&&REPLAY&&REPLAY.snaps.length)showReplay(REPLAY,REPLAY.snaps.length-1);else{const l=rpLoadLast();showReplay(l,0);}};
  const st=document.createElement("style");st.textContent=`
body.r2open{overflow:hidden}
#rp2{position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 0,#241a3a,#0b0a14 70%);color:#eee6d2;display:flex;flex-direction:column;font-family:Manrope,system-ui,sans-serif}
#rp2 button{font:inherit;cursor:pointer}
.r2top{display:flex;align-items:center;gap:10px;padding:10px 12px calc(6px);border-bottom:1px solid #ffffff14}
.r2x,.r2db{border:1px solid #ffffff2a;background:#ffffff10;color:#f1e7cf;border-radius:10px;padding:7px 11px;font-weight:700}
.r2db{border-color:#d9b45f88;color:#f0d38a}
.r2ti{flex:1;min-width:0;text-align:center}.r2ti b{display:block;font:700 15px Cinzel,Georgia,serif;color:#e8c674;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.r2ti small{opacity:.75;font-size:12px}
.r2turns{display:flex;gap:5px;overflow-x:auto;padding:8px 10px;scrollbar-width:none;flex:none}.r2turns::-webkit-scrollbar{display:none}
.r2tb{flex:none;position:relative;display:flex;flex-direction:column;align-items:center;min-width:44px;padding:4px 7px;border-radius:9px;border:1px solid #ffffff22;background:#ffffff0a;color:#ddd;font-weight:700;font-size:12px;line-height:1.1}
.r2tb small{font-size:9.5px;font-weight:600;opacity:.7}.r2tb.me{border-color:#4f8fe066}.r2tb.op{border-color:#e0573f55}
.r2tb.on{background:#e8c674;color:#1a1408;border-color:#e8c674}.r2tb i{position:absolute;top:-3px;right:-3px;width:8px;height:8px;border-radius:50%;background:#e0a03b}
.r2ev{padding:0 12px 6px;flex:none}.r2evh{display:flex;justify-content:space-between;font-size:12px;opacity:.85;margin-bottom:4px}.r2evh b{color:#e8c674}
.r2evt{padding:8px 11px;border-radius:10px;background:#ffffff0d;border-left:3px solid #e8c674;font-size:13.5px;line-height:1.35;min-height:20px}
.r2evt.me{border-left-color:#4f8fe0}.r2evt.op{border-left-color:#e0573f}
.r2fl{margin-top:5px;font-size:12.5px}.r2fl summary{cursor:pointer;color:#f0c46a}.r2fl p{margin:4px 0;padding:5px 8px;border-radius:7px;background:#ffffff0a}.r2fl p.bad{border-left:3px solid #d05050}.r2fl p.warn{border-left:3px solid #d0a040}.r2fl p.info{border-left:3px solid #5090d0}
.r2board{flex:1;overflow:auto;padding:0 10px 10px;display:flex;flex-direction:column;gap:8px}
.r2side{border-radius:12px;padding:8px;background:#ffffff08;border:1px solid #ffffff14}.r2side.op{border-color:#e0573f44}.r2side.me{border-color:#4f8fe055}
.r2head{display:flex;align-items:center;gap:9px}.r2leg{width:38px;height:53px;object-fit:cover;border-radius:6px;border:1px solid #0009}
.r2head div{flex:1;min-width:0}.r2head b{display:block;font-size:14px}.r2head small{opacity:.7;font-size:11.5px}
.r2sc{font:700 24px Cinzel,Georgia,serif;color:#e8c674}.r2sc small{font-size:12px;opacity:.6}
.r2stats{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0 2px}.r2st{font-size:11px;padding:2px 7px;border-radius:999px;background:#ffffff10}
.r2runes{display:inline-flex;gap:8px}.r2runes span{display:inline-flex;align-items:center;gap:3px}.r2runes i{width:9px;height:9px;border-radius:50%;display:inline-block}.r2runes small{opacity:.65;margin-left:2px}
.r2zone{margin-top:5px}.r2zone em{font-style:normal;font-size:11px;opacity:.65;display:block;margin-bottom:3px}
.r2row{display:flex;gap:5px;flex-wrap:wrap;align-items:flex-start;min-height:20px}
.r2side .r2row{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.r2side .r2row::-webkit-scrollbar{display:none}
@media(max-width:600px){.r2c{width:50px}.r2c.sm{width:42px}.r2leg{width:30px;height:42px}.r2side{padding:6px}.r2zone{margin-top:3px}}
.r2e{font-size:11.5px;opacity:.45;padding:2px}
.r2c{position:relative;width:58px;aspect-ratio:744/1039;border-radius:6px;overflow:hidden;background:#2a2340;border:1px solid #0008;flex:none;cursor:pointer;box-shadow:0 2px 6px #0007}
.r2c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.r2n{position:absolute;inset:auto 0 0 0;font-size:8.5px;line-height:1.1;padding:10px 3px 3px;background:linear-gradient(transparent,#000d 45%);color:#fff;font-weight:700}
.r2c img+.r2n{opacity:0}.r2c:not(:has(img)) .r2n{opacity:1;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;background:#2a2340}
.r2m{position:absolute;right:2px;bottom:2px;min-width:17px;height:17px;border-radius:50%;background:#e8c674;color:#1a1408;font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #0008}
.r2t{position:absolute;left:0;right:0;top:0;font-style:normal;font-size:8px;font-weight:700;background:#000b;color:#ffd58a;padding:1px 2px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r2c .r2cnt{position:absolute;left:2px;bottom:2px;background:#000c;color:#fff;border-radius:5px;padding:0 4px;font-size:11px}
.r2c.ex img{filter:grayscale(.6) brightness(.65)}.r2c.sm{width:46px}
.r2c.nw{outline:2px solid #ffe27a;box-shadow:0 0 12px #ffe27a99;animation:r2pop .5s ease}
@keyframes r2pop{from{transform:scale(1.18)}to{transform:none}}
.r2c.back{background:var(--back,repeating-linear-gradient(45deg,#2a2350 0 6px,#1d1838 6px 12px)) center/cover}.r2c.gone img{filter:grayscale(1) brightness(.4)}.r2c.inh{outline:2px solid #4f8fe0;box-shadow:0 0 10px #4f8fe088}
.r2bfs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.r2bf{position:relative;border-radius:12px;padding:6px;border:1px solid #ffffff1c;background:#120f1c;overflow:hidden;display:flex;flex-direction:column;gap:5px}
.r2bf.cP{border-color:#4f8fe0aa}.r2bf.cO{border-color:#e0573f99}
.r2bfi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.16;pointer-events:none}
.r2bfh{position:relative;display:flex;justify-content:space-between;gap:4px;font-size:11.5px}.r2bfh b{font-size:12px}.r2bfh span{opacity:.75;white-space:nowrap}
.r2bf .r2row{position:relative;justify-content:center}.r2bf .r2row.op{padding-bottom:4px;border-bottom:1px dashed #ffffff22}
.r2hid{position:relative;display:flex;justify-content:center}.r2c.hid{outline:1px dashed #c9a8ff}
.r2bar{flex:none;display:grid;grid-template-columns:1fr .7fr 1.3fr .7fr 1fr;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid #ffffff14;background:#0d0b16}
.r2bar button{border:1px solid #ffffff26;background:#ffffff10;color:#f1e7cf;border-radius:11px;padding:11px 4px;font-weight:700;font-size:13px}
.r2bar button.pl{background:#e8c674;color:#1a1408;border-color:#e8c674}.r2bar button:disabled{opacity:.35}
.r2decks{position:absolute;inset:0;z-index:3;background:#0d0b16;display:none;flex-direction:column}.r2decks.on{display:flex}
.r2dh{display:flex;justify-content:space-between;align-items:center;padding:12px}.r2dh b{font:700 16px Cinzel,Georgia,serif;color:#e8c674}.r2dh button{border:1px solid #ffffff2a;background:#ffffff10;color:#eee;border-radius:10px;padding:7px 12px}
.r2dbody{flex:1;overflow:auto;padding:0 12px 16px}.r2tabs{display:flex;gap:6px}.r2tabs button{flex:1;border:1px solid #ffffff26;background:#ffffff0a;color:#ddd;border-radius:10px;padding:9px;font-weight:700}.r2tabs button.on{background:#e8c674;color:#1a1408}
.r2note{font-size:12px;opacity:.75;margin:8px 0}.r2dbody h4{margin:12px 0 6px;font-size:13px;color:#e8c674}
.r2grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px}.r2grid .r2c{width:auto}
.r2zoom{position:absolute;inset:0;z-index:5;background:#05060cee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;text-align:center}
.r2zoom img{max-width:min(80vw,340px);max-height:58vh;border-radius:12px}.r2zoom p{max-width:420px;font-size:14px;line-height:1.4}.r2zoom small{opacity:.6}
@media(min-width:900px){.r2board{display:grid;grid-template-columns:1fr;max-width:1100px;margin:0 auto;width:100%}.r2c{width:74px}.r2c.sm{width:58px}.r2bar,.r2ev{max-width:1100px;margin-left:auto;margin-right:auto;width:100%;box-sizing:border-box}}`;
  document.head.appendChild(st);
})();
