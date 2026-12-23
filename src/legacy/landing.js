// Présentation du site (texte lisible par les moteurs de recherche, écrit dans index.html : section #landing).
// Elle est repliée (« À propos du site ») juste au-dessus du pied de page de l'onglet « Jouer » ; ailleurs (partie, autres onglets) elle est retirée.
// En anglais, le texte est remplacé au chargement (changer de langue recharge la page).
(function(){
  const L=document.getElementById("landing");
  if(!L||typeof drawHome!=="function") return;
  if(typeof isEN==="function"&&isEN()){
    L.querySelector(".lwrap").innerHTML=`
  <summary>About the site · FAQ</summary>
  <div class="lbody">
  <h2 id="landing-h">Riftbound Training, the free simulator to practice Riftbound</h2>
  <p class="llead">Learn the Riftbound trading card game and practice whenever you want: games against the bot, lessons, puzzles, sealed mode and replays. Free, no sign-up needed.</p>
  <div class="lgrid">
   <article><h3>Play against the bot</h3><p>Face a bot with several difficulty levels and more than 50 ready-to-play decks, in single games or best-of-three. The official rules are applied automatically.</p></article>
   <article><h3>Learn to play</h3><p>Guided lessons explain the rules step by step: runes, units, battlefields, combat and points. Perfect for beginners.</p></article>
   <article><h3>Tactical puzzles</h3><p>Game situations to solve in one turn, to get better at combat math and action order.</p></article>
   <article><h3>Sealed mode</h3><p>Open virtual boosters, build a deck from your pulls and play it right away.</p></article>
   <article><h3>Deck builder</h3><p>Build and save your decks, or import a list copied from Piltover Archive or RiftAtlas.</p></article>
   <article><h3>Replays and sandbox</h3><p>Watch a game again move by move to understand your mistakes, or test your combos freely by playing both sides.</p></article>
  </div>
  <p class="llinks">Guides (in French) : <a href="/simulateur-riftbound/">Simulator</a> · <a href="/apprendre-riftbound/">Learn to play</a> · <a href="/puzzles-riftbound/">Puzzles</a> · <a href="/mode-scelle-riftbound/">Sealed</a> · <a href="/deck-builder-riftbound/">Deck builder</a> · <a href="/decks-riftbound/">Best decks</a></p>
  <h3 class="lfaqh">FAQ</h3>
  <div class="lfaq">
   <details><summary>Is Riftbound Training free?</summary><p>Yes, the whole site is free.</p></details>
   <details><summary>Do I need an account?</summary><p>No. You pick a nickname and your progress is kept in your browser. You can export it to use it on another device.</p></details>
   <details><summary>Is this an official Riot Games site?</summary><p>No, it is a fan project, not endorsed by Riot Games. It follows the official rules published by Riot (Core Rules).</p></details>
   <details><summary>Can I play on mobile?</summary><p>Yes, the site works on phones and tablets and can be installed like an app.</p></details>
   <details><summary>How do I play with a friend?</summary><p>On the home screen, choose “With a friend”: you create a game and send the link to your friend.</p></details>
   <details><summary>How do I import a Piltover Archive deck?</summary><p>Copy your list on Piltover Archive (or RiftAtlas), then in “My decks”, choose “Import a list” and paste it.</p></details>
  </div>
  </div>`;
  }
  // L'accueil peut déjà être affiché quand ce fichier se charge : on range le texte tout de suite, puis à chaque dessin de l'accueil
  const place=()=>{const w=document.querySelector("#home .hwrap"); if(!(w&&HOME_TAB==="play")){L.remove();return;} const f=w.querySelector(".hfoot"); if(f) f.before(L); else w.appendChild(L);};
  place();
  VIEW.layer("drawHome",{id:"landing:place",order:95,file:"legacy/landing.js",note:"présentation du site sous l'onglet « Jouer »"},_dhL=>function(){
    const r=_dhL.apply(this,arguments);
    try{ place(); }catch(e){}
    return r;
  });
})();
// Dernier fichier chargé : l'accueil, affiché pendant le chargement, est redessiné une fois complet (sinon les illustrations des modes
// et le nombre de leçons n'arrivaient qu'au premier clic). Classe « show » et pas « display » : sur téléphone, la fenêtre de bienvenue cache l'accueil ouvert dessous.
try{const h=$("home");if(h&&h.classList.contains("show"))drawHome();}catch(e){}
