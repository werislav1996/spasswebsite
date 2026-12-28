"""FEHLDRUCK über HTTP und echte Chrome-Eingaben prüfen.

python fehldruck/tests/browser.py [--shots <Ausgabeordner>] [--mode desktop|touch]
Für die Entwicklung in einem separaten Spielverzeichnis kann --root auf die
Bibliothek zeigen. Der Testserver liefert die Dateien unverändert aus.
"""
import argparse
import functools
import http.server
import math
import mimetypes
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

http.server.ThreadingHTTPServer.request_queue_size=128
GAME = Path(__file__).resolve().parents[1]
mimetypes.add_type("text/javascript", ".js")


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def translate_path(self, path):
        target = unquote(urlsplit(path).path)
        if not target.startswith("/fehldruck/"):
            return super().translate_path(path)
        candidate = (GAME / target[len("/fehldruck/"):]).resolve()
        return str(candidate if candidate.is_relative_to(GAME) else GAME / "missing")


# Nur beobachten. Keine Spielzustände, Kamera- oder Eingabewerte setzen.
# Die Weltkamera lässt sich über Format und Standort von der Handkamera trennen.
PROBE = r"""
window.probe={frame:0,pose:null,peak:0,active:new Set(),trusted:0,cancelled:0,blurs:0};
addEventListener('blur',e=>{if(e.isTrusted)probe.blurs++});
for(const kind of ['pointerup','pointerdown','pointercancel','keydown','pointermove']){
  addEventListener(kind,e=>{
    if(e.isTrusted)probe.trusted++;
    if(e.pointerType!=='touch')return;
    if(kind==='pointerdown')probe.active.add(e.pointerId);
    if(kind==='pointerup'||kind==='pointercancel')probe.active.delete(e.pointerId);
    if(kind==='pointercancel')probe.cancelled++;
    probe.peak=Math.max(probe.peak,probe.active.size)
  },true);
}
addEventListener('DOMContentLoaded',()=>{
  if(!window.THREE)return;
  const group=THREE.Group.prototype,update=group.updateMatrixWorld;
  group.updateMatrixWorld=function(...args){
    const result=update.apply(this,args);
    if(this.visible&&this.name==='pistol-R')probe.korrex={yaw:this.rotation.y,y:this.position.y};
    if(this.visible&&this.name==='pistol-L')probe.leftAt=performance.now();
    return result;
  };
  const proto=THREE.Camera.prototype,old=proto.updateMatrixWorld;
  proto.updateMatrixWorld=function(...args){
    const value=old.apply(this,args),m=this.matrixWorld.elements;
    if(this.isPerspectiveCamera && Math.abs(this.aspect-innerWidth/innerHeight)<.05 &&
       m[14]>32 && m[14]<96 && m[12]>0 && !document.querySelector('#game').hidden){
      probe.pose={x:m[12],y:m[13],z:m[14],yaw:Math.atan2(-m[8],m[10]),pitch:m[9],fov:this.fov};
      probe.frame++;
    }
    return value;
  };
});
window.magazine=()=>{
  const a=document.querySelector('#ammo').cloneNode(true);
  a.querySelector('small')?.remove();
  return +(a.textContent.match(/\d+/)?.[0]||0);
};
"""


def graphics(browser):
    session=browser.new_browser_cdp_session()
    try:
        info=session.send('SystemInfo.getInfo')['gpu']
        renderer=info['auxAttributes'].get('glRenderer') or info['devices'][0]['deviceString']
        print('Grafik',renderer,flush=True)
        return renderer
    finally:
        session.detach()


