// Pages de contenu statiques (lisibles par les moteurs de recherche), fabriquées au build sans navigateur :
// une page par fonctionnalité, un index des decks et une page par deck méta (une par Légende) (src/data/pages_decks.json,
// produit par tools/export-pages-data.mjs). renderPages() renvoie [{path, url, html}] ; build.mjs les écrit et
// les ajoute au sitemap.
import fs from "node:fs";
import path from "node:path";

const SITE = "https://riftboundtraining.com";
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const slug = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const FEATURES = [
  {
    url: "/simulateur-riftbound/", nav: "Simulateur",
    title: "Simulateur Riftbound gratuit : joue contre le bot en ligne",
    desc: "Joue à Riftbound gratuitement dans ton navigateur : parties contre un bot à plusieurs niveaux, BO3 avec sideboard, parties en ligne et avec un ami. Sans inscription.",
    h1: "Simulateur Riftbound : joue contre le bot, gratuitement",
    lead: "Riftbound Training te permet de jouer au jeu de cartes Riftbound directement dans ton navigateur, sur ordinateur comme sur téléphone, sans compte et sans rien installer.",
    sections: [
      ["Contre le bot", "Choisis ton deck et celui de l'adversaire parmi plus de 50 decks prêts à jouer (un par Légende), tes decks perso ou un tirage aléatoire. Le bot existe en plusieurs niveaux de difficulté, du plus accessible au plus exigeant."],
      ["Partie simple ou BO3", "Joue une partie simple ou un BO3 avec sideboard, comme en tournoi. Le format de base suit les règles officielles : deux champs de bataille, victoire à 8 points."],
      ["En ligne et avec un ami", "« Partie en ligne » te trouve un adversaire au hasard parmi les joueurs connectés. « Avec un ami » crée une partie privée : tu envoies le lien, ton ami te rejoint."],
      ["Les règles appliquées pour toi", "Le simulateur applique les règles officielles de Riftbound (Core Rules publiées par Riot Games) : coûts, runes, combats, points. Un coach donne des conseils pendant la partie et le journal explique chaque action."],
    ],
  },
  {
    url: "/apprendre-riftbound/", nav: "Apprendre",
    title: "Apprendre à jouer à Riftbound : leçons et règles animées",
    desc: "Apprends les règles de Riftbound pas à pas : leçons guidées, règles en animation, premier tour, runes, unités, champs de bataille et combats. Gratuit, en français.",
    h1: "Apprendre à jouer à Riftbound",
    lead: "Tu découvres Riftbound ? Les leçons guidées t'apprennent le jeu en jouant, du premier tour jusqu'au combat, avec des explications à chaque étape.",
    sections: [
      ["Des leçons guidées", "Chaque leçon est une vraie partie, encadrée : on te dit quoi faire et pourquoi. Tu apprends à canaliser tes runes, jouer tes unités, prendre un champ de bataille et marquer des points."],
      ["Les règles en animation", "Les notions clés (runes, énergie et puissance, déplacements, combats, conquête et tenue d'un champ) sont expliquées avec de courtes animations."],
      ["Puis contre le bot facile", "Une fois les leçons finies, enchaîne contre le bot au niveau facile avec un deck simple. Le coach t'aide pendant toute la partie."],
    ],
  },
  {
    url: "/puzzles-riftbound/", nav: "Puzzles",
    title: "Puzzles Riftbound : situations de jeu à résoudre en un tour",
    desc: "Entraîne-toi avec des puzzles Riftbound : des situations de jeu à résoudre en un tour pour progresser sur le calcul des combats et l'ordre des actions.",
    h1: "Puzzles tactiques Riftbound",
    lead: "Un puzzle, c'est une position de jeu figée et un objectif à atteindre en un seul tour. Le bon ordre des actions fait toute la différence.",
    sections: [
      ["Calcul de combat", "Combien de Might faut-il pour gagner ce combat ? Quelle unité déplacer, quel sort lancer avant ? Les puzzles t'obligent à compter juste."],
      ["Ordre des actions", "Beaucoup de puzzles se gagnent en jouant les mêmes cartes dans un autre ordre. C'est le réflexe le plus utile en vraie partie."],
      ["Plusieurs niveaux", "Les puzzles vont du facile au difficile. Tu peux recommencer autant de fois que tu veux."],
    ],
  },
  {
    url: "/mode-scelle-riftbound/", nav: "Scellé",
    title: "Mode Scellé Riftbound : ouvre des boosters et construis ton deck",
    desc: "Entraîne-toi au format Scellé de Riftbound : ouvre des boosters virtuels, construis ton deck avec ce que tu as tiré et affronte le bot. Gratuit, sans inscription.",
    h1: "Mode Scellé Riftbound",
    lead: "Le Scellé, c'est le format des avant-premières : tu ouvres des boosters et tu construis ton deck uniquement avec ce que tu as tiré.",
    sections: [
      ["Ouvre tes boosters", "Ouvre des boosters virtuels des extensions de Riftbound et découvre tes cartes une à une."],
      ["Construis ton deck", "Choisis ta Légende, tes champs de bataille et tes cartes parmi ton tirage. Le constructeur vérifie que ton deck est valide."],
      ["Joue-le aussitôt", "Affronte le bot avec ton deck scellé pour voir ce qu'il vaut, puis recommence avec un nouveau tirage."],
    ],
  },
  {
    url: "/deck-builder-riftbound/", nav: "Deck builder",
    title: "Deck builder Riftbound : construis et importe tes decks",
    desc: "Construis tes decks Riftbound, importe une liste de Piltover Archive ou RiftAtlas et teste-la tout de suite contre le bot ou dans le bac à sable. Gratuit.",
    h1: "Deck builder Riftbound",
    lead: "Construis tes decks, enregistre-les dans ton navigateur et teste-les aussitôt contre le bot.",
    sections: [
      ["Construire un deck", "Choisis ta Légende, ton champion, tes trois champs de bataille, tes runes et tes cartes. Le constructeur signale ce qui manque pour que le deck soit complet, et « Compléter au hasard » peut finir la liste pour toi."],
      ["Importer une liste", "Copie ta liste sur Piltover Archive ou RiftAtlas, puis dans « Mes decks », choisis « Importer une liste » et colle-la."],
      ["Tester tes combos", "Dans le bac à sable, pose les cartes que tu veux des deux côtés, joue la situation avec les vraies règles et recommence autant que tu veux."],
    ],
  },
];

