import asyncio,json
from playwright.async_api import async_playwright
JS='''()=>{const out=[];const add=(n,t)=>{if(/channel/i.test(t||""))out.push(n+" :: "+t.replace(/\\s+/g," ").slice(0,260));};
for(const D of [ODATA,SDATA,UDATA])for(const d of Object.values(D))add(d.n,d.txt);
for(const A of [VRAW,RRAW])for(const r of Object.values(A))add(r[0],r[9]);return out;}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    for x in await pg.evaluate(JS): print(x)
    await b.close()
asyncio.run(main())
