import asyncio,json
from playwright.async_api import async_playwright
JS='''()=>{const en={};const add=(n,t)=>{if(n&&t&&!en[n.toLowerCase()])en[n.toLowerCase()]=t;};
for(const D of [typeof ODATA!=="undefined"?ODATA:{},typeof SDATA!=="undefined"?SDATA:{},typeof UDATA!=="undefined"?UDATA:{}])for(const d of Object.values(D))if(/^(bf|battlefield)$/i.test(d.t||""))add(d.n,d.txt);
for(const A of [typeof VRAW!=="undefined"?VRAW:{},typeof RRAW!=="undefined"?RRAW:{}])for(const r of Object.values(A))if(/^(bf|battlefield)$/i.test(r[2]||""))add(r[0],r[9]);
return Object.entries(BFS).map(([k,b])=>[k,b.name,b.eff,en[(b.name||"").toLowerCase()]||""]);}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate(JS); json.dump(r,open('/tmp/bfs.json','w'),ensure_ascii=False)
    for x in r: print(x[0],'|',x[1],'|',x[3][:220])
    await b.close()
asyncio.run(main())