const CSS = `:root{--bg:#0b0c12;--panel:#14161f;--line:#2a2e3d;--ink:#ece8df;--muted:#a9a6b5;--gold:#d9b45f}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(1100px 520px at 15% -10%,#2a1f55 0%,transparent 60%),var(--bg);color:var(--ink);font:16px/1.6 Manrope,"Segoe UI",system-ui,sans-serif}
a{color:var(--gold)}header,main,footer{max-width:1000px;margin:0 auto;padding:0 18px}
header{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;padding-top:16px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.logo{font-family:Cinzel,Georgia,serif;font-weight:700;color:var(--gold);text-decoration:none;font-size:20px;letter-spacing:.03em;margin-right:auto}
nav{display:flex;flex-wrap:wrap;gap:4px 14px}nav a{color:var(--muted);text-decoration:none;font-size:14px;font-weight:600;padding:6px 0}nav a:hover,nav a[aria-current]{color:var(--ink)}
h1{font-family:Cinzel,Georgia,serif;color:var(--gold);font-size:clamp(26px,4.5vw,38px);line-height:1.2;margin:32px 0 12px}
h2{font-size:20px;margin:28px 0 8px}h3{font-size:16px;margin:16px 0 4px}
.lead{font-size:18px;color:var(--muted);max-width:760px}p,li{color:#d6d2c8}
.cta{display:inline-block;background:var(--gold);color:#1a1300;font-weight:800;text-decoration:none;padding:12px 20px;border-radius:10px;margin:14px 0 4px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:18px 0}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 16px}.card h2,.card h3{margin-top:0}
.decks{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:18px 0}
.deck{display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px;text-decoration:none;color:var(--ink)}
.deck:hover{border-color:var(--gold)}.deck img{width:56px;aspect-ratio:744/1039;border-radius:6px;object-fit:cover;background:#141a26}.deck b{display:block}.deck span{font-size:13px;color:var(--muted)}
.hero{display:grid;grid-template-columns:minmax(0,1fr) 200px;gap:22px;align-items:start}.hero img{width:100%;border-radius:12px;aspect-ratio:744/1039;object-fit:cover;background:#141a26}
@media(max-width:640px){.hero{grid-template-columns:1fr}.hero img{max-width:200px}}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin:12px 0}
.list figure{margin:0;position:relative}.list img{width:100%;aspect-ratio:744/1039;border-radius:8px;object-fit:cover;background:#141a26;display:block}
.list figcaption{font-size:12.5px;color:var(--muted);margin-top:4px;line-height:1.3}.list .n{position:absolute;top:6px;left:6px;background:var(--gold);color:#1a1300;font-weight:800;font-size:13px;border-radius:999px;padding:1px 8px}
.pills{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.pill{background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:3px 12px;font-size:14px}
footer{border-top:1px solid var(--line);margin-top:40px;padding-top:16px;padding-bottom:28px;font-size:13px;color:var(--muted)}footer p{color:var(--muted)}`;

