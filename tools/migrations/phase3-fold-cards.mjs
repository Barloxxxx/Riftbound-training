// Phase 3 (03/12/2026) — migration ponctuelle, conservée pour mémoire : ramène dans la définition de chaque
// carte les corrections RiftJudge qui étaient empilées dans tricky.js et cardfix.js.
// Chaque remplacement doit trouver son texte exactement une fois, sinon rien n'est écrit.
import fs from "node:fs";
import path from "node:path";

const L = path.resolve(import.meta.dirname, "../../src/legacy");
const D = path.resolve(import.meta.dirname, "../../src/data");
const files = new Map();
const get = f => { if (!files.has(f)) files.set(f, fs.readFileSync(f, "utf8")); return files.get(f); };
function rep(file, oldText, newText) {
  const t = get(file); const n = t.split(oldText).length - 1;
  if (n !== 1) throw new Error(`${path.basename(file)} : texte trouvé ${n} fois :\n${oldText.slice(0, 160)}`);
  files.set(file, t.replace(oldText, () => newText));
}
// extrait une portion de tricky.js entre deux marqueurs (inclus) et la retire
function cut(file, startMarker, endMarker) {
  const t = get(file); const a = t.indexOf(startMarker); if (a < 0) throw new Error("début introuvable : " + startMarker);
  const b = t.indexOf(endMarker, a); if (b < 0) throw new Error("fin introuvable : " + endMarker);
  const piece = t.slice(a, b + endMarker.length); files.set(file, t.slice(0, a) + t.slice(b + endMarker.length)); return piece;
}
const tricky = path.join(L, "tricky.js"), cardfix = path.join(L, "cardfix.js");
const O = path.join(L, "origins.js"), O2 = path.join(L, "origins2.js"), S = path.join(L, "spiritforged.js"),
  U = path.join(L, "unleashed.js"), V = path.join(L, "vendetta.js"), R = path.join(L, "radiance.js"), E = path.join(L, "engine2.js");

// ---------- Vitesse des capacités activées (sans [Action]/[Reaction] dans le code d'origine) ----------
cut(tricky, "(function(){const set=(k,sp,gear)=>", 'set("s117","reaction",true);set("s083","reaction",true);})();\n');
rep(S, '"082":{f:{noCombatDmg:true},x:{onAttack:', '"082":{f:{noCombatDmg:true},x:{onAttack:'); // vérification de présence
rep(S, 'acts:[{label:"1 Esprit : retourner à la base",', 'acts:[{label:"1 Esprit : retourner à la base",speed:"action",');
rep(S, 'acts:[{label:"1 Calme : échanger de place avec une de tes unités",', 'acts:[{label:"1 Calme : échanger de place avec une de tes unités",speed:"action",');
rep(U, 'acts:[{label:"1 énergie + 1 Puissance, épuiser : étourdir un attaquant ici",', 'acts:[{label:"1 énergie + 1 Puissance, épuiser : étourdir un attaquant ici",speed:"action",');
rep(V, 'acts:[{label:"1 énergie + 1 Chaos : échanger avec un Shadow Clone",', 'acts:[{label:"1 énergie + 1 Chaos : échanger avec un Shadow Clone",speed:"action",');
rep(R, 'acts:[{label:"Défausser 1, 1 énergie + 1 Furie : se rejouer dans ta base",', 'acts:[{label:"Défausser 1, 1 énergie + 1 Furie : se rejouer dans ta base",speed:"action",');
rep(U, 'acts:[{label:"Épuiser : +1 énergie",can:u=>u.ready,', 'acts:[{label:"Épuiser : +1 énergie",speed:"reaction",can:u=>u.ready,');
rep(S, 'gact:{label:"Épuiser : convertir de l\'énergie en Puissance",', 'gact:{label:"Épuiser : convertir de l\'énergie en Puissance",speed:"reaction",');
rep(S, 'gact:{label:"Épuiser : convertir des runes en énergie",', 'gact:{label:"Épuiser : convertir des runes en énergie",speed:"reaction",');
// le commentaire d'origine reste au-dessus du contrôle de vitesse (unitAct), toujours dans les règles

