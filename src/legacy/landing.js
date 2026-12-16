// Présentation du site (texte lisible par les moteurs de recherche, écrit dans index.html : section #landing).
// Elle est rangée en bas de l'onglet « Jouer » de l'accueil ; ailleurs (partie, autres onglets) elle est retirée.
// En anglais, le texte est remplacé au chargement (changer de langue recharge la page).
(function(){
  const L=document.getElementById("landing");
  if(!L||typeof drawHome!=="function") return;
  if(typeof isEN==="function"&&isEN()){
    L.querySelector(".lwrap").innerHTML=`
  <h2 id="landing-h">Riftbound Training — Free Riftbound simulator and practice tool</h2>
  <p class="llead">Learn the Riftbound trading card game and practice whenever you want: games against the bot, lessons, puzzles, sealed mode and replays. Free, no sign-up needed.</p>
  <button class="btn primary lcta" type="button">Play now, no sign-up</button>
  <div class="lgrid">
   <article><h3>Play against the bot</h3><p>Face a bot with several difficulty levels and more than 50 ready-to-play decks, in single games or best-of-three. The official rules are applied automatically.</p></article>
   <article><h3>Learn to play</h3><p>Guided lessons explain the rules step by step: runes, units, battlefields, combat and points. Perfect for beginners.</p></article>
   <article><h3>Tactical puzzles</h3><p>Game situations to solve in one turn, to get better at combat math and action order.</p></article>
   <article><h3>Sealed mode</h3><p>Open virtual boosters, build a deck from your pulls and play it right away.</p></article>
   <article><h3>Deck builder</h3><p>Build and save your decks, or import a list copied from Piltover Archive or RiftAtlas.</p></article>
   <article><h3>Replays and sandbox</h3><p>Watch a game again move by move to understand your mistakes, or test your combos freely by playing both sides.</p></article>
  </div>
  <h3 class="lfaqh">FAQ</h3>
  <div class="lfaq">
   <details><summary>Is Riftbound Training free?</summary><p>Yes, the whole site is free.</p></details>
   <details><summary>Do I need an account?</summary><p>No. You pick a nickname and your progress is kept in your browser. You can export it to use it on another device.</p></details>
   <details><summary>Is this an official Riot Games site?</summary><p>No, it is a fan project, not endorsed by Riot Games. It follows the official rules published by Riot (Core Rules).</p></details>
   <details><summary>Can I play on mobile?</summary><p>Yes, the site works on phones and tablets and can be installed like an app.</p></details>
   <details><summary>How do I play with a friend?</summary><p>On the home screen, choose “With a friend”: you create a game and send the link to your friend.</p></details>
   <details><summary>How do I import a Piltover Archive deck?</summary><p>Copy your list on Piltover Archive (or RiftAtlas), then in “My decks”, choose “Import a list” and paste it.</p></details>
  </div>
  <p class="lfoot">Riftbound Training isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>`;
  }
  // L'accueil peut déjà être affiché quand ce fichier se charge : on range le texte tout de suite, puis à chaque dessin de l'accueil
  const place=()=>{const w=document.querySelector("#home .hwrap"); if(w&&HOME_TAB==="play") w.appendChild(L); else L.remove();};
  place();
  L.addEventListener("click",e=>{
    if(!e.target.closest(".lcta")) return;
    const h=document.getElementById("home"); if(h) h.scrollTo({top:0,behavior:"smooth"});
  });
  VIEW.layer("drawHome",{id:"landing:place",order:95,file:"legacy/landing.js",note:"présentation du site sous l'onglet « Jouer »"},_dhL=>function(){
    const r=_dhL.apply(this,arguments);
    try{ place(); }catch(e){}
    return r;
  });
})();
