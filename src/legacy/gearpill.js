// Équipements libres : un bouton compact dans ta base (au lieu d'une bannière posée sur la main)
(function(){
  const st=document.createElement("style");st.textContent=`
body.arena #arbn>#gearfree{display:none!important}
body.arena .arow.me .az.base{position:relative}
#gearpill{position:absolute;right:4px;bottom:4px;z-index:6;display:flex;align-items:center;gap:6px;margin:0;padding:4px 9px 4px 5px;border-radius:999px;border:1px solid #6d5fae;background:#231d3d;color:#e8e2ff;font:600 11px/1.2 inherit;cursor:pointer;max-width:100%}
#gearpill.ok{border-color:#e7c66b;background:#3a2f12;color:#ffe6a3;box-shadow:0 0 10px #e7c66b55}
#gearpill .gpi{display:flex}#gearpill .gpi img{width:20px;height:28px;object-fit:cover;border-radius:3px;margin-right:-8px;border:1px solid #0008}
#gearpill .gpi img:last-child{margin-right:0}#gearpill b{color:#fff}
body.marena #gearpill{font-size:9.5px;padding:2px 6px 2px 3px;gap:4px}body.marena #gearpill .gpi img{width:14px;height:20px;margin-right:-6px}
.gplist{display:flex;flex-direction:column;gap:10px;margin:10px 0}
.gprow{display:flex;gap:10px;align-items:flex-start;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:10px;padding:8px}
.gprow img{width:64px;border-radius:6px;flex:none}.gprow b{display:block;font-size:14px}.gprow small{display:block;opacity:.85;margin:4px 0 6px;font-size:12px;line-height:1.35}`;
  document.head.appendChild(st);
  const txt=k=>(typeof FR_TXT!=="undefined"&&FR_TXT[k])||(C[k]&&C[k].text)||"";
  function sheet(){
    if(!G||!G.P)return;const ks=G.P.gearFree||[];if(!ks.length)return;
    const btn=i=>document.querySelector(`#gearfree [data-eq="${i}"]`);
    openModal(`<h2>Tes équipements libres</h2><p>Ils sont dans ta base sans porteur. Équipe-les sur une de tes unités pour lui donner leur bonus de Might.</p>
      <div class="gplist">${ks.map((k,i)=>{const im=cardImg(k),b=btn(i);return `<div class="gprow" data-gk="${k}">${im?`<img src="${im}" alt="">`:""}<div><b>${nm(k)}${C[k].bonus?` (+${C[k].bonus} Might)`:""}</b><small>${txt(k)}</small>${b?`<button class="btn small primary" data-gpeq="${i}">${b.textContent}</button>`:`<em style="opacity:.7;font-size:12px">${G.over?"Partie terminée":"Pas maintenant (seulement pendant ton tour, hors combat, avec une unité)"}</em>`}</div></div>`;}).join("")}</div>
      <div class="optlist"><button class="btn" data-gpx="1">Fermer</button></div>`);
    document.querySelectorAll("[data-gpeq]").forEach(el=>el.onclick=()=>{const b=btn(+el.dataset.gpeq);closeModal();if(b)b.click();});
    const x=document.querySelector("[data-gpx]");if(x)x.onclick=closeModal;
  }
  function upd(){
    let p=document.getElementById("gearpill");
    const n=G&&G.P&&G.P.gearFree?G.P.gearFree.length:0;
    const cell=document.querySelector(".arow.me .az.base");
    if(!n||!cell||!document.body.classList.contains("arena")){if(p)p.remove();return;}
    if(!p){p=document.createElement("button");p.id="gearpill";p.onclick=e=>{e.stopPropagation();sheet();};}
    if(p.parentElement!==cell)cell.appendChild(p);
    const can=!!document.querySelector("#gearfree [data-eq]");p.classList.toggle("ok",can);
    const h=`<span class="gpi">${G.P.gearFree.slice(0,3).map(k=>{const im=cardImg(k);return im?`<img src="${im}" alt="">`:"";}).join("")}</span><span>${can?"Équiper":"Équip."} <b>${n}</b></span>`;
    if(p.innerHTML!==h)p.innerHTML=h;
  }
  VIEW.layer("render",{id:"gearpill:36",order:350,file:"legacy/gearpill.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{if(!(typeof SIM!=="undefined"&&SIM))upd();}catch(e){console.warn(e);}return r;});
})();
// double appui pendant un paiement : on ignore si le paiement est déjà terminé
if(typeof renderPay==="function"){VIEW.layer("renderPay",{id:"gearpill:39",order:40,file:"legacy/gearpill.js",note:"double appui pendant un paiement : on ignore si le paiement est déjà terminé"},_rpG=>function(){if(!G||!G.pay)return;return _rpG.apply(this,arguments);});}
// Cartes jouables depuis la défausse : petits boutons dans la case Défausse (au lieu d'une bannière sur la base)
(function(){
  const st=document.createElement("style");st.textContent=`
body.arena #arbn>#trashplay{display:none!important}
body.arena .arow.me .az.trash{position:relative}
#trq{position:absolute;left:4px;right:4px;bottom:4px;z-index:6;display:flex;flex-direction:column;gap:3px;max-height:70%;overflow:auto;scrollbar-width:none}
#trq button{display:block;width:100%;padding:3px 4px;border-radius:7px;border:1px solid #e7c66b;background:linear-gradient(180deg,#f0d27a,#c99a3a);color:#1a1206;font:700 10px/1.15 inherit;cursor:pointer;text-align:center;box-shadow:0 2px 8px #000a;overflow:hidden}
#trq button span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:normal;overflow-wrap:anywhere}
#trq button small{display:block;font-weight:600;font-size:9px;opacity:.8}
body.marena #trq button{font-size:9px;padding:2px}body.marena #trq button small{display:none}`;
  document.head.appendChild(st);
  const shortCost=t=>t.replace(/[^\d+]+/g," ").replace(/\s+/g," ").trim();
  function upd(){
    const cell=document.querySelector(".arow.me .az.trash");let q=document.getElementById("trq");
    const src=document.getElementById("trashplay");const bs=src?[...src.querySelectorAll("[data-trp]")]:[];
    if(!cell||!bs.length||!document.body.classList.contains("arena")){if(q)q.remove();return;}
    if(!q){q=document.createElement("div");q.id="trq";}
    if(q.parentElement!==cell)cell.appendChild(q);
    const mob=document.body.classList.contains("marena");
    const h=bs.map(b=>{const t=b.textContent,m=t.match(/^(.*) \((.*)\)$/);const name=m?m[1]:t,cost=m?shortCost(m[2]):"";
      return `<button data-trp="${b.dataset.trp}" title="Jouer depuis ta défausse : ${t.replace(/"/g,"&quot;")}"><span>${mob?"▶":name}</span>${cost?`<small>▶ jouer · ${cost}</small>`:""}</button>`;}).join("");
    if(q.innerHTML!==h)q.innerHTML=h;
  }
  VIEW.layer("render",{id:"gearpill:63",order:360,file:"legacy/gearpill.js",note:""},_r=>function(){const r=_r.apply(this,arguments);try{if(!(typeof SIM!=="undefined"&&SIM))upd();}catch(e){console.warn(e);}return r;});
})();