// ---------- Loyal Poro (u156) ----------
cut(tricky, "// Loyal Poro : « si je ne suis pas mort seul »", 'return _dk(u,s,lb);};}})();\n');
rep(U, '"156":{x:{dk:(u,s,lb)=>{const L=lb>=0', '"156":{x:{dk:(u,s,lb)=>{if(u.tmp&&u.tmp.hadPeer){drawN(s,1,"Loyal Poro");return;}/* « si je ne suis pas mort seul » : vérifié au moment de la mort, morts simultanées comprises */const L=lb>=0');

// ---------- Zenith Blade (o262) ----------
rep(tricky, "  if(FX.o262)FX.o262.need=s=>unitsOf(s).length>0;\n", "");
rep(O, '"262":{f:{speed:"action"},x:{tg:', '"262":{f:{speed:"action"},x:{need:s=>unitsOf(s).length>0/* q/5998 : injouable sans unité alliée */,tg:');

// ---------- Last Stand (o069) ----------
rep(tricky, "  // Last Stand : on ajoute la Might actuelle à la résolution ; une Might négative ajoute 0\n  if(FX.o069){FX.o069.run=async(s,T)=>{const u=T[0];if(!locate(u.uid))return;u.mods.push(Math.max(0,might(u)));u.lastStand=true;log(`${nm(u.k)} voit sa Might doublée ce tour-ci (Temporary).`,s);};}\n", "");
rep(O, 'run:async(s,T)=>{const u=T[0];u.mods.push(might(u));u.lastStand=true;', 'run:async(s,T)=>{const u=T[0];if(!locate(u.uid))return;u.mods.push(Math.max(0,might(u)));u.lastStand=true;');

// ---------- Beast Below (s132) ----------
rep(tricky, '  // Beast Below : sans autre unité alliée, le déclencheur n\'est pas mis sur la chaîne (rien ne se passe)\n  if(FX.s132){const _op=FX.s132.onPlay;FX.s132.onPlay=async(u,s,ctx)=>{if(!unitsOf(s).some(x=>x!==u)){log("Beast Below : aucune autre unité alliée, le déclencheur ne fait rien.",s);return;}return _op(u,s,ctx);};}\n', "");
rep(S, '"132":{x:{onPlay:async(u,s)=>{const a=', '"132":{x:{onPlay:async(u,s)=>{if(!unitsOf(s).some(x=>x!==u)){log("Beast Below : aucune autre unité alliée, le déclencheur ne fait rien.",s);return;}/* q/9889 */const a=');

// ---------- Legion Quartermaster (s044) ----------
const lq = cut(tricky, "  // Legion Quartermaster : un jeton Gold", "normCtrl&&normCtrl();return true;};}\n");
const lqNew = lq.slice(lq.indexOf("C.s044.preCost=") + "C.s044.preCost=".length, lq.lastIndexOf(";}"));
rep(S, '"044":{f:{preCost:async(s,check)=>{const refs=allGearRefs().filter(r=>r.s===s&&!C[r.k].token);if(check)return refs.length>0;const r=await chooseGear(s,x=>x.s===s&&!C[x.k].token,"Legion Quartermaster : reprends un de tes équipements en main",false);if(!r)return false;\n      if(r.kind==="board")gearOf(s).splice(gearOf(s).indexOf(r.g),1);else detachRef(r);G[s].hand.push(r.k);log(`${nm(r.k)} revient en main.`,s);return true;}}},',
  `"044":{f:{preCost:/* un jeton Gold est un équipement allié valide : il retourne en main puis cesse d'exister */${lqNew}}},`);

