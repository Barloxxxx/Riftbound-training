// =====================================================================
// Piste des points : la course aux 8 points, en un coup d'œil.
// - une ligne de 8 gemmes par joueur (le 8ᵉ est une couronne) ;
// - chaque gemme garde l'origine du point (Conquête, Occupation ou effet de carte) ;
// - gemmes « fantômes » : les points que chaque joueur marquera au début de son prochain tour
//   s'il garde les champs qu'il contrôle (Occupation) ;
// - à 7 points, la couronne rappelle la règle du 8ᵉ point ;
// - survol ou clic : le détail de chaque point.
// =====================================================================
(function(){
  const esc2=t=>String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const round=()=>Math.max(1,Math.ceil(((G&&G.turnNo)||1)/2));
  const HOW={conq:"Conquête",hold:"Occupation",fx:"Effet de carte"};
  let seenLog=0, lastGame=null;

  // --- Mémorise l'origine de chaque nouveau point en lisant le journal
  function track(){
    if(G!==lastGame){lastGame=G;seenLog=G.log.length;}
    if(!G.ptHist) G.ptHist={P:[],O:[]};
    const H=G.ptHist;
    const fresh=G.log.slice(0,Math.max(0,G.log.length-seenLog)); // G.log : le plus récent en premier
    seenLog=G.log.length;
    for(const s of ["P","O"]){
      const S=G[s], arr=H[s];
      if(arr.length>S.score) arr.length=S.score; // retour arrière
      if(arr.length>=S.score) continue;
      const mine=fresh.filter(e=>e&&e.who===s&&/point/i.test(e.t||"")&&/marque/i.test(e.t||"")).reverse();
      while(arr.length<S.score){
        const e=mine.shift(); const t=e?String(e.t).replace(/<[^>]*>/g,""):"";
        let how="fx", where="";
        const m=t.match(/\((Hold|Conquête) sur (.+?)\)/);
        if(m){how=m[1]==="Hold"?"hold":"conq";where=m[2];}
        else if(e){const c=t.split(" : ")[0];where=c&&c.length<40&&c!==t?c:"";}
        arr.push({how,where,r:round()});
      }
    }
  }

  // --- Points d'Occupation prévus au prochain tour de chaque joueur
  const held=s=>G.bfs.filter(b=>b.ctrl===s);
  function ghosts(s){if(G.over)return 0;return Math.max(0,Math.min(held(s).length,8-G[s].score));}

  function lane(s){
    const S=G[s], arr=(G.ptHist&&G.ptHist[s])||[], gh=ghosts(s);
    let h="";
    for(let i=0;i<8;i++){
      const crown=i===7, p=arr[i];
      let cls="stg"+(crown?" crown":"");
      let tip;
      if(i<S.score){cls+=" on "+(p?p.how:"fx");tip=`Point ${i+1} · tour ${p?p.r:"?"} · ${p?HOW[p.how]:"Point"}${p&&p.where?" : "+p.where:""}`;}
      else if(i<S.score+gh){cls+=" ghost";tip=`Point ${i+1} prévu : Occupation au début du prochain tour ${s==="P"?"si tu gardes tes champs":"de l'adversaire s'il garde ses champs"}`;}
      else tip=crown?"8ᵉ point : la victoire":`Point ${i+1}`;
      if(crown&&S.score===7&&!G.over){cls+=" lock";tip="8ᵉ point : par Occupation, ou par Conquête seulement si tu as déjà marqué sur tous les champs ce tour-ci (sinon tu pioches 1 carte).";}
      h+=`<i class="${cls}" title="${esc2(tip)}"></i>`;
    }
    return h;
  }

  function detail(){
    const side=(s,lab)=>{
      const S=G[s], arr=(G.ptHist&&G.ptHist[s])||[], gh=ghosts(s), miss=Math.max(0,8-S.score);
      const hb=held(s).map(b=>b.name);
      const rows=arr.map((p,i)=>`<li class="${p.how}"><span class="n">${i+1}</span><span>${HOW[p.how]}${p.where?` <em>${esc2(p.where)}</em>`:""}</span><small>tour ${p.r}</small></li>`).join("")||`<li class="none">Aucun point pour l'instant.</li>`;
      const next=gh?`<p class="nx">Prochain tour : <b>+${gh}</b> en gardant ${hb.map(esc2).join(" et ")}.</p>`:"";
      const lock=S.score===7&&!G.over?`<p class="lk">Plus qu'un point. Il ne viendra d'une Conquête que si ${s==="P"?"tu as":"l'adversaire a"} déjà marqué sur tous les champs ce tour-là ; l'Occupation, elle, compte toujours.</p>`:"";
      return `<div class="sd ${s==="P"?"me":"op"}"><h4>${lab} <b>${S.score}</b>/8 <span>${miss?`il manque ${miss} point${miss>1?"s":""}`:"victoire"}</span></h4><ol>${rows}</ol>${next}${lock}</div>`;
    };
    return `<div class="stdh">La course aux 8 points</div>${side("P","Toi")}${side("O","Adversaire")}<div class="stleg"><span><i class="stg on conq"></i>Conquête</span><span><i class="stg on hold"></i>Occupation</span><span><i class="stg on fx"></i>Effet de carte</span><span><i class="stg ghost"></i>Prévu</span></div>`;
  }

  let built=false;
  function build(){
    const sc=document.querySelector(".scores.rfsc"); if(!sc) return null;
    if(!built||!document.getElementById("stk")){
      built=true;
      const t=document.createElement("div"); t.id="stk"; t.className="stk";
      t.innerHTML=`<div class="stl me" id="stkP"></div><div class="stl op" id="stkO"></div>`;
      const old=sc.querySelector(".rfpips"); if(old) old.after(t); else sc.appendChild(t);
      // Le panneau vit dans <body> : l'en-tête (flou, overflow caché) le couperait sinon.
      let pan=document.getElementById("stkpan"); if(!pan){pan=document.createElement("div"); pan.id="stkpan"; pan.className="stkpan"; document.body.appendChild(pan);}
      sc.tabIndex=0; sc.setAttribute("role","button"); sc.setAttribute("aria-label","Score : afficher le détail des points");
      sc.removeAttribute("title");
      const isOpen=()=>sc.classList.contains("stopen");
      const open=v=>{sc.classList.toggle("stopen",v);pan.classList.toggle("show",v);if(v){pan.innerHTML=detail();const r=sc.getBoundingClientRect();pan.style.top=(r.bottom+8)+"px";pan.style.right=Math.max(8,innerWidth-r.right)+"px";}};
      const hov=()=>matchMedia("(hover:hover)").matches;
      let tm=null; const later=()=>{clearTimeout(tm);tm=setTimeout(()=>open(false),180);};
      sc.addEventListener("mouseenter",()=>{if(hov()){clearTimeout(tm);open(true);}});
      sc.addEventListener("mouseleave",()=>{if(hov())later();});
      pan.addEventListener("mouseenter",()=>clearTimeout(tm));
      pan.addEventListener("mouseleave",()=>{if(hov())later();});
      sc.addEventListener("click",()=>{if(!hov())open(!isOpen());});
      sc.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();open(!isOpen());}else if(e.key==="Escape"&&isOpen()){e.stopPropagation();open(false);}});
      document.addEventListener("click",e=>{if(isOpen()&&!sc.contains(e.target)&&!pan.contains(e.target))open(false);});
      window.addEventListener("scroll",e=>{if(isOpen()&&!pan.contains(e.target))open(false);},true);
    }
    return sc;
  }

  let prev=null;
  function post(){
    if(!G||!G.P||!G.log) return;
    const sc=build(); if(!sc) return;
    track();
    const P=$("stkP"), O=$("stkO"); if(!P||!O) return;
    P.innerHTML=lane("P"); O.innerHTML=lane("O");
    P.classList.toggle("match",G.P.score===7&&!G.over); O.classList.toggle("match",G.O.score===7&&!G.over);
    // nouvelle gemme : petit éclat
    const now=[G.P.score,G.O.score];
    if(prev&&G===lastGame){[P,O].forEach((el,i)=>{for(let k=prev[i];k<now[i]&&k<8;k++){const g=el.children[k];if(g)g.classList.add("pop");}});}
    prev=now;
    if(sc.classList.contains("stopen")){const pan=$("stkpan");if(pan)pan.innerHTML=detail();}
  }
  VIEW.layer("render",{id:"score_track:1",order:235,file:"legacy/score_track.js",note:"piste des points"},_r=>function(){const r=_r.apply(this,arguments);try{post();}catch(e){console.warn("score_track",e);}return r;});

  const st=document.createElement("style");
  st.textContent=`
.scores.rfsc{position:relative;cursor:pointer}
.scores.rfsc .rfpips{display:none}
.stk{display:flex;flex-direction:column;gap:5px}
.stl{display:flex;gap:4px;align-items:center;padding:1px 3px;border-radius:6px;transition:box-shadow .3s}
.stl{gap:6px}
.stg{position:relative;display:inline-block;width:13px;height:13px;transform:rotate(45deg);border-radius:2px;background:#1c1d27;border:1.5px solid #3a3c50;box-sizing:border-box;flex:none}
.stg.crown{width:17px;height:17px;margin-left:4px;border-radius:3px;border-color:#6b5a2e;background:#1f1c14}
.stl.me .stg.on{background:var(--gold);border-color:var(--gold);box-shadow:0 0 6px rgba(243,210,122,.35)}
.stl.op .stg.on{background:#e39a5a;border-color:#e39a5a;box-shadow:0 0 6px rgba(227,154,90,.35)}
.stg.on.hold{background:transparent!important;border-width:3.5px}
.stg.on.fx::after{content:"";position:absolute;inset:3.5px;border-radius:50%;background:#12131d}
.stl.me .stg.ghost{border-color:var(--gold);border-style:dashed;background:rgba(243,210,122,.18);animation:stgh 1.8s ease-in-out infinite}
.stl.op .stg.ghost{border-color:#e39a5a;border-style:dashed;background:rgba(227,154,90,.18);animation:stgh 1.8s ease-in-out infinite}
@keyframes stgh{0%,100%{opacity:.45}50%{opacity:1}}
.stg.lock::before{content:"";position:absolute;inset:4px;border-radius:50%;border:2px solid #f3d27a}
.stl.match{box-shadow:0 0 0 1px rgba(243,210,122,.35),0 0 12px rgba(243,210,122,.25)}
.stl.op.match{box-shadow:0 0 0 1px rgba(227,154,90,.4),0 0 12px rgba(227,154,90,.3)}
.stg.pop{animation:stpop .7s cubic-bezier(.2,1.6,.4,1)}
@keyframes stpop{0%{transform:rotate(45deg) scale(.2);filter:brightness(3)}60%{transform:rotate(45deg) scale(1.5);filter:brightness(1.8)}100%{transform:rotate(45deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.stg.ghost,.stg.pop{animation:none}}
.stkpan{display:none;position:fixed;z-index:900;max-height:calc(100vh - 90px);overflow:auto;width:320px;max-width:calc(100vw - 16px);background:#12131d;border:1px solid #3a3424;border-radius:12px;padding:12px 14px;box-shadow:0 14px 40px rgba(0,0,0,.6);cursor:default;text-align:left;font-size:13px;line-height:1.35;color:var(--ink)}
.stkpan.show{display:block}
.stdh{font-family:var(--display);color:var(--gold);font-size:15px;margin-bottom:8px}
.stkpan .sd{padding:8px 0;border-top:1px solid #2a2c3a}
.stkpan h4{margin:0 0 6px;font-size:13px;font-weight:700;display:flex;align-items:baseline;gap:6px}
.stkpan h4 b{font-family:var(--display);font-size:18px}.stkpan .me h4 b{color:var(--gold)}.stkpan .op h4 b{color:#e39a5a}
.stkpan h4 span{margin-left:auto;color:#9a97a6;font-weight:400;font-size:12px}
.stkpan ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
.stkpan li{display:flex;align-items:baseline;gap:8px}
.stkpan li .n{flex:none;width:18px;height:18px;border-radius:50%;display:inline-grid;place-items:center;font-size:11px;font-weight:700;background:#22242f}
.stkpan .me li .n{color:var(--gold)}.stkpan .op li .n{color:#e39a5a}
.stkpan li em{font-style:normal;color:#c9c5d4}
.stkpan li small{margin-left:auto;color:#77748a;white-space:nowrap}
.stkpan li.none{color:#77748a}
.stkpan .nx{margin:6px 0 0;color:#c9c5d4}.stkpan .nx b{color:var(--ink)}
.stkpan .lk{margin:6px 0 0;padding:6px 8px;border-radius:8px;background:rgba(243,210,122,.08);color:#f3d27a;font-size:12px}
.stleg{display:flex;flex-wrap:wrap;gap:6px 12px;padding-top:8px;border-top:1px solid #2a2c3a;color:#9a97a6;font-size:11.5px}
.stleg span{display:inline-flex;align-items:center;gap:6px}
.stleg .stg{width:9px;height:9px;background:var(--gold);border-color:var(--gold);box-shadow:none}.stleg .stg.fx::after{inset:2.5px}
.stleg .stg.hold{background:transparent;border-width:2px}.stleg .stg.ghost{background:transparent;border-style:dashed;border-color:var(--gold);animation:none}
@media (max-width:760px){.scores.rfsc{gap:7px;padding:4px 8px}.stk{gap:4px}.stg{width:7px;height:7px;border-width:1px}.stg.crown{width:9px;height:9px;margin-left:1px}.stl{gap:2px;padding:1px}.stg.on.hold{border-width:2px}.stg.on.fx::after{inset:2px}.stg.lock::before{inset:2px;border-width:1.5px}}
`;
  document.head.appendChild(st);
})();
