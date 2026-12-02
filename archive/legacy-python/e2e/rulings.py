# Suite de non-régression des rulings RiftJudge.
# Usage : python3 tests/rulings.py [chemin/index.html]   (par défaut /home/claude/riftbound/index.html)
# Chaque test démarre une partie neuve, met en place une situation minimale et vérifie le résultat attendu du ruling.
import asyncio, json, sys
from playwright.async_api import async_playwright

PAGE = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/riftbound/index.html"

PRELUDE = '''
window.__T = async (fn) => {
  newGame('m_kaisa','m_viktor'); await new Promise(r=>setTimeout(r,200)); closeModal();
  G.P.base=[];G.O.base=[];G.bfs.forEach(b=>{b.units=[];b.ctrl=null;});G.combat=null;G.P.gear=[];G.O.gear=[];
  const saved={chooseUnit,chooseOpt,chooseBF,chooseGear,pay};
  try { return await fn(); } finally { Object.assign(window,saved); chooseUnit=saved.chooseUnit;chooseOpt=saved.chooseOpt;chooseBF=saved.chooseBF;chooseGear=saved.chooseGear;pay=saved.pay; }
};
'''

# (carte, ruling, code JS qui renvoie [obtenu, attendu])
TESTS = [
 ("Bellows Breath", "trois unités différentes, pas trois fois la même (FAQ 168)",
  "const a=mkUnit('o210','O',true),b=mkUnit('o210','O',true);G.bfs[0].units.push(a,b);const seq=[a,a,a,b];let i=0;pickUnitP=async(p,f)=>{const x=seq[i++];return x&&f(x)?x:null;};const d0=[a.dmg,b.dmg];await FX.s080.run('P',[],{});return [[a.dmg-d0[0]>0,a.dmg-d0[0]===b.dmg-d0[1]||b.dmg===d0[1]],[true,true]];"),
 ("Blitzcrank, Impassive", "quand il tient, retourne en main",
  "const bl=mkUnit('blitz','P',true);G.bfs[0].units.push(bl);G.bfs[0].ctrl='P';const h=G.P.hand.length;await XH.hold('P',0);return [[!!locate(bl.uid),G.P.hand.length-h],[false,1]];"),
 ("Jouer sur un champ contrôlé", "une unité peut être jouée sur un champ que tu contrôles (FAQ 7438)",
  "G.active='P';G.phase='action';G.prio='P';const m=mkUnit('o210','P',true);G.bfs[0].units.push(m);G.bfs[0].ctrl='P';G.P.runes=Array.from({length:8},()=>({dom:'Ca',ready:true}));return [playOptionsP('blitz',{from:'hand'}).some(o=>/champ contrôlé/.test(o.label)),true];"),
 ("Blitzcrank, Impassive", "l'unité attirée attaque (FAQ 8267)",
  "const m=mkUnit('o210','P',true),f=mkUnit('o210','O',true);G.bfs[0].units.push(m);G.bfs[0].ctrl='P';G.O.base.push(f);const bl=mkUnit('blitz','P',true);G.bfs[0].units.push(bl);chooseUnit=async(s,q)=>allUnits().filter(q.filter)[0]||null;const pr=FX.blitz.onPlay(bl,'P');await new Promise(r=>setTimeout(r,300));return [[bfOf(f),G.combat&&G.combat.att],[0,'O']];"),
 ("Étourdissement", "une unité étourdie n'inflige aucun dégât de combat (CR 411.1.b, q/9706)",
  "const a=mkUnit('o210','O',true),d=mkUnit('o210','P',true);G.bfs[0].units.push(a,d);stunBy('P',a);const sums=[];const _as=assign;assign=function(n){sums.push(n);return _as.apply(this,arguments);};G.combat={b:0,att:'O',done:()=>{}};try{await resolveCombat();}finally{assign=_as;}return [[sums[0],!!locate(d.uid)],[0,true]];"),
 ("Étourdissement", "dure jusqu'au début de la prochaine Ending Step (ruling 3710)",
  "const a=mkUnit('o210','O',true);G.bfs[0].units.push(a);stunBy('P',a);const s1=a.stun;endTurn('P');return [[s1,a.stun],[true,false]];"),
 ("Heimerdinger, Inventor", "copie la vitesse des capacités (q/824)",
  "return [String(window.__actsOf||actsOf).includes('speed:L.act.speed')||document.documentElement.innerHTML.includes('speed:L.act.speed'), true];"),
 ("Zenith Blade", "injouable sans unité alliée (q/5998)",
  "const e=mkUnit('o210','O',true);G.bfs[0].units.push(e);const a=hasTargets('o262','P',{});G.P.base.push(mkUnit('o210','P',true));return [[a,hasTargets('o262','P',{})],[false,true]];"),
 ("Last Stand", "Might négative : +0 (CR 376.3.b)",
  "const u=mkUnit('o210','P',true);G.P.base.push(u);u.mods.push(-10);await FX.o069.run('P',[u]);return [u.mods[u.mods.length-1],0];"),
 ("Minotaur Reckoner", "bloque les déplacements par effet vers la base (q/11984)",
  "G.bfs[1].units.push(mkUnit('s014','O',true));const x=mkUnit('o210','P',true);G.bfs[0].units.push(x);await moveFx('O',x,-1,'Test');return [bfOf(x),0];"),
 ("Beast Below", "sans autre allié, rien ne se passe (q/9889)",
  "const en=mkUnit('o210','O',true);G.bfs[0].units.push(en);const bb=mkUnit('s132','P',true);G.P.base.push(bb);await FX.s132.onPlay(bb,'P',{});return [!!locate(en.uid),true];"),
 ("Sun Disc", "Legion : une AUTRE carte (CR 812.1.c)",
  "const g={gid:991,k:'o021',ready:true};G.P.gear=[g];G.P.played=1;const a=FX.o021.gact.can(g,'P');G.P.played=2;const b=FX.o021.gact.can(g,'P');XH.endTurn('P');G.P.played=1;return [[a,b,FX.o021.gact.can(g,'P')],[false,true,true]];"),
 ("Meditation", "coût additionnel choisi en jouant le sort",
  "const m=mkUnit('o210','P',true);G.P.base.push(m);chooseUnit=async()=>m;await C.o048.preCost('P');const h=G.P.hand.length;await FX.o048.run('P');return [[m.ready,G.P.hand.length-h],[false,2]];"),
 ("Divine Judgment", "on prend chez l'adversaire s'il en manque (ruling 5977)",
  "G.P.base.push(mkUnit('o210','P',true));['a','b','c'].forEach(()=>G.O.base.push(mkUnit('o210','O',true)));chooseUnit=async(s,o)=>{const c=allUnits().filter(o.filter);return o.ai(c)||c[0];};chooseOpt=async(s,o)=>o.ai?o.ai(o.options):o.options[0].value;await FX.o244.run('P');return [[unitsOf('P').length,unitsOf('O').length],[1,3]];"),
 ("Allay, Eager Admirer", "les Deflect s'additionnent (q/10216)",
  "const a1=mkUnit('u041','O',true),a2=mkUnit('u041','O',true),x=mkUnit('o210','O',true);G.bfs[0].units.push(a1,a2,x);return [[XH.deflect(x),XH.deflect(a1)],[2,2]];"),
 ("Crescent Strike", "cible partie : 0 pour elle, 1 aux autres (q/11113)",
  "const c=mkUnit('o210','O',true);G.bfs[0].units.push(c);spellDamage(c,1);const base=c.dmg;G.bfs[0].units=[];const t=mkUnit('o210','O',true),o=mkUnit('o210','O',true);G.bfs[0].units.push(t,o);const T=[t];T.castBf=[0];G.bfs[0].units.splice(0,1);G.O.base.push(t);await FX.u072.run('P',T);return [[t.dmg,o.dmg],[0,base]];"),
 ("Death from Below", "cible hors champ de bataille : sans effet (q/10865)",
  "const d=mkUnit('o210','O',true);G.O.base.push(d);await FX.u186.run('P',[d],{});return [!!locate(d.uid),true];"),
 ("Public Execution", "il faut un ennemi de Might inférieure (q/12199)",
  "const a=mkUnit('o210','P',true);G.P.base.push(a);const big=mkUnit('o190','O',true);big.mods.push(5);G.bfs[0].units.push(big);const no=hasTargets('v154','P',{});const sm=mkUnit('o210','O',true);sm.mods.push(-1);G.bfs[0].units.push(sm);a.mods.push(1);return [[no,hasTargets('v154','P',{})],[false,true]];"),
 ("Renekton, Brute", "il faut passer de <10 à >=10 (q/11768)",
  "const r=mkUnit('v092','O',true);G.O.base.push(r);r.mods.push(20);pay=async()=>true;await FX.v092.acts[0].run(r,'O');return [isEmpU(r),false];"),
 ("Twilight Shroud", "jouée en réponse, le sort rate (q/11926)",
  "const t=mkUnit('o210','O',true);G.bfs[0].units.push(t);t.tmp.shroud=true;await FX.o085.run('P',[t]);return [t.dmg,0];"),
 ("Ahri, Confident", "+1 par réduction réelle (q/12945)",
  "const ah=mkUnit('r038','O',true),e=mkUnit('o210','P',true);G.bfs[0].units.push(ah,e);const m0=might(ah);reduceMight('O',e,1,'t');return [might(ah)-m0,1];"),
 ("Dockside Lock-Up", "base ou champ contrôlé au choix (q/13016)",
  "G.bfs[1].ctrl='O';let asked=null;chooseOpt=async(s,o)=>{asked=o.options.map(x=>x.value);return 1;};await playFree('O','o210','Dockside Lock-Up');return [[asked,G.bfs[1].units.length],[[-1,1],1]];"),
 ("Determined Sentry", "« I can't move to base » bloque aussi les effets",
  "const d=mkUnit('dsentry','P',true);G.bfs[0].units.push(d);await moveFx('O',d,-1,'Test');return [bfOf(d),0];"),
 ("Lotus Trap + Ki Barrier", "le contrôleur choisit l'ordre (q/11748)",
  "const out=[];for(const kf of [true,false]){G.O.base=[];const u=mkUnit('o142','O',true);G.O.base.push(u);chooseOpt=async()=>kf;await FX.u013.run('P',[u]);await FX.v126.run('O',[u]);spellDamage(u,4);out.push(u.dmg);}return [out,[0,1]];"),
 ("Lotus Trap + Ki Barrier (combat)", "même choix en combat (q/11748)",
  "const out=[];for(const kf of [true,false]){G.bfs[0].units=[];const u=mkUnit('o142','O',true);G.bfs[0].units.push(u);u.tmp.double=true;u.tmp.ki=7;u.tmp.kiFirst=kf;u.tmp.kiAsked=true;assign(4,[u],true);out.push(u.dmg);}return [out,[0,1]];"),
 ("Shadowblade Lurker", "ne se compte pas depuis la défausse (q/11999)",
  "G.P.trash=['v096','v096'];const h=costOf('v096','P').e;G.__fromTrash=true;const t=costOf('v096','P').e;G.__fromTrash=false;return [t-h,2];"),
 ("Showdown hors combat", "l'adversaire peut réagir avant la conquête (règles du showdown)",
  "G.active='P';G.phase='action';G.O.hand=['o085'];G.O.runes=Array(8).fill(0).map(()=>({dom:'F',ready:true}));const v=mkUnit('o210','P',true);G.P.base.push(v);await moveUnits('P',[v],1);if(G.combat)await onResolveClick();await new Promise(r=>setTimeout(r,200));if(G.combat)await onResolveClick();return [[!!locate(v.uid),G.bfs[1].ctrl],[false,null]];"),
 ("Champ de bataille vide", "pas de « quand j'attaque » (q/11830)",
  "G.active='P';G.phase='action';G.O.hand=[];const cc=mkUnit('o130','P',true);G.P.base.push(cc);let n=0;const _a=XH.attack;XH.attack=async(...a)=>{n++;return _a(...a)};try{await moveUnits('P',[cc],0);if(G.combat)await onResolveClick();}finally{XH.attack=_a;}return [[n,G.bfs[0].ctrl],[0,'P']];"),
 ("Diana, Lunari", "se déclenche aussi au début d'un showdown sur un champ vide (q/10430)",
  "G.P.runes=Array(4).fill(0).map(()=>({dom:'Ca',ready:true}));const d=mkUnit('u079','P',true);G.bfs[0].units.push(d);let asked=0;const _pm=payMaybe;payMaybe=async()=>{asked++;return false;};try{await startShowdown(0,'P');}finally{payMaybe=_pm;G.combat=null;}return [asked,1];"),
 ("Journal", "lien vers le ruling appliqué",
  "const bb=mkUnit('s132','P',true);G.P.base.push(bb);await FX.s132.onPlay(bb,'P',{});render();return [[G.log[0].t.includes('questions/9889'),!!document.querySelector('#log a.rjr')],[true,true]];"),
 ("IA — Meditation", "sur son tour, épuise une unité déjà posée sur un champ (sans Ganking)",
  "G.active='O';const a=mkUnit('o210','O',true),b=mkUnit('o190','O',true);G.O.base.push(a);G.bfs[0].units.push(b);await C.o048.preCost('O');return [[a.ready,b.ready,G.O.medit],[true,false,true]];"),
 ("IA — Dockside Lock-Up", "pose l'unité sur son champ menacé",
  "G.bfs[1].ctrl='O';G.P.base.push(mkUnit('o190','P',true));await playFree('O','o210','Dockside Lock-Up');return [G.bfs[1].units.filter(u=>u.owner==='O').length,1];"),
 ("IA — Divine Judgment", "garde son équipement le plus cher",
  "G.O.gear=[{gid:1,k:'o021',ready:true},{gid:2,k:'o023',ready:true}];const r=await chooseGear('O',x=>x.s==='O','Divine Judgment : équipement à garder (1/2)',false);return [r&&r.k,C.o021.e>=C.o023.e?'o021':'o023'];"),
 ("Crumbling Sands", "un sort contré compte (FAQ #11661/#11957)",
  "G.P.spellsFin=0;await counterWindow('P','o085',[]).catch(()=>{});return [G.P.spellsFin>=1,true];"),
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto("file://" + PAGE); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{try{localStorage.setItem('rb_toss','0')}catch(e){};closeModal()}")
        await pg.evaluate("()=>{" + PRELUDE + "}")
        fails = 0
        for card, rule, js in TESTS:
            try:
                got, exp = json.loads(await asyncio.wait_for(pg.evaluate("async()=>JSON.stringify(await __T(async()=>{" + js + "}))"), 20))
                ok = got == exp
            except Exception as e:
                got, exp, ok = "ERREUR " + str(e)[:150], "?", False
            fails += 0 if ok else 1
            print(("OK   " if ok else "ÉCHEC"), f"{card} — {rule}", "" if ok else f"(obtenu {got}, attendu {exp})")
        print(f"\n{len(TESTS)-fails}/{len(TESTS)} rulings vérifiés ; erreurs de page : {len(errs)}", errs[:3])
        await b.close()
        sys.exit(1 if fails or errs else 0)

asyncio.run(main())
