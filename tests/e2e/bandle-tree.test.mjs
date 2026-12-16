// Bandle Tree (« You may hide an additional card here ») : une 2ᵉ carte cachée sur ce champ, pas une 3ᵉ ;
// la 2ᵉ prend la place de la 1ʳᵉ quand celle-ci part ; perdre le champ défausse les deux.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openGame } from "./lib/harness.mjs";

let game, page;
before(async () => { game = await openGame(); page = game.page; });
after(async () => { await game?.close(); });

test("deux cartes cachées sur Bandle Tree, une seule ailleurs", async () => {
  const r = await page.eval(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));
    try{closeModal()}catch(e){} if(!G){hideHome();newGame("m_jinx","m_vex");await W(1500);try{closeModal()}catch(e){}}
    const ks=Object.keys(C).filter(k=>C[k].hidden&&!C[k].token).slice(0,3);
    G.bfs[0]=Object.assign(G.bfs[0],{key:"bandle",...BFS.bandle,ctrl:"P",hidden:null,hidden2:null});
    const other=Object.keys(BFS).find(k=>k!=="bandle"&&BFS[k].name!==BFS.bandle.name); // le champ témoin n'est jamais Bandle Tree
    G.bfs[1]=Object.assign(G.bfs[1],{key:other,...BFS[other],ctrl:"P",hidden:null,hidden2:null});
    addToken("P","spriteTok",0,true); addToken("P","spriteTok",1,true); // un champ se contrôle avec une unité dessus
    G.bfs[0].ctrl="P"; G.bfs[1].ctrl="P";
    G.active="P";G.prio="P";G.phase="action";G.combat=null;
    const oldPay=window.pay, oldCan=window.canPay; window.pay=async()=>true; window.canPay=()=>true; // paiement hors sujet ici
    const hide=async(b)=>{G.P.hand.push(ks[0]);return hideCard("P",ks[0],b,G.P.hand.length-1);};
    const optsFor=b=>{G.P.hand.push(ks[1]);const o=playOptionsS("P",ks[1],{from:"hand",idx:G.P.hand.length-1});G.P.hand.pop();return o.some(x=>x.label.startsWith("Cacher face cachée sur "+G.bfs[b].name+" "));};
    const a1=await hide(0), a2=optsFor(0), a3=await hide(0); const a4=optsFor(0);
    await hide(1); const b2=optsFor(1);
    render(); const shown=!!document.querySelector(".facedown2");
    G.bfs[0].hidden=null; const promoted=canFlip(G.bfs[0],"P")!==undefined&&!!G.bfs[0].hidden&&!G.bfs[0].hidden2;
    await hide(0); const trash=G.P.trash.length; G.bfs[0].ctrl="O"; normCtrl();
    window.pay=oldPay; window.canPay=oldCan;
    return {a1,a2,a3,a4,b2,shown,promoted,lost:G.P.trash.length-trash,left:!!(G.bfs[0].hidden||G.bfs[0].hidden2)};})()`);
  assert.equal(r.a1, true, "1re carte cachée");
  assert.equal(r.a2, true, "Bandle Tree propose une 2e carte");
  assert.equal(r.a3, true, "2e carte cachée");
  assert.equal(r.a4, false, "pas de 3e carte");
  assert.equal(r.b2, false, "un champ normal reste à une carte");
  assert.equal(r.shown, true, "la 2e carte est affichée");
  assert.equal(r.promoted, true, "la 2e prend la place de la 1re");
  assert.equal(r.lost, 2, "perdre le champ défausse les deux cartes");
  assert.equal(r.left, false);
  assert.deepEqual(page.errors, []);
});
