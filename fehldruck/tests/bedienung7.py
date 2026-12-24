"""Standard-Gamepad in Chrome simulieren und Funk mit realen Touch-Ereignissen prüfen.

Das Spiel läuft mit seiner normalen Render- und Eingabeschleife. Ein Einstieg vor
dem Werksruf und einer am Drehschloss verkürzen die Wege zwischen den Prüfungen.
Es werden keine physischen Eingabegeräte vorausgesetzt.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler, GAME, Run


# Dem Spiel wird das Browserformat des verbreiteten Standardlayouts angeboten.
# Die Oberfläche erhält keine nachgebauten Aktionen oder Menüklicks.
PAD = """
const device=window.virtualPad={
 index:0,id:'Testgerät',mapping:'standard',axes:[0,0,0,0],connected:true,
 buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))
}
window.polls=0
Object.defineProperty(navigator,'getGamepads',{configurable:true,value(){
 window.polls++;return [device.connected?device:null,null,null,null]
}})
window.samplePad=async({buttons=[],axes=[0,0,0,0],connected=true,frames=2})=>{
 device.connected=connected;device.axes=axes
 for(const [i,b] of device.buttons.entries()){
  b.pressed=b.touched=buttons.includes(i);b.value=Number(b.pressed)
 }
 const until=window.polls+frames,deadline=performance.now()+9000
 while(window.polls<until){
  if(performance.now()>deadline)throw Error('Keine Gamepad-Abfrage im Spiel')
  await new Promise(resolve=>requestAnimationFrame(resolve))
 }
}
"""
CHECK = """
window.station={
 read:()=>({mode:s.mode,t:s.t,x:s.p.x,z:s.p.z,yaw:s.p.yaw,pitch:s.p.pitch,lean:s.p.lean,aim:s.w.aim,
  crouch:s.p.crouch,mag:s.w.slots[s.w.slot].mag,gun:s.w.slots[s.w.slot].id,shots:s.w.serial,
  inspecting:!!s.w.inspect,loading:!!s.w.reload,crew:s.crew||{},dial:s.dial,lock:s.flags.lock,
  mask:s.mask,proof:s.flags.proof,focused:document.activeElement.id}),
 gate(){s.flags.shot=s.flags.call=true;s.vanAt=s.t-8},
 puzzle(type,value=0){
  controls.flush();resetTrigger(s.w);unlock()
  s.dial=s.mask=value;s.mode=type;previous=null;lag=0;last=performance.now()
 },
 arrange(){s.items.mp=takeWeapon(s.w,s.items.mp,s.t);s.w.slots[s.w.slot].mag=30}
}
resize();menu()
"""


class Driver(Handler):
    def do_GET(self):
        if self.path != "/fehldruck/main.js":
            return super().do_GET()
        js = (GAME / "main.js").read_text("utf8")
        assert js.count("resize();menu()") == 1
        data = ("import {pickup as takeWeapon} from './weapons.js'\n" + js.replace("resize();menu()", CHECK)).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/javascript; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def check(browser, origin, mobile, shots):
    r = Run(browser, origin, mobile, shots)
    p = r.page
    p.set_default_timeout(26000)
    if not mobile:
        p.add_init_script(PAD)

    def sample(*buttons, **kw):
        p.evaluate("args=>samplePad(args)", dict(buttons=buttons, **kw))

    def tap(n):
        sample(n)
        sample()
        r.check()

    def state():
        return p.evaluate("station.read()")

    def wait(condition):
        r.wait("()=>{const v=station.read();return " + condition + "}")

    def goto(target):
        for _ in range(22):
            if p.evaluate("document.activeElement.id") == target:
                return
            tap(13)
        raise AssertionError(("Ziel nicht fokussierbar", target, state()))

    def radio():
        r.visible("#funk")
        assert p.locator("#rufkreis button").count() == 9
        hidden = p.evaluate("""[...document.querySelectorAll('#rufkreis button')].filter(b=>{
          const r=b.getBoundingClientRect()
          const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          return !b.contains(target)||r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight
        }).map(b=>b.dataset.ruf)""")
        assert not hidden, ("Nicht erreichbar", hidden)
        assert p.evaluate("""()=>{
          const boxes=[...document.querySelectorAll('#rufkreis button')].map(el=>el.getBoundingClientRect())
          return boxes.every((a,i)=>boxes.every((b,j)=>i===j || a.right<=b.left || b.right<=a.left ||
            a.bottom<=b.top || b.bottom<=a.top))
        }"""), "Überlappende Funkbefehle"
        assert state()["mode"] == "paused"
        r.shot("Funk")

    try:
        p.goto(origin + "/fehldruck/index.html", wait_until="domcontentloaded")
        r.menu()
        if mobile:
            r.click("#sonder");r.click("#erst");r.click("#new")
            r.enter()
            r.click("#radio7")
            radio()
            r.click('[data-ruf="trace"]')
            assert p.locator("#senden").is_disabled() and p.locator("#funk").is_visible()
            r.click("#funkZu")
            wait("v.mode==='play'")
            p.evaluate("station.gate()")
            for w, h, key, active in [(844, 390, "trace", "scoutUntil"), (390, 844, "signal", "blindUntil")]:
                r.width, r.height = w, h
                p.set_viewport_size(r.viewport())
                r.click("#radio7")
                radio()
                r.click(f'[data-ruf="{key}"]')
                wait(f"v.mode==='play'&&v.crew.{active}>v.t")
                assert state()["shots"] == 0
            p.evaluate("station.puzzle('lock',.81)")
            r.visible("#hold")
            r.fingers("Start", r.center("#hold"))
            wait("v.mode==='play'&&v.lock")
            r.fingers("End")
            p.evaluate("station.puzzle('table')")
            r.visible("#cancel")
            r.click("#cancel")
            wait("v.mode==='play'")
            assert state()["shots"] == 0
            print("Touch · Funk im Quer- und Hochformat, Sperren, Drehschloss, Abbruch", flush=True)
        else:
            sample()
            goto("archiveButton")
            tap(0)
            r.visible("#archive")
            goto("difficulty")
            tap(15)
            assert p.locator("#difficulty").input_value() == "hard"
            tap(14)
            goto("variant")
            tap(15)
            assert p.locator("#variant").input_value() == "", "Gesperrter Umbau angewählt"
            goto("benchOpen")
            tap(0)
            r.visible("#bench")
            goto("benchCanvas")
            angle = p.locator("#benchAngle").text_content()
            tap(15)
            assert p.locator("#benchAngle").text_content() != angle
            tap(1)
            r.visible("#archive")
            tap(1)
            r.visible("#menu")
            goto("new")
            tap(0)
            r.visible("#game")
            wait("v.mode==='play'")
            r.wait("station.read().t>.45")
            at = state()
            sample(axes=[.07, -.12, .11, 0], frames=4)
            still = state()
            assert abs(still["yaw"] - at["yaw"]) < 1e-6
            sample(axes=[.5, -.84, .63, -.27], frames=8)
            sample()
            move = state()
            assert abs(move["yaw"] - at["yaw"]) > .005 and abs(move["z"] - at["z"]) > .025
            tap(1)
            assert state()["crouch"]
            tap(1)
            sample(6, 14, frames=5)
            wait("v.aim>.5&&v.lean<-.05")
            sample()
            tap(7)
            assert state()["mag"] == 11
            tap(2)
            wait("v.loading")
            wait("!v.loading&&v.mag===12")
            sample(12, frames=1)
            sample()
            wait("v.inspecting")
            tap(9)
            r.visible("#escape")
            assert state()["mode"] == "paused"
            tap(9)
            wait("v.mode==='play'")
            tap(8)
            radio()
            tap(0)
            assert p.locator("#senden").is_disabled()
            tap(1)
            wait("v.mode==='play'")
            p.evaluate("station.gate()")
            tap(8)
            radio()
            sample(axes=[0, 0, .866, .5])
            sample()
            assert p.locator('[data-ruf="trace"]').get_attribute("aria-pressed") == "true"
            tap(0)
            wait("v.mode==='play'&&v.crew.scoutUntil>v.t")
            p.keyboard.press("l")
            radio()
            p.keyboard.press("Digit3")
            wait("v.mode==='play'&&v.crew.blindUntil>v.t")
            p.evaluate("station.puzzle('lock')")
            r.visible("#hold")
            sample(15)
            wait("v.dial>.07")
            sample()
            tap(1)
            wait("v.mode==='play'&&!v.lock")
            p.evaluate("station.puzzle('table',.72)")
            r.visible("#hold")
            sample(0)
            wait("v.mode==='play'&&v.proof")
            sample()
            p.evaluate("station.arrange()")
            wait("v.gun==='mp'")
            tap(3)
            wait("v.gun==='pistol'")
            tap(3)
            wait("v.gun==='mp'")
            sample(7)
            wait("v.gun==='mp'&&v.mag<29")
            sample(connected=False)
            r.visible("#escape")
            count = state()["shots"]
            sample(7)
            sample(7, 9)
            sample(7, frames=6)
            assert state()["mode"] == "play" and state()["shots"] == count, "Abzug nach Neuverbindung"
            sample()
            sample(7)
            wait(f"v.shots>{count}")
            sample()
            print("Simuliertes Standard-Gamepad · Menüs, Umbauten, Funk, beide Sticks, Waffen, Rätsel, Pause und Verbindungsabbruch", flush=True)
        r.check()
    except Exception:
        print("Fehler", r.errors, state() if p.evaluate("!!window.station") else "Start", flush=True)
        r.shot("Fehler-Eingabe")
        raise
    finally:
        r.context.close()


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--shots", type=Path)
    args.add_argument("--gpu", action="store_true")
    options = args.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Driver, directory=str(GAME.parent))) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel="chrome", headless=True,
            args=["--enable-gpu", "--use-angle=d3d11"] if options.gpu else ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        try:
            for mobile in [False, True]:
                check(browser, f"http://127.0.0.1:{host.server_port}", mobile, options.shots)
        finally:
            browser.close()
            host.shutdown()


if __name__ == "__main__":
    main()
