// Service worker Riftbound : appli installable et jeu hors ligne
const V="__VERSION__";
const CORE="rb-core-"+V, IMGS="rb-img2", FONTS="rb-fonts";
const PRE=__PRECACHE__;
self.addEventListener("install",e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(PRE)));});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith("rb-core-")&&k!==CORE)||k==="rb-img")await caches.delete(k); /* rb-img : clés sans la taille (vignettes mêlées aux pleines résolutions) */await self.clients.claim();})());});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting();});
async function trim(name,max){const c=await caches.open(name);const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i]);}
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(r.mode==="navigate"){ // page : réseau d'abord, copie hors ligne sinon
    // Cloudflare Pages redirige /index.html vers / et /x.html vers /x : on ne garde que des réponses
    // directes (jamais une redirection, refusée par le navigateur pour une page), rangées par adresse.
    e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==="basic"&&!res.redirected){const cp=res.clone();caches.open(CORE).then(c=>c.put(r,cp));}return res;})
      .catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(await caches.match("./"))));return;}
  if(u.origin===location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c=>{const m=await c.match(r);if(m)return m;const res=await fetch(r);c.put(r,res.clone());return res;}));return;}
  if(/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(u.pathname)){ // illustrations des cartes : cache puis mise à jour
    // les illustrations ne changent jamais : on les garde (sans le paramètre de nouvel essai « rbr ») et on ne les retélécharge pas ;
    // la taille demandée (?w=…&fm=webp, vignettes) fait partie de la clé : une vignette ne remplace jamais la pleine résolution
    u.searchParams.delete("rbr"); const key=new Request(u.origin+u.pathname+u.search);
    e.respondWith(caches.open(IMGS).then(async c=>{const m=await c.match(key);if(m)return m;
      try{const res=await fetch(r);if(res&&(res.ok||res.type==="opaque")){c.put(key,res.clone()).then(()=>trim(IMGS,2500)).catch(()=>{});}return res;}
      catch(err){const again=await fetch(r).catch(()=>null);if(again)return again;throw err;}}));return;}
});
