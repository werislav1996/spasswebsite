"""Ab Projektstamm mit python -X utf8 tests/martin-drive.browser.py starten.

Chrome mit leeren Profilen. Die Bildfolge ist vorgegeben, kein Leistungstest.
"""
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, path):
        return super().translate_path(urlsplit(path).path.removeprefix("/spasswebsite"))


# Nur den Spiel-Callback takten. Eingabe, Bank, Spielschritt, Ton und Canvas
# bleiben im Browser. Nach resume beginnt die Zeitbasis bei null. Eine zusätzliche
# Mikrosekunde hält die letzte Addition knapp oberhalb der Rundungsgrenze.
CLOCK = """
const nativeRAF = requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => {
  if (cb.name !== 'frame') return nativeRAF(cb);
  window.gameFrame = cb;
  return 1;
};
window.initDrive = () => {
  const {game,view} = martinCity;
  const test = window.drive = {updates:0, draws:0, game};
  const update = game.update.bind(game), draw = view.draw.bind(view), tick = MC.Sound.prototype.tick;
  game.update = (dt,input) => {
    if (dt !== MC.CONFIG.step) throw Error('Variabler Zeitschritt');
    if (test.pilot) input=test.pilot();
    test.input = input;
    test.updates++;
    return update(dt,input);
  };
  view.draw = (...args) => {test.draws++; return draw(...args)};
  MC.Sound.prototype.tick = function(g) {test.sound=this;return tick.call(this,g)};
  test.sync = () => {gameFrame(0);test.ms=.001};
  test.advance = ([frames,hz]) => {
    const u=test.updates, d=test.draws;
    for(let i=0;i<frames;i++) gameFrame(test.ms+=1000/hz);
    return [test.updates-u,test.draws-d];
  };
  test.pose = () => {
    const c=game.currentCar();
    return [game.s.time,c.x,c.y,c.angle,c.course,c.speed,c.motion.roll,c.health];
  };
};
"""


def advance(page, steps, hz=60):
    frames, remainder = divmod(hz * steps, 60)
    assert remainder == 0
    actual = page.evaluate("drive.advance", [frames, hz])
    assert actual == [steps, frames], (hz, actual, steps, frames)


