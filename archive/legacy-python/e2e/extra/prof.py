import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(1500)
    r=await pg.evaluate("""()=>{try{closeModal()}catch(e){};const P=profile();P.history=[{mode:'ia',win:true,me:'Riven',meKey:'m_riven',opp:'Akali',lvl:2,t:Date.now()}];saveProfile(P);HOME_TAB='profile';drawHome();showDecklist('m_riven');const sd=$('mbox').innerText.slice(0,60);closeModal();return sd+' // '+ [...document.querySelectorAll('#home h3')].map(h=>h.textContent).join(' | ')+'\\n'+(document.querySelector('#home').innerText.match(/.{0,80}[Mm]atchup.{0,80}/g)||[]).join('\\n');}""")
    print(r,errs[:3]);await b.close()
asyncio.run(main())
