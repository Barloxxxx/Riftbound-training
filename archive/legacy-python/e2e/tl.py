import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const L=mkUnit('u082','P',true); const B=G.bfs.findIndex(b=>b.key!=='rockfall'); G.bfs[B].units.push(L); G.bfs[B].ctrl='P'; G.bfs[B].hidden={k:'blade',owner:'P',turn:G.turnNo-1};
 await moveFx('P',L,-1,'Test'); await flushLater(); if(typeof normCtrl==='function')normCtrl();
 const sp=G.bfs[B].units.filter(u=>u.k==='usprite');
 return JSON.stringify({fx:!!(FX.u082&&FX.u082.onMove),log:G.log.slice(0,4).map(l=>l.t),sprite:sp.length, ready:sp[0]&&sp[0].ready, ctrl:G.bfs[B].ctrl, hidden:!!G.bfs[B].hidden, lillia:bfOf(L)});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    try: print(await asyncio.wait_for(pg.evaluate(JS),20))
    except Exception as x: print("ERR",str(x)[:300])
    print(e[:3]);await b.close()
asyncio.run(main())
