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
      pg=await ctx.new_page();errs=[];pg.on("pageerror",lambda e,errs=errs:errs.append(str(e)[:200]));pg.errs=errs
      await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
      await pg.evaluate(f"(()=>{{const k='rb_profile_{name}';const _g=LS.get,_s=LS.set;LS.get=(a,b)=>_g(a==='rb_profile'?k:a,b);LS.set=(a,v)=>_s(a==='rb_profile'?k:a,v);const p=profile();p.name='{name}';p.id='{'a1' if i==0 else 'b2'}{name.lower()}';LS.set('rb_profile',p);SOCIAL.client.subscribe(TOP('u/'+p.id));}})()")
      pages.append(pg)
    for pg in pages:
      await pg.evaluate("closeModal();mmStart('ranked','m_kaisa')")
    for t in range(30):
      await pages[0].wait_for_timeout(1000)
      if all([await pg.evaluate("!!(typeof G!==\"undefined\"&&G&&G.gid&&G.turnNo>=1&&G.phase!=='mulligan')") for pg in pages]):break
      # answer toss/mulligan automatically
      for pg in pages:
        await pg.evaluate("(()=>{if(!G||!$('modal').classList.contains('show'))return;const bs=[...document.querySelectorAll('#mbox button')].filter(x=>!x.disabled&&!/✕|Fermer|Quitter|Abandon/.test(x.textContent));const b=bs.find(x=>/Garder|Valider|Je commence|Confirmer/.test(x.textContent))||bs[0];if(b)b.click();})()")
    print("t",t)
    for pg in pages: await pg.screenshot(path=f"/tmp/mmt/c{pages.index(pg)}.png")
    print(await pages[0].evaluate("JSON.stringify({ph:G.phase,a:G.active,t:G.turnNo,w:clkWaiting(),P:CLK.P,O:CLK.O,pend:[...NET.pending.values()].map(q=>q.kind),modal:$('modal').classList.contains('show')&&$('mbox').innerText.slice(0,80)})"))
    print(await pages[1].evaluate("JSON.stringify({clk:CLK.g,modal:$('modal').classList.contains('show')&&$('mbox').innerText.slice(0,80),el:$('rkclock')&&$('rkclock').innerText})"))
    # host runs out of time
    act=await pages[0].evaluate("G.active")
    hp=pages[0]
    await hp.evaluate("CLK[G.active==='P'?'P':'O']=2")
    await hp.wait_for_timeout(4000)
    print("after timeout",await hp.evaluate("JSON.stringify({a:G.active,t:G.turnNo,P:CLK.P,O:CLK.O,sP:CLK.sP,sO:CLK.sO,w:clkWaiting()})"),act)
    print(await pages[1].evaluate("$('rkclock')&&$('rkclock').innerText"))
    for k in range(4):
      await hp.evaluate("if(clkWaiting())CLK[clkWaiting()]=0.5")
      await hp.wait_for_timeout(2500)
      print(await hp.evaluate("JSON.stringify({a:G.active,t:G.turnNo,sP:CLK.sP,sO:CLK.sO,over:G.over,win:G.winner,w:clkWaiting()})"))
    await hp.wait_for_timeout(5000)
    for pg in pages:
      print(await pg.evaluate("JSON.stringify([rkOf(),rkPending(),Object.keys(RKB.list)])"), pg.errs[:3])
    g=pages[1]
    print("snap size",await pages[0].evaluate("ANA.snaps.map(x=>ser(x.g).length)"))
    await g.evaluate("closeModal();rpReviewNow()");await g.wait_for_timeout(400)
    await g.click('[data-r2="ana"]');await g.wait_for_timeout(300)
    print(await g.evaluate("JSON.stringify([NET.role,G&&G.gid,REPLAY&&REPLAY.meta.gid,ANA.gid,anaState(REPLAY)])"))
    await g.click('[data-ana="go"]')
    for k in range(60):
      await g.wait_for_timeout(1000)
      st=await g.evaluate("JSON.stringify(anaState(REPLAY))")
      if 'done' in st:break
    print(k,await g.evaluate("JSON.stringify(ANA.res&&ANA.res.turns.map(t=>[t.n,+t.act.toFixed(2),+t.ai.toFixed(2),t.lines]))"))
    await g.screenshot(path="/tmp/mmt/ga.png")
    await g.evaluate("document.getElementById('rp2')&&document.getElementById('rp2').remove()")
    await pages[1].evaluate("closeModal();LADDER_TAB='ranked';showHome&&showHome('friends');drawHome()")
    await pages[1].wait_for_timeout(800)
    el=await pages[1].query_selector(".ldtable");
    await (el.scroll_into_view_if_needed() if el else pages[1].wait_for_timeout(1));await pages[1].wait_for_timeout(300);await pages[1].screenshot(path="/tmp/mmt/lb.png")
    await pages[1].screenshot(path="/tmp/mmt/c_end.png")
    await b.close()
asyncio.run(main())
