import sys
src=open('mkh2.py').read()
bot=src[src.index("let stuck=0"):src.index("setTimeout(()=>{document.body.setAttribute(\"data-res\"")]
bot=bot.replace('if(G.over){document.body.setAttribute("data-res",`OVER ${G.winner} ${G.P.score}-${G.O.score} t${G.turnNo} err=${ERR.join("|")}`);document.body.setAttribute("data-log",G.log.map(l=>l.t).reverse().join(" ## "));return;}',
 'if(G.over){if(!window.SENT){window.SENT=1;parent.postMessage({res:ROLE,text:`OVER ${G.winner} ${G.P.score}-${G.O.score} t${G.turnNo} size=${ROLE==="host"?ser(guestView()).length:0} err=${ERR.join("|")}`,log:G.log.slice(0,400).map(l=>l.t).reverse().join(" ## ")},"*");}return;}')
bot=bot.replace(' if(!G) return;',' if(!G||!NET.on) return;')
s=open('index.html').read()
def page(role,deck):
    start = ('setTimeout(()=>{NET.moreDecks=true;showNetLobby("create");document.querySelector(\'[data-nd="DECK"]\').click();$("ngo").click();},300);' if role=="host"
             else 'setTimeout(()=>{NET.moreDecks=true;showNetLobby("join","mock1");document.querySelector(\'[data-nd="DECK"]\').click();$("ngo").click();},1500);').replace("DECK",deck)
    h='''<script>
const ROLE="%s";
window.ERR=[];window.onerror=(m,u,l,c,e)=>{ERR.push(m+" @"+l+" "+(e&&e.stack?e.stack.split("\\n").slice(1,3).join(" "):""));};
window.addEventListener("unhandledrejection",e=>ERR.push("rej "+(e.reason&&e.reason.stack||e.reason)));
function rdeck(leg){const d={id:"t"+leg,name:"Test "+leg,legend:leg,champ:LEG_CHAMPS[leg][0],list:{},runes:{[LEGS[leg].doms[0]]:6,[LEGS[leg].doms[1]]:6},bfs:[]};
  const p=poolFor(d).filter(k=>C[k].set==="rad"||Math.random()<.25);let tot=1,g=0;while(tot<40&&g++<2000){const k=p[Math.floor(Math.random()*p.length)];const same=(d.list[k]||0)+(nm(d.champ)===nm(k)?1:0);if(same>=3)continue;if(sigLegend(k)&&Object.entries(d.list).filter(([x])=>sigLegend(x)).reduce((a,[,n])=>a+n,0)>=3)continue;d.list[k]=(d.list[k]||0)+1;tot++;}
  const b=BUILD_BFS().sort(()=>Math.random()-.5);d.bfs=b.slice(0,3);return d;}

setTimeout(()=>{const _cm=closeModal;closeModal=function(){if(G&&G.pay)ERR.push("CLOSE-with-pay "+new Error().stack.split("\\n").slice(2,5).join(" "));return _cm.apply(this,arguments);};const _om=openModal;openModal=function(h){if(G&&G.pay&&!String(h).includes("payAuto"))ERR.push("OPEN-over-pay "+String(h).slice(0,80)+new Error().stack.split("\\n").slice(2,5).join(" "));return _om.apply(this,arguments);};},50);
setTimeout(()=>{DECKS.t6a=deckToDECK(rdeck("LA"));DECKS.t6b=deckToDECK(rdeck("LB"));},100);
%s
setTimeout(()=>{if(!window.SENT)parent.postMessage({res:ROLE,text:`RUNNING ${G&&G.P.score}-${G&&G.O.score} t${G&&G.turnNo} ph=${G&&G.phase} act=${G&&G.active} prio=${G&&G.prio} busy=${G&&G.busy} choose=${G&&G.choose&&G.choose.prompt} combat=${!!(G&&G.combat)} win=${NET.window} waiting=${NET.waiting} gpay=${!!(G&&G.pay)} pend=${[...NET.pending.values()].map(q=>q.kind)} modal=${$("modal").className} mtxt=${$("mbox").innerText.slice(0,80)} err=${ERR.join("|")}`,log:G?G.log.slice(0,8).map(l=>l.t).join(" / "):""},"*");},230000);
%s
</script></body>''' % (role,start,bot)
    return s.replace('</body>',h,1)
hd,gd=sys.argv[1:3]
import re
open('n_host.html','w').write(page("host","m_"+hd).replace('"LA"','"'+hd+'"').replace('"LB"','"'+gd+'"'))
open('n_guest.html','w').write(page("guest","m_"+gd).replace('"LA"','"'+hd+'"').replace('"LB"','"'+gd+'"'))
open('n_test.html','w').write('''<!DOCTYPE html><html><body>
<iframe id="h" src="n_host.html?mock=host" width="900" height="700"></iframe><iframe id="g" src="n_guest.html?mock=guest" width="900" height="700"></iframe>
<script>
addEventListener("message",e=>{const d=e.data;if(!d)return;
 if(d.mock){const t=d.from==="host"?"g":"h";document.getElementById(t).contentWindow.postMessage({mock:1,to:d.from==="host"?"guest":"host",t:d.t},"*");return;}
 if(d.res){document.body.setAttribute("data-"+d.res,d.text);document.body.setAttribute("data-log-"+d.res,d.log);}
});
</script></body></html>''')
