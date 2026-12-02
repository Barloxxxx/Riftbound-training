import asyncio,time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":1200,"height":850}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:300]))
        await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
        await pg.goto("http://localhost:8765/index.html"); await pg.wait_for_timeout(1200)
        await pg.evaluate("localStorage.setItem('rb_toss','0');AI_LEVEL=2;newGame('m_kaisa','m_viktor')"); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.getElementById('mok')?.click()")
        t0=time.time()
        while time.time()-t0<150:
            st=await pg.evaluate("G.over?'over':(G.active==='P'&&G.phase==='action'&&!G.busy&&!G.choose&&!G.combat&&!G.pay)?'me':(G.choose?'ch':'wait')")
            if st=='over':break
            if st=='me':
                # joue une unité si possible, sinon passe ; tour 3 : passe exprès
                await pg.evaluate("(async()=>{try{const u=G.P.hand.find(k=>C[k]&&C[k].type!=='spell'&&C[k].type!=='gear');}catch(e){};playerEndTurn();})()")
            if st=='ch':
                await pg.evaluate("(()=>{const c=G.choose;if(!c)return;const r=c.res;G.choose=null;r(null);})()")
            await pg.evaluate("(()=>{const o=[...document.querySelectorAll('#mbox [data-opt]')][0];if(o)o.click();})()")
            await pg.wait_for_timeout(300)
        print("over",await pg.evaluate("[G.over,G.winner,G.turnNo,ANA.snaps.length,G.P.score,G.O.score]"))
        await pg.evaluate("closeModal();rpReviewNow()"); await pg.wait_for_timeout(500)
        await pg.click('[data-r2="ana"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/tmp/mmt/a0.png")
        t1=time.time()
        await pg.click('[data-ana="go"]')
        while time.time()-t1<400:
            await pg.wait_for_timeout(2000)
            s=await pg.evaluate("JSON.stringify(anaState(REPLAY||rpLoadLast()).st)")
            if 'done' in s: break
        print("analyse",round(time.time()-t1),"s")
        print(await pg.evaluate("JSON.stringify(ANA.res&&ANA.res.turns.map(t=>[t.n,+t.act.toFixed(2),+t.ai.toFixed(2),(t.lines||[]).length]))"), await pg.evaluate("ANA.res&&ANA.res.acc"))
        print(await pg.evaluate("[G.over,G.winner,G.gid,typeof SIM,SIM,AI_LEVEL]"))
        await pg.screenshot(path="/tmp/mmt/a1.png")
        print(await pg.evaluate("JSON.stringify(ANA.res&&ANA.res.turns[0].lines)"))
        print(errs[:5]); await b.close()
asyncio.run(main())
