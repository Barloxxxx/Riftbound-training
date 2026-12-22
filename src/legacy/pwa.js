// =====================================================================
// Appli installable (PWA) : enregistrement du service worker, bouton « Installer l'appli »
// =====================================================================
(function(){
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let deferred=null; let swOK=false;
if(standalone())document.documentElement.classList.add("pwa");
function pill(){
  let b=document.getElementById("pwainstall");
  const show=!standalone()&&(deferred||(isIOS&&swOK));
  if(!show){if(b)b.remove();return;}
  if(!b){b=document.createElement("button");b.id="pwainstall";b.className="pwapill";
    b.innerHTML=`<span class="pwaico"></span><span><b>Installer l'appli</b><small>Sur ton téléphone ou ton ordi</small></span><i id="pwax" title="Masquer">×</i>`;
    document.body.appendChild(b);
    b.onclick=async e=>{if(e.target.id==="pwax"){try{APP_RUNTIME.storage.setItem("rb_pwa_hide",Date.now());}catch(_){}b.remove();return;}
      if(deferred){deferred.prompt();const r=await deferred.userChoice;deferred=null;if(r&&r.outcome==="accepted")b.remove();return;}
      openModal(`<h2>Installer sur iPhone / iPad</h2><ol class="pwasteps"><li>Ouvre cette page dans <b>Safari</b>.</li><li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisis <b>« Sur l'écran d'accueil »</b>, puis <b>Ajouter</b>.</li></ol><p class="sum">L'icône Riftbound apparaît avec tes autres applis : le jeu s'ouvre en plein écran et fonctionne même sans réseau (sauf les parties en ligne).</p><button class="btn primary" id="pwaok">Compris</button>`);
      $("pwaok").onclick=()=>closeModal();};}
}
// proposée après une première partie, pas à un nouveau venu
function hidden(){try{if(!(profile().history||[]).length)return true;const t=+APP_RUNTIME.storage.getItem("rb_pwa_hide");return t&&Date.now()-t<14*864e5;}catch(_){return false;}}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;if(!hidden())pill();});
window.addEventListener("appinstalled",()=>{deferred=null;const b=document.getElementById("pwainstall");if(b)b.remove();try{toast("Riftbound est installé !");}catch(_){}});
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
  // 1re visite : le service worker prend la main sur une page qui n'en avait pas ; rien à recharger
  let had=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
  fetch("manifest.webmanifest",{method:"GET",cache:"no-store"}).then(r=>{if(!r.ok)throw 0;
    return navigator.serviceWorker.register("sw.js");}).then(reg=>{swOK=true;if(!hidden())pill();
    const ask=w=>{if(document.querySelector(".pwaupd"))return;const t=document.createElement("div");t.className="pwaupd";t.innerHTML=`Nouvelle version disponible <button class="btn small primary">Mettre à jour</button><button class="pwaupdx" aria-label="Plus tard" title="Plus tard">✕</button>`;document.body.appendChild(t);t.querySelector(".pwaupdx").onclick=()=>t.remove();
      t.querySelector(".primary").onclick=()=>{w.postMessage("skip");};};
    if(reg.waiting&&navigator.serviceWorker.controller)ask(reg.waiting);
    reg.addEventListener("updatefound",()=>{const w=reg.installing;if(!w)return;w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)ask(w);});});
    let rl=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had){had=true;return;}if(rl)return;rl=true;location.reload();});
  }).catch(()=>{});
}
const css=document.createElement("style");css.textContent=`
.pwapill{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:70;display:flex;align-items:center;gap:10px;padding:8px 30px 8px 10px;border-radius:14px;border:1px solid #d9b45f99;background:linear-gradient(180deg,#1d1810f2,#120f0af2);color:#f4ead2;font:inherit;cursor:pointer;box-shadow:0 10px 30px #000a;text-align:left}
.pwapill b{display:block;font-size:13px;color:#f0d28a}.pwapill small{display:block;font-size:11px;opacity:.75}
.pwapill .pwaico{width:34px;height:34px;border-radius:9px;background:#0b0a12 url("icons/icon-192.png") center/cover;border:1px solid #d9b45f66}
.pwapill i{position:absolute;right:8px;top:4px;font-style:normal;opacity:.6;font-size:16px}
body:not(.athome) .pwapill,body.rb-modal-open .pwapill{display:none}
.pwasteps{line-height:1.7;padding-left:20px}
/* en bas à droite (il cachait le menu du haut), avec une croix pour le fermer */
.pwaupdx{background:none;border:0;color:#f4ead2;opacity:.6;cursor:pointer;font-size:14px;padding:2px 4px}.pwaupdx:hover{opacity:1}
.pwaupd{position:fixed;right:14px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:90;background:#1d1810;border:1px solid #d9b45f;border-radius:12px;padding:8px 12px;display:flex;gap:10px;align-items:center;color:#f4ead2;box-shadow:0 10px 30px #000a}
html.pwa body{padding-top:env(safe-area-inset-top);padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
html.pwa .panel.mactbar{padding-bottom:calc(8px + env(safe-area-inset-bottom))}
`;document.head.appendChild(css);
})();
