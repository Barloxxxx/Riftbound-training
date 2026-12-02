import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page()
    errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(800)
    r=await pg.evaluate("""async()=>{const out=[];for(let i=0;i<PUZZLES.length;i++){startPuzzle(i);closeModal();const h=G.P.hand.length,sc=G.O.score;draw('P');drawN('P',2,'Test');out.push([i,G.P.deck.length,G.P.hand.length-h,G.O.score-sc]);}return out;}""")
    print(r, errs[:3]); await b.close()
asyncio.run(main())
