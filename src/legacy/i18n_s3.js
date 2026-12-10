// =====================================================================
// Site en anglais, étape 3 : guides des decks, combos, puzzles, didacticiels, guide des termes, descriptions des decks.
// En anglais seulement : remplace, dans les données déjà chargées, les textes français par leur traduction
// (dictionnaire data/i18n_s3_en.js). Les noms (de champs, de decks), les identifiants et les niveaux de puzzle
// ne sont pas touchés : le jeu s'en sert pour retrouver les choses. En français, ce fichier ne fait rien.
// =====================================================================
(function(){
  if(typeof isEN!=="function"||!isEN()||typeof I18N_S3_EN==="undefined") return;
  const D=I18N_S3_EN;
  Object.assign(D,{"Entraînement":"Training","Deck d'entraînement":"Training deck","Aucune Légende":"No Legend","Ta liste.":"Your list.",
    "Vraies cartes simples (Cithria, Crackshot Corsair, First Mate, Dune Drake, Stormclaw Ursine, Bullet Time, Discipline). Pour apprendre les bases.":"Simple real cards (Cithria, Crackshot Corsair, First Mate, Dune Drake, Stormclaw Ursine, Bullet Time, Discipline). To learn the basics.",
    "Contrôle : contres, renvois en main, étourdissements, grosses menaces tardives.":"Control: counters, bounces, stuns, big late threats.",
    "Jetons Sand Soldier équipés ; les équipements restent en jeu quand l'unité meurt.":"Equipped Sand Soldier tokens; gear stays in play when the unit dies.",
    "Ton deck : contrôle avec beaucoup de sorts qui retirent les unités adverses.":"Your deck: control with lots of spells that remove enemy units."});
  // phrases isolées (ex. la 1ʳᵉ phrase d'un guide sert de description courte du deck)
  const SENT=new Map(), sp=s=>s.split(/(?<=[.!?])\s+/);
  for(const [fr,en] of Object.entries(D)){ if(/[<>]/.test(fr)) continue; const a=sp(fr), b=sp(en); if(a.length>1&&a.length===b.length) a.forEach((x,i)=>{ if(!SENT.has(x)) SENT.set(x,b[i]); }); }
  const DOM={Furie:"Fury",Esprit:"Mind",Calme:"Calm",Ordre:"Order",Corps:"Body",Chaos:"Chaos"};
  const tr=s=>{
    if(typeof s!=="string"||s.length<3) return s;
    if(Object.prototype.hasOwnProperty.call(D,s)) return D[s];
    let m=s.match(/^Adaptations : (.*)$/); if(m) return "Adaptations: "+m[1].split(" · ").map(tr).join(" · ");
    if(s.includes(" · ")){ const p=s.split(" · "), q=p.map(tr); if(q.some((x,i)=>x!==p[i])) return q.join(" · "); }
    m=s.match(/^Base : liste (.+) jouée (?:début |en )?(.+?) \(riftdecks\.com\)\.$/); if(m) return `Based on a ${m[1]} list played in ${m[2].replace("novembre","November")} (riftdecks.com).`;
    m=s.match(/^(.+) \((\S+) \/ (\S+)\)$/); if(m&&DOM[m[2]]&&DOM[m[3]]) return `${m[1]} (${DOM[m[2]]} / ${DOM[m[3]]})`;
    const a=sp(s); if(a.length>=1){ const b=a.map(x=>SENT.get(x)); if(b.every(x=>x!=null)) return b.join(" "); }
    return s;
  };
  const SKIP=new Set(["name","id","diff","deck","legend","champ","k","key","img","icon","cls","re"]);
  const walk=(o,depth=0)=>{
    if(!o||typeof o!=="object"||depth>8) return;
    if(Array.isArray(o)){ for(let i=0;i<o.length;i++){ const v=o[i]; if(typeof v==="string") o[i]=tr(v); else walk(v,depth+1); } return; }
    for(const k of Object.keys(o)){ if(SKIP.has(k)) continue; const v=o[k]; if(typeof v==="string") o[k]=tr(v); else if(v&&typeof v==="object"&&typeof v!=="function") walk(v,depth+1); }
  };
  const ALL={META_GUIDES:typeof META_GUIDES!=="undefined"?META_GUIDES:null,META_RAW:typeof META_RAW!=="undefined"?META_RAW:null,
    COMBOS:typeof COMBOS!=="undefined"?COMBOS:null,PUZZLES:typeof PUZZLES!=="undefined"?PUZZLES:null,SCENES:typeof SCENES!=="undefined"?SCENES:null,
    LESSONS:typeof LESSONS!=="undefined"?LESSONS:null,GLOSSARY:typeof GLOSSARY!=="undefined"?GLOSSARY:null,DECK_SCENES:typeof DECK_SCENES!=="undefined"?DECK_SCENES:null,
    DSTEPS:typeof DSTEPS!=="undefined"?DSTEPS:null,DECKS:typeof DECKS!=="undefined"?DECKS:null,GUIDE:typeof GUIDE!=="undefined"?GUIDE:null,
    TS_TY:typeof TS_TY!=="undefined"?TS_TY:null,DOMFR:typeof DOMFR!=="undefined"?DOMFR:null};
  const G_=n=>ALL[n];
  for(const n of ["META_GUIDES","META_RAW","COMBOS","PUZZLES","SCENES","LESSONS","GLOSSARY","DECK_SCENES","DSTEPS"]){ const o=G_(n); if(o) walk(o); }
  // decks : description, archétype, titre, source, adaptations (pas le nom)
  const DK=G_("DECKS"); if(DK) for(const d of Object.values(DK)) if(d) for(const f of ["style","arch","title","source","removed","legendName"]) if(typeof d[f]==="string") d[f]=tr(d[f]);
  // guide des termes : explication traduite, et le terme affiché en anglais (comme sur les cartes)
  const GU=G_("GUIDE"); if(GU) for(const g of GU){ if(!Array.isArray(g)) continue; g[3]=tr(g[3]);
    if(g[1]==="Équipement"||g[1]==="Sort normal") continue; // gardés : filtrés par nom ailleurs, traduits à l'affichage
    if(g[0]==="Bases"){ if(D[g[1]]) g[1]=D[g[1]]; else if(g[2]&&g[1]!=="Might") g[1]=g[2]; }
    else if(g[2]&&!/[\/]/.test(g[2])) g[1]=g[2];
    else if(D[g[1]]) g[1]=D[g[1]]; }
  // libellés des scènes animées
  const TY=G_("TS_TY"); if(TY) Object.assign(TY,{unit:"Unit",spell:"Spell",gear:"Gear"});
  const DF=G_("DOMFR"); if(DF) Object.assign(DF,DOM,{F:"Fury",M:"Mind",Ca:"Calm",Ch:"Chaos",Or:"Order",B:"Body"});
})();
