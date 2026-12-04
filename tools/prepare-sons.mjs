// Prépare les sons d'effets à partir de fichiers WAV/OGG (packs CC0) : analyse, ou conversion en petits fichiers Opus (.webm).
//   node tools/prepare-sons.mjs analyse <dossier source>
//   node tools/prepare-sons.mjs convertit <dossier source> <liste.json>   (liste : {"sortie.webm": {"src":"chemin relatif", "max":2.2, "gain":0}})
// Les fichiers convertis vont dans pwa/sons/ (mono, silence retiré, fin en fondu, volume harmonisé).
import fs from "node:fs";
import path from "node:path";
import { startStaticServer } from "./static-server.mjs";
import { launch } from "../tests/e2e/lib/browser.mjs";
const ROOT = path.resolve(import.meta.dirname, "..");
const [mode, SRC, LIST] = process.argv.slice(2);
const server = await startStaticServer({ root: path.resolve(SRC), fallback: path.resolve(SRC) });
const b = await launch({ blockNetwork: false, args: ["--autoplay-policy=no-user-gesture-required"] }); const { page } = b;
await page.goto(server.url);
const files = [];
(function walk(d, rel) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f), r = rel ? rel + "/" + f : f; if (fs.statSync(p).isDirectory()) walk(p, r); else if (/\.(wav|ogg|mp3|webm)$/i.test(f)) files.push(r); } })(path.resolve(SRC), "");
const LIB = `
const AC=new (window.AudioContext||window.webkitAudioContext)({sampleRate:48000});
async function load(u){const r=await fetch(u.split("/").map(encodeURIComponent).join("/"));return AC.decodeAudioData(await r.arrayBuffer());}
function mono(buf){const n=buf.length,o=new Float32Array(n);for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<n;i++)o[i]+=d[i]/buf.numberOfChannels;}return o;}
function stats(d,sr){let pk=0,sum=0,zc=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;sum+=d[i]*d[i];if(i&&(d[i]>=0)!==(d[i-1]>=0))zc++;}
  const thr=pk*0.01;let s=0;while(s<d.length&&Math.abs(d[s])<thr*3)s++;let e=d.length-1;while(e>s&&Math.abs(d[e])<thr)e--;
  let pkAt=0;for(let i=0;i<d.length;i++)if(Math.abs(d[i])===pk){pkAt=i;break;}
  return {dur:+(d.length/sr).toFixed(2),start:+(s/sr).toFixed(3),end:+(e/sr).toFixed(2),peakAt:+((pkAt-s)/sr).toFixed(3),peak:+(20*Math.log10(pk||1e-9)).toFixed(1),rms:+(10*Math.log10(sum/d.length||1e-12)).toFixed(1),bright:Math.round(zc/(d.length/sr)/2)};}
`;
if (mode === "analyse") {
  const out = await page.eval(`(async()=>{${LIB};const L=${JSON.stringify(files)};const R=[];for(const f of L){try{const b=await load(f);R.push([f,stats(mono(b),b.sampleRate)]);}catch(e){R.push([f,{err:String(e)}]);}}return R;})()`, { timeout: 180000 });
  for (const [f, s] of out) console.log(f.padEnd(52), JSON.stringify(s));
} else {
  const list = JSON.parse(fs.readFileSync(LIST, "utf8"));
  const OUT = path.join(ROOT, "pwa/sons"); fs.mkdirSync(OUT, { recursive: true });
  for (const [name, o] of Object.entries(list)) {
    const b64 = await page.eval(`(async()=>{${LIB};
      const b=await load(${JSON.stringify(o.src)});const d=mono(b),sr=b.sampleRate,st=stats(d,sr);
      const s0=Math.max(0,Math.round((st.start-0.005)*sr)),e0=Math.min(d.length,Math.round(Math.min(st.end+0.05,st.start+${o.max || 2.2})*sr));
      const n=e0-s0,fade=Math.min(n,Math.round(0.12*sr));let pk=0;for(let i=s0;i<e0;i++)pk=Math.max(pk,Math.abs(d[i]));
      // volume : pointe à -1 dB, puis réglage manuel éventuel (dB)
      const g=(0.89/(pk||1))*Math.pow(10,(${o.gain || 0})/20);
      // silence avant et après : l’enregistreur démarre avec un léger retard (le jeu retire ce silence au chargement)
      const pre=Math.round(0.2*sr),post=Math.round(0.4*sr);const buf=AC.createBuffer(1,pre+n+post,sr);const o2=buf.getChannelData(0);for(let i=0;i<n;i++){let v=d[s0+i]*g;if(i>n-fade)v*=(n-i)/fade;o2[pre+i]=v;}
      // enregistrement en Opus (webm), environ 48 kbit/s
      const dst=AC.createMediaStreamDestination();const rec=new MediaRecorder(dst.stream,{mimeType:"audio/webm;codecs=opus",audioBitsPerSecond:48000});const parts=[];rec.ondataavailable=e=>parts.push(e.data);
      await AC.resume();const src=AC.createBufferSource();src.buffer=buf;src.connect(dst);
      const done=new Promise(r=>rec.onstop=r);rec.start();await new Promise(r=>setTimeout(r,60));src.start();await new Promise(r=>src.onended=r);await new Promise(r=>setTimeout(r,250));rec.stop();await done;
      const blob=new Blob(parts,{type:"audio/webm"});const ab=new Uint8Array(await blob.arrayBuffer());let s="";for(let i=0;i<ab.length;i+=0x8000)s+=String.fromCharCode.apply(null,ab.subarray(i,i+0x8000));return btoa(s);})()`, { timeout: 60000 });
    const buf = Buffer.from(b64, "base64"); fs.writeFileSync(path.join(OUT, name), buf);
    console.log(name.padEnd(22), (buf.length / 1024).toFixed(1) + " Ko", "<-", o.src);
  }
}
await b.close(); await server.close();
