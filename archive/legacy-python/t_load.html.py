s=open('index.html').read()
h='''<script>window.ERR=[];window.onerror=(m,u,l,c,e)=>{ERR.push(m+" @"+l+" "+(e&&e.stack?e.stack.split("\\n").slice(1,3).join(" "):""));};
setTimeout(()=>{try{document.body.setAttribute("data-res","C="+Object.keys(C).length+" ogn="+Object.values(C).filter(c=>c.set==="ogn").length+" FX="+Object.keys(FX).length+" decks="+Object.keys(DECKS).join(",")+" bfs="+Object.keys(BFS).length+" err="+ERR.join("|"));}catch(e){document.body.setAttribute("data-res","EXC "+e+" "+ERR.join("|"));}},1500);</script></body>'''
open('t_load.html','w').write(s.replace('</body>',h,1))
