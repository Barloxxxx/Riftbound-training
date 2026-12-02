import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const t=mkUnit('raven','O',true); G.bfs[0].units.push(t); t.mods.push(1);
 await FX.s162.run('P',[t]); const alive=!!locate(t.uid);
 const t2=mkUnit('raven','O',true); G.bfs[0].units.push(t2); await FX.s162.run('P',[t2]);
 return JSON.stringify({buffedAlive:alive, normalDead:!locate(t2.uid)});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS));print(e[:3]);await b.close()
asyncio.run(main())
