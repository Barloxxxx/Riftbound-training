
// =====================================================================
// Visuels des cartes (images officielles hébergées par Riot, chargées à la volée).
// Si une image ne charge pas, la carte reste affichée en texte.
// =====================================================================
const IMG_BASE="https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/";
const IMG={
  cleave:"95d476a1e88ff547fb846149619177bc7e3cea9f-744x1039.png",
  darius:"bf7a4900fd2296972c1305a4707c23860bb0522e-744x1039.png",
  mundo:"cf51fe8bedf5139e8cc1fc062969949ea7b121f0-744x1039.png",
  star:"9cf2d2e59e1bf839cdf5c2a77e95f5d1e871788f-744x1039.png",
  hextech:"1e7d12693822c38377ddc8f15db23e2f9b6d560a-744x1039.png",
  kaisa:"3d942c02ad4e96a36dba14d663c5105bb6614500-744x1039.png",
  yordle:"62e22370dac35c18de21efbfce9c86ca821e9105-744x1039.png",
  hopeful:"c3bb6f4cb58feeb50e396d12ec9865c5434025af-744x1039.png",
  poro:"d541bf3bcb5aa3ad0d48d87f5753569b72ac426f-744x1039.png",
  raven:"b98b1ff793b6eb263957258742cc83d50fda6537-744x1039.png",
  retreat:"71ecf6c06d3110a81ac0f01c726c06921f479a13-744x1039.png",
  smoke:"06c34457afd09b828ee0b2862ed51eb31004d888-744x1039.png",
  sprite:"65c06528f88de1ac207b382d4830ccfdd08a2d12-744x1039.png",
  stupefy:"837a5976192bbf8bdb4086429802167548ecc119-744x1039.png",
  watcher:"b20e5644c33924a58e0497dd9f7db19723147003-744x1039.png",
  seeker:"5b64b63c6be58ff3c33c7fb3c2dcb168d64e287e-744x1039.png",
  sentry:"d84da2c62b1e218a0a74b227c49ce8a953918ebd-744x1039.png",
  vexA:"7f13b0216c5d805400bb64cf26cd119acfc6c5ca-744x1039.png",
  paws:"79d9b6583ed8e7d5a1486f1c15b66b19fb7f69a5-744x1039.png",
  stranger:"d112a706fe957e5cea58ea1e4366ac02e3ba292b-744x1039.png",
  eve:"1cea41a2b9c3de59a1c95ceacc59950be1d01907-744x1039.png",
  crab:"8c9a251b2deb21716fba0ac83c6aac96563fa19d-744x1039.png",
  tide:"bad355dba8b32d1fba33dc3924cad6a34b61b5af-744x1039.png",
  tornado:"f9b2ffecc997670713bffd3168e5578b5fb7a014-744x1039.png",
  blitz:"654dcc4aef0a0b5a0c6e928d7aae397a52c3ab17-744x1039.png",
  irelia:"45d83debda443f1bf88e1cf7123eb8b844143124-744x1039.png",
  heron:"b1ce87efc9a1a7e2438c53e034a7f92caaa67ed6-744x1039.png",
  boots:"a8a8e977f7427227adac69b5d2db07f643d0df09-744x1039.png",
  edge:"b3e385162bf3566618bb58b7a866eef846beefba-744x1039.png",
  defy:"4989bfcc4bd7be77051f0c2c349a981ba9c273e0-744x1039.png",
  disc:"8b9613970b505e3ad6abe2d51d091778314a7d48-744x1039.png",
  rebuke:"c8e1ad72e9d562f9267c1512f29e9c04dc5cc15f-744x1039.png",
  switch:"a4338f495feff5eee46d5349b5fded5e35e76176-744x1039.png",
  star2:"0bfa45e6e86dfc256de0163f96273b761e9592fb-744x1039.png",
  backoff:"a0e7f7fa55ae618f94fe48920f92406ddd7e3512-744x1039.png",
  azirS:"088970936fc800bd2c4b36636734e16c83e1c8f9-744x1039.png",
  captain:"914ced10400826a878ed5cf7294207a4e7b542b1-744x1039.png",
  kennen:"446ff54c091b07627f826952f45ee40e9976d040-744x1039.png",
  vi:"51610bbdecd77b15f58b9a968611e536ebdf445e-744x1039.png",
  doran:"49a24d4c6d770ed233c4a69bf8d87385bfc997d8-744x1039.png",
  eye:"fc3e26e0e4ff94de360f1163c41641daf81c1900-744x1039.png",
  brutal:"3a0de7eec3de501f79f33c09b43c7fe42721d10d-744x1039.png",
  hammer:"524fedb9116db0eb62380c03e0853c342c53daeb-744x1039.png",
  bfsword:"97cd20e414c7282abb18cf7691eb1a5a2435af90-744x1039.png",
  prep:"9422caf2fcd4cfb346cf0dce48245ef13a77180f-744x1039.png",
  deathgrip:"695304200c6fd3b287bd319ac564d31936b23d66-744x1039.png",
  blade:"0437ab8a0b67f43ef5483a103bbae9e57fd05822-744x1039.png",
  guards:"1dc4fef81d018c6cf14f0344b51ebcdec968aab9-744x1039.png",
  arise:"346f4698fea2878dde88470c1793047140c981e3-744x1039.png",
  rengarTH:"1f16f5b1f980106057606a2faa3cce64fa4850e7-744x1039.png",
  dsentry:"b491c050b8505c52000c5ad7bb5a0b7855fa4ad1-744x1039.png",
  inferna:"5db9d66fc22887e8686a13ffdfe480106cbd3b35-744x1039.png",
  faefolk:"6834e4b00a22dd6d7476d36884b43cf59b60c611-744x1039.png",
  rookie:"ec19eeaee85c7e5669387a3f6ccb7718f5a0f570-744x1039.png",
  grim:"af548bbfc856e306c5feefb34eb6bd9a4e442904-744x1039.png",
  kinkou:"358c56479ff4a02df622827092265fe4e8373fc2-744x1039.png",
  nidalee:"0e51e39dfe4f922b2c8c9bff785d170350e9b803-744x1039.png",
  pyke:"e0ce05148d7368070bcc8c0a43f66ece0834653a-744x1039.png",
  punch:"d124efad90ff61d4ac29ee69fe71e48a7cd6ece2-744x1039.png",
  sabotage:"70f186b85fd224ee23dcf64957f0fab835d28040-744x1039.png",
  challenge:"f5c1aeaee373c481b7ea2a638cd6f9e815ac105d-744x1039.png",
  thrill:"2753c2b3ea4fd55e5225a4451a29736b5c3434a8-744x1039.png",
  recruit:"7c3362dc6e6e6fb724ef31b061a44d2976f5b01f-744x1039.png",
  spriteTok:"055892752559d2d3d32e76f491a7a0b540e1a669-744x1039.png"
};
const LEGEND_IMG={kaisa:"a576472c7bb00f475882ac814e1d8f9be233b402-744x1040.png",vex:"653e9b8fc4989bba59aa7ade4e0c33ffd5596e5a-744x1039.png",azir:"0472274c49f6540858758ebf9bd2f107a601541a-744x1039.png",rengar:"b3d3085f62aee993b9f5b80d4659a88439da83be-744x1039.png"};
const BF_IMG={bandle:"538f93a34006c4afaddb890cbc75b4db222f1783-1038x744.png",targon:"6ff1b34ad231645910f670496e1662de0b545a44-1038x744.png",voidgate:"14a52a367fd41fd84745e050e62d1f281f733467-1038x744.png",zaun:"458ee40086c77b43b98c2decbaf33a4aa2359bb9-1038x744.png",startipped:"05adde1d8ab40e2a2f832a89ac5c9174ee78796f-1038x744.png",fortified:"45363bbd907f4f3717868cb04b3cfed814b3bb32-1038x744.png",warcamp:"3788cf718e716e35a7fa20ec1dc56991644e6484-1038x744.png",hall:"3b6438877bd2bd95e7a3a8921ddf6bca26d3fd95-1039x744.png",seat:"8b9db30f8eedd5e5463a0fceaeaf90069bce39ae-1039x744.png"};
const imgURL=f=>f?(f.startsWith("http")||f.startsWith("data:")||f.startsWith("./")?f:IMG_BASE+f):null;
const cardImg=k=>imgURL(IMG[k]);
const IMG_FAIL=new Set();
function imgFailed(el){const src=el.getAttribute("src")||"";const base=src.replace(/[?&]rbr=\d+$/,"");const n=+(el.dataset.rt||0);
  // réseau lent ou coupé : on réessaie 3 fois avant d'abandonner (et on réessaiera plus tard)
  if(n<3){el.dataset.rt=n+1;setTimeout(()=>{if(el.isConnected)el.src=base+(base.includes("?")?"&":"?")+"rbr="+(n+1);},[800,2500,6000][n]);return;}
  IMG_FAIL.add(base);setTimeout(()=>IMG_FAIL.delete(base),45000);const host=el.closest(".img");if(host)host.classList.remove("img");el.remove();}