def drive(page, hz, mobile):
    page.evaluate("initDrive()")
    if mobile:
        page.locator("#free").tap()
        page.locator("#action").tap()
    else:
        page.locator("#new").click()
        page.keyboard.press("e")
    page.evaluate("drive.sync()")
    advance(page, 2, hz)
    assert page.evaluate("drive.game.s.player.inCar==='park-0' && drive.game.s.wanted===0")
    if mobile:
        session = page.context.new_cdp_session(page)

        def point(selector, finger, x=0, y=0):
            b = page.locator(selector).bounding_box()
            return dict(id=finger, x=b["x"] + (.5+x)*b["width"], y=b["y"] + (.5+y)*b["height"])

        def touch(kind, *points):
            session.send("Input.dispatchTouchEvent", dict(type=kind, touchPoints=list(points)))

        touch("touchStart", point("#stick", 1))
        touch("touchMove", point("#stick", 1, 0, .36))
    else:
        page.keyboard.down("s")
    advance(page, 30, hz)
    first = page.evaluate("drive.pose()")
    assert first[5] > 200 and not page.evaluate("drive.input.brake"), first
    if mobile:
        diagonal = point("#stick", 1, .25, .25)
        touch("touchMove", diagonal)
        touch("touchStart", diagonal, point("#brake", 2))
    else:
        page.keyboard.down("ArrowRight")
        page.keyboard.down("Space")
    advance(page, 6, hz)
    turn = page.evaluate("drive.pose()")
    assert page.evaluate("""drive.input.brake && drive.input.moveX>.6 && drive.input.moveY>.6 &&
                            drive.game.currentCar().handbrake && drive.game.currentCar().slide>0""")
    assert turn[3] < first[3] and 0 < turn[5] < first[5], (first, turn)
    if mobile:
        touch("touchCancel")
        advance(page, 2, hz)
        assert page.evaluate("!drive.input.brake && !drive.input.moveX && !drive.input.moveY")
        touch("touchStart", point("#stick", 1))
        advance(page, 2, hz)
        assert page.evaluate("drive.input.brake && drive.game.currentCar().handbrake")
        touch("touchEnd")
        page.locator("#pauseKey").tap()
    else:
        page.keyboard.press("p")  # Lenkung und Bremse bleiben physisch gedrückt.
    assert page.locator("#panel").get_attribute("data-dialog") == "pause"
    paused = page.evaluate("drive.pose()")
    assert page.evaluate("drive.advance([24,30])") == [0, 0]
    assert page.evaluate("drive.pose()") == paused
    assert page.evaluate("drive.sound.ctx && !drive.sound.running.size && !drive.sound.rev.gain.value")
    if mobile:
        page.get_by_text("Weiter", exact=True).tap()
    else:
        page.keyboard.press("p")
    page.evaluate("drive.sync()")
    advance(page, 2, hz)
    assert page.evaluate("!drive.input.brake && !drive.input.moveX && !drive.input.moveY")
    if not mobile:
        for key in ("s", "ArrowRight", "Space"):
            page.keyboard.up(key)
        page.keyboard.press("r")
        advance(page, 2, hz)
        assert page.evaluate("drive.game.s.radio===2 && drive.sound.channel===2")
        page.keyboard.down("a")
        page.evaluate("window.dispatchEvent(new Event('blur'))")
        assert page.locator("#veil").is_visible()
        page.get_by_role("button", name="Ton ausschalten").click()
        page.get_by_text("Weiter", exact=True).click()
        page.evaluate("drive.sync()")
        advance(page, 2, hz)
        assert page.evaluate("drive.sound.muted && !drive.sound.running.size && !drive.input.moveX")
        page.keyboard.up("a")
    return first, turn


def seering(page):
    page.reload()
    page.evaluate("initDrive()")
    page.locator("#free").click()
    page.keyboard.press("e")
    page.evaluate("drive.sync()")
    advance(page, 1)
    page.keyboard.press("t")
    page.get_by_text("Seering bei Rot", exact=True).click()
    page.get_by_text("Annehmen", exact=True).click()
    # Ab hier nur Richtungsvektor und Bremse vorgeben. Kein Versetzen, kein
    # Ausblenden des Verkehrs. Jeder Bildaufruf umfasst sechs Spielschritte.
    page.evaluate("""() => {
      drive.sync();
      const g=drive.game, s=g.s, p=s.player;
      const waypoints=[{x:419,y:667,r:45},{x:400,y:1880,r:58},{x:1990,y:1880,r:30}];
      drive.pilot=()=>{
        if(waypoints.length && MC.distance(p,waypoints[0])<waypoints[0].r)waypoints.shift();
        const q=waypoints[0] || (s.call?.part && g.target());
        if(!q)return {brake:true};
        const d=MC.distance(p,q), gain=q.r?Math.min(waypoints.length===1?.9:.93,d/125):Math.min(.84,d/225);
        return {moveX:(q.x-p.x)*gain/d,moveY:(q.y-p.y)*gain/d};
      };
      for(let i=0;i<220 && (waypoints.length || g.currentCar().speed>1);i++)drive.advance([1,10]);
    }""")
    assert "Rennen starten" in page.locator("#context:visible").inner_text()
    page.keyboard.press("f")
    assert page.evaluate("drive.game.s.call?.car==='park-0'")
    for gate in ("Hafen", "Hotel", "Werkstatt", "Seering bei Rot"):
        gain = page.evaluate("""() => {
          const s=drive.game.s, part=s.call.part, cash=s.cash;
          for(let i=0;i<220 && s.call?.part===part;i++)drive.advance([1,10]);
          return s.cash-cash;
        }""")
        text = page.locator("#toast:visible").inner_text()
        assert text.startswith(gate) and "Vorsprung" in text, (gate, text)
    assert gain == 1300 and "+1300 CHF" in text, (gain, text)
    result = "s=>[s.call,s.assets.cityLife.runs[3],s.assets.best.call3,s.cash]"
    saved = page.evaluate(f"({result})(JSON.parse(localStorage.getItem('mc.harbour.v1.free')))")
    assert saved[:2] == [None, 1] and 0 < saved[2] <= 22
    page.reload()
    page.locator("#free").click()
    page.get_by_role("button", name="Freie Fahrt fortsetzen").click()
    page.evaluate("initDrive(); drive.sync()")
    advance(page, 6)
    assert page.evaluate(f"({result})(drive.game.s)") == saved
    print("OK", text, flush=True)


