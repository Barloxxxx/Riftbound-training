// =====================================================================
// Panneau « Chaîne » : pendant un combat ou un showdown, la liste dans l'ordre des cartes jouées
// par chaque camp (sorts, Ambush, carte cachée…), avec qui doit agir maintenant.
// Le moteur résout chaque carte dès qu'elle est jouée : le panneau montre donc l'historique
// de la fenêtre de réaction en cours, pas une pile en attente.
// Affiché dans le panneau de combat (ordinateur) ; masqué sur téléphone (place trop réduite).
// =====================================================================
(function(){
  const PLAY=/^(Tu joues|Tu lances|L'adversaire joue|L'adversaire lance) /;
  let names=null;
  const byName=()=>{ if(names) return names;
    names=Object.keys(C).map(k=>[String(C[k].name||""),k]).filter(x=>x[0].length>1).sort((a,b)=>b[0].length-a[0].length);
    return names; };
  const strip=s=>String(s||"").replace(/<[^>]*>/g,"").trim();
  const escH=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

  function plays(cb){
    const n=G.log.length-(cb._chainStart||0); if(n<=0) return [];
    const out=[];
    G.log.slice(0,n).reverse().forEach(e=>{
      const t=strip(e.t); const m=t.match(PLAY); if(!m) return;
      const rest=t.slice(m[0].length);
      const hit=byName().find(([n])=>rest.startsWith(n));
      out.push({me:m[1].startsWith("Tu"),k:hit?hit[1]:null,name:hit?hit[0]:rest.split(/[ .(]/).slice(0,4).join(" ")});
    });
    return out;
  }

  function draw(){
    const box=document.getElementById("combatbox"); if(!box) return;
    const cb=typeof G!=="undefined"&&G&&G.combat;
    if(!cb||box.style.display==="none"){ return; }
    if(cb._chainStart==null) cb._chainStart=G.log.length;
    const list=plays(cb);
    const who=G.busy?(typeof NET!=="undefined"&&NET.on?"Action en cours…":"Le bot réfléchit…"):(G.prio==="O"?"À l'adversaire de répondre":"À toi : réagis ou passe la main");
    const items=list.length?list.map((p,i)=>{
      const img=p.k&&typeof cardImg==="function"?cardImg(p.k):"";
      return `<li class="${p.me?"me":"op"}"><span class="n">#${i+1}</span>${img?`<img src="${escH(img)}" alt="" loading="lazy">`:""}<span class="t"><b>${escH(p.name)}</b><small>${p.me?"Toi":"Adversaire"} · résolu</small></span></li>`;}).join("")
      :`<li class="empty">Aucune carte jouée pour l'instant.</li>`;
    const old=box.querySelector(".rbchain"); if(old) old.remove();
    const d=document.createElement("div"); d.className="rbchain";
    d.innerHTML=`<div class="hd"><span>⛓ Chaîne</span><em>${list.length}</em></div><ol>${items}</ol><div class="who">${who}</div>`;
    const btn=box.querySelector("#resolve"); btn?box.insertBefore(d,btn):box.appendChild(d);
    const ol=d.querySelector("ol"); ol.scrollTop=ol.scrollHeight;
  }

  VIEW.layer("render",{id:"chain_panel:1",order:245,file:"legacy/chain_panel.js",note:"panneau Chaîne pendant les combats"},_r=>function(){const r=_r.apply(this,arguments);try{draw();}catch(e){console.warn("chain_panel",e);}return r;});

  const st=document.createElement("style");
  st.textContent=`
.rbchain{margin:8px 0;border:1px solid #3a3c50;border-radius:10px;background:rgba(0,0,0,.25);padding:6px 8px}
.rbchain .hd{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a9a6b5;margin-bottom:4px}
.rbchain .hd em{font-style:normal;background:#3a3c50;color:var(--ink,#eee);border-radius:9px;padding:0 7px;font-size:11px}
.rbchain ol{list-style:none;margin:0;padding:0;max-height:180px;overflow:auto;display:flex;flex-direction:column;gap:4px}
.rbchain li{display:flex;align-items:center;gap:6px;padding:3px 5px;border-radius:7px;border-left:3px solid #6a6f8a;background:rgba(255,255,255,.04)}
.rbchain li.me{border-left-color:#4fbf7f}.rbchain li.op{border-left-color:#e0645a}
.rbchain li.empty{border:0;background:none;color:#8d8a99;font-size:12px;font-style:italic}
.rbchain .n{font-size:11px;color:#a9a6b5;min-width:18px}
.rbchain img{width:26px;height:36px;object-fit:cover;border-radius:3px;flex:none}
.rbchain .t{display:flex;flex-direction:column;min-width:0;line-height:1.15}
.rbchain .t b{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rbchain .t small{font-size:10.5px;color:#a9a6b5}
.rbchain .who{margin-top:5px;font-size:12px;color:var(--gold,#e2b75a)}
@media (max-width:700px){.rbchain{display:none}}
`;
  document.head.appendChild(st);
})();
