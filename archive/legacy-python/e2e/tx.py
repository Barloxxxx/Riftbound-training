import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 G.P.gear=[{gid:991,k:'o060',ready:true},{gid:992,k:'o060',ready:true}];
 const a=mkUnit('raven','P',true), d=mkUnit('raven','O',true),d2=mkUnit('raven','O',true); G.bfs[0].units.push(a,d,d2);
 await XH.attack('P',0,[a],[d,d2]);
 const r1=might(a); G.bfs[0].units.splice(G.bfs[0].units.indexOf(d2),1); const r2=might(d);
 return JSON.stringify({att:r1,defAfterAlone:r2});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS));print(e[:3]);await b.close()
asyncio.run(main())
