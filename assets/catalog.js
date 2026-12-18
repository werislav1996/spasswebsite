(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const search = $("#search-input");
  const genreSelect = $(".select-filter select");
  const filters = [...document.querySelectorAll("[data-filter]")];
  const views = [...document.querySelectorAll("[data-view]")];
  const sections = [...document.querySelectorAll("[data-category]")];
  const recommendations = ["martin-city", "martin-kart", "moorhuhn", "boarding"];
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

  // Die statischen Links sind auch ohne JavaScript nutzbar und die einzige Spieldatenquelle.
  for (const section of sections) {
    for (const item of section.querySelectorAll("[data-game]")) {
      const title = item.querySelector(".project-title").textContent;
      const haystack = [item.textContent, item.dataset.tags, item.dataset.alias,
        section.querySelector("h3").textContent].join(" ");
      const link = item.querySelector("a");
      const actions = $("#actions").content.cloneNode(true);
      item.querySelector(".project-copy").append(actions.querySelector(".project-arrow"));
      item.append(actions);
      games.set(item.dataset.game, {
        item, title, link, genre: section.dataset.category,
        aliases: (item.dataset.alias || "").split("|").map(value => normalize(value)),
        terms: normalize(haystack) + " " + normalize(haystack, true)
      });
    }
  }

  function fillRail(list, ids, prefix) {
    const cards = ids.map((id, index) => {
      const card = games.get(id).item.cloneNode(true);
      card.hidden = false;
      for (const attr of ["aria-labelledby", "aria-describedby"]) {
        const link = card.querySelector("a");
        const target = card.querySelector("#" + link.getAttribute(attr));
        target.id = prefix + "-" + target.id;
        link.setAttribute(attr, target.id);
      }
      if (prefix === "ted") {
        const image = card.querySelector("img");
        image.loading = index < 3 || innerWidth >= 1200 ? "eager" : "lazy";
        if (index < 2) image.fetchPriority = "high";
        image.sizes = "(max-width: 650px) 88vw, (max-width: 999px) 46vw, (max-width: 1299px) 32vw, 380px";
      }
      return card;
    });
    list.replaceChildren(...cards);
  }
  fillRail($(".favorite-grid"), recommendations, "ted");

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
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    list.addEventListener("scroll", syncRail);
    new ResizeObserver(syncRail).observe(list);
  }

  let favorites = new Set(storedGames("favorites"));
  let recent = storedGames("recent").slice(0, 6);
  let genre = "alle";
  let view = "spiele";
  function syncHearts() {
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
    // Ein früherer Name kann inzwischen der Titel eines zweiten Spiels sein.
    const exactAlias = term && [...games.values()].some(game => game.aliases.includes(term));
    const home = view === "spiele" && !query && genre === "alle";
    $(".hero").hidden = $(".favorites").hidden = !home;
    $("#recent").hidden = !home || !recent.length;
    $("#series").hidden = view !== "spielereihen";
    $("#library-controls").hidden = view === "extras" || view === "spielereihen";
    $("#games-title span").textContent = views.find(a => a.dataset.view === view).textContent;
    for (const nav of views) {
      if (nav.dataset.view === view) nav.setAttribute("aria-current", "page");
      else nav.removeAttribute("aria-current");
    }
    let total = 0;
    for (const [id, game] of games) {
      const matchesView = view === "spiele" || (view === "favoriten" && favorites.has(id))
        || (view === "spielereihen" && game.item.dataset.series === "teddy")
        || (view === "extras" && game.genre === "extras");
      const matchesSearch = exactAlias
        ? game.aliases.includes(term) || normalize(game.title) === term
        : words.every(word => game.terms.includes(word));
      const visible = matchesView && (genre === "alle" || genre === game.genre) && matchesSearch;
      game.item.hidden = !visible;
      if (visible && !(home && game.genre === "extras")) total++;
    }
    for (const section of sections) {
      section.hidden = !section.querySelector("li:not([hidden])");
      section.querySelector("h3").hidden = view === "extras" || view === "spielereihen";
    }
    genreSelect.value = genre;
    for (const button of filters) button.setAttribute("aria-pressed", button.dataset.filter === genre);
    $("#game-results").textContent = home ? total + " Spiele" : total === 1 ? "1 Treffer" : total + " Treffer";
    $("#reset-filters").hidden = home || !total;
    $("#empty").hidden = total !== 0;
    const noFavorites = view === "favoriten" && !favorites.size;
    $("#empty p").textContent = noFavorites
      ? "Noch keine Favoriten. Mit dem Herzen auf einer Spielkarte merkst du dir ein Spiel."
      : "Ted hat nichts gefunden. Er hat allerdings auch nicht besonders lange gesucht.";
    $("#reset-search").textContent = query ? "Suche zurücksetzen"
      : noFavorites ? "Spiele entdecken" : "Genre zurücksetzen";
    $("#game-search").classList.toggle("filled", Boolean(search.value));
    showSearchJoke(term);
  }

  function updateURL(push = false) {
    const url = new URL(location.href);
    const params = url.searchParams;
    if (genre === "alle") params.delete("kategorie");
    else params.set("kategorie", genre);
    if (search.value.trim()) params.set("suche", search.value.trim());
    else params.delete("suche");
    url.hash = view === "spiele" ? "" : view;
    if (url.href !== location.href) {
      try { history[push ? "pushState" : "replaceState"](null, "", url); } catch { /* Lokale Vorschau */ }
    }
    updateCatalog();
  }
  function fromURL() {
    const params = new URLSearchParams(location.search);
    view = views.find(a => a.hash === location.hash)?.dataset.view || "spiele";
    genre = filters.some(b => b.dataset.filter === params.get("kategorie")) &&
      !["extras", "spielereihen"].includes(view) ? params.get("kategorie") : "alle";
    search.value = params.get("suche") || "";
    if (search.value) openSearch(false);
    else closeSearch();
    updateCatalog();
  }
  function navigate(target) {
    view = target;
    search.value = "";
    genre = "alle";
    closeSearch();
    updateURL(true);
    $("#spiele").focus({ preventScroll: true });
    $("#spiele").scrollIntoView();
  }
  for (const link of views) link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.dataset.view);
  });
  window.addEventListener("popstate", fromURL);
  function setGenre(value) {
    genre = value;
    updateURL();
    $("#spiele").scrollIntoView();
  }
  for (const button of filters) button.onclick = () => setGenre(button.dataset.filter);
  genreSelect.onchange = () => setGenre(genreSelect.value);
  $("#reset-filters").onclick = () => navigate("spiele");

  function openSearch(focus = true) {
    $(".tools").classList.add("expanded");
    $("#open-search").setAttribute("aria-expanded", "true");
    if (focus) search.focus();
  }
  function closeSearch() {
    $(".tools").classList.remove("expanded");
    $("#open-search").setAttribute("aria-expanded", "false");
  }
  function clearSearch() {
    search.value = "";
    updateURL();
    closeSearch();
    ($("#open-search").offsetWidth ? $("#open-search") : search).focus();
  }
  $("#open-search").onclick = () => openSearch();
  $("#close-search").onclick = clearSearch;
  $("#reset-search").onclick = () => {
    if (search.value.trim()) return clearSearch();
    if (view === "favoriten" && !favorites.size) return navigate("spiele");
    setGenre("alle");
  };
  search.oninput = () => {
    updateURL();
    window.scrollTo(0, 0);
  };
  $("#game-search").onsubmit = event => {
    event.preventDefault();
    search.blur();
    $("#spiele").scrollIntoView();
  };
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && ($(".tools").classList.contains("expanded") || document.activeElement === search)) clearSearch();
    if (event.key === "/" && document.activeElement !== search && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      openSearch();
    }
  });

  document.addEventListener("click", event => {
    const button = event.target.closest(".save");
    if (!button) return;
    const id = button.closest("[data-game]").dataset.game;
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    save("favorites", [...favorites]);
    syncHearts();
    if (view === "favoriten") {
      updateCatalog();
      const other = [...document.querySelectorAll(".category .save")].find(b => b.offsetWidth);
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
    const link = event.target.closest("a.project");
    if (!link || event.defaultPrevented || event.button > 1) return;
    const id = link.closest("[data-game]").dataset.game;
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
    $("#spiele").focus();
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
