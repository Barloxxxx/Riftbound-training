// Refonte du plateau (maquette Claude Design) — thème classique uniquement côté CSS
(function(){
const q=(s,r=document)=>r.querySelector(s);
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
let built=false;
function build(){
  if(built) return; const top=q(".app>.top"), board=q(".board"); if(!top||!board) return; built=true;
  // --- En-tête : retour accueil + phases + tour + score combiné
  const h1=q("h1",top);
  const back=mk("button","rfback",`<span aria-hidden="true">‹</span><b>Riftbound</b>`);back.id="rfback";back.title="Retour à l'accueil";
  back.onclick=()=>{const ng=$("newgame");if(ng)ng.click();else if(typeof showHome==="function")showHome("play");};
  if(h1) h1.after(back);
  const sc=q(".scores",top), sP=$("sP"), sO=$("sO"), pP=$("pipsP"), pO=$("pipsO");
  if(sc&&sP&&sO&&pP&&pO){
    const me=mk("span","score me"), op=mk("span","score op"), pips=mk("div","rfpips");
    me.appendChild(sP); op.appendChild(sO); pips.append(pP,pO);
    sc.innerHTML=""; sc.classList.add("rfsc"); sc.title="Score : toi / adversaire (8 points pour gagner)";
    sc.append(me,pips,op);
  }
  // --- Zones : en-tête compact
  const zones=[...board.querySelectorAll(":scope>.zone")];
  const [zo,zp]=zones;
  const head=(z,who)=>{
    const h=mk("div","rfhead");
    h.innerHTML=`<span class="rfport" id="rfport${who}"></span><div class="rfid"><span class="rfkick" id="rfkick${who}"></span><b class="rfname" id="rfname${who}"></b><span class="rfmeta" id="rfmeta${who}"></span></div>`;
    z.prepend(h); return h;
  };
  if(zo){
    const h=head(zo,"O");
    const rw=mk("div","rfrunes"); rw.append($("orunes")); h.append(rw);
    const bw=mk("div","rfbase",`<span class="rflbl">Base</span>`); bw.append($("obase")); h.append(bw);
    const bt=mk("div","rfbtns"); bt.append($("decklist")); h.append(bt);
    $("decklist").textContent="Sa decklist";
    zo.classList.add("rfzone","rfop");
  }
  if(zp){
    const h=head(zp,"P");
    const rw=mk("div","rfrunes"); rw.append($("prunes"),$("pool")); h.append(rw);
    const bw=mk("div","rfbase",`<span class="rflbl">Base</span>`); bw.append($("pbase")); h.append(bw);
    const bt=mk("div","rfbtns"); bt.append($("toBase"));
    const md2=mk("button","btn small rfmydl2","Ma decklist"); md2.onclick=()=>{const b=$("mydecklist");if(b)b.click();}; bt.append(md2); h.append(bt);
    zp.classList.add("rfzone","rfme");
    const hs=[...zp.querySelectorAll(":scope>.sum")].find(e=>/Ta main|Your hand/.test(e.textContent));
    if(hs){hs.className="rfhandhead";hs.innerHTML=`<span id="rfhandn">Ta main</span><span class="rfhandtip">Les cartes jouables brillent en or</span>`;}
  }
  // --- Actions : Annuler + Ma decklist côte à côte, autres boutons en petit
  const endt=$("endturn"), undo=$("undo");
  if(endt&&undo){
    const row=mk("div","rfactrow"); undo.before(row); row.append(undo);
    const md=mk("button","btn","Ma decklist"); md.id="rfmydl"; md.onclick=()=>{const b=$("mydecklist");if(b)b.click();}; row.append(md);
    const more=mk("div","rfmore"); row.after(more);
    [["deckbtn","Mes decks"],["netplay","Jouer avec un ami"],["skinbtn","Skin des runes"]].forEach(([id,l])=>{
      const b=mk("button","btn small rfproxy",l); b.dataset.rf=id; b.onclick=()=>{const o=$(id);if(o)o.click();}; more.append(b);});
    const kb=$("kbhelp"); if(kb){kb.classList.add("small");more.append(kb);}
  }
  document.body.classList.add("rfboard");
}
function fmtMeta(id){const m=$(id);if(!m)return "";return [...m.querySelectorAll(".pill")].map(p=>esc(p.textContent.replace(/\s*:\s*/," "))).join(" · ");}
function post(){
  if(!G) return; build();
  const one=(s,who)=>{
    const D=DECKS[G[s].deckKey]||{}; const port=$("rfport"+who);
    if(port){const u=D.legend&&typeof avatarURL==="function"?avatarURL(D.legend):null;
      if(port.dataset.u!==String(u)){port.dataset.u=String(u);port.innerHTML=u?`<img src="${u}" alt="" onerror="this.remove()">`:"";}
      port.className="rfport "+((LEGS[D.legend]||{}).doms||[]).map(d=>"d-"+d).join(" ");}
    const k=$("rfkick"+who);
    if(k) k.textContent=s==="O"?(NET.on?"Adversaire · en ligne":(typeof SANDBOX!=="undefined"&&SANDBOX.on)?"Autre camp · bac à sable":"Adversaire · bot"):("Toi · "+((typeof profile==="function"&&profile().name)||"Joueur"));
    const n=$("rfname"+who); if(n) n.textContent=D.legendName||D.name||"";
    const mt=$("rfmeta"+who); if(mt) mt.innerHTML=fmtMeta(s==="O"?"opmeta":"mymeta");
  };
  one("O","O"); one("P","P");
  // tour sur deux lignes
  const ti=$("turninfo");
  if(ti&&G.phase!=="mulligan"){const t=Math.max(1,Math.ceil(G.turnNo/2));
    ti.innerHTML=`<small>Tour ${t}</small><b class="${G.active==="P"?"me":"op"}">${G.over?"Partie terminée":G.active==="P"?"À toi de jouer":"Tour adverse"}</b>`;}
  const hn=$("rfhandn"); if(hn) hn.textContent=`Ta main · ${G.P.hand.length} carte${G.P.hand.length>1?"s":""}`;
  // puissance par champ de bataille
  document.querySelectorAll("#bfs .bf").forEach((sec,i)=>{const bf=G.bfs[i];if(!bf)return;
    let po=0,pm=0; for(const u of bf.units){let m=0;try{m=might(u);}catch(e){m=u.might||0;} if(u.owner==="P")pm+=m;else po+=m;}
    let r=sec.querySelector(".rfpow"); const lm=sec.querySelector(".lane.me");
    if(!r&&lm){r=mk("div","rfpow");lm.before(r);}
    if(r) r.innerHTML=`<span class="op">Adversaire ${po}</span><i></i><span class="me">Toi ${pm}</span>`;});
  // proxys d'actions : masquer ceux dont l'original n'existe pas
  document.querySelectorAll(".rfproxy").forEach(b=>{const o=$(b.dataset.rf);b.style.display=o?"":"none";if(o)b.textContent=o.textContent.replace(/^[^\wÀ-ÿ]+/,"").trim()||b.textContent;});
}

VIEW.layer("render",{id:"refonte_board:87",order:230,file:"legacy/refonte_board.js",note:""},_render=>function(){const r=_render.apply(this,arguments);try{post();}catch(e){console.warn("refonte",e);}return r;});

const css=`
body.rfboard:not(.th-grim) #gnav{display:none!important}
body.rfboard .top h1{display:none}
.rfback{display:flex;align-items:center;gap:10px;background:none;border:0;color:var(--gold);font:inherit;cursor:pointer;padding:4px 6px;border-radius:8px}
.rfback span{font-size:26px;line-height:1;color:#9a97a6}
.rfback b{font-family:var(--display);font-size:20px;letter-spacing:.04em}
.rfback:hover span{color:var(--gold)}
body.rfboard .top{display:grid;grid-template-columns:auto 1fr auto auto;align-items:center}
body.rfboard .top .phasebar{justify-self:center}
body.rfboard #turninfo{display:flex;flex-direction:column;align-items:flex-end;line-height:1.2;text-align:right}
body.rfboard #turninfo small{font-size:12px;color:#9a97a6}
body.rfboard #turninfo b{font-size:15px;color:var(--gold)}
body.rfboard #turninfo b.op{color:#e39a5a}
.scores.rfsc{display:flex;align-items:center;gap:12px;background:#0f1018;border:1px solid #2a2c3a;border-radius:12px;padding:6px 14px}
.scores.rfsc .score{background:none!important;border:0!important;padding:0!important;min-width:0}
.scores.rfsc .score b{font-family:var(--display);font-size:28px;line-height:1}
.scores.rfsc .score.me b{color:var(--gold)}.scores.rfsc .score.op b{color:#e39a5a}
.rfpips{display:flex;flex-direction:column;gap:4px}
.rfpips .pips{display:flex;gap:3px;margin:0!important}
.rfpips .pips i{width:11px;height:4px;border-radius:2px;background:#2a2c3a}
#pipsP i.on{background:var(--gold)}#pipsO i.on{background:#e39a5a}
.rfzone>h2{display:none!important}
.rfhead{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:10px}
.rfport{flex:none;width:52px;height:72px;border-radius:8px;overflow:hidden;border:2px solid #5a4a26;background:repeating-linear-gradient(135deg,#2a2c3a 0 6px,#22242f 6px 12px)}
.rfop .rfport{border-color:#5a3e26}
.rfport img{width:100%;height:100%;object-fit:cover;object-position:50% 20%}
.rfid{display:flex;flex-direction:column;gap:2px;min-width:150px;max-width:260px}
.rfkick{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.rfop .rfkick{color:#e39a5a}
.rfname{font-family:var(--display);font-size:17px;color:var(--ink);line-height:1.15}
.rfmeta{font-size:12.5px;color:#9a97a6}
.rfrunes{display:flex;flex-direction:column;gap:4px}
.rfrunes .runes{margin:0}
.rfrunes .pool{font-size:12px}
.rfbase{display:flex;align-items:center;gap:8px;flex:1 1 220px;min-width:180px}
.rfbase .rflbl{font-size:12px;color:#9a97a6;font-weight:700;text-transform:uppercase;letter-spacing:.1em}
.rfbase .lane{flex:1;min-height:76px;margin:0}
.rfbtns{display:flex;gap:8px;margin-left:auto}
.rfzone>.side>div:first-child{display:none}
.rfzone>.side{grid-template-columns:1fr!important}
.rfzone>.side .legend{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}
.rfop>.side .lcard:not(.img){max-height:4.4em;overflow:hidden;transition:max-height .2s;-webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.rfop>.side .lcard:not(.img):hover{max-height:20em;-webkit-mask-image:none;mask-image:none}
.rfhandhead{display:flex;justify-content:space-between;align-items:baseline;margin:12px 0 8px}
.rfhandhead #rfhandn{font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#cfcbd8}
.rfhandhead .rfhandtip{font-size:12.5px;color:#9a97a6}
.rfpow{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:800}
.rfpow i{flex:1;height:1px;background:#2e2a22}
.rfpow .me{color:var(--gold)}.rfpow .op{color:#e39a5a}
body.rfboard:not(.th-grim) .bf{position:relative;overflow:hidden}
body.rfboard:not(.th-grim) .bfart{position:absolute;left:0;right:0;top:0;bottom:0;margin:0;height:auto;max-height:none!important;border-radius:0;pointer-events:auto;z-index:0}
body.rfboard:not(.th-grim) .bfart img{opacity:.5;object-position:50% 50%;transform:scale(1.8);transform-origin:50% 50%}
body.rfboard:not(.th-grim) .bfart::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,20,28,.15) 0%,rgba(18,20,28,.5) 40%,rgba(18,20,28,.93) 100%)}
body.rfboard:not(.th-grim) .bf:has(.bfart) .bfhead{min-height:70px;align-items:flex-end}
body.rfboard:not(.th-grim) .bf>*:not(.bfart){position:relative;z-index:1}
body.rfboard:not(.th-grim) .bf:has(.bfart) .lane{background:rgba(14,15,21,.5)!important;backdrop-filter:none}
body.rfboard:not(.th-grim) .bf:has(.bfart) .rfpow{background:rgba(14,15,21,.6)}
body.rfboard:not(.th-grim) .bfhead .bfname{font-family:var(--display);font-size:17px;color:var(--ink);text-shadow:0 1px 6px #000}
body.rfboard:not(.th-grim) .bfhead .bfeff{font-size:12.5px;color:#c9c4d4;text-shadow:0 1px 4px #000}
body.rfboard:not(.th-grim) .bf .btn.dest{background:transparent;border:1px dashed #6b5a32;color:var(--gold);font-weight:700}
body.rfboard:not(.th-grim) .bf .btn.dest:hover{background:rgba(217,180,95,.08);border-style:solid}
.rfactrow{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rfactrow .btn{width:100%}
.rfmore{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.rfmore .btn{flex:1 1 auto;font-size:12px;padding:5px 8px;background:transparent;border:1px solid #2a2c3a;color:#b7b3c2}
.rfmore .btn:hover{border-color:var(--gold);color:var(--ink)}
body.rfboard #endturn{font-size:17px;padding:14px}
#mydecklist{display:none!important}
.rfmydl2{display:none}
@media (max-width:760px){.rfmydl2{display:inline-flex}}
@media (max-width:760px){
 body.rfboard .top{grid-template-columns:auto 1fr auto}
 body.rfboard .top .phasebar{grid-column:1/-1;grid-row:2}
 .rfback b{font-size:16px}
 .scores.rfsc .score b{font-size:22px}
 .rfpips .pips i{width:7px}
 .rfhead{gap:10px}
 .rfport{width:40px;height:56px}
 .rfid{min-width:0;max-width:none;flex:1 1 calc(100% - 60px)}
 .rfrunes,.rfbase{flex:1 1 100%}
 #rfmydl{display:none}.rfactrow{display:contents}
 .rfbtns{margin-left:0}
 .rfhandhead .rfhandtip{display:none}
 .rfmore{display:none}
}
`;
const st=document.createElement("style");st.id="refonte-board-css";st.textContent=css;document.head.appendChild(st);
})();
