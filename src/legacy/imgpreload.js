// =====================================================================
// Images des cartes : préchargement des decks de la partie + nouvel essai si une image échoue
// =====================================================================
(function(){
  const done=new Set();let queue=[],running=0;
  function pump(){while(running<4&&queue.length){const u=queue.shift();if(done.has(u))continue;done.add(u);running++;
    const im=new Image();im.decoding="async";let tries=0;
    const fin=()=>{running--;pump();};
    im.onload=fin;im.onerror=()=>{if(tries++<2){setTimeout(()=>{im.src=u+(u.includes("?")?"&":"?")+"rbp="+tries;},1500*tries);}else fin();};
    im.src=u;}}
  function add(urls,front){const L=urls.filter(u=>u&&!done.has(u));queue=front?L.concat(queue):queue.concat(L);pump();}
  const imgOf=k=>{try{return cardImg(k);}catch(e){return null;}};
  function deckUrls(dk){const D=DECKS[dk];if(!D)return [];const out=[];
    try{if(D.legend&&LEGEND_IMG[D.legend])out.push(imgURL(LEGEND_IMG[D.legend]));}catch(e){}
    if(D.champ)out.push(imgOf(D.champ));Object.keys(D.list||{}).forEach(k=>out.push(imgOf(k)));
    (D.bfs||[]).forEach(b=>{try{if(typeof BF_IMG!=="undefined"&&BF_IMG[b])out.push(imgURL(BF_IMG[b]));}catch(e){}});
    return out;}
  window.rbPreloadDeck=(dk,front)=>add(deckUrls(dk),front);
  if(typeof newGame==="function"){VIEW.layer("newGame",{id:"imgpreload:19",order:120,file:"legacy/imgpreload.js",note:""},_ng=>function(pk,ok){
    try{ // d'abord la main et le plateau, puis le reste des deux decks
      add([pk,ok].flatMap(deckUrls),true);}catch(e){}
    const r=_ng.apply(this,arguments);
    try{if(G&&G.P)add(G.P.hand.map(imgOf).concat(G.bfs.map(b=>{try{return BF_IMG[b.key]&&imgURL(BF_IMG[b.key]);}catch(e){return null;}})),true);}catch(e){}
    return r;});}
  // quand le réseau revient, on recharge les images qui avaient échoué
  addEventListener("online",()=>{try{if(typeof IMG_FAIL!=="undefined")IMG_FAIL.clear();if(typeof render==="function"&&G&&G.P)render();}catch(e){}});
})();
