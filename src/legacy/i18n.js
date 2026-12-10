// =====================================================================
// Langue du site : français (par défaut) ou anglais.
// - Le choix est gardé dans le stockage du navigateur « rb_lang » ; changer de langue recharge la page.
// - En anglais, une couche de traduction remplace à l'affichage les textes français connus
//   (dictionnaire exact I18N_EN + motifs I18N_EN_RX, dans data/i18n_en.js), sans toucher au code des écrans.
//   Un texte pas encore traduit reste en français.
// - Les cartes en anglais : texte officiel (voir i18nCardsEN, appelé par legacy/fr_texts.js).
// - Outil de traduction : window.I18N_MISS liste les textes français vus à l'écran et pas encore traduits.
// =====================================================================
(function(){
  let lang="fr";
  try{ const s=window.RiftboundStorage.getItem("rb_lang"); if(s==="en"||s==="fr") lang=s; }catch(e){}
  window.LANG=lang;
  window.isEN=()=>lang==="en";
  // Petit raccourci pour le code : tl("texte fr","english text")
  window.tl=(fr,en)=>lang==="en"&&en!=null?en:fr;
  window.setLang=l=>{ if(l!=="fr"&&l!=="en") return; try{window.RiftboundStorage.setItem("rb_lang",l);}catch(e){} location.reload(); };
  document.documentElement.lang=lang;
  if(lang!=="en") return;

  const SKIP=new Set(["SCRIPT","STYLE","TEXTAREA","CODE","PRE","NOSCRIPT"]);
  const ATTRS=["placeholder","title","aria-label","alt","data-tip"];
  const FRCH=/[àâçéèêëîïôûùüÿœæÀÂÇÉÈÊËÎÏÔÛÙÜŸŒ]|\b(le|la|les|des|une|tu|ton|ta|tes|pour|avec|dans|sur|est|pas|du|au|aux|et|ou|qui|ce|cette)\b/i;
  const miss=new Set(); window.I18N_MISS=miss;
  let dict=null, rx=null;
  // Dans le fichier publié, tous les scripts n'en font qu'un : le dictionnaire peut ne pas être encore prêt (on réessaie).
  const load=()=>{ if(dict) return true;
    try{ if(typeof I18N_EN==="undefined") return false;
      dict=new Map(Object.entries(I18N_EN)); rx=(typeof I18N_EN_RX!=="undefined"?I18N_EN_RX:[]).slice();
      // fenêtres de partie (data/i18n_ui_en.js) : textes exacts, et modèles {0}, {1}… pour les morceaux variables
      // étape 3 (data/i18n_s3_en.js) : textes exacts et modèles
      try{ if(typeof I18N_S3_EN!=="undefined") for(const [fr,en] of Object.entries(I18N_S3_EN)) if(!dict.has(fr)) dict.set(fr,en); }catch(e){}
      const UI=[...(typeof I18N_UI_EN!=="undefined"?I18N_UI_EN:[]),...(typeof I18N_S3_TPL!=="undefined"?I18N_S3_TPL:[])];
      try{ for(const [fr,en] of UI){
        if(!/\{\d\}/.test(fr)){ if(!dict.has(fr)) dict.set(fr,en); continue; }
        const src="^"+fr.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\\\{(\d)\\\}/g,"(.+?)")+"$";
        const order=[...fr.matchAll(/\{(\d)\}/g)].map(m=>+m[1]);
        rx.push([new RegExp(src),(...m)=>{ const caps=m.slice(1,1+order.length); const v={}; order.forEach((k,i)=>{ v[k]=caps[i]; });
          return en.replace(/\{(\d)\}/g,(x,k)=>{ const c=v[k]; if(c==null) return ""; const r=tr(c); return r!=null?r.trim():c; }); }]);
      } }catch(e){}
      return true; }
    catch(e){ dict=null; return false; } };
  // dernier recours, seulement dans les fenêtres de partie : expressions courantes (voir data/i18n_log_en.js)
  const GAMEBOX="#mbox,#tgtbar,#tgttext,#toast,#combatbox,.rbchain,#log";
  const fallback=t=>{ try{ if(typeof I18N_LOG_EN!=="function"||!FRCH.test(t)) return null; const r=I18N_LOG_EN(t,"fb"); return r&&r!==t&&!FRCH.test(r)?r:null; }catch(e){ return null; } };

  function tr(s){
    if(!s) return null;
    const t=s.trim(); if(!t||t.length<2) return null;
    let en=dict.get(t);
    if(en==null){
      for(const [re,rep] of rx){ re.lastIndex=0; if(re.test(t)){ re.lastIndex=0; en=t.replace(re,rep); break; } }
    }
    if(en==null){ if(miss.size<8000&&(FRCH.test(t)||(window.I18N_ALL&&/[a-zA-Z]{2}/.test(t)))) miss.add(t); return null; }
    if(en===t) return null;
    const a=s.match(/^\s*/)[0], b=s.match(/\s*$/)[0];
    return a+en+b;
  }
  window.trEN=s=>{ if(!load()) return s; const r=tr(String(s)); return r==null?s:r; };
  const trBox=s=>{ if(!load()) return s; const t=String(s); const r=tr(t); if(r!=null) return r; const f=t.length<300?fallback(t.trim()):null; return f!=null?f:t; };
  // journal de partie : traduit à l'affichage (la partie garde ses phrases françaises)
  window.I18N_LOG=t=>{ try{ return typeof I18N_LOG_EN==="function"?I18N_LOG_EN(t):t; }catch(e){ return t; } };

  function doText(n){ const p=n.parentNode; if(!p||SKIP.has(p.nodeName)||(p.closest&&p.closest("[data-noi18n]"))) return;
    let r=tr(n.nodeValue);
    if(r==null&&n.nodeValue.length<220&&p.closest&&p.closest(GAMEBOX)){ const f=fallback(n.nodeValue.trim()); if(f!=null){ const v=n.nodeValue; r=v.match(/^\s*/)[0]+f+v.match(/\s*$/)[0]; } }
    if(r!=null&&r!==n.nodeValue) n.nodeValue=r; }
  function doEl(el){
    if(el.nodeType!==1||SKIP.has(el.nodeName)||(el.closest&&el.closest("[data-noi18n]"))) return;
    for(const a of ATTRS){ const v=el.getAttribute(a); if(v){ const r=tr(v); if(r!=null&&r!==v) el.setAttribute(a,r); } }
    if((el.nodeName==="INPUT")&&(el.type==="button"||el.type==="submit")&&el.value){ const r=tr(el.value); if(r!=null) el.value=r; }
  }
  function walk(root){
    if(root.nodeType===3){ doText(root); return; }
    if(root.nodeType!==1&&root.nodeType!==11) return;
    if(root.nodeType===1){ if(SKIP.has(root.nodeName)) return; doEl(root); }
    const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&SKIP.has(n.nodeName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let n; while((n=w.nextNode())){ if(n.nodeType===3) doText(n); else doEl(n); }
  }
  let titleBusy=false;
  function doTitle(){ if(titleBusy) return; const r=tr(document.title); if(r!=null){ titleBusy=true; document.title=r; titleBusy=false; } }

  window.I18N_WALK=()=>{ if(load()) walk(document.body); };
  function start(){
    if(!load()){ setTimeout(start,50); return; }
    walk(document.body); doTitle();
    new MutationObserver(ms=>{
      for(const m of ms){
        if(m.type==="childList") m.addedNodes.forEach(walk);
        else if(m.type==="characterData") doText(m.target);
        else if(m.type==="attributes") doEl(m.target);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    const t=document.querySelector("title"); if(t) new MutationObserver(doTitle).observe(t,{childList:true,characterData:true,subtree:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else setTimeout(start,0);

  // Boîtes natives (alert / confirm / prompt) : texte traduit aussi
  for(const f of ["alert","confirm","prompt"]){ const o=window[f]; if(typeof o==="function") window[f]=function(msg,...r){ return o.call(window,trBox(msg),...r); }; }
})();

// Cartes en anglais : texte officiel tiré des données des extensions (appelé par legacy/fr_texts.js à la place des textes français).
function i18nCardsEN(){
  const clean=t=>String(t||"").replace(/:rb_might:/g,"Might").replace(/:rb_rune_rainbow:/g,"[A]").replace(/:rb_exhaust:/g,"[↷]")
    .replace(/:rb_energy_(\d+):/g,"[$1]").replace(/:rb_rune_(\w+):/g,(m,d)=>"["+d[0].toUpperCase()+d.slice(1)+"]")
    .replace(/\\u0026gt;/g,"").replace(/&#x27;/g,"'").replace(/&amp;/g,"&").replace(/\)(?=[A-Z\[])/g,") ");
  const src={ogn:typeof ODATA!=="undefined"?ODATA:null,sfd:typeof SDATA!=="undefined"?SDATA:null,unl:typeof UDATA!=="undefined"?UDATA:null,
    rad:typeof RRAW!=="undefined"?RRAW:null,ven:typeof VRAW!=="undefined"?VRAW:null};
  let n=0;
  for(const k of Object.keys(C)){
    const c=C[k]; if(!c||!c.set||!c.num) continue;
    const d=src[c.set]&&src[c.set][c.num]; if(!d) continue;
    const raw=Array.isArray(d)?d[9]:d.txt; if(!raw) continue;
    c.textFR=c.text; c.text=clean(raw); n++;
  }
  // Champs de bataille : retrouvés par leur nom dans les données officielles
  if(typeof BFS!=="undefined"){
    const byName=new Map();
    for(const S of Object.values(src)) if(S) for(const d of Object.values(S)){
      const nm=Array.isArray(d)?d[0]:d.n, raw=Array.isArray(d)?d[9]:d.txt; if(nm&&raw&&!byName.has(nm)) byName.set(nm,raw);
    }
    for(const b of Object.values(BFS)) if(b&&b.name&&byName.has(b.name)){ b.effFR=b.eff; b.eff=clean(byName.get(b.name)); }
    // champs absents des données officielles chargées : traduction de notre texte
    const BF_EN={voidgate:"Spells deal +1 damage to units here.",targon:"When you conquer here, ready 2 runes at the end of the turn.",
      zaun:"When you conquer here, discard 1 card, then draw 1.",startipped:"When you hold here, channel 1 exhausted rune.",
      fortified:"When you defend here, one of your units gains Shield 2 for this combat (+2 Might).",warcamp:"Units here have +1 Might (on both sides).",
      plaine:"No effect.",blank:"No effect (blank Sealed battlefield)."};
    for(const [k,t] of Object.entries(BF_EN)) if(BFS[k]&&!BFS[k].effFR){ BFS[k].effFR=BFS[k].eff; BFS[k].eff=t; }  }
  if(typeof LEGS!=="undefined") for(const L of Object.values(LEGS)) if(L&&L.textEN){ L.textFR=L.text; L.text=L.textEN; }
  if(typeof DECKS!=="undefined"&&typeof LEGS!=="undefined") for(const [k,D] of Object.entries(DECKS)) if(D.legendText&&LEGS[D.legend]&&LEGS[D.legend].textEN) D.legendText=LEGS[D.legend].textEN;
  return n;
}
