import asyncio
from playwright.async_api import async_playwright
JS='''async()=>{
 const out={};
 newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,300)); closeModal();
 G.phase='action'; G.active='P'; G.combat=null; G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});
 // Watcher : min 1
 const a=mkUnit('poro','O',true); G.bfs[0].units.push(a); const w=mkUnit('watcher','P',true); G.P.base.push(w);
 await FX.watcher.onPlay(w,'P'); out.watcher=might(a);
 // Merchant main vide
 G.bfs.forEach(b=>b.units=[]); G.P.hand=[]; const m=mkUnit('o185','P',true); G.P.base.push(m);
 const n0=G.P.hand.length; await moveUnits('P',[m],0); if(typeof flushLater==='function')await flushLater(); out.merchant=[n0,G.P.hand.length];
 // Decree : dégâts déjà marqués
 G.bfs.forEach(b=>b.units=[]); const d=mkUnit('heron','O',true); d.dmg=2; G.bfs[1].units.push(d);
 await FX.o221.run('P',[]); out.decreeOld=lethal(d); spellDamage(d,1); out.decreeNew=lethal(d); G.decree=false;
 // Charm : attaquant = propriétaire de l'unité déplacée
 G.bfs.forEach(b=>{b.units=[];b.ctrl=null;}); const mine=mkUnit('heron','P',true); G.bfs[0].units.push(mine); G.bfs[0].ctrl='P';
 const foe=mkUnit('poro','O',true); G.O.base.push(foe);
 const oc=chooseBF; chooseBF=async()=>0; await moveAny('P',foe,'Charm'); chooseBF=oc;
 out.charm=G.combat?G.combat.att:'none'; G.combat=null;
 // Sort contré : Ravenbloom ne gagne rien
 G.bfs.forEach(b=>{b.units=[];b.ctrl=null;}); const rv=mkUnit('raven','O',true); G.O.base.push(rv); G.O.res=0;G.O.played=0;
 const cw=counterWindow; counterWindow=async()=>true; G.O.hand=['disc']; for(let i=0;i<6;i++){const r=G.O.runeDeck.shift(); if(r) G.O.runes.push({dom:r,ready:true});} G.O.pool.e=10;
 const ok=await Promise.race([playCard('O','disc',{from:'hand',idx:0,T:[rv]}),new Promise(r=>setTimeout(()=>r('timeout'),5000))]).catch(e=>String(e)); counterWindow=cw;
 out.counter={ok,mods:rv.mods,played:G.O.played,res:G.O.res};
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
