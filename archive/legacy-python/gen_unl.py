import json,re
d=json.load(open('/tmp/rt/package/dist/data/cards.json'));L=d if isinstance(d,list) else d.get('cards',d)
src={}
for c in L:
    m=re.match(r'unl-(\d{3})$',c['id'])
    if m and m.group(1) not in src and int(m.group(1))<=219: src[m.group(1)]=c
# Puissance officielle (playriftbound.com)
P={"192":1,"057":2,"132":1,"117":1,"169":1,"170":3,"151":1,"147":3,"238":3,"133":1,"087":1,"139":1,"110":2,"140":2,"072":1,"148":1,"196":2,"020":1,"186":1,"149":1,"044":2,"171":1,"142":1,"034":1,"080":1,"050":1,"027":2,"051":1,"022":1,"023":1,"119":1,"143":1,"172":1,"190":2,"012":1,"144":1,"059":3,"014":1,"198":1,"047":1,"114":1,"115":1,"178":1,"029":1,"024":1,"120":1,"106":1,"005":1,"179":1,"015":1,"067":1,"164":1,"016":1,"037":1,"137":1,"038":1,"007":1,"159":1,"078":1,"084":1,"166":1,"128":1,"167":1,"146":1,"184":1,"180":3,"168":1,"010":1,"176":1,"060":2,"202":1,"056":1,"086":1,"134":1,"075":1,"204":2,"200":2,"055":1,"118":4,"173":0}
# Énergie / Might officielles des champions et cartes à vérifier
EM={"169":(5,4),"171":(3,6),"149":(4,3),"079":(3,3),"141":(2,2),"177":(6,6),"051":(5,4),"089":(4,4),"022":(4,4),"023":(5,5),"119":(5,5),"143":(4,4),"090":(4,4),"172":(3,3),"058":(5,4),"082":(3,3),"059":(12,12),"113":(4,4),"052":(3,3),"114":(3,4),"115":(3,4),"178":(6,5),"116":(5,5),"028":(3,2),"145":(3,3),"024":(4,4),"120":(5,6),"146":(6,6),"150":(4,4),"055":(5,5),"176":(5,5),"030":(4,3),"056":(3,1),"086":(5,5),"026":(5,5),"080":(5,5),"194":(3,3),"196":(9,8),"118":(12,10),"147":(10,12),"238":(10,12),"053":(2,0)}
MB={"019":4,"188":3,"096":2,"158":2,"039":1}
EFF={"019":"At the end of your turn, if I didn't conquer this turn, unattach this and deal 4 to me.","188":"When I conquer, if you assigned 3 or more excess damage, draw 1.","096":"[Hunt] (When I conquer or hold, gain 1 XP.)","039":"[Level 3] I have an additional +1 Might."}
SIG={"182","184","186","188","190","192","194","196","198","200","202","204"}
CH={"169","171","149","079","141","177","051","089","022","023","119","143","090","172","058","082","059","113","052","114","115","178","116","028","145","024","120","146","150","055","176","030","056","086","026","080"}
out={}
for k,c in src.items():
    t=c['type'].lower()
    typ={'unit':'unit','spell':'spell','gear':'gear','legend':'legend','battlefield':'bf'}[t]
    e=c.get('energy',c.get('cost')) or 0; m=c.get('might')
    if typ=='gear': m=None
    if k in EM: e,m=EM[k]
    txt=c['text'].replace('&quot;','"').replace('&gt;','>')
    if k in EFF: txt+=' '+EFF[k]
    if k in MB: txt+=f' (+{MB[k]} Might)'
    out[k]=dict(n=c['name'],t=typ,sup='Signature' if k in SIG else ('Champion' if k in CH else ''),d=c['domain'],e=e,p=P.get(k,0),m=m,mb=MB.get(k),txt=txt,img=c['imageUrl'].split('/')[-1].split('?')[0],tags=c.get('keywords') or [],rar=c.get('rarity'))
open('unl_data.js','w').write('const UDATA='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out), sum(1 for v in out.values() if v['t']=='unit' and v['m'] is None))
for k,v in sorted(out.items()):
    if v['t']=='unit' and (v['m'] is None): print('NO MIGHT',k,v['n'])