function page({ url, title, desc, body, ld, img }) {
  const nav = [...FEATURES.map(f => [f.url, f.nav]), ["/decks-riftbound/", "Decks"]]
    .map(([u, l]) => `<a href="${u}"${u === url ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  const graph = [{ "@type": "WebPage", name: title, url: SITE + url, description: desc, inLanguage: "fr", isPartOf: { "@type": "WebSite", name: "Riftbound Training", url: SITE + "/" } }, ...(ld || [])];
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b0c12">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">
<link rel="icon" type="image/png" href="/icons/favicon-64.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Riftbound Training"><meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${SITE}${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img || SITE + "/og-image.png")}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>
</head>
<body>
<header><a class="logo" href="/">Riftbound Training</a><nav aria-label="Pages">${nav}</nav></header>
<main>
${body}
</main>
<footer><p><a href="/">Jouer sur Riftbound Training</a> · gratuit, sans inscription.</p>
<p>Riftbound Training est un projet de fan. Il n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participe officiellement à la production ou à la gestion des propriétés de Riot Games. Riot Games et toutes les propriétés associées sont des marques commerciales ou des marques déposées de Riot Games, Inc.</p></footer>
</body>
</html>
`;
}

const CTA = `<a class="cta" href="/">Jouer maintenant, sans inscription</a>`;

export function deckUrl(d) { return `/decks/${slug(d.legend || d.title)}/`; }

export function renderPages(root) {
  const file = path.join(root, "src/data/pages_decks.json");
  const decks = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
  const out = [];
  // les decks sont rangés du mieux classé au moins bien classé : les 10 premiers sont mis en avant
  const top = decks.slice(0, 10), rest = decks.slice(10).sort((a, b) => a.title.localeCompare(b.title, "fr"));
  for (const f of FEATURES) {
    const body = `<h1>${esc(f.h1)}</h1><p class="lead">${esc(f.lead)}</p>${CTA}
<div class="grid">${f.sections.map(([h, t]) => `<section class="card"><h2>${esc(h)}</h2><p>${esc(t)}</p></section>`).join("")}</div>
${decks.length ? `<h2>Les decks les plus joués</h2><p>Chaque deck a sa fiche : liste, plan de jeu, points forts et faibles. <a href="/decks-riftbound/">Voir les ${decks.length} decks</a>.</p><div class="decks">${top.map(deckTile).join("")}</div>` : ""}
${CTA}`;
    out.push({ url: f.url, title: f.title, desc: f.desc, body });
  }
  if (decks.length) {
    out.push({ url: "/decks-riftbound/", title: `Decks Riftbound : les ${decks.length} meilleurs decks, listes et guides`,
      desc: `Un deck Riftbound pour chacune des ${decks.length} Légendes, d’après les tournois récents : liste complète, plan de jeu, points forts et faiblesses. À tester gratuitement contre le bot.`,
      body: `<h1>Meilleurs decks Riftbound du moment</h1><p class="lead">Un deck pour chacune des ${decks.length} Légendes, pris dans les tournois récents. Clique sur un deck pour voir sa liste et son plan de jeu, puis joue-le gratuitement contre le bot.</p>
<h2>Les 10 mieux classés</h2><div class="decks">${top.map(deckTile).join("")}</div>
${rest.length ? `<h2>Tous les autres decks, de A à Z</h2><div class="decks">${rest.map(deckTile).join("")}</div>` : ""}${CTA}` });
    for (const d of decks) out.push(deckPage(d, top, decks.length));
  }
  return out.map(p => ({ ...p, path: p.url.replace(/^\//, "") + "index.html", html: page(p) }));
}

function deckTile(d) {
  return `<a class="deck" href="${deckUrl(d)}"><img src="${esc(d.legendImg)}" alt="" loading="lazy" width="56" height="78"><span><b>${esc(d.title)}</b><span>${esc(d.arch)}</span></span></a>`;
}

function deckPage(d, top, n) {
  const leg = (d.legendName || d.title).split(",")[0];
  const total = d.list.reduce((n, c) => n + c.n, 0);
  const li = a => a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
  const cards = [...(d.champ ? [{ ...d.champ, champ: true }] : []), ...d.list];
  const body = `<div class="hero"><div><h1>Deck ${esc(leg)} Riftbound</h1>
<p class="lead">${esc(d.legendName)} · ${esc(d.arch)}. ${esc(d.style)}</p>
<div class="pills">${d.runes.map(r => `<span class="pill">${r.n} rune${r.n > 1 ? "s" : ""} ${esc(r.dom)}</span>`).join("")}<span class="pill">${total + (d.champ ? 1 : 0)} cartes</span></div>
<a class="cta" href="/">Jouer contre le bot avec ce deck</a>
${d.source ? `<p style="font-size:14px;color:var(--muted)">Liste : ${esc(d.source)}</p>` : ""}</div>
<img src="${esc(d.legendImg)}" alt="${esc(d.legendName)}" width="200" height="279"></div>
${d.howTo.length ? `<h2>Comment jouer ${esc(leg)}</h2>${li(d.howTo)}` : ""}
<div class="grid">${d.strong.length ? `<section class="card"><h2>Points forts</h2>${li(d.strong)}</section>` : ""}${d.weak.length ? `<section class="card"><h2>Points faibles</h2>${li(d.weak)}</section>` : ""}</div>
<h2>Liste du deck ${esc(leg)}</h2>
<div class="list">${cards.map(c => `<figure><img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy" width="120" height="168"><span class="n">${c.champ ? "Champion" : "×" + c.n}</span><figcaption>${esc(c.name)}</figcaption></figure>`).join("")}</div>
<h2>Champs de bataille</h2>${d.bfs.map(b => `<h3>${esc(b.name)}</h3><p>${esc(b.eff)}</p>`).join("")}
${CTA}
<h2>Autres decks</h2><div class="decks">${top.filter(x => x !== d).slice(0, 9).map(deckTile).join("")}</div>
<p><a href="/decks-riftbound/">Voir les ${n} decks Riftbound</a></p>`;
  return { url: deckUrl(d), title: `Deck ${leg} Riftbound : liste, guide et plan de jeu`,
    desc: `Deck ${leg} Riftbound (${d.arch}) : liste complète, comment le jouer, points forts et faiblesses. Teste-le gratuitement contre le bot, sans inscription.`.slice(0, 165),
    body, img: d.legendImg };
}