// ---------- Sun Disc (o021) : la règle « carte jouée ce tour-ci » (g.old) reste dans XH.endTurn ----------
rep(tricky, "\n  if(FX.o021&&FX.o021.gact){FX.o021.gact.can=(g,s)=>g.ready&&(G[s].played-(g.old?0:1))>=1;}})();", "})();");
rep(O2, 'can:(g,s)=>g.ready&&G[s].played>=1,run:async(g,s)=>{G[s].nextReady=true;', 'can:(g,s)=>g.ready&&(G[s].played-(g.old?0:1))>=1/* Legion : une AUTRE carte jouée ce tour-ci (règle 812.1.c) ; g.old posé par XH.endTurn (regles.js) */,run:async(g,s)=>{G[s].nextReady=true;');

// ---------- Meditation (o048) : coût additionnel choisi en jouant le sort ; version du bot (la dernière en vigueur) ----------
cut(tricky, "// Meditation : épuiser une unité alliée prête est un coût additionnel facultatif", 'drawN(s,n,"Meditation");};})();\n');
const med = cut(tricky, "  // Meditation : sur son propre tour, le bot épuise", 'log(`Meditation : ${nm(t.k)} est épuisée (coût additionnel).`,s);}return true;};}\n');
const medPre = med.slice(med.indexOf("C.o048.preCost=") + "C.o048.preCost=".length, med.lastIndexOf(";}"));
rep(O, '"048":{f:{speed:"reaction"},x:{run:async(s)=>{const c=unitsOf(s).filter(u=>u.ready);let n=1;if(c.length){const t=await chooseUnit(s,{prompt:"Meditation : tu peux épuiser une unité alliée pour piocher 2 (Annuler = piocher 1).",filter:u=>u.owner===s&&u.ready,optional:true,ai:cc=>G.active!==s?weakestOf(cc):null});if(t){t.ready=false;n=2;}}drawN(s,n,"Meditation");},',
  `"048":{f:{speed:"reaction",preCost:/* coût additionnel facultatif choisi en jouant le sort ; le bot épuise de préférence une unité déjà sur un champ, sans Ganking */${medPre}},x:{run:async s=>{const n=G[s].medit?2:1;G[s].medit=false;drawN(s,n,"Meditation");},`);

// ---------- Divine Judgment (o244, ruling 5977) ----------
const dj = cut(tricky, "// Divine Judgment (ruling RiftJudge 5977)", 'normCtrl();};})();\n');
const djComment = dj.slice(0, dj.indexOf("(function(){if(!FX.o244)return;")).trimEnd();
const djHelpers = dj.slice(dj.indexOf("  const ownerOf="), dj.indexOf("  FX.o244.run=")).trim();
const djRun = dj.slice(dj.indexOf("FX.o244.run=") + "FX.o244.run=".length, dj.lastIndexOf(";})();"));
rep(O2, '"244":{f:{},x:{run:async(s)=>{for(const p of [s,ENEMY(s)]) await divineKeep(p);},',
  `"244":{f:{},x:{run:(()=>{\n${djComment}\n${djHelpers}\nreturn ${djRun};})(),`);
// ancienne version (remplacée par le ruling) : plus utilisée
{ const t = get(O2); const a = t.indexOf("async function divineKeep(p){"); const b = t.indexOf("\n", t.indexOf("\n}", a) + 1);
  if (a < 0 || t.indexOf("divineKeep", a + 30) !== -1 && t.indexOf("divineKeep", a + 30) < b) {}
  const fnEnd = (() => { let depth = 0, i = t.indexOf("{", a); for (; i < t.length; i++) { if (t[i] === "{") depth++; else if (t[i] === "}" && --depth === 0) return i + 1; } throw new Error("fin de divineKeep"); })();
  files.set(O2, t.slice(0, a) + "// (divineKeep, ancienne version de Divine Judgment, supprimée : voir la définition de o244)" + t.slice(fnEnd)); }

