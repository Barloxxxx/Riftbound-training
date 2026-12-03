// =====================================================================
// Rejeu partagé (lien court, code ou fichier) et mode spectateur en direct
// (diffusion des instantanés de la partie via le relais MQTT public)
// =====================================================================
const RB_T="rbtrain-tf/";
const b64u={
  enc:buf=>{let s="";const a=new Uint8Array(buf);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");},
  dec:t=>{t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const s=atob(t);const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
};
async function rbPack(obj){
  const cs=new CompressionStream("deflate-raw");const w=cs.writable.getWriter();w.write(new TextEncoder().encode(JSON.stringify(obj)));w.close();
  return "RB1."+b64u.enc(await new Response(cs.readable).arrayBuffer());
}
async function rbUnpack(code){
  const t=code.trim().replace(/^RB1\./,"");
  const ds=new DecompressionStream("deflate-raw");const w=ds.writable.getWriter();w.write(b64u.dec(t));w.close();
  return JSON.parse(await new Response(ds.readable).text());
}
const rid=(n=8)=>{const a="abcdefghjkmnpqrstuvwxyz23456789";let s="";const r=crypto.getRandomValues(new Uint8Array(n));r.forEach(x=>s+=a[x%a.length]);return s;};
const baseURL=()=>location.href.split("#")[0].split("?")[0];
function copyText(t,btn){
  const done=()=>{if(btn){const o=btn.textContent;btn.textContent="✓ Copié";setTimeout(()=>btn.textContent=o,1500);}};
  const fallback=()=>{const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){toast("Copie impossible : sélectionne le texte et copie-le à la main.");}ta.remove();};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,fallback); else fallback();
}
// ---------- Relais ----------
async function relayConnect(){
  await loadMqtt();
  for(const url of RELAY_URLS){
    const c=await new Promise(res=>{
      let c; try{c=mqtt.connect(url,{clientId:"rbs_"+rid(8),clean:true,connectTimeout:6000,reconnectPeriod:3000});}catch(e){return res(null);}
      const to=setTimeout(()=>{try{c.end(true);}catch(e){}res(null);},7000);
      c.once("connect",()=>{clearTimeout(to);res(c);});
    });
    if(c) return c;
  }
  throw new Error("Aucun relais joignable");
}
function relayGet(topic,ms=7000){
  return new Promise(async(res,rej)=>{
    let c; try{c=await relayConnect();}catch(e){return rej(e);}
    const to=setTimeout(()=>{try{c.end(true);}catch(e){}res(null);},ms);
    c.on("message",(t,p)=>{if(t===topic){clearTimeout(to);const d=p.toString();try{c.end(true);}catch(e){}res(d);}});
    c.subscribe(topic,{qos:1});
  });
}
// ---------- Partager un rejeu ----------
function replayPayload(R){
  let by="Joueur";try{by=profile().name;}catch(e){}
  return {meta:Object.assign({},R.meta,{by:R.meta&&R.meta.by||by}),snaps:R.snaps,flags:R.flags||{}};
}
async function shareReplay(R){
  if(!R||!R.snaps||!R.snaps.length){toast("Rien à partager.");return;}
  let code;try{code=await rbPack(replayPayload(R));}catch(e){toast("Ton navigateur ne sait pas compresser le rejeu.");return;}
  const M=R.meta||{};
  const fname=`rejeu-${(M.pt||"").replace(/[^\w-]+/g,"_")}-vs-${(M.ot||"").replace(/[^\w-]+/g,"_")}.rbrejeu`;
  openModal(`<h2>Partager ce rejeu</h2>
    <p class="sum">${M.pt||"?"} contre ${M.ot||"?"} · ${R.snaps.length} étapes · ${Math.ceil(code.length/1024)} Ko. Ton ami verra la partie coup par coup, avec ${R.snaps[0]&&R.snaps[0].P&&R.snaps[0].P.h&&R.snaps[0].P.h[0]==="back"?"les mains cachées":"les deux mains"} et tes erreurs signalées.</p>
    <h3>1. Lien court</h3><p class="sum">Le rejeu est déposé sur le relais public utilisé pour le jeu en ligne. Pratique, mais il peut disparaître après quelques jours.</p>
    <div class="shrow"><button class="btn primary" id="shshort">Créer le lien</button><input id="shlink" readonly placeholder="…"><button class="btn" id="shlcopy" disabled>Copier</button></div>
    <h3>2. Code complet</h3><p class="sum">Fonctionne toujours : ton ami le colle dans Accueil → « Rejeux ».</p>
    <div class="shrow"><textarea id="shcode" readonly rows="3"></textarea><button class="btn" id="shccopy">Copier le code</button></div>
    <h3>3. Fichier</h3><div class="shrow"><button class="btn" id="shfile">Télécharger ${fname}</button></div>
    <div style="margin-top:12px"><button class="btn" id="shclose">Fermer</button></div>`);
  $("shcode").value=code;
  $("shclose").onclick=()=>closeModal();
  $("shccopy").onclick=e=>copyText(code,e.target);
  $("shfile").onclick=async()=>{
    try{const dl=window.claude&&claude.use?await claude.use("downloads"):null;
      if(dl){await dl.save({filename:fname,data:code});return;}}catch(e){if(e&&e.name!=="AbortError")toast("Téléchargement refusé ou impossible : utilise le code complet.");return;}
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([code],{type:"text/plain"}));a.download=fname;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};
  $("shshort").onclick=async e=>{
    const b=e.target;b.disabled=true;b.textContent="Envoi…";
    try{
      const id=rid(8), c=await relayConnect();
      await new Promise((ok,ko)=>c.publish(RB_T+"rp/"+id,code,{qos:1,retain:true},err=>err?ko(err):ok()));
      try{c.end();}catch(_){}
      const link=baseURL()+"?rejeu="+id; $("shlink").value=link; $("shlcopy").disabled=false; $("shlcopy").onclick=ev=>copyText(link,ev.target);
      b.textContent="✓ Lien créé";
    }catch(err){b.disabled=false;b.textContent="Réessayer";toast("Relais injoignable : utilise le code complet ou le fichier.");}
  };
}
async function openSharedReplay(input){
  let t=(input||"").trim(); if(!t){toast("Colle un lien, un code ou un identifiant de rejeu.");return;}
  try{
    const m=t.match(/[?&]rejeu=([a-z0-9]+)/i); let code=null;
    if(/^RB1\./.test(t)) code=t;
    else{
      const id=m?m[1]:(/^[a-z0-9]{6,12}$/i.test(t)?t:null);
      if(!id){toast("Format non reconnu : colle le lien, l'identifiant ou le code qui commence par RB1.");return;}
      toast("Récupération du rejeu…");
      code=await relayGet(RB_T+"rp/"+id.toLowerCase());
      if(!code){toast("Rejeu introuvable ou expiré : demande le code complet ou le fichier à ton ami.");return;}
    }
    const R=await rbUnpack(code);
    const by=(R.meta&&R.meta.by)||"Joueur";
    R.lab={P:`${by} (${R.meta.pt})`,O:`Adversaire (${R.meta.ot})`}; R.shared=true;
    showReplay(R);
  }catch(e){toast("Ce rejeu est illisible (code incomplet ?).");}
}
// ---------- Diffusion en direct (hôte) ----------
const SPEC={on:false,code:null,client:null,showHand:true,viewers:new Map(),sent:0};
function specMask(sn){
  const c=JSON.parse(JSON.stringify(sn));
  const hide=a=>a.map(()=>"back");
  c.O.h=hide(c.O.h||[]); if(!SPEC.showHand) c.P.h=hide(c.P.h||[]);
  c.bf.forEach(b=>{if(b.h&&!(b.h[0]==="P"&&SPEC.showHand)) b.h=[b.h[0],"back"];});
  if(!SPEC.showHand&&c.t) c.t=c.t.replace(/^Tu pioches .+\.$/,"Tu pioches 1 carte.").replace(/^Tu caches .+? face cachée sur/,"Tu caches une carte face cachée sur").replace(/^Tu renvoies .+? sous ton deck/,"Tu renvoies des cartes sous ton deck");
  return c;
}
function specMeta(){
  let by="Joueur";try{by=profile().name;}catch(e){}
  const M=REPLAY&&REPLAY.meta||{};
  return JSON.stringify({meta:Object.assign({},M,{by}),lab:{P:`${by} (${M.pt||"?"})`,O:M.online?`Son ami (${M.ot||"?"})`:`Bot (${M.ot||"?"})`},showHand:SPEC.showHand,gid:M.date||0});
}
function specPub(sub,payload,retain){if(SPEC.client&&SPEC.on)try{SPEC.client.publish(RB_T+"spec/"+SPEC.code+"/"+sub,payload,{qos:0,retain:!!retain});}catch(e){}}
function specSendSnap(sn){if(!SPEC.on||!sn)return;specPub("s",JSON.stringify(specMask(sn)),true);SPEC.sent++;}
async function startBroadcast(){
  if(SPEC.on){showBroadcast();return;}
  SPEC.code=SPEC.code||rid(6);
  try{SPEC.client=await relayConnect();}catch(e){toast("Relais injoignable : impossible de diffuser pour l'instant.");return;}
  SPEC.on=true; SPEC.viewers.clear();
  const c=SPEC.client;
  c.subscribe(RB_T+"spec/"+SPEC.code+"/w",{qos:0});
  c.on("message",(t,p)=>{
    if(t!==RB_T+"spec/"+SPEC.code+"/w") return;
    let m;try{m=JSON.parse(p.toString());}catch(e){return;}
    if(m.bye){SPEC.viewers.delete(m.id);specBadge();return;}
    const isNew=!SPEC.viewers.has(m.id); SPEC.viewers.set(m.id,{name:m.name,t:Date.now()});
    if(isNew&&m.first&&REPLAY&&REPLAY.snaps.length){ // envoie l'historique de la partie au nouveau spectateur
      const all=REPLAY.snaps.map(specMask);
      for(let i=0;i<all.length;i+=60) specPub("h/"+m.id,JSON.stringify({i,n:all.length,s:all.slice(i,i+60)}),false);
      toast(`${m.name||"Quelqu'un"} regarde ta partie.`);
    }
    specBadge();
  });
  specPub("m",specMeta(),true);
  if(REPLAY&&REPLAY.snaps.length) specSendSnap(REPLAY.snaps[REPLAY.snaps.length-1]);
  SPEC.tick=setInterval(()=>{const now=Date.now();for(const [k,v] of SPEC.viewers) if(now-v.t>60000) SPEC.viewers.delete(k);specBadge();},15000);
  specBadge(); showBroadcast();
}
function stopBroadcast(){
  if(!SPEC.on) return;
  specPub("s","",true); specPub("m",JSON.stringify({ended:true}),true);
  SPEC.on=false; clearInterval(SPEC.tick);
  setTimeout(()=>{try{SPEC.client&&SPEC.client.end();}catch(e){}SPEC.client=null;},400);
  specBadge(); toast("Diffusion arrêtée.");
}
function showBroadcast(){
  const link=SPEC.code?baseURL()+"?regarder="+SPEC.code:"";
  openModal(`<h2>Diffuser ma partie</h2>
    <p class="sum">Tes amis peuvent regarder ta partie en direct, coup par coup, sans pouvoir jouer. La main de ton adversaire n'est jamais montrée.</p>
    <label class="shchk"><input type="checkbox" id="spechand" ${SPEC.showHand?"checked":""}> Montrer ma main aux spectateurs</label>
    ${SPEC.on?`<div class="shrow"><input readonly id="speclink" value="${link}"><button class="btn" id="speccopy">Copier le lien</button></div>
      <p class="sum">Ou donne le code <b style="font-size:18px;letter-spacing:.1em">${SPEC.code}</b> (Accueil → « Rejeux et spectateur »).</p>
      <p>${SPEC.viewers.size} spectateur(s)${SPEC.viewers.size?" : "+[...SPEC.viewers.values()].map(v=>esc(v.name||"?")).join(", "):""}</p>
      <div class="shrow"><button class="btn" id="specstop">Arrêter la diffusion</button><button class="btn primary" id="specok">Retour à la partie</button></div>`
     :`<div class="shrow"><button class="btn primary" id="specgo">Démarrer la diffusion</button><button class="btn" id="specok">Annuler</button></div>`}`);
  const hc=$("spechand"); hc.onchange=()=>{SPEC.showHand=hc.checked;if(SPEC.on){specPub("m",specMeta(),true);if(REPLAY&&REPLAY.snaps.length)specSendSnap(REPLAY.snaps[REPLAY.snaps.length-1]);}};
  $("specok").onclick=()=>closeModal();
  if($("specgo")) $("specgo").onclick=()=>{SPEC.showHand=hc.checked;startBroadcast();};
  if($("specstop")) $("specstop").onclick=()=>{stopBroadcast();closeModal();};
  if($("speccopy")) $("speccopy").onclick=e=>copyText(link,e.target);
}
function specBadge(){
  let b=$("specbadge");
  if(!SPEC.on){if(b)b.remove();return;}
  if(!b){b=document.createElement("button");b.id="specbadge";b.className="btn";b.onclick=showBroadcast;document.body.appendChild(b);}
  b.textContent=`En direct · ${SPEC.code} · ${SPEC.viewers.size}`;
}
// branchements : chaque instantané du rejeu part aux spectateurs

