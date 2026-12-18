"""Run with python tests/catalog-browser.py and Playwright for Python plus Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("CATALOG_SHOTS")
VIEWPORTS = [(1920, 1080), (1366, 768), (768, 1024), (390, 844), (360, 800), (844, 390)]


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


def check_layout(page, width, height, theme):
    page.set_viewport_size({"width": width, "height": height})
    page.emulate_media(color_scheme=theme)
    page.goto(base)
    page.evaluate("""async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].filter(i => i.width && i.getBoundingClientRect().top < innerHeight)
        .map(i => i.decode()));
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("""() => [...document.querySelectorAll('.project-title, .project, nav a, .hero h2')]
        .every(x => x.scrollWidth <= x.clientWidth + 1)""")
    assert page.locator(".projects li").count() == 60
    assert page.locator("#game-results").inner_text() == "59 Spiele"
    assert page.locator('[data-category="arcade"] [data-game="flappy-ted"] a').get_attribute("href") == "flappy-ted/index.html"
    assert page.locator(".favorite-grid li").count() == 4
    assert page.locator(".project-image").evaluate_all("""imgs => imgs.every(i =>
        Math.abs(i.width / i.height - 16/9) < 0.03)""")
    assert page.evaluate("""() => [...document.querySelectorAll('.projects li')].every(item =>
        item.querySelector('.save').getBoundingClientRect().bottom <=
        item.querySelector('.project-description').getBoundingClientRect().top + 1)""")
    assert page.locator("#theme").get_attribute("title").startswith("Helles" if theme == "dark" else "Dunkles")
    if SHOTS:
        file = Path(SHOTS) / f"{width}x{height}-{'dunkel' if theme == 'dark' else 'hell'}.jpg"
        page.screenshot(path=file, quality=93)
    if width == 390:
        page.locator(".favorites .next").click()
        page.wait_for_function("document.querySelector('.favorite-grid').scrollLeft > 100")
        page.locator("#open-search").click()
        page.locator("#search-input").fill("Burger")
        page.locator(".select-filter select").select_option("sport")
        assert results(page) == ["martin-kart"]
        page.locator("#close-search").click()
        page.locator("nav [data-view=spiele]").click()


def results(page):
    return page.locator(".projects li:visible").evaluate_all("items => items.map(item => item.dataset.game)")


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
    page.goto(base)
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
    assert results(page) == ["ted-invaders", "ted-shooter"]
    page.locator("[data-filter=action]").click()
    assert results(page) == ["ted-shooter"]
    page.locator("[data-filter=arcade]").click()
    assert results(page) == ["ted-invaders"]
    assert invaders.locator(".save").get_attribute("aria-pressed") == "false"
    invaders.locator(".save").click()
    page.locator("nav [data-view=favoriten]").click()
    assert results(page) == ["ted-invaders", "ted-shooter"]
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
    page.locator(".recent-grid [data-game=ted-invaders] .save").click()
    assert invaders.locator(".save").get_attribute("aria-pressed") == "false"
    assert shooter.locator(".save").get_attribute("aria-pressed") == "true"


