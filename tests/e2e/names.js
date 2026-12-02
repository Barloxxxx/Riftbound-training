const fs=require('fs');const vm=require('vm');
const ids=process.argv.slice(2);
const files={o:'origins_data.js',s:'sfd_data.js',u:'unl_data.js',v:'ven_data.js',r:'rad_data.js'};
const out={};
for(const id of ids){const p=id[0];if(files[p]&&/^\w\d{3}$/.test(id)){const t=fs.readFileSync(files[p],'utf8');const m=t.match(new RegExp('"'+id.slice(1)+'":\\{"n":"([^"]+)"[^}]*?"txt":"((?:[^"\\\\]|\\\\.)*)"'));out[id]=m?m[1]+' :: '+m[2].slice(0,220):'?';}else{const t=fs.readFileSync('engine2.js','utf8');const m=t.match(new RegExp('\\b'+id+':\\{name:"([^"]+)"[^}]*text:"([^"]*)"'));out[id]=m?m[1]+' :: '+m[2].slice(0,200):'?';}}
for(const k in out)console.log(k,out[k]);
