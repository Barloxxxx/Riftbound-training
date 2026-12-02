// =====================================================================
// Thème « Grimoire » : pierre, cuir, parchemin, bois, sceaux de cire.
// Activé par défaut ; « Classique » reste disponible dans Options.
// =====================================================================
let THEME="classic"; // une seule direction artistique
function setTheme(t){THEME=t;try{APP_RUNTIME.storage.setItem("rb_theme",t);}catch(e){}document.body.classList.toggle("th-grim",t==="grim");}
(function(){
  const l=document.createElement("link");l.rel="stylesheet";
  l.href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Alegreya+SC:wght@500;700&display=swap";
  document.head.appendChild(l);
  const NOISE=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  const STONE=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='s'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.018' numOctaves='5' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .42 0 0 0 0 .34 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23s)'/%3E%3C/svg%3E")`;
  const corner=(rot)=>`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cg transform='rotate(${rot} 20 20)' fill='none' stroke='%23d9a94f' stroke-width='1.6' stroke-linecap='round'%3E%3Cpath d='M3 22 V7 Q3 3 7 3 H22'/%3E%3Cpath d='M8 15 Q8 8 15 8' opacity='.8'/%3E%3Ccircle cx='3' cy='3' r='2.2' fill='%23d9a94f'/%3E%3Cpath d='M13 3 q3 4 7 1' opacity='.7'/%3E%3Cpath d='M3 13 q4 3 1 7' opacity='.7'/%3E%3C/g%3E%3C/svg%3E")`;
  const CORNERS=`${corner(0)} top left/26px no-repeat,${corner(90)} top right/26px no-repeat,${corner(270)} bottom left/26px no-repeat,${corner(180)} bottom right/26px no-repeat`;
  const CORNERS_DARK=CORNERS.replace(/d9a94f/g,"7a4e1c");
  const LEATHER=`${NOISE},radial-gradient(ellipse at 30% 0%,rgba(255,210,150,.07),transparent 60%),linear-gradient(165deg,#3a2a1d,#261b13 70%,#1f160f)`;
  const PARCH=`${NOISE},radial-gradient(ellipse at 50% 40%,#f6e9cb 0%,#ecdab1 55%,#d9bd88 92%,#c8a46c 100%)`;
  const WOOD=`${NOISE},repeating-linear-gradient(92deg,rgba(0,0,0,.10) 0 2px,transparent 2px 11px,rgba(255,220,170,.04) 11px 13px,transparent 13px 27px),linear-gradient(180deg,#4a301c,#3a2414 50%,#2c1b0f)`;
  const STONEBG=`${NOISE},${STONE},linear-gradient(170deg,#3e3a35,#2b2824 60%,#23201c)`;
  const css=`
body.th-grim{
  --bg:#120d09;--panel:#2b2018;--panel2:#3a2c20;--line:#6e5434;--ink:#f3e7cc;--muted:#bba98a;--gold:#e3b35e;--void:#a07ad8;
  --display:"Cinzel",Georgia,serif;--body-font:"Alegreya Sans","Barlow",system-ui,sans-serif;
  background:${NOISE},radial-gradient(ellipse 1200px 700px at 50% 20%,rgba(255,190,110,.10),transparent 65%),radial-gradient(ellipse at 50% 110%,rgba(0,0,0,.85),transparent 60%),${STONE},linear-gradient(180deg,#1d1610,#0f0b08) fixed;
  font-size:14.5px;
}
body.th-grim h1,body.th-grim .hlogo{font-family:"Cinzel Decorative","Cinzel",serif!important;letter-spacing:.03em;background:linear-gradient(180deg,#ffe7a8,#d9a94f 55%,#9c6a24);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.7))}
body.th-grim h2,body.th-grim h3{font-family:var(--display);letter-spacing:.03em}
/* --- Panneaux de cuir à coins ornés */
body.th-grim .zone,body.th-grim .panel,body.th-grim .hpanel,body.th-grim .combatbox,body.th-grim .hhero{
  background:${CORNERS},${LEATHER};border:1px solid #7a5a36;border-radius:10px;
  box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px rgba(227,179,94,.22),inset 0 0 40px rgba(0,0,0,.45),0 10px 28px rgba(0,0,0,.55)}
body.th-grim .panel h3,body.th-grim .zone h2,body.th-grim .hpanel h3{color:var(--gold);text-shadow:0 1px 0 #000,0 0 12px rgba(227,179,94,.25)}
/* --- Le plateau : une table de bois */
body.th-grim .board{background:${WOOD};padding:12px;border-radius:14px;border:2px solid #24160c;box-shadow:inset 0 0 0 2px rgba(255,210,150,.06),inset 0 0 60px rgba(0,0,0,.6),0 18px 40px rgba(0,0,0,.6)}
/* --- Champs de bataille : tablettes de pierre gravées */
body.th-grim .bf{background:${STONEBG};border:1px solid #6b6156;border-radius:12px;box-shadow:inset 0 2px 0 rgba(255,255,255,.07),inset 0 -3px 8px rgba(0,0,0,.5),inset 0 0 0 4px rgba(0,0,0,.25),0 10px 22px rgba(0,0,0,.6)}
body.th-grim .bf.combat{box-shadow:0 0 0 2px #c0392b,0 0 28px rgba(220,60,40,.55),inset 0 0 30px rgba(120,20,10,.5)}
body.th-grim .bfname{font-family:var(--display);color:#f0dcae;text-shadow:0 2px 3px #000}
body.th-grim .lane{background:rgba(0,0,0,.22);box-shadow:inset 0 2px 6px rgba(0,0,0,.55);border-radius:8px}
/* --- Cartes posées sur la table */
body.th-grim .unit,body.th-grim .hcard{background:${NOISE},linear-gradient(170deg,#4a3826,#2e2217);border:1px solid #8a6a40;box-shadow:0 8px 14px rgba(0,0,0,.6),0 2px 3px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,220,160,.08);transition:transform .18s,box-shadow .18s}
body.th-grim .hcard:hover,body.th-grim .unit:hover{transform:translateY(-5px) rotate(-1.2deg);box-shadow:0 16px 26px rgba(0,0,0,.7),0 0 0 1px #e3b35e}
body.th-grim .unit.sel{box-shadow:0 0 0 2px #e3b35e,0 0 22px rgba(227,179,94,.6),0 10px 18px rgba(0,0,0,.6)}
body.th-grim .lcard{background:${CORNERS},${LEATHER};border:1px solid #8a6a40;box-shadow:0 8px 16px rgba(0,0,0,.55)}
/* --- Boutons : pierre gravée, et sceaux de cire pour l'action principale */
body.th-grim .btn{background:${NOISE},linear-gradient(180deg,#5d4c3c,#3d3127);border:1px solid #806548;color:#f3e7cc;border-radius:7px;text-shadow:0 1px 1px #000;box-shadow:inset 0 1px 0 rgba(255,235,200,.16),inset 0 -2px 0 rgba(0,0,0,.25),0 3px 0 #1c140e,0 5px 10px rgba(0,0,0,.45);transition:transform .08s,filter .15s}
body.th-grim .btn:hover:not(:disabled){filter:brightness(1.15)}
body.th-grim .btn:active:not(:disabled){transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,235,200,.1),0 1px 0 #1c140e,0 2px 4px rgba(0,0,0,.4)}
body.th-grim .btn.primary{background:${NOISE},radial-gradient(circle at 35% 28%,#d4574b,#9a241d 55%,#641410);border-color:#3d0b09;color:#ffe8bf;text-shadow:0 1px 2px rgba(0,0,0,.8);box-shadow:inset 0 2px 0 rgba(255,180,160,.25),inset 0 -3px 6px rgba(0,0,0,.35),0 3px 0 #3a0a08,0 6px 14px rgba(120,20,10,.45)}
body.th-grim .btn:disabled{filter:grayscale(.6) brightness(.7)}
/* --- Phases et scores : jetons et médaillons */
body.th-grim .ph{background:${NOISE},linear-gradient(180deg,#4a3d31,#2f271f);border:1px solid #6e5434;color:#bba98a;border-radius:999px;font-family:"Alegreya SC",var(--display)}
body.th-grim .ph.on{background:radial-gradient(circle at 40% 30%,#ffe7a8,#d9a94f 60%,#8f5f1d);color:#2a1a06;border-color:#ffe7a8;box-shadow:0 0 14px rgba(227,179,94,.6)}
body.th-grim .score{background:${CORNERS},${LEATHER};border:1px solid #8a6a40;border-radius:999px;padding:6px 16px;box-shadow:inset 0 0 0 3px rgba(0,0,0,.3),inset 0 0 0 4px rgba(227,179,94,.25),0 6px 14px rgba(0,0,0,.5)}
body.th-grim .score b{background:linear-gradient(180deg,#ffe7a8,#d9a94f);-webkit-background-clip:text;background-clip:text;color:transparent}
body.th-grim .rune{box-shadow:0 4px 8px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,255,255,.15)}
/* --- Fenêtres : pages de parchemin */
body.th-grim .modal{background:radial-gradient(ellipse at center,rgba(20,12,6,.55),rgba(8,5,2,.88))}
body.th-grim .mbox{--ink:#2e2014;--muted:#6d5537;--panel:#efe0bd;--panel2:#e4d0a6;--line:#b08d5b;--gold:#8a5512;--good:#2f7d4a;--bad:#a8322a;
  color:var(--ink);background:${CORNERS_DARK},${PARCH};border:2px solid #5e3d1c;border-radius:6px;box-shadow:inset 0 0 50px rgba(120,75,25,.45),inset 0 0 0 6px rgba(94,61,28,.18),0 24px 70px rgba(0,0,0,.75)}
body.th-grim .mbox h2,body.th-grim .mbox h3{color:#6a3d0c;text-shadow:0 1px 0 rgba(255,255,255,.4)}
body.th-grim .mbox .btn{color:#f3e7cc}
body.th-grim .mbox .sum,body.th-grim .mbox .runekey{color:#6d5537}
body.th-grim .mbox a{color:#7a3d0c}
body.th-grim .mbox input,body.th-grim .mbox textarea,body.th-grim .mbox select{background:#fbf3df;color:#2e2014;border:1px solid #b08d5b}
body.th-grim .mbox table.dl td,body.th-grim .mbox table.dl th,body.th-grim .mbox .htable td{border-color:rgba(94,61,28,.25)}
body.th-grim .mbox .unit,body.th-grim .mbox .hcard{color:#f3e7cc}
body.th-grim .mbox .mclose{background:#5e3d1c;color:#ffe8bf;border-color:#3a230e}
/* éléments sombres à l'intérieur des parchemins : on garde l'encre claire */
body.th-grim .mbox .tswrap,body.th-grim .mbox .dbcard,body.th-grim .mbox .dlvc,body.th-grim .mbox .dlvbf,body.th-grim .mbox .rvboard,body.th-grim .mbox .prune{--ink:#f3e7cc;--muted:#bba98a;color:#f3e7cc}
body.th-grim .mbox .tscap{color:#7a6446}body.th-grim .mbox .tscap.on{color:#2e2014}body.th-grim .mbox .tscap.done{color:#4d3a24}
body.th-grim .mbox .tucard,body.th-grim .mbox .tuitem,body.th-grim .mbox .b3box,body.th-grim .mbox .pzitem{background:rgba(255,250,235,.45);border-color:#b08d5b;color:#2e2014}
body.th-grim .mbox .tuitem:hover,body.th-grim .mbox .tucard:hover,body.th-grim .mbox .pzitem:hover{border-color:#6a3d0c;background:rgba(255,250,235,.7)}
/* --- Barre du haut : sangle de cuir */
body.th-grim .gnav,body.th-grim #gnav{background:${LEATHER}!important;border:1px solid #7a5a36!important;box-shadow:inset 0 0 0 3px rgba(0,0,0,.3),inset 0 0 0 4px rgba(227,179,94,.2),0 8px 20px rgba(0,0,0,.55)!important}
/* --- Accueil */
body.th-grim #home{background:${NOISE},radial-gradient(ellipse 1100px 600px at 50% 0%,rgba(255,190,110,.12),transparent 65%),radial-gradient(ellipse at 50% 120%,rgba(0,0,0,.9),transparent 60%),${STONE},linear-gradient(180deg,#1d1610,#0e0a07)}
body.th-grim .hcardx{background:${CORNERS},${LEATHER};border:1px solid #7a5a36;border-radius:10px;box-shadow:inset 0 0 0 3px rgba(0,0,0,.3),inset 0 0 0 4px rgba(227,179,94,.2),0 10px 24px rgba(0,0,0,.55)}
body.th-grim .hcardx:hover{transform:translateY(-4px);box-shadow:inset 0 0 0 3px rgba(0,0,0,.3),inset 0 0 0 4px rgba(227,179,94,.45),0 16px 30px rgba(0,0,0,.65),0 0 24px rgba(227,179,94,.18)}
body.th-grim .hcardx b{font-family:var(--display);color:#f0d595;font-size:16px;letter-spacing:.02em}
body.th-grim .hcardx.tuhome{background:${CORNERS},${NOISE},radial-gradient(ellipse at 30% 0%,rgba(255,210,120,.22),transparent 60%),linear-gradient(165deg,#5a3e1c,#2e2012)}
body.th-grim .htab{font-family:"Alegreya SC",var(--display);font-size:15px}
body.th-grim .htab.on{background:radial-gradient(circle at 35% 28%,#d4574b,#9a241d 55%,#641410);color:#ffe8bf;box-shadow:0 3px 0 #3a0a08,0 6px 14px rgba(120,20,10,.45)}
/* --- Bulle du didacticiel : un parchemin */
body.th-grim #tububble{--ink:#2e2014;--muted:#6d5537;--gold:#8a5512;color:#2e2014;background:${CORNERS_DARK},${PARCH};border:2px solid #5e3d1c;box-shadow:inset 0 0 30px rgba(120,75,25,.4),0 16px 40px rgba(0,0,0,.65)}
body.th-grim #tububble .btn{color:#f3e7cc}
body.th-grim .toast{background:${PARCH};color:#2e2014;border:1px solid #5e3d1c}
body.th-grim #cardzoom .zt{background:${PARCH};color:#2e2014;border-color:#5e3d1c}body.th-grim #cardzoom .zt b{color:#6a3d0c}body.th-grim #cardzoom .zt small{color:#6d5537}
body.th-grim .mbox .pzdiff.Facile{color:#2f7d4a;border-color:#2f7d4a;background:rgba(47,125,74,.1)}body.th-grim .mbox .pzdiff.Moyen{color:#8a5512;border-color:#8a5512;background:rgba(138,85,18,.1)}body.th-grim .mbox .pzdiff.Difficile{color:#a8322a;border-color:#a8322a;background:rgba(168,50,42,.1)}
body.th-grim .mbox .warn{color:#9b2a1f}body.th-grim .mbox .need.ok{color:#2f7d4a}
body.th-grim .mbox .pzitem.done,body.th-grim .mbox .tuitem.done{border-color:#2f7d4a;box-shadow:inset 3px 0 0 #2f7d4a}
body.th-grim .fxbanner{background:${PARCH};color:#6a1e14;border:2px solid #5e3d1c;box-shadow:inset 0 0 30px rgba(120,75,25,.4),0 16px 50px rgba(0,0,0,.7);font-family:"Cinzel Decorative","Cinzel",serif}
body.th-grim .fxbanner.turn{background:${PARCH};color:#6a3d0c;border-color:#5e3d1c}
body.th-grim .fxcard{background:${CORNERS},${LEATHER};border:1px solid #8a6a40}
body.th-grim #specbadge{background:radial-gradient(circle at 35% 28%,#d4574b,#9a241d 55%,#641410);border-color:#3d0b09;color:#ffe8bf}
body.th-grim .tuhl{outline-color:#e3b35e!important}
@media (max-width:700px){body.th-grim .top{background:${LEATHER};border-bottom:1px solid #7a5a36}body.th-grim .panel.mactbar{background:${LEATHER}}body.th-grim .board{padding:6px}}
/* séparateur orné sous les grands titres */
body.th-grim .mbox>h2:first-child::after,body.th-grim .hhero h2::after{content:"";display:block;height:10px;margin-top:6px;background:linear-gradient(90deg,transparent,#8a5512 20%,#8a5512 80%,transparent) center/100% 1px no-repeat,radial-gradient(circle,#8a5512 2.5px,transparent 3px) center/12px 10px no-repeat}
body.th-grim .hhero h2::after{background:linear-gradient(90deg,transparent,#d9a94f 20%,#d9a94f 80%,transparent) center/100% 1px no-repeat,radial-gradient(circle,#d9a94f 2.5px,transparent 3px) center/12px 10px no-repeat}
`;
  const s=document.createElement("style");s.id="theme-grim";s.textContent=css;document.head.appendChild(s);
  document.body.classList.toggle("th-grim",THEME==="grim");
})();