// ---------- Crescent Strike (u072, q/11113) et Death from Below (u186, q/10865) ----------
const cs = cut(tricky, "  // Crescent Strike (q/11113)", "forEach(x=>spellDamage(x,1));};\n");
const csRun = cs.slice(cs.indexOf("FX.u072.run=") + "FX.u072.run=".length, cs.lastIndexOf(";"));
rep(U, 'run:async(s,T)=>{const b=bfOf(T[0]);spellDamage(T[0],4);G.bfs[b].units.filter(x=>x.owner!==s&&x!==T[0]).forEach(x=>spellDamage(x,1));},', `run:${csRun}/* q/11113 : champ mémorisé au lancement (T.castBf) */,`);
rep(tricky, '  // Death from Below (q/10865) : si la cible n\'est plus sur un champ de bataille à la résolution, rien ne se passe (et pas de rejeu depuis la défausse)\n  if(FX.u186){const _r=FX.u186.run;FX.u186.run=async(s,T,ctx)=>{const u=T[0];if(!u||!locate(u.uid)||!atBF(u)){log("Death from Below : la cible n\'est plus sur un champ de bataille, sans effet.",s);return;}return _r(s,T,ctx);};}\n', "");
rep(U, 'run:async(s,T)=>{const small=might(T[0])<=3;kill(T[0]);', 'run:async(s,T)=>{const u=T[0];if(!u||!locate(u.uid)||!atBF(u)){log("Death from Below : la cible n\'est plus sur un champ de bataille, sans effet.",s);return;}/* q/10865 */const small=might(T[0])<=3;kill(T[0]);');

// ---------- Stare Down (u107, q/10370) ----------
const sd = cut(tricky, "// Stare Down (q/10370)", 'gainXP(s,1,"Stare Down");};})();\n');
const sdRun = sd.slice(sd.indexOf("FX.u107.run=") + "FX.u107.run=".length, sd.lastIndexOf(";})();"));
{ const t = get(U); const a = t.indexOf('"107":{x:{run:async(s)=>{'); const b = t.indexOf(',aiMain:s=>{const m=strongestOf(unitsOf(s));', a);
  if (a < 0 || b < 0) throw new Error("Stare Down introuvable");
  files.set(U, t.slice(0, a) + `"107":{x:{run:/* q/10370 : n'importe quel champ ; vrai déplacement vers la base ; l'XP est toujours gagnée */${sdRun}` + t.slice(b)); }

// ---------- Public Execution (v154, q/12199), Renekton (v092, q/11768), Shadowblade Lurker (v096, q/11999) ----------
rep(tricky, "  // Public Execution (q/12199) : l'ennemi doit déjà avoir moins de Might que l'allié choisi pour que le sort soit jouable\n  if(FX.v154&&FX.v154.tg&&FX.v154.tg[1])FX.v154.tg[1].filterP=(u,p)=>!!p[0]&&might(u)<might(p[0]);\n", "");
rep(V, 'prompt:"Public Execution : tue une unité ennemie avec moins de Might.",filter:u=>true}', 'prompt:"Public Execution : tue une unité ennemie avec moins de Might.",filter:u=>true,filterP:(u,p)=>!!p[0]&&might(u)<might(p[0])/* q/12199 */}');
const rk = cut(tricky, "  // Renekton, Brute (q/11768, q/12423)", 'await empowerUnit(u,s,"Renekton");};}\n');
const rkRun = rk.slice(rk.indexOf("FX.v092.acts[0].run=") + "FX.v092.acts[0].run=".length, rk.lastIndexOf(";}"));
rep(V, 'run:async(u,s)=>{if(!(await pay(s,{e:1,p:{}},false,"Renekton")))return;u.mods.push(1);log("Renekton +1 Might.",s);if(might(u)>=10&&!isEmpU(u))await empowerUnit(u,s,"Renekton");}', `run:/* q/11768, q/12423 : il faut PASSER de moins de 10 à 10 ou plus */${rkRun}`);
rep(tricky, '(function(){if(C.v096){C.v096.costFn=(k,s,e)=>Math.max(0,e-2*Math.max(0,G[s].trash.filter(x=>x==="v096").length-(G.__fromTrash?1:0)));}\n', "(function(){\n");
rep(V, '"096":{f:{costFn:(k,s,e)=>Math.max(0,e-2*G[s].trash.filter(x=>x==="v096").length)}},', '"096":{f:{costFn:(k,s,e)=>Math.max(0,e-2*Math.max(0,G[s].trash.filter(x=>x==="v096").length-(G.__fromTrash?1:0)))/* q/11999 : jouée depuis la défausse, elle ne se compte pas (G.__fromTrash posé par lastRites, regles.js) */}},');

