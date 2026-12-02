import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const dk=l=>Object.keys(DECKS).find(k=>DECKS[k].legend===l);const R={};
 newGame(dk('azir'),dk('jhin')); await new Promise(r=>setTimeout(r,300)); closeModal();
 // channel prêt (Jhin)
 const n0=G.O.runes.length; channelN('O',2,'test',true); R.readyChannel=G.O.runes.slice(n0).map(r=>r.ready);
 channelN('O',1,'test'); R.exhChannel=G.O.runes[G.O.runes.length-1].ready;
 // Fortified : shield retiré après le combat
 G.bfs.forEach(b=>b.units=[]); G.bfs[0].key='fortified'; const d=mkUnit('raven','O',true); G.bfs[0].units.push(d); G.bfs[0].ctrl='O';
 const a=mkUnit('raven','P',true); G.bfs[0].units.push(a);
 d.tmp.shield=2; d.tmp.fortSh=2; G.combat={b:0,att:'P'}; const mDef=might(d);
 try{await resolveCombat();}catch(e){R.err=String(e);}
 R.fortShieldAfter=(d.tmp.shield||0); R.fortFlag=!!d.tmp.fortSh;
 // Ripper's Bay : jeton renvoyé
 G.combat=null; G.bfs.forEach(b=>b.units=[]); G.bfs[1].key='rippers'; const t=addToken('O','recruit',1); G.bfs[1].ctrl='O';
 let asked=0; const _pm=payMaybe; payMaybe=async(...x)=>{asked++;return false;}; bounce(t); await flushLater(); payMaybe=_pm; R.rippersToken=asked;
 return JSON.stringify(R);
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    try: print(await asyncio.wait_for(pg.evaluate(JS),30))
    except Exception as x: print("ERR",str(x)[:300])
    print(e[:3]);await b.close()
asyncio.run(main())
