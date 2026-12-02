import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const a=mkUnit('raven','P',true); G.bfs[0].units.push(a); await FX.u063.run('O',[a]); const ecl=might(a);
 const b=mkUnit('raven','O',true); G.bfs[0].units.push(b); await FX.stupefy.run('O',[b]); await FX.stupefy.run('O',[b]); const stup=might(b);
 const c=mkUnit('raven','O',true); c.mods.push(2); G.bfs[0].units.push(c); await FX.smoke.run('O',[c]); c.mods.splice(0,1); const yi=might(c);
 return JSON.stringify({eclipse:ecl, stupefyTwice:stup, smokeThenLoseBuff:yi});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS));print(e[:3]);await b.close()
asyncio.run(main())