// ---------- Bellows Breath (s080, FAQ 168, ruling 8879) ----------
const bb = cut(tricky, "// Bellows Breath : jusqu'à trois unités DIFFÉRENTES", "for(const t of got)if(locate(t.uid))spellDamage(t,1);};})();\n");
const bbRun = bb.slice(bb.indexOf("f.run=") + "f.run=".length, bb.lastIndexOf(";})();"));
{ const t = get(S); const a = t.indexOf('"080":{rep:{e:1,p:{M:1}},x:{run:async(s,T,ctx)=>{let first=null;'); const b = t.indexOf(",\n      aiMain:s=>unitsOf(ENEMY(s)).filter(u=>need(u)<=1).length>=2?[]:null}},", a);
  if (a < 0 || b < 0) throw new Error("Bellows Breath introuvable");
  files.set(S, t.slice(0, a) + `"080":{rep:{e:1,p:{M:1}},x:{run:/* FAQ 168, ruling 8879 : trois unités DIFFÉRENTES au même endroit */${bbRun}` + t.slice(b)); }

// ---------- Blitzcrank (carte de base : engine2.js), cardfix.js + tricky.js ----------
const bz = cut(tricky, "// Blitzcrank : l'unité attirée conteste le champ", 'await moveFx(s,t,b,"Blitzcrank attire");};})();\n');
const bzOnPlay = bz.slice(bz.indexOf("f.onPlay=") + "f.onPlay=".length, bz.lastIndexOf(";})();"));
cut(cardfix, "// ===== Corrections d'effets (audit cartes) =====", '}catch(e){console.warn("cardfix",e);}\n})();\n');
const BLITZ_TXT = "Tank. Quand tu me joues sur un champ de bataille, tu peux y déplacer une unité ennemie. Quand je tiens un champ, je retourne dans la main de mon propriétaire.";
rep(E, 'blitz:{name:"Blitzcrank, Impassive",type:"unit",dom:"Ca",e:5,p:{Ca:1},might:5,tank:true,text:"Tank. (Quand il est joué sur un champ de bataille, il peut y attirer une unité ennemie ; quand il tient un champ, il retourne en main — ces deux effets ne sont pas simulés.)"},',
  `blitz:{name:"Blitzcrank, Impassive",type:"unit",dom:"Ca",e:5,p:{Ca:1},might:5,tank:true,text:"${BLITZ_TXT}"},`);
files.set(path.join(L, "blitz.js"), `// Blitzcrank, Impassive (carte de base) : effets (auparavant dans cardfix.js et tricky.js).
// L'unité attirée conteste le champ, son contrôleur devient l'attaquant (FAQ 8267, 8117, 5394).
FX.blitz=Object.assign({},FX.blitz||{},{
  onPlay:${bzOnPlay},
  onHold:async(u,s)=>{ if(locate(u.uid)){ bounce(u); } }
});
`);
const frPath = path.join(D, "fr_texts.js");
rep(frPath, "const FR_TXT={", `const FR_TXT={"blitz": "${BLITZ_TXT}", `);

for (const [f, t] of files) fs.writeFileSync(f, t);
console.log("fichiers modifiés :", [...files.keys()].map(f => path.basename(f)).join(", "));
