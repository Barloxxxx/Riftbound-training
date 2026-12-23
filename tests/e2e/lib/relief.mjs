// Outils communs aux tests de la vue « En relief » : taille d'écran, plateaux types, recherche de défauts de mise en page.
import { openGame } from "./harness.mjs";

export let page, url;
let game;
export const pause = ms => new Promise(r => setTimeout(r, ms));
export const jusqua = async (expr, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.eval(expr).catch(() => false)) return true; await pause(100); } return false; };
export const ecran = async (w, h, mobile, vue = "relief") => {
  await page.eval(`APP_RUNTIME.storage.setItem("rb_vue",${JSON.stringify(vue)})`);
  await page.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile });
  await page.goto(url); await jusqua(`typeof rbRelief==="object"&&typeof startPuzzle==="function"`); await pause(300);
  await page.eval(`(()=>{window.partie=()=>{try{closeModal()}catch(e){}hideHome();setAnim("off");window.NG_FORCE={first:"P"};const m=showMulligan;showMulligan=()=>{};try{newGame("m_vi","m_viktor")}finally{showMulligan=m}
      closeModal();G.turnNo=3;G.active="P";G.prio="P";G.phase="action";G.busy=false;G.combat=null;G.choose=null;G.pay=null;render()};
    window.plein=()=>{const U=Object.keys(C).filter(k=>C[k].type==="unit"&&!C[k].token&&cardImg(k)),K=Object.keys(C).filter(k=>C[k].type==="gear"&&!C[k].token&&cardImg(k));let n=0;const u=(s,r,x)=>Object.assign(mkUnit(U[n++*7%U.length],s,r),x||{});
      G.P.base=[u("P",true),u("P",false),u("P",true,{buff:1}),u("P",true,{dmg:1}),u("P",false),u("P",true)];G.O.base=[u("O",true),u("O",false),u("O",true,{stun:true}),u("O",true),u("O",true)];
      G.bfs[0].units=[u("P",true),u("P",false,{dmg:2}),u("P",true),u("P",true),u("O",true),u("O",false),u("O",true)];G.bfs[0].ctrl="P";
      G.bfs[1].units=[u("P",true),u("O",true),u("O",true,{dmg:1}),u("O",false),u("O",true)];G.bfs[1].ctrl="O";
      G.P.base[0].gear=[{k:K[0],turn:0}];G.bfs[0].units[0].gear=[{k:K[1],turn:0},{k:K[2],turn:0}];G.bfs[0].hidden={k:"disc",owner:"P",turn:0};G.bfs[1].hidden={k:"disc",owner:"O",turn:0};
      for(let i=0;i<5;i++)addGold("P",1,"test");for(let i=0;i<3;i++)addGold("O",1,"test");G.P.gearFree.push(K[0],K[1]);G.O.gearFree.push(K[2]);
      for(const s of ["P","O"])G[s].runes=Array.from({length:12},(_,i)=>({dom:["F","Or","Ca","M"][i%4],ready:i%3>0}));
      while(G.P.hand.length<9)G.P.hand.push(U[n++*7%U.length]);while(G.O.hand.length<8)G.O.hand.push("disc");G.P.trash=[U[3],U[5]];G.O.trash=[U[7]];render()};
    // plateau au hasard, toujours le même pour une graine donnée
    window.hasard=g=>{let a=g*7919+17;const r=n=>(a=(a*48271)%2147483647)%n,U=Object.keys(C).filter(k=>C[k].type==="unit"&&!C[k].token&&cardImg(k)),K=Object.keys(C).filter(k=>C[k].type==="gear"&&!C[k].token&&cardImg(k));
      const u=s=>{const x=Object.assign(mkUnit(U[r(U.length)],s,r(2)>0),{dmg:[0,0,1,12][r(4)],stun:r(6)===0,buff:r(5)?0:1});if(r(5)===0)x.gear=[{k:K[r(K.length)],turn:0}];return x},t=(s,n)=>Array.from({length:r(n)},()=>u(s));
      for(const s of ["P","O"]){G[s].gearFree=Array.from({length:r(4)},()=>K[r(K.length)]);G[s].gear=[];G[s].runes=Array.from({length:r(13)},(_,i)=>({dom:["F","Or","Ca","M"][i%4],ready:r(3)>0}));for(let i=r(4);i>0;i--)addGold(s,1,"test");G[s].base=t(s,9);}
      G.bfs.forEach((b,i)=>{b.units=[...t("P",9),...t("O",9)];b.hidden=r(3)?null:{k:"disc",owner:r(2)?"P":"O",turn:0};});
      while(G.P.hand.length<r(10))G.P.hand.push(U[r(U.length)]);G.sel.clear();render()};
    // tout ce qui est posé sur la table, à plat (emprises exactes, avant la perspective) : rien ne se touche, rien ne sort
    window.defauts=()=>{const D=[],{tw,fixes,plan,ecran}=rbRelief,p=plan(),B=[];
      for(const o of tw.values())if(o.pos){const s=o.pos,k=o.e.classList.contains("sel")?1.04:1;B.push([o.id,s.x-s.w/k/2,s.y-s.h/k/2,s.w/k,s.h/k]);}
      for(const id in fixes)if(!/^(bf|base)/.test(id)&&(fixes[id].e.childNodes.length||/^(dk|tr)/.test(id)))B.push([id,...fixes[id].pos]);
      B.forEach((a,i)=>{if(a[1]<-2||a[2]<-2||a[1]+a[3]>p.W+2||a[2]+a[4]>p.H+2)D.push("hors table "+a[0]);
        for(const b of B.slice(i+1)){const x=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]),y=Math.min(a[2]+a[4],b[2]+b[4])-Math.max(a[2],b[2]);if(x>1&&y>1)D.push(a[0]+" / "+b[0]);}});
      const zone=(l,id)=>{const z=fixes[id].pos;for(const u of l){const o=tw.get("u"+u.uid);if(!o||!o.pos)continue;const s=o.pos,k=o.e.classList.contains("sel")?1.04:1;if(s.x-s.w/k/2<z[0]-1||s.y-s.h/k/2<z[1]-1||s.x+s.w/k/2>z[0]+z[2]+1||s.y+s.h/k/2>z[1]+z[3]+1)D.push(o.id+" sort de "+id);}};
      G.bfs.forEach((b,i)=>zone(b.units,"bf"+i));zone(G.P.base,"baseP");zone(G.O.base,"baseO");
      const R=document.getElementById("p3").getBoundingClientRect(),bas=ecran(0,p.H+p.bord)[1],haut=ecran(0,-p.bord)[1];
      document.querySelectorAll(".p3-hc").forEach((e,i)=>{const r=e.getBoundingClientRect();if(r.left<R.left-2||r.right>R.right+2)D.push("main coupée "+i);if(r.top-R.top<bas)D.push("main sur la table "+i);});
      document.querySelectorAll(".p3-mo>*").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.bottom-R.top>haut+1)D.push("main adverse sur la table");});
      return D;};return 1})()`);
};
export const TAILLES = [[1440, 900], [1280, 720], [1366, 650], [900, 700], [768, 1024], [390, 844, true], [360, 640, true]];
export const vue = () => page.eval(`({relief:document.body.classList.contains("p3on"),arene:getComputedStyle(document.getElementById("arena")).visibility})`);
export const ouvre = async () => { game = await openGame(); page = game.page; url = await page.eval("location.href"); };
export const ferme = async () => { await game?.close(); };
