import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:300]))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(2500)
    print(e[:5]);print(await pg.evaluate("[!!document.querySelector('#home .hgrid4'),!!$('hmm'),typeof showMM]"))
    await b.close()
asyncio.run(main())