def saves(page):
    # Nur künstliche Stände im isolierten Profil. Beide Migrationen müssen den
    # exakten alten JSON-Text einmalig sichern, auch nach dem zweiten Speichern.
    page.evaluate("""() => {
      const g=drive.game;
      for(const free of [true,false]){
        g.start(free);
        const d=g.snapshot();
        d.cash=free?4321:1234;
        delete d.kitVersion;
        delete d.assets.career;
        d.assets.cityLife.version=1;
        d.assets.cityLife.runs.length=10;
        d.assets.cityLife.runs[3]=2;
        const k='mc.harbour.v1'+(free?'.free':'');
        const raw=JSON.stringify(d);
        localStorage.setItem(k,raw);
        sessionStorage.setItem(k,raw);
      }
    }""")
    for free in (False, True):
        for _ in range(2):
            page.reload()
            page.evaluate("initDrive()")
            if free:
                page.locator("#free").click()
                page.get_by_role("button", name="Freie Fahrt fortsetzen").click()
            else:
                page.locator("#continue").click()
            page.evaluate("drive.sync(); drive.game.save()")
            advance(page, 2)
            assert page.evaluate("""free=>{
              const s=drive.game.s, k='mc.harbour.v1'+(free?'.free':'');
              const saved=JSON.parse(localStorage.getItem(k)), old=sessionStorage.getItem(k);
              return s.freePlay===free && s.cash===(free?4321:1234) && saved.cash===s.cash &&
                s.assets.cityLife.runs[3]===2 && saved.assets.cityLife.runs.length===30 &&
                saved.assets.career && saved.kitVersion===44 &&
                ['.before44','.beforeCity20'].every(suffix=>localStorage.getItem(k+suffix)===old);
            }""", free)
    assert page.evaluate("JSON.parse(localStorage.getItem('mc.harbour.v1')).cash===1234")


def main():
    root = Path.cwd()
    assert (root / "martin-city.html").is_file(), "Im Projektstamm ausführen"
    errors = []
    with ExitStack() as stack:
        server = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", 0), partial(Files, directory=root)))
        Thread(target=server.serve_forever, daemon=True).start()
        stack.callback(server.shutdown)
        pw = stack.enter_context(sync_playwright())
        browser = pw.chromium.launch(channel="chrome")
        print("Chrome", browser.version, flush=True)
        reference = None
        for width, height, hz in [(1366, 768, 30), (1366, 768, 60), (1366, 768, 120), (390, 844, 60), (844, 390, 60)]:
            mobile = width < 1000
            page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile, has_touch=mobile)
            page.set_default_timeout(6000)
            page.on("pageerror", lambda e: errors.append(e.stack))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
            page.add_init_script(CLOCK)
            page.goto(f"http://127.0.0.1:{server.server_port}/spasswebsite/martin-city.html")
            poses = drive(page, hz, mobile)
            if not mobile:
                reference = reference or poses
                assert poses == reference, (hz, poses, reference)
                if hz == 60:
                    seering(page)
                    saves(page)
            assert not errors, errors
            print("OK", width, height, hz, "Hz", [round(p[5], 2) for p in poses], flush=True)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
