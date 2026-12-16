// =====================================================================
// Mentions légales, confidentialité, propriété intellectuelle et crédits.
// Ouverture : tout élément [data-legal] (pied de l'accueil, Options) ou l'adresse #mentions-legales.
// Texte établi d'après ce que le site fait réellement : aucune donnée envoyée à un serveur du site,
// tout est rangé dans le navigateur ; le jeu en ligne passe par des relais publics (MQTT, PeerJS).
// =====================================================================
(function(){
  const HOST="Cloudflare, Inc. — 101 Townsend St, San Francisco, CA 94107, États-Unis — cloudflare.com";
  const TABS=[
    ["regles","Règles et sources",`
<h4>Sur quoi on se base</h4>
<p>Le simulateur applique les <b>règles officielles de Riftbound</b> (Core Rules publiées par Riot Games), en partie 1 contre 1 : deux champs de bataille, victoire à 8 points.</p>
<p>Quand une interaction entre cartes n'est pas claire dans les règles, on suit les <b>décisions d'arbitrage publiées sur RiftJudge</b>. On n'invente pas de règle : si ni les règles officielles ni RiftJudge ne tranchent, la carte est appliquée telle qu'elle est écrite.</p>
<h4>Les cartes</h4>
<p>Les cartes des extensions sorties sont programmées une par une, avec leur texte officiel. Les <b>cartes bannies</b> en tournoi ne sont pas proposées.</p>
<p>Les decks des Légendes reprennent des listes de tournois récents (source : Riftdecks).</p>
<h4>Ce qui est simplifié</h4>
<ul>
<li>Chaque sort se résout dès qu'il est joué. Les réactions se jouent dans les fenêtres de combat et de showdown ; le panneau « Chaîne » montre dans l'ordre ce que chacun a joué.</li>
<li>Le bot est un adversaire d'entraînement : il suit des priorités de jeu, il ne réfléchit pas comme un joueur de tournoi.</li>
</ul>
<h4>Tu vois une différence avec les règles officielles ?</h4>
<p>Dis-le nous : <button type="button" class="btn small" data-retour="regle">Signaler une règle mal appliquée</button></p>
<p class="sum">En cas de doute, ce sont toujours les règles officielles et les arbitres qui font foi.</p>`],
    ["edit","Mentions légales",`
<h4>Éditeur</h4>
<p>Riftbound Entraînement est un site personnel, gratuit et sans publicité, édité par un particulier à titre non professionnel.
Conformément à l'article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), l'éditeur non professionnel peut ne pas publier son identité : elle est connue de l'hébergeur.</p>
<h4>Hébergeur</h4>
<p>${HOST}</p>
<h4>Responsabilité</h4>
<p>Le simulateur est un outil d'entraînement. Il peut contenir des erreurs d'application des règles ou d'effets de cartes : en cas de doute, ce sont les règles officielles de Riftbound et les décisions des arbitres qui font foi.</p>`],
    ["data","Confidentialité",`
<h4>Pas de compte</h4>
<p>Le site ne demande ni e-mail ni mot de passe, et ne te demande de créer aucun compte. Il n'utilise pas de cookies, pas de statistiques de visite et pas de publicité.</p>
<h4>Ce qui est gardé dans ton navigateur</h4>
<p>Ton pseudo, ton avatar, ton code ami, ta liste d'amis, tes decks, ton historique de parties, ta progression (tutoriels, puzzles) et tes réglages sont rangés uniquement dans ton navigateur (stockage local). Ils ne sont pas envoyés au site.</p>
<p>Tu peux tout effacer à tout moment : <b>Options → Effacer toutes mes données</b>, ou en vidant les données du site dans ton navigateur.</p>
<h4>Quand tu joues en ligne ou avec des amis</h4>
<p>Pour relier deux joueurs, le site passe par des services publics de mise en relation : les relais MQTT de HiveMQ et d'EMQX, et le service PeerJS. Ce qui y transite : ton pseudo, ton avatar, ton code ami, ton statut (en ligne, en partie) et les actions de la partie. Ces messages ne sont pas conservés par le site.
Ces services, comme tout serveur, voient ton adresse IP le temps de la connexion. Si tu ne joues pas en ligne, rien de tout ça n'est envoyé.</p>
<h4>Contenus chargés depuis d'autres sites</h4>
<p>Les images des cartes viennent du serveur d'images de Riot Games (et, pour quelques jetons, du wiki League of Legends), les polices de caractères de Google Fonts et certaines bibliothèques de unpkg.com. Pour les afficher, ton navigateur contacte ces sites, qui voient donc ton adresse IP.</p>
<h4>Quand tu signales un bug</h4>
<p>Quand tu cliques sur « Envoyer » dans « Signaler », ton message, le contact que tu choisis de donner (facultatif) et, si tu le laisses coché, l'état de la partie (tour, cartes sur le plateau, journal), ainsi que l'image que tu ajoutes éventuellement, nous sont transmis par e-mail à riftboundtraining@gmail.com, via le service FormSubmit (formsubmit.co). Ils servent uniquement à corriger le problème et à te répondre.</p>
<h4>Tes droits</h4>
<p>En dehors des retours que tu nous envoies, le site ne détient aucune donnée sur toi : tout est dans ton navigateur et sous ton contrôle. Pour faire effacer un e-mail envoyé, écris à riftboundtraining@gmail.com. Pour une question sur les services cités ci-dessus, adresse-toi à eux directement. Tu peux aussi saisir la CNIL (cnil.fr).</p>`],
    ["ip","Propriété intellectuelle",`
<h4>Riftbound et Riot Games</h4>
<p>Riftbound Entraînement n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participe officiellement à la production ou à la gestion des propriétés de Riot Games. Riot Games et toutes les propriétés associées sont des marques commerciales ou des marques déposées de Riot Games, Inc.</p>
<p class="en">Riftbound Entraînement isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
<p>Les noms, textes et illustrations des cartes appartiennent à Riot Games et à leurs auteurs. Ils sont utilisés ici dans le cadre d'un projet de fan gratuit, sans aucune vente.</p>
<h4>Le reste du site</h4>
<p>Le code du simulateur, les tutoriels, les explications et la mise en page ont été écrits pour ce site.</p>`],
    ["cred","Crédits",`
<h4>Sources</h4>
<ul>
<li><b>Règles officielles de Riftbound</b> (Core Rules, Riot Games).</li>
<li><b>RiftJudge</b> (app.riftjudge.com) : décisions d'arbitrage sur les interactions de cartes.</li>
<li><b>Riftdecks</b> (riftdecks.com) : listes de decks de tournoi reprises dans les decks proposés.</li>
<li><b>Wiki League of Legends</b> : images de certains jetons.</li>
</ul>
<h4>Outils</h4>
<p>PeerJS et MQTT.js pour le jeu en ligne, FormSubmit pour l'envoi des retours, Google Fonts pour les polices.</p>`]
  ];
  // Version anglaise (site en anglais). Les mentions légales restent soumises au droit français.
  const HOST_EN="Cloudflare, Inc. — 101 Townsend St, San Francisco, CA 94107, USA — cloudflare.com";
  const TABS_EN=[
    ["regles","Rules and sources",`
<h4>What we rely on</h4>
<p>The simulator follows the <b>official Riftbound rules</b> (Core Rules published by Riot Games), for 1v1 games: two battlefields, first to 8 points wins.</p>
<p>When an interaction between cards isn't clear in the rules, we follow the <b>judge rulings published on RiftJudge</b>. We don't make up rules: if neither the official rules nor RiftJudge settle it, the card is applied as written.</p>
<h4>The cards</h4>
<p>Cards from the released sets are programmed one by one, with their official text. Cards <b>banned</b> in tournament play are not offered.</p>
<p>The Legend decks use lists from recent tournaments (source: Riftdecks).</p>
<h4>What is simplified</h4>
<ul>
<li>Each spell resolves as soon as it is played. Reactions are played in combat and showdown windows; the "Chain" panel shows, in order, what each player played.</li>
<li>The bot is a practice opponent: it follows game priorities, it doesn't think like a tournament player.</li>
</ul>
<h4>Spotted a difference with the official rules?</h4>
<p>Let us know: <button type="button" class="btn small" data-retour="regle">Report a misapplied rule</button></p>
<p class="sum">When in doubt, the official rules and judges always have the final word.</p>`],
    ["edit","Legal notice",`
<h4>Publisher</h4>
<p>Riftbound Training is a personal website, free and ad-free, published by a private individual on a non-professional basis.
Under article 6, III, 2 of French law no. 2004-575 of 21 June 2004 (LCEN), a non-professional publisher may keep their identity private: it is known to the host.</p>
<h4>Host</h4>
<p>${HOST_EN}</p>
<h4>Liability</h4>
<p>The simulator is a practice tool. It may contain mistakes in how rules or card effects are applied: when in doubt, the official Riftbound rules and judge rulings have the final word.</p>`],
    ["data","Privacy",`
<h4>No account</h4>
<p>The site never asks for an email or password, and you don't need to create an account. It uses no cookies, no visitor analytics and no advertising.</p>
<h4>What is kept in your browser</h4>
<p>Your username, avatar, friend code, friend list, decks, game history, progress (tutorials, puzzles) and settings are stored only in your browser (local storage). They are not sent to the site.</p>
<p>You can delete everything at any time: <b>Options → Delete all my data</b>, or by clearing this site's data in your browser.</p>
<h4>When you play online or with friends</h4>
<p>To connect two players, the site uses public matchmaking services: the HiveMQ and EMQX MQTT relays and the PeerJS service. What goes through them: your username, avatar, friend code, status (online, in a game) and the game actions. These messages are not stored by the site.
Like any server, these services see your IP address while you are connected. If you don't play online, none of this is sent.</p>
<h4>Content loaded from other sites</h4>
<p>Card images come from Riot Games' image server (and, for a few tokens, the League of Legends wiki), fonts from Google Fonts and some libraries from unpkg.com. To display them, your browser contacts these sites, which therefore see your IP address.</p>
<h4>When you report a bug</h4>
<p>When you click "Send" in "Report", your message, the contact you choose to give (optional), the game state if you leave it ticked (turn, cards on the board, log) and any image you add are sent to us by email at riftboundtraining@gmail.com, through the FormSubmit service (formsubmit.co). They are only used to fix the problem and reply to you.</p>
<h4>Your rights</h4>
<p>Apart from the reports you send us, the site holds no data about you: everything is in your browser and under your control. To have a report you sent deleted, write to riftboundtraining@gmail.com. For questions about the services above, contact them directly. You can also contact the CNIL, the French data protection authority (cnil.fr).</p>`],
    ["ip","Intellectual property",`
<h4>Riftbound and Riot Games</h4>
<p>Riftbound Training isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
<p>Card names, texts and artwork belong to Riot Games and their creators. They are used here as part of a free fan project, with nothing for sale.</p>
<h4>The rest of the site</h4>
<p>The simulator code, tutorials, explanations and layout were written for this site.</p>`],
    ["cred","Credits",`
<h4>Sources</h4>
<ul>
<li><b>Official Riftbound rules</b> (Core Rules, Riot Games).</li>
<li><b>RiftJudge</b> (app.riftjudge.com): judge rulings on card interactions.</li>
<li><b>Riftdecks</b> (riftdecks.com): tournament decklists used for the offered decks.</li>
<li><b>League of Legends wiki</b>: images of some tokens.</li>
</ul>
<h4>Tools</h4>
<p>PeerJS and MQTT.js for online play, FormSubmit for bug reports, Google Fonts for fonts.</p>`]
  ];
  const EN=typeof isEN==="function"&&isEN();
  const T=EN?TABS_EN:TABS;

  function open(tab){
    if(typeof openModal!=="function") return;
    let cur=T.some(t=>t[0]===tab)?tab:"regles";
    const draw=()=>{
      openModal(`<div class="rblegal" data-noi18n><h3>${EN?"About this site":"À propos du site"}</h3>
<nav role="tablist">${T.map(([k,l])=>`<button type="button" role="tab" class="btn small ${k===cur?"primary":""}" aria-selected="${k===cur}" data-lgtab="${k}">${l}</button>`).join("")}</nav>
<div class="lgbody" role="tabpanel">${T.find(t=>t[0]===cur)[2]}</div>
<p class="lgfoot">${EN?"Last updated: 10 December 2026.":"Dernière mise à jour : 10 décembre 2026."}</p>
<div class="hrow"><button class="btn primary" id="lgclose" type="button">${EN?"Close":"Fermer"}</button></div></div>`);
      document.querySelectorAll("[data-lgtab]").forEach(b=>b.onclick=()=>{cur=b.dataset.lgtab;draw();});
      const c=document.getElementById("lgclose"); if(c) c.onclick=()=>{closeModal(); if(/^#(mentions|a-propos)/.test(location.hash)) history.replaceState(null,"",location.pathname+location.search);};
    };
    draw();
  }
  window.openLegal=open;

  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-legal]"); if(!a) return; e.preventDefault(); open(a.dataset.legal);});
  const fromHash=()=>{const m=location.hash.match(/^#(?:mentions-legales|a-propos)(?:-(regles|edit|data|ip|cred))?$/); if(m) setTimeout(()=>open(m[1]),300);};
  addEventListener("hashchange",fromHash);
  if(document.readyState==="complete") fromHash(); else addEventListener("load",fromHash);

  const st=document.createElement("style");
  st.textContent=`
.rblegal{max-width:680px}
.rblegal h3{margin:0 0 10px}
.rblegal nav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.rblegal .lgbody{max-height:min(60vh,520px);overflow:auto;padding-right:6px;line-height:1.5;font-size:14px}
.rblegal h4{margin:14px 0 4px;color:var(--gold,#e2b75a);font-size:14px}
.rblegal h4:first-child{margin-top:0}
.rblegal p,.rblegal ul{margin:0 0 8px}
.rblegal .en{font-size:12.5px;color:#a9a6b5;font-style:italic}
.rblegal .lgfoot{font-size:12px;color:#8d8a99;margin:10px 0}
.hfoot a[data-legal],.hpanel a[data-legal],.hfoot a[data-retour]{color:inherit;text-decoration:underline;text-underline-offset:2px}
`;
  document.head.appendChild(st);
})();
