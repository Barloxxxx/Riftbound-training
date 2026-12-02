import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 G.O.gear=[{gid:9,k:'v045',ready:true,pw:true}];
 const c=costOf('blade','P',{free:true});
 const h=mkUnit('o059','P',true); G.P.base.push(h); h.ready=false;
 const t=mkUnit('raven','O',true); G.bfs[0].units.push(t); t.stun=true;
 stunBy('P',t); 
 return JSON.stringify({hiddenCost:c, heraldReady:h.ready});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS));print(e[:3]);await b.close()
asyncio.run(main())
