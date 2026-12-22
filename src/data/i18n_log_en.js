// Traduction anglaise du journal de partie (étape 2).
// Le journal reste en français dans la partie (G.log) : plusieurs écrans relisent ces phrases.
// On ne traduit qu'à l'affichage, phrase par phrase. Les noms de cartes sont déjà en anglais.
// Une phrase « Préfixe : suite » est traduite en deux morceaux (préfixe, puis suite).
function I18N_LOG_EN(src){
  const S=I18N_LOG_EN;
  if(!S.rules){
    const VERB={pioche:"draw",pioches:"draw",canalise:"channel",canalises:"channel",joue:"play",joues:"play",déplace:"move",déplaces:"move",
      marque:"score",marques:"score",conquiert:"conquer",conquiers:"conquer",équipe:"equip",équipes:"equip",paie:"pay for",paies:"pay for",
      défausse:"discard",défausses:"discard",gagne:"gain",gagnes:"gain",révèle:"reveal",révèles:"reveal",prend:"take",prends:"take",
      regarde:"look at",regardes:"look at",recycle:"recycle",recycles:"recycle",dépense:"spend",dépenses:"spend",perd:"lose",perds:"lose",
      cache:"hide",caches:"hide",déploie:"deploy",déploies:"deploy",lance:"cast",lances:"cast",contre:"counter",contres:"counter",
      tient:"hold",tiens:"hold",attaque:"attack",attaques:"attack",choisit:"choose",choisis:"choose",bannit:"banish",bannis:"banish",
      redresse:"ready",redresses:"ready",sacrifie:"sacrifice",sacrifies:"sacrifice",renvoie:"return",renvoies:"return",
      pose:"place",poses:"place",passe:"pass",passes:"pass",mélange:"shuffle",mélanges:"shuffle",garde:"keep",gardes:"keep",
      utilise:"use",utilises:"use",active:"activate",actives:"activate",copie:"copy",copies:"copy",vole:"steal",voles:"steal",
      soigne:"heal",soignes:"heal",étourdit:"stun",étourdis:"stun",inflige:"deal",infliges:"deal",renonce:"give up",renonces:"give up",
      abandonne:"concede",abandonnes:"concede",annule:"cancel",annules:"cancel",obtient:"get",obtiens:"get",reprend:"take back",reprends:"take back"};
    const s3=v=>{const w=v.split(" ");w[0]=w[0]==="have"?"has":/(s|sh|ch|x|o)$/.test(w[0])?w[0]+"es":w[0]+"s";return w.join(" ");};
    // sujet + verbe : « Tu pioches » → « You draw », « l'adversaire pioche » → « the opponent draws »
    const SV=(sub,verb,low)=>{const en=VERB[verb]||verb;const you=/^tu$/i.test(sub);const r=you?"You "+en:"The opponent "+s3(en);return low?r.charAt(0).toLowerCase()+r.slice(1):r;};
    const DOM={Calme:"Calm",Corps:"Body",Chaos:"Chaos",Furie:"Fury",Esprit:"Mind",Ordre:"Order"};
    const dom=s=>s.replace(/\b(Calme|Corps|Chaos|Furie|Esprit|Ordre)\b/g,m=>DOM[m]);
    const pl=(n,w)=>`${n} ${w}${+n>1?"s":""}`;
    const base=s=>s==="ta"?"your base":"their base";
    const own=s=>/à toi|toi/.test(s)?"yours":s==="adverse"?"enemy":s;
    const SUB="(tu|l'adversaire)";
    const V="(\\S+)";
    const N="(\\d+)";
    const X="((?:(?! : ).)+?)";
    const R=(re,fn)=>[new RegExp("^"+re+"$","i"),fn];
    S.rules=[
      R(`— Tour ${N} : à (toi|l'adversaire) —`,(m,n,w)=>`— Turn ${n}: ${w==="toi"?"you":"opponent"} —`),
      R(`Niveau du bot : ${X}\\.`,(m,l)=>`Bot level: ${({Facile:"Easy",Normal:"Normal",Difficile:"Hard",Expert:"Expert"})[l]||l}.`),
      R(`Partie : ${X} \\(toi\\) contre ${X}\\. Champs : ${X} \\(à toi\\) et ${X}\\.(?: (Tu commences|L'adversaire commence)\\.)?`,(m,a,b,f1,f2,w)=>`Game: ${a} (you) vs ${b}. Battlefields: ${f1} (yours) and ${f2}.${w?/^Tu/.test(w)?" You go first.":" The opponent goes first.":""}`),
      R(`Combat sur ${X} ! (L'adversaire attaque|Tu attaques)\\.`,(m,b,w)=>`Combat at ${b}! ${/^Tu/.test(w)?"You attack":"The opponent attacks"}.`),
      R(`Combat : attaquants ${N} Might contre défenseurs ${N} Might\\.`,(m,a,d)=>`Combat: attackers ${a} Might vs defenders ${d} Might.`),
      R(`Showdown sur ${X} : (l'adversaire va|tu vas) conquérir, chacun peut encore jouer des cartes Action ou Réaction\\.`,(m,b,w)=>`Showdown at ${b}: ${/^tu/i.test(w)?"you are":"the opponent is"} about to conquer; both players can still play Action or Reaction cards.`),
      R(`Les deux camps survivent : les attaquants retournent dans leur base\\.`,()=>"Both sides survive: the attackers return to their base."),
      // Paiement : « L'adversaire paie X — épuisée(s) : 1 Calme + 2 Chaos · recyclée(s) : 1 Ordre. »
      R(`(Tu paies|L'adversaire paie|Paiement sauvetage)(?: ${X})? — (.+)\\.`,(m,w,what,tail)=>{
        const t=dom(tail).replace(/épuisée\(s\) :/g,"exhausted:").replace(/recyclée\(s\) :/g,"recycled:").replace(/ · /g," · ");
        const wh=what?" "+what.replace(/^Équiper /,"Equip ").replace(/^Hidden \(carte cachée\)$/,"Hidden (facedown card)"):"";
        if(/^Paiement/.test(w)) return `Backup payment — ${t}.`;
        return `${/^Tu/.test(w)?"You pay for":"The opponent pays for"}${wh} — ${t}.`;}),
      R(`${SUB} ${V} ${N}(?: cartes?| carte\\(s\\))?\\.`,(m,s,v,n)=>/^pioches?$/.test(v)?`${SV(s,v)} ${pl(n,"card")}.`:/^canalises?$/.test(v)?`${SV(s,v)} ${pl(n,"rune")}.`:null),
      R(`${SUB} ${V} ${N} runes?\\.`,(m,s,v,n)=>`${SV(s,v)} ${pl(n,"rune")}.`),
      R(`${SUB} ${V} ${N} rune\\(s\\) (épuisée|prête)\\(s\\)\\.`,(m,s,v,n,st)=>`${SV(s,v)} ${pl(n,"rune")} ${st==="prête"?"ready":"exhausted"}.`),
      R(`${SUB} ${V} ${X} dans (sa|ta) base\\.`,(m,s,v,x,b)=>`${SV(s,v)} ${x} in ${base(b)}.`),
      R(`${SUB} ${V} ${X} vers ${X}\\.`,(m,s,v,x,y)=>`${SV(s,v)} ${x} to ${y}.`),
      R(`${SUB} ${V} ${N} points? \\((Conquête|Hold) sur ${X}\\)\\.`,(m,s,v,n,h,b)=>`${SV(s,v)} ${pl(n,"point")} (${h==="Hold"?"Hold":"Conquer"} at ${b}).`),
      R(`${SUB} ${V} ${N} points? de plus !`,(m,s,v,n)=>`${SV(s,v)} ${n} more point${+n>1?"s":""}!`),
      R(`${SUB} ${V} ${N} points? !`,(m,s,v,n)=>`${SV(s,v)} ${pl(n,"point")}!`),
      R(`${SUB} ${V} ${N} points?\\.`,(m,s,v,n)=>`${SV(s,v)} ${pl(n,"point")}.`),
      R(`${SUB} ${V} : ${X} est attaché à ${X} \\(\\+${N} Might\\)\\.`,(m,s,v,g,u,n)=>`${SV(s,v)}: ${g} is attached to ${u} (+${n} Might).`),
      R(`${SUB} ${V} ${X} \\(équipement posé sur le plateau\\)\\.`,(m,s,v,x)=>`${SV(s,v)} ${x} (gear placed on the board).`),
      R(`${SUB} ${V} ${X} avec Accelerate \\(prête?\\)\\.`,(m,s,v,x)=>`${SV(s,v)} ${x} with Accelerate (ready).`),
      R(`${SUB} ${V} ${X} depuis la défausse\\.`,(m,s,v,x)=>`${SV(s,v)} ${x} from the trash.`),
      R(`${SUB} ${V} ${X} en Ambush sur ${X}\\.`,(m,s,v,x,b)=>`${SV(s,v)} ${x} with Ambush at ${b}.`),
      R(`${SUB} ${V} ${X} \\(révélée? depuis la face cachée(, gratuite)?\\)(?: sur ${X})?\\.`,(m,s,v,x,f,b)=>`${SV(s,v)} ${x} (revealed from facedown${f?", free":""})${b?" at "+b:""}.`),
      R(`${SUB} ${V} une carte face cachée sur ${X} \\(Hidden\\)\\.`,(m,s,v,b)=>`${SV(s,v)} a card facedown at ${b} (Hidden).`),
      R(`${SUB} ${V} ${X} gratuitement\\.`,(m,s,v,x)=>`${SV(s,v)} ${x} for free.`),
      R(`${SUB} ${V} la capacité qui choisit ${X} avec ${X} !`,(m,s,v,x,y)=>`${SV(s,v)} the ability targeting ${x} with ${y}!`),
      R(`${SUB} ${V} ${X} avec ${X} !( Le sort n'a aucun effet\\.)?`,(m,s,v,x,y,z)=>`${SV(s,v)} ${x} with ${y}!${z?" The spell has no effect.":""}`),
      R(`${SUB} ${V} ${N} XP\\.`,(m,s,v,n)=>`${SV(s,v)} ${n} XP.`),
      R(`${SUB} ${V} ${N} XP \\(total ${N}\\)\\.`,(m,s,v,n,t)=>`${SV(s,v)} ${n} XP (total ${t}).`),
      R(`${SUB} ${V} le contrôle de ${X} : la carte cachée \\(${X}\\) part à la défausse\\.`,(m,s,v,b,c)=>`${SV(s,v)} control of ${b}: the facedown card (${c}) goes to the trash.`),
      R(`${SUB} ${V} ${X}, mais le ${N}ᵉ point par conquête exige d'avoir marqué sur tous les champs ce tour-ci : (?:il|tu) pioches? ${N} cartes? à la place\\.`,(m,s,v,b,k,n)=>`${SV(s,v)} ${b}, but the ${k}th point from a conquest requires having scored on every battlefield this turn: ${/^tu$/i.test(s)?"you draw":"they draw"} ${pl(n,"card")} instead.`),
      R(`${SUB} ${V} un champ et ${V} ${N}\\.`,(m,s,v,v2,n)=>`${SV(s,v)} a battlefield and ${/^tu$/i.test(s)?"draw":"draws"} ${n}.`),
      R(`${SUB} ${V} ${X} et ${V} ${N}\\.`,(m,s,v,x,v2,n)=>`${SV(s,v)} ${x} and ${/^tu$/i.test(s)?VERB[v2]||v2:s3(VERB[v2]||v2)} ${n}.`),
      R(`${SUB} ${V} ${N} cartes? et en recycle ${N}\\.`,(m,s,v,n,r)=>`${SV(s,v)} ${pl(n,"card")} and recycles ${r}.`),
      R(`${SUB} ${V} ${N} carte\\(s\\) du dessus\\.`,(m,s,v,n)=>`${SV(s,v)} the top ${pl(n,"card")}.`),
      R(`${SUB} ${V} une rune ${X}\\.`,(m,s,v,d)=>`${SV(s,v)} a ${dom(d)} rune.`),
      R(`${SUB} ${V} une carte\\.`,(m,s,v)=>`${SV(s,v)} a card.`),
      R(`${SUB} ${V} le dessus de (son|ton) deck\\.`,(m,s,v,p)=>`${SV(s,v)} the top of ${p==="ton"?"your":"their"} deck.`),
      R(`${SUB} ${V} (sa|ta) main \\(vide\\)\\.`,(m,s,v)=>`${SV(s,v)} ${/^tu$/i.test(s)?"your":"their"} hand (empty).`),
      R(`${SUB} ${V} (sa|ta) main \\(${X}\\)\\.`,(m,s,v,p,x)=>`${SV(s,v)} ${/^tu$/i.test(s)?"your":"their"} hand (${x}).`),
      R(`${SUB} ${V} un champ et ${V} ${N}\\.`,(m,s,v,v2,n)=>`${SV(s,v)} a battlefield and ${/^tu$/i.test(s)?"draw":"draws"} ${n}.`),
      R(`${SUB} ${V} ${X} et la prend en main\\.`,(m,s,v,x)=>`${SV(s,v)} ${x} and put${/^tu$/i.test(s)?"":"s"} it in hand.`),
      R(`${SUB} joue un tour supplémentaire !`,(m,s)=>`${/^tu$/i.test(s)?"You take":"The opponent takes"} an extra turn!`),
      R(`${SUB} jouera un tour supplémentaire\\.`,(m,s)=>`${/^tu$/i.test(s)?"You":"The opponent"} will take an extra turn.`),
      R(`${SUB} ${V} ${X} sur ${X} et ${X}\\.`,(m,s,v,x,a,b)=>`${SV(s,v)} ${x} on ${a} and ${b}.`),
      R(`${SUB} ${V} ${X} sur ${X}\\.`,(m,s,v,x,b)=>`${SV(s,v)} ${x} ${/^déploie/.test(v)?"at":"on"} ${b}.`),
      R(`${SUB} ${V} ${X}\\.`,(m,s,v,x)=>VERB[v]?`${SV(s,v)} ${x}.`:null),
      R(`${SUB} ${V} : ${X}\\.`,(m,s,v,x)=>VERB[v]?`${SV(s,v)}: ${x}.`:null),
      R(`Tu ${V} ${X} \\(Hidden\\)\\.`,(m,v,x)=>`${SV("tu",v)} ${x} (Hidden).`),
      // Unités
      R(`${X} \\((à toi|adverse|Temporary)\\) meurt\\.`,(m,x,o)=>`${x} (${o==="Temporary"?"Temporary":own(o)}) dies.`),
      R(`${X} \\((à toi|adverse)\\) est détruite?\\.`,(m,x,o)=>`${x} (${own(o)}) is destroyed.`),
      R(`${X} \\(Temporary, non attaché\\) est détruit\\.`,(m,x)=>`${x} (Temporary, unattached) is destroyed.`),
      R(`${X} est détruite?\\.`,(m,x)=>`${x} is destroyed.`),
      R(`${X} subit ${N} dégâts?( \\(\\+${N} ${X}\\))?\\.`,(m,x,n,e,k,y)=>`${x} takes ${n} damage${e?` (+${k} ${y})`:""}.`),
      R(`${X} \\+${N} Might ce tour-ci\\.`,(m,x,n)=>`${x} +${n} Might this turn.`),
      R(`${X} \\+${N} Might \\((choisie|redressée|ennemi isolé)\\)\\.`,(m,x,n,w)=>`${x} +${n} Might (${({choisie:"chosen",redressée:"readied","ennemi isolé":"isolated enemy"})[w]}).`),
      R(`${X} \\+${N} Might\\.`,(m,x,n)=>`${x} +${n} Might.`),
      R(`${X} −${N} Might ce tour-ci \\(minimum ${N}(, valeur figée)?\\)\\.`,(m,x,n,k,f)=>`${x} −${n} Might this turn (minimum ${k}${f?", value locked":""}).`),
      R(`${X} −${N} Might ce tour-ci\\.`,(m,x,n)=>`${x} −${n} Might this turn.`),
      R(`${X} −${N} Might\\.`,(m,x,n)=>`${x} −${n} Might.`),
      R(`−${N} Might ce tour-ci \\(minimum ${N}(, valeur figée)?\\)\\.`,(m,n,k,f)=>`−${n} Might this turn (minimum ${k}${f?", value locked":""}).`),
      R(`${X} \\+${N}, ${X} −${N}\\.`,(m,x,a,y,b)=>`${x} +${a}, ${y} −${b}.`),
      R(`${X} gagne \\+${N} Might\\.`,(m,x,n)=>`${x} gains +${n} Might.`),
      R(`${X} gagne un buff \\+${N} Might\\.`,(m,x,n)=>`${x} gets a buff (+${n} Might).`),
      R(`${X} reçoit un buff \\(\\+${N} Might\\)\\.`,(m,x,n)=>`${x} gets a buff (+${n} Might).`),
      R(`${X} gagne (Assault|Shield) ${N}( ce tour-ci)?\\.`,(m,x,k,n,t)=>`${x} gains ${k} ${n}${t?" this turn":""}.`),
      R(`${X} gagne Shield ${N} \\(Shield ${N}\\)\\.`,(m,x,n,k)=>`${x} gains Shield ${n} (Shield ${k}).`),
      R(`${X} gagne Shield ${N} et Tank ce tour-ci\\.`,(m,x,n)=>`${x} gains Shield ${n} and Tank this turn.`),
      R(`${X} gagne Ganking ce tour-ci\\.`,(m,x)=>`${x} gains Ganking this turn.`),
      R(`${X} gagne ${X} ce tour-ci\\.`,(m,x,k)=>`${x} gains ${k} this turn.`),
      R(`${X} a Shield ${N}\\.`,(m,x,n)=>`${x} has Shield ${n}.`),
      R(`${X} se redresse\\.`,(m,x)=>`${x} readies.`),
      R(`${X} se redresse avec Assault ${N}\\.`,(m,x,n)=>`${x} readies with Assault ${n}.`),
      R(`${X} se redresse et gagne \\+${N} Might\\.`,(m,x,n)=>`${x} readies and gains +${n} Might.`),
      R(`${X} entre prête?\\.`,(m,x)=>`${x} enters ready.`),
      R(`${X} entre en scène sur ${X}\\.`,(m,x,b)=>`${x} enters at ${b}.`),
      R(`${X} devient Temporary\\.`,(m,x)=>`${x} becomes Temporary.`),
      R(`${X} devient un Brush\\.`,(m,x)=>`${x} becomes a Brush.`),
      R(`${X} devient une unité ${N} Might\\.`,(m,x,n)=>`${x} becomes a ${n}-Might unit.`),
      R(`Le Brush redevient ${X}\\.`,(m,x)=>`The Brush becomes ${x} again.`),
      R(`Le ${X} temporaire disparaît\\.`,(m,x)=>`The temporary ${x} disappears.`),
      R(`${X} est Empowered( \\(×${N}\\))?\\.`,(m,x,k,n)=>`${x} is Empowered${k?` (×${n})`:""}.`),
      R(`${X} est Empowered : \\+${N} Might\\.`,(m,x,n)=>`${x} is Empowered: +${n} Might.`),
      R(`${X} n'est plus Empowered\\.`,(m,x)=>`${x} is no longer Empowered.`),
      R(`la Légende adverse est Empowered\\.`,()=>"the enemy Legend is Empowered."),
      R(`ta Légende est Empowered\\.`,()=>"your Legend is Empowered."),
      R(`${X} est étourdie? et ne peut pas bouger ce tour-ci\\.`,(m,x)=>`${x} is stunned and can't move this turn.`),
      R(`${X} est étourdie? \\(aucun dégât en combat ce tour-ci\\)\\.`,(m,x)=>`${x} is stunned (no combat damage this turn).`),
      R(`${X} est déjà étourdie? : rien ne se passe\\.`,(m,x)=>`${x} is already stunned: nothing happens.`),
      R(`${X} est étourdie?\\.`,(m,x)=>`${x} is stunned.`),
      R(`${X} sont étourdi(?:e|)s\\.`,(m,x)=>`${x} are stunned.`),
      R(`${X} est protégée? \\(${N} dégâts?\\)\\.`,(m,x,n)=>`${x} is protected (${n} damage).`),
      R(`${X} est protégée? des prochains dégâts ce tour-ci\\.`,(m,x)=>`${x} is protected from the next damage this turn.`),
      R(`${X} est protégée? \\(${X}\\)\\.`,(m,x,y)=>`${x} is protected (${y}).`),
      R(`${X} est révélée? : \\+${N} énergie\\.`,(m,x,n)=>`${x} is revealed: +${n} energy.`),
      R(`${X} est bannie? \\(Flow\\)\\.`,(m,x)=>`${x} is banished (Flow).`),
      R(`${X} est bannie? \\(${N}/${N}\\)\\.`,(m,x,a,b)=>`${x} is banished (${a}/${b}).`),
      R(`${X} est bannie? ; (l'adversaire peut|tu peux) la jouer jusqu'à (sa|ta) prochaine fin de tour\\.`,(m,x,w)=>`${x} is banished; ${/^tu/.test(w)?"you":"the opponent"} can play it until ${/^tu/.test(w)?"your":"their"} next end of turn.`),
      R(`${X} est bannie? puis rejouée? sur ${X}\\.`,(m,x,b)=>`${x} is banished, then replayed at ${b}.`),
      R(`${X} est jouée? gratuitement\\.`,(m,x)=>`${x} is played for free.`),
      R(`${X} est sauvée? et rappelée?( à la base)?\\.`,(m,x)=>`${x} is saved and recalled to base.`),
      R(`${X} est seule?, \\+${N} Might ce tour-ci\\.`,(m,x,n)=>`${x} is alone: +${n} Might this turn.`),
      R(`${X} est renvoyée? dans sa base\\.`,(m,x)=>`${x} is sent back to its base.`),
      R(`${X} est recyclée? sous le deck de (?:ton|son) deck\\.`,(m,x)=>`${x} is recycled to the bottom of its owner's deck.`),
      R(`${X} est recyclée?, ${X} revient en jeu\\.`,(m,x,y)=>`${x} is recycled, ${y} returns to play.`),
      R(`${X} retourne dans sa base\\.`,(m,x)=>`${x} returns to its base.`),
      R(`${X} retourne dans la base de son propriétaire\\.`,(m,x)=>`${x} returns to its owner's base.`),
      R(`${X} retourne dans la main de l'adversaire\\.`,(m,x)=>`${x} returns to the opponent's hand.`),
      R(`${X} retourne dans la main de son propriétaire \\(toi\\)\\.`,(m,x)=>`${x} returns to its owner's hand (you).`),
      R(`${X} revient dans ta main\\.`,(m,x)=>`${x} returns to your hand.`),
      R(`${X} revient dans la main adverse\\.`,(m,x)=>`${x} returns to the opponent's hand.`),
      R(`${X} revient en jeu( gratuitement)?\\.`,(m,x,f)=>`${x} returns to play${f?" for free":""}.`),
      R(`${X} revient en main\\.`,(m,x)=>`${x} returns to hand.`),
      R(`${X} va dans sa base\\.`,(m,x)=>`${x} goes to its base.`),
      R(`${X} va sur ${X}\\.`,(m,x,b)=>`${x} goes to ${b}.`),
      R(`${X} vont à la défausse\\.`,(m,x)=>`${x} go to the trash.`),
      R(`${X} révélées? puis recyclées?\\.`,(m,x)=>`${x} revealed, then recycled.`),
      R(`${X} révélées?\\.`,(m,x)=>`${x} revealed.`),
      R(`${X} passe sous ton contrôle jusqu'à la fin du tour\\.`,(m,x)=>`${x} comes under your control until end of turn.`),
      R(`${X} échangent leur Might \\(${N} ↔ ${N}\\)\\.`,(m,x,a,b)=>`${x} swap their Might (${a} ↔ ${b}).`),
      R(`échange de place avec ${X}\\.`,(m,x)=>`swaps places with ${x}.`),
      R(`${X} \\(${N}\\) et ${X} \\(${N}\\) s'infligent (?:leurs|des) dégâts\\.`,(m,a,p,b,q)=>`${a} (${p}) and ${b} (${q}) deal damage to each other.`),
      R(`${X} attire ${X} sur ${X} !`,(m,x,y,b)=>`${x} pulls ${y} to ${b}!`),
      R(`${X} bannit ${X}\\.`,(m,x,y)=>`${x} banishes ${y}.`),
      R(`${X} attaque : ${N} jeton\\(s\\) le rejoignent\\.`,(m,x,n)=>`${x} attacks: ${n} token(s) join him.`),
      R(`${X} attaque : ${X} est étourdie?\\.`,(m,x,y)=>`${x} attacks: ${y} is stunned.`),
      R(`${X} conquiert : (l'adversaire|tu) pioches? ${N} cartes?\\.`,(m,x,s,n)=>`${x} conquers: ${/^tu/.test(s)?"you draw":"the opponent draws"} ${pl(n,"card")}.`),
      R(`${X} gagne le combat : (l'adversaire|tu) (marques?|pioches?) ${N}( points?)? !?\\.?`,(m,x,s,v,n,p)=>`${x} wins the combat: ${SV(s,v,true)} ${p?pl(n,"point"):n}${/!$/.test(m)?"!":"."}`),
      R(`${X} meurt en combat : (l'adversaire marque|tu marques) ${N} points?\\.`,(m,x,w,n)=>`${x} dies in combat: ${/^tu/.test(w)?"you score":"the opponent scores"} ${pl(n,"point")}.`),
      R(`${X} n'est pas morte? seule? : pas de pioche\\.`,(m,x)=>`${x} didn't die alone: no draw.`),
      R(`${X} révèle ${X} \\(sort\\) : (l'adversaire la pioche|tu la pioches)\\.`,(m,x,y,w)=>`${x} reveals ${y} (spell): ${/^tu/.test(w)?"you draw it":"the opponent draws it"}.`),
      R(`${X} révèle ${X} : ${N} carte\\(s\\) Hidden\\.`,(m,x,y,n)=>`${x} reveals ${y}: ${n} Hidden card(s).`),
      R(`${X} révèle ${X}\\.`,(m,x,y)=>`${x} reveals ${y}.`),
      R(`${X} est attachée? à ${X} \\(\\+${N} Might\\)\\.`,(m,g,u,n)=>`${g} is attached to ${u} (+${n} Might).`),
      R(`${X} s'attache gratuitement à ${X}\\.`,(m,x,y)=>`${x} attaches to ${y} for free.`),
      R(`${X} se détache de ${X} et lui inflige ${N} dégâts?\\.`,(m,x,y,n)=>`${x} detaches from ${y} and deals ${n} damage to it.`),
      R(`${X} se sacrifie : ${X} est soignée? et rappelée?\\.`,(m,x,y)=>`${x} sacrifices itself: ${y} is healed and recalled.`),
      R(`${X} tenu \\(Deploy\\) : ${X} \\((à toi|adverse)\\) est détruite?\\.`,(m,b,x,o)=>`${b} held (Deploy): ${x} (${own(o)}) is destroyed.`),
      R(`${X} tient : (l'adversaire marque|tu marques) ${N} points? de plus !`,(m,x,w,n)=>`${x} holds: ${/^tu/.test(w)?"you score":"the opponent scores"} ${n} more point${+n>1?"s":""}!`),
      R(`${X} \\(adverse\\) : ${N}ᵉ carte du tour, \\+${N} Might et il se redresse !`,(m,x,k,n)=>`${x} (enemy): card #${k} this turn, +${n} Might and he readies!`),
      R(`${X} : ${N}ᵉ carte du tour, \\+${N} Might et il se redresse !`,(m,x,k,n)=>`${x}: card #${k} this turn, +${n} Might and he readies!`),
      // Suites après « X : »
      R(`${N} jeton\\(s\\) ${X} ${N} Might( \\(Deflect\\))? (dans (sa|ta) base|sur ${X})\\.`,(m,n,x,p,d,w,b,y)=>`${n} ${x} token(s) (${p} Might${d?", Deflect":""}) ${b?"in "+base(b):"at "+y}.`),
      R(`${N} jeton\\(s\\) ${X} sur ${X}\\.`,(m,n,x,y)=>`${n} ${x} token(s) at ${y}.`),
      R(`${N} jeton\\(s\\) ${X} épuisé\\(s\\) pour (l'adversaire|toi)\\.`,(m,n,x,w)=>`${n} exhausted ${x} token(s) for ${w==="toi"?"you":"the opponent"}.`),
      R(`${N} ${X}\\(s\\) ${N} Might prêt\\(s\\), Temporary, dans (sa|ta) base\\.`,(m,n,x,p,b)=>`${n} ready ${x}(s), ${p} Might, Temporary, in ${base(b)}.`),
      R(`${N} ${X}\\(s\\)\\.`,(m,n,x)=>`${n} ${x}(s).`),
      R(`${N} ${X} ${N} Might dans (sa|ta) base\\.`,(m,n,x,p,b)=>`${n} ${x} (${p} Might) in ${base(b)}.`),
      R(`un jeton ${X} ${N} Might \\(Deflect\\) arrive dans la base\\.`,(m,x,p)=>`a ${x} token (${p} Might, Deflect) arrives in base.`),
      R(`un jeton ${X} ${N} Might arrive sur ${X}\\.`,(m,x,p,b)=>`a ${x} token (${p} Might) arrives at ${b}.`),
      R(`un jeton ${X} ${N} Might prêt arrive\\.`,(m,x,p)=>`a ready ${x} token (${p} Might) arrives.`),
      R(`un ${X} ${N} Might prêt \\(Temporary\\) arrive\\.`,(m,x,p)=>`a ready ${x} (${p} Might, Temporary) arrives.`),
      R(`un ${X} ${N} Might \\(épuisé, Temporary\\) arrive dans (sa|ta) base\\.`,(m,x,p,b)=>`an exhausted ${x} (${p} Might, Temporary) arrives in ${base(b)}.`),
      R(`un ${X} ${N} Might arrive dans (sa|ta) base\\.`,(m,x,p,b)=>`a ${x} (${p} Might) arrives in ${base(b)}.`),
      R(`un ${X} arrive sur ${X}\\.`,(m,x,b)=>`a ${x} arrives at ${b}.`),
      R(`un ${X} arrive\\.`,(m,x)=>`a ${x} arrives.`),
      R(`une Reflection copie de ${X} \\(Temporary\\) arrive (dans (sa|ta) base|sur ${X})\\.`,(m,x,w,b,y)=>`a Reflection copy of ${x} (Temporary) arrives ${b?"in "+base(b):"at "+y}.`),
      R(`une carte piochée, le reste à la défausse\\.`,()=>"one card drawn, the rest to the trash."),
      R(`une rune se redresse\\.`,()=>"a rune readies."),
      R(`${N} rune\\(s\\) se redressent\\.`,(m,n)=>`${n} rune(s) ready.`),
      R(`${N} runes? adverses? se redressent\\.`,(m,n)=>`${n} enemy rune(s) ready.`),
      R(`${N} runes se redresseront à la fin du tour\\.`,(m,n)=>`${n} runes will ready at end of turn.`),
      R(`${N} runes? de plus canalisées? \\(épuisées?\\)\\.`,(m,n)=>`${n} more rune channeled (exhausted).`),
      R(`\\+${N} énergie en réserve\\.`,(m,n)=>`+${n} energy in the pool.`),
      R(`\\+${N} énergie pour des unités\\.`,(m,n)=>`+${n} energy for units.`),
      R(`\\+${N} énergie et \\+${N} rune recyclée\\.`,(m,n,r)=>`+${n} energy and +${r} recycled rune.`),
      R(`\\+${N} rune recyclée \\(toutes couleurs\\), le jeton est détruit\\.`,(m,n)=>`+${n} recycled rune (any color), the token is destroyed.`),
      R(`\\+${N} rune\\(s\\) recyclée\\(s\\) \\(n'importe quelle couleur\\)\\.`,(m,n)=>`+${n} recycled rune(s) (any color).`),
      R(`\\+${N} ${X}\\.`,(m,n,d)=>`+${n} ${dom(d)}.`),
      R(`chaque joueur gagne ${N} énergie\\.`,(m,n)=>`each player gains ${n} energy.`),
      R(`${N} dégâts à chaque (unité ennemie|ennemi) ici\\.`,(m,n)=>`${n} damage to each enemy unit here.`),
      R(`${N} cartes de la défausse sont recyclées\\.`,(m,n)=>`${n} cards from the trash are recycled.`),
      R(`unités ennemies −${N} Might ce tour-ci\\.`,(m,n)=>`enemy units −${n} Might this turn.`),
      R(`les attaquants ont −${N} Might ce tour-ci\\.`,(m,n)=>`attackers have −${n} Might this turn.`),
      R(`les ennemis sur ${X} ont −${N} Might\\.`,(m,b,n)=>`enemies at ${b} have −${n} Might.`),
      R(`tes autres unités \\+${N} Might ce tour-ci\\.`,(m,n)=>`your other units +${n} Might this turn.`),
      R(`tes unités jouées ce tour-ci arrivent prêtes\\.`,()=>"your units played this turn enter ready."),
      R(`tes unités jouées ce tour-ci seront buffées\\.`,()=>"your units played this turn will be buffed."),
      R(`toutes les unités meurent\\.`,()=>"all units die."),
      R(`tu peux cacher des cartes gratuitement ce tour-ci\\.`,()=>"you can hide cards for free this turn."),
      R(`ta prochaine carte ce tour-ci coûte moins cher\\.`,()=>"your next card this turn costs less."),
      R(`les ${N} prochaines unités jouées ce tour-ci font piocher ${N}\\.`,(m,n,k)=>`the next ${n} units played this turn draw ${k}.`),
      R(`les effets de conquête se déclenchent une ${N}ᵉ fois\\.`,(m,n)=>`conquer effects trigger a ${n}${n==="2"?"nd":n==="3"?"rd":"th"} time.`),
      R(`main révélée \\(${X}\\)\\.`,(m,x)=>`hand revealed (${x}).`),
      R(`main vide, rien à défausser, mais l'adversaire pioche quand même\\.`,()=>"empty hand, nothing to discard, but the opponent still draws."),
      R(`pas de point avant le ${N}ᵉ tour\\.`,(m,n)=>`no points before turn ${n}.`),
      R(`tag nommé « ${X} »\\.`,(m,x)=>`tag named "${x}".`),
      R(`dégâts de combat empêchés \\(${X}\\)\\.`,(m,x)=>`combat damage prevented (${x}).`),
      R(`Burn ${N} — ${X} (?:va|vont) à la défausse\\.`,(m,n,x)=>`Burn ${n} — ${x} go to the trash.`),
      R(`Show Off — ${X} \\((en jeu|révélée de la main)\\)\\.`,(m,x,w)=>`Show Off — ${x} (${w==="en jeu"?"in play":"revealed from hand"}).`),
      R(`${N} rune\\(s\\) recyclée\\(s\\) pour choisir ${X}\\.`,(m,n,x)=>`${n} rune(s) recycled to target ${x}.`),
      R(`${X} peut être jouée? depuis ta défausse ce tour-ci\\.`,(m,x)=>`${x} can be played from your trash this turn.`),
      R(`elle ne peut pas subir de dégâts hors combat\\.`,()=>"she can't take damage outside combat."),
      R(`la Might de base de ${X} devient ${N}\\.`,(m,x,n)=>`${x}'s base Might becomes ${n}.`),
      R(`coût additionnel payé, il arrive prêt avec \\+${N} Might ce tour-ci\\.`,(m,n)=>`additional cost paid: he enters ready with +${n} Might this turn.`),
      R(`${N} jeton\\(s\\) le rejoignent\\.`,(m,n)=>`${n} token(s) join him.`)
    ];
    // la règle la plus précise d'abord (plus de texte fixe = plus précise)
    const lit=re=>{let x=re.source.replace(/\\[()]/g,"#"),y;do{y=x;x=x.replace(/\((?:\?[:!])?[^()]*\)[?*+]?/g,"");}while(x!==y);return x.replace(/\\./g,"#").length;};
    S.rules=S.rules.map((r,i)=>[r,lit(r[0]),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);
    // Préfixes « X : »
    S.pre=[
      [/^Légende (.+)$/,(m,x)=>`Legend ${x}`],
      [/^Deathknell de (.+)$/,(m,x)=>`${x}'s Deathknell`],
      [/^Fin de tour$/,()=>"End of turn"],
      [/^(.+) \(adverse\)$/,(m,x)=>`${x} (enemy)`],
      [/^(.+) gagne le combat$/,(m,x)=>`${x} wins the combat`],
      [/^(.+) conquiert$/,(m,x)=>`${x} conquers`],
      [/^(.+) attaque$/,(m,x)=>`${x} attacks`]
    ];
    S.SV=SV; S.VERB=VERB;
    // Secours pour les phrases rares propres à une carte : expressions courantes, des plus longues aux plus courtes.
    S.phr=[
      // consignes des fenêtres de choix
      ["choisis une autre unité alliée","choose another friendly unit"],["choisis une unité alliée","choose a friendly unit"],["choisis une unité ennemie","choose an enemy unit"],["choisis une de tes unités","choose one of your units"],
      ["choisis une unité","choose a unit"],["choisis l'unité alliée","choose the friendly unit"],["choisis l'unité ennemie","choose the enemy unit"],["choisis l'unité","choose the unit"],["choisis ton unité","choose your unit"],["choisis un champ","choose a battlefield"],["choisis des unités ennemies","choose enemy units"],
      ["choisis la 1ʳᵉ cible","choose the 1st target"],["choisis la 2ᵉ cible","choose the 2nd target"],["choisis la 1ʳᵉ unité","choose the 1st unit"],["choisis la 2ᵉ unité","choose the 2nd unit"],["la même possible","same one allowed"],["choisis","choose"],
      ["1ʳᵉ unité alliée","1st friendly unit"],["2ᵉ unité alliée","2nd friendly unit"],["1ʳᵉ unité","1st unit"],["2ᵉ unité","2nd unit"],["une autre unité alliée","another friendly unit"],["une autre unité","another unit"],["une unité alliée","a friendly unit"],["une unité ennemie","an enemy unit"],
      ["une de tes unités","one of your units"],["une autre de tes unités","another of your units"],["l'unité ennemie","the enemy unit"],["l'unité alliée","the friendly unit"],["unité alliée","friendly unit"],["unité ennemie","enemy unit"],["unités ennemies","enemy units"],["unités alliées","friendly units"],
      ["sur un champ de bataille","on a battlefield"],["sur un champ","on a battlefield"],["sur ce champ","to this battlefield"],["sur son champ","to its battlefield"],["au même endroit","at the same place"],["d'un champ de bataille","from a battlefield"],["d'un champ","from a battlefield"],["dans une base","in a base"],["d'ici","from here"],
      ["quel champ de bataille ?","which battlefield?"],["vers quel champ de bataille ?","to which battlefield?"],["vers quel champ ?","to which battlefield?"],["quel champ ennemi occupé ?","which occupied enemy battlefield?"],["vers quel champ ennemi occupé ?","to which occupied enemy battlefield?"],
      ["où la déplacer ?","where to move it?"],["où l'envoyer ?","where to send it?"],["sur quel champ répartir 5 dégâts ?","which battlefield to split 5 damage on?"],["quelle unité déplacer ?","which unit to move?"],["quelle unité gagne Ganking ce tour-ci ?","which unit gains Ganking this turn?"],
      ["quelle unité alliée protéger ce tour-ci ?","which friendly unit to protect this turn?"],["quel Teemo reprendre en main ?","which Teemo to take back into your hand?"],["quelle unité copier ?","which unit to copy?"],["quelle autre unité déplacer à son emplacement ?","which other unit to move to its location?"],
      ["\\(Annuler = vers sa base\\)","(Cancel = to its base)"],["\\(Annuler = sa base\\)","(Cancel = its base)"],["\\(Annuler pour ne rien faire\\)","(Cancel to do nothing)"],["\\(Annuler = piocher 1\\)","(Cancel = draw 1)"],["\\(coût supplémentaire\\)","(additional cost)"],["\\(coût\\)","(cost)"],["\\(coût d'équipement\\)","(equip cost)"],
      ["\\(coût additionnel facultatif\\)","(optional additional cost)"],["\\(combat singulier\\)","(one-on-one combat)"],["\\(optionnel\\)","(optional)"],["\\(destination\\)","(destination)"],["\\(niveau 6\\)","(level 6)"],
      ["à étourdir","to stun"],["à renvoyer en main","to return to hand"],["à renvoyer dans ta main","to return to your hand"],["à renvoyer","to return"],["à déplacer et redresser","to move and ready"],["à déplacer","to move"],["à buffer","to buff"],["à redresser","to ready"],["à sacrifier","to sacrifice"],["à voler","to steal"],["à copier","to copy"],["à tuer","to kill"],["à faire bondir","to make leap"],
      ["à rejouer dans sa base","to replay in its base"],["qui gagne un buff","that gets a buff"],["qui gagne","that gains"],["qui reçoit sa Might","that receives its Might"],["qui reçoit","that gets"],["qui subit les dégâts","that takes the damage"],["qui subit","that gets"],["qui grandit","that grows"],["de référence","of reference"],["qui attaque","that's attacking"],
      ["tu peux attirer","you can pull"],["tu peux déplacer","you can move"],["tu peux renvoyer","you can return"],["tu peux dépenser","you can spend"],["tu peux le tuer pour renvoyer un attaquant dans sa base","you can kill it to return an attacker to its base"],["tu dois tuer","you must kill"],["tu peux tuer","you can kill"],["pour piocher","to draw"],
      ["étourdis","stun"],["redresse","ready"],["renvoie","return"],["bannis","banish"],["déplace","move"],["buffe","buff"],["tue","kill"],["épuise","exhaust"],["prends le contrôle d'","take control of "],["reprends","take back"],["inflige sa Might à","deal its Might to"],["inflige à","deal to"],["répartis les dégâts","split the damage"],
      ["dégâts à","damage to"],["dégât à","damage to"],["dans la main de son propriétaire","to its owner's hand"],["dans la main de leur propriétaire","to their owner's hand"],["dans ta main","to your hand"],["en main","to hand"],["à sa base","to its base"],["à ta base","to your base"],["ou moins","or less"],["max","max"],
      ["tuée si étourdie, sinon étourdie","killed if stunned, otherwise stunned"],["elle se redresse","it readies"],["elle mourra au début de ton prochain tour","it will die at the start of your next turn"],["Might doublée","Might doubled"],["bannie puis rejouée","banished, then replayed"],["Might restante","remaining Might"],["restants","remaining"],
      ["à une unité alliée","to a friendly unit"],["à une unité ennemie","to an enemy unit"],["à une unité","to a unit"],["à jusqu'à une unité ennemie","to up to one enemy unit"],["jusqu'à","up to"],["quel champ \\?","which battlefield?"],["vers ce champ","to this battlefield"],["ce champ","this battlefield"],
      ["qui s'est déplacée","that moved"],["renvoyée","returned"],["épuisée","exhausted"],["donne","give"],["gagne","gains"],["prête","ready"],["étourdie","stunned"],["tuée","killed"],
      ["avec moins de Might","with less Might"],["plus faible","weaker"],["même contrôleur","same controller"],["seulement","only"],["dont","whose"],["contre","against"],["ce tour-là","that turn"],["actuellement","currently"],["épuiser une unité alliée prête pour piocher 2 \\?","exhaust a ready friendly unit to draw 2?"],
      ["Il faut 2 points d'avance pour gagner au temps","You need a 2-point lead to win on time"],["Fin des tours supplémentaires","End of the extra turns"],
      ["Tu termines ce tour, puis on joue","You finish this turn, then we play"],["Ensuite, il faudra 2 points d'avance pour gagner, sinon c'est un match nul","After that, you need a 2-point lead to win, otherwise it's a draw"],
      ["Le bot Expert choisit un plan","The Expert bot picks a plan"],["Tirage au sort","Coin toss"],["est tiré, tu choisis","is drawn, you choose"],["Tu commences","You go first"],["L'adversaire commence","The opponent goes first"],
      ["Ton ami","Your friend"],["ne revient pas","isn't coming back"],["la partie","the game"],["s'équipe gratuitement de","equips for free with"],["se déplace pour la","moves for the"],["se déplace","moves"],
      ["si elle doit mourir","if it would die"],["tu pourras payer","you may pay"],["pour la sauver","to save it"],["égal à son Shield","equal to its Shield"],["dans la base","in base"],["dans ta base","in your base"],["dans sa base","in their base"],
      ["runes? épuisées?","exhausted rune(s)"],["runes? prêtes?","ready rune(s)"],["a Shield","has Shield"],["a Assault","has Assault"],["tient","holds"],["choisit","chooses"],["pioches","draw"],["pioche","draws"],["canalises","channel"],["canalise","channels"],
      ["joue","plays"],["joues","play"],["marques","score"],["marque","scores"],["gagner de point","score points"],["empêche","prevents"],["amène","brings"],["vole","steals"],["renaît de ses cendres","rises from its ashes"],["surgit de la défausse","bursts out of the trash"],
      ["est soignée?, épuisée? et rappelée?","is healed, exhausted and recalled"],["il est soigné, épuisé et rappelé","he is healed, exhausted and recalled"],["mourra la prochaine fois qu'elle subira des dégâts ce tour-ci","will die the next time it takes damage this turn"],
      ["mourra au début du prochain tour de son contrôleur","will die at the start of its controller's next turn"],["elle mourra en fin de tour","it will die at end of turn"],["meurt hors d'un champ de bataille","dies outside a battlefield"],
      ["le Deathknell se déclenche une fois de plus","the Deathknell triggers one more time"],["les effets de tenue se déclenchent une","hold effects trigger a"],["fois","time"],["phase d'action","action phase"],["phase de réveil","awaken phase"],["pas de phase de pioche","no draw phase"],
      ["jusqu'à la fin du tour, toute unité qui subit des dégâts meurt \\(les dégâts déjà subis ne comptent pas\\)","until end of turn, any unit that takes damage dies (damage already taken doesn't count)"],
      ["plus aucun dégât de sort ou d'effet ce tour-ci","no more spell or effect damage this turn"],["les buffs donnent \\+1 Might de plus à tes unités ce tour-ci","buffs give your units +1 more Might this turn"],
      ["l'unité doit changer d'emplacement","the unit must change location"],["l'unité à sacrifier n'est plus là, pas de bonus","the unit to sacrifice is gone, no bonus"],["la Might n'est pas transférée","the Might isn't transferred"],
      ["pas de pioche en puzzle","no draw in puzzles"],["pas de dégâts","no damage"],["pas de Sprite","no Sprite"],["interdit d'y jouer une unité","forbids playing a unit there"],["s'appliquera en premier","will apply first"],["après doublement","after doubling"],
      ["le sort la rate","the spell misses it"],["Le showdown sur","The showdown at"],["devient un combat","becomes a combat"],["Des unités des deux joueurs se font face sur","Units of both players face each other at"],["un combat s'y déclenche","a combat starts there"],["tu attaques","you attack"],
      ["est déplacé sur","is moved to"],["n'est pas jouée? \\(runes non recyclées\\)","isn't played (runes not recycled)"],["sans payer son coût","without paying its cost"],["est banni puis rejoué","is banished, then replayed"],["est banni","is banished"],
      ["jouée face cachée","played facedown"],["chaque joueur a gardé","each player kept"],["le reste est recyclé","the rest is recycled"],["n'est pas contré","isn't countered"],["Une carte cachée revient en main","A facedown card returns to hand"],["Un Sprite 3 Might prêt apparaît","A ready 3-Might Sprite appears"],
      ["élément\\(s\\) redressé\\(s\\)","item(s) readied"],["monte à","rises to"],["explose","explodes"],["nomme","names"],["passe à","becomes"],["réunis","together"],["gagne le tag","gains the tag"],["la Reflection reste une unité 0 Might","the Reflection stays a 0-Might unit"],
      ["des cartes de la défausse adverse sont recyclées","cards from the enemy trash are recycled"],["les unités de 2 Might ou moins retournent en main","units with 2 Might or less return to hand"],["sont bannies avec lui","are banished with it"],
      ["pourra être rejoué depuis ta défausse pour 1 rune à recycler ce tour-ci","can be replayed from your trash for 1 recycled rune this turn"],["est jouée sur","is played at"],["et étourdie","and stunned"],["et protégée","and protected"],
      ["une seule rune canalisée","only one rune channeled"],["subit −1 Might de plus","gets −1 more Might"],["dégâts sur","damage to"],["ni Tideturner ni","neither Tideturner nor"],["le contrôle de","control of"],["la carte","the card"],["la cible","the target"],["l'équipement a été joué sans payer son énergie","the gear was played without paying its energy"],
      ["ignore son coût en énergie","ignores its energy cost"],["énergie max","energy max"],["pourra être répété","can be repeated"],["est répété !","is repeated!"],["aucun équipement ne peut être payé maintenant","no gear can be paid for now"],
      ["le Gold donne aussi \\+1 énergie","Gold also gives +1 energy"],["le jeton entre prêt","the token enters ready"],["l'unité entre prête","the unit enters ready"],["la Légende et 3 unités s'épuisent, le sort coûte 2 énergie de moins","the Legend and 3 units exhaust, the spell costs 2 less energy"],
      ["la prochaine unité jouée ce tour-ci peut aller sur n'importe quel champ et sera buffée","the next unit played this turn can go to any battlefield and will be buffed"],["remplace le jeton","replaces the token"],["unités/équipements","units/gear"],
      ["a Assault égal à son Shield","has Assault equal to its Shield"],["ta zone de champion","your champion zone"],["la base adverse","the enemy base"],["la défausse adverse","the enemy trash"],["sa 2ᵉ carte cachée sur","their 2nd facedown card at"],
      ["pour cet équipement","for this gear"],["pour ta phase d'action","for your action phase"],["\\(défaussée\\)","(discarded)"],["\\(recyclée\\)","(recycled)"],["\\(sort\\)","(spell)"],["et la pioche","and draws it"],["l'adversaire révèle","the opponent reveals"],
      ["est bannie? puis rejouée?","is banished, then replayed"],["est bannie? au lieu de mourir","is banished instead of dying"],["est bannie?","is banished"],["sont bannies?","are banished"],
      ["est jouée? gratuitement","is played for free"],["est jouée?","is played"],["est déplacée? vers","is moved to"],["est déplacée? sur","is moved to"],["est détachée?","is detached"],
      ["est recyclée?","is recycled"],["est exécutée?","is executed"],["est épuisée?","is exhausted"],["sont doublés","are doubled"],["est répétée?","is repeated"],
      ["retourne dans la main de son propriétaire","returns to its owner's hand"],["retourne dans le deck de son propriétaire","returns to its owner's deck"],
      ["retourne dans ta zone de champion","returns to your champion zone"],["retourne dans la base","returns to base"],["retourne en main","returns to hand"],["retournent en main","return to hand"],
      ["revient en main","returns to hand"],["reviennent en jeu gratuitement","return to play for free"],["revient à son propriétaire","returns to its owner"],["rentre à la base","goes back to base"],
      ["passe définitivement sous ton contrôle et rentre dans ta base","permanently comes under your control and goes to your base"],["passe sous ton contrôle et est rappelée? dans ta base","comes under your control and is recalled to your base"],
      ["passe sous le contrôle","comes under the control"],["cesse d'exister","ceases to exist"],["quitte le jeu","leaves play"],
      ["ne peut pas bouger ce tour-ci","can't move this turn"],["ne peuvent bouger ce tour-ci","can't move this turn"],["ne peut pas aller à la base","can't go to base"],["ne peut pas être déplacée?","can't be moved"],
      ["ne peut plus être choisie?","can no longer be chosen"],["ne peut pas être payée?, elle est recyclée","can't be paid for, it's recycled"],["ne peut pas quitter","can't leave"],
      ["plus jouer de sort ce tour-ci","play spells this turn anymore"],["impossible de jouer un sort ce tour-ci","no spells can be played this turn"],
      ["toutes les unités ennemies se redressent","all enemy units ready"],["toutes les unités et tous les équipements retournent en main","all units and gear return to hand"],["toutes les autres unités meurent","all other units die"],
      ["tes unités se redressent et gagnent","your units ready and gain"],["tes unités se redressent","your units ready"],["tes unités arrivent prêtes ce tour-ci","your units enter ready this turn"],
      ["tes autres unités ici gagnent","your other units here gain"],["tes unités ici gagnent","your units here gain"],["tes deux unités ici gagnent","your two units here gain"],["tes unités sur","your units at"],["tes unités coûtent","your units cost"],["tes unités","your units"],
      ["ta prochaine unité ce tour-ci arrivera prête et buffée","your next unit this turn will enter ready and buffed"],["ta prochaine unité ce tour-ci arrive prête","your next unit this turn enters ready"],["ta prochaine unité ce tour-ci a","your next unit this turn has"],
      ["la prochaine unité jouée ce tour-ci","the next unit played this turn"],["ton prochain sort ce tour-ci","your next spell this turn"],["ton prochain sort","your next spell"],["ton prochain équipement","your next gear"],
      ["ta Légende se redresse","your Legend readies"],["la Légende adverse est épuisée","the enemy Legend is exhausted"],["la Légende se redresse","the Legend readies"],["ta main et ta défausse","your hand and your trash"],
      ["les unités ne se redressent pas pendant la phase de réveil","units don't ready during the awaken phase"],["se redressent","ready"],["se redresse","readies"],["s'épuisent","exhaust"],
      ["arrive prête? et buffée?","enters ready and buffed"],["arrive prête?","enters ready"],["entre prête? mais ne peut pas bouger ce tour-ci","enters ready but can't move this turn"],["entre prête?","enters ready"],
      ["arrive en jeu pour","enters play for"],["arrive sur","arrives at"],["arrive en base","arrives in base"],["arrive dans la base adverse","arrives in the enemy base"],["arrive","arrives"],
      ["rejoint l'attaque","joins the attack"],["rejoint la défense sur","joins the defense at"],["meurt à sa place","dies in its place"],["meurt","dies"],["achève","finishes off"],["exécute","executes"],
      ["dégâts des sorts empêchés","spell damage prevented"],["dégât\\(s\\) empêché\\(s\\)","damage prevented"],["dégâts empêchés","damage prevented"],["dégâts en excès ou plus","or more excess damage"],
      ["dégâts à toutes les unités de son champ de bataille","damage to all units at its battlefield"],["dégâts à chacune de tes unités","damage to each of your units"],["dégât bonus","bonus damage"],["dégâts","damage"],["dégât","damage"],
      ["rune\\(s\\) recyclée\\(s\\)","recycled rune(s)"],["runes recyclées de n'importe quelle couleur","recycled runes of any color"],["carte\\(s\\) recyclée\\(s\\)","card(s) recycled"],["canalisée\\(s\\) épuisée\\(s\\)","channeled exhausted"],
      ["la carte du dessus","the top card"],["la carte est recyclée","the card is recycled"],["bonne réponse","right answer"],["mauvaise réponse","wrong answer"],
      ["énergie de moins","less energy"],["énergie de plus","more energy"],["énergie","energy"],["point de plus","more point"],["points","points"],
      ["la cible n'est plus valide","the target is no longer valid"],["la cible n'est plus sur un champ de bataille","the target is no longer on a battlefield"],["la cible n'est plus là","the target is gone"],
      ["sans effet","no effect"],["rien ne se passe","nothing happens"],["le déclencheur ne fait rien","the trigger does nothing"],["aucune autre unité alliée","no other friendly unit"],["n'a pas de cible","has no target"],
      ["au lieu du malus","instead of the penalty"],["au lieu d'être étourdie?","instead of being stunned"],["au lieu de retourner en main","instead of returning to hand"],["au lieu de marquer","instead of scoring"],
      ["copie l'effet d'attaque","copies the attack effect"],["copie l'effet de défense","copies the defense effect"],["copie l'effet de conquête","copies the conquer effect"],["copie l'effet de tenue","copies the hold effect"],
      ["copie l'effet de déplacement","copies the move effect"],["copie le Deathknell","copies the Deathknell"],["devient une copie de","becomes a copy of"],["redevient un équipement","becomes gear again"],
      ["double sa Might","doubles its Might"],["voit sa Might doublée ce tour-ci","has its Might doubled this turn"],["a une Might de base de","has a base Might of"],["Might de base","base Might"],
      ["échangent de place","swap places"],["échange de place avec","swaps places with"],["dépense son buff","spends its buff"],["est déjà buffée?","is already buffed"],
      ["est étourdie?","is stunned"],["étourdit","stuns"],["étourdie?","stunned"],["soigne","heals"],["sauve","saves"],["soignée?, épuisée? et rappelée?","healed, exhausted and recalled"],["soignée?","healed"],["rappelée?","recalled"],
      ["victoire !","victory!"],["victoire par abandon","win by forfeit"],["match nul","draw"],["Tour rejoué : retour au début de ton tour \\(cette partie ne compte plus dans tes statistiques\\)","Turn replayed: back to the start of your turn (this game no longer counts in your stats)"],
      ["Partie reprise","Game resumed"],["Tu abandonnes la partie","You concede the game"],["Ton ami abandonne la partie","Your friend concedes the game"],["Ton ami ne revient pas","Your friend isn't coming back"],["La partie se termine sur une égalité","The game ends in a draw"],
      ["Partie chronométrée","Timed game"],["Temps écoulé !","Time's up!"],["tours supplémentaires","extra turns"],["un tour supplémentaire","an extra turn"],
      ["unités redressées et buffées","units readied and buffed"],["chaque joueur défausse sa main et pioche","each player discards their hand and draws"],["chaque joueur","each player"],
      ["jusqu'à la fin du tour","until end of turn"],["ce tour-ci","this turn"],["ce combat","this combat"],["pour ce combat","for this combat"],["en fin de tour","at end of turn"],["à la fin du tour","at end of turn"],
      ["depuis la défausse adverse","from the enemy trash"],["depuis la défausse","from the trash"],["depuis ta défausse","from your trash"],["de ta défausse","from your trash"],["de la défausse adverse","from the enemy trash"],["de la défausse","from the trash"],
      ["à la défausse","to the trash"],["défausse","trash"],["la Légende","the Legend"],["ta Légende","your Legend"],["Légende","Legend"],["sa main","their hand"],["ta main","your hand"],["en main","in hand"],
      ["carte face cachée ici","facedown card here"],["carte cachée","facedown card"],["face cachée","facedown"],["deck de runes vide","rune deck empty"],["tes","your"],["ton","your"],["ta","your"],
      ["unités","units"],["unité","unit"],["cartes","cards"],["carte","card"],["équipements","gear"],["équipement","gear"],["jetons","tokens"],["jeton","token"],["prêts","ready"],["prête?s?","ready"],["épuisée?s?","exhausted"],
      ["gagnent","gain"],["gagne","gains"],["perd","loses"],["subit","takes"],["inflige","deals"],["frappe","strikes"],["s'y installe","settles there"],["révèle","reveals"],["révélés","revealed"],["recyclée?s?","recycled"],["bannie?s?","banished"],
      ["ici","here"],["de plus","more"],["de moins","less"],["au lieu de","instead of"],["seule?ment","only"],["toutes les","all"],["tous les","all"],["une seule","only one"],["le champ","the battlefield"],["apparaît","appears"],["sur le","on the"],
      ["puis","then"],["mais","but"],["avec","with"],["sans","without"],["pour","for"],["sur","at"],["dans","in"],["vers","to"],["et","and"],["ou","or"],["de","of"],["la","the"],["le","the"],["les","the"],["un","a"],["une","a"],["des","some"],["du","of the"],["à","to"],
      ["\\(à toi\\)","(yours)"],["\\(adverse\\)","(enemy)"],["utilisée","used"],["Calme","Calm"],["Corps","Body"],["Furie","Fury"],["Esprit","Mind"],["Ordre","Order"],["victoire","victory"],["abandon","forfeit"]
    ].sort((x,y)=>y[0].length-x[0].length).map(([a,b])=>[new RegExp("(^|[\\s(«'’])"+a+"(?=$|[\\s.,;:!)»])","g"),b]);
    S.cache=new Map();
  }
  const tr1=s=>{
    for(const [re,fn] of S.rules){ const m=s.match(re); if(m){ const r=fn(...m); if(r!=null) return r; } }
    return null;
  };
  const low=r=>/^(The opponent|You|Your|The enemy)\b/.test(r)?r.charAt(0).toLowerCase()+r.slice(1):r;
  const tr=s=>{
    let r=tr1(s); if(r!=null) return r;
    const i=s.indexOf(" : ");
    if(i>0){
      let p=s.slice(0,i), rest=s.slice(i+3);
      for(const [re,fn] of S.pre){ const m=p.match(re); if(m){ p=fn(...m); break; } }
      let q=tr1(rest);
      if(q==null){ const cap=rest.charAt(0).toUpperCase()+rest.slice(1); q=tr1(cap); }
      if(q==null && rest.indexOf(" : ")>0) q=tr(rest);
      if(q!=null) return `${phr(p)}: ${low(q)}`;
    }
    return null;
  };
  // secours : préfixe traduit, sujet + verbe, puis expressions courantes
  const fb=s=>{
    let p="",rest=s; const i=s.indexOf(" : ");
    if(i>0){ p=s.slice(0,i); rest=s.slice(i+3); for(const [re,fn] of S.pre){ const m=p.match(re); if(m){ p=fn(...m); break; } } p=phr(p)+": "; }
    let r=rest.replace(/(^|\s)(tu|l'adversaire) (\S+)/gi,(m,a,sub,v)=>S.VERB[v]?a+S.SV(sub,v,a!==""||p!==""):m);
    r=r.replace(/\s!/g,"!").replace(/\s:\s/g,": ");
    r=phr(r);
    return r===rest&&!p?null:p+r;
  };
  // expressions courantes, sans toucher aux noms de cartes (masqués le temps du passage)
  const phr=s=>{
    if(!/[a-zàâçéèêëîïôûù]/i.test(s)) return s;
    if(S.nameRx===undefined){
      try{ const ns=new Set();
        if(typeof C!=="undefined") Object.values(C).forEach(c=>c&&c.name&&ns.add(c.name));
        if(typeof LEGS!=="undefined") Object.values(LEGS).forEach(l=>l&&l.name&&ns.add(l.name));
        if(typeof BFS!=="undefined") Object.values(BFS).forEach(b=>b&&b.name&&ns.add(b.name));
        const arr=[...ns].filter(n=>n.length>1).sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
        S.nameRx=arr.length?new RegExp(arr.join("|"),"g"):null; }catch(e){ S.nameRx=null; }
    }
    const keep=[]; let r=S.nameRx?s.replace(S.nameRx,m=>{keep.push(m);return "\u0001"+(keep.length-1)+"\u0002";}):s;
    for(const [re,b] of S.phr) r=r.replace(re,(m,a)=>a+b);
    return r.replace(/\u0001(\d+)\u0002/g,(m,i)=>keep[+i]);
  };
  if(src==null) return src;
  // mode « secours » pour les fenêtres de partie (appelé par legacy/i18n.js)
  if(arguments[1]==="fb"){ const s=String(src); let r=tr(s)||fb(s); if(r!=null&&/[àâçéèêîôû]|(?:le|la|les|des|du|une|tes|ton|ta|sa|son|est|sur|dans|pour|avec|au|aux|ce|de|à)/.test(r)) r=phr(r); return r==null?null:r.replace(/\bLégende\b/g,"Legend").replace(/ et /g," and "); }
  const str=String(src);
  if(S.cache.has(str)) return S.cache.get(str);
  // texte avant la première balise (ex. lien « ruling » ajouté en fin de ligne)
  const k=str.indexOf("<");
  const head=k>=0?str.slice(0,k):str, tail=k>=0?str.slice(k):"";
  const sp=head.match(/\s*$/)[0], core=head.slice(0,head.length-sp.length);
  let out=str;
  if(core){
    let t=null;
    if(typeof I18N_EN!=="undefined"&&Object.prototype.hasOwnProperty.call(I18N_EN,core)) t=I18N_EN[core];
    if(t==null) t=tr(core);
    if(t==null&&typeof trEN==="function"){ const u=trEN(core); if(u!==core) t=u; }
    if(t==null) t=fb(core);
    else if(/[àâçéèêîôû]|\b(?:le|la|les|des|du|un|une|tes|ton|ta|sa|son|ses|est|sont|sur|dans|pour|avec|au|aux|et|ou|ce|de|à)\b/.test(t)) t=phr(t);
    if(t!=null) t=t.replace(/ · Légende (.+?) utilisée/g," · Legend $1 used").replace(/ \(défausse\) —/," (trash) —").replace(/\bLégende\b/g,"Legend").replace(/ et /g," and ");
    if(t!=null) out=t+sp+tail.replace(/title="Voir le ruling sur RiftJudge"/,'title="See the ruling on RiftJudge"');
  }
  if(S.cache.size>4000) S.cache.clear();
  S.cache.set(str,out);
  return out;
}
