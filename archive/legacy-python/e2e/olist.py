import asyncio,json
from playwright.async_api import async_playwright
meta=set(x[0] for x in json.load(open('/tmp/mmt/meta_cards.json')))
JS='''()=>{const o=[];for(const [k,c] of Object.entries(C)){if(!/^o\\d/.test(k)||c.token||["rune","legend","bf"].includes(c.type))continue;const d=ODATA[k.slice(1)];o.push([k,c.name||(d&&d.n),c.type,c.e,d?d.txt:"",FX[k]?Object.keys(FX[k]).join(","):"-"]);}return o;}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    o=[x for x in await pg.evaluate(JS) if x[0] not in meta]
    json.dump(o,open('/tmp/ogn_rest.json','w'),ensure_ascii=False)
    for x in o: print(x[0],'|',x[1],'|',x[2],x[3],'|',(x[4] or '')[:230],'| FX:',x[5])
    await b.close()
asyncio.run(main())
