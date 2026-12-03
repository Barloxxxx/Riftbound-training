/* Gestion des decks personnalisés et conversion vers le catalogue de partie. */
(function installDeckManager(global) {
  "use strict";

  function create(deps) {
    const required = [
      "storage", "cards", "legends", "battlefields", "getDecks", "cardName",
      "signatureLegend", "legendChamps", "buildBattlefields", "domainLabels"
    ];
    for (const key of required) {
      if (!(key in deps)) throw new TypeError(`Dépendance DeckManager manquante : ${key}.`);
    }

    function load() {
      try {
        return JSON.parse(deps.storage.getItem("rb_decks") || "[]");
      } catch (_) {
        return [];
      }
    }

    function save(decks) {
      try {
        return deps.storage.setItem("rb_decks", JSON.stringify(decks));
      } catch (_) {
        return false;
      }
    }

    function toDECK(deck) {
      const legend = deps.legends[deck.legend];
      return {
        name: deck.name,
        title: `${deck.name} — ${legend.name}`,
        legend: deck.legend,
        legendName: legend.name,
        legendText: legend.text || "",
        champ: deck.champ,
        runes: deck.runes,
        bfs: deck.bfs,
        list: deck.list,
        neeko: deck.neeko || [],
        side: deck.side || {},
        style: `Deck perso (${legend.doms.map(domain => deps.domainLabels()[domain]).join(" / ")}).`,
        howTo: [],
        vs: [],
        custom: true
      };
    }

    function register() {
      const decks = deps.getDecks();
      for (const key of Object.keys(decks)) if (key.startsWith("u_")) delete decks[key];
      for (const deck of load()) {
        if (deps.legends[deck.legend] && deps.cards[deck.champ]) {
          decks["u_" + deck.id] = toDECK(deck);
        }
      }
    }

    function validate(deck) {
      const errors = [];
      const legend = deps.legends[deck.legend];
      if (!legend) return ["Choisis une Légende."];
      if (!deck.champ || !deps.cards[deck.champ]) errors.push("Choisis ton champion.");
      const mainCount = Object.values(deck.list).reduce((total, count) => total + count, 0)
        + (deck.champ ? 1 : 0);
      if (mainCount !== 40) {
        errors.push(`Le deck principal doit faire 40 cartes (champion compris) : ${mainCount} actuellement.`);
      }
      const byName = {};
      for (const [key, count] of Object.entries(deck.list)) {
        const name = deps.cardName(key);
        byName[name] = (byName[name] || 0) + count;
      }
      if (deck.champ) {
        const name = deps.cardName(deck.champ);
        byName[name] = (byName[name] || 0) + 1;
      }
      for (const [name, count] of Object.entries(byName)) {
        if (count > 3 && name !== "Spiderling") errors.push(`${name} : ${count} exemplaires (3 maximum, champion compris).`);
      }
      const signatures = Object.entries(deck.list)
        .filter(([key]) => deps.signatureLegend(key))
        .reduce((total, [, count]) => total + count, 0);
      if (signatures > 3) errors.push(`${signatures} cartes Signature (3 maximum).`);
      const runeCount = Object.values(deck.runes).reduce((total, count) => total + count, 0);
      if (runeCount !== 12) errors.push(`Il faut 12 runes (${runeCount} actuellement).`);
      if (new Set(deck.bfs).size !== 3) errors.push("Choisis 3 champs de bataille différents.");
      for (const [key, count] of Object.entries(deck.list)) {
        if (deps.cards[key] && deps.cards[key].unique && count > 1) {
          errors.push(`${deps.cardName(key)} est Unique : 1 exemplaire maximum.`);
        }
      }
      if (deck.list.r167) {
        const neeko = (deck.neeko || []).filter(key => deps.legends[key]);
        const champions = neeko.map(key => deps.legends[key].champ);
        if (new Set(champions).size !== neeko.length || champions.includes(legend.champ)) {
          errors.push("Neeko : les Légendes choisies doivent être différentes entre elles et de ta Légende de départ.");
        }
      }
      return errors;
    }

    function exportDeck(deck) {
      const legend = deps.legends[deck.legend];
      return `Legend: 1 ${legend.name}\nChampion: 1 ${deps.cardName(deck.champ)}\nMainDeck: ${Object.entries(deck.list).filter(([, count]) => count).map(([key, count]) => `${count} ${deps.cardName(key)}`).join(", ")}\nBattlefields: ${deck.bfs.map(key => deps.battlefields[key].name).join(", ")}${deck.list.r167 && deck.neeko && deck.neeko.length ? `\nNeeko: ${deck.neeko.filter(key => deps.legends[key]).map(key => deps.legends[key].name).join(" / ")}` : ""}\nRunes: ${Object.entries(deck.runes).filter(([, count]) => count).map(([domain, count]) => `${count} ${(deps.domainLabels())[domain]}`).join(", ")}`;
    }

    function importDeck(text) {
      const normalize = value => String(value || "").toLowerCase()
        .replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").trim();
      const byName = {};
      for (const key of Object.keys(deps.cards)) {
        const card = deps.cards[key];
        if (card.set && !card.token) {
          const name = normalize(card.name);
          byName[name] = byName[name] || key;
        }
      }
      const headings = {
        legend: "legend", legende: "legend", "légende": "legend", champion: "champ",
        maindeck: "main", "main deck": "main", deck: "main", battlefields: "bf",
        battlefield: "bf", "champs de bataille": "bf", runes: "runes", rune: "runes",
        sideboard: "side", "side deck": "side", neeko: "neeko"
      };
      const sections = { legend: [], champ: [], main: [], bf: [], runes: [], side: [], neeko: [] };
      let current = null;
      const push = (section, raw) => {
        const value = raw.trim();
        if (!value) return;
        // Champs de bataille : « A, B, C » sur une ligne, mais certains noms contiennent une virgule
        // (« Heisho, Shell of the World ») : on garde le nom entier s'il existe, sinon on coupe aux virgules.
        const knownBf = part => {
          const n = normalize(part.trim().replace(/^\d+\s*[x×]?\s+/i, ""));
          return Object.values(deps.battlefields).some(bf => normalize(bf.name) === n);
        };
        const splitBf = text => {
          const bits = text.split(/\s*,\s*/), out = [];
          for (let i = 0; i < bits.length; i++) {
            if (i + 1 < bits.length && !knownBf(bits[i]) && knownBf(bits[i] + ", " + bits[i + 1])) { out.push(bits[i] + ", " + bits[i + 1]); i++; }
            else out.push(bits[i]);
          }
          return out;
        };
        const parts = section === "neeko" ? value.split("/")
          : section === "bf" ? (knownBf(value) ? [value] : splitBf(value))
            : value.split(/,\s*(?=\d+\s)/);
        for (const part of parts) {
          const match = part.trim().match(/^(\d+)\s*[x×]?\s+(.+)$/i);
          if (match) sections[section].push([+match[1], match[2].trim()]);
          else if (part.trim()) sections[section].push([1, part.trim()]);
        }
      };
      for (const line of String(text).replace(/\r/g, "").split("\n")) {
        const heading = line.match(/^\s*([A-Za-zÀ-ÿ ]+?)\s*:\s*(.*)$/);
        if (heading && headings[normalize(heading[1])]) {
          current = headings[normalize(heading[1])];
          push(current, heading[2]);
          continue;
        }
        if (current && line.trim() && !/^\s*(#|\/\/)/.test(line)) push(current, line);
      }

      const legendName = normalize((sections.legend[0] || [])[1]);
      const legendKey = Object.keys(deps.legends).find(key => normalize(deps.legends[key].name) === legendName)
        || Object.keys(deps.legends).find(key => legendName && normalize(deps.legends[key].name).startsWith(legendName.split(",")[0]));
      if (!legendKey) {
        return { err: legendName ? "Légende inconnue ou pas encore disponible : " + legendName
          : "Aucune Légende trouvée : la liste doit contenir une ligne « Legend: … »." };
      }
      const legend = deps.legends[legendKey];
      let champion = sections.champ.length ? byName[normalize(sections.champ[0][1])] : null;
      const unknown = [];
      if (sections.champ.length && !champion) unknown.push(sections.champ[0][1] + " (champion)");
      if (!champion || !(deps.legendChamps[legendKey] || []).includes(champion)) {
        champion = (deps.legendChamps[legendKey] || [])[0];
      }

      const list = {};
      let mainTotal = 0;
      for (const [count, name] of sections.main) {
        const key = byName[normalize(name)];
        mainTotal += count;
        if (key) list[key] = (list[key] || 0) + count;
        else unknown.push(name);
      }
      // Certaines listes comptent le champion dans les 40 cartes principales.
      if (mainTotal >= 40 && list[champion]) {
        list[champion]--;
        if (!list[champion]) delete list[champion];
      }

      const battlefields = [];
      for (const [, name] of sections.bf) {
        const key = Object.keys(deps.battlefields).find(item => normalize(deps.battlefields[item].name) === normalize(name));
        if (key && deps.buildBattlefields().includes(key) && !battlefields.includes(key)) battlefields.push(key);
        else if (!key || !deps.buildBattlefields().includes(key)) unknown.push(name + " (champ de bataille)");
      }
      const runeNames = { fureur: "F", fury: "F", calme: "Ca", calm: "Ca", esprit: "M", mind: "M", corps: "B", body: "B", chaos: "Ch", ordre: "Or", order: "Or" };
      const runes = {};
      for (const [count, name] of sections.runes) {
        const domainName = normalize(name).replace(/\brunes?\b/g, "").replace(/\brune de\b|\bde\b/g, "").trim().split(" ")[0];
        const domain = runeNames[domainName];
        if (domain && legend.doms.includes(domain)) runes[domain] = (runes[domain] || 0) + count;
      }
      const neeko = sections.neeko.map(([, name]) =>
        Object.keys(deps.legends).find(key => normalize(deps.legends[key].name) === normalize(name))
      ).filter(Boolean);
      const side = {};
      for (const [count, name] of sections.side) {
        const key = byName[normalize(name)];
        if (key) side[key] = (side[key] || 0) + count;
      }
      return {
        deck: {
          id: Date.now().toString(36), name: legend.name.split(",")[0] + " (import)", legend: legendKey,
          champ: champion, list,
          runes: Object.keys(runes).length ? runes : { [legend.doms[0]]: 6, [legend.doms[1]]: 6 },
          bfs: battlefields.slice(0, 3), neeko: neeko.slice(0, 3), side
        },
        unknown,
        sideN: Object.values(side).reduce((total, count) => total + count, 0)
      };
    }

    return Object.freeze({ load, save, toDECK, register, validate, export: exportDeck, import: importDeck });
  }

  Object.defineProperty(global, "RiftboundDeckManager", {
    configurable: false,
    enumerable: false,
    value: Object.freeze({ create }),
    writable: false
  });
})(window);
