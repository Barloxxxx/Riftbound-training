// ===== Rulings cités dans le journal =====
// Quand une ligne du journal correspond à un ruling appliqué, on ajoute un lien « ruling » vers RiftJudge.
const RULING_REFS=[
  [/ne peut pas aller à la base \(Minotaur Reckoner\)/,"https://app.riftjudge.com/questions/11984"],
  [/^Beast Below : aucune autre unité alliée/,"https://app.riftjudge.com/questions/9889"],
  [/voit sa Might doublée ce tour-ci/,"https://app.riftjudge.com/rules/core/376.3.b"],
  [/^Divine Judgment : chaque joueur a gardé/,"https://app.riftjudge.com/rulings/5977/does-divine-judgment-force-you-to-choose-your-opponents-unitsgear-if-you-dont-ha"],
  [/^Death from Below : la cible n'est plus/,"https://app.riftjudge.com/questions/10865"],
  [/\(Twilight Shroud\), le sort la rate/,"https://app.riftjudge.com/questions/11926"],
  [/^Ahri, Confident \+1 Might/,"https://app.riftjudge.com/questions/12945"],
  [/s'appliquera en premier\.$|Ki Barrier : .*\(après doublement\)/,"https://app.riftjudge.com/questions/11748"],
  [/^Showdown sur .*Action ou Réaction\.$/,"https://app.riftjudge.com/questions/11830"],
  [/^Diana, Lunari révèle/,"https://app.riftjudge.com/questions/10430"],
  [/^Azir, Ascendant échange .*même endroit/,"https://app.riftjudge.com/questions/7548"],
  [/^Meditation : .*\(coût additionnel\)/,"https://app.riftjudge.com/questions?page=106"],
];
(function(){VIEW.layer("log",{id:"journal-rulings:17",order:20,file:"legacy/journal-rulings.js",note:""},_log=>function(t,w,g){let r=_log.apply(this,arguments);try{if(typeof t==="string"&&G&&G.log&&G.log[0]&&G.log[0].t===t){const m=RULING_REFS.find(([re])=>re.test(t));
  if(m)G.log[0].t=t+` <a class="rjr" href="${m[1]}" target="_blank" rel="noopener" title="Voir le ruling sur RiftJudge">ruling</a>`;}}catch(e){}return r;});
  try{const st=document.createElement("style");st.textContent="#log a.rjr{font-size:.78em;margin-left:.35em;color:var(--gold,#d8b25a);text-decoration:underline dotted}";document.head.appendChild(st);}catch(e){}})();
