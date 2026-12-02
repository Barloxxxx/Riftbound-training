import asyncio,json
from playwright.async_api import async_playwright
JS='''()=>{const txt=k=>{const s=k.slice(1);if(k[0]==="o"&&ODATA[s])return ODATA[s].txt;if(k[0]==="s"&&SDATA[s])return SDATA[s].txt;if(k[0]==="u"&&UDATA[s])return UDATA[s].txt;if(k[0]==="v"&&VRAW[s])return VRAW[s][9];if(k[0]==="r"&&RRAW[s])return RRAW[s][9];return C[k]&&C[k].text||"";};
const o=[];for(const [k,f] of Object.entries(FX)){if(!f)continue;const a=f.acts,g=f.gact;if(!a&&!g)continue;let labels=[];if(Array.isArray(a))labels=a.map(x=>(x.label||"")+"{"+(x.speed||"")+"}");else if(a)labels=["(fn)"];if(g)labels.push("G:"+(g.label||"")+"{"+(g.speed||"")+"}");o.push([k,C[k]?C[k].name:"",labels.join(" || "),txt(k)]);}return o;}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate(JS); json.dump(r,open('/tmp/acts.json','w'),ensure_ascii=False)
    for x in r: print(x[0],'|',x[1],'|',x[2][:150],'|',(x[3] or '')[:200])
    await b.close()
asyncio.run(main())