// Vignette allégée : le serveur d'images de Riot redimensionne et convertit en WebP (ex. 936 Ko → 7 Ko à 200 px de large).
// La pleine résolution reste utilisée pour le zoom (data-zoom).
const imgThumb=(u,w)=>u&&/^https:\/\/cmsassets\.rgpub\.io\//.test(u)&&!u.includes("?")?`${u}?w=${w}&fm=webp`:u;
const imgTag=(u,cls)=>u&&!IMG_FAIL.has(u)?`<img class="${cls}" src="${u}" alt="" decoding="async" onerror="imgFailed(this)">`:"";

(function(){
  
  VIEW.layer("cardHTML",{id:"images:86",order:10,file:"legacy/images.js",note:""},_cardHTML=>function(k,attrs,cls){
    const u=cardImg(k); let h=_cardHTML(k,attrs,cls);
    if(!u||IMG_FAIL.has(u)) return h;
    const c=C[k], cost=G?costOf(k,"P"):{e:c.e,p:c.p}, changed=cost.e!==c.e||powerCount(cost.p)!==powerCount(c.p);
    return h.replace('<button class="hcard ','<button aria-label="'+c.name.replace(/"/g,"")+'" data-zoom="'+u+'" class="hcard img '+(changed?"costchg ":"")).replace(/<span class="cost">/,imgTag(u,"art")+'<span class="cost">');
  });
  
  VIEW.layer("unitHTML",{id:"images:93",order:10,file:"legacy/images.js",note:""},_unitHTML=>function(u){
    const url=cardImg(u.k); const h=_unitHTML(u);
    if(!url||IMG_FAIL.has(url)) return h;
    return h.replace('<button class="unit ','<button data-zoom="'+url+'" class="unit img ').replace('<span class="n">',imgTag(url,"art")+'<span class="n">');
  });
  
  VIEW.layer("legendCard",{id:"images:99",order:10,file:"legacy/images.js",note:""},_legendCard=>function(s){
    const D=DECKS[G[s].deckKey], url=imgURL(LEGEND_IMG[D.legend]); const h=_legendCard(s);
    if(!url||IMG_FAIL.has(url)) return h;
    return h.replace('<div class="lcard ','<div data-zoom="'+url+'" class="lcard img ').replace('<b>',imgTag(url,"art")+'<b>');
  });
  
  VIEW.layer("render",{id:"images:105",order:20,file:"legacy/images.js",note:""},_render=>function(){
    _render(); if(!G) return;
    document.querySelectorAll("#gearfree .gchip").forEach((el,i)=>{const u=cardImg(G.P.gearFree[i]);if(u&&!IMG_FAIL.has(u))el.dataset.zoom=u;});
    const oc=G.O.champ&&cardImg(G.O.champ), ocEl=document.querySelector("#oplegend .lcard.op:not(.img):last-child");
    if(oc&&!IMG_FAIL.has(oc)&&ocEl&&!ocEl.querySelector(".art")){ocEl.classList.add("img");ocEl.dataset.zoom=oc;ocEl.insertAdjacentHTML("afterbegin",imgTag(oc,"art"));}
    document.querySelectorAll("#bfs .bf").forEach((sec,i)=>{const bf=G.bfs[i];const url=bf&&imgURL(BF_IMG[bf.key]);
      if(url&&!IMG_FAIL.has(url)&&!sec.querySelector(".bfart")){sec.insertAdjacentHTML("afterbegin",`<div class="bfart" data-zoom="${url}" data-wide="1">${imgTag(url,"")}</div>`);}});
  });
  // Aperçu en grand au survol
  const z=document.createElement("div");z.id="cardzoom";z.innerHTML="<img alt=''><div class='zt'></div>";document.body.appendChild(z);
  let ZMAP=null;
  // Mots-clés de la carte expliqués sous la grande image (repris du Guide des termes).
  // On n'explique pas un mot-clé déjà suivi de son explication entre parenthèses sur la carte.
  let ZKW=null;
  const zkw=(text,esc2)=>{
    if(!text||typeof GUIDE==="undefined") return "";
    if(!ZKW) ZKW=GUIDE.filter(g=>g[0]!=="Bases"&&g[1]!=="Équipement"&&g[1]!=="Sort normal").map(g=>{
      const t=g[1].replace(/[.*+?^${}()|[\]\\]/g,m=>"\\"+m);
      return {name:g[1],ex:g[3],re:new RegExp("(^|[^\\p{L}])"+t+"(?![\\p{L}])( \\d+)?( \\()?","giu")};});
    const out=[];
    for(const k of ZKW){k.re.lastIndex=0;let m,zneed=false;const tx=text.replace(/\([^)]*\)/g,"(…)");while((m=k.re.exec(tx))){if(!m[3]){zneed=true;break;}}if(zneed)out.push(k);if(out.length>=4)break;}
    return out.length?`<div class="zk">${out.map(k=>`<div><b>${esc2(k.name)}</b> : ${esc2(k.ex)}</div>`).join("")}</div>`:"";
  };
  const zinfo=u=>{
    if(!ZMAP){ZMAP={};for(const [k,v] of Object.entries(IMG))ZMAP[imgURL(v)]=["c",k];for(const [k,v] of Object.entries(LEGEND_IMG))ZMAP[imgURL(v)]=["l",k];for(const [k,v] of Object.entries(BF_IMG))ZMAP[imgURL(v)]=["b",k];}
    const m=ZMAP[u]; if(!m) return "";
    const esc2=t=>String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
    if(m[0]==="c"){const c=C[m[1]];if(!c)return "";
      const T=(x,y)=>typeof tl==="function"?tl(x,y):x;
      const ty=c.type==="unit"?`${T("Unité","Unit")}${c.might!=null?` · ${c.might} Might`:""}`:c.type==="gear"?T("Équipement","Gear"):c.type==="spell"?`${T("Sort","Spell")}${c.speed==="reaction"||c.speed==="counter"?T(" · Réaction"," · Reaction"):c.speed==="action"?" · Action":""}`:"";
      const pw=c.p?Object.entries(c.p).map(([d,n])=>T(`${n} rune${n>1?"s":""} ${d==="A"?"au choix":(DOMLABEL[d]||d)} à recycler`,`${n} ${d==="A"?"any":(DOMLABEL[d]||d)} rune${n>1?"s":""} to recycle`)).join(" + "):"";
      return `<b>${esc2(nm(m[1]))}</b><small>${ty}${c.e!=null?` · ${c.e} ${T("énergie","energy")}`:""}${pw?" + "+pw:""}</small><p>${esc2(c.text||"Pas d'effet particulier.")}</p>${zkw(c.text,esc2)}`;}
    if(m[0]==="l"){const L=LEGS[m[1]];return L?`<b>${esc2(L.name)}</b><small>Légende · ${(L.doms||[]).map(d=>DOMLABEL[d]).join(" / ")}</small><p>${esc2(L.text||"")}</p>${zkw(L.text,esc2)}`:"";}
    const B=BFS[m[1]];return B?`<b>${esc2(B.name)}</b><small>Champ de bataille</small><p>${esc2(B.eff||B.text||"")}</p>`:"";
  };
  let cur=null,bfT=0;
  // carte sous la souris ; n'importe où sur un champ de bataille (hors unité ou bouton) : la carte du champ, en petit
  const zoomEl=t=>{if(!t||!t.closest)return null;const el=t.closest("[data-zoom]");if(el)return el;
    const bf=t.closest("#bfs .bf");return bf&&!t.closest("button,.unit,.gchip")?bf.querySelector(".bfart[data-zoom]"):null;};
  document.addEventListener("mouseover",e=>{
    const el=zoomEl(e.target);
    if(!el||!matchMedia("(hover:hover)").matches){if(!el&&cur){z.classList.remove("show");cur=null;}return;}
    if(el===cur) return; clearTimeout(bfT); z.classList.remove("petit"); cur=el; const u=el.dataset.zoom; if(IMG_FAIL.has(u)) return;
    if(el.title){el.dataset.ztitle=el.title;el.removeAttribute("title");}
    // l'image précédente ne reste pas affichée pendant le chargement de la nouvelle (sinon on voit la carte voisine)
    const im=z.querySelector("img"); if(im.getAttribute("src")!==u){im.style.visibility="hidden";im.onload=()=>{if(cur===el)im.style.visibility="";};im.src=u;if(im.complete)im.style.visibility="";} z.classList.toggle("wide",!!el.dataset.wide);
    const zt=z.querySelector(".zt"), info=zinfo(u); zt.innerHTML=info; zt.style.display=info?"":"none";
    const sec=el.classList.contains("bfart")&&el.closest("#bfs .bf");
    if(sec){ // petit aperçu à côté de la souris, sans déborder sur l'autre champ, après un court arrêt ; jamais pendant un glisser
      z.classList.remove("show");el.dataset.zturn=typeof G!=="undefined"&&G?G.active:"";const at=[e.clientX,e.clientY];
      bfT=setTimeout(()=>{if(cur!==el||document.body.classList.contains("dragging"))return;
        const [mx,my]=MXY||at,b=sec.getBoundingClientRect(),W=Math.min(230,b.width-16);z.style.width="";z.classList.add("petit");
        const H=W*744/1038+(info?zt.offsetHeight+6:0);let X=mx+22;if(X+W>b.right-8)X=mx-W-22;
        z.style.left=Math.max(b.left+8,Math.min(X,b.right-W-8))+"px";z.style.top=Math.max(8,Math.min(my-H/2,innerHeight-H-8))+"px";z.classList.add("show");},300);
      return;}
    const r=el.getBoundingClientRect(), w=el.dataset.wide?380:250;
    let x=r.right+12; if(x+w>innerWidth-8) x=Math.max(8,r.left-w-12);
    // constructeur : l aperçu va dans la marge à côté de la fenêtre quand il y a la place (il cachait les cartes voisines et le panneau de droite)
    const mbB=el.closest("#mbox"); if(mbB&&mbB.querySelector(".dbright")){const R=mbB.getBoundingClientRect(); if(R.left>=w+20) x=R.left-w-12; else if(innerWidth-R.right>=w+20) x=R.right+12;}
    const hgt=(el.dataset.wide?w*744/1038:w*1039/744)+(info?zt.offsetHeight+8:0); let y=Math.min(Math.max(8,r.top+r.height/2-hgt/2),innerHeight-hgt-8);
    z.style.left=x+"px"; z.style.top=Math.max(8,y)+"px"; z.classList.add("show"); el.dataset.zturn=typeof G!=="undefined"&&G?G.active:"";
  });
  document.addEventListener("scroll",()=>{z.classList.remove("show");cur=null;},true);
  // l'aperçu disparaît quand la carte survolée n'est plus sous la souris : plateau redessiné, tour du bot, fenêtre fermée…
  const hide=()=>{z.classList.remove("show");cur=null;};
  let MXY=null;document.addEventListener("mousemove",e=>{MXY=[e.clientX,e.clientY];},{passive:true});
  document.addEventListener("mouseout",e=>{if(cur&&!e.relatedTarget)hide("out");});
  document.addEventListener("pointerdown",()=>{if(cur)hide("down");},true);
  setInterval(()=>{if(!cur)return;
    const t=typeof G!=="undefined"&&G?G.active:"";if(cur.dataset.zturn!==undefined&&cur.dataset.zturn!==t){hide("turn");return;}
    if(!MXY)return; // pas de souris connue (événement simulé) : on ne devine pas
    const at=document.elementFromPoint(MXY[0],MXY[1]);const nx=zoomEl(at);
    if(nx===cur)return;
    if(nx&&nx.dataset.zoom===cur.dataset.zoom){nx.dataset.zturn=cur.dataset.zturn;cur=nx;return;} // plateau redessiné : même carte au même endroit
    hide("pos");},250);
  window.rbZoomState=()=>({shown:z.classList.contains("show"),src:z.querySelector("img").getAttribute("src"),cur:cur?cur.dataset.zoom:null});
})();
(function(){const s=document.createElement("style");s.textContent=`#cardzoom.petit{width:230px}#cardzoom.petit img{border-radius:9px}#cardzoom.petit .zt{margin-top:6px;padding:6px 9px;font-size:12px;line-height:1.35}#cardzoom.petit .zt b{font-size:13px}#cardzoom.petit .zt small,#cardzoom.petit .zk{display:none}
#cardzoom .zt{margin-top:8px;background:rgba(14,15,26,.96);border:1px solid var(--gold);border-radius:12px;padding:9px 11px;box-shadow:0 12px 40px rgba(0,0,0,.6);font-size:13.5px;line-height:1.4;color:var(--ink)}
#cardzoom .zt b{display:block;font-family:var(--display);font-size:15px;color:var(--gold)}#cardzoom .zt small{display:block;color:var(--muted);font-size:11.5px;margin:1px 0 4px}#cardzoom .zt p{margin:0}#cardzoom .zk{margin-top:7px;padding-top:6px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}#cardzoom .zk div+div{margin-top:3px}#cardzoom .zk b{display:inline;font-family:inherit;font-size:inherit;color:var(--ink)}`;document.head.appendChild(s);})();
