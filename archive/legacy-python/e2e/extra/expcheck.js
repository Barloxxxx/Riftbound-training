(t)=>{const blocks=t.split(/\n(?==== )/).slice(1);let ok=0;const bad=[];
for(const bl of blocks){const lines=bl.split('\n');const head=lines[0];const txt=lines.filter(l=>!l.startsWith('===')&&!l.startsWith('Code')).join('\n');
 const k=Object.keys(DECKS).find(k=>DECKS[k].meta&&('=== '+(DECKS[k].title||DECKS[k].name||k)+' ===')===head);const D=DECKS[k];
 const L=typeof D.list==='string'?JSON.parse(D.list):D.list;const n1=Object.values(L).reduce((a,b)=>a+b,0);
 const d=importDeck(txt);const n2=d.deck?Object.values(d.deck.list).reduce((a,b)=>a+b,0):-1;
 if(d.deck&&d.deck.legend===D.legend&&n1===n2&&!(d.unknown||[]).length)ok++;else bad.push(head+' '+n1+'/'+n2+' '+(d.err||'')+JSON.stringify(d.unknown||[]));}
return [ok,blocks.length,bad.slice(0,5)];}
