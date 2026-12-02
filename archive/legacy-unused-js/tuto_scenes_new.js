const SCENES=[
 {id:"but",title:"Le but du jeu",
  caps:["Deux joueurs, deux champs de bataille au milieu de la table.","Chacun a sa base (ses unités pas encore parties) et sa main de cartes.","On marque des points en prenant les champs de bataille (Conquête)…","…et en les gardant : chaque début de tour, chaque champ tenu rapporte 1 point.","Le premier à 8 points gagne la partie."],
  build(){
    const w=44;
    tsZone("ob","Base adverse",210,6,300,80,"op");tsZone("bf1","Champ de bataille",40,98,300,140,"zbf");tsZone("bf2","Champ de bataille",380,98,300,140,"zbf");tsZone("mb","Ta base",210,250,300,84,"me");
    tsScore("s1","Toi",0,22,292);tsScore("s2","Adv.",0,594,16,"op");
    ["ob","mb"].forEach(k=>tsC(k,"dim"));
    return [[300,0,()=>{tsC("bf1","glow");tsC("bf2","glow");}],
      [2400,1,()=>{tsC("bf1","","glow");tsC("bf2","","glow");tsC("ob","","dim");tsC("mb","","dim");
        tsCardAt("u1","s113","mb",0,2,{w,cls:"pop"});tsCardAt("u2","o232","mb",1,2,{w,cls:"pop"});tsCardAt("e1","s127","ob",0,1,{w,cls:"pop"});}],
      [2600,2,()=>{tsArrowEl("u1","bf1");tsPut("u1","bf1",0,1,{w});}],
      [900,null,()=>{tsC("bf1","mine");tsPopOn("bf1","+1 point : Conquête","gold",4);tsScoreSet("s1","Toi",1);}],
      [1500,null,()=>{tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});}],
      [900,null,()=>{tsC("bf2","mine");tsPopOn("bf2","+1 point : Conquête","gold",4);tsScoreSet("s1","Toi",2);}],
      [2000,3,()=>{tsC("bf1","glow");tsC("bf2","glow");tsPop("Tour suivant : +1 par champ tenu",360,170,"ctr btn");}],
      [1200,null,()=>{tsPopOn("bf1","+1 : Tenir","gold",4);tsPopOn("bf2","+1 : Tenir","gold",4);tsScoreSet("s1","Toi",4);}],
      [2400,4,()=>{tsC("bf1","","glow");tsC("bf2","","glow");let v=4;const it=setInterval(()=>{v++;tsScoreSet("s1","Toi",v);if(v>=8){clearInterval(it);tsC("s1","win");tsPop("Victoire !",360,160,"ctr big");}},380);TS.timers.push(it);}]];
  }},
 {id:"tour",title:"Ton tour, phase par phase",
  caps:["Réveil : tout ce qui était épuisé (couché) se redresse : unités et runes.","Début : chaque champ de bataille que tu contrôles te rapporte 1 point (« Tenir »).","Canalisation : tu poses 2 runes du dessus de ton paquet de runes (3 au tout premier tour du second joueur).","Pioche : tu pioches 1 carte.","Action : tu joues tes cartes et tu déplaces tes unités, dans l'ordre que tu veux.","Fin : tu cliques « Finir mon tour ». Les dégâts disparaissent, c'est à l'adversaire."],
  build(){
    const w=50;tsPhases(8);
    tsZone("bf","Champ (à toi)",30,50,250,128,"zbf mine");tsZone("hz","Ta main",300,50,390,128,"me");
    tsZone("mb","Ta base",30,196,250,128,"me");tsZone("rz","Tes runes",300,196,240,128,"me");
    tsPile("rd","Paquet de runes",556,214,10,48);tsPile("dk","Deck",630,214,30,48);
    tsScore("s","Toi",3,566,300);
    tsCardAt("u0","o232","bf",0,1,{w,cls:"ex"});tsCardAt("u1","s113","mb",0,2,{w,gap:30,cls:"ex"});
    tsRuneAt("r0","F","rz",0,4);tsRuneAt("r1","M","rz",1,4);tsC("r0","ex");tsC("r1","ex");
    tsCardAt("c0","sentry","hz",0,3,{w});tsCardAt("c1","star","hz",1,3,{w});
    return [[500,0,()=>{tsPhase(0);["u0","u1","r0","r1"].forEach((k,i)=>tsLater(i*200,()=>{tsC(k,"","ex");tsPopOn(k,"↻","good",-6);}));}],
      [2700,1,()=>{tsPhase(1);tsC("bf","glow");tsPopOn("bf","+1 point : Tenir","gold",6);tsScoreSet("s","Toi",4);}],
      [2700,2,()=>{tsPhase(2);tsC("bf","","glow");const p=tsXY("rd");["F","M"].forEach((d,i)=>{tsRune("r"+(2+i),d,p.x+6,p.y+8);tsC("r"+(2+i),"pop");tsLater(400+i*450,()=>{tsPut("r"+(2+i),"rz",2+i,4,{w:RW,gap:10});tsPileN("rd",9-i);});});}],
      [2800,3,()=>{tsPhase(3);const p=tsXY("dk");tsBack("dr",p.x,p.y,w);tsPileN("dk",29);tsLater(450,()=>{tsPut("dr","hz",2,3,{w});tsC("dr","flip");});tsLater(950,()=>{tsDel("dr");tsCardAt("c2","darius","hz",2,3,{w,cls:"pop"});});}],
      [2900,4,()=>{tsPhase(4);tsC("c0","lift glow");}],
      [800,null,()=>{tsC("r0","ex");tsPopOn("r0","+1","good",-6);tsLater(300,()=>{tsC("r1","ex");tsPopOn("r1","+1","good",-6);});}],
      [900,null,()=>{tsC("c0","ex","lift glow");tsPut("c0","mb",1,2,{w,gap:30});tsPopOn("mb","Watchful Sentry arrive dans ta base",'',6);tsPut("c1","hz",0,2,{w});tsPut("c2","hz",1,2,{w});}],
      [1700,null,()=>{tsC("u1","sel");tsArrowEl("u1","bf");}],
      [700,null,()=>{tsC("u1","ex","sel");tsPut("u0","bf",0,2,{w,gap:30});tsPut("u1","bf",1,2,{w,gap:30});tsPopOn("bf","Lucian rejoint Fiora (se déplacer l'épuise)",'',6);}],
      [2600,5,()=>{tsPhase(5);tsPop("Finir mon tour ▶",600,96,"ctr btn long");}]];
  }},
 {id:"runes",title:"Les runes : payer tes cartes",
  caps:["Regarde le coin de la carte : le chiffre est le coût en énergie, de n'importe quelle couleur.","En dessous, les symboles colorés : la Puissance, qui doit venir de runes de CETTE couleur.","Épuiser une rune (la coucher) donne 1 énergie. Elle se redressera à ton prochain tour.","Recycler une rune donne 1 Puissance de sa couleur, mais elle repart sous ton paquet de runes.","Falling Star est payée : 2 énergie + 2 Puissance Furie."],
  build(){
    tsLens("L","star",30,30,160);
    tsZone("rz","Tes runes",404,150,230,116,"me");for(let i=0;i<4;i++)tsRuneAt("r"+i,"F","rz",i,4,{w:40});
    tsPile("rd","Paquet de runes",650,164,8,50);
    tsPool("pool",404,92);
    return [[600,0,()=>{tsRing("L","cost","Coût : <b>2 énergie</b>",{maxw:190});}],
      [2800,1,()=>{tsRing("L","power","+ <b>2 Puissance Furie</b>",{cls:"red",maxw:190});}],
      [2800,2,()=>{tsC("r0","glow");tsPop("Épuiser = coucher la rune",519,282,"ctr long");}],
      [700,null,()=>{tsC("r0","ex","glow");tsPopOn("r0","+1 énergie","good",-8);tsPoolSet("pool",1);}],
      [1100,null,()=>{tsC("r1","ex");tsPopOn("r1","+1 énergie","good",-8);tsPoolSet("pool",2,{},"✓ les 2 énergie sont payées");tsC("L","okc");}],
      [2300,3,()=>{tsC("r2","glow lift");tsPop("Recycler = la remettre sous le paquet",519,282,"ctr long");}],
      [900,null,()=>{const p=tsXY("rd");tsC("r2","under","glow lift");tsMv("r2",p.x+7,p.y+tsH(50)-8);tsPopOn("r2","+1 Furie","red",-10);tsPoolSet("pool",2,{F:1});tsLater(700,()=>{tsDel("r2");tsPileN("rd",9);});}],
      [1500,null,()=>{const p=tsXY("rd");tsC("r3","under");tsMv("r3",p.x+7,p.y+tsH(50)-8);tsPopOn("r3","+1 Furie","red",-10);tsPoolSet("pool",2,{F:2},"✓ la Puissance aussi");tsLater(700,()=>{tsDel("r3");tsPileN("rd",10);});}],
      [2000,4,()=>{tsRingsOff("L");tsC("L","cast");tsPop("✓ Payée !",110,14,"ctr gold");tsPoolSet("pool",0,{},"2 runes couchées (prêtes au prochain tour), 2 parties sous le paquet");}]];
  }},
 {id:"unite",title:"Jouer une unité",
  caps:["Une unité : son coût en haut à gauche, sa Might (sa force) en haut à droite.","Tu paies, et elle arrive dans ta base épuisée (couchée) : elle ne peut pas bouger ce tour-ci.","À ton prochain tour, elle se redresse et peut partir au combat.","Le mot-clé Accelerate (ici sur Kai'Sa) : tu peux payer un supplément…","…et l'unité arrive prête : elle peut attaquer tout de suite !"],
  build(){
    const w=52;
    tsZone("hz","Ta main",24,232,250,102,"me");tsCardAt("c0","o232","hz",0,2,{w});tsCardAt("c1","kaisa","hz",1,2,{w});
    tsZone("rz","Tes runes",330,10,300,92,"me");["F","F","F","M","M","M"].forEach((d,i)=>tsRuneAt("r"+i,d,"rz",i,6,{w:32,gap:10}));
    tsPile("rd","Paquet de runes",646,20,6,42);
    tsZone("mb","Ta base",330,128,360,124,"me");
    const ready=()=>{for(let i=0;i<6;i++)tsC("r"+i,"","ex");};
    return [[500,0,()=>{tsC("c0","glow");tsLens("L","o232",36,14,140);tsLater(500,()=>{tsRing("L","cost","Coût : <b>4</b>");tsRing("L","might","Might : <b>4</b><br><small>sa force en combat</small>");});}],
      [3400,1,()=>{tsLensOff("L");[0,1,2,3].forEach(i=>tsLater(i*220,()=>{tsC("r"+i,"ex");tsPopOn("r"+i,"+1","good",-6);}));}],
      [1300,null,()=>{tsC("c0","","glow");tsPut("c0","mb",0,2,{w,gap:40});tsLater(700,()=>{tsC("c0","ex");tsPopOn("c0","Épuisée : ne bouge pas ce tour","",-14);});}],
      [2800,2,()=>{tsPop("Tour suivant…",360,280,"ctr btn");ready();tsLater(500,()=>{tsC("c0","","ex");tsPopOn("c0","↻ prête","good",-14);});}],
      [2700,3,()=>{tsC("c1","glow");tsLens("L","kaisa",36,14,140);tsLater(500,()=>{tsRing("L","cost","Coût : <b>4</b>");tsRing("L","accel","<b>Accelerate</b> : paie<br>+1 énergie +1 Furie<br>pour qu'elle arrive prête",{cls:"green"});});}],
      [3600,4,()=>{tsLensOff("L");[0,1,3,4,5].forEach((i,j)=>tsLater(j*180,()=>{tsC("r"+i,"ex");tsPopOn("r"+i,"+1","good",-6);}));
        tsLater(1000,()=>{const p=tsXY("rd");tsC("r2","under");tsMv("r2",p.x+5,p.y+30);tsPopOn("r2","+1 Furie","red",-8);tsLater(600,()=>{tsDel("r2");tsPileN("rd",7);});});}],
      [2000,null,()=>{tsC("c1","","glow");tsPut("c1","mb",1,2,{w,gap:40});tsLater(700,()=>{tsC("c1","glow");tsPopOn("c1","Accelerate : prête tout de suite !","gold",-14);});}],
      [2600,null,()=>{tsPop("4 + 1 énergie et 1 Furie (rune recyclée)",510,272,"ctr long");}]];
  }},
 {id:"conq",title:"Se déplacer et conquérir",
  caps:["Clique une unité prête (debout) dans ta base pour la sélectionner…","…puis « Envoyer la sélection ici » sur un champ. Se déplacer l'épuise.","Si le champ est libre, tu le prends : c'est une Conquête, +1 point.","Plus tard, une unité sur un champ peut revenir dans ta base (« Ramener en base »)."],
  build(){
    const w=56;
    tsZone("bf","Champ du Nord",200,14,320,140,"zbf");tsZone("mb","Ta base",200,196,320,130,"me");
    tsCardAt("u","s113","mb",0,2,{w,gap:40});tsCardAt("u2","s127","mb",1,2,{w,gap:40});tsScore("s","Toi",0,560,296);
    return [[600,0,()=>{tsC("u","sel");tsPopOn("u","sélectionné","gold",-14);}],
      [2400,1,()=>{tsArrowEl("u","bf");tsLater(300,()=>{tsC("u","","sel");tsPut("u","bf",0,1,{w});});tsLater(1000,()=>{tsC("u","ex");tsPopOn("u","épuisé par le déplacement","",-14);});}],
      [2600,2,()=>{tsC("bf","mine glow");tsPopOn("bf","+1 point : Conquête","gold",6);tsScoreSet("s","Toi",1);}],
      [2600,3,()=>{tsC("bf","","glow");tsPop("plus tard…",600,120,"ctr btn");tsLater(600,()=>{tsC("u","","ex");});tsLater(1100,()=>{tsArrowEl("u","mb");tsPut("u","mb",0,2,{w,gap:40});});}]];
  }},
 {id:"combat",title:"Le combat",
  caps:["Envoie une unité sur un champ occupé par l'ennemi : un combat commence.","Avant les dégâts, chacun peut jouer des sorts Action ou Réaction pour changer la Might.","Chaque camp inflige sa Might totale à l'autre. Une unité meurt si ses dégâts atteignent sa Might.","Si seuls tes attaquants survivent, tu conquiers le champ : +1 point.","Si c'est le défenseur qui survit, il garde le champ. À égalité (3 contre 3), les deux meurent."],
  build(){
    const w=56;
    tsZone("bf","Champ du Sud (adverse)",190,8,340,196,"zbf op");tsZone("mb","Ta base",190,222,340,112,"me");
    tsVs("vs",552,90);tsC("vs","dim");tsScore("s","Toi",5,566,296);
    const ey=24, my=112;
    tsCard("e","s113",332,ey,{w});tsCardAt("a","o232","mb",0,1,{w});
    tsCard("sp","disc",40,222,{w:50});tsC("sp","dim");
    return [[600,0,()=>{tsArrowEl("a","bf");tsLater(300,()=>{tsMv("a",332,my);});tsLater(1100,()=>{tsC("a","ex");tsC("bf","fight");tsC("vs","","dim");tsVsSet("vs",4,3);tsPopOn("bf","Combat !","bad",70);});}],
      [2800,1,()=>{tsC("sp","","dim");tsLens("L","disc",20,30,124);tsLater(450,()=>tsRing("L","text","Réaction :<br><b>+2 Might</b> à une<br>unité alliée",{cls:"green",maxw:120}));}],
      [2800,null,()=>{tsLensOff("L");tsDel("sp");tsBadge("a","6","up");tsPopOn("a","+2 Might","good",-14);tsVsSet("vs",6,3);}],
      [2200,2,()=>{tsArrowEl("a","e","red");tsLater(500,()=>tsDmg("e",6));tsLater(900,()=>{tsArrowEl("e","a","red");});tsLater(1400,()=>{tsDmg("a",3);tsBadge("a","3 dégâts","dmgb","bl");});}],
      [2600,null,()=>{tsPopOn("e","6 dégâts ≥ 3 : détruit","bad",-14);tsC("e","dead");tsPopOn("a","3 dégâts < 6 : survit","good",tsH(w)+18);}],
      [2600,3,()=>{tsC("bf","mine","fight op");tsMv("a",332,64);tsBadge("a","",null,"bl");tsPopOn("bf","+1 point : Conquête","gold",6);tsScoreSet("s","Toi",6);}],
      [2800,4,()=>{tsBadge("a","");tsC("bf","op fight","mine");tsMv("a",332,my);tsCard("e2","s127",332,ey,{w,cls:"pop"});tsVsSet("vs",4,6);tsPop("Autre combat : Fiora 4 contre Master Bingwen 6",360,212,"ctr long");}],
      [2300,null,()=>{tsDmg("e2",4);tsDmg("a",6);tsLater(700,()=>{tsC("a","dead");tsPopOn("e2","4 < 6 : Bingwen tient","bad",-14);tsC("bf","","fight");});}]];
  }},
 {id:"tenir",title:"Tenir et le 8ᵉ point",
  caps:["Au début de chacun de tes tours, chaque champ que tu contrôles rapporte 1 point : c'est « Tenir ».","Tenir deux champs, c'est 2 points par tour : l'adversaire doit venir te déloger.","À 7 points, une Conquête ne donne le 8ᵉ point que si tu as déjà marqué sur TOUS les champs ce tour-ci.","Sinon tu pioches juste une carte. Le plus simple : tenir un champ, puis conquérir l'autre."],
  build(){
    const w=52;
    tsZone("bf1","Nord (à toi)",40,36,290,140,"zbf mine");tsZone("bf2","Sud",390,36,290,140,"zbf");tsZone("mb","Ta base",390,196,290,130,"me");
    tsCardAt("u","s113","bf1",0,1,{w});tsCardAt("u2","o232","mb",0,1,{w});tsScore("s","Toi",5,40,294);
    tsEl("ph","ts-ph on wide","Début de ton tour",120,200);
    return [[700,0,()=>{tsC("bf1","glow");tsPopOn("bf1","+1 : Tenir","gold",6);tsScoreSet("s","Toi",6);}],
      [2800,1,()=>{tsC("bf1","","glow");tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});tsLater(700,()=>{tsC("bf2","mine");tsScoreSet("s","Toi",7);tsPopOn("bf2","+1 : Conquête","gold",6);});}],
      [2800,2,()=>{tsC("bf2","","mine");tsPut("u2","mb",0,1,{w});tsT("ph","Le tour suivant, à 7 points…");tsPopOn("bf2","L'adversaire a repris le Sud","bad",6);}],
      [3000,3,()=>{tsC("bf1","glow");tsPopOn("bf1","Nord : +1 (Tenir) ✓ déjà marqué","gold",6);tsLater(1200,()=>{tsC("bf1","","glow");tsArrowEl("u2","bf2");tsPut("u2","bf2",0,1,{w});});tsLater(2000,()=>{tsC("bf2","mine");tsPopOn("bf2","Sud conquis : 8ᵉ point !","gold",6);tsScoreSet("s","Toi",8);tsC("s","win");});}]];
  }},
 {id:"sorts",title:"Les sorts et leur vitesse",
  caps:["Sort normal : seulement pendant ton tour, hors combat.","Action : aussi pendant un combat, même celui de l'adversaire.","Réaction : n'importe quand, même pendant le tour adverse ou en réponse à son sort.","Contre (ex. Defy) : annule un sort adverse. Le simulateur te le propose automatiquement."],
  build(){
    const rows=[["star","Sort normal","n"],["punch","Action","a"],["disc","Réaction","r"],["defy","Contre","c"]];
    rows.forEach(([k,lab,cls],i)=>{tsCard("c"+i,k,24,6+i*83,{w:52});tsC("c"+i,"dim");tsEl("l"+i,"ts-lab "+cls,lab,90,34+i*83);tsC("l"+i,"dim");});
    tsEl("tl","ts-time",`<span>Ton tour</span><span>Combat</span><span>Tour adverse</span>`,300,6);
    rows.forEach((_,i)=>tsEl("b"+i,"ts-bar","",300,40+i*83,"width:0px"));
    const grow=(i,w)=>{const e=tsE("b"+i);if(e)e.style.width=w+"px";};
    const on=i=>{for(let j=0;j<4;j++){tsC("c"+j,j===i?"glow":"",j===i?"dim":"glow");tsC("l"+j,"",j===i?"dim":"");}};
    return [[500,0,()=>{on(0);grow(0,128);}],[2600,1,()=>{on(1);grow(1,256);}],[2600,2,()=>{on(2);grow(2,384);}],
      [2600,3,()=>{on(3);grow(3,384);tsLater(700,()=>tsPop("Sort adverse contré !",490,290,"ctr bad"));}]];
  }},
 {id:"legende",title:"Ta Légende et ton champion",
  caps:["Ta Légende est posée à côté de toi dès le début : elle a une capacité spéciale, souvent une fois par tour.","Ton champion attend dans sa zone : tu peux le jouer comme une unité quand tu veux.","Exemple : Kai'Sa (Légende) donne +1 Puissance de n'importe quelle couleur pour payer un sort.","Ton deck est construit autour d'eux : leurs couleurs fixent les cartes que tu peux jouer."],
  build(){
    tsPic("leg",tsLegURL("kaisa"),"Kai'Sa (Légende)",40,20,118);
    tsCard("ch","kaisa",210,20,{w:118});
    tsZone("mb","Ta base",400,200,290,124,"me");
    tsCard("sp","star",560,24,{w:72});tsC("sp","dim");
    return [[500,0,()=>{tsC("leg","glow");tsPopOn("leg","Ta Légende","gold",-14);}],
      [2600,1,()=>{tsC("leg","","glow");tsC("ch","glow");tsPopOn("ch","Ton champion","gold",-14);}],
      [1900,null,()=>{tsC("ch","","glow");tsArrowEl("ch","mb");tsLater(300,()=>{const p=tsSlot("mb",0,1,{w:58});tsMv("ch",p.x,p.y);const e=tsE("ch");if(e){e.style.width="58px";e.style.height=tsH(58)+"px";e.style.fontSize="9.5px";}});}],
      [2400,2,()=>{tsC("leg","glow");tsC("sp","glow","dim");tsArrowEl("leg","sp","gold");tsLater(600,()=>tsPopOn("sp","+1 Puissance (n'importe quelle couleur)","red",-14));}],
      [3000,3,()=>{tsC("leg","","glow");tsC("sp","","glow");tsPop("Couleurs du deck = couleurs de la Légende",360,170,"ctr gold long");}]];
  }},
 {id:"cachees",title:"Les cartes cachées (Hidden)",
  caps:["Certaines cartes ont « Hidden » : tu peux les poser face cachée sur un champ que tu contrôles, pour 1 Puissance.","L'adversaire ne sait pas ce que c'est : c'est un piège.","À partir de ton prochain tour, tu peux la révéler gratuitement, même pendant son tour (en réaction).","Attention : si tu perds le champ, la carte cachée est perdue."],
  build(){
    const w=56;
    tsZone("bf","Nord (à toi)",190,16,340,170,"zbf mine");tsCard("u","s113",250,66,{w});
    tsZone("hz","Ta main",190,214,340,116,"me");tsCardAt("c","switch","hz",0,1,{w});
    tsZone("ob","Base adverse",560,16,150,130,"op");tsCardAt("e","s127","ob",0,1,{w});
    return [[600,0,()=>{tsLens("L","switch",20,30,130);tsLater(450,()=>tsRing("L","text","<b>Hidden</b>",{cls:"green",side:"left"}));}],
      [2200,null,()=>{tsLensOff("L");tsArrowEl("c","bf");tsLater(300,()=>{tsMv("c",400,66);});tsLater(900,()=>{tsC("c","facedown");tsPopOn("c","posée face cachée","",-14);});}],
      [2400,1,()=>{tsArrowEl("e","bf","red");tsLater(300,()=>tsMv("e",400-0,66));tsLater(300,()=>tsMv("c",330,66));tsPopOn("bf","L'adversaire attaque…","bad",150);}],
      [2600,2,()=>{tsC("c","","facedown");tsC("c","glow");tsPopOn("c","Révélée gratuitement !","gold",-14);}],
      [2800,3,()=>{tsC("c","","glow");tsC("bf","","mine");tsC("bf","op");tsC("c","dead");tsPopOn("bf","Champ perdu : la carte cachée aussi","bad",150);}]];
  }},
 {id:"recap",title:"Récap : à ton tour, tu peux…",
  caps:["Jouer des unités, des équipements et des sorts en payant avec tes runes.","Déplacer tes unités prêtes de ta base vers un champ de bataille (conquérir ou attaquer).","Ramener des unités d'un champ vers ta base.","Utiliser ta Légende, poser une carte cachée sur un champ à toi.","Puis « Finir mon tour ». Et pendant le tour adverse : réagir avec tes sorts Action/Réaction !"],
  build(){
    const it=["Jouer des cartes","→ Déplacer / attaquer","↩ Revenir en base","Légende, cacher","▶▶ Finir mon tour"];
    it.forEach((t,i)=>{tsEl("i"+i,"ts-check",t,210,16+i*62);tsC("i"+i,"dim");});
    return it.map((_,i)=>[i?2300:500,i,()=>{tsC("i"+i,"on","dim");tsPop("✓",186,28+i*62,"good");}]);
  }}
];
