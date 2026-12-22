// =====================================================================
// Ambiance sonore (musique générée en direct, sans fichier) + bruitages,
// et combats plus vivants (élan, choc, étincelles, tremblement, morts qui éclatent).
// =====================================================================
const SNDI_ON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',SNDI_OFF='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/></svg>';
const SND=(()=>{
  const get=(k,d)=>{try{const v=APP_RUNTIME.storage.getItem(k);return v==null?d:+v;}catch(e){return d;}};
  const S={ctx:null,music:get("rb_music",.45),sfx:get("rb_sfx",.7),muted:get("rb_mute",0)===1,sfxOn:get("rb_sfx_on",1)!==0,musicOn:get("rb_music_on",1)!==0,scene:null,timer:null,step:0,nextT:0,bar:0,combat:false,
    mG:null,sG:null,master:null,rev:null,dly:null};
  function init(){
    if(S.ctx) return S.ctx;
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
    const c=S.ctx=new AC();
    S.master=c.createGain();S.master.gain.value=S.muted?0:1;S.master.connect(c.destination);
    const comp=c.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(S.master);
    S.mG=c.createGain();S.mG.gain.value=S.musicOn?S.music*.5:0;S.mG.connect(comp);
    S.sG=c.createGain();S.sG.gain.value=S.sfx;S.sG.connect(comp);
    try{loadSamples(c);}catch(e){}
    // réverbe (impulsion de bruit qui décroît)
    const len=c.sampleRate*2.6,ir=c.createBuffer(2,len,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
    S.rev=c.createConvolver();S.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.55;S.rev.connect(rg);rg.connect(comp);
    // écho
    S.dly=c.createDelay(1);S.dly.delayTime.value=.375;const fb=c.createGain();fb.gain.value=.32;const df=c.createBiquadFilter();df.type="lowpass";df.frequency.value=2200;
    S.dly.connect(df);df.connect(fb);fb.connect(S.dly);df.connect(S.mG);
    return c;
  }
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const now=()=>S.ctx.currentTime;
  // ---------- instruments
  function env(g,t,a,d,peak,sus=0,rel=.2,dur=0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,sus||.0001),t+a+d);if(dur){g.gain.setValueAtTime(Math.max(.0001,sus||.0001),t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+rel);}}
  function pad(notes,t,dur,vol=.05,cut=900){const c=S.ctx;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(cut*.6,t);f.frequency.linearRampToValueAtTime(cut,t+dur*.5);f.frequency.linearRampToValueAtTime(cut*.7,t+dur);f.Q.value=.7;
    const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.35);g.gain.linearRampToValueAtTime(vol*.8,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur+.6);
    f.connect(g);g.connect(S.mG);g.connect(S.rev);
    notes.forEach(n=>[-7,0,7].forEach(det=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=hz(n);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+dur+.7);}));}
  function bell(n,t,vol=.06,dec=1.4){const c=S.ctx;const g=c.createGain();env(g,t,.005,dec,vol);
    [[1,"sine",1],[2.01,"sine",.35],[3,"triangle",.12]].forEach(([r,ty,a])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=hz(n)*r;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dec+.1);});
    g.connect(S.mG);g.connect(S.dly);g.connect(S.rev);}
  function bass(n,t,dur,vol=.12){const c=S.ctx;const o=c.createOscillator();o.type="triangle";o.frequency.value=hz(n);const g=c.createGain();env(g,t,.02,dur,vol,vol*.3,.2,dur*.8);o.connect(g);g.connect(S.mG);o.start(t);o.stop(t+dur+.4);}
  // bruit blanc préparé une seule fois (avant : recréé à chaque son, ce qui ralentissait les sorts)
  let NB=null;function noiseBuf(){const c=S.ctx;if(NB&&NB.sampleRate===c.sampleRate)return NB;const n=c.sampleRate*3;NB=c.createBuffer(1,n,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB;}
  function noise(t,dur,{type="bandpass",f=1000,q=1,vol=.2,dest,f2}={}){const c=S.ctx;
    const s=c.createBufferSource();s.buffer=noiseBuf();s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;const g=c.createGain();env(g,t,.003,dur,vol);
    s.connect(fl);fl.connect(g);g.connect(dest||S.sG);s.start(t,Math.random()*2);s.stop(t+dur+.05);return g;}
  function kick(t,vol=.5,dest){const c=S.ctx;const o=c.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);const g=c.createGain();env(g,t,.002,.3,vol);o.connect(g);g.connect(dest||S.mG);o.start(t);o.stop(t+.35);}
  function tom(t,f=110,vol=.3,dest){const c=S.ctx;const o=c.createOscillator();o.type="sine";o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.12);const g=c.createGain();env(g,t,.002,.35,vol);o.connect(g);g.connect(dest||S.mG);g.connect(S.rev);o.start(t);o.stop(t+.4);}
  function tone(n,t,dur,{type="sine",vol=.15,slide=0,dest}={}){const c=S.ctx;const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(hz(n),t);if(slide)o.frequency.exponentialRampToValueAtTime(hz(n+slide),t+dur);const g=c.createGain();env(g,t,.008,dur,vol);o.connect(g);g.connect(dest||S.sG);g.connect(S.rev);o.start(t);o.stop(t+dur+.05);}
  // ---------- musique : orchestre fantasy synthétisé (cordes, chœur, harpe, cor, taikos)
  function vib(o,t,dur,depth=6,rate=5.2,delay=.35){const c=S.ctx;const l=c.createOscillator();l.frequency.value=rate*rnd0(.92,1.08);const lg=c.createGain();lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(depth,t+delay+.3);l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+dur+1.2);}
  const rnd0=(a,b)=>a+Math.random()*(b-a);
  function swell(g,t,dur,vol,a,r){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(a,dur*.6));g.gain.setValueAtTime(vol,t+Math.max(a,dur-r*.3));g.gain.linearRampToValueAtTime(0,t+dur+r);}
  function strings(notes,t,dur,vol=.03,cut=1700){const c=S.ctx;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=cut;f.Q.value=.5;
    const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=90;const g=c.createGain();swell(g,t,dur,vol,.6,.9);f.connect(hp);hp.connect(g);g.connect(S.mG);g.connect(S.rev);
    notes.forEach(n=>[-9,0,9].forEach(d=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=hz(n);o.detune.value=d;vib(o,t,dur,5,5+Math.random(),.1);o.connect(f);o.start(t);o.stop(t+dur+1.1);}));}
  function choir(notes,t,dur,vol=.035){const c=S.ctx;const g=c.createGain();swell(g,t,dur,vol,1.1,1.2);g.connect(S.mG);g.connect(S.rev);
    const mix=c.createGain();mix.gain.value=1;[[700,7,1],[1150,9,.55],[2700,10,.22]].forEach(([fr,q,a])=>{const b=c.createBiquadFilter();b.type="bandpass";b.frequency.value=fr;b.Q.value=q;const bg=c.createGain();bg.gain.value=a*2.2;mix.connect(b);b.connect(bg);bg.connect(g);});
    notes.forEach(n=>[-6,6].forEach(d=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=hz(n);o.detune.value=d;vib(o,t,dur,9,4.6,.4);o.connect(mix);o.start(t);o.stop(t+dur+1.3);}));}
  function harp(n,t,vol=.05,dec=1.8){const c=S.ctx;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+dec);
    const f=c.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(900,t+.5);f.connect(g);
    [[1,"triangle",1],[2,"sine",.4],[3,"sine",.15],[4.01,"sine",.06]].forEach(([r,ty,a])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=hz(n)*r;const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(f);o.start(t);o.stop(t+dec+.05);});
    g.connect(S.mG);g.connect(S.rev);}
  function horn(n,t,dur,vol=.05){const c=S.ctx;const f=c.createBiquadFilter();f.type="lowpass";f.Q.value=1.2;f.frequency.setValueAtTime(350,t);f.frequency.linearRampToValueAtTime(1500,t+.12);f.frequency.linearRampToValueAtTime(1000,t+dur);
    const g=c.createGain();swell(g,t,dur,vol,.07,.35);f.connect(g);g.connect(S.mG);g.connect(S.rev);
    [[0,"sawtooth",1],[7,"sawtooth",1],[-1200,"triangle",.5]].forEach(([d,ty,a])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=hz(n);o.detune.value=d;vib(o,t,dur,7,5,.45);const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(f);o.start(t);o.stop(t+dur+.5);});}
  function flute(n,t,dur,vol=.045){const c=S.ctx;const g=c.createGain();swell(g,t,dur,vol,.09,.3);g.connect(S.mG);g.connect(S.rev);g.connect(S.dly);
    [[1,"sine",1],[2,"triangle",.12]].forEach(([r,ty,a])=>{const o=c.createOscillator();o.type=ty;o.frequency.value=hz(n)*r;vib(o,t,dur,8,5.4,.3);const og=c.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t);o.stop(t+dur+.4);});
    noise(t,Math.min(dur,.25),{type:"bandpass",f:hz(n)*2,q:3,vol:vol*.5,dest:g});}
  function cello(n,t,len,vol=.07){const c=S.ctx;const f=c.createBiquadFilter();f.type="lowpass";f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(500,t+len);const g=c.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);f.connect(g);g.connect(S.mG);g.connect(S.rev);
    [-5,5].forEach(d=>{const o=c.createOscillator();o.type="sawtooth";o.frequency.value=hz(n);o.detune.value=d;o.connect(f);o.start(t);o.stop(t+len+.05);});}
  function contrabass(n,t,dur,vol=.09){const c=S.ctx;const o=c.createOscillator();o.type="sawtooth";o.frequency.value=hz(n);const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=260;const g=c.createGain();swell(g,t,dur,vol,.25,.6);o.connect(f);f.connect(g);g.connect(S.mG);o.start(t);o.stop(t+dur+.8);}
  function taiko(t,vol=.4,f0=95){const c=S.ctx;const o=c.createOscillator();o.type="sine";o.frequency.setValueAtTime(f0*1.5,t);o.frequency.exponentialRampToValueAtTime(f0*.55,t+.35);const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(g);g.connect(S.mG);g.connect(S.rev);o.start(t);o.stop(t+.75);
    noise(t,.14,{type:"lowpass",f:700,vol:vol*.5,dest:S.mG});noise(t,.04,{type:"bandpass",f:2200,q:1.5,vol:vol*.12,dest:S.rev});}
  function cymbal(t,dur,vol=.05){const c=S.ctx;const len=dur+.6;const s=c.createBufferSource();s.buffer=noiseBuf();s.loop=true;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=5000;const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.6);s.connect(hp);hp.connect(g);g.connect(S.mG);g.connect(S.rev);s.start(t);s.stop(t+len);}
  // Partitions (MIDI). Une mesure = 16 doubles-croches. Mélodies : [début, note, durée]
  const Dm=[50,57,62,65],Bb=[46,53,58,62],F=[41,53,57,60],C=[48,55,60,64],Gm=[43,55,58,62],A=[45,52,57,61],Am=[45,52,57,60];
  const SONGS={
    home:{tempo:72,prog:[Dm,Bb,F,C,Dm,Gm,Bb,A],
      mel:[[[0,69,6],[6,74,2],[8,76,4],[12,77,4]],[[0,74,8],[8,72,4],[12,70,4]],[[0,69,6],[6,72,2],[8,77,8]],[[0,76,4],[4,74,4],[8,72,8]],
           [[0,77,6],[6,76,2],[8,74,4],[12,69,4]],[[0,70,6],[6,69,2],[8,67,8]],[[0,65,4],[4,67,4],[8,69,4],[12,74,4]],[[0,73,16]]]},
    game:{tempo:96,prog:[Dm,Bb,F,C,Dm,Bb,Gm,A],
      mel:[[[0,62,6],[6,69,2],[8,69,4],[12,67,2],[14,69,2]],[[0,70,8],[8,69,4],[12,65,4]],[[0,72,6],[6,69,2],[8,65,4],[12,67,2],[14,69,2]],[[0,67,12],[12,64,4]],
           [[0,74,6],[6,72,2],[8,69,4],[12,72,2],[14,74,2]],[[0,77,8],[8,74,4],[12,70,4]],[[0,74,4],[4,72,4],[8,70,4],[12,67,4]],[[0,69,8],[8,73,8]]]},
    win:{tempo:76,prog:[Bb,F,C,Dm,Bb,F,Gm,C],
      mel:[[[0,74,4],[4,77,4],[8,82,8]],[[0,81,6],[6,79,2],[8,77,8]],[[0,79,4],[4,76,4],[8,72,8]],[[0,74,12],[12,77,4]],
           [[0,82,6],[6,81,2],[8,79,4],[12,77,4]],[[0,81,8],[8,77,8]],[[0,79,4],[4,77,4],[8,74,4],[12,72,4]],[[0,77,16]]]},
    lose:{tempo:60,prog:[Dm,Bb,Gm,A,Dm,Gm,Bb,A],
      mel:[[[0,74,8],[8,72,4],[12,70,4]],[[0,69,16]],[[0,70,6],[6,69,2],[8,67,8]],[[0,69,8],[8,73,8]],
           [[0,74,6],[6,72,2],[8,70,4],[12,69,4]],[[0,67,16]],[[0,65,4],[4,67,4],[8,69,8]],[[0,69,16]]]}};
  const ARP=[0,1,2,3,2,1,2,3]; // harpe en croches sur les notes de l'accord
  function sceneKey(){return S.scene==="end"?(typeof G!=="undefined"&&G&&G.winner==="P"?"win":"lose"):S.scene;}
  function schedule(){
    if(!S.ctx||!S.scene) return;
    if(!S.musicOn||!S.music){S.nextT=now()+.1;return;}
    if(S.nextT<now()-.15) S.nextT=now()+.05; // onglet en arrière-plan : on ne rattrape pas le retard (sinon toutes les notes partent d'un coup)
    const key=sceneKey(), sg=SONGS[key]; if(!sg||!(sg.tempo>0)) return; const spb=60/sg.tempo/4; // doubles-croches
    // Au plus 8 doubles-croches par passage, et on saute le retard au lieu de le rattraper : sur un téléphone, préparer
    // une note pouvait prendre plus de temps que sa durée, et la boucle ne s'arrêtait plus (jeu figé).
    let guard=0;
    while(S.nextT<now()+.3&&guard++<8){
      if(S.nextT<now()-.05){S.nextT=now()+.05;}
      const t=S.nextT, st=S.step%16, bar=Math.floor(S.step/16), bi=bar%8, loop=Math.floor(bar/8), ch=sg.prog[bi], cb=S.combat&&key==="game";
      const barLen=spb*16;
      // intensité : 0 = montée, 1 = thème, 2-3 = plein orchestre (le combat est toujours au maximum)
      const sec=key==="game"?(cb?3:Math.min(3,loop%4)):key==="home"?Math.min(2,loop%3):2;
      if(key==="game"||key==="home"){
        if(st===0){
          strings(ch.slice(1),t,barLen,sec>=2?.03:.022,sec>=2?2600:1500);
          contrabass(ch[0]-12,t,barLen,sec>=2?.11:.08);
          if(sec>=2) choir(ch.slice(1).map(n=>n+12),t,barLen,cb?.026:.03);
          if(key==="home"&&sec===0) choir(ch.slice(1),t,barLen,.03);
          if(bi===7&&sec>=1) cymbal(t+barLen/2,barLen/2,.06);
          if(bi===0&&sec>=2) cymbal(t,.05,.045);
        }
        // cordes qui martèlent (ostinato) : le moteur de l'épique
        const os=key==="home"?[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0]:(sec>=2?[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]:[1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1]);
        if(os[st]) cello(ch[0]+(st%8===6?7:0)+(sec>=2&&st%4===2?12:0),t,spb*(sec>=2?.85:1.3),key==="home"?.05:(sec>=2?.07:.055));
        // cuivres en accords sur les temps forts
        if(sec>=2&&(st===0||st===10)) ch.slice(1).forEach(n=>horn(n-12,t,spb*(st===0?5:3),cb?.03:.026));
        // mélodie
        const playMel=key==="home"?sec>=1:sec>=1;
        if(playMel) for(const [s0,n,d] of sg.mel[bi]) if(s0===st){
          if(key==="home"){ if(sec===1) flute(n,t,d*spb,.045); else { horn(n-12,t,d*spb,.05); horn(n,t,d*spb,.03); } }
          else { horn(n-(sec>=2?0:12),t,d*spb,sec>=2?.06:.05); if(sec>=3) horn(n-12,t,d*spb,.035); if(sec>=2&&!cb) choir([n],t,d*spb,.012); }
        }
        // percussions de guerre
        if(key==="home"){ if(st===0) taiko(t,sec>=2?.3:.2,75); if(st===8&&sec>=1) taiko(t,.16,90); if(bi===7&&st>=12) taiko(t,.18,110); }
        else if(sec===0){ if(st===0) taiko(t,.25,80); if(st===8) taiko(t,.16,95); if(st===12||st===14) taiko(t,.1,120); }
        else {
          if(st===0||st===6||st===8||st===11) taiko(t,st===0?.5:.32,st===0?80:100);
          if(st===4||st===12) tom(t,150,.12);
          if(sec>=2&&(st===14||st===15)) taiko(t,.22,130);
          if(bi===7&&st>=8) taiko(t,.2+(st-8)*.03,110+(st-8)*6); // roulement avant la reprise
        }
      } else {
        if(st===0){ strings(ch.slice(1),t,barLen,.025,1600); choir(ch.slice(1).map(n=>n+12),t,barLen,key==="win"?.028:.022); contrabass(ch[0]-12,t,barLen,.07); }
        if(st%2===0){const n=ch[ARP[(st/2)%8]]+12+(st>=8&&key!=="lose"?12:0); if(!(key==="lose"&&st%4))harp(n,t,.035,2.2);}
        for(const [s0,n,d] of sg.mel[bi]) if(s0===st){ horn(n-12,t,d*spb,.035); if(key==="win") flute(n,t,d*spb,.025); }
        if(key==="win"&&st===0&&bi%4===0) taiko(t,.25,80);
      }
      S.nextT+=spb; S.step++;
    }
  }
  function setScene(sc){
    if(sc===S.scene) return; S.scene=sc;
    if(!S.ctx) return;
    clearInterval(S.timer); S.step=0; S.nextT=now()+.1;
    if(sc) S.timer=setInterval(schedule,90);
  }
  function setCombat(on){S.combat=!!on;}
  // ---------- bruitages
  const rnd=(a,b)=>a+Math.random()*(b-a);
  // glissement d'une carte sur le tapis : bruit filtré qui balaie, puis petit « tap » à l'arrivée
  function slide(t,dur=.22,vol=.26,hi=2600,lo=700){noise(t,dur,{type:"bandpass",f:hi*rnd(.85,1.15),f2:lo*rnd(.85,1.15),q:.55,vol});noise(t,dur*.8,{type:"lowpass",f:900,vol:vol*.35});}
  function tap(t,vol=.28){noise(t,.05,{type:"lowpass",f:rnd(1400,1900),vol});noise(t,.025,{type:"highpass",f:3500,vol:vol*.4});}
  function clack(t,vol=.1){const f=rnd(1100,1400);[1,1.52,2.3].forEach((r,i)=>{const o=S.ctx.createOscillator();o.type="sine";o.frequency.value=f*r;const g=S.ctx.createGain();env(g,t,.001,.07+i*.01,vol/(i+1));o.connect(g);g.connect(S.sG);o.start(t);o.stop(t+.15);});noise(t,.02,{type:"highpass",f:2500,vol:vol*1.2});}
  const FX={
    click:()=>{const t=now();noise(t,.03,{type:"bandpass",f:rnd(2200,2800),q:2,vol:.12});tone(84,t,.05,{type:"triangle",vol:.035});},
    pickup:()=>{const t=now();slide(t,.14,.16,1400,3200);},
    card:()=>{const t=now();slide(t,.24,.28);tap(t+.2,.22);tone(81,t+.22,.35,{vol:.03});tone(88,t+.26,.4,{vol:.025});},
    unit:()=>{const t=now();slide(t,.22,.24);tap(t+.19,.3);kick(t+.19,.22,S.sG);},
    place:()=>{const t=now();tap(t,.25);},
    move:()=>{const t=now();slide(t,.34,.22,2000,500);tap(t+.31,.2);},
    endturn:()=>{const t=now();slide(t,.3,.2,1200,3000);bell(57,t+.08,.05,1.6);bell(64,t+.12,.035,1.6);},
    rune:()=>{const t=now();clack(t,.1);},
    recycle:()=>{const t=now();slide(t,.3,.2,2400,400);tap(t+.28,.18);tone(60,t+.2,.25,{type:"triangle",vol:.05,slide:-5});},
    pay:()=>{const t=now();[79,86].forEach((n,i)=>tone(n,t+i*.06,.4,{type:"triangle",vol:.06}));},
    hit:()=>{const t=now();noise(t,.18,{type:"lowpass",f:2400,f2:300,vol:.35});kick(t,.3,S.sG);},
    clash:()=>{const t=now();noise(t,.5,{type:"highpass",f:2500,vol:.25});[0,.004,.009].forEach((d,i)=>tone(86+i*5,t+d,.6,{type:"square",vol:.03,slide:-2}));kick(t,.6,S.sG);noise(t,.3,{type:"lowpass",f:500,vol:.4});},
    charge:()=>{const t=now();noise(t,.45,{type:"bandpass",f:300,f2:2400,q:2,vol:.18});tom(t,80,.3,S.sG);tom(t+.15,95,.25,S.sG);},
    death:()=>{const t=now();tone(57,t,.7,{type:"sawtooth",vol:.07,slide:-14});noise(t,.6,{type:"lowpass",f:1800,f2:150,vol:.3});noise(t+.08,.25,{type:"highpass",f:4000,vol:.1});},
    point:()=>{const t=now();[79,84,88].forEach((n,i)=>tone(n,t+i*.07,.5,{type:"triangle",vol:.08}));},
    conquer:()=>{const t=now();[67,71,74,79].forEach((n,i)=>tone(n,t+i*.09,.55,{type:"triangle",vol:.09}));tom(t,110,.3,S.sG);},
    lost:()=>{const t=now();[64,60,57].forEach((n,i)=>tone(n,t+i*.12,.5,{type:"triangle",vol:.08}));},
    turn:()=>{const t=now();bell(62,t,.09,2.5);bell(69,t+.05,.05,2.5);},
    draw:()=>{const t=now();slide(t,.18,.18,1800,3400);},
    win:()=>{const t=now();[60,64,67,72,76,79,84].forEach((n,i)=>tone(n,t+i*.11,.9,{type:"triangle",vol:.1}));pad([48,55,60,64],t+.6,3,.06,1500);},
    lose:()=>{const t=now();[57,53,50,45].forEach((n,i)=>tone(n,t+i*.3,1.1,{type:"sawtooth",vol:.05}));},
    // familles d'effets des sorts (card-fx.js) et combats (combat-fx.js)
    slam:()=>{const t=now();slide(t,.3,.22,700,2800);kick(t+.28,.5,S.sG);noise(t+.28,.35,{type:"lowpass",f:700,f2:120,vol:.35});tone(55,t+.28,.5,{type:"triangle",vol:.06,slide:-5});},
    beam:()=>{const t=now();tone(100,t,.55,{type:"sawtooth",vol:.045,slide:-34});tone(107,t+.01,.5,{type:"square",vol:.025,slide:-40});noise(t,.5,{type:"highpass",f:5200,vol:.12});},
    burn:()=>{const t=now();for(let i=0;i<9;i++)noise(t+i*.06+rnd(0,.03),.05,{type:"bandpass",f:rnd(1500,4200),q:3,vol:.16});noise(t,.7,{type:"lowpass",f:900,f2:200,vol:.18});},
    zap:()=>{const t=now();noise(t,.12,{type:"highpass",f:3000,vol:.45});noise(t+.03,.25,{type:"bandpass",f:1800,f2:400,q:1.5,vol:.3});kick(t,.35,S.sG);noise(t+.1,.9,{type:"lowpass",f:260,f2:60,vol:.4});},
    buff:()=>{const t=now();[72,76,79,84].forEach((n,i)=>tone(n,t+i*.07,.45,{type:"triangle",vol:.07}));bell(91,t+.3,.04,1.4);},
    debuff:()=>{const t=now();[66,62,58].forEach((n,i)=>tone(n,t+i*.1,.5,{type:"sawtooth",vol:.04,slide:-2}));noise(t,.5,{type:"lowpass",f:600,f2:150,vol:.15});},
    shield:()=>{const t=now();bell(84,t,.06,1.6);bell(91,t+.05,.04,1.6);noise(t,.3,{type:"highpass",f:6000,vol:.06});},
    heal:()=>{const t=now();[79,83,86,91].forEach((n,i)=>bell(n,t+i*.08,.035,1.2));},
    shatter:()=>{const t=now();noise(t,.35,{type:"highpass",f:3800,vol:.35});for(let i=0;i<6;i++)tone(rnd(95,110),t+rnd(0,.15),.25,{type:"triangle",vol:.025});noise(t,.25,{type:"lowpass",f:900,vol:.2});},
    impact:()=>{const t=now();kick(t,.7,S.sG);noise(t,.6,{type:"lowpass",f:1200,f2:90,vol:.5});noise(t,.18,{type:"highpass",f:3000,vol:.25});tom(t+.05,70,.35,S.sG);},
  };
  // Vrais sons enregistrés (packs CC0 : lentikula « Basic/Healing Spell Impacts », Kenney « Interface Sounds »),
  // convertis par tools/prepare-sons.mjs dans pwa/sons/. Plusieurs variantes par effet, jouées au hasard.
  // S'ils ne chargent pas, les sons synthétisés d'avant restent.
  const SMP_LIST={burn:3,zap:3,shield:3,heal:3,buff:3,debuff:2,click:2,pickup:2,draw:2,pay:1,place:2};
  const SMP={},SMP_LAST={};
  function loadSamples(c){Object.entries(SMP_LIST).forEach(([k,n])=>{for(let i=1;i<=n;i++){
    fetch("sons/"+k+i+".webm").then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(ab=>new Promise((ok,ko)=>c.decodeAudioData(ab,ok,ko))).then(buf=>{
      // début réel du son (le fichier commence par un court silence) et instant du choc
      const d=buf.getChannelData(0);let pk=0,pi=0;for(let j=0;j<d.length;j++){const a=Math.abs(d[j]);if(a>pk){pk=a;pi=j;}}
      let s0=0;while(s0<d.length&&Math.abs(d[s0])<pk*.02)s0++;s0=Math.max(0,s0-Math.round(.004*buf.sampleRate));
      (SMP[k]=SMP[k]||[]).push({buf,off:s0/buf.sampleRate,peak:Math.max(0,(pi-s0)/buf.sampleRate)});}).catch(()=>{});}});}
  function sample(k,delay){const L=SMP[k];if(!L||!L.length)return false;const c=S.ctx;
    let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===SMP_LAST[k])i=(i+1)%L.length;SMP_LAST[k]=i;const v=L[i];
    const src=c.createBufferSource();src.buffer=v.buf;src.playbackRate.value=.96+Math.random()*.08;const g=c.createGain();g.gain.value=1;
    src.connect(g);g.connect(S.sG);
    // delay = millisecondes avant le choc visuel : le son démarre plus tôt pour que son choc tombe pile dessus
    let when=c.currentTime,off=v.off;if(delay!=null){const lead=delay/1000-v.peak;if(lead>=0)when+=lead;else off+=Math.min(v.peak,-lead);}
    src.start(when,off);return true;}
  const LAST={};let LASTANY=0;const FREE={rune:1,clash:1,charge:1,win:1,lose:1,endturn:1,slam:1,beam:1,burn:1,zap:1,buff:1,debuff:1,shield:1,heal:1,shatter:1,impact:1};function play(k){try{if(!S.ctx||S.muted||!S.sfx||!S.sfxOn)return;if(typeof SIM!=="undefined"&&SIM)return;const n=performance.now();if(!FREE[k]&&n-LASTANY<110)return;if(k!=="rune"&&LAST[k]&&n-LAST[k]<(k==="move"?900:220))return;LAST[k]=n;LASTANY=n;if(S.ctx.state==="suspended")S.ctx.resume();if(!sample(k))FX[k]&&FX[k]();}catch(e){}}
  // son calé sur un choc visuel qui arrivera dans « ms » millisecondes (projectile, éclair)
  function hit(k,ms){try{if(!S.ctx||S.muted||!S.sfx||!S.sfxOn)return;if(typeof SIM!=="undefined"&&SIM)return;if(S.ctx.state==="suspended")S.ctx.resume();
    if(!sample(k,ms))setTimeout(()=>{try{FX[k]&&FX[k]();}catch(e){}},ms);}catch(e){}}
  function musicOn(on){S.musicOn=on;try{APP_RUNTIME.storage.setItem("rb_music_on",on?1:0);}catch(e){}if(S.ctx){S.mG.gain.setTargetAtTime(on?S.music*.5:0,S.ctx.currentTime,.08);S.nextT=now()+.1;}}
  function vol(kind,v){S[kind]=v;try{APP_RUNTIME.storage.setItem(kind==="music"?"rb_music":"rb_sfx",v);}catch(e){}if(S.ctx){if(kind==="music")S.mG.gain.value=S.musicOn?v*.5:0;else S.sG.gain.value=v;}}
  function mute(m){S.muted=m;try{APP_RUNTIME.storage.setItem("rb_mute",m?1:0);}catch(e){}if(S.master)S.master.gain.setTargetAtTime(m?0:1,S.ctx.currentTime,.05);const b=$("sndbtn");if(b){b.innerHTML=m?SNDI_OFF:SNDI_ON;b.title=m?"Remettre le son":"Couper le son";}}
  // démarrage au premier geste (règle des navigateurs)
  const unlock=()=>{const first=!S.ctx;const c=init();if(!c)return;if(c.state==="suspended")c.resume();if(first){const sc=S.scene;S.scene=null;setScene(sc||"home");}};
  ["pointerdown","keydown","touchstart"].forEach(ev=>document.addEventListener(ev,unlock,{once:false,passive:true}));
  function sfxOn(on){S.sfxOn=on;try{APP_RUNTIME.storage.setItem("rb_sfx_on",on?1:0);}catch(e){}}
  const samples=()=>Object.fromEntries(Object.entries(SMP).map(([k,v])=>[k,v.length]));
  return {S,play,hit,samples,setScene,setCombat,vol,mute,init,musicOn,sfxOn};
})();

