// Service worker Riftbound : appli installable et jeu hors ligne
const V="dfa6ea5fd7";
const CORE="rb-core-"+V, IMGS="rb-img", FONTS="rb-fonts";
const PRE=["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./icons/apple-touch-icon.png","./icons/favicon-64.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(PRE)));});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("rb-core-")&&k!==CORE)await caches.delete(k);await self.clients.claim();})());});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting();});
async function trim(name,max){const c=await caches.open(name);const k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i]);}
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(r.mode==="navigate"){ // page : réseau d'abord, copie hors ligne sinon
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CORE).then(c=>c.put("./index.html",cp));return res;}).catch(async()=>(await caches.match("./index.html"))||(await caches.match("./"))));return;}
  if(u.origin===location.origin){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c=>{const m=await c.match(r);if(m)return m;const res=await fetch(r);c.put(r,res.clone());return res;}));return;}
  if(/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(u.pathname)){ // illustrations des cartes : cache puis mise à jour
    // les illustrations ne changent jamais : on les garde (sans le paramètre de nouvel essai) et on ne les retélécharge pas
    const key=new Request(u.origin+u.pathname);
    e.respondWith(caches.open(IMGS).then(async c=>{const m=await c.match(key);if(m)return m;
      try{const res=await fetch(r);if(res&&(res.ok||res.type==="opaque")){c.put(key,res.clone()).then(()=>trim(IMGS,2500)).catch(()=>{});}return res;}
      catch(err){const again=await fetch(r).catch(()=>null);if(again)return again;throw err;}}));return;}
});