VIEW.layer("rpSnap",{id:"share:173",order:10,file:"legacy/share.js",note:""},_rpSnapSP=>function(){const r=_rpSnapSP.apply(this,arguments);try{if(SPEC.on&&REPLAY&&!(typeof SIM!=="undefined"&&SIM)&&!(typeof EXP_DEPTH!=="undefined"&&EXP_DEPTH))specSendSnap(REPLAY.snaps[REPLAY.snaps.length-1]);}catch(e){}return r;});

VIEW.layer("rpNew",{id:"share:175",order:10,file:"legacy/share.js",note:""},_rpNewSP=>function(){const r=_rpNewSP.apply(this,arguments);try{if(SPEC.on&&!(typeof SIM!=="undefined"&&SIM))specPub("m",specMeta(),true);}catch(e){}return r;});
// ---------- Regarder (spectateur) ----------
const WATCH={c:null,code:null,R:null,id:rid(8),beat:null};
async function watchGame(code){
  code=(code||"").trim().toLowerCase().replace(/.*[?&]regarder=/,"").replace(/[^a-z0-9]/g,"");
  if(!code){toast("Entre le code de diffusion de ton ami.");return;}
  stopWatching(true);
  toast("Connexion à la partie de ton ami…");
  let c;try{c=await relayConnect();}catch(e){toast("Relais injoignable : réessaie dans un instant.");return;}
  WATCH.c=c; WATCH.code=code;
  let name="Spectateur";try{name=profile().name;}catch(e){}
  const T=RB_T+"spec/"+code+"/";
  const R={meta:{pt:"?",ot:"?"},snaps:[],flags:{},live:true,lab:{P:"Joueur",O:"Adversaire"},showHand:true};
  WATCH.R=R; let shown=false; let gid=null; let gotHist=false; let timer=null;
  const refresh=()=>{
    if(!R.snaps.length) return;
    if(!shown){shown=true;showReplay(R,R.snaps.length-1);return;}
    if(R.onUpdate&&R.onUpdate()===false){ // la visionneuse a été fermée
      stopWatching(); }
  };
  c.on("message",(t,p)=>{
    const d=p.toString();
    if(t===T+"m"){
      if(!d){return;} let m;try{m=JSON.parse(d);}catch(e){return;}
      if(m.ended){toast("La diffusion est terminée.");R.meta.ended=true;refresh();return;}
      if(gid!=null&&m.gid!==gid){R.snaps.length=0;gotHist=false;} // nouvelle partie
      gid=m.gid; Object.assign(R.meta,m.meta); R.lab=m.lab; R.showHand=m.showHand;
      refresh();
    } else if(t===T+"s"){
      if(!d) return; let s;try{s=JSON.parse(d);}catch(e){return;}
      const last=R.snaps[R.snaps.length-1];
      if(last&&last.L===s.L&&last.t===s.t) return;
      R.snaps.push(s); refresh();
    } else if(t===T+"h/"+WATCH.id){
      let h;try{h=JSON.parse(d);}catch(e){return;}
      if(gotHist&&h.i===0) return;
      WATCH.hist=WATCH.hist||[]; WATCH.hist[h.i/60]=h.s;
      if(WATCH.hist.filter(Boolean).length*60>=h.n||WATCH.hist.flat().length>=h.n){
        const hist=WATCH.hist.flat(); WATCH.hist=null; gotHist=true;
        const lastL=hist.length?hist[hist.length-1].L:-1;
        const tail=R.snaps.filter(x=>x.L>lastL);
        R.snaps.length=0; R.snaps.push(...hist,...tail);
        refresh();
      }
    }
  });
  c.subscribe([T+"m",T+"s",T+"h/"+WATCH.id],{qos:0});
  const hello=first=>{try{c.publish(T+"w",JSON.stringify({id:WATCH.id,name,first:!!first}),{qos:0});}catch(e){}};
  setTimeout(()=>hello(true),600);
  WATCH.beat=setInterval(()=>hello(false),20000);
  timer=setTimeout(()=>{if(!R.snaps.length){toast("Aucune partie diffusée avec ce code pour l'instant (vérifie le code, ou attends que ton ami lance la diffusion).");}},8000);
}
function stopWatching(silent){
  if(!WATCH.c) return;
  try{WATCH.c.publish(RB_T+"spec/"+WATCH.code+"/w",JSON.stringify({id:WATCH.id,bye:true}),{qos:0});}catch(e){}
  clearInterval(WATCH.beat); const c=WATCH.c; WATCH.c=null;
  setTimeout(()=>{try{c.end();}catch(e){}},300);
  if(!silent) toast("Tu as quitté le mode spectateur.");
}
// ---------- Visionneuse : bandeau direct + bouton Partager ----------
window.rvHook=(R,i,S)=>{
  const top=document.querySelector(".rvtop"); if(!top) return;
  const h2=top.querySelector("h2");
  if(R.live){
    R._follow=i>=S.length-1;
    if(h2) h2.innerHTML=`<span class="livedot">●</span> ${R.meta.ended?"Diffusion terminée":"En direct"} : ${esc(R.lab.P)} contre ${esc(R.lab.O)}`;
    if(!$("rvfollow")){const b=document.createElement("span");b.id="rvfollow";b.className="sum";b.textContent=i>=S.length-1?"Tu suis le direct.":"❚❚ Tu revois un moment passé — ▶▶ pour revenir au direct.";top.appendChild(b);}
    const note=[...document.querySelectorAll(".rvside2 .sum")].pop(); if(note) note.textContent=R.showHand?`Tu vois la main de ${R.lab.P}, pas celle de son adversaire.`:"Les mains sont cachées pendant le direct.";
    const cl=$("rvclose"); if(cl&&!cl.dataset.w){cl.dataset.w=1;cl.textContent="Quitter le direct";const o=cl.onclick;cl.onclick=()=>{stopWatching();o&&o();};}
  } else {
    if(R.shared&&h2) h2.textContent=`Rejeu partagé : ${R.lab.P} contre ${R.lab.O}`;
    if(!$("rvshare")){const b=document.createElement("button");b.className="btn";b.id="rvshare";b.textContent="Partager";b.onclick=()=>shareReplay(R);const cl=$("rvclose");cl?cl.before(b):top.appendChild(b);}
    if(R.shared){const note=[...document.querySelectorAll(".rvside2 .sum")].pop();if(note)note.textContent=`« ${R.lab.P} » est le joueur qui a partagé ce rejeu. ✗ grosse erreur · à améliorer · conseil.`;}
  }
};
// ---------- Accueil, barre du haut, fin de partie ----------
function showShareHub(){
  openModal(`<h2>Rejeux</h2>
    <h3>Ouvrir un rejeu partagé</h3><p class="sum">Colle le lien court, ou le code complet (il commence par RB1.), ou ouvre le fichier .rbrejeu.</p>
    <div class="shrow"><textarea id="hrcode" rows="3" placeholder="https://…?rejeu=…  ou  RB1.…"></textarea></div>
    <div class="shrow"><button class="btn primary" id="hrgo">Ouvrir le rejeu</button><label class="btn">Ouvrir un fichier<input type="file" id="hrfile" accept=".rbrejeu,.txt" hidden></label></div>
    ${(REPLAY&&REPLAY.snaps&&REPLAY.snaps.length)||rpLoadLast()?`<h3>Partager ma dernière partie</h3><div class="shrow"><button class="btn" id="hrmine">Partager le rejeu de ma dernière partie</button></div>`:""}
    <div style="margin-top:12px"><button class="btn" id="hrclose">Fermer</button></div>`);
  $("hrclose").onclick=()=>closeModal();
  $("hrgo").onclick=()=>{const v=$("hrcode").value;closeModal();openSharedReplay(v);};
  $("hrfile").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{closeModal();openSharedReplay(t);});};
  if($("hrmine")) $("hrmine").onclick=()=>{const R=REPLAY&&REPLAY.saved?REPLAY:(rpLoadLast()||REPLAY);shareReplay(R);};
}
if(typeof drawHome==="function"){VIEW.layer("drawHome",{id:"share:263",order:30,file:"legacy/share.js",note:""},_dhSH=>function(){const r=_dhSH.apply(this,arguments);try{
  const grid=document.querySelector("#home .hgrid");
  if(grid&&!$("hshare")){const b=document.createElement("button");b.className="hcardx";b.id="hshare";b.innerHTML=`${hico("share")}<b>Rejeux</b><span>Ouvre un rejeu qu'on t'a envoyé, ou partage celui de ta dernière partie.</span>`;b.onclick=showShareHub;const ref=$("hdeck");ref?ref.before(b):grid.appendChild(b);}
}catch(e){}return r;});}
(function(){
  const s=document.createElement("style");
  s.textContent=`.shrow{display:flex;gap:6px;align-items:stretch;flex-wrap:wrap;margin:6px 0}.shrow input,.shrow textarea{flex:1;min-width:180px;background:var(--panel2);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:7px 9px;font:inherit;font-size:13px}
.shrow textarea{width:100%;resize:vertical;font-family:ui-monospace,monospace;font-size:11px}
.shchk{display:flex;gap:8px;align-items:center;margin:8px 0}
#specbadge{position:fixed;left:12px;bottom:12px;z-index:31;border-color:#d05050;background:#2a1620}
@media (max-width:700px){#specbadge{bottom:76px;left:6px;font-size:12px;padding:5px 8px}}
.livedot{color:#ff4b4b;animation:livep 1.2s infinite}@keyframes livep{50%{opacity:.3}}
body.athome #specbadge{display:none}`;
  document.head.appendChild(s);
  // bouton « Diffuser » dans la barre du haut
  const add=()=>{const nav=$("gnav");if(!nav||$("specbtn"))return;const b=document.createElement("button");b.className="btn";b.id="specbtn";b.textContent="Diffuser";b.onclick=()=>{if(!G||!REPLAY){toast("Lance d'abord une partie.");return;}SPEC.on?showBroadcast():showBroadcast();};nav.appendChild(b);};
  // (bouton « Diffuser » retiré : la diffusion en direct n'était pas utilisable)
  // fin de partie : bouton partager à côté de « Revoir la partie »
  
  VIEW.layer("render",{id:"share:282",order:200,file:"legacy/share.js",note:""},_renderSH=>function(){const r=_renderSH.apply(this,arguments);try{const rb=$("rvbtn");if(rb&&!$("rvshbtn")){const b=document.createElement("button");b.className="btn";b.id="rvshbtn";b.textContent="Partager le rejeu";b.style.margin="0 0 8px 8px";b.onclick=()=>shareReplay(REPLAY);rb.after(b);}}catch(e){}return r;});
  // liens ?rejeu= et ?regarder=
  const q=new URLSearchParams(location.search);
  if(q.get("rejeu")) setTimeout(()=>openSharedReplay(q.get("rejeu")),400);

})();
