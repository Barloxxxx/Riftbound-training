# Test de l'import de decks : pour chacun des 54 decks méta, export en code puis réimport,
# et import en texte sous plusieurs formats de sites (en-têtes avec nombre, « 3x », « x3 », codes de carte, puces, tabulations).
import asyncio, json, sys
from playwright.async_api import async_playwright
PAGE = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/riftbound/index.html"
JS = '''()=>{const R={F:'Fury',Ca:'Calm',M:'Mind',B:'Body',Ch:'Chaos',Or:'Order'};const res={ok:0,bad:[]};
 const codeOf=n=>{const c=Object.entries(RB_CODES).find(([,v])=>v[0]===n);return c?c[0]:null;};
 for(const [key,D] of Object.entries(DECKS)){if(!/^m_/.test(key))continue;const L=LEGS[D.legend];
  const main=Object.entries(D.list).filter(([,n])=>n),bf=D.bfs.map(x=>BFS[x].name),ru=Object.entries(D.runes);
  const exp=main.reduce((a,[,n])=>a+n,0);
  const V={
   code:deckToCode({legend:D.legend,champ:D.champ,list:D.list,bfs:D.bfs,runes:D.runes,side:D.side||{},neeko:D.neeko||[]}),
   texte:['Legend:','1 '+L.name,'Champion:','1 '+C[D.champ].name,'MainDeck:',...main.map(([k,n])=>n+' '+C[k].name),'Battlefields:',...bf.map(x=>'1 '+x),'Runes:',...ru.map(([d,n])=>n+' '+R[d]+' Rune')].join('\\n'),
   entetes:['LEGEND (1)','- 1 '+L.name,'MAIN DECK ('+exp+')',...main.map(([k,n])=>'- '+n+'x '+C[k].name),'BATTLEFIELDS (3)',...bf.map(x=>'- '+x),'RUNES (12)',...ru.map(([d,n])=>'- '+R[d]+' Rune x'+n)].join('\\n'),
   codes:['Legend:','1 '+(L.id?L.id.toUpperCase():L.name),'MainDeck:',...main.map(([k,n])=>n+'\\t'+(codeOf(C[k].name)||C[k].name)),'Battlefields:',...bf.map(x=>'1 '+x),'Runes:',...ru.map(([d,n])=>n+' '+R[d]+' Rune')].join('\\r\\n'),
  };
  for(const [f,t] of Object.entries(V)){let r;try{r=importDeck(t);}catch(e){res.bad.push([key,f,'plantage '+String(e).slice(0,80)]);continue;}
   if(r.err){res.bad.push([key,f,r.err]);continue;}
   const got=Object.values(r.deck.list).reduce((a,b)=>a+b,0),gotR=Object.values(r.deck.runes).reduce((a,b)=>a+b,0);
   if(r.deck.legend!==D.legend||got!==exp||r.deck.bfs.length!==D.bfs.length||gotR!==ru.reduce((a,[,n])=>a+n,0)||r.unknown.length)res.bad.push([key,f,{leg:r.deck.legend===D.legend,cartes:got+'/'+exp,bfs:r.deck.bfs.length,runes:gotR,inconnues:r.unknown.slice(0,3)}]);else res.ok++;}}
 return JSON.stringify(res);}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file://" + PAGE); await pg.wait_for_timeout(1500)
        r = json.loads(await pg.evaluate(JS))
        # interface : ouvrir « Importer une liste », revenir avec « Retour », puis fermer
        await pg.evaluate("()=>showDeckManager()"); await pg.click("#dimp"); await pg.wait_for_timeout(200)
        await pg.click("#dback"); await pg.wait_for_timeout(200)
        t1 = await pg.evaluate("()=>document.querySelector('#mbox h2').textContent")
        await pg.click("#dclose"); await pg.wait_for_timeout(200)
        shown = await pg.evaluate("()=>document.getElementById('modal').classList.contains('show')")
        ui_ok = t1 == "Mes decks" and not shown
        print("Fenêtre d'import : Retour puis Fermer", "OK" if ui_ok else f"ÉCHEC ({t1}, toujours ouverte={shown})")
        if not ui_ok: r['bad'].append(['interface','retour/fermer',t1])
        print(f"{r['ok']} imports corrects ; {len(r['bad'])} en échec ; erreurs de page : {len(errs)}")
        for x in r['bad'][:20]: print("  ", x)
        await b.close(); sys.exit(1 if r['bad'] or errs else 0)
asyncio.run(main())
