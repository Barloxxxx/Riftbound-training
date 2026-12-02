import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const out={};
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null; G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});
 const vex=mkUnit('vexA','O',true); G.bfs[0].units.push(vex); G.bfs[0].ctrl='O';
 const moc=mkUnit('u055','O',true); G.O.base.push(moc);
 const her=mkUnit('o059','O',false); G.O.base.push(her);
 await putUnit('P','heron',{where:1}); await new Promise(r=>setTimeout(r,50)); if(typeof flushLater==='function') await flushLater();
 const h=allUnits().find(u=>u.k==='heron');
 out.vexMock={heronStun:h.stun, mockAt:bfOf(moc), herald:[her.ready,her.mods.length]};
 // déplacements par effet
 await moveFx('P',h,-1,'Test'); out.ownMove=bfOf(h);
 await moveFx('O',h,-1,'Test'); out.enemyMove=bfOf(h);
 // Deflect via capacité
 const poro=mkUnit('poro','P',true); G.bfs[1].units.push(poro);
 for(let i=0;i<2;i++){const r=G.O.runeDeck&&G.O.runeDeck.shift();if(r){r.ready=true;G.O.runes.push(r);}} const runesBefore=G.O.runes.length;
 G.O.runes.forEach(r=>r.ready=true);
 const pick=await chooseUnit('O',{prompt:'t',filter:x=>x.owner==='P',ai:c=>c.find(x=>x.k==='poro')||c[0]});
 out.deflect={picked:pick&&pick.k, runes:[runesBefore,G.O.runes.length], log:G.log[0].t};
 // Irelia redressée par un effet
 const ir=mkUnit('irelia','P',false); G.P.base.push(ir); readyU(ir,'P'); await new Promise(r=>setTimeout(r,50)); if(typeof flushLater==='function') await flushLater();
 out.irelia=[ir.ready,ir.mods];
 return JSON.stringify(out);
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS))
    print(e[:3]);await b.close()
asyncio.run(main())
