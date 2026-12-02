import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page(accept_downloads=True);errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(800)
    await pg.evaluate("()=>{try{closeModal()}catch(e){};showDeckManager()}")
    print(await pg.evaluate("()=>$('expallbtn')&&$('expallbtn').textContent"))
    async with pg.expect_download() as dl: await pg.evaluate("()=>$('expallbtn').click()")
    d=await dl.value; path=await d.path(); t=open(path).read()
    print(t.count("==="),t.count("Code : "),len(t)); print(t[:700])
    # réimport : chaque bloc texte doit redonner la même liste
    print(await pg.evaluate("()=>[$('mbox').innerHTML.slice(0,200),$('modal').className]"))
    r=await pg.evaluate(open('/home/claude/scripts/expcheck.js').read(),t)
    print(r,errs[:2]);await b.close()
asyncio.run(main())
