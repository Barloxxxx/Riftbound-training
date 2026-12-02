import json,re
d=json.load(open('data/sfd.json'))
fix={'024':dict(e=4,p=1,m=4),'047':dict(e=5,p=1,m=5)}
out={}
for k,v in d.items():
    v=dict(v)
    if k in fix: v.update(fix[k])
    t=v['t']
    typ='unit' if 'Unit' in t else 'spell' if 'Spell' in t else 'gear' if 'Gear' in t else 'legend' if t=='Legend' else 'bf'
    txt=v['txt'] or v['txtB']
    txt=txt.replace('&quot;','"').replace('<ul>','').replace('</ul>','').replace('<li>',' • ').replace('</li>','')
    # bonus d'équipement
    bonus=None
    if 'Equipment' in v['tags']:
        m=re.search(r'\+(\d+)\s*Might',txt) or re.search(r'Might\s*\+(\d+)',txt)
        bonus=int(m.group(1)) if m else 0
    out[k]=dict(n=v['n'],t=typ,sup='Signature' if 'Signature' in t else ('Champion' if 'Champion' in t else ''),
        d=v['doms'],e=v['e'] or 0,p=v['p'] or 0,m=v['m'],txt=txt,full=v['txtB'],img=v['img'],tags=v['tags'],bonus=bonus)
open('sfd_data.js','w').write('const SDATA='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out))
