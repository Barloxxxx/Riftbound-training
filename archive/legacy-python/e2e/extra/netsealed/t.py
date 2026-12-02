import asyncio
from playwright.async_api import async_playwright
SETUP="""async()=>{localStorage.clear();showSealed();const q=s=>document.querySelector(s);q('[data-scset=ogn]').click();await new Promise(r=>setTimeout(r,100));q('[data-sc=allopen]').click();q('[data-sc=auto]').click();await new Promise(r=>setTimeout(r,100));const b=q('[data-sc=net]');if(!b||b.disabled)return 'nonet';b.click();return JSON.stringify(Object.keys(DECKS.sealed_net.list).slice(0,3));}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--allow-file-access-from-files"]);pg=await b.new_page()
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/scripts/netsealed/h.html");await pg.wait_for_timeout(2500)
    H=pg.frame_locator("#h");fr=[f for f in pg.frames if "mock=" in f.url];h=[f for f in fr if "host" in f.url][0];g=[f for f in fr if "guest" in f.url][0]
    for f in (h,g):
      await f.evaluate("()=>{try{closeModal()}catch(e){}}")
    print("H",await h.evaluate(SETUP));print("G",await g.evaluate(SETUP))
    await h.evaluate("()=>{document.getElementById('ncreate').click();}");await pg.wait_for_timeout(200)
    print("hostdeck sel",await h.evaluate("()=>{const e=document.querySelector('[data-nd].on');return e&&e.dataset.nd}"))
    await h.evaluate("()=>document.getElementById('ngo').click()");await pg.wait_for_timeout(500)
    await g.evaluate("()=>{document.getElementById('njoin').click();}");await pg.wait_for_timeout(200)
    await g.evaluate("()=>{document.getElementById('ncode').value='mock1';document.getElementById('ngo').click();}");await pg.wait_for_timeout(2500)
    r=await h.evaluate("()=>[G.P.deckKey,G.O.deckKey,JSON.stringify(DECKS[G.O.deckKey].list)===JSON.stringify(JSON.parse(localStorage.getItem('rb_sealed_net')||'{}').list),NET.on]")
    gl=await g.evaluate("()=>JSON.stringify(DECKS[G.O? 'net_sguest':'x']&&DECKS.net_sguest.list)")
    gown=await g.evaluate("()=>localStorage.getItem('rb_sealed_net')&&JSON.stringify(JSON.parse(localStorage.getItem('rb_sealed_net')).list)")
    print("host",r);print("guest deck matches own", gl==gown, await g.evaluate("()=>[G&&G.P&&G.P.deckKey,G&&G.O&&G.O.deckKey,DECKS.sealed_net&&DECKS.sealed_net.title]"))
    print("hostP", await h.evaluate("()=>Object.keys(DECKS[G.P.deckKey].list).slice(0,3)"), "guestP", await g.evaluate("()=>Object.keys(DECKS[G.P.deckKey].list).slice(0,3)"));print(errs[:3]);await b.close()
asyncio.run(main())
