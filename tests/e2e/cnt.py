import asyncio,json
from playwright.async_api import async_playwright
meta=set(x[0] for x in json.load(open('/tmp/mmt/meta_cards.json')))
JS='''()=>{const o={};for(const [k,c] of Object.entries(C)){if(c.token||c.type==="rune"||c.type==="legend"||c.type==="bf")continue;const set=/^o/.test(k)?"Origins":/^s/.test(k)?"Spiritforged":/^u/.test(k)?"Unleashed":/^v/.test(k)?"Vendetta":/^r/.test(k)?"Radiance":"base";o[k]=[set,c.type,!!c.banned];}return o;}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    o=await pg.evaluate(JS)
    from collections import Counter
    tot=Counter();rest=Counter();ban=0
    for k,(s,ty,bn) in o.items():
      if bn: ban+=1;continue
      tot[s]+=1
      if k not in meta: rest[s]+=1
    print("total",sum(tot.values()),dict(tot));print("reste",sum(rest.values()),dict(rest));print("bannies",ban)
    await b.close()
asyncio.run(main())
