import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome");pg=await b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)+" @ "+(e.stack or "")[:300]))
    await pg.goto("file:///home/claude/riftbound/index.html");await pg.wait_for_timeout(1200)
    r=await pg.evaluate("""async()=>{newGame('m_riven','m_viktor');await new Promise(r=>setTimeout(r,300));closeModal();
      G.active='P';G.phase='action';G.prio='P';G.combat=null;
      G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});
      const mine=mkUnit('o210','P',true);G.bfs[0].units.push(mine);G.bfs[0].ctrl='P';
      const foe=mkUnit('o210','O',true);G.O.base.push(foe);
      G.P.hand=['blitz'];G.P.runes=Array.from({length:8},()=>({dom:'Ca',ready:true}));G.P.pool={e:10,p:{Ca:5}};
      const opts=playOptionsP('blitz',{from:'hand'}).map(o=>o.label);
      const o=playOptionsP('blitz',{from:'hand'}).find(o=>/champ contrôlé/.test(o.label));
      chooseUnit=async(s,q)=>{const c=allUnits().filter(q.filter);return c[0]||null;};
      pay=async()=>true;if(o) o.go(); await new Promise(r=>setTimeout(r,1500));
      const bl=allUnits().find(u=>u.k==='blitz');
      return {modal:$('modal').className+' '+$('mbox').innerText.slice(0,120),opts,blitzAt:bl&&bfOf(bl),foeAt:bfOf(foe),combat:!!G.combat,att:G.combat&&G.combat.att,log:G.log.slice(-6).map(x=>x.t||x.msg||x.txt||JSON.stringify(x).slice(0,90))};}""")
    print(r,errs[:3]);await b.close()
asyncio.run(main())
