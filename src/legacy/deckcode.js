// =====================================================================
// Codes de deck (format Piltover Archive, partagé par la plupart des sites Riftbound)
// Importer : code -> liste texte -> importDeck (déjà existant). Exporter : deck -> code.
// =====================================================================
(function(){
  if(typeof RBDC==="undefined"||typeof RB_CODES==="undefined")return;
  const RUNE_DOM={"Fury Rune":"F","Calm Rune":"Ca","Mind Rune":"M","Body Rune":"B","Chaos Rune":"Ch","Order Rune":"Or"};
  const DOM_RUNE={F:"OGN-007",Ca:"OGN-042",M:"OGN-089",B:"OGN-126",Ch:"OGN-166",Or:"OGN-214"};
  const DOM_EN={F:"Fury",Ca:"Calm",M:"Mind",B:"Body",Ch:"Chaos",Or:"Order"};
  const norm=x=>String(x||"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/\s+/g," ").trim();
  // code officiel -> clé du jeu
  const BY_CODE={};
  const CH=new Set();try{Object.values(LEG_CHAMPS).forEach(a=>a.forEach(x=>CH.add(x)));}catch(e){}
  // clés utilisées par les decks du jeu (préférées quand deux clés désignent la même carte)
  const USED=new Set();for(const D of Object.values(DECKS)){try{const L=typeof D.list==="string"?JSON.parse(D.list):D.list||{};Object.keys(L).forEach(x=>USED.add(x));if(D.champ)USED.add(D.champ);}catch(e){}}
  const NAME_CODE={};for(const k of Object.keys(C)){const c=C[k];if(c&&c.set&&c.num&&!c.token)NAME_CODE[c.name]=NAME_CODE[c.name]||c.set.toUpperCase()+"-"+String(c.num).padStart(3,"0");}
  const codeOfKey=k=>{const c=C[k];if(!c||c.token)return null;if(c.set&&c.num)return c.set.toUpperCase()+"-"+String(c.num).padStart(3,"0");return NAME_CODE[c.name]||null;};
  const score=k=>(CH.has(k)?2:0)+(USED.has(k)?1:0);
  for(const k of Object.keys(C)){const code=codeOfKey(k);if(!code)continue;if(!BY_CODE[code]||score(k)>score(BY_CODE[code]))BY_CODE[code]=k;}
  const base=code=>{const m=String(code).match(/^([A-Z]{3})-((?:R|SP)?\d+)/);return m?m[1]+"-"+m[2]:code;};
  const looksLikeCode=t=>{const s=String(t||"").trim();return /^[A-Za-z2-7]{16,}$/.test(s);};
  const LEG_BY_ID={};for(const [k,L] of Object.entries(LEGS))if(L&&L.id)LEG_BY_ID[L.id.toUpperCase()]=L.name;
  function nameOf(code){const b=base(code);if(LEG_BY_ID[b])return [LEG_BY_ID[b],"L"];const k=BY_CODE[b];if(k)return [C[k].name,"C"];if(RB_CODES[b])return RB_CODES[b];return null;}
  // code -> texte au format de l'import existant
  function codeToText(code){
    const D=RBDC.getDeckFromCode(String(code).trim().toUpperCase());
    const leg=[],main=[],bfs=[],runes=[],side=[],unknown=[];let champ=null;
    const runeDoms=[];
    let chLeft=D.chosenChampion?1:0;const chB=D.chosenChampion?base(D.chosenChampion):null;
    for(let {cardCode,count} of D.mainDeck){
      const b=base(cardCode),n=nameOf(b);
      if(chLeft&&b===chB){count--;chLeft=0;if(!count)continue;}
      if(/^[A-Z]{3}-R\d+/.test(b)&&!n){runes.push([count,null]);continue;}
      if(!n){unknown.push(cardCode);continue;}
      const [name,t]=n;
      if(t==="L"){const k=Object.keys(LEGS).find(x=>norm(LEGS[x].name)===norm(name)||norm(LEGS[x].name).endsWith(", "+norm(name)));leg.push(k?LEGS[k].name:name);}
      else if(t==="B")bfs.push(name);
      else if(t==="R"||RUNE_DOM[name])runes.push([count,name]);
      else main.push(`${count} ${name}`);
    }
    for(const {cardCode,count} of D.sideboard||[]){const n=nameOf(cardCode);if(n)side.push(`${count} ${n[0]}`);else unknown.push(cardCode);}
    if(D.chosenChampion){const n=nameOf(D.chosenChampion);if(n)champ=n[0];}
    const runeLines=runes.filter(r=>r[1]).map(([c,n])=>`${c} ${n}`);
    const txt=[`Legend: 1 ${leg[0]||"?"}`,champ?`Champion: 1 ${champ}`:"",`MainDeck: ${main.join(", ")}`,`Battlefields: ${bfs.join(", ")}`,`Runes: ${runeLines.join(", ")}`,side.length?`Sideboard: ${side.join(", ")}`:""].filter(Boolean).join("\n");
    return {txt,champCode:D.chosenChampion||null,unknown,unknownRunes:runes.filter(r=>!r[1]).reduce((a,r)=>a+r[0],0),extraLegends:(D.additionalLegends||[]).map(c=>(nameOf(c)||[c])[0])};
  }
  window.rbCodeToText=codeToText;
  
  VIEW.layer("importDeck",{id:"deckcode:49",order:10,file:"legacy/deckcode.js",note:""},_imp=>function(txt){
    if(!looksLikeCode(txt))return _imp.apply(this,arguments);
    let r;try{r=codeToText(txt);}catch(e){return {err:"Code de deck illisible : vérifie que tu l'as copié en entier. ("+String(e.message||e).slice(0,80)+")"};}
    const out=_imp.call(this,r.txt);
    if(out&&!out.err){
      out.unknown=(out.unknown||[]).concat(r.unknown.map(c=>c+" (carte inconnue du simulateur)"));
      if(r.extraLegends.length&&out.deck&&!out.deck.neeko.length){const N=r.extraLegends.map(n=>Object.keys(LEGS).find(k=>norm(LEGS[k].name)===norm(n))).filter(Boolean);if(N.length)out.deck.neeko=N.slice(0,3);}
      if(out.deck){out.deck.name=out.deck.name.replace("(import)","(code)");
        // champion choisi dans le code : on garde exactement cette carte, et on retire sa copie du deck principal
        const ch=r.champCode&&BY_CODE[base(r.champCode)];const LC=LEG_CHAMPS[out.deck.legend]||[];
        const ck=ch&&C[ch]&&C[ch].type==="unit"?(LC.includes(ch)?ch:(LC.find(x=>C[x].name===C[ch].name)||ch)):null;
        if(ck){out.deck.champ=ck;}
        const tot=Object.values(out.deck.list).reduce((a,b)=>a+b,0);
        if(tot>=40){const dup=Object.keys(out.deck.list).find(x=>C[x].name===C[out.deck.champ].name);if(dup){out.deck.list[dup]--;if(!out.deck.list[dup])delete out.deck.list[dup];}}
        // même carte sous deux clés : on garde la clé utilisée par le jeu
        const L2={};for(const [x,n] of Object.entries(out.deck.list)){const code=codeOfKey(x);const kk=code&&BY_CODE[code]?BY_CODE[code]:x;L2[kk]=(L2[kk]||0)+n;}out.deck.list=L2;}
    }
    return out;
  });
  // deck du jeu -> code
  const keyCode=codeOfKey;
  function codeByName(name,type){const n=norm(name),sub=n.includes(", ")?n.slice(n.indexOf(", ")+2):null;for(const [code,[nm_,t]] of Object.entries(RB_CODES))if(t===type&&(norm(nm_)===n||(sub&&norm(nm_)===sub)))return code;return null;}
  window.deckToCode=function(d){
    const L=LEGS[d.legend];if(!L)throw new Error("Légende inconnue");
    const main={};const add=(code,n)=>{if(code)main[code]=(main[code]||0)+n;};
    add(L.id?L.id.toUpperCase():codeByName(L.name,"L"),1);
    const cc=keyCode(d.champ);add(cc,1);
    for(const [k,n] of Object.entries(d.list||{}))if(n)add(keyCode(k),n);
    for(const b of d.bfs||[])add(BFS[b]?codeByName(BFS[b].name,"B"):null,1);
    for(const [dom,n] of Object.entries(d.runes||{}))if(n)add(DOM_RUNE[dom],n);
    const side=Object.entries(d.side||{}).filter(([k,n])=>n&&keyCode(k)).map(([k,n])=>({cardCode:keyCode(k),count:Math.min(3,n)}));
    const legs=(d.neeko||[]).map(k=>LEGS[k]&&LEGS[k].id?LEGS[k].id.toUpperCase():null).filter(Boolean);
    return RBDC.getCodeFromDeck(Object.entries(main).map(([cardCode,count])=>({cardCode,count})),side,cc||undefined,legs.length?legs:undefined);
  };
  // fenêtre d'import : le texte explique qu'un code marche aussi ; fenêtre d'export : le code à copier
  const box=$("mbox");
  new MutationObserver(()=>{try{
    const h=box.querySelector(":scope>h2");if(!h)return;
    if(/^Importer une liste/.test(h.textContent)&&!box.querySelector(".dcnote")){
      h.textContent="Importer un deck";const p=document.createElement("p");p.className="sum dcnote";
      p.innerHTML="<b>Code de deck</b> : colle simplement le code (une longue suite de lettres et de chiffres, comme <i>CIAAAAAAAAAQCAAA…</i>) copié depuis Piltover Archive ou un autre site compatible. Une liste en texte marche aussi.";h.after(p);}
    const ta=box.querySelector(":scope>textarea[readonly]");
    if(ta&&!box.querySelector(".dccode")&&/^Legend: /.test(ta.value)){
      const d=(typeof loadDecks==="function"?loadDecks():[]).find(x=>x.name===h.textContent);let code="";try{if(d)code=deckToCode(d);}catch(e){}
      if(code){const w=document.createElement("div");w.className="dccode";w.innerHTML=`<p class="sum" style="margin:8px 0 4px"><b>Code de deck</b> (à coller sur Piltover Archive ou à envoyer à un ami) :</p><div style="display:flex;gap:8px"><input readonly value="${code}" style="flex:1;font:inherit;min-width:0"><button class="btn primary" type="button">Copier le code</button></div>`;
        ta.before(w);const i=w.querySelector("input");w.querySelector("button").onclick=()=>{i.select();try{navigator.clipboard.writeText(i.value);}catch(e){document.execCommand("copy");}toast("Code copié !");};}}
  }catch(e){console.warn(e);}}).observe(box,{childList:true});
})();
