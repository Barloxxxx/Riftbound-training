import asyncio,json,sys
from playwright.async_api import async_playwright
SL=sys.argv[1].split()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(SL)=>{const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const all=[...Object.entries(C).map(([k,c])=>[k,c.name]),...Object.entries(LEGS).map(([k,c])=>['LEG:'+k,c.name]),...Object.entries(BFS).map(([k,c])=>['BF:'+k,c.name])];
      const banned=typeof BANNED!=='undefined'?BANNED:null;
      return SL.map(sl=>{const m=all.filter(([k,n])=>n&&norm(n)===sl);return [sl,m.map(x=>x[0]).join(',')];});}""",SL)
    used=await pg.evaluate("(()=>{const u={};for(const d of Object.values(DECKS)){for(const k of Object.keys(d.list||{}))u[k]=(u[k]||0)+1;}return u;})()")
    for sl,k in r:
      ks=k.split(',') if k else []
      print(sl, k or '-', 'META' if any(u in used for u in ks) else '')
    await b.close()
asyncio.run(main())
