// Plateau plus lisible (téléphone surtout) :
//  1. Unités identiques regroupées : dans une rangée d'au moins 3 unités, les unités identiques (même carte, même état,
//     sans équipement ni bonus différents) n'en montrent qu'une, avec une pastille « ×4 ». Toucher une unité la sélectionne
//     comme d'habitude (elle sort alors du groupe, la suivante reste disponible) ; toucher la pastille déplie le groupe.
//  3. Moins de texte sur téléphone : description du champ masquée (appui long sur le champ pour la lire),
//     doublon « Adversaire : 4 Might » retiré (le total reste au milieu du champ), carte cachée en petite icône dans le coin.
(function(){
  const open=new Set();
  const st=document.createElement("style");st.id="rb-regroupe";st.textContent=`
.unitwrap.rb-dup{display:none!important}
.unit .rb-stackn{position:absolute!important;right:-7px;top:-7px;bottom:auto!important;left:auto!important;z-index:6;min-width:26px;height:26px;padding:0 6px;border-radius:13px;display:grid;place-items:center;
  background:#11131c;border:2px solid var(--gold,#d9b45f);color:var(--gold,#d9b45f);font:800 13px/1 var(--body-font,system-ui),sans-serif;font-style:normal;box-shadow:0 2px 8px rgba(0,0,0,.6);cursor:pointer}
.unit .rb-stackn.open{background:var(--gold,#d9b45f);color:#1d1606}
.unitwrap.rb-stacked>.unit{box-shadow:4px 4px 0 -1px #2a2e3d,8px 8px 0 -2px #20232f}
body.marena .unit .rb-stackn{min-width:40px;height:40px;border-radius:20px;font-size:21px;border-width:3px;right:-10px;top:-10px}
@media (max-width:700px){
  body.arena #bfs .bf .bfeff{display:none!important}
  body.arena #bfs .bf .lane>.sum{display:none!important}
  body.arena #bfs .bf .facedown{position:absolute!important;top:6px;right:6px;z-index:5;width:34px!important;height:46px!important;min-height:0!important;margin:0!important;padding:0!important;
    border-radius:6px!important;overflow:hidden;font-size:0!important;border:1.5px dashed #a78bfa!important;background:#2a1f45!important}
  body.arena #bfs .bf .facedown>span:not(.cardback){display:none!important}
  body.arena #bfs .bf .facedown .cardback{position:absolute;inset:2px;width:auto!important;height:auto!important;margin:0!important;border-radius:4px}
  body.arena #bfs .bf .facedown.mine{border-color:var(--gold,#d9b45f)!important}
  body.arena #bfs .bf .facedown.rhid2{right:44px}
}`;document.head.appendChild(st);

  const sig=u=>JSON.stringify([u.k,u.owner,!!u.ready,!!u.stun,u.dmg||0,u.buff||0,u.emp||0,(u.mods||[]).length,(u.gear||[]).length,
    u.tmp?Object.keys(u.tmp).filter(k=>u.tmp[k]).sort():[],u.assault||0]);
  function stack(){
    if(typeof G==="undefined"||!G||!G.bfs||typeof allUnits!=="function")return;
    const byId=new Map(allUnits().map(u=>[String(u.uid),u]));
    const lanes=[...document.querySelectorAll("#bfs .bf .lane, #pbase, #obase, .az.base .lane")];
    const seenKeys=new Set();
    lanes.forEach((lane,li)=>{
      const wraps=[...lane.children].filter(c=>c.classList&&c.classList.contains("unitwrap"));
      wraps.forEach(w=>{w.classList.remove("rb-dup","rb-stacked");const b=w.querySelector(".rb-stackn");if(b)b.remove();});
      if(wraps.length<3)return;
      const sec=lane.closest("#bfs .bf");const laneKey=(sec?"bf"+[...document.querySelectorAll("#bfs .bf")].indexOf(sec):lane.id||"z"+li)+(lane.classList.contains("op")?"o":"m");
      const groups=new Map();
      wraps.forEach(w=>{const btn=w.querySelector(".unit[data-u]");const u=btn&&byId.get(btn.dataset.u);if(!u||w.querySelector(".ubtn"))return;
        const key=laneKey+"|"+sig(u)+"|"+btn.className;(groups.get(key)||groups.set(key,[]).get(key)).push(w);});
      groups.forEach((list,key)=>{if(list.length<2)return;seenKeys.add(key);
        const first=list[0].querySelector(".unit");const n=list.length,isOpen=open.has(key);
        const badge=document.createElement("i");badge.className="rb-stackn"+(isOpen?" open":"");badge.dataset.stack=key;badge.textContent=isOpen?"▴":"×"+n;
        badge.title=isOpen?"Regrouper":`${n} unités identiques : toucher pour les voir`;first.appendChild(badge);
        if(!isOpen){list[0].classList.add("rb-stacked");list.slice(1).forEach(w=>w.classList.add("rb-dup"));}});
    });
    [...open].forEach(k=>{if(!seenKeys.has(k))open.delete(k);});
  }
  // la pastille déplie / regroupe sans sélectionner l'unité
  const onBadge=e=>{const b=e.target.closest&&e.target.closest("[data-stack]");if(!b)return;e.stopPropagation();
    if(e.type!=="click")return;e.preventDefault();const k=b.dataset.stack;if(open.has(k))open.delete(k);else open.add(k);try{render();}catch(x){stack();}};
  ["click","pointerdown","touchstart","mousedown"].forEach(t=>document.addEventListener(t,onBadge,{capture:true,passive:false}));
  VIEW.layer("render",{id:"regroupe-unites:52",order:960,file:"legacy/regroupe-unites.js",note:"Unités identiques regroupées"},_r=>function(){const r=_r.apply(this,arguments);if((typeof SIM!=="undefined"&&SIM)||(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH))return r;try{stack();}catch(e){}return r;});
})();
