import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null;
 G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];});
 const t=mkUnit('raven','P',true); t.mods.push(3); G.bfs[0].units.push(t);
 G.P.hand=['s045']; G.P.runes=[{dom:'Ca',ready:true},{dom:'Ca',ready:true},{dom:'Ca',ready:true}]; pickOptionP=async()=>true; const _pay=pay; pay=async(s,c,sp,l)=>{if(s==='P')return true;return _pay(s,c,sp,l);};
 // capacité du joueur P qui choisit une unité ennemie
 const r=await chooseUnit('O',{prompt:'Test : choisis une unité ennemie',filter:x=>x.owner==='P',ai:c=>c[0]});
 return JSON.stringify({cp:canPay('P',costOf('s045','P'),true),cost:costOf('s045','P'),runes:G.P.runes.length,spt:G.spellTargeting,result:r?nm(r.k):null, hand:G.P.hand, trash:G.P.trash.slice(-1), log:G.log.slice(0,2).map(l=>l.t)});
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    pg.on("dialog",lambda d:d.dismiss())
    # P choisit via UI : on remplace pickUnit humain par l'auto
    await pg.evaluate("()=>{window._origCU=null;}")
    try: print(await asyncio.wait_for(pg.evaluate(JS),20))
    except Exception as x: print("ERR",str(x)[:200])
    print(e[:3]);await b.close()
asyncio.run(main())
