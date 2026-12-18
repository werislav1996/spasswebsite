(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const search = $("#search-input");
  const views = [...document.querySelectorAll("nav [data-view]")];
  const sections = [...document.querySelectorAll("[data-category]")];
  const recommendations = ["martin-city", "martin-kart", "moorhuhn", "boarding", "feline-rider", "miaulennium"];
  const games = new Map();
  const memory = new Map();

  // Isolierter Namensraum. Bei blockiertem Speicher bleibt die aktuelle Seite bedienbar.
  function read(key, fallback) {
    if (memory.has(key)) return memory.get(key);
    try {
      return JSON.parse(localStorage.getItem("nassfutter." + key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem("nassfutter." + key, JSON.stringify(value));
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
  }

  function storedGames(key) {
    const ids = read(key, []);
    return Array.isArray(ids) ? [...new Set(ids)].filter(id => games.has(id)) : [];
  }

  const root = document.documentElement;
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  function dark() {
    return root.dataset.theme ? root.dataset.theme === "dark" : systemTheme.matches;
  }
  function syncTheme() {
    const label = dark() ? "Helles Design einschalten" : "Dunkles Design einschalten";
    $("#theme").title = label;
    $("#theme").setAttribute("aria-label", label);
    $('meta[name="theme-color"]').content = dark() ? "#131416" : "#faf7f0";
  }
  $("#theme").addEventListener("click", () => {
    root.dataset.theme = dark() ? "light" : "dark";
    try { localStorage.setItem("nassfutter.theme", root.dataset.theme); } catch { /* Sitzung */ }
    syncTheme();
  });
  systemTheme.addEventListener("change", syncTheme);
  syncTheme();

  function normalize(text, expand = false) {
    let s = text.toLocaleLowerCase("de-CH").normalize("NFC").replaceAll("ß", "ss");
    if (expand) s = s.replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue");
    return s.normalize("NFD").replace(/\p{M}/gu, "").replace(/['’]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  // Die statischen Links bleiben auch ohne JavaScript spielbar.
  const genres = new Map();
  const results = document.createElement("ul");
  results.className = "projects";
  results.setAttribute("role", "list");
  $("#spiele").append(results);
  for (const section of sections) {
    const genre = section.dataset.category;
    const label = section.querySelector("h3").textContent;
    genres.set(genre, label);
    for (const item of section.querySelectorAll("[data-game]")) {
      const { game: id, local, release, tags, alias } = item.dataset;
      const title = item.querySelector(".project-title").textContent.trim().replace(/\s+/g, " ");
      const haystack = [item.textContent, tags, alias, label, local && "Mehrspieler lokal"].join(" ");
      const link = item.querySelector("a");
      item.dataset.category = genre;
      const actions = $("#actions").content.cloneNode(true);
      const info = actions.querySelector(".info");
      info.setAttribute("aria-label", "Infos zu " + title);
      info.title = "Spielinfos";
      item.querySelector(".project-copy").append(info);
      item.append(actions);
      if (local) {
        const count = document.createElement("span");
        count.className = "players";
        count.textContent = local + " Spieler";
        item.querySelector(".project-copy").append(count);
      }
      games.set(id, {
        id, item, title, link, genre, local, release: Number(release) || 0,
        aliases: (alias || "").split("|").map(value => normalize(value)),
        terms: normalize(haystack) + " " + normalize(haystack, true)
      });
    }
    section.remove();
  }
  const newest = [...games.values()].sort((a, b) => b.release - a.release);
  const collator = new Intl.Collator("de-CH", { numeric: true, sensitivity: "base" });
  const alphabetic = [...games.values()].sort((a, b) => collator.compare(a.title, b.title));
  const library = newest.filter(game => game.genre !== "extras");
  const ids = entries => entries.slice(0, 6).map(game => game.id);
  const rails = new Map();

  function fillRail(list, names, prefix) {
    if (list.dataset.entries === names.join("|")) return;
    list.dataset.entries = names.join("|");
    const cards = names.map((id, index) => {
      const card = games.get(id).item.cloneNode(true);
      card.hidden = false;
      for (const attr of ["aria-labelledby", "aria-describedby"]) {
        const link = card.querySelector("a");
        const target = card.querySelector("#" + link.getAttribute(attr));
        target.id = prefix + "-" + target.id;
        link.setAttribute(attr, target.id);
      }
      if (prefix === "new" && index < 2) card.querySelector("img").loading = "eager";
      return card;
    });
    list.replaceChildren(...cards);
    list.closest(".rail").hidden = !cards.length;
    list.scrollLeft = 0;
    rails.get(list)?.();
  }
  fillRail($(".favorite-grid"), recommendations, "ted");
  fillRail($(".new-grid"), ids(library), "new");
  fillRail($(".together-grid"), ids(library.filter(g => g.local)), "together");

  for (const rail of document.querySelectorAll(".rail")) {
    const list = rail.querySelector("ul");
    const prev = rail.querySelector(".prev");
    const next = rail.querySelector(".next");
    function syncRail() {
      const overflow = list.scrollWidth - list.clientWidth;
      rail.querySelector(".rail-buttons").hidden = overflow < 2;
      prev.disabled = list.scrollLeft < 2;
      next.disabled = list.scrollLeft >= overflow - 2;
    }
    function move(step) {
      const gap = parseFloat(getComputedStyle(list).columnGap);
      list.scrollBy({ left: step * (list.firstElementChild.offsetWidth + gap) });
    }
    rails.set(list, syncRail);
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    list.addEventListener("scroll", syncRail);
    new ResizeObserver(syncRail).observe(list);
  }

  let favorites = new Set(storedGames("favorites"));
  let recent = storedGames("recent").slice(0, 6);
  let view, genre, order, localOnly;
  let layout = read("layout", "grid") === "list" ? "list" : "grid";

  function syncHearts() {
    fillRail($(".saved-grid"), [...favorites].reverse().slice(0, 6), "saved");
    for (const button of document.querySelectorAll(".save")) {
      const id = button.closest("[data-game]").dataset.game;
      const active = favorites.has(id);
      const action = active ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen";
      button.setAttribute("aria-pressed", active);
      button.setAttribute("aria-label", action + " – " + games.get(id).title);
      button.title = action;
    }
  }
  function syncRecent() {
    fillRail($(".recent-grid"), recent, "recent");
    syncHearts();
  }

  function updateCatalog() {
    const query = search.value.trim();
    const term = normalize(query);
    const words = term.split(" ");
    const exactAlias = term && newest.some(game => game.aliases.includes(term));
    const home = view === "start" && !query;
    const current = view === "start" && query ? "spiele" : view;
    $("#start").hidden = !home;
    $("#spiele").hidden = home;
    $("#series").hidden = view !== "spielereihen";
    $("#library-controls").hidden = ["extras", "spielereihen"].includes(view);
    $("#local-hint").hidden = !localOnly;
    $("#multiplayer").setAttribute("aria-pressed", localOnly);
    for (const nav of document.querySelectorAll("nav a, .genres a")) {
      const active = genre ? nav.dataset.genre === genre : nav.dataset.view === current;
      if (active) nav.setAttribute("aria-current", "page");
      else nav.removeAttribute("aria-current");
    }
    for (const button of document.querySelectorAll("[data-order]")) {
      button.setAttribute("aria-pressed", button.dataset.order === order);
    }
    for (const button of document.querySelectorAll("[data-layout]")) {
      button.setAttribute("aria-pressed", button.dataset.layout === layout);
    }
    results.classList.toggle("list", layout === "list");
    results.classList.toggle("local", localOnly);
    if (results.dataset.sortedBy !== order) {
      results.dataset.sortedBy = order;
      results.replaceChildren(...(order === "abc" ? alphabetic : newest).map(g => g.item));
    }

    let total = 0;
    for (const game of games.values()) {
      const matchesView = current === "favoriten" ? favorites.has(game.id)
        : current === "spielereihen" ? game.item.dataset.series === "teddy"
        : current === "extras" ? game.genre === "extras" : game.genre !== "extras" || !!query;
      const matchesSearch = exactAlias
        ? game.aliases.includes(term) || normalize(game.title) === term
        : words.every(word => game.terms.includes(word));
      game.item.hidden = !matchesView || !matchesSearch || (genre && genre !== game.genre)
        || (localOnly && !game.local);
      if (!game.item.hidden) total++;
    }
    const label = $("nav [data-view=" + current + "]").textContent;
    $("#games-title span").textContent = genres.get(genre) || (current === "spiele"
      ? query ? "Suchergebnisse" : localOnly ? "Mehrspieler" : "Alle Spiele" : label);
    $("#game-results").textContent = query ? total + " Treffer" : current === "extras" ? "" : total;
    $("#empty").hidden = total !== 0;
    const noFavorites = view === "favoriten" && !favorites.size;
    $("#empty p").textContent = noFavorites
      ? "Noch keine Favoriten. Mit dem Herzen auf dem Cover merkst du dir ein Spiel."
      : localOnly ? "Keine passenden Spiele für mehrere Personen an einem Gerät."
      : "Ted hat nichts gefunden. Er hat allerdings auch nicht besonders lange gesucht.";
    $("#reset-search").textContent = query ? "Suche zurücksetzen" : noFavorites
      ? "Spiele entdecken" : localOnly ? "Mehrspieler ausschalten" : "Alle Spiele anzeigen";
    $("#game-search").classList.toggle("filled", Boolean(search.value));
    showSearchJoke(term);
  }

  function updateURL(push = false) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries({
      kategorie: genre, suche: search.value.trim(), sort: order === "abc" ? "abc" : "", lokal: localOnly ? "1" : ""
    })) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = view === "start" ? "" : view;
    if (url.href !== location.href) {
      try { history[push ? "pushState" : "replaceState"](null, "", url); } catch { /* Lokale Vorschau */ }
    }
    updateCatalog();
  }
  function fromURL(url = new URL(location.href)) {
    const params = url.searchParams;
    const target = url.hash.slice(1);
    const origin = [...games.values()].find(g => g.link.getAttribute("aria-labelledby") === target);
    view = views.find(a => a.dataset.view === target)?.dataset.view ||
      (origin?.genre === "extras" ? "extras" : origin || ["kategorie","sort","lokal"].some(k => params.has(k))
        ? "spiele" : "start");
    const browse = ["spiele", "favoriten"].includes(view);
    genre = browse && genres.has(params.get("kategorie")) && params.get("kategorie") !== "extras"
      ? params.get("kategorie") : "";
    localOnly = browse && params.get("lokal") === "1";
    order = browse && params.get("sort") === "abc" ? "abc" : "neu";
    search.value = params.get("suche") || "";
    updateCatalog();
    if (origin) requestAnimationFrame(() => origin.item.scrollIntoView({block:"center"}));
  }
  function navigate(url) {
    fromURL(url);
    updateURL(true);
    window.scrollTo(0, 0);
    if (view !== "start") $("#spiele").focus({preventScroll:true});
  }
  for (const link of document.querySelectorAll("a[data-view], a[data-route]")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(new URL(link.getAttribute("href"), location.href.split(/[?#]/)[0]));
    });
  }
  window.addEventListener("popstate", () => fromURL());
  $('a[href="#oben"]').onclick = event => { event.preventDefault(); window.scrollTo(0, 0); $("#brand").focus(); };
  for (const button of document.querySelectorAll("[data-order]")) button.onclick = () => {
    if (view === "start") view = "spiele";
    order = button.dataset.order;
    updateURL();
  };
  $("#multiplayer").onclick = () => {
    if (view === "start") view = "spiele";
    localOnly = !localOnly;
    updateURL();
  };
  for (const button of document.querySelectorAll("[data-layout]")) button.onclick = () => {
    layout = button.dataset.layout;
    save("layout", layout);
    updateCatalog();
  };
  function clearSearch() {
    search.value = "";
    updateURL();
    search.focus();
  }
  $("#open-search").onclick = () => { window.scrollTo(0,0); search.focus(); };
  $("#close-search").onclick = clearSearch;
  $("#reset-search").onclick = () => {
    if (search.value.trim()) return clearSearch();
    if (view === "favoriten" && !favorites.size) return navigate(new URL("#spiele", location.href.split(/[?#]/)[0]));
    localOnly = false;
    genre = "";
    updateURL();
  };
  search.oninput = () => { updateURL(); window.scrollTo(0, 0); };
  $("#game-search").onsubmit = event => {
    event.preventDefault();
    search.blur();
    window.scrollTo(0, 0);
  };
  document.addEventListener("keydown", event => {
    if ($("#details").open) return;
    if (event.key === "Escape" && document.activeElement === search) clearSearch();
    if (event.key === "/" && document.activeElement !== search && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      search.focus();
    }
  });

  const details = $("#details");
  $("#dismiss").onclick = () => details.close();
  details.onclick = event => {
    if (event.target === details) details.close();
  };
  document.addEventListener("click", event => {
    const info = event.target.closest(".info");
    if (info) {
      const game = games.get(info.closest("[data-game]").dataset.game);
      $("#detail-image").src = game.item.querySelector("img").src;
      $("#detail-name").textContent = game.title;
      $("#detail-text").textContent = game.item.querySelector(".project-description").textContent;
      $("#detail-tag").textContent = [genres.get(game.genre), game.item.querySelector(".tag").textContent,
        game.local && game.local + " Spieler am selben Gerät"].filter(Boolean).join(" · ");
      $("#detail-play").href = game.link.href;
      $("#detail-play").dataset.id = game.id;
      details.showModal();
      return;
    }
    const button = event.target.closest(".save");
    if (!button) return;
    const id = button.closest("[data-game]").dataset.game;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    save("favorites", [...favorites]);
    syncHearts();
    if (view === "favoriten") {
      updateCatalog();
      const other = [...results.querySelectorAll(".save")].find(b => b.offsetWidth);
      (other || $("#reset-search")).focus();
    }
  });

  function recordStart(id) {
    recent = [id, ...recent.filter(other => other !== id)].slice(0, 6);
    save("recent", recent);
    const count = Number(read("starts", 0)) + 1;
    save("starts", count);
    if (count === 10) save("achievement", true);
  }
  function launch(event) {
    const link = event.target.closest("a.project, #detail-play");
    if (!link || event.defaultPrevented || event.button > 1) return;
    const id = link.dataset.id || link.closest("[data-game]").dataset.game;
    if (link.id === "detail-play") details.close();
    if (games.get(id).genre === "extras") return;
    recordStart(id);
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) refresh();
  }
  document.addEventListener("click", launch);
  document.addEventListener("auxclick", launch);
  $("#random").onclick = () => {
    const pool = [...games.keys()].filter(id => id !== recent[0] && games.get(id).genre !== "extras");
    games.get(pool[Math.floor(Math.random() * pool.length)]).link.click();
  };
  $("#clear-history").onclick = () => {
    recent = [];
    save("recent", []);
    syncRecent();
    updateCatalog();
    $("#random").focus();
  };

  let noticeTimer;
  function notice(message) {
    const toast = $("#toast");
    clearTimeout(noticeTimer);
    toast.textContent = message;
    toast.hidden = false;
    noticeTimer = setTimeout(() => { toast.hidden = true; }, 4700);
  }
  function refresh() {
    if (details.open) details.close();
    favorites = new Set(storedGames("favorites"));
    recent = storedGames("recent").slice(0, 6);
    syncRecent();
    updateCatalog();
    if (read("achievement", false)) {
      notice("Erfolg freigeschaltet – Produktivität erfolgreich verhindert.");
      save("achievement", false);
    }
  }
  window.addEventListener("pageshow", refresh);
  window.addEventListener("storage", event => {
    if (["nassfutter.favorites", "nassfutter.recent"].includes(event.key)) refresh();
  });

  const brand = $("#brand");
  let clicks = 0;
  let animationTimer;
  function react(effect) {
    clearTimeout(animationTimer);
    brand.dataset.effect = effect;
    animationTimer = setTimeout(() => { delete brand.dataset.effect; }, 850);
  }
  brand.onclick = () => {
    if (view !== "start" || search.value) navigate(new URL(location.href.split(/[?#]/)[0]));
    window.scrollTo(0, 0);
    if (++clicks < 5) return;
    clicks = 0;
    react("wake");
    notice("Die Geschäftsleitung wurde geweckt.");
    const sound = new Audio("assets/studio/mew.mp3");
    sound.volume = 0.23;
    sound.play().catch(() => {});
  };
  function showSearchJoke(query) {
    const joke = $("#search-joke");
    const jokes = {
      burger: "Martin hat diese Suchanfrage genehmigt.",
      staubsauger: "Die Geschäftsleitung hat das Gebäude verlassen.",
      nassfutter: "Geschäftsführung plötzlich verfügbar."
    };
    if (query === "staubsauger" && joke.textContent !== jokes.staubsauger) react("scared");
    joke.hidden = !Object.hasOwn(jokes, query);
    joke.textContent = joke.hidden ? "" : jokes[query];
  }

  const quotes = [
    "Unsere Rechtsabteilung schläft gerade auf der Tastatur.",
    "Beschwerden werden in der Reihenfolge ihres Eingangs ignoriert.",
    "Entwickelt mit Schweizer Präzision und fragwürdiger Motivation.",
    "Diese Website verwendet keine essbaren Cookies. Martin hat bereits mehrfach nachgefragt.",
    "Persönlich von Ted genehmigt. Gegen Bezahlung.",
    "Wir entwickeln Spiele, die niemand bestellt hat, über Personen, die niemand gefragt hat.",
    "Die Geschäftsleitung ist derzeit mit ihrer Körperpflege beschäftigt.",
    "Martin wurde für diese Website nicht bezahlt. Er erhielt einen Burger.",
    "Unser Kundendienst ist von 03:00 bis 03:04 Uhr erreichbar.",
    "Diana übernimmt ab sofort das Beschwerdemanagement. Viel Glück.",
    "Sämtliche Entscheidungen wurden demokratisch von Ted getroffen.",
    "Unsere Qualitätskontrolle hat gerade etwas vom Tisch geschubst.",
    "Die Geschäftsleitung bestreitet, heute bereits gefüttert worden zu sein.",
    "Diese Website wurde unter strengster tierärztlicher Aufsicht ignoriert.",
    "Die Server laufen. Martin sollte ebenfalls öfter laufen.",
    "Für verlorene Arbeitszeit übernehmen wir keine Verantwortung.",
    "Produktivität ist heute leider ausverkauft.",
    "Jeder gefundene Fehler gilt bis auf Weiteres als Spielfunktion.",
    "Willkommen bei der einzigen Firma, deren Chef regelmässig in Kartons schläft.",
    "Unsere Entwicklungsabteilung arbeitet rund um die Uhr. Mit 18 Stunden Schlafpause.",
    "Die nächste Gehaltserhöhung wird in Thunfisch ausbezahlt.",
    "Der Geschäftsführer hat sich auf die Roadmap gesetzt.",
    "Lara hat das Budget gestrichen. Ted hat es aufgefressen.",
    "Alle Spiele wurden ausgiebig getestet. Zumindest das Hauptmenü.",
    "Falls etwas schiefgeht, war es Martin.",
    "Wir nehmen Ihr Feedback ernst. Ted allerdings nicht.",
    "Heute bereits erfolgreich nichts Produktives erledigt?",
    "Unser Geschäftsmodell basiert vollständig auf Hunger.",
    "Diese Website ist das Ergebnis mehrerer fragwürdiger Entscheidungen.",
    "Der Verwaltungsrat tagt derzeit auf der Fensterbank.",
    "Die letzte Dose ist grundsätzlich Chefsache.",
    "Kein Spiel wurde von einem vernünftigen Erwachsenen genehmigt.",
    "Die Personalabteilung hat sich unter dem Sofa versteckt.",
    "Die Geschäftsleitung fordert mehr Streicheleinheiten und weniger Meetings.",
    "Bitte den Geschäftsführer nicht während der Arbeitszeit wecken."
  ];
  const previous = read("quote", -1);
  const choices = quotes.filter((_, index) => index !== previous);
  const quote = choices[Math.floor(Math.random() * choices.length)];
  $("#quote").textContent = quote;
  save("quote", quotes.indexOf(quote));
  $("#year").textContent = new Date().getFullYear();
  if (new Date().getHours() < 5 && Math.random() < 0.25) notice("Du solltest schlafen. Ted tut es bereits.");
  syncRecent();
  fromURL();
})();
