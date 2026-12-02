import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame(Object.keys(DECKS).find(k=>DECKS[k].legend==='azir'),'m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const holder=mkUnit('raven','P',true); holder.gear.push({k:'doran',turn:0}); G.P.base.push(holder);
 G.P.gearFree=['bfsword']; G.P.runes=[{dom:'Or',ready:true},{dom:'Or',ready:true},{dom:'Ca',ready:true},{dom:'Ca',ready:true}];
 const seen=[]; const _co=chooseOpt; chooseOpt=async(s,o)=>{seen.push({t:o.title,opts:o.options.map(x=>x.label)});return o.options[0].value;};
 const _pay=pay; pay=async(s,c,sp,l)=>s==='P'?true:_pay(s,c,sp,l);
 const sand=await putUnit('P','sand',{isCard:false});
 kill(sand); checkDeaths(); const afterDeath=[...G.P.gearFree];
 G.P.playedGear=true; G.P.legendReady=true; seen.length=0; const n0=G.P.base.length;
 await runP(async()=>{await putUnit('P','sand',{isCard:false});});
 chooseOpt=_co;
 return JSON.stringify({seen, sandGear:sand.gear.map(g=>g.k), free:G.P.gearFree, holder:holder.gear.map(g=>g.k), might:might(sand),afterDeath,seen2:seen.length});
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