(function(){
  // ---------- bouton son + réglages
  const b=document.createElement("button");b.id="sndbtn";b.type="button";b.innerHTML=SND.S.muted?SNDI_OFF:SNDI_ON;b.title=SND.S.muted?"Remettre le son":"Couper le son";
  // Le bouton ouvre un petit menu pour couper la musique et/ou les effets sonores séparément
  const allOff=()=>!SND.S.musicOn&&!SND.S.sfxOn;
  const icon=()=>{b.innerHTML=(SND.S.muted||allOff())?SNDI_OFF:SNDI_ON;b.title="Son : musique et effets";};
  const menu=document.createElement("div");menu.id="sndmenu";menu.hidden=true;document.body.appendChild(menu);
  const drawMenu=()=>{menu.innerHTML=`<button type="button" data-snd="music" class="${SND.S.musicOn?"on":""}"><span>Musique</span><b>${SND.S.musicOn?"Activée":"Coupée"}</b></button><button type="button" data-snd="sfx" class="${SND.S.sfxOn?"on":""}"><span>Effets sonores</span><b>${SND.S.sfxOn?"Activés":"Coupés"}</b></button>`;
    menu.querySelector('[data-snd="music"]').onclick=e=>{e.stopPropagation();if(SND.S.muted)SND.mute(false);SND.musicOn(!SND.S.musicOn);drawMenu();icon();};
    menu.querySelector('[data-snd="sfx"]').onclick=e=>{e.stopPropagation();if(SND.S.muted)SND.mute(false);SND.sfxOn(!SND.S.sfxOn);drawMenu();icon();if(SND.S.sfxOn)SND.play("point");};};
  b.onclick=e=>{e.stopPropagation();drawMenu();menu.hidden=!menu.hidden;};
  document.addEventListener("click",e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==b)menu.hidden=true;});
  if(SND.S.muted){SND.musicOn(false);SND.sfxOn(false);SND.mute(false);} // ancien « tout couper » : on le traduit en musique + effets coupés
  document.body.appendChild(b);icon();
  
  VIEW.layer("homeTab",{id:"fx_audio:199",order:30,file:"legacy/fx_audio.js",note:""},_ht=>function(t,p,inGame){let h=_ht.apply(this,arguments);
    if(t==="options"){const row=`<div class="hrow sndrow"><span><b>Musique</b></span><button class="btn ${SND.S.musicOn?"primary":""}" id="hmusicon">${SND.S.musicOn?"Activée":"Coupée"}</button><input type="range" min="0" max="1" step="0.05" value="${SND.S.music}" id="hmusic"><span><b>Effets sonores</b></span><input type="range" min="0" max="1" step="0.05" value="${SND.S.sfx}" id="hsfx"><span class="sum">Tu peux couper la musique et garder les effets sonores. Le bouton de son en bas à droite coupe tout.</span></div>`;
      h=h.replace('<div class="hrow">',row+'<div class="hrow">');}
    return h;});
  
  VIEW.layer("bindHome",{id:"fx_audio:204",order:30,file:"legacy/fx_audio.js",note:""},_bh=>function(){const r=_bh.apply(this,arguments);const m=$("hmusic"),s=$("hsfx");
    if(m)m.oninput=()=>SND.vol("music",+m.value);if(s){s.oninput=()=>SND.vol("sfx",+s.value);s.onchange=()=>SND.play("point");}
    const mo=$("hmusicon");if(mo)mo.onclick=()=>{SND.musicOn(!SND.S.musicOn);mo.textContent=SND.S.musicOn?"Activée":"Coupée";mo.classList.toggle("primary",SND.S.musicOn);};return r;});

  // ---------- ambiance selon l'écran, bruitages selon ce qui change
  let prev=null,lastCard=0,lastRune=0;
  function scene(){
    if(typeof SIM!=="undefined"&&SIM)return;
    const home=document.body.classList.contains("athome");
    SND.setScene(home||!G?"home":G.over?"end":"game");
    SND.setCombat(!home&&G&&G.combat);
  }
  setInterval(scene,700);
  
  VIEW.layer("render",{id:"fx_audio:218",order:250,file:"legacy/fx_audio.js",note:""},_r=>function(){const r=_r.apply(this,arguments);
    try{scene();if(G&&!document.body.classList.contains("athome")){
      const cur={ps:G.P.score,os:G.O.score,ctrl:G.bfs.map(b=>b.ctrl).join(),units:new Set([...G.bfs.flatMap(b=>b.units),...G.P.base,...G.O.base].map(u=>u.uid)),active:G.active,over:G.over,
        hand:G.P.hand.length,runes:G.P.runes.filter(x=>!x.ready).length+G.O.runes.filter(x=>!x.ready).length,pos:[...G.bfs.flatMap((b,i)=>b.units.map(u=>u.uid+"@"+i)),...G.P.base.map(u=>u.uid+"@b"),...G.O.base.map(u=>u.uid+"@b")].join()};
      if(prev&&prev.game===G){
        const lost=[...prev.units].filter(x=>!cur.units.has(x)).length, added=[...cur.units].filter(x=>!prev.units.has(x)).length;
        // un seul bruitage par changement d'état, le plus important d'abord (évite les sons empilés)
        const q=[];
        if(cur.over&&!prev.over)q.push(G.winner==="P"?"win":"lose");
        if(cur.ctrl!==prev.ctrl){const was=prev.ctrl.split(","),now=G.bfs.map(b=>b.ctrl);if(now.some((c,i)=>c==="P"&&was[i]!=="P"))q.push("conquer");else if(now.some((c,i)=>c==="O"&&was[i]!=="O"))q.push("lost");}
        if(cur.ps>prev.ps)q.push("point");
        if(lost&&!window.rbSeqQuiet)q.push("death");
        if(cur.active!==prev.active&&!G.over)q.push("turn");
        if(!lost&&added&&Date.now()-lastCard>600)q.push("place");
        if(cur.hand>prev.hand&&cur.active===prev.active)q.push("draw");
        if(cur.ctrl===prev.ctrl&&cur.pos!==prev.pos&&!added&&!lost)q.push("move");
        if(cur.runes>prev.runes&&Date.now()-lastRune>500)q.push("rune");
        if(q.length)SND.play(q[0]);
      }
      cur.game=G;prev=cur;}}catch(e){}
    return r;});
  
  RULES.layer("playCard",{id:"fx_audio:240",order:90,file:"legacy/fx_audio.js",note:""},_pc=>async function(s,k,o){const r=await _pc.apply(this,arguments);if(r!==false&&C[k]){lastCard=Date.now();SND.play(C[k].type==="unit"?"unit":"card");}return r;});
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target;if(!t)return;
    const pr=t.closest("[data-pr]");
    if(pr){lastRune=Date.now();const m=/\bm1\b/.test(pr.className)?2:/\bm2\b/.test(pr.className)?0:1;const ready=!pr.querySelector(".rune.ex");SND.play(!ready?(m?"rune":"click"):m===1?"rune":m===2?"recycle":"click");return;}
    if(t.closest("#endturn"))return SND.play("endturn");
    if(t.closest("#payOk"))return SND.play("pay");
    if(t.closest("#payAuto")){lastRune=Date.now();[0,90,180,270].forEach(d=>setTimeout(()=>SND.play("rune"),d));return;}
    if(t.closest("#hand .hcard,[data-champ]"))return SND.play("pickup");
    if(t.closest(".unit[data-u]"))return SND.play("pickup");
    if(t.closest(".btn.dest,[data-dest],#toBase"))return SND.play("move");
    if(t.closest("button.btn,.htab,.hcardx,.oppcard,.tsdot,.mclose"))SND.play("click");},true);
  window.addEventListener("rb-drag",()=>SND.play("pickup"));

  // ---------- combats vivants
  const off=()=>typeof ANIM!=="undefined"&&ANIM==="off"||matchMedia("(prefers-reduced-motion:reduce)").matches;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const layer=()=>$("fxlayer")||document.body;
  function spark(x,y,n=18,col="#ffd27a"){const L=layer();for(let i=0;i<n;i++){const d=document.createElement("i");d.className="fxspark";const a=Math.random()*Math.PI*2,r=40+Math.random()*90;
      d.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r}px;background:${col};animation-delay:${Math.random()*60}ms`;L.appendChild(d);setTimeout(()=>d.remove(),800);}
    const f=document.createElement("i");f.className="fxflash";f.style.left=x+"px";f.style.top=y+"px";L.appendChild(f);setTimeout(()=>f.remove(),600);}
  function bigNum(x,y,txt,cls){const d=document.createElement("div");d.className="fxbig "+cls;d.innerHTML=txt;d.style.left=x+"px";d.style.top=y+"px";layer().appendChild(d);setTimeout(()=>d.remove(),1500);}
  async function combatShow(){
    const C0=G.combat;if(!C0)return; const b=C0.b; const sec=document.querySelectorAll("#bfs .bf")[b]; if(!sec)return;
    let sides;try{sides=combatSides(b);}catch(e){return;} const {att,def}=sides; if(!att.length||!def.length)return;
    const aSum=att.reduce((s,u)=>s+(u.stun?0:might(u,true)),0), dSum=def.reduce((s,u)=>s+(u.stun?0:might(u,false)),0);
    const el=u=>sec.querySelector(`.unit[data-u="${u.uid}"]`);
    const aEl=att.map(el).filter(Boolean), dEl=def.map(el).filter(Boolean);
    sec.scrollIntoView({block:"nearest",behavior:"smooth"});
    const r=sec.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
    sec.classList.add("fxclash");
    const ov=document.createElement("div");ov.className="fxvs";ov.innerHTML=`<span class="${C0.att==="P"?"me":"op"}">${aSum}</span><i>contre</i><span class="${C0.att==="P"?"op":"me"}">${dSum}</span>`;
    ov.style.left=cx+"px";ov.style.top=cy+"px";layer().appendChild(ov);
    SND.play("charge");
    await sleep(520);
    // élan : chaque camp se jette vers l'autre
    const center=x=>{const q=x.getBoundingClientRect();return {x:q.left+q.width/2,y:q.top+q.height/2};};
    const lunge=(els,toward)=>els.forEach((e,i)=>{const p=center(e);const dx=(toward.x-p.x)*.28,dy=(toward.y-p.y)*.42;
      e.animate([{transform:"none"},{transform:`translate(${-dx*.15}px,${-dy*.15}px) scale(.97)`,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(1.08)`,offset:.7},{transform:"none"}],{duration:620,delay:i*40,easing:"cubic-bezier(.5,0,.3,1)"});});
    const aC=aEl.length?center(aEl[0]):{x:cx,y:cy}, dC=dEl.length?center(dEl[0]):{x:cx,y:cy};
    lunge(aEl,dC);lunge(dEl,aC);
    await sleep(430);
    SND.play("clash");spark(cx,cy,26);
    const board=document.querySelector(".board");if(board)board.animate([{transform:"none"},{transform:"translate(-6px,3px)"},{transform:"translate(5px,-3px)"},{transform:"translate(-3px,2px)"},{transform:"none"}],{duration:380});
    [...aEl,...dEl].forEach(e=>e.classList.add("fxhit"));
    const dP=dEl.length?dC:{x:cx,y:cy+40}, aP=aEl.length?aC:{x:cx,y:cy-40};
    bigNum(dP.x,dP.y-20,"−"+aSum,"dmg");bigNum(aP.x,aP.y-20,"−"+dSum,"dmg");
    await sleep(820);
    [...aEl,...dEl].forEach(e=>e.classList.remove("fxhit"));
    ov.classList.add("out");setTimeout(()=>ov.remove(),400);sec.classList.remove("fxclash");
  }
  
  let resolving=null;
  RULES.layer("resolveCombat",{id:"fx_audio:292",order:50,file:"legacy/fx_audio.js",note:""},_rc=>async function(){
    if(resolving&&G&&resolving===G.combat) return; // déjà en cours (animation) : on ne résout pas deux fois
    const C0=G&&G.combat; resolving=C0;
    try{if(!off()&&C0&&!(typeof SIM!=="undefined"&&SIM)){try{await (window.rbCombatShow||combatShow)();}catch(e){}}
      if(!G||!G.combat||G.combat!==C0) return;
      return await _rc.apply(this,arguments);}
    finally{if(resolving===C0)resolving=null;}});
  // les unités qui meurent éclatent
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.classList&&n.classList.contains("fxghost")){const r=n.getBoundingClientRect();spark(r.left+r.width/2,r.top+r.height/2,14,"#ff7a5c");}}))).observe($("fxlayer")||document.body,{childList:true});

  const css=`
#sndbtn{display:grid;place-items:center;position:fixed;right:12px;bottom:12px;z-index:45;width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:rgba(16,18,28,.9);color:var(--ink);font-size:18px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#sndbtn:hover{border-color:var(--gold)}
#sndmenu{position:fixed;right:12px;bottom:60px;z-index:46;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:12px;border:1px solid var(--line);background:rgba(16,18,28,.96);box-shadow:0 8px 24px rgba(0,0,0,.45);min-width:190px}
#sndmenu[hidden]{display:none}
#sndmenu button{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:9px 12px;border-radius:9px;border:1px solid var(--line);background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:40px}
#sndmenu button b{font-weight:600;color:var(--muted,#9aa)}
#sndmenu button.on b{color:var(--gold)}
@media (max-width:760px){#sndmenu{bottom:130px;right:8px}}
@media (max-width:760px){#sndbtn{bottom:90px;right:8px;width:34px;height:34px;font-size:15px}}
.sndrow input[type=range]{accent-color:var(--gold);width:140px}
.fxspark{position:fixed;width:6px;height:6px;border-radius:50%;pointer-events:none;box-shadow:0 0 8px currentColor;animation:fxspark .7s cubic-bezier(.2,.8,.3,1) forwards;z-index:39}
@keyframes fxspark{0%{transform:translate(-50%,-50%) scale(1.4);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.2);opacity:0}}
.fxflash{position:fixed;width:20px;height:20px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0,#ffe3a0 30%,rgba(255,170,60,0) 70%);transform:translate(-50%,-50%);animation:fxflash .5s ease-out forwards;z-index:38}
@keyframes fxflash{0%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(14);opacity:0}}
.fxvs{position:fixed;z-index:39;pointer-events:none;transform:translate(-50%,-50%);display:flex;align-items:center;gap:14px;padding:8px 22px;border-radius:999px;background:rgba(12,10,20,.88);border:1px solid #b8433d;box-shadow:0 0 40px rgba(226,85,79,.5);animation:fxvsin .45s cubic-bezier(.2,1.4,.4,1)}
.fxvs span{font:800 38px var(--display)}.fxvs .me{color:var(--gold)}.fxvs .op{color:#e39a5a}.fxvs i{font-style:normal;font-size:28px;animation:fxswords .9s ease-in-out infinite}
.fxvs.out{animation:fxvsout .4s forwards}
@keyframes fxvsin{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}}
@keyframes fxvsout{to{opacity:0;transform:translate(-50%,-80%) scale(.8)}}
@keyframes fxswords{50%{transform:scale(1.3) rotate(-8deg)}}
.bf.fxclash{box-shadow:0 0 0 2px #e2554f inset,0 0 40px rgba(226,85,79,.45)!important;transition:box-shadow .3s}
.unit.fxhit{animation:fxhit .5s;filter:brightness(1.8) saturate(.4)}
@keyframes fxhit{0%,100%{translate:0 0}20%{translate:-5px 0}40%{translate:5px 0}60%{translate:-3px 0}80%{translate:3px 0}}
.fxbig{position:fixed;z-index:40;pointer-events:none;transform:translate(-50%,-50%);font:800 34px var(--display);color:#ff5a50;text-shadow:0 3px 10px #000,0 0 18px rgba(255,80,60,.6);animation:fxbig 1.4s ease-out forwards}
@keyframes fxbig{0%{opacity:0;transform:translate(-50%,-30%) scale(.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1.25)}30%{transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-140%) scale(1)}}
.fxghost.go{animation:fxdie .75s cubic-bezier(.5,0,.8,.4) forwards!important;transition:none!important}
@keyframes fxdie{0%{opacity:1;transform:none;filter:brightness(2) saturate(0)}25%{transform:translate(-3px,0) rotate(-3deg);filter:brightness(1.4) sepia(1) hue-rotate(-40deg) saturate(4)}100%{opacity:0;transform:translateY(26px) rotate(12deg) scale(.7);filter:blur(4px) brightness(.4)}}
`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