def check_catalog(page):
    page.set_viewport_size({"width": 1366, "height": 768})
    page.goto(base)
    assert page.locator('[data-category="raetsel"] [data-game="meowsweeper"] a').get_attribute("href") == "meowsweeper/index.html"
    page.evaluate("Promise.all([...document.images].map(img => {img.loading='eager'; return img.decode()}))")
    assert page.evaluate("""() => {
      const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
      return ids.length === new Set(ids).size && [...document.querySelectorAll('.project')].every(a =>
        a.closest('li').querySelector('img').alt === '' && a.querySelector('.project-title').id === a.getAttribute('aria-labelledby'));
    }""")
    assert len(set(page.locator(".projects a").evaluate_all("links => links.map(a => a.href)"))) == page.locator(".projects li").count()
    assert page.locator('[data-category="arcade"] [data-game="tedger"] a').get_attribute("href") == "tedger/index.html"
    assert page.locator('[data-category="arcade"] [data-game="donkey-ted"] a').get_attribute("href") == "donkey-ted/index.html"
    for category, game, folder in [
        ("raetsel", "feline-rider", "feline-rider"),
        ("sport", "nassfutter-sports", "nassfutter-sports"),
        ("sport", "trials-and-errors", "trials-and-errors"),
        ("arcade", "gold-meiner", "gold-meiner"),
        ("arcade", "hau-den-martin", "hau-den-martin"),
        ("arcade", "ted-snake", "ted-snake"),
        ("arcade", "ted-invaders", "ted-invaders"),
        ("action", "crimson-ted", "crimson-ted"),
        ("action", "left-4-ted", "left-4-ted"),
        ("action", "miaulennium", "miaulennium"),
        ("action", "serious-ted", "serious-ted"),
        ("action", "heli-ted", "heli-ted"),
        ("action", "house-of-the-ted", "house-of-the-ted"),
        ("action", "overlord", "operation-overlord"),
        ("action", "max-pain", "max-pain"),
        ("strategie", "motherlode", "motherlode"),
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
            assert results(page) == expected, alias
    for query, expected in [("Martin", "martin-city"), ("Zombie", "ted-zombies"), ("Bowling Golf", "nassfutter-sports"), ("Left 4 Ted", "left-4-ted"), ("Rätsel", "purrtal"),
                            ("Kartonphysik", "feline-rider"), ("Gold Miner", "gold-meiner"), ("Dosenrausch", "gold-meiner"),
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
    page.locator("[data-filter=sport]").click()
    assert results(page) == ["martin-kart"]
    page.reload()
    assert results(page) == ["martin-kart"]
    page.locator("#reset-filters").click()
    page.locator("nav [data-view=spielereihen]").click()
    assert results(page) == ["ted-zombies", "teddy", "overlord", "boarding"]
    page.locator("nav [data-view=extras]").click()
    assert results(page) == ["martin"]
    page.locator("nav [data-view=spiele]").click()
    # The stretched link covers the artwork and action. The heart remains a separate button.
    assert page.evaluate("""() => {
        const card = document.querySelector('.favorite-grid li');
        card.scrollIntoView({block: 'center'});
        return ['img', '.project-description', '.project-arrow', '.save'].every(selector => {
            const box = card.querySelector(selector).getBoundingClientRect();
            const target = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return target.closest(selector === '.save' ? 'button' : 'a') !== null;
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
    page.locator("#brand").click(click_count=5)
    assert "geweckt" in page.locator("#toast").inner_text()
    assert page.locator("#year").inner_text() == page.evaluate("String(new Date().getFullYear())")
    assert not page.locator("#recent").is_visible()
    # Only replace the destinations for the history test. The browser still navigates on every click.
    page.route("**/*", lambda r: r.fulfill(body="<title>Test</title>", content_type="text/html")
               if r.request.is_navigation_request() and r.request.url != base else r.continue_())
    for game in ["tedris", "tedris", "ted-zombies", "teddy", "martin-city", "teddlings", "boarding",
                 "martin-kart", "tedris", "ted-defense"]:
        page.locator(f".projects [data-game={game}] a").click()
        page.wait_for_url(lambda url: url != base)
        page.goto(base)
    assert "Produktivität" in page.locator("#toast").inner_text()
    assert page.locator(".recent-grid li").evaluate_all("els => els.map(x => x.dataset.game)") == [
        "ted-defense", "tedris", "martin-kart", "boarding", "teddlings", "martin-city"]
    page.locator("#random").click()
    page.wait_for_url(lambda url: url != base)
    assert not page.url.endswith("ted-defense.html")
    page.goto(base)
    page.locator("#clear-history").click()
    page.reload()
    assert not page.locator("#recent").is_visible()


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
    print("Katalog, Suche, Navigation, Speicher, TED INVADERS, TED ’EM UP, beide Jagdmodi und 12 Layouts geprüft.")
