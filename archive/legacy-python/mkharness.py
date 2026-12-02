import sys
s=open('index.html').read()
opp=sys.argv[1]
h='''<script>
window.ERR=[];window.onerror=(m,u,l,c,e)=>{ERR.push(m+" @"+l+" "+(e&&e.stack?e.stack.split("\\n")[1]:""));};
window.addEventListener("unhandledrejection",e=>ERR.push("rej "+(e.reason&&e.reason.stack||e.reason)));
setTimeout(()=>{document.querySelector('[data-opp="OPP"]').click();setTimeout(()=>$("mok").click(),200);},300);
setInterval(()=>{
 try{
 if(!G) return;
 if(document.querySelector("#modal.show #payAuto")){document.querySelector("#payAuto").click();const ok=document.querySelector("#payOk"); if(ok&&!ok.disabled) ok.click(); else document.querySelector("#payCancel").click();return;}
 if(document.querySelector("#accYes")){document.querySelector("#accYes").click();return;}
 if(document.querySelector("#zskip")){document.querySelector("#zskip").click();return;}
 if(G.over){document.body.setAttribute("data-res",`OVER ${G.winner} ${G.P.score}-${G.O.score} t${G.turnNo} err=${ERR.join("|")}`);document.body.setAttribute("data-log",G.log.map(l=>l.t).reverse().join(" ## "));return;}
 if(G.combat){
   const h=[...document.querySelectorAll("#hand .hcard.ok")];
   if(h.length && Math.random()<.4){h[0].click(); if(G.targeting){const t=document.querySelector(".unit.tgt"); if(t) t.click(); if(G.targeting){const t2=document.querySelector(".unit.tgt"); if(t2) t2.click(); else G.targeting=null;}} return;}
   $("resolve").click();return;}
 if(G.active!=="P"||G.phase!=="action") return;
 const h=[...document.querySelectorAll("#hand .hcard.ok, [data-champ].ok")];
 if(h.length && Math.random()<.85){h[0].click(); if(G.targeting){const t=document.querySelector(".unit.tgt"); if(t) t.click(); if(G.targeting){const t2=document.querySelector(".unit.tgt"); if(t2) t2.click(); else G.targeting=null;}} return;}
 const r=G.P.base.filter(u=>u.ready&&!u.noMove);
 if(r.length){r.forEach(u=>G.sel.add(u.uid)); const b=Math.floor(Math.random()*2); moveSelected(b); return;}
 $("endturn").click();
 }catch(e){ERR.push("H "+e.message+" "+e.stack.split("\\n")[1]);}
},110);
setTimeout(()=>{document.body.setAttribute("data-res",(document.body.getAttribute("data-res")||`RUNNING ${G&&G.P.score}-${G&&G.O.score} t${G&&G.turnNo}`)+" err="+ERR.join("|")+" STATE phase="+(G&&G.phase)+" active="+(G&&G.active)+" combat="+JSON.stringify(G&&G.combat&&{b:G.combat.b,att:G.combat.att,acts:G.combat.aiActs})+" modal="+document.querySelector("#modal").className+" mtxt="+document.querySelector("#mbox").textContent.slice(0,150)+" pay="+!!(G&&G.pay)+" tgt="+!!(G&&G.targeting)+" log="+(G?G.log.slice(0,4).map(l=>l.t).join(" / "):""));},230000);
</script></body>'''.replace("OPP",opp)
open(f'test_{opp}.html','w').write(s.replace('</body>',h,1))
