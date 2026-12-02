import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(800)
    r=await pg.evaluate("""async()=>{const q=s=>document.querySelector(s);const out=[];for(let i=0;i<2;i++){showSealed();const home=!!q('[data-scset=ogn]');q('[data-scset=ogn]').click();q('[data-sc=allopen]').click();out.push([home,JSON.parse(localStorage.getItem('rb_sealed')).packs[0].join()]);q('[data-sc=new]').click();out.push(!!q('[data-scset]'));q('[data-sc=close]').click();}return [out[0][0],out[2][0],out[0][1]!==out[2][1],out[1]];}""")
    print(r,errs[:2]);await b.close()
asyncio.run(main())
