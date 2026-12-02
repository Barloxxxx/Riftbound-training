import sys
s=open('index.html').read()
P,O,seed=sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else "1"
h='''<script>
window.ERR=[];window.onerror=(m,u,l,c,e)=>{ERR.push(m+" @"+l+" "+(e&&e.stack?e.stack.split("\\n").slice(1,3).join(" "):""));};
window.addEventListener("unhandledrejection",e=>ERR.push("rej "+(e.reason&&e.reason.stack||e.reason)));
function rdeck(leg){const d={id:"t"+leg,name:"Test "+leg,legend:leg,champ:LEG_CHAMPS[leg][0],list:{},runes:{[LEGS[leg].doms[0]]:6,[LEGS[leg].doms[1]]:6},bfs:[]};
  const NEW=new Set(Object.keys(ODEF2).map(x=>"o"+x));const p0=poolFor(d);const p=[...p0.filter(k=>NEW.has(k)),...p0.filter(k=>NEW.has(k)),...p0.filter(k=>NEW.has(k)),...p0.filter(k=>NEW.has(k)),...p0];let tot=1,g=0;while(tot<40&&g++<2000){const k=p[Math.floor(Math.random()*p.length)];const same=(d.list[k]||0)+(nm(d.champ)===nm(k)?1:0);if(same>=3)continue;if(sigLegend(k)&&Object.entries(d.list).filter(([x])=>sigLegend(x)).reduce((a,[,n])=>a+n,0)>=3)continue;d.list[k]=(d.list[k]||0)+1;tot++;}
  const b=BUILD_BFS().sort(()=>Math.random()-.5);d.bfs=b.slice(0,3);return d;}
setTimeout(()=>{DECKS.t1=deckToDECK(rdeck("PP"));DECKS.t2=deckToDECK(rdeck("OO"));closeModal();newGame("t1","t2");setTimeout(()=>{if($("mok"))$("mok").click();},300);},400);
'''+'''let stuck=0,lastLog=0;
setInterval(()=>{
 try{
 if(!G) return;
 if(G.log.length!==lastLog){lastLog=G.log.length;stuck=0;} else stuck++;
 if(G.over){document.body.setAttribute("data-res",`OVER ${G.winner} ${G.P.score}-${G.O.score} t${G.turnNo} err=${ERR.join("|")}`);document.body.setAttribute("data-log",G.log.map(l=>l.t).reverse().join(" ## "));return;}
 const modal=document.querySelector("#modal.show");
 if(modal){
   if(document.querySelector("#payAuto")){document.querySelector("#payAuto").click();const ok=document.querySelector("#payOk"); if(ok&&!ok.disabled) ok.click(); else document.querySelector("#payCancel").click();return;}
   const opts=[...document.querySelectorAll("[data-opt]:not([disabled])")];
   if(opts.length){opts[Math.floor(Math.random()*Math.min(opts.length,2))].click();return;}
   if($("mok")){$("mok").click();return;}
   if($("dlclose")){$("dlclose").click();return;}
   return;
 }
 if(G.choose){
   if(G.choose.kind==="unit"){const t=[...document.querySelectorAll(".unit.tgt")]; if(t.length&&Math.random()<.9){t[Math.floor(Math.random()*t.length)].click();} else if(G.choose.optional) $("tgtcancel").click(); return;}
   if(G.choose.kind==="bf"){const b=document.querySelector("[data-pickbf]"); if(b) b.click(); else if(G.choose.optional) $("tgtcancel").click(); return;}
 }
 if(G.busy) return;
 if(G.combat){
   const h=[...document.querySelectorAll("#hand .hcard.ok")];
   const hid=document.querySelector(".facedown.mine");
   if(hid&&Math.random()<.5){hid.click();return;}
   if(h.length && Math.random()<.4){h[Math.floor(Math.random()*h.length)].click();return;}
   const r=$("resolve"); if(r&&!r.disabled) r.click(); return;}
 if(G.active!=="P"||G.phase!=="action") return;
 const eq=document.querySelector("[data-eq]"); if(eq&&Math.random()<.5){eq.click();return;}
 const az=$("azirAct")||$("legAct"); if(az&&Math.random()<.5){az.click();return;}
 const ua=document.querySelector("[data-uact]"); if(ua&&Math.random()<.3){ua.click();return;}
 const emp=document.querySelector("[data-emp]"); if(emp&&Math.random()<.3){emp.click();return;}
 const h=[...document.querySelectorAll("#hand .hcard.ok, [data-champ].ok")];
 if(h.length && Math.random()<.8){h[Math.floor(Math.random()*h.length)].click();return;}
 const r=G.P.base.filter(u=>u.ready&&!u.noMove);
 if(r.length&&Math.random()<.8){r.forEach(u=>G.sel.add(u.uid)); moveSelP(Math.floor(Math.random()*2)); return;}
 if(stuck>400){ERR.push("STUCK phase="+G.phase+" busy="+G.busy+" choose="+(G.choose&&G.choose.prompt));stuck=0;}
 $("endturn").click();
 }catch(e){ERR.push("H "+e.message+" "+e.stack.split("\\\\n")[1]);}
},90);
setTimeout(()=>{document.body.setAttribute("data-res",(document.body.getAttribute("data-res")||`RUNNING ${G&&G.P.score}-${G&&G.O.score} t${G&&G.turnNo} phase=${G&&G.phase} act=${G&&G.active} busy=${G&&G.busy} choose=${G&&G.choose&&G.choose.prompt} combat=${!!(G&&G.combat)} modal=${document.querySelector("#modal").className}`)+" err="+ERR.join("|")+" log="+(G?G.log.slice(0,5).map(l=>l.t).join(" / "):""));},235000);
</script></body>'''.replace("PP",P).replace("OO",O)
h=h.replace('"PP"','"'+P+'"').replace('"OO"','"'+O+'"')
open(f'h4_{P}_{O}.html','w').write(s.replace('</body>',h,1))
