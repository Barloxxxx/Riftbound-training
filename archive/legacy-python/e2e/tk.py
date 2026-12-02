import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const d1=mkUnit('raven','O',true), d2=mkUnit('raven','O',true); d1.mods.push(1); d2.mods.push(1); d1.tmp.ki=7; G.bfs[0].units.push(d1,d2);
 const nd=need(d1);
 const j=mkUnit('o202','O',true); G.O.base.push(j); const m0=might(j);
 G.O.hand=['raven','raven','raven']; G.P.hand=['raven'];
 await FX.o201.run('O');
 return JSON.stringify({needWithKi:nd, jinxGain:might(j)-m0});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    try: print(await asyncio.wait_for(pg.evaluate(JS),20))
    except Exception as x: print("ERR",str(x)[:200])
    print(e[:3]);await b.close()
asyncio.run(main())
