import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const dk=l=>Object.keys(DECKS).find(k=>DECKS[k].legend===l);
 const R={};
 // Riven : jeton sur un champ contrôlé -> prêt
 newGame(dk('riven'),dk('azir')); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.bfs[0].units=[];G.bfs[0].ctrl='P'; const t=addToken('P','recruit',0); R.rivenToken=t.ready;
 const t2=addToken('P','recruit',-1); R.rivenBase=t2.ready;
 // Akali : déplacement (pas rappel) + redresse si Empowered
 newGame(dk('azir'),dk('akali')); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.bfs.forEach(b=>b.units=[]);G.O.base=[];G.P.base=[];
 const a=mkUnit('raven','O',false); G.bfs[0].units.push(a); G.O.lpw=true;
 let moved=0;const _m=XH.moved;XH.moved=async(s,m,d)=>{moved++;return _m(s,m,d);};
 const L=LEGS.akali.act; const _c=chooseUnit; chooseUnit=async(s,o)=>a;
 await L.run('O'); chooseUnit=_c; XH.moved=_m;
 R.akaliMoved=moved; R.akaliBase=bfOf(a)<0; R.akaliReady=a.ready;
 // Ezreal : légende/équipement ne comptent pas
 newGame(dk('azir'),dk('ezreal')); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.O.chosenEnemy=1; const _ul=legActs; legActs=s=>[{label:'x',cost:{e:0,p:{}},can:()=>true,run:async()=>{G.O.chosenEnemy++;}}]; G.O.legendReady=true;
 await useLegend('O',0); legActs=_ul; R.ezrAfterLeg=G.O.chosenEnemy; R.ezrReaction=!!LEGS.ezreal.act.reaction;
 return JSON.stringify(R);
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    try: print(await asyncio.wait_for(pg.evaluate(JS),30))
    except Exception as x: print("ERR",str(x)[:300])
    print(e[:3]);await b.close()
asyncio.run(main())