class Run:
    def __init__(self, browser, origin, mobile, shots):
        self.origin, self.mobile, self.shots = origin, mobile, shots
        self.width, self.height = (844, 390) if mobile else (1366, 768)
        self.context = browser.new_context(viewport=self.viewport(), is_mobile=mobile,
                                           has_touch=mobile, device_scale_factor=1)
        self.page = page = self.context.new_page()
        self.errors = []
        self.session = self.context.new_cdp_session(page)
        page.set_default_timeout(45000)
        page.on("pageerror", lambda err: self.errors.append(str(err)))
        page.on("console", lambda msg: self.errors.append(msg.text) if msg.type == "error" else None)
        page.on("response", lambda r: self.errors.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        page.on("requestfailed", lambda r: self.errors.append(f"{r.failure} {r.url}")
                if r.failure != "net::ERR_ABORTED" else None)
        page.add_init_script(PROBE)

    def viewport(self):
        return {"width": self.width, "height": self.height}

    def shot(self, name):
        if self.shots:
            self.shots.mkdir(parents=True, exist_ok=True)
            self.page.screenshot(path=self.shots / f"{name}-{self.width}x{self.height}.jpg", quality=84)

    def visible(self, selector):
        self.page.locator(selector).wait_for(state="visible")

    def click(self, selector):
        el = self.page.locator(selector)
        if self.mobile:
            el.tap()
        else:
            el.click()

    def wait(self, expression):
        self.page.wait_for_function(expression, polling=80)

    def frames(self, count=3):
        start = self.page.evaluate("probe.frame")
        self.wait(f"probe.frame >= {start+count}")

    def menu(self):
        self.visible("#menu")
        duplicate = self.page.evaluate("""Array.from(document.querySelectorAll('[id]'))
            .map(el=>el.id).filter((id,i,ids)=>ids.indexOf(id)!==i)""")
        assert not duplicate, ("Doppelte IDs", duplicate)
        assert self.page.evaluate("document.querySelector('#menu a').href") == self.origin + "/index.html#spiele"
        self.check()

    def enter(self):
        self.visible("#game")
        self.wait("document.querySelector('#modal').hidden && magazine()===12")
        self.frames(2)
        assert self.page.locator("#touch").is_visible() == self.mobile

    def check(self):
        assert not self.errors, self.errors

    def options(self):
        self.click("#options")
        self.visible("#settings")
        quality = self.page.locator("#quality")
        assert quality.input_value()=="auto"
        # Force an actual difference even with the 844-pixel phone viewport.
        self.page.evaluate("Object.defineProperty(window,'devicePixelRatio',{value:3,configurable:true})")
        quality.select_option("ultra")
        assert self.page.evaluate("Math.abs(document.querySelector('#view').width-1920)<=1")
        quality.select_option("auto")
        if self.mobile:
            assert self.page.evaluate("Math.abs(document.querySelector('#view').width-1280)<=1")
        quality.select_option("ultra")
        toggle = self.page.locator("#prefs input[type=checkbox]").first
        old = toggle.is_checked()
        toggle.tap() if self.mobile else toggle.click()
        assert toggle.is_checked() != old
        self.click("#close")
        assert self.page.evaluate("!!localStorage.getItem('nassfutter.fehldruck.options.v1')")
        self.menu()
        self.page.reload(wait_until="domcontentloaded")
        self.menu()
        self.click("#options")
        self.visible("#settings")
        assert toggle.is_checked() != old, "Option nach Neuladen verloren"
        assert quality.input_value()=="ultra"
        assert self.page.evaluate("Math.abs(document.querySelector('#view').width-innerWidth)<=1")
        self.click("#close")

    def pause(self):
        if self.mobile:
            self.click("#pause")
        else:
            self.page.keyboard.press("Escape")
        self.visible("#escape")
        assert self.page.locator("#resume").is_visible()

    def resume(self):
        self.click("#resume")
        self.wait("document.querySelector('#modal').hidden")
        self.frames(2)

    def restart(self):
        self.pause()
        self.click("#home")
        self.menu()
        self.click("#sonder");self.click("#erst");self.click("#new")
        if self.page.locator("#confirm").is_visible():
            self.click("#yes")
        self.enter()
        self.pause()
        self.click("#checkpoint")
        self.enter()
        self.pause()
        self.click("#home")
        self.menu()
        self.click("#sonder");self.click("#erst");self.click("#continue")
        self.enter()
        self.pause()
        self.click("#home")
        self.menu()
        self.click("#sonder");self.click("#erst");self.click("#new")
        self.visible("#confirm")
        self.click("#no")
        self.visible("#erstausgabe")
        self.click("#new")
        self.click("#yes")
        self.enter()

    def aim_moved(self, before):
        after = self.page.evaluate("probe.pose")
        travel = math.hypot(before["x"]-after["x"], before["z"]-after["z"])
        change = abs(math.remainder(before["yaw"]-after["yaw"], 2*math.pi))
        assert travel > .025 and change > .025, (before, after)
        return f"{travel:.2f} m, {math.degrees(change):.1f}°"

    def desktop(self):
        p = self.page
        p.keyboard.press("i")
        self.wait("probe.korrex?.yaw>.87 && magazine()===12")
        self.shot("Inspektion")
        before = p.evaluate("probe.pose")
        p.keyboard.down("w")
        p.mouse.move(628, 365)
        p.mouse.down()
        p.mouse.move(690, 383, steps=3)
        self.wait("magazine()===11")
        self.frames(3)
        p.mouse.up()
        p.keyboard.up("w")
        assert p.evaluate("magazine()") == 11, "Mehr als ein Schuss bei gehaltenem Abzug"
        assert p.evaluate("probe.korrex.yaw<.4"), "Inspektion nach Schuss aktiv"
        assert p.evaluate("document.pointerLockElement===document.querySelector('#view')"), "Kein Pointer Lock"
        print("1366×768 · WASD, Maus, Korrex", self.aim_moved(before),
              "Pointer Lock aktiv", flush=True)
        self.shot("Desktop")
        p.mouse.down(button="right")
        self.frames(6)
        p.mouse.down(button="left")
        p.mouse.up(button="left")
        self.wait("magazine()===10")
        self.frames(4)
        p.mouse.up(button="right")
        assert p.evaluate("magazine()") == 10, "Einzelfeuer beim Zielen"
        p.keyboard.press("r")
        self.wait("magazine()===12")
        p.keyboard.press("2")
        self.wait("magazine()===30")
        self.pause()
        self.click("#pauseOpt")
        self.visible("#settings")
        self.click("#close")
        self.visible("#escape")
        self.resume()
        self.resize(1920, 1080)
        p.keyboard.press("6")
        self.wait("magazine()===5")
        p.wait_for_timeout(290)
        self.frames(6)
        p.mouse.click(960,540)
        self.wait("magazine()===4")
        self.shot("Walze")
        print("1920×1080 · Pause, Waffenwechsel, Schrotladung", flush=True)
        p.keyboard.press("5")
        self.wait("document.querySelector('#ammo small').textContent.includes('Remington 700')")
        p.mouse.down(button="right")
        self.wait("probe.pose.fov<31")
        def excursion():
            return p.evaluate("""async()=>{
              const points=[];
              for(let n=0;n<55||points.at(-1).at-points[0].at<1280;n++){
                await new Promise(requestAnimationFrame);
                points.push({...probe.pose,at:performance.now()});
              }
              const delta=k=>Math.max(...points.map(p=>p[k]))-Math.min(...points.map(p=>p[k]));
              return Math.hypot(delta('pitch'),delta('yaw'));
            }""")
        free=excursion()
        p.keyboard.press("b")
        self.wait("probe.pose.fov<16")
        p.wait_for_timeout(320)
        steady=excursion()
        assert free>.0007 and 0<steady<free*.32, ("Stabilisierung",free,steady)
        p.mouse.up(button="right")
        print(f"Remington 700 · freie und beruhigte Kamera {free:.6f} / {steady:.6f} rad",flush=True)

    def center(self, selector):
        b = self.page.locator(selector).bounding_box()
        assert b, selector
        return round(b["x"] + b["width"]/2), round(b["y"] + b["height"]/2)

    def resize(self, width, height):
        self.width, self.height = width, height
        self.page.set_viewport_size(self.viewport())
        self.wait(f"innerWidth==={width} && innerHeight==={height}")
        self.page.wait_for_timeout(180)
        if self.page.locator("#escape").is_visible():
            self.resume()
        self.frames(2)

    def fingers(self, kind, *coords):
        points = [{"id": i+1, "x": x, "y": y, "force": .6, "radiusX": 3, "radiusY": 3}
                  for i, (x, y) in enumerate(coords)]
        self.session.send("Input.dispatchTouchEvent", {"type": "touch"+kind, "touchPoints": points})

    def multi(self):
        p = self.page
        self.inspect_touch()
        self.wait("magazine()===12")
        invalid = p.evaluate("""Array.from(document.querySelectorAll('#touch > button:not([hidden])')).filter(b=>{
          const r=b.getBoundingClientRect();
          return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||
            document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==b;
        }).map(b=>b.dataset.key)""")
        assert not invalid, ("Verdeckte Tasten", invalid)
        start = p.evaluate("probe.pose")
        w,h = self.width,self.height
        stick = (round(.16*w),round(.76*h))
        look = (round(.55*w),round(.4*h))
        fire = self.center('[data-key="fire"]')
        self.fingers("Start",stick)
        self.fingers("Start",stick,look)
        self.fingers("Start",stick,look,fire)
        self.fingers("Move",(stick[0]+6,stick[1]-34),(look[0]+41,look[1]-7),(fire[0]+12,fire[1]-2))
        self.wait("magazine()===11 && probe.peak>=3")
        self.frames(3)
        moved = self.aim_moved(start)
        self.shot("Touch")
        self.fingers("Move",stick,look,(fire[0]-104,fire[1]))
        self.fingers("End")
        self.wait("!document.querySelector('#touch button.on') && !probe.active.size")
        self.click('[data-key="reload"]')
        self.wait("magazine()===12")
        self.click('[data-key="aim"]')
        self.wait("document.querySelector('[data-key=aim]').classList.contains('on')")
        self.fingers("Start",stick)
        self.fingers("Cancel")
        self.wait("probe.cancelled>0 && !document.querySelector('#touch button.on')")
        self.pause()
        self.resume()
        self.frames(2)
        assert p.evaluate("magazine()") == 12
        print(f"{w}×{h} · 3 Finger, Loslassen, Abbruch, Pause · {moved}", flush=True)
        self.check()

    def inspect_touch(self):
        p=self.page
        self.frames(3)
        self.fingers("Start",self.center('[data-key="swap"]'))
        self.visible("#inspect")
        target=self.center("#inspect")
        assert 0<target[0]<self.width and 0<target[1]<self.height,target
        if self.width in [740,390]:
            self.fingers("End")
            self.fingers("Start",target)
        else:
            self.fingers("Move",target)
        self.wait("document.querySelector('#selection').textContent==='Prüfen'")
        self.fingers("End")
        self.wait("document.querySelector('#weaponWheel').hidden && probe.korrex?.yaw>.87")
        assert p.evaluate("magazine()") == 12
        self.shot("Inspektion")
        before=p.evaluate("probe.pose.fov")
        self.click('[data-key="aim"]')
        self.wait(f"probe.korrex.yaw<.2 && probe.pose.fov<{before*.94}")
        self.click('[data-key="aim"]')
        self.wait(f"probe.pose.fov>{before*.99}")
        assert p.evaluate("magazine()") == 12
        print(f"{self.width}×{self.height} · Waffe prüfen, mit Visier abbrechen",flush=True)

    def touch(self):
        self.multi()
        self.weapon_wheel()
        for size in [(740,360),(390,844),(1024,768)]:
            self.resize(*size)
            self.multi()
            self.weapon_wheel()
        self.click('[data-key="swap"]')
        self.wait("magazine()===30")
        self.frames(6)
        self.fingers("Start",self.center('[data-key="fire"]'))
        self.wait("magazine()<30")
        # Chrome hält einen aktiven Headless-Tab trotz Lifecycle-Emulation sichtbar.
        # Ein zweiter echter Tab erzeugt den vertrauenswürdigen Fokusverlust.
        self.session.send("Emulation.setFocusEmulationEnabled", {"enabled":False})
        other = self.context.new_page()
        other.bring_to_front()
        self.wait("probe.blurs>0")
        self.page.bring_to_front()
        other.close()
        self.fingers("End")
        self.visible("#escape")
        before = self.page.evaluate("magazine()")
        self.resume()
        self.frames(7)
        assert self.page.evaluate("magazine()") == before, "M134 Minigun nach App-Wechsel"
        print("App-Wechsel mit gedrückter MP, kein nachgeholter Schuss", flush=True)

    def weapon_wheel(self):
        p=self.page
        swap=self.center('[data-key="swap"]')
        self.fingers("Start",swap)
        self.visible("#weaponWheel")
        pages=[ids.split() for ids in [
            'pistol compact revolver eagle taser g18 b93 sw500',
            'c96 p08 saa m1911 vp9 m92 rhino p210',
            'mp mp5 uzi p90 vector mp7 bizon',
            'fmg9 mp9 ppsh thompson mp40 mac10 vz61',
            'carbine sg550 akm lever lmg gatling scar aug',
            'famas g36c m60 mg42 stgw57 g11 pkm',
            'garand fal an94 stg44 g3 sg553 mg34 m1919',
            'lewis chauchat bren dp27 m1918 mag58 rpd',
            'rifle fern m82 bow vss s18 svd m14ebr',
            'g28 sg550sn sks k31 wa2000 mosin m95',
            'pump double gl rocket flare sechser rotation',
            'quad spas aa12 xm25 ksg w1887',
            'hs10 benelli w1897 striker shockwave six12',
            'nail rivet flamer bar shield harpoon',
        ]]
        def sector(name):
            return self.center(f'#sectors [data-weapon="{name}"] text:first-of-type')
        def group(number):
            self.visible('#waffengruppen')
            actual=p.locator('#sectors [data-weapon]').evaluate_all('a=>a.map(q=>q.dataset.weapon)')
            assert actual==pages[number],(number,actual)
            assert p.locator('#waffengruppen small').text_content()==f'{number+1} / {len(pages)}'
            for name in actual:
                x,y=sector(name)
                assert 0<=x<self.width and 0<=y<self.height,(name,x,y)
                assert p.evaluate('([x,y])=>!document.elementFromPoint(x,y)?.closest("button")',[x,y]),name
        def turn(direction,number):
            self.click(f'#waffengruppen [data-page="{direction}"]')
            group(number)
        def choose(name):
            self.fingers("Start",sector(name))
            self.fingers("End")
            self.wait("document.querySelector('#weaponWheel').hidden")
        def open_wheel(number):
            self.fingers("Start",swap)
            self.visible("#weaponWheel")
            self.fingers("End")
            group(number)
        self.fingers("End")
        group(0)
        for n in range(1,len(pages)):turn(1,n)
        for n in range(len(pages)-2,7,-1):turn(-1,n)
        self.fingers("Start",self.center('#dial'))
        self.fingers("Move",sector("rifle"))
        self.wait("document.querySelector('#selection').textContent==='Remington 700'")
        self.shot("Waffenrad")
        self.fingers("End")
        self.wait("document.querySelector('#weaponWheel').hidden && magazine()===5")
        self.wait("document.querySelector('#ammo small').textContent.includes('Remington 700')")
        open_wheel(8)
        for n in [9,10,11,12,13,0]:turn(1,n)
        choose('pistol')
        self.wait("document.querySelector('#ammo small').textContent.includes('SIG Sauer P226')")
        p.keyboard.press('8')
        # Beim ersten Griff zum Paar wird das linke Magazin erst während
        # des Anbringens geladen. Vorher bleibt der Waffenwechsel gesperrt.
        self.wait("document.querySelector('#ammo small').textContent.includes('SIG Sauer P226 Akimbo') && document.querySelectorAll('#ammo em').length===2")
        self.wait("document.querySelector('#ammo').textContent.includes('L 12 | R 12') && performance.now()-probe.leftAt<150")
        p.wait_for_timeout(450)
        self.fingers("Start",swap)
        self.visible("#weaponWheel")
        assert p.locator('#sectors .equipped').get_attribute('data-weapon')=='pistol'
        self.fingers("Move",sector("taser"))
        self.fingers("Cancel")
        self.wait("document.querySelector('#weaponWheel').hidden && !probe.active.size")
        self.frames(2)
        assert "SIG Sauer P226 Akimbo" in p.locator("#ammo small").first.text_content()
        self.click('[data-key="swap"]')
        self.wait("document.querySelector('#ammo small').textContent.includes('HK UMP45') && magazine()===30")
        open_wheel(2);turn(-1,1);turn(-1,0);turn(-1,13)
        choose('flamer')
        self.wait("document.querySelector('#ammo small').textContent.includes('Flammenwerfer')")
        self.click('[data-key="swap"]')
        self.wait("document.querySelector('#ammo small').textContent.startsWith('HK MP5A3') && magazine()===30")
        open_wheel(2);turn(-1,1);turn(-1,0)
        choose('taser')
        self.wait("document.querySelector('#ammo small').textContent.includes('TASER X26') && magazine()===1")
        for label,loaded in [('Desert Eagle .50 AE',7),('Milkor MGL',6),('USAS-12',12),('M202 FLASH',4),('M134 Minigun',120),
                             ('Glock 18',17),('Beretta 93R',15),('FN P90',50),('KRISS Vector',19),('HK MP7A1',20),('PP-19 Bizon',48),
                             ('FN SCAR-H',20),('Steyr AUG A1',30),('FAMAS F1',25),('HK G36C',30),('VSS Vintorez',10),('Franchi SPAS-12',6),
                             ('AA-12',8),('M60',60),('MG 42',50),('Pneumatisches Harpunengewehr',1),('Solothurn S18-1000',5)]:
            self.click('[data-key="swap"]')
            self.wait(f"document.querySelector('#ammo small').textContent.startsWith('{label}') && magazine()==={loaded}")
        p.keyboard.press('1')
        self.wait("document.querySelector('#ammo small').textContent.startsWith('SIG Sauer P226')")
        assert not p.locator('#ammo em').count()
        self.check()
        print(f"{self.width}×{self.height} · 6 Klassen, 14 Seiten, 100 Einträge, ziehen, wählen, abbrechen und kurz wechseln",flush=True)

    def run(self):
        p=self.page
        try:
            p.goto(self.origin+"/fehldruck/index.html",wait_until="domcontentloaded")
            self.menu()
            self.shot("Menü")
            self.options()
            self.click("#practice")
            self.enter()
            self.pause()
            self.click("#rangeMode")
            self.enter()
            if self.mobile:
                self.touch()
            else:
                self.desktop()
            self.restart()
            assert p.locator('#ammo i').all_text_contents()==['1','2','3']
            assert p.locator('#ammo i.aktiv').text_content()=='3'
            if not self.mobile:
                for k in ['1','2','3','6']:
                    p.keyboard.press(k)
                    self.frames(3)
                    assert p.locator('#ammo i.aktiv').text_content()=='3'
                    assert p.evaluate('magazine()')==12
            if self.mobile:
                self.fingers("Start",self.center('[data-key="swap"]'))
                self.visible("#weaponWheel")
                assert p.locator('#waffengruppen').is_hidden()
                labels=p.locator('#sectors text:first-of-type').all_text_contents()
                assert labels==['1 · Leer','2 · Leer','3 · SIG Sauer P226'],labels
                assert p.locator('#sectors .equipped').get_attribute('data-weapon')=='pistol'
                self.fingers("End")
                self.fingers("Start",self.center('#sectors [data-weapon="null"]:first-child text:first-of-type'))
                self.fingers("End")
                self.wait("document.querySelector('#weaponWheel').hidden")
                self.click('[data-key="swap"]')
                self.frames(3)
                assert p.locator('#ammo i.aktiv').text_content()=='3'
                assert p.evaluate('magazine()')==12
                self.fingers("Start",self.center('[data-key="swap"]'))
                self.visible("#weaponWheel")
                self.fingers("End")
                self.fingers("Start",self.center("#dial"))
                self.fingers("End")
                self.wait("document.querySelector('#weaponWheel').hidden")
            self.check()
            assert p.evaluate("probe.trusted") > 5
            print("Neustart, Kontrollpunkt, Fortsetzen, Rücklink und Konsole bestanden", flush=True)
        except Exception:
            print("Fehler", self.errors, flush=True)
            if not p.is_closed():
                print(p.evaluate("""({body:document.body.innerText.slice(0,420),camera:probe.pose,
                                  frames:probe.frame,peak:probe.peak,ammo:magazine()})"""), flush=True)
                self.shot("Fehler")
            raise
        finally:
            self.context.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root",type=Path,default=GAME.parent)
    parser.add_argument("--shots",type=Path)
    parser.add_argument("--gpu",action="store_true",help="Windows-Hardwarebeschleunigung (Direct3D 11)")
    parser.add_argument("--mode",choices=["desktop","touch","both"],default="both")
    args=parser.parse_args()
    handler=functools.partial(Handler,directory=str(args.root.resolve()))
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),handler) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel="chrome",headless=True,
          args=["--enable-gpu","--use-angle=d3d11"] if args.gpu else ["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        try:
            print("Chrome",browser.version,("· Direct3D 11" if args.gpu else "· SwiftShader"), "· Telefone und Tablet emuliert",flush=True)
            graphics(browser)
            for mobile in [False,True]:
                if args.mode in ["both","touch" if mobile else "desktop"]:
                    Run(browser,f"http://127.0.0.1:{host.server_port}",mobile,args.shots).run()
        finally:
            browser.close()
            host.shutdown()


if __name__=="__main__":
    main()
