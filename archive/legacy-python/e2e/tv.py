import asyncio
from playwright.async_api import async_playwright
JS='''async(active)=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active=active; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const vex=mkUnit('vexA','O',true); G.bfs[0].units.push(vex);
 const ally=mkUnit('heron','P',true); G.P.base.push(ally);
 // Tideturner jouée par P sur le champ 1 ; P choisit l'unité alliée de la base
 const orig=chooseUnit; chooseUnit=async(s,o)=>{const c=allUnits().filter(o.filter);return c.find(x=>x.k==='heron')||null;};
 await putUnit('P','tide',{where:1});
 chooseUnit=orig;
 const tide=allUnits().find(u=>u.k==='tide');
 return JSON.stringify({active, tide:bfOf(tide), stun:tide.stun, heron:bfOf(allUnits().find(u=>u.k==='heron')), log:G.log.slice(0,3).map(l=>l.t)});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    for a in ["P","O"]: print(await pg.evaluate(JS,a))
    print(e[:3]);await b.close()
asyncio.run(main())
