"""Martin City 2.0. Isolated Chrome sessions, HTTP below /spasswebsite/ and real input."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import mkdtemp
from threading import Thread
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = Path(mkdtemp(prefix="mc20-"))
print(out, flush=True)

class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, path):
        return super().translate_path(unquote(urlsplit(path).path).removeprefix("/spasswebsite"))

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Files, directory=root))
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
errors = []
with sync_playwright() as w:
    browser = w.chromium.launch(channel="chrome")
    print(browser.version)
    for width, height in [(1366, 768), (390, 844), (844, 390)]:
        mobile = width < 1000
        p = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile, has_touch=mobile)
        p.set_default_timeout(4000)
        p.on("pageerror", lambda e: (print(e.stack), errors.append(e.stack)))
        p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        p.add_init_script("""const native=requestAnimationFrame.bind(window);
        requestAnimationFrame=cb=>{if(cb.name==='frame'){window.tick=cb;return 1}return native(cb)};
        window.step=(n=4)=>{while(n--)tick(window.clock=(window.clock||performance.now())+1000/60)};
        window.setup=()=>{window.G=martinCity.game;window.S=G.s;window.V=martinCity.view;
          window.go=q=>{if(typeof q==='string')q=MC.loc(q);
          for(const a of [S.player,G.currentCar(),S.camera])if(a)Object.assign(a,{x:q.x,y:q.y,speed:0}); step()};step()}""")
        def tap(q):
            el = p.locator(q) if isinstance(q, str) else q
            if mobile:
                el.tap()
            else:
                el.click()
        def pick(label):
            tap(p.locator("#choices button").filter(has_text=label).first)
        def press(k):
            if mobile:
                tap({"t":"#phoneKey","p":"#pauseKey","m":"#mapKey","f":"#context","e":"#action"}[k])
            else:
                p.keyboard.press(k)
            p.evaluate("step()")
        def shot(name):
            p.screenshot(path=out / f"{name}-{width}.png")
            assert p.evaluate("!document.querySelector('#veil:not([hidden])') || panel.scrollWidth<=panel.clientWidth+1"), name
        if not mobile:
            p.goto(base+"index.html#spiele")
            tap(p.locator('[data-game="martin-city"] a.project').last)
            p.wait_for_url("**/martin-city.html")
        else:
            p.goto(base+"martin-city.html")
        tap("#free")
        p.evaluate("setup();S.cash=250000")
        press("t"); pick("Neue Aufträge"); shot("jobs")
        pick("Der verlorene Dienstwagen"); pick("Annehmen")
        assert p.evaluate("S.call.id===10")
        p.evaluate("go('club')");press("f")
        assert p.evaluate("S.call.part===1")
        press("t");pick("Auftrag abbrechen")
        press("p");pick("Karriere & Besitz");shot("career")
        pick("Kontakte & Gruppenruf");pick("Dianas Netzwerk")
        p.locator(".contactFace img").evaluate("node => node.decode()")
        assert p.locator(".contactFace img").evaluate("img=>img.naturalWidth>0 && img.width<=70")
        shot("contact")
        pick("Hauptquartier markieren");assert p.evaluate("S.pin.id==='club'")
        press("m");p.evaluate("step(10)");pick("Gebäude & Zeiten");pick("Villa Seerose")
        p.evaluate("go('villa')");press("f");press("f");pick("Villa Seerose kaufen");pick("Bestätigen");pick("Teds Zimmer betreten")
        p.evaluate("step()");shot("room")
        press("f");pick("Ted füttern");pick("Bestätigen");assert p.evaluate("S.assets.career.fed===1")
        pick("Zum Salon");p.evaluate("step()");tap("#quitRoom")
        p.evaluate("go(S.cars.find(c=>c.id==='park-0'))")
        press("e");p.evaluate("go('garage')");press("f");press("f");pick("Wagen übernehmen");pick("Bestätigen")
        press("f");pick("Kennzeichen ändern")
        p.locator("#plate").fill("MC-20");pick("prägen")
        assert p.evaluate("G.currentCar().plate==='MC-20'")
        pick("Nach draussen");p.reload();tap("#free");pick("Freie Fahrt fortsetzen")
        p.evaluate("setup()")
        assert p.evaluate("G.currentCar().plate==='MC-20'&&S.assets.homes.includes('villa')")
        if not mobile:
            p.evaluate("G.exitCar(true); S.streetClock.next=99999; S.wanted=0; step()")
            press("m");pick("Gebäude & Zeiten");pick("Ted fragen");pick("Hauptquartier markieren")
            assert p.evaluate("S.pin.id==='cats'&&!S.assets.career.hideout")
            for room in p.evaluate("Object.keys(MC.Extra.rooms)"):
                p.evaluate("""id=>{MC.Transit.setHour(G,id==='club'?20:12);go(id)}""", room)
                assert p.evaluate("MC.Extra.roomAt(G)") == room, room
                press("f")
                assert p.locator("#hud").evaluate("el=>el.classList.contains('inside')"), room
                p.keyboard.down("w");p.evaluate("step(66)");p.keyboard.up("w");press("f")
                assert p.locator("#panel").get_attribute("data-dialog")=="store", room
                pick("Nach draussen")
            assert p.evaluate("S.assets.career.hideout")
            p.evaluate("S.night.done=MC.Night.ids.slice(0,4); MC.Transit.setHour(G,21); go('club')")
            press("f");pick("Gebäude betreten");press("f");pick("Nach draussen")
            p.evaluate("""()=>{
              for(const q of MC.Region.places){go(q.door);if(MC.Region.room(G)!==q)throw Error(q.id);
                 const r=MC.Rooms.enter(q.id,G); MC.Rooms.move(r,.1,{moveY:-1}); MC.Rooms.draw(document.querySelector('#game'),r,G)}
              for(const j of MC.Errands.jobs){G.start(true);S=G.s;MC.Calls.start(G,j.id);go(G.target());V.draw(G,.02)}
              for(const site of MC.Encounters.sites.filter(v=>v.kind)){
                G.start(true);S=G.s;go(site);MC.Encounters.begin(G,site);S.time+=4;step();V.draw(G,.02)}
              G.start(true);S=G.s;go('marina')
            }""")
            press("f");assert p.evaluate("!!S.boat");shot("boat");press("e")
            assert p.evaluate("!S.boat")
            p.evaluate("go(S.cars.find(v=>v.type===34))")
            press("e");press("h")
            assert p.evaluate("S.priorityUntil>S.time&&S.wanted===0&&G.currentCar().type===34")
            shot("patrol");press("e")
            p.evaluate("""()=>{const d=G.snapshot();delete d.assets.career;d.assets.cityLife.version=1;d.assets.cityLife.runs.length=10;
              localStorage.setItem('mc.harbour.v1.free',JSON.stringify(d));G.s.mode='menu'}""")
            p.reload();tap("#free");pick("Freie Fahrt fortsetzen");p.evaluate("setup();G.save();step()")
            assert p.evaluate("""JSON.parse(localStorage.getItem('mc.harbour.v1.free.beforeCity20')).assets.cityLife.runs.length===10&&S.assets.cityLife.runs.length===30""")
        assert not errors, errors
        print("OK", width, height, flush=True)
        p.close()
    browser.close()
server.shutdown()
