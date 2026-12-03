// ===== Import de liste : formats des sites de decks =====
// Accepte les en-têtes sans « : » ou avec un nombre (« Main Deck (39) »), « 3x Nom », « Nom x3 », les codes de carte (OGN-123),
// les noms séparés par « - » au lieu de « , », les puces et les lignes vides.
(function(){
  const norm=x=>String(x||"").toLowerCase().replace(/[’‘`´]/g,"'").replace(/\s+/g," ").trim();
  const HEADS=[[/^(legends?|légendes?|legendes?)$/,"Legend"],[/^(champions?|chosen champion|champion units?)$/,"Champion"],[/^(main ?deck|main|deck|cards|cartes|deck principal)$/,"MainDeck"],[/^(battlefields?|champs? de bataille)$/,"Battlefields"],[/^(runes?|rune deck)$/,"Runes"],[/^(sideboard|side ?deck|side)$/,"Sideboard"],[/^(neeko|additional legends?|légendes? (de neeko|supplémentaires))$/,"Neeko"]];
  const headOf=l=>{const m=l.match(/^\s*([A-Za-zÀ-ÿ' ]+)(?:[(\[]\s*\d+\s*[)\]])?\s*:?\s*(.*)$/);if(!m)return null;const h=HEADS.find(([re])=>re.test(norm(m[1])));if(!h)return null;
    if(!/:/.test(l)&&m[2]&&!/^\d/.test(m[2]))return null;return [h[1],m[2]];};
  const known=new Set();for(const k of Object.keys(C))if(C[k]&&C[k].set&&!C[k].token)known.add(norm(C[k].name));for(const L of Object.values(LEGS))known.add(norm(L.name));for(const b of Object.values(BFS))known.add(norm(b.name));
  const fixName=raw=>{let t=raw.trim();const code=(t.match(/\b([A-Z]{3}-(?:R|SP)?\d{1,3})[a-z*]?\b/)||[])[1];
    if(code){const L=Object.values(LEGS).find(x=>x&&x.id&&x.id.toUpperCase()===code);if(L)return L.name;if(typeof RB_CODES!=="undefined"&&RB_CODES[code])return RB_CODES[code][0];}
    t=t.replace(/\s*[(\[][^)\]]*[)\]]\s*$/,"").replace(/^[A-Z]{3}-\d{1,3}[a-z*]?\s+/,"").trim();
    if(!known.has(norm(t))){const h=t.replace(/\s+[-–—]\s+/,", ");if(known.has(norm(h)))return h;}return t;};
  // « A, B, C » sur une ligne : un nom qui contient lui-même une virgule (« Heisho, Shell of the World ») reste entier
  const splitNames=s=>{const p=s.split(/\s*[,/]\s*(?=\S)/),out=[];for(let i=0;i<p.length;i++){const j=p[i]+", "+(p[i+1]||"");if(i+1<p.length&&known.has(norm(j.replace(/^\d+\s*[x×]?\s+/i,"")))){out.push(j);i++;}else out.push(p[i]);}return out;};
  const cardLine=l=>{let t=l.replace(/^\s*[-*•·]\s+/,"").trim();if(!t||/^(#|\/\/)/.test(t))return null;let n=1,m;
    if((m=t.match(/^(\d+)\s*[x×]?\s+(.+)$/i)))[n,t]=[+m[1],m[2]];else if((m=t.match(/^(.+?)\s*[x×]\s*(\d+)$/i)))[n,t]=[+m[2],m[1]];
    return `${n} ${fixName(t)}`;};
  VIEW.layer("importDeck",{id:"import-listes:17",order:20,file:"legacy/import-listes.js",note:""},_imp=>function(txt){const s=String(txt||"");if(/^[A-Za-z2-7]{16,}$/.test(s.trim()))return _imp.apply(this,arguments);
    const out=[];let cur=null;
    for(const raw of s.replace(/\r/g,"").replace(/^﻿/,"").split("\n")){const l=raw.replace(/\t/g," ");if(!l.trim())continue;
      const h=headOf(l);if(h){cur=h[0];out.push(cur+":");if(h[1].trim())for(const part of (cur==="Battlefields"||cur==="Neeko"?splitNames(h[1]):h[1].split(/,\s*(?=\d+\s)/))){const c=cardLine(part);if(c)out.push(c);}continue;}
      if(!cur)continue;const c=cardLine(l);if(c)out.push(c);}
    return _imp.call(this,out.length?out.join("\n"):s);});
})();
