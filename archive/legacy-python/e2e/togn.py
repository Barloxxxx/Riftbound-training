import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const R={};newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 const clr=()=>{G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});G.combat=null;};
 clr(); const kg=mkUnit('o190','O',true); G.O.base.push(kg); const v=mkUnit('o210','O',true); G.O.base.push(v); kill(kg); checkDeaths(); R.kogBase=v.dmg;
 clr(); const e=mkUnit('o210','P',true); G.bfs[0].units.push(e); G.bfs[0].ctrl='P'; let mv=0;const _m=XH.moved;XH.moved=async(s,m,d)=>{mv++;return _m(s,m,d);};
 await FX.o191.onPlay(mkUnit('o191','O',true),'O',{}); XH.moved=_m; R.marauderMoved=mv; R.marauderBase=bfOf(e);
 clr(); const t=mkUnit('o210','P',true); G.bfs[1].units.push(t); await FX.o203.run('O',[t]); R.possReady=t.ready; R.possOwner=t.owner; kill(t); checkDeaths(); R.possTrash=G.P.trash.includes('o210');
 R.guillAny=FX.o254.tg[0].who;
 clr(); const m=mkUnit('o113','O',true); G.O.base.push(m); G.O.gear=[{gid:999,k:'o120',ready:true}]; const _co=chooseOpt; chooseOpt=async(s,o)=>o.options.find(x=>x.value&&x.value[0]==='g').value;
 await FX.o113.acts[0].run(m,'O'); chooseOpt=_co; R.malzGear=G.O.gear.length; R.malzPool=G.O.pool.X;
 return JSON.stringify(R);}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    try: print(await asyncio.wait_for(pg.evaluate(JS),30))
    except Exception as x: print("ERR",str(x)[:300])
    print(e[:3]);await b.close()
asyncio.run(main())
