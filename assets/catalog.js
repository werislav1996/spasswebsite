const search = document.querySelector("#search-input");
const controls = document.querySelector("#library-controls");
const filters = [...controls.querySelectorAll("[data-filter]")];
const categories = [...document.querySelectorAll("[data-category]")];
const results = document.querySelector("#game-results");
const reset = document.querySelector("#reset-filters");

function normalize(text, expandUmlauts = false) {
  const lowercase = text.toLocaleLowerCase("de").normalize("NFC");
  const german = expandUmlauts
    ? lowercase.replaceAll("ä", "ae").replaceAll("ö", "oe").replaceAll("ü", "ue")
    : lowercase;
  return german.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ß", "ss")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

const entries = categories.map((section) => ({
  section,
  cards: [...section.querySelectorAll(".projects > li")].map((item) => ({
    item,
    searchText: [normalize(item.textContent), normalize(item.textContent, true)]
  }))
}));

const params = new URLSearchParams(window.location.search);
let category = params.get("kategorie");
if (!filters.some((button) => button.dataset.filter === category)) category = "alle";
search.value = params.get("suche") ?? "";

function updateCatalog() {
  const query = search.value.trim();
  const words = normalize(query).split(" ");
  let total = 0;

  for (const { section, cards } of entries) {
    const categoryMatches = category === "alle" || category === section.dataset.category;
    let visible = 0;

    for (const { item, searchText } of cards) {
      const matches = categoryMatches && words.every((word) =>
        searchText.some((text) => text.includes(word)));
      item.hidden = !matches;
      if (matches) visible++;
    }

    section.hidden = visible === 0;
    total += visible;
  }

  for (const button of filters) {
    button.setAttribute("aria-pressed", button.dataset.filter === category);
  }

  results.textContent = total === 0 ? "Keine Spiele gefunden."
    : total === 1 ? "1 Spiel" : `${total} Spiele`;
  reset.hidden = !query && category === "alle";

  const url = new URL(window.location.href);
  if (category === "alle") url.searchParams.delete("kategorie");
  else url.searchParams.set("kategorie", category);
  if (query) url.searchParams.set("suche", query);
  else url.searchParams.delete("suche");
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}

for (const button of filters) {
  button.addEventListener("click", () => {
    category = button.dataset.filter;
    updateCatalog();
  });
}

search.addEventListener("input", updateCatalog);
reset.addEventListener("click", () => {
  category = "alle";
  search.value = "";
  updateCatalog();
  search.focus();
});

updateCatalog();
document.querySelector("#game-search").hidden = false;
controls.hidden = false;
