s=open('index.html').read()
h='''<script>setTimeout(()=>{document.querySelector('[data-opp="rengar"]').click();setTimeout(()=>$("mok").click(),200);},300);
setTimeout(()=>{if(G.active==="P"){const r=G.P.hand.findIndex(k=>C[k].type==="unit"&&C[k].e<=2);} },3000);</script></body>'''
open('shot.html','w').write(s.replace('</body>',h,1))
