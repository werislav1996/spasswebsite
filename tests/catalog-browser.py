"""Run with python tests/catalog-browser.py and Playwright for Python plus Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("CATALOG_SHOTS")
VIEWPORTS = [(320, 680), (1024, 768), (1920, 1080), (1366, 768), (768, 1024), (390, 844), (360, 800), (844, 390)]


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/spasswebsite")
        return super().do_GET()

    def copyfile(self, source, outputfile):
        # Navigation can cancel lazy thumbnail requests before the last bytes arrive.
        try:
            super().copyfile(source, outputfile)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass

    def log_message(self, *args):
        pass


LOCAL = {"nassfutter-duels", "hau-den-martin", "ted-snake", "ted-pinball", "house-of-the-ted",
         "mortal-tedbat", "nassfutter-sports", "trials-and-errors", "dianas-road-rage", "martin-kart", "ted-wars"}


def check_layout(page, width, height, theme):
    page.set_viewport_size({"width": width, "height": height})
    page.emulate_media(color_scheme=theme)
    page.goto(base)
    page.evaluate("document.fonts.ready")
    assert page.locator("#start").is_visible() and not page.locator("#spiele").is_visible()
    assert page.locator("#search-input").is_visible()
    assert page.locator("#open-search").is_visible() == (width <= 880)
    assert page.locator(".new-grid li").count() == 6
    assert page.locator(".favorite-grid li").count() == 6
    assert page.locator("#theme").get_attribute("title").startswith("Helles" if theme == "dark" else "Dunkles")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if SHOTS:
        page.screenshot(path=file_name(width,height,theme,"start"),quality=93)
    if width == 390:
        page.locator("#new .next").click()
        page.wait_for_function("document.querySelector('.new-grid').scrollLeft > 100")
        page.locator("#open-search").click()
        assert page.evaluate("document.activeElement.id === 'search-input'")
    page.locator(".hero [data-view=spiele]").click()
    assert page.locator("#spiele").is_visible() and len(results(page)) == 65
    assert page.locator("#game-results").inner_text() == "65"
    assert page.locator(".projects li").count() == 66
    assert page.locator(".projects li:visible").evaluate_all("""cards => {
      const first = cards[0].offsetTop;
      const count = cards.filter(c => c.offsetTop === first).length;
      return count === (innerWidth <= 650 ? 2 : innerWidth <= 1020 ? 3 : innerWidth <= 1260 ? 4 : innerWidth < 1520 ? 5 : 6)
        && cards.every(c => c.scrollWidth <= c.clientWidth + 1);
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator(".projects img").evaluate_all("""imgs=>imgs.every(i=>!i.width || Math.abs(i.width/i.height-16/9)<.04)""")
    if SHOTS:
        page.screenshot(path=file_name(width,height,theme,"spiele"),quality=93)
    page.locator("[data-layout=list]").click()
    assert page.locator(".projects.list").is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("[data-layout=grid]").click()


def file_name(width, height, theme, mode):
    return Path(SHOTS) / f"{width}x{height}-{theme}-{mode}.jpg"


def check_library(page, touch=False):
    page.goto(base)
    activate = lambda selector: page.locator(selector).tap() if touch else page.locator(selector).click()
    page.fill("#search-input","Ted")
    activate("#multiplayer")
    activate("#close-search")
    assert set(results(page)) == LOCAL and page.url.endswith("?lokal=1#spiele")
    activate("nav [data-view=start]")
    activate("#new .more")
    assert page.url == base + "#spiele"
    assert results(page)[:7] == ["fehldruck","tedolution","black-white-ted","nassfutter-sports","nassfutter-duels","nintenteds","the-last-can"]
    assert len(set(page.locator(".projects li").evaluate_all("items=>items.map(i=>i.dataset.release)"))) == 66
    activate("[data-order=abc]")
    assert page.locator(".projects li:visible .project-title").evaluate_all("""items=>{
      const titles=items.map(i=>i.textContent.trim().replace(/\\s+/g," "));
      const byName=new Intl.Collator("de-CH",{numeric:true,sensitivity:"base"});
      return titles.every((t,i)=>!i||byName.compare(titles[i-1],t)<=0);
    }""")
    activate("#multiplayer")
    assert set(results(page)) == LOCAL
    assert page.locator(".projects .players:visible").count() == len(LOCAL)
    activate("[data-layout=list]")
    page.reload()
    assert set(results(page)) == LOCAL and page.locator(".projects.list").is_visible()
    assert page.locator("[data-order=abc]").get_attribute("aria-pressed") == "true"
    page.fill("#search-input","Left 4 Ted")
    assert not results(page)
    activate("#reset-search")
    assert set(results(page)) == LOCAL
    activate("[data-order=neu]")
    assert results(page)[:2] == ["nassfutter-sports","nassfutter-duels"]
    activate("#multiplayer")
    activate("[data-layout=grid]")
    activate(".projects [data-game=ted-wars] .info")
    assert "am selben Gerät" in page.inner_text("#detail-tag")
    assert page.locator("#detail-play").get_attribute("href").endswith("/ted-wars.html")
    page.keyboard.press("Escape")
    assert not page.locator("#details").is_visible()
    activate("nav [data-view=start]")
    activate("#together .more")
    assert set(results(page)) == LOCAL
    page.go_back()
    assert page.locator("#start").is_visible()
    activate("#start [data-genre=sport]")
    assert len(results(page)) == 5
    page.goto(base + "index.html#the-last-can-title")
    assert page.locator(".projects [data-game=the-last-can]").is_visible()


def results(page):
    return page.locator(".projects li:visible").evaluate_all("items => items.map(item => item.dataset.game)")


def check_search_reset(page, touch):
    def activate(selector):
        target = page.locator(selector)
        target.tap() if touch else target.click()

    page.goto(base + "#spiele")
    activate(".projects [data-game=martin-kart] .save")
    for view in ["spiele", "favoriten"]:
        activate(f"nav [data-view={view}]")
        before = results(page)
        for action in ["#close-search", "#reset-search"]:
            if page.locator("#open-search").is_visible():
                activate("#open-search")
            page.locator("#search-input").fill("keinTreffer927")
            assert not results(page) and page.locator("#empty").is_visible()
            assert page.locator("#reset-search").inner_text() == "Suche zurücksetzen"
            activate(action)
            assert results(page) == before
            assert page.locator("#search-input").input_value() == ""
            assert page.locator("nav [aria-current=page]").get_attribute("data-view") == view
            assert page.url == base + "#" + view
            page.reload()
            assert results(page) == before
    assert before == ["martin-kart"]
    # Ein gesetztes Genre überlebt das Leeren der Suche. Eine leere Kategorie bleibt bedienbar.
    page.goto(base + "?kategorie=sport&suche=keinTreffer927#favoriten")
    activate("#reset-search")
    assert results(page) == ["martin-kart"] and page.url == base + "?kategorie=sport#favoriten"
    page.goto(base + "?kategorie=action#favoriten")
    assert page.locator("#reset-search").inner_text() == "Alle Spiele anzeigen"
    activate("#reset-search")
    assert results(page) == ["martin-kart"] and page.url == base + "#favoriten"
    activate(".projects [data-game=martin-kart] .save")
    assert page.locator("#reset-search").inner_text() == "Spiele entdecken"
    activate("#reset-search")
    assert page.url == base + "#spiele" and len(results(page)) == 65


def check_game_updates(page):
    # Vorhandene Favoriten und Verlauf verweisen auch nach der Umbenennung auf dieselbe Karte.
    page.goto(base)
    page.evaluate("""() => {
      for (const key of ['favorites', 'recent'])
        localStorage.setItem('nassfutter.' + key, JSON.stringify(['ted-shooter']));
    }""")
    page.reload()
    for game, path in [("ted-shooter", "ted-shooter.html"), ("moorhuhn", "federjagd/"),
                       ("teds-pro-skater", "teds-pro-skater.html"), ("tedagotchi", "tedagotchi/index.html")]:
        assert page.locator(f'.projects [data-game="{game}"] a').get_attribute("href") == path
    shooter = page.locator(".projects [data-game=ted-shooter]")
    assert "Classic" in page.locator("#moorhuhn-description").inner_text()
    assert shooter.locator(".save").get_attribute("aria-pressed") == "true"
    assert page.locator(".recent-grid [data-game=ted-shooter] .project-title").inner_text() == "TED ’EM UP"
    page.keyboard.press("/")
    for query in ["Ted Shooter", "TED ’EM UP", "Ted 'em Up", "Ted em Up", "Feierabend gestrichen"]:
        page.locator("#search-input").fill(query)
        assert results(page) == ["ted-shooter"], query
    shooter.locator("a").click()
    page.wait_for_url(base + "ted-shooter.html")
    page.wait_for_selector("#startMission:enabled")
    assert page.locator("#gameTitle").text_content() == "TED ’EM UP"
    page.goto(base+"#spiele")
    page.locator(".projects [data-game=moorhuhn] a").click()
    page.wait_for_url(base + "federjagd/")
    for button, variant in [("#start-classic", "classic"), ("#start", "redemption")]:
        page.locator(button).click()
        page.wait_for_selector(f'body[data-mode="playing"] #game[data-variant="{variant}"]')
        page.locator("#pause").click()
        page.locator("#back-to-menu").click()
        page.wait_for_selector("#game[data-variant=menu]")
    page.goto(base)
    assert page.locator(".recent-grid li").evaluate_all("els => els.map(x => x.dataset.game)") == [
        "moorhuhn", "ted-shooter"]
    assert shooter.locator(".save").get_attribute("aria-pressed") == "true"

    # Der heutige Titel und der frühere Name gehören zu zwei getrennten Karten.
    invaders = page.locator(".projects [data-game=ted-invaders]")
    page.keyboard.press("/")
    page.locator("#search-input").fill("Ted Invaders")
    page.reload()
    assert set(results(page)) == {"ted-invaders", "ted-shooter"}
    page.goto(base+"?kategorie=action&suche=Ted+Invaders#spiele")
    assert results(page) == ["ted-shooter"]
    page.goto(base+"?kategorie=arcade&suche=Ted+Invaders#spiele")
    assert results(page) == ["ted-invaders"]
    assert invaders.locator(".save").get_attribute("aria-pressed") == "false"
    invaders.locator(".save").click()
    page.locator("nav [data-view=favoriten]").click()
    assert set(results(page)) == {"ted-invaders", "ted-shooter"}
    page.evaluate("""() => localStorage.setItem('ted-invaders.preview.v1',
        JSON.stringify({best: 5, sound: false, mono: true}))""")
    invaders.locator("a").click()
    page.wait_for_url(base + "ted-invaders/index.html")
    page.wait_for_selector('body[data-mode="ready"]')
    assert page.evaluate("record === 5 && !enabled && mono")
    assert page.evaluate("[tedSoft, tedAlert].every(img => img.naturalWidth === 200)")
    page.locator("#play").click()
    page.keyboard.press("Space")
    page.wait_for_function("g.score === 10")
    page.locator("#pause").click()
    page.reload()
    assert page.evaluate("record === 10 && !enabled && mono")
    assert page.evaluate("JSON.parse(localStorage.getItem('ted-invaders.preview.v1')).best") == 5
    page.get_by_role("link", name="Zurück zum Spielekatalog").press("Enter")
    page.wait_for_url(base + "index.html#spiele")
    assert page.locator(".recent-grid li").evaluate_all("els => els.map(x => x.dataset.game)") == [
        "ted-invaders", "moorhuhn", "ted-shooter"]
    page.locator("nav [data-view=start]").click()
    page.locator(".recent-grid [data-game=ted-invaders] .save").click()
    assert invaders.locator(".save").get_attribute("aria-pressed") == "false"
    assert shooter.locator(".save").get_attribute("aria-pressed") == "true"


def check_catalog(page):
    page.set_viewport_size({"width": 1366, "height": 768})
    page.goto(base)
    page.locator("nav [data-view=spiele]").click()
    assert page.locator('.projects [data-category="raetsel"][data-game="meowsweeper"] a').get_attribute("href") == "meowsweeper/index.html"
    page.evaluate("Promise.all([...document.images].filter(img=>img.hasAttribute('src')).map(img => {img.loading='eager'; return img.decode()}))")
    assert page.evaluate("""() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      return ids.length === new Set(ids).size && [...document.querySelectorAll('.project')].every(a =>
        a.closest('li').querySelector('img').alt === '' && a.querySelector('.project-title').id === a.getAttribute('aria-labelledby'));
    }""")
    assert len(set(page.locator(".projects a").evaluate_all("links => links.map(a => a.href)"))) == page.locator(".projects li").count()
    assert page.locator('.projects [data-category="arcade"][data-game="tedger"] a').get_attribute("href") == "tedger/index.html"
    assert page.locator('.projects [data-category="arcade"][data-game="donkey-ted"] a').get_attribute("href") == "donkey-ted/index.html"
    for category, game, folder in [
        ("raetsel", "feline-rider", "feline-rider"),
        ("sport", "nassfutter-sports", "nassfutter-sports"),
        ("sport", "trials-and-errors", "trials-and-errors"),
        ("arcade", "gold-meiner", "gold-meiner"),
        ("arcade", "nassfutter-duels", "nassfutter-duels"),
        ("arcade", "hau-den-martin", "hau-den-martin"),
        ("arcade", "ted-snake", "ted-snake"),
        ("arcade", "ted-invaders", "ted-invaders"),
        ("action", "fehldruck", "fehldruck"),
        ("action", "tedolution", "tedolution"),
        ("action", "black-white-ted", "black-white-ted"),
        ("action", "crimson-ted", "crimson-ted"),
        ("action", "left-4-ted", "left-4-ted"),
        ("action", "miaulennium", "miaulennium"),
        ("action", "serious-ted", "serious-ted"),
        ("action", "heli-ted", "heli-ted"),
        ("action", "house-of-the-ted", "house-of-the-ted"),
        ("action", "overlord", "operation-overlord"),
        ("action", "max-pain", "max-pain"),
        ("strategie", "the-last-can", "the-last-can"),
        ("strategie", "motherlode", "motherlode"),
        ("strategie", "nintenteds", "nintenteds"),
        ("strategie", "talking-ted", "talking-ted"),
        ("abenteuer", "martin-und-ted", "martin-und-ted"),
        ("abenteuer", "lara-die-verlorene-dose", "lara-die-verlorene-dose"),
    ]:
        link = page.locator(f'.projects [data-game="{game}"] a')
        assert link.get_attribute("href") == f"{folder}/index.html", game
        assert link.evaluate("a => a.closest('[data-category]').dataset.category") == category, game
    for path in page.locator(".projects a").evaluate_all("links => links.map(a => a.getAttribute('href'))"):
        if not path.startswith("https:"):
            assert page.request.get(base + path).ok, path

    page.keyboard.press("/")
    search = page.locator("#search-input")
    assert search.evaluate("input => input === document.activeElement")
    for item in page.locator(".projects [data-alias]").evaluate_all(
            "els => els.map(e => [e.dataset.game, e.dataset.alias])"):
        for alias in item[1].split("|"):
            search.fill(alias)
            expected = ["ted-invaders", "ted-shooter"] if alias == "Ted Invaders" else [item[0]]
            assert set(results(page)) == set(expected), alias
    for query, expected in [("Aurelis IX", "tedolution"), ("Black White Ted", "black-white-ted"), ("Martin", "martin-city"), ("Zombie", "ted-zombies"), ("Münzschubsen", "nassfutter-duels"), ("Bowling Golf", "nassfutter-sports"), ("Left 4 Ted", "left-4-ted"), ("Rätsel", "purrtal"),
                            ("Kartonphysik", "feline-rider"), ("Gold Miner", "gold-meiner"), ("Dosenrausch", "gold-meiner"),
                            ("Nintenteds", "nintenteds"), ("Virtuelles Haustier", "nintenteds"),
                            ("Talking Ted", "talking-ted"), ("Telefon Sessel", "talking-ted"),
                            ("Last Boarding", "boarding"), ("PfaDE___unbekannt", None)]:
        search.fill(query)
        assert (expected in results(page)) if expected else (not results(page))
    assert page.locator("#empty").is_visible()
    page.locator("#reset-search").click()
    for word in ["Nassfutter", "Staubsauger", "Burger"]:
        search.fill(word)
        assert page.locator("#search-joke").is_visible()
    assert {"cut-the-burger", "martin-kart"}.issubset(results(page))
    page.goto(base+"?kategorie=sport&suche=Burger#spiele")
    assert results(page) == ["martin-kart"]
    page.reload()
    assert results(page) == ["martin-kart"]
    page.locator("nav [data-view=spiele]").click()
    page.locator("nav [data-view=spielereihen]").click()
    assert set(results(page)) == {"ted-zombies", "teddy", "overlord", "boarding"}
    page.locator("nav [data-view=extras]").click()
    assert results(page) == ["martin"]
    page.locator("nav [data-view=start]").click()
    # The stretched link covers the artwork and action. The heart remains a separate button.
    assert page.evaluate("""() => {
        const card = document.querySelector('.favorite-grid li');
        card.scrollIntoView({block: 'center'});
        return ['img', '.project-title', '.info', '.save'].every(selector => {
            const box = card.querySelector(selector).getBoundingClientRect();
            const target = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return target.closest(['.save','.info'].includes(selector) ? 'button' : 'a') !== null;
        });
    }""")
    heart = page.locator(".favorite-grid [data-game=martin-kart] .save")
    heart.focus()
    page.keyboard.press("Space")
    quote = page.locator("#quote").inner_text()
    page.locator("#theme").click()
    page.reload()
    assert page.locator("#quote").inner_text() != quote
    assert page.locator("html").get_attribute("data-theme") == "dark"
    assert heart.get_attribute("aria-pressed") == "true"
    page.locator("nav [data-view=favoriten]").click()
    assert results(page) == ["martin-kart"]
    page.locator(".projects .save:visible").click()
    assert not results(page) and page.locator("#empty").is_visible()
    page.locator("#reset-search").click()
    page.locator("nav [data-view=start]").click()
    page.locator("#brand").click(click_count=5)
    assert "geweckt" in page.locator("#toast").inner_text()
    assert page.locator("#year").inner_text() == page.evaluate("String(new Date().getFullYear())")
    assert not page.locator("#recent").is_visible()
    # Spielziele für den Zähltest abkürzen, die echte Extra-Seite vollständig öffnen.
    extra = base + "ein-herz-fuer-martin.html"
    page.route("**/*", lambda r: r.fulfill(body="<title>Test</title>", content_type="text/html")
               if r.request.is_navigation_request() and r.request.url not in (base, extra) else r.continue_())

    def stored():
        return page.evaluate("""() => ['starts', 'recent', 'achievement', 'favorites'].map(
            key => localStorage.getItem('nassfutter.' + key))""")

    for game in ["tedris", "tedris", "ted-snake", "teddy", "martin-city", "teddlings", "boarding",
                 "martin-kart", "tedris"]:
        page.locator("nav [data-view=spiele]").click()
        page.locator(f".projects [data-game={game}] a").click()
        page.wait_for_url(lambda url: url.split("#")[0] != base)
        page.goto(base)
    page.locator("nav [data-view=extras]").click()
    page.locator(".projects [data-game=martin] .save").click()
    before = stored()
    assert before[0] == "9" and before[2] is None
    page.locator(".projects [data-game=martin] a").click()
    page.wait_for_url(extra)
    assert stored() == before
    page.goto(base)
    assert stored() == before and "Produktivität" not in page.locator("#toast").text_content()
    assert page.locator(".projects [data-game=martin] .save").get_attribute("aria-pressed") == "true"
    page.locator("nav [data-view=spiele]").click()
    page.locator(".projects [data-game=ted-defense] a").click()
    page.wait_for_url(base + "ted-defense.html")
    assert stored()[0] == "10" and stored()[2] == "true"
    page.goto(base)
    assert "Produktivität" in page.locator("#toast").inner_text()
    assert stored()[2] == "false"
    assert page.locator(".recent-grid li").evaluate_all("els => els.map(x => x.dataset.game)") == [
        "ted-defense", "tedris", "martin-kart", "boarding", "teddlings", "martin-city"]
    # Das Extra liegt an letzter Stelle im Dokument, darf aber nie im Zufallspool landen.
    page.evaluate("Math.random = () => 0.999999")
    page.locator("#random").click()
    page.wait_for_url(lambda url: url.split("#")[0] != base)
    assert page.url not in (extra, base + "ted-defense.html")
    page.goto(base)
    page.locator("#clear-history").click()
    page.reload()
    assert not page.locator("#recent").is_visible()
    # Die neue Karte nutzt dieselbe Herz- und Verlaufslogik wie die übrigen Titel.
    page.locator("nav [data-view=spiele]").click()
    cat = page.locator(".projects [data-game=nintenteds]")
    cat.locator(".save").click()
    page.reload()
    assert cat.locator(".save").get_attribute("aria-pressed") == "true"
    cat.locator("a").click()
    page.wait_for_url(base + "nintenteds/index.html")
    page.goto(base)
    assert page.locator(".recent-grid [data-game=nintenteds] .project-title").inner_text() == "NINTENTEDS"
    page.locator(".saved-grid [data-game=nintenteds] .save").click()
    page.locator("#clear-history").click()


if __name__ == "__main__":
    # Chrome can request the entire thumbnail grid in one burst on reload.
    ThreadingHTTPServer.request_queue_size = 128
    server = ThreadingHTTPServer(("127.0.0.1", 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
    errors = []
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome")
        page = browser.new_page(reduced_motion="reduce")
        page.set_default_timeout(8000)
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        for width, height in VIEWPORTS:
            for theme in ["dark", "light"]:
                check_layout(page, width, height, theme)
        check_catalog(page)
        for width, height in [(1366, 768), (390, 844), (844, 390)]:
            touch = width < 1000
            search_page = browser.new_page(viewport={"width": width, "height": height},
                                           has_touch=touch, reduced_motion="reduce")
            search_page.set_default_timeout(8000)
            search_page.on("pageerror", lambda err: errors.append(str(err)))
            check_library(search_page, touch)
            check_search_reset(search_page, touch)
            search_page.close()
        updates = browser.new_page(viewport={"width": 1366, "height": 768}, reduced_motion="reduce")
        updates.set_default_timeout(10000)
        updates.on("pageerror", lambda err: errors.append(str(err)))
        updates.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        check_game_updates(updates)
        updates.close()
        page.add_init_script("""Object.defineProperty(window, "localStorage", {get() {throw Error("blocked")}})""")
        page.goto(base)
        page.locator(".favorite-grid .save").first.click()
        page.locator("nav [data-view=favoriten]").click()
        assert results(page) == ["martin-city"]
        page.add_init_script("Date.prototype.getHours = () => 2; Math.random = () => 0.1")
        page.goto(base)
        assert "schlafen" in page.locator("#toast").inner_text()
        assert not errors, errors
        browser.close()
    server.shutdown()
    print("Katalog, beide Suchaktionen, neun Starts plus Extra und Spiel, Navigation, Speicher, TED INVADERS, TED ’EM UP, beide Jagdmodi und 16 Layouts geprüft.")
