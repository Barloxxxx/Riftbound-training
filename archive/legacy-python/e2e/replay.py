import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{const R={};window.confirm=()=>true;newGame('m_kaisa','m_viktor');await new Promise(r=>setTimeout(r,300));document.getElementById('mok').click();
 for(let i=0;i<400&&!(!SIM&&G.active==='P'&&G.phase==='action'&&!G.busy);i++){await new Promise(r=>setTimeout(r,50));}
 R.phase=[G.active,G.phase,G.turnNo];R.snap=!!TURN_SNAP;R.can=canReplayTurn();
 const h0=G.P.hand.slice(),s0=G.P.score;G.P.hand.splice(0,2);G.P.score+=3;render();R.btn=!document.getElementById('replayturn').disabled;
 replayTurn();R.restored=[JSON.stringify(G.P.hand)===JSON.stringify(h0),G.P.score===s0,G.replayed];
 G.over=true;G.winner='O';render();R.canOver=canReplayTurn();replayTurn();R.afterOver=[G.over,G.P.score===s0];
 const t=G.turnNo;document.getElementById('endturn').click();for(let i=0;i<400&&!(!SIM&&G.active==='P'&&G.phase==='action'&&G.turnNo>t&&!G.busy);i++){await new Promise(r=>setTimeout(r,50));if(G.combat&&!G.busy)onResolveClick();}R.continued=[G.active,G.phase,G.turnNo>t,!!TURN_SNAP&&TURN_SNAP.turn===G.turnNo];
 return JSON.stringify(R);}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]);pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(1500);await pg.evaluate("()=>{localStorage.setItem('rb_toss','0');closeModal()}")
    print(await asyncio.wait_for(pg.evaluate(JS),60),e);await b.close()
asyncio.run(main())
