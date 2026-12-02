import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""()=>{const out={};try{closeModal()}catch(e){};showHome&&showHome();out.hmm=$('hmm')&&$('hmm').textContent;out.hl=$('hladder')&&$('hladder').textContent;
      showMM();out.mm=$('mbox').innerText.slice(0,200);closeModal();HOME_TAB='friends';drawHome();out.ld=($('ladder')&&$('ladder').innerText.slice(0,250));out.bad=/\\bElo\\b|Classé\\b/.test(document.body.innerText);return out;}""")
    for k,v in r.items(): print(k,":",v)
    print(errs[:3]);await b.close()
asyncio.run(main())
