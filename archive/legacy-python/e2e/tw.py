import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const out={};
 // 1) Lonely Poro + autre allié meurent ensemble : pas de pioche
 const poro=mkUnit('s036','P',true), sen=mkUnit('raven','P',true); G.bfs[0].units.push(poro,sen);
 poro.dmg=9; sen.dmg=9; let h=G.P.hand.length; checkDeaths(); await flushLater(); out.poroWithPeer=G.P.hand.length-h;
 const poro2=mkUnit('s036','P',true); G.bfs[0].units.push(poro2); poro2.dmg=9; h=G.P.hand.length; checkDeaths(); await flushLater(); out.poroAlone=G.P.hand.length-h;
 // 2) Smoke Screen figé puis +2
 const t=mkUnit('raven','O',true); G.bfs[1].units.push(t); t.mods.push(2); // 4
 await FX.smoke.run('P',[t]); out.smoked=might(t); t.mods.push(2); out.afterBuff=might(t);
 // 3) Deathgrip
 const a=mkUnit('raven','P',true), b=mkUnit('raven','P',true); G.P.base.push(a,b);
 await FX.deathgrip.run('P',[a,b]); out.dg=might(b); out.aDead=!locate(a.uid);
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
