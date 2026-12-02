import asyncio,json,sys
from playwright.async_api import async_playwright
ks=sys.argv[1].split(',')
JS='''(ks)=>ks.map(k=>{const c=C[k];const o={};for(const [a,v] of Object.entries(c||{}))if(!["text","img","name","doms","tags","art"].includes(a))o[a]=typeof v==="function"?"fn":v;return k+" "+JSON.stringify(o).slice(0,300);})'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    for x in await pg.evaluate(JS,ks): print(x)
    await b.close()
asyncio.run(main())
