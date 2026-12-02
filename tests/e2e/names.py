import asyncio,json,sys
from playwright.async_api import async_playwright
NAMES=json.loads(sys.argv[1])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page()
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""(N)=>{const out=[];for(const n of N){const e=Object.entries(C).filter(([k,c])=>c.name&&c.name.toLowerCase().startsWith(n.toLowerCase()));
      const L=Object.entries(typeof LEGS!=='undefined'?LEGS:{}).filter(([k,c])=>c.name&&c.name.toLowerCase().startsWith(n.toLowerCase()));
      const B=Object.entries(typeof BFS!=='undefined'?BFS:{}).filter(([k,c])=>c.name&&c.name.toLowerCase().startsWith(n.toLowerCase()));
      out.push([n,e.map(([k,c])=>k+' | '+c.text),L.map(([k,c])=>'LEG '+k+' | '+(c.text||'')),B.map(([k,c])=>'BF '+k+' | '+(c.text||''))]);}return out;}""",NAMES)
    for n,e,l,bb in r:
      print('##',n); [print('  ',x[:330]) for x in e+l+bb]
    await b.close()
asyncio.run(main())
