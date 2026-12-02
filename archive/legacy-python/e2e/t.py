import asyncio
from playwright.async_api import async_playwright
SHIM=open('/tmp/mmt/shim.js').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=await b.new_context(viewport={"width":1300,"height":850})
    await ctx.add_init_script(SHIM)
    await ctx.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await ctx.route("**/unpkg.com/**",lambda r:r.abort())
    pages=[]
    for i,name in enumerate(["Alice","Bob"]):
      pg=await ctx.new_page();errs=[];pg.on("pageerror",lambda e,errs=errs:errs.append(str(e)[:200]))
      pg.errs=errs
      await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
      await pg.evaluate(f"(()=>{{const k='rb_profile_{name}';const _g=LS.get,_s=LS.set;LS.get=(a,b)=>_g(a==='rb_profile'?k:a,b);LS.set=(a,v)=>_s(a==='rb_profile'?k:a,v);const p=profile();p.name='{name}';p.id='{'a1' if i==0 else 'b2'}{name.lower()}';LS.set('rb_profile',p);SOCIAL.client.subscribe(TOP('u/'+p.id));}})()")
      pages.append(pg)
    for pg in pages:
      await pg.evaluate("closeModal()");await pg.click("#hmm");await pg.wait_for_timeout(300)
      await pg.click("[data-mmm=ranked]");await pg.click("[data-mmd=m_kaisa]" if pg==pages[0] else "[data-mmd=m_viktor]")
      await pg.screenshot(path=f"/tmp/mmt/lobby{pages.index(pg)}.png")
      await pg.click("#mmgo")
    await pages[0].wait_for_timeout(1500)
    print(await pages[0].evaluate("$('mmstat')&&$('mmstat').textContent"))
    for pg in pages: print(await pg.evaluate("JSON.stringify([SOCIAL.ok,!!SOCIAL.client,SOCIAL.client&&SOCIAL.client._mmHook,MM.on,MM.mode,MM.sub,Object.keys(MM.seen),profile().id])"))
    await pages[0].screenshot(path="/tmp/mmt/search.png")
    for t in range(30):
      await pages[0].wait_for_timeout(1000)
      st=[await pg.evaluate("!!(G&&G.gid)") for pg in pages]
      if all(st):break
    print("started",st,t)
    await pages[0].wait_for_timeout(4000)
    for i,pg in enumerate(pages):
      print(i,await pg.evaluate("[NET.role,NET.mm&&NET.mm.mode,NET.peerName,NET.peerRk,($('netbar')||{}).textContent,($('mbox')||{}).innerText.slice(0,120)]"),pg.errs[:3])
      await pg.screenshot(path=f"/tmp/mmt/game{i}.png")
    # finish game: host declares win
    await pages[1].evaluate("closeModal()");await pages[0].evaluate("closeModal();G.P.score=8;checkWin();render();syncNow();")
    await pages[0].wait_for_timeout(3000)
    for i,pg in enumerate(pages):
      print(i,await pg.evaluate("JSON.stringify(rkOf())"),await pg.evaluate("($('mbox')||{}).innerText&&$('mbox').innerText.slice(0,300)"))
      await pg.screenshot(path=f"/tmp/mmt/end{i}.png")
    await b.close()
asyncio.run(main())
