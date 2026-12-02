import asyncio,json,sys,time
from playwright.async_api import async_playwright
async def main():
    start=int(sys.argv[1]); end=int(sys.argv[2]); per=int(sys.argv[3]) if len(sys.argv)>3 else 2
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)[:400]))
        cons=[]
        pg.on("console",lambda m: cons.append(m.text[:300]) if m.type in ("error","warning") and "Failed to load" not in m.text else None)
        await pg.goto("file:///home/claude/riftbound/index.html"); await pg.wait_for_timeout(1500)
        await pg.evaluate("localStorage.setItem('rb_toss','0');closeModal()")
        keys=await pg.evaluate("Object.keys(DECKS).filter(k=>DECKS[k].meta)")
        keys=keys[start:end]
        allk=await pg.evaluate("Object.keys(DECKS).filter(k=>DECKS[k].meta)")
        import random; random.seed(start)
        t0=time.time()
        for k in keys:
            opps=random.sample(allk,per)
            for o in opps:
                n0=len(errs)
                try:
                    r=await asyncio.wait_for(pg.evaluate(f"runSimulation('{k}','{o}',1,2).then(R=>JSON.stringify(R.map(x=>({{w:x.win,e:x.err,t:x.turns,s:x.score}}))))"),timeout=120)
                except Exception as ex:
                    r="TIMEOUT "+str(ex)[:100]
                if '"w":null' in r: print("DRAW/LONG",k,o,r[:200],flush=True)
                bad=('"e":null' not in r) or len(errs)>n0
                if bad: print("BAD",k,o,r[:400],errs[n0:][:3],flush=True)
        print("console msgs",len(cons),cons[:15]);print("done",len(keys),"decks in",int(time.time()-t0),"s; page errors",len(errs),flush=True)
        await b.close()
asyncio.run(main())
