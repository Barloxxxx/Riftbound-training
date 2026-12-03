// Unité qui rejoint une attaque déjà commencée (Ambush, carte cachée retournée…) : elle devient attaquante et
// ses effets « Quand j'attaque » se déclenchent, une fois par combat.
// Core Rules (RiftJudge, version du 09/10/2026) :
//  - 466.2.c.3.a : une unité de l'attaquant qui arrive sur le champ après le début du combat gagne la désignation
//    Attaquant au nettoyage qui suit l'action ;
//  - 383.4.e : les déclencheurs d'attaque (« When I attack ») se déclenchent quand une unité gagne la désignation
//    Attaquant pour la première fois pendant un combat (vérifié une seule fois par combat, 383.4.e.2.a).
// Cas d'origine : Vi, Peacekeeper jouée en Ambush pendant ton attaque n'étourdissait personne.
// Seuls les effets propres à l'unité (sa carte, ses équipements, Disarm) se déclenchent : les effets de début de
// combat (champ de bataille, Légendes…) ne se rejouent pas.
async function lateAttackerTriggers(u,att,b){
  const def=ENEMY(att);
  if(u.k==="vi"){
    const t=await chooseUnit(att,{prompt:"Vi attaque : choisis une unité ennemie ici à étourdir.",filter:x=>x.owner===def&&bfOf(x)===b,ai:c=>strongestOf(c)});
    if(t){stunBy(att,t);log(`Vi attaque : ${nm(t.k)} est étourdie.`,att);}
  }
  if(u.k==="kennen"&&locate(u.uid)) await kennenStun(u,att,b);
  if(FX[u.k]&&FX[u.k].onAttack&&locate(u.uid)) await FX[u.k].onAttack(u,att,b);
  if(typeof eqHook==="function") for(const f of eqHook(u,"onAttack")) if(locate(u.uid)) await f(u,att,b);
  const n=C[u.k].disarm||0;
  if(n&&locate(u.uid)){const t=await chooseUnit(att,{prompt:`${nm(u.k)} (Disarm ${n}) : −${n} Might à une unité ennemie ici.`,filter:x=>x.owner===def&&bfOf(x)===b,ai:c=>strongestOf(c)});if(t)reduceMight(att,t,n,`Disarm (${nm(u.k)})`);}
  checkDeaths(); render();
}
RULES.layer("playCard",{id:"regle-attaquant-tardif:21",order:1000,file:"legacy/regle-attaquant-tardif.js",note:"Unité qui rejoint une attaque en cours : ses « Quand j'attaque » se déclenchent (CR 466.2.c.3.a, 383.4.e)"},
  _pc=>async function(s,k,o){
    const cb=G&&G.combat; const b=cb?cb.b:null;
    const before=cb&&b!=null&&G.bfs[b]?new Set(G.bfs[b].units.map(x=>x.uid)):null;
    const r=await _pc.apply(this,arguments);
    if(before&&G.combat===cb&&!G.over){
      const trig=cb.lateAtt||(cb.lateAtt=new Set());
      for(const u of G.bfs[b].units.filter(x=>x.owner===cb.att&&!before.has(x.uid)&&!trig.has(x.uid))){
        trig.add(u.uid); if(locate(u.uid)) await lateAttackerTriggers(u,cb.att,b);
      }
    }
    return r;
  });
