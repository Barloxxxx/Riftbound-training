// Applique les textes français (src/data/fr_texts.js) aux cartes et traduit les domaines.
// Site en anglais (legacy/i18n.js) : textes officiels anglais à la place, domaines gardés en anglais.
if(typeof isEN==="function"&&isEN()){ window.DOM_EN={F:"Fury",M:"Mind",Ca:"Calm",Ch:"Chaos",Or:"Order",B:"Body"}; Object.assign(DOMLABEL,DOM_EN); i18nCardsEN(); }
else {
for(const [k,t] of Object.entries(FR_TXT)) if(C[k]) C[k].text=t;
// Légendes : texte affiché (LEGS) et texte des decks préconstruits (DECKS.legendText, recopié ensuite par decks.js)
if(typeof FR_LEG!=="undefined") for(const [k,t] of Object.entries(FR_LEG)){if(LEGS[k])LEGS[k].text=t;if(typeof DECKS!=="undefined"&&DECKS[k]&&DECKS[k].legendText)DECKS[k].legendText=t;}
if(typeof FR_BF!=="undefined") for(const [k,t] of Object.entries(FR_BF)) if(BFS[k]) BFS[k].eff=t;
(function(){
  const DOM_FR={Fury:"Furie",Calm:"Calme",Mind:"Esprit",Body:"Corps",Order:"Ordre",Chaos:"Chaos"};
  window.DOM_EN={F:"Fury",M:"Mind",Ca:"Calm",Ch:"Chaos",Or:"Order",B:"Body"};
  Object.assign(DOMLABEL,{F:"Furie",M:"Esprit",Ca:"Calme",Ch:"Chaos",Or:"Ordre",B:"Corps"});
  const fix=s=>typeof s!=="string"?s:s.replace(/\b(Fury|Calm|Mind|Body|Order)\b(?! Disciple)/g,(m,w,off,str)=>/Shadow $|Disposal $|Imperial $/.test(str.slice(Math.max(0,off-9),off))?m:DOM_FR[w]).replace(/\bFureur\b/g,"Furie");
  for(const k of Object.keys(C)) if(C[k]&&C[k].text) C[k].text=fix(C[k].text);
  for(const L of Object.values(LEGS)) if(L.text) L.text=fix(L.text);
  for(const b of Object.values(BFS)) if(b.eff) b.eff=fix(b.eff);
  for(const D of Object.values(DECKS)) if(D.legendText) D.legendText=fix(D.legendText);
})();
}
