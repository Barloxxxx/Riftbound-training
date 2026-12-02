import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(()=>{const u={};for(const [dk,d] of Object.entries(DECKS)){if(!dk.startsWith('m_'))continue;for(const k of Object.keys(d.list||{}))u[k]=(u[k]||0)+1;}
      return Object.entries(u).sort((a,b)=>b[1]-a[1]).map(([k,n])=>[k,n,C[k]?C[k].name:k,C[k]?C[k].type:'']);})()""")
    json.dump(r,open('/tmp/mmt/meta_cards.json','w'))
    print(len(r)); print(r[:60])
    await b.close()
asyncio.run(main())
