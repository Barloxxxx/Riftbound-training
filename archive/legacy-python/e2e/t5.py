import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const out={};
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null; G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});
 // Lotus Trap
 const a=mkUnit('heron','O',true),b=mkUnit('poro','O',true); a.tmp.double=true; G.bfs[0].units.push(a,b);
 assign(9,[a,b],false); out.lotus=[might(a),a.dmg,might(b),b.dmg];
 // Elder Dragon
 G.bfs[1].units=[]; const e=mkUnit('u118','P',true); G.P.base.push(e);
 const x1=mkUnit('heron','O',true),x2=mkUnit('heron','O',true),x3=mkUnit('heron','O',true); G.bfs[1].units.push(x1,x2,x3);
 assign(3,[x1,x2,x3],false); out.elder=[x1.dmg,x2.dmg,x3.dmg,lethal(x1),lethal(x3)];
 G.P.base=[];
 // Heedless : on ne peut pas ramener l'unité tuée
 G.P.trash=['poro'];
 const k=mkUnit('heron','P',true); G.P.base.push(k);
 const orig=chooseUnit; chooseUnit=async(s,o)=>allUnits().filter(o.filter).find(u=>u.k==='heron');
 await (C.u142.preCost||FX.u142.preCost)('P',false); chooseUnit=orig;
 let seen=null; const oc=chooseTrashUnit; chooseTrashUnit=async(s,f,l)=>{seen=G[s].trash.filter(f);const i=G[s].trash.findIndex(f);return i<0?null:i;};
 await FX.u142.run('P',[]); chooseTrashUnit=oc;
 out.heedless={choices:seen,trash:G.P.trash,base:G.P.base.map(u=>u.k)};
 // Astral Heron
 G.P.base=[];G.bfs.forEach(b=>b.units=[]); const h=mkUnit('heron','P',true); G.bfs[0].units.push(h); G.P.played=0; G.P.heronDisc=0;
 const c0=costOf('poro','P').e; afterPlayed('P','poro'); h && (G.bfs[0].units=[]); G.P.base.push(h);
 const c1=costOf('poro','P').e; out.heron=[c0,c1,G.P.heronDisc];
 return JSON.stringify(out);
}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=await b.new_page();e=[];pg.on("pageerror",lambda x:e.append(str(x)[:200]))
    await pg.route("**/*.{png,jpg,webp}",lambda r:r.fulfill(path="/tmp/ph/card.png"))
    await pg.goto("http://localhost:8765/index.html");await pg.wait_for_timeout(1500)
    print(await pg.evaluate(JS))
    print(e[:3]);await b.close()
asyncio.run(main())
