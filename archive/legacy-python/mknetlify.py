import os,shutil,hashlib,zipfile
R='/home/claude/riftbound'; D=R+'/netlify'
shutil.rmtree(D,ignore_errors=True); os.makedirs(D+'/icons')
html=open(R+'/index.html','rb').read(); v=hashlib.md5(html).hexdigest()[:10]
open(D+'/index.html','wb').write(html); open(D+'/riftbound-entrainement.html','wb').write(html)
for f in os.listdir(R+'/pwa/icons'): shutil.copy(R+'/pwa/icons/'+f,D+'/icons/'+f)
shutil.copy(R+'/pwa/manifest.webmanifest',D+'/manifest.webmanifest')
open(D+'/sw.js','w').write(open(R+'/pwa/sw.template.js').read().replace('__VERSION__',v))
open(D+'/_headers','w').write("/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n/index.html\n  Cache-Control: no-cache\n")
z=R+'/riftbound-netlify.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as Z:
    for root,_,fs in os.walk(D):
        for f in fs: p=os.path.join(root,f); Z.write(p,os.path.relpath(p,D))
print(v, os.path.getsize(z))
