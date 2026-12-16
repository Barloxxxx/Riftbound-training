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
      // étape 4 (data/i18n_x_en.js) : relevé complet du site ; prioritaire sur les entrées plus anciennes (qui donnaient parfois du franglais)
      try{ if(typeof I18N_X_EN!=="undefined") for(const [fr,en] of Object.entries(I18N_X_EN)) dict.set(fr,en); }catch(e){}
      const XT=(typeof I18N_X_TPL!=="undefined"?I18N_X_TPL:[]).slice().sort((x,y)=>y[0].length-x[0].length), nX=XT.length, base=rx; rx=[]; // modèles de l'étape 4 d'abord, les plus longs (plus précis) en tête
      const UI=[...XT,...(typeof I18N_UI_EN!=="undefined"?I18N_UI_EN:[]),...(typeof I18N_S3_TPL!=="undefined"?I18N_S3_TPL:[])];
      try{ for(const [fr,en] of UI){
        if(!/\{\d\}/.test(fr)){ if(!dict.has(fr)) dict.set(fr,en); continue; }
        const src="^"+fr.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/(.?)\\\{(\d)\\\}/g,(m,p)=>p+(/[a-zà-ÿ]/i.test(p)?"(.*?)":"(.+?)"))+"$"; // collé à un mot (« carte{1} ») = pluriel, qui peut être vide
        const order=[...fr.matchAll(/\{(\d)\}/g)].map(m=>+m[1]);
        rx.push([new RegExp(src),(...m)=>{ const caps=m.slice(1,1+order.length); const v={}; order.forEach((k,i)=>{ v[k]=caps[i]; });
          let out=en.replace(/\{(\d)\}/g,(x,k)=>{ const c=v[k]; if(c==null) return ""; const r=best(c); return r!=null?r.trim():c; });
          // pluriels « card(s) » : un seul nombre variable → « 1 card » / « 2 cards »
          const nums=caps.filter(c=>/^\s*\d+\s*$/.test(c||""));
          if(nums.length===1){ const one=+nums[0]===1; out=out.replace(/y\(ies\)/g,one?"y":"ies").replace(/(\w)\(s\)/g,one?"$1":"$1s"); }
          return out; }]);
      } }catch(e){}
      rx=[...rx.slice(0,nX),...base,...rx.slice(nX)];
      return true; }
    catch(e){ dict=null; return false; } };
  // dernier recours, seulement dans les fenêtres de partie : expressions courantes (voir data/i18n_log_en.js)
  const GAMEBOX="#mbox,#tgtbar,#tgttext,#toast,#combatbox,.rbchain,#log";
  // Mots français : ceux des textes français du dictionnaire qui n'apparaissent dans aucune traduction anglaise.
  // Un résultat « mot à mot » qui en contient encore un (ex. « Quitter the game ») est refusé : mieux vaut le texte français que du franglais.
  let FRW=null;
  const frWords=()=>{ if(FRW) return FRW; const en=new Set(), fr=new Set(), W=s=>String(s).toLowerCase().match(/[a-zà-ÿœæ']{3,}/g)||[];
    for(const [k,v] of dict){ W(k).forEach(w=>fr.add(w)); W(v).forEach(w=>en.add(w)); }
    FRW=new Set([...fr].filter(w=>!en.has(w))); return FRW; };
  const stillFR=r=>FRCH.test(r)||(String(r).toLowerCase().match(/[a-zà-ÿœæ']{3,}/g)||[]).some(w=>frWords().has(w));
  const fallback=t=>{ try{ if(typeof I18N_LOG_EN!=="function"||!FRCH.test(t)) return null; const r=I18N_LOG_EN(t,"fb"); return r&&r!==t&&!stillFR(r)?r:null; }catch(e){ return null; } };

  function tr(s){
    if(!s) return null;
    const t=s.trim(); if(!t||t.length<2) return null;
    let en=dict.get(t);
    if(en==null){
      // première règle qui donne de l'anglais propre ; à défaut, la première qui s'applique
      for(const [re,rep] of rx){ re.lastIndex=0; if(re.test(t)){ re.lastIndex=0; const c=t.replace(re,rep); if(en==null) en=c; if(!stillFR(c)){ en=c; break; } } }
    }
    if(en==null){ if(miss.size<8000&&(FRCH.test(t)||(window.I18N_ALL&&/[a-zA-Z]{2}/.test(t)))) miss.add(t); return null; }
    if(en===t) return null;
    const a=s.match(/^\s*/)[0], b=s.match(/\s*$/)[0];
    return a+en+b;
  }
  window.trEN=s=>{ if(!load()) return s; const r=best(String(s)); return r==null?s:r; };
  const trBox=s=>{ if(!load()) return s; const t=String(s); const r=tr(t); if(r!=null&&!stillFR(r)) return r; if(r!=null){ const f=t.length<300?fallback(t.trim()):null; return f!=null?f:r; } const f=t.length<300?fallback(t.trim()):null; return f!=null?f:t; };
  // journal de partie : traduit à l'affichage (la partie garde ses phrases françaises)
  // d'abord les traductions complètes (dictionnaire et modèles), ensuite seulement le traducteur mot à mot du journal
  window.I18N_LOG=t=>{ try{ let r=null; if(load()){ r=tr(String(t)); if(r!=null&&!stillFR(r)) return r; }
    const l=typeof I18N_LOG_EN==="function"?I18N_LOG_EN(t):t; return r!=null&&(l===t||stillFR(l))?r:l; }catch(e){ return t; } };

  function doText(n){ const p=n.parentNode; if(!p||SKIP.has(p.nodeName)||(p.closest&&p.closest("[data-noi18n]"))) return;
    const r=best(n.nodeValue);
    if(r!=null&&r!==n.nodeValue) n.nodeValue=r; }
  // traduction complète si elle ne laisse aucun mot français ; sinon le traducteur mot à mot, gardé seulement s'il donne de l'anglais propre
  // pseudo par défaut « Joueur 123 » : affiché « Player 123 » (le profil garde son nom)
  const PN=/\bJoueur (\d{3})\b/g, pn=s=>s==null?s:(PN.test(s)?(PN.lastIndex=0,s.replace(PN,"Player $1")):s);
  function best(v){
    const r=tr(v); if(r!=null&&!stillFR(r)) return pn(r);
    if(v.length<300){ const f=fallback(v.trim()); if(f!=null) return pn(v.match(/^\s*/)[0]+f+v.match(/\s*$/)[0]); }
    return r!=null?pn(r):(PN.test(v)?(PN.lastIndex=0,pn(v)):null); }
  function doEl(el){
    if(el.nodeType!==1||(SKIP.has(el.nodeName)&&el.nodeName!=="TEXTAREA")||(el.closest&&el.closest("[data-noi18n]"))) return;
    for(const a of ATTRS){ const v=el.getAttribute(a); if(v){ const r=best(v); if(r!=null&&r!==v) el.setAttribute(a,r); } }
    if((el.nodeName==="INPUT")&&(el.type==="button"||el.type==="submit")&&el.value){ const r=tr(el.value); if(r!=null) el.value=r; }
  }
  function walk(root){
    if(root.nodeType===3){ doText(root); return; }
    if(root.nodeType!==1&&root.nodeType!==11) return;
    if(root.nodeType===1){ if(SKIP.has(root.nodeName)) return; doEl(root); }
    const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===1&&SKIP.has(n.nodeName)&&n.nodeName!=="TEXTAREA"?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    let n; while((n=w.nextNode())){ try{ if(n.nodeType===3) doText(n); else doEl(n); }catch(e){ window.I18N_ERR=e; } }
  }
  let titleBusy=false;
  function doTitle(){ if(titleBusy) return; const r=tr(document.title); if(r!=null){ titleBusy=true; document.title=r; titleBusy=false; } }

  window.I18N_WALK=()=>{ if(load()) walk(document.body); };
  function start(){
    if(!load()){ setTimeout(start,50); return; }
    walk(document.body); doTitle();
    new MutationObserver(ms=>{
      for(const m of ms){ try{
        if(m.type==="childList") m.addedNodes.forEach(walk);
        else if(m.type==="characterData") doText(m.target);
        else if(m.type==="attributes") doEl(m.target);
      }catch(e){ window.I18N_ERR=e; } } // une erreur sur un texte ne doit pas empêcher de traduire les suivants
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
  // 4 cartes dont les données ont perdu les symboles de coût (« 1, Mind: ») : coûts rétablis tels que le jeu les fait payer
  const COST={s019:[/^1, Fury, (.*?), Exhaust:/,"[1][Fury], $1, [↷]:"],s046:[/1 Calm, Exhaust, /,"[1][Calm], [↷], "],
    s088:[/^1, Mind: (.*?) 1,4 Mind, Exhaust:/,"[1][Mind]: $1 [4][Mind][Mind][Mind][Mind], [↷]:"],r115:[/^1 Chaos, exhaust:/,"[1][Chaos], [↷]:"]};
  for(const [k,[re,rep]] of Object.entries(COST)) if(C[k]){ const was=C[k].text; C[k].text=String(was).replace(re,rep); if(C[k].textFR===was) C[k].textFR=C[k].text; }
  // Champs de bataille : retrouvés par leur nom dans les données officielles
  if(typeof BFS!=="undefined"){
    const byName=new Map();
    for(const S of Object.values(src)) if(S) for(const d of Object.values(S)){
      const nm=Array.isArray(d)?d[0]:d.n, raw=Array.isArray(d)?d[9]:d.txt; if(nm&&raw&&!byName.has(nm)) byName.set(nm,raw);
    }
    for(const b of Object.values(BFS)) if(b&&b.name&&byName.has(b.name)){ b.effFR=b.eff; b.eff=clean(byName.get(b.name)); }
    // champs absents des données officielles chargées : traduction de notre texte
    const BF_EN={voidgate:"Spells deal +1 damage to units here.",targon:"When you conquer here, ready 2 runes at the end of the turn.",
      zaun:"When you conquer here, discard 1 card, then draw 1.",bandle:"You may hide an additional card here.",startipped:"When you hold here, channel 1 exhausted rune.",
      fortified:"When you defend here, one of your units gains Shield 2 for this combat (+2 Might).",warcamp:"Units here have +1 Might (on both sides).",
      plaine:"No effect.",blank:"No effect (blank Sealed battlefield)."};
    for(const [k,t] of Object.entries(BF_EN)) if(BFS[k]&&!BFS[k].effFR){ BFS[k].effFR=BFS[k].eff; BFS[k].eff=t; }  }
  // Légendes sans texte anglais écrit à la main : texte officiel retrouvé par leur nom (« Champion, Titre » ou le titre seul selon l'extension)
  if(typeof LEGS!=="undefined"){
    const leg=new Map(), low=s=>String(s).toLowerCase().replace(/’/g,"'");
    for(const S of Object.values(src)) if(S) for(const d of Object.values(S)){
      const a=Array.isArray(d), t=a?d[2]:d.t, raw=a?d[9]:d.txt; if(t!=="legend"||!raw) continue;
      const nm=low(a?d[0]:d.n); if(!leg.has(nm)) leg.set(nm,raw);
    }
    for(const L of Object.values(LEGS)) if(L&&!L.textEN&&L.name){
      const full=low(L.name), title=full.split(", ").slice(1).join(", ");
      const raw=leg.get(full)||(title&&leg.get(title)); if(raw) L.textEN=clean(raw);
    }
  }
  if(typeof LEGS!=="undefined") for(const L of Object.values(LEGS)) if(L&&L.textEN){ L.textFR=L.text; L.text=L.textEN; }
  if(typeof DECKS!=="undefined"&&typeof LEGS!=="undefined") for(const [k,D] of Object.entries(DECKS)) if(D.legendText&&LEGS[D.legend]&&LEGS[D.legend].textEN) D.legendText=LEGS[D.legend].textEN;
  return n;
}
