"""Lokaler Chrome-Test. Aufruf im Stamm mit python tests/feline-rider.browser.py."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
import json
import math
import os
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv("FELINE_SHOTS")
PROBLEMS = []


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/spasswebsite")
        super().do_GET()

    def log_message(self, *args):
        pass


def screen(p, name):
    if SHOTS:
        target = Path(SHOTS)
        target.mkdir(parents=True, exist_ok=True)
        p.wait_for_timeout(140)
        p.screenshot(path=target / (name + ".png"))


def launch(browser, base, w=1366, h=768, touch=False):
    page = browser.new_page(viewport={"width": w, "height": h}, is_mobile=touch,
                            has_touch=touch, device_scale_factor=1.5 if touch else 1)
    page.set_default_timeout(6000)
    page.on("pageerror", lambda err: PROBLEMS.append(str(err)))
    page.on("response", lambda r: PROBLEMS.append(r.url) if r.status >= 400 else None)
    page.goto(base + "feline-rider/index.html#test")
    page.wait_for_function("window.FR?.test && document.fonts.status === 'loaded'")
    page.evaluate("window.g=FR.test.g;window.test=FR.test")
    return page


def draw(p, a, b, steps=5, btn="left"):
    p.mouse.move(*a)
    p.mouse.down(button=btn)
    p.mouse.move(*b, steps=steps)
    p.mouse.up(button=btn)


def touch(cdp, kind, points):
    cdp.send("Input.dispatchTouchEvent", {
        "type": "touch" + kind,
        "touchPoints": [dict(x=x, y=y, id=i+1) for i, (x, y) in enumerate(points)]})


def drag(p, cdp, a, b):
    if cdp:
        touch(cdp,"Start",[a])
        touch(cdp,"Move",[b])
        touch(cdp,"End",[])
    else:
        draw(p,a,b,2)


def tap(p, cmd):
    prefix = "dialog " if p.locator("dialog[open]").count() else ""
    p.locator(f'{prefix}[data-do="{cmd}"]:visible').first.click()


def world(p, x, y):
    return p.evaluate("([x,y])=>[(x-g.camera.x)*g.camera.z+g.w/2,(y-g.camera.y)*g.camera.z+g.h/2]", [x, y])


def appearance(p):
    # Der Betriebssystemzeiger ist in Playwright-Screenshots unsichtbar.
    # SVG samt Hotspot deshalb direkt aus der aktiven CSS-Regel laden.
    p.wait_for_function("window.FR?.test")
    data = p.evaluate("""async()=>{
      const sheet=document.querySelector('#sheet'), cursor=getComputedStyle(sheet).cursor;
      const img=new Image();
      img.src=cursor.split('"')[1];
      await img.decode();
      const c=sheet.getContext('2d');
      FR.test.g.render(0);
      const paper=[...c.getImageData(4,4,1,1).data].slice(0,3);
      const lines=Object.values(FR.colors).map(s=>s.slice(1).match(/../g).map(x=>parseInt(x,16)));
      const head=document.createElement('canvas');
      head.width=head.height=150;
      const ctx=head.getContext('2d',{willReadFrequently:true});
      ctx.translate(75,180);ctx.scale(3,3);
      const s=FR.spawn(FR.blank());
      function frame(alertness){
        ctx.clearRect(-25,-60,50,50);
        FR.drawTed(ctx,{...s,alertness},0);
        return ctx.getImageData(0,0,150,96).data;
      }
      // Derselbe Kopf in drei Phasen. Fell und Silhouette bleiben deckungsgleich.
      const calm=frame(0),middle=frame(.5),awake=frame(1);
      let changed=0,outside=0,delta=0;
      for(let i=0;i<calm.length;i+=4){
        const x=i/4%150,y=Math.floor(i/600);
        if(Math.abs(calm[i]-awake[i])<8)continue;
        changed++;
        if(x<46||x>134||y<50||y>88)outside++;
        delta+=Math.abs(middle[i]-(calm[i]+awake[i])/2);
      }
      return [cursor.includes('13 13, crosshair'),img.naturalWidth,img.naturalHeight,
              changed>100&&outside===0&&delta/changed<2,paper,lines,changed,outside,delta/changed];
    }""")
    assert data[:4] == [True, 27, 27, True], data

    def luminance(rgb):
        values = [x/255 for x in rgb]
        return sum(k*(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4)
                   for x,k in zip(values, (.2126, .7152, .0722)))

    paper = luminance(data[4]) + .05
    assert 1.05 / paper >= 7
    assert all((luminance(rgb)+.05) / paper >= 3 for rgb in data[5])
    print("Ted, Zeichenfläche, Linienkontrast und Fadenkreuz geprüft")


def transport(p):
    screen(p, "editor")
    p.keyboard.press("Space")
    p.wait_for_function("g.ride.state.tick>48")
    p.keyboard.press("Space")
    s = p.evaluate("g.ride.state")
    p.wait_for_timeout(150)
    assert p.evaluate("g.ride.state") == s
    p.keyboard.press("ArrowLeft")
    assert p.evaluate("g.ride.state.tick") == s["tick"] - 1
    p.keyboard.press("ArrowRight")
    assert p.evaluate("g.ride.state") == s
    p.keyboard.press("f")
    tap(p, "speed")
    p.click('[data-rate="0.1"]')
    p.keyboard.press("Space")
    p.wait_for_timeout(250)
    p.keyboard.press("Space")
    assert 0 < p.evaluate("g.ride.state.tick") - s["tick"] < 15
    p.keyboard.press("Escape")
    p.keyboard.press("l")
    draw(p, (1030, 595), (1115, 566))
    p.wait_for_function("g.checkpoint && !g.checkpoint.pending")
    assert p.evaluate("g.checkpoint.state") == s
    p.keyboard.press("Enter")
    p.wait_for_function("g.ride.state.tick>g.checkpoint.state.tick")
    assert p.evaluate("g.ride.track===g.track")
    p.keyboard.press("Escape")
    p.keyboard.press("s")
    p.mouse.click(265, 165)
    p.wait_for_function("!g.checkpoint")
    p.keyboard.press("Control+z")
    p.keyboard.press("Control+z")
    tap(p, "speed")
    p.click('[data-rate="4"]')
    p.keyboard.press("r")
    p.wait_for_function("g.mode==='pause' && g.ride.state.wonAt>0")
    end = p.evaluate("g.ride.state")
    assert end["turns"] == 1 and len(end["collected"]) == 3 and not end["detached"]
    p.eval_on_selector("#seek", "(el)=>{el.value=355;el.dispatchEvent(new Event('input'))}")
    assert p.evaluate("g.ride.state.tick") == 355
    screen(p, "looping")
    tap(p, "replay")
    p.wait_for_function("g.mode==='pause'")
    assert p.evaluate("g.ride.state") == end
    tap(p, "editHere")
    assert p.evaluate("g.mode==='edit' && g.editor.tool==='pen'")
    tap(p, "fit")
    tap(p, "library")
    if p.locator('[data-do=video]').count():
        with p.expect_download(timeout=9500) as download:
            tap(p, "video")
        video=download.value.path().read_bytes()
        assert len(video)>1500 and (video.startswith(bytes.fromhex("1a45dfa3")) or b"ftyp" in video[:16])
        print("Video",len(video),"Bytes")
        tap(p, "stop")
    else:
        tap(p, "close")
    print("Zeitleiste, Zeitlupe, Neustart, Kontrollpunkte und Wiederholung geprüft")


def editor(p):
    p.keyboard.press("n")
    p.wait_for_function("g.track.lines.length===0")
    # Der obere Teil des Fotokopfs muss sich wie der Karton verschieben lassen.
    start = p.evaluate("g.track.start")
    x, y = world(p, 0, -52)
    draw(p, (x,y), (x+34,y+9))
    assert p.evaluate("!g.track.lines.length && g.track.start.x>10")
    tap(p, "undo")
    assert p.evaluate("g.track.start") == start
    # Ein einzelner von Hand gezogener Hügel trägt ohne Gegenstände oder Antrieb.
    p.mouse.move(*world(p,-33,16))
    p.mouse.down()
    for x in range(-30,500,7):
        y=16+76*(1-math.cos(max(0,x)/440*math.pi))
        p.mouse.move(*world(p,x,y))
    p.mouse.up()
    screen(p,"huegel")
    p.keyboard.press("Space")
    result=p.evaluate("""()=>{while(g.ride.state.tick<192) FR.test.tick();
      const s=g.ride.state;return [s.detached,s.box.x,s.box.vx,s.grounded]}""")
    # Die Fahrt hat Bodenkontakt und mehr als das dreifache Starttempo.
    assert not result[0] and result[1]>190 and result[2]>3*p.evaluate("g.track.start.speed") and result[3],result
    p.keyboard.press("Escape")
    tap(p,"undo")
    p.keyboard.press("l")
    draw(p, world(p, -55, 14), world(p, 0, 14))
    draw(p, world(p, 2, 15), world(p, 125, 85))
    first, second = p.evaluate("g.track.lines")
    assert first["x2"] == second["x1"] and first["y2"] == second["y1"]
    p.keyboard.press("2")
    draw(p, (510, 509), (630, 511))
    p.keyboard.press("3")
    p.keyboard.press("p")
    draw(p, (511, 200), (612, 220), 12)
    p.keyboard.press("k")
    draw(p, (640, 199), (790, 268))
    assert p.evaluate("g.editor.bend && g.track.lines.at(-1).type==='green'")
    assert p.evaluate("g.track.lines.length>17 && new Set(g.track.lines.map(l=>l.type)).size===3")
    p.keyboard.press("v")
    p.mouse.click(540, 510)
    tap(p, "reverse")
    assert p.evaluate("g.track.lines[2].x1>g.track.lines[2].x2")
    draw(p, (545, 510), (545, 530))
    draw(p, (630, 531), (716, 539))
    assert p.evaluate("g.track.lines[2].x1>g.world(700,0).x")
    p.keyboard.press("e")
    p.mouse.click(583, 531)
    assert p.evaluate("!g.track.lines.some(l=>l.type==='red')")
    p.keyboard.press("Control+z")
    assert p.evaluate("g.track.lines[2].type==='red'")
    p.keyboard.press("Control+y")
    assert p.evaluate("!g.track.lines.some(l=>l.type==='red')")
    p.keyboard.press("o")
    for i in range(9):
        p.locator("#extra button").nth(i).click()
        p.mouse.click(390 + 80*i, 310)
    assert p.evaluate("new Set(g.track.objects.map(o=>o.type)).size===9")
    p.keyboard.press("s")
    tap(p, "dir")
    p.mouse.click(205, 221)
    assert p.evaluate("g.track.start.dir===-1")
    draw(p, (460,345), (500,371), btn="right")
    assert p.evaluate("getComputedStyle(g.canvas).cursor") == "move"
    p.keyboard.press("p")
    before = p.evaluate("g.camera")
    draw(p, (366, 277), (440, 330), btn="right")
    assert p.evaluate("g.camera.x") < before["x"]
    assert "crosshair.svg" in p.evaluate("getComputedStyle(g.canvas).cursor")
    for key, cursor in [("s","move"), ("v","default"), ("h","grab"), ("l","crosshair")]:
        p.keyboard.press(key)
        assert p.evaluate("getComputedStyle(g.canvas).cursor").endswith(cursor)
    p.mouse.move(578, 343)
    anchor = p.evaluate("g.world(578,343)")
    p.mouse.wheel(0, -144)
    p.wait_for_function(f"g.camera.z>{before['z']}")
    assert p.evaluate("a=>Math.hypot(g.world(578,343).x-a.x,g.world(578,343).y-a.y)<1e-6", anchor)
    tap(p, "fit")
    tap(p, "home")
    tap(p, "prefs")
    p.locator('[data-pref=dark]').check()
    p.locator('[data-pref=music]').press("ArrowRight")
    tap(p, "help")
    tap(p, "close")
    tap(p, "full")
    p.wait_for_function("!!document.fullscreenElement")
    tap(p, "full")
    p.wait_for_function("!document.fullscreenElement")
    print("Zeichnen, Auswahl, Kurve, Radierer, Werkzeuge, Gegenstände, Zoom und Vollbild geprüft")


def saves(p, browser, tmp):
    tap(p, "library")
    p.fill("#save input", "Teds <Test> 1")
    p.click("#save button")
    p.wait_for_selector("article img")
    assert p.evaluate("document.querySelector('article img').naturalWidth===540")
    tap(p, "copy")
    p.wait_for_function("document.querySelectorAll('article').length===2")
    tap(p, "rename")
    p.fill("#rename input", "Kopie 2")
    p.click("#rename button[type=submit]")
    p.wait_for_selector('article:has-text("Kopie 2")')
    tap(p, "remove")
    tap(p, "delete")
    p.wait_for_function("document.querySelectorAll('article').length===1")
    tap(p, "open")
    p.wait_for_timeout(390)
    track = p.evaluate("g.track")
    p.reload()
    p.wait_for_function("window.FR?.test?.g.track.name==='Teds <Test> 1'")
    p.evaluate("window.g=FR.test.g")
    assert p.evaluate("g.track") == track and p.evaluate("g.prefs.music===.01 && g.prefs.dark")
    tap(p, "library")
    with p.expect_download() as item:
        tap(p, "export")
    data = item.value.path().read_bytes()
    assert json.loads(data)["track"] == track
    with p.expect_download() as item:
        tap(p, "photo")
    assert item.value.path().read_bytes().startswith(bytes.fromhex("89504e47"))
    with p.expect_download() as item:
        p.click("#offline")
    offline = Path(tmp)/"solo.html"
    item.value.save_as(offline)
    assert offline.read_bytes()==(ROOT/"feline-rider/Feline-Rider-offline.html").read_bytes()
    tap(p, "new")
    tap(p, "library")
    for text in [b'{}', b'{"bad":', data]:
        p.set_input_files("#file", dict(name="test.json", mimeType="application/json", buffer=text))
        if text!=data:
            p.wait_for_selector("#warning")
            assert p.evaluate("!g.track.lines.length")
    p.wait_for_function("!document.querySelector('dialog').open")
    assert p.evaluate("g.track")==track
    solo=browser.new_page(offline=True)
    solo.on("pageerror",lambda e:PROBLEMS.append(str(e)))
    solo.on("request",lambda r:PROBLEMS.append(r.url) if r.url.startswith("http") else None)
    solo.goto(offline.as_uri()+"#test")
    appearance(solo)
    solo.click("#play",timeout=4000)
    solo.wait_for_function("FR.test.g.ride?.state.tick>=35",timeout=4000)
    assert solo.evaluate("document.fonts.check('20px Express')")
    solo.close()
    print("Galerie, Sitzung, JSON, PNG und Einzeldatei ohne Netz geprüft")


def lift(p):
    p.evaluate("""()=>{
      g.load(structuredClone(FR.challenges[7]));
      const event=g.audio.event;
      window.cues=[];
      g.audio.event=(name,...args)=>{
        if(['load','spring','landing','pillow'].includes(name))cues.push([name,g.ride.state.tick]);
        event(name,...args);
      };
    }""")
    tap(p,"line")
    draw(p,world(p,127,0),world(p,266,0))
    tap(p,"speed")
    p.click('[data-rate="1"]')
    tap(p,"play")
    p.wait_for_function("g.mode==='pause' && g.ride.state.wonAt===370")
    assert p.evaluate("cues") == [["load",161],["spring",174],["landing",311]]
    assert "Landung 311" in p.locator("#time").inner_text()
    assert not p.evaluate("g.ride.state.mastery.earned")
    p.eval_on_selector("#seek","el=>{el.value=173;el.dispatchEvent(new Event('input'))}")
    tap(p,"flag")
    p.keyboard.press("ArrowRight")
    assert p.evaluate("g.ride.state.springTick===174 && cues.length===3")
    assert "Absprung 174" in p.locator("#time").inner_text()
    screen(p,"absprung")
    p.keyboard.press("ArrowLeft")
    tap(p,"speed")
    p.click('[data-rate="0.1"]')
    tap(p,"play")
    p.wait_for_function("g.ride.state.tick>=175")
    assert "Absprung" not in p.locator("#time").inner_text()
    tap(p,"stop")
    assert p.evaluate("cues.slice(3)") == [["spring",174]]
    tap(p,"undo")
    p.wait_for_function("!g.checkpoint")
    tap(p,"redo")
    assert p.evaluate("!g.checkpoint")
    p.emulate_media(reduced_motion="reduce")
    tap(p,"prefs")
    p.locator('[data-pref=sfx]').press("Home")
    tap(p,"close")
    tap(p,"speed")
    p.click('[data-rate="4"]')
    tap(p,"restart")
    p.wait_for_function("g.mode==='pause' && g.ride.state.wonAt===370")
    assert p.evaluate("g.prefs.sfx===0 && !g.prefs.mastered.length")
    tap(p,"stop")
    tap(p,"prefs")
    p.locator('[data-pref=sfx]').press("End")
    tap(p,"close")
    tap(p,"undo")
    tap(p,"red")
    p.keyboard.down("Alt")
    for x,y,X,Y in [(127,0,266,0),(304,0,366,-24),(366,-24,468,-123)]:
        draw(p,world(p,x,y),world(p,X,Y))
    p.keyboard.up("Alt")
    p.evaluate("cues.length=0")
    tap(p,"play")
    p.wait_for_function("g.ride.state.tick>=310")
    assert p.evaluate("g.ride.state.flags.length && !g.ride.state.wonAt && !cues.some(([n])=>n==='spring')")
    assert p.locator("#hint").inner_text()=="Die Feder hat Ted verpasst."
    p.evaluate("g.load(structuredClone(FR.challenges[12]));cues.length=0")
    tap(p,"line")
    draw(p,world(p,110,0),world(p,186,0))
    tap(p,"play")
    p.wait_for_function("g.mode==='pause' && g.ride.state.wonAt>0")
    assert p.evaluate("cues") == [["pillow",197]]
    print("Katzenlift mit 1×, 0,1× und 4×, Federton, Kontrollpunkt und Randkontakt geprüft")


def masteries(p, cdp):
    paths={"8":[[127,0,266,0]]}
    paths.update(json.loads(subprocess.check_output(["node","tests/feline-levels.test.cjs","--masteries"],cwd=ROOT)))
    assert p.evaluate("g.prefs.mastered.length===0")
    for label, strokes in paths.items():
        n=int(label)
        tap(p,"library")
        tap(p,"challenges")
        p.locator(f'article[data-item="{n-1}"] [data-do=open]').click()
        p.wait_for_function(f"g.track.challenge==={n}")
        assert "Freiwillig" in p.locator("#mastery").inner_text()
        if n==13:
            tap(p,"spring")
            tap(p,"undo")
            assert p.evaluate("g.track.objects.length===4")
            tap(p,"redo")
            assert p.evaluate("g.track.objects.at(-1).type==='spring'")
        tap(p,"curve" if n==8 else "line")
        for x,y,X,Y,*red in strokes:
            tap(p,"red" if red else "blue")
            drag(p,cdp,world(p,x,y),world(p,X,Y))
        if n==8:
            tap(p,"play")
            assert p.evaluate("""()=>{for(let i=0;i<620&&g.mode==='play';i++)test.tick();
              return g.ride.state.wonAt && !g.ride.state.mastery.earned}""")
            p.eval_on_selector("#seek","el=>{el.value=173;el.dispatchEvent(new Event('input'))}")
            tap(p,"flag")
            tap(p,"stop")
            mid=p.evaluate("g.editor.bend.mid")
            drag(p,cdp,world(p,mid["x"],mid["y"]),world(p,196.5,10))
            assert abs(p.evaluate("g.editor.bend.mid.y")-10)<.1
            p.wait_for_function("!g.checkpoint")
        assert world(p,0,-75)[1] >= p.locator("#task").evaluate("el=>el.getBoundingClientRect().bottom")
        screen(p,f'mastery-{n}-{p.viewport_size["width"]}')
        tap(p,"play")
        result=p.evaluate("""()=>{for(let i=0;i<1600&&g.mode==='play';i++)FR.test.tick();
          g.chase(0,true);
          const s=g.ride.state;return [s.mastery, s.wonAt, s.detached, g.track.lines.slice(-2)]}""")
        assert result[0] and result[0]["earned"] and result[1] and not result[2], (n,p.viewport_size,result)
        assert "Gemeistert" in p.locator("#medal").inner_text()
        assert p.locator('[data-do=advance]').evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        assert p.locator("#arrival").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
        screen(p,f'medal-{n}-{p.viewport_size["width"]}')
        if n==8:
            tap(p,"replay")
            assert p.evaluate("""()=>{for(let i=0;i<600&&g.mode==='play';i++)test.tick();
              return g.ride.state.mastery.earned && g.prefs.mastered.join(',')==='8'}""")
        tap(p,"stop")
    p.wait_for_timeout(410)
    saved=p.evaluate("g.track.lines")
    p.reload()
    p.wait_for_function("window.FR?.test?.g.track.challenge===13")
    p.evaluate("window.g=FR.test.g;window.test=FR.test")
    assert p.evaluate("g.track.lines") == saved
    assert p.evaluate("g.prefs.mastered.join(',')==='8,11,12,13' && g.prefs.solved.length===15")
    assert p.locator('[data-do=spring]').get_attribute("aria-pressed")=="true"
    tap(p,"library")
    tap(p,"challenges")
    assert p.locator("article .mastery",has_text="Gemeistert").count()==4
    tap(p,"close")
    print("Meisterschaften 8, 11–13 und gespeicherte Federstrecke geprüft",p.viewport_size)


def levels(p, touch_mode=False):
    cdp=p.context.new_cdp_session(p) if touch_mode else None
    solutions=json.loads(subprocess.check_output(["node","tests/feline-levels.test.cjs","--solutions"],cwd=ROOT))
    tap(p,"library")
    tap(p,"challenges")
    p.locator("article [data-do=open]").first.click()
    for n, strokes in enumerate(solutions,1):
        p.wait_for_function(f"g.track.challenge==={n}")
        if n==1:screen(p,'raetsel-'+str(p.viewport_size["width"]))
        tap(p,"line")
        for x,y,X,Y,*red in strokes:
            tap(p,"red" if red else "blue")
            drag(p,cdp,world(p,x,y),world(p,X,Y))
        tap(p,"play")
        success=p.evaluate("""()=>{for(let i=0;i<1950&&g.mode==='play';i++)FR.test.tick();
          return g.ride.state.delivered&&g.mode==='pause'&&!g.ride.state.detached}""")
        assert success,(n,p.viewport_size,p.evaluate("g.track.lines.slice(-2)"))
        if n<15:tap(p,"advance")
    assert p.evaluate("g.prefs.solved.length===15")
    print("15 Spielrätsel mit Eingaben gelöst",p.viewport_size)
    tap(p,"stop")
    masteries(p,cdp)
    if touch_mode:return
    for i in range(9):
        tap(p,"library")
        tap(p,"demos")
        p.locator("article [data-do=open]").nth(i).click()
        p.locator("dialog[open]").wait_for(state="hidden")
        tap(p,"play")
        assert p.evaluate("""()=>{for(let i=0;i<1950&&g.mode==='play';i++)FR.test.tick();
            return g.ride.state.delivered && !g.ride.state.detached && g.mode==='pause'}"""),i
        tap(p,"stop")
    print("Einstiegsblatt und alle acht Vorführungen geprüft")


def curves(p, touch_mode):
    w,h=p.viewport_size.values()
    cdp=p.context.new_cdp_session(p) if touch_mode else None
    p.evaluate("g.load(FR.blank())")
    tap(p, "curve")

    def stroke(points):
        if touch_mode:
            touch(cdp,"Start",[points[0]])
            for pt in points[1:]:
                touch(cdp,"Move",[pt])
            touch(cdp,"End",[])
        else:
            p.mouse.move(*points[0])
            p.mouse.down()
            for pt in points[1:]:
                p.mouse.move(*pt)
            p.mouse.up()

    y=round(h*.61)
    stroke([(round(w*(.2+.5*t)),y-round(4*t*(1-t)*h*.18)) for t in [i/12 for i in range(13)]])
    first=p.evaluate("g.track.lines")
    assert len(first)>6 and all(l["group"]==1 for l in first)
    mid=p.evaluate("g.editor.bend.mid")
    x0,y0=world(p,mid["x"],mid["y"])
    assert abs(y0-h*.43)<3, (x0,y0)
    if touch_mode:
        touch(cdp,"Start",[(x0,y0)])
        touch(cdp,"Move",[(x0,y0+35)])
        touch(cdp,"Start",[(x0,y0+35),(x0+60,y0)])
        touch(cdp,"End",[])
        assert p.evaluate("g.track.lines")==first and p.evaluate("!g.preview")
    stroke([(x0,y0),(x0,y+28)])
    bent=p.evaluate("g.track.lines")
    assert bent!=first and bent[0]["x1"]==first[0]["x1"] and bent[-1]["y2"]==first[-1]["y2"]
    assert all(l["group"]==1 for l in bent)
    assert max(l["y2"] for l in bent)>bent[0]["y1"]
    stroke([(round(w*.7),y),(round(w*.88),y-37)])
    assert p.evaluate("g.track.lines.at(-1).group===2")
    assert p.evaluate("g.track.lines[g.editor.bend.index].x1===g.track.lines[g.editor.bend.index-1].x2")
    tap(p,"undo")
    assert p.evaluate("g.track.lines")==bent
    tap(p,"undo")
    assert p.evaluate("g.track.lines")==first
    tap(p,"undo")
    assert p.evaluate("!g.track.lines.length && !g.editor.bend")
    tap(p,"redo")
    assert p.evaluate("g.track.lines")==first
    print("Bogen in einem Zug, Mittelgriff, Anschluss und Verlauf geprüft",w,h)


def mobile(p):
    w,h=p.viewport_size.values()
    screen(p,"touch-"+str(w))
    cdp=p.context.new_cdp_session(p)
    n,z=p.evaluate("[g.track.lines.length,g.camera.z]")
    tap(p,"play")
    assert p.evaluate("""()=>{while(g.mode==='play'&&g.ride.state.tick<1000)FR.test.tick();
      const s=g.ride.state;return s.wonAt>0&&s.turns===1&&s.collected.length===3&&!s.detached}""")
    tap(p,"stop")
    touch(cdp,"Start",[(w*.31,h*.43)])
    touch(cdp,"Move",[(w*.31,h*.51)])
    touch(cdp,"Start",[(w*.31,h*.51),(w*.65,h*.55)])
    touch(cdp,"Move",[(w*.19,h*.51),(w*.81,h*.59)])
    touch(cdp,"End",[])
    assert p.evaluate("g.track.lines.length") == n and p.evaluate("g.camera.z")>z*1.3
    touch(cdp,"Start",[(w*.28,h*.55)])
    touch(cdp,"Move",[(w*.52,h*.6)])
    touch(cdp,"End",[])
    assert p.evaluate("g.track.lines.length")>n
    tap(p,"undo")
    tap(p,"fold")
    assert not p.locator("#pens").is_visible()
    tap(p,"fold")
    assert p.locator("#pens").is_visible()
    print("Finger, Pinch, Abbruch und Leiste geprüft",w,h)


def perf(p):
    result=p.evaluate("""async()=>{
      const t=FR.welcome();
      for(let i=0;i<8500;i++)t.lines.push({type:'blue',x1:i*12,y1:670,x2:i*12+12,y2:670,group:999});
      g.load(t);g.home();FR.test.action('play');
      const stamps=[];
      while(stamps.length<91)stamps.push(await new Promise(requestAnimationFrame));
      FR.test.action('stop');
      return {fps:Math.round(90000/(stamps[90]-stamps[0])),count:t.lines.length,
        maxMs:Math.round(Math.max(...stamps.slice(1).map((v,i)=>v-stamps[i])))}
    }""")
    print("Chrome mit zusätzlicher langer Fahrbahn",p.viewport_size,result)


if __name__=="__main__":
    server=ThreadingHTTPServer(("127.0.0.1",0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}/spasswebsite/"
    with TemporaryDirectory() as tmp, sync_playwright() as api:
        # Chrome 159 liefert in der hiesigen Headless-GPU-Konfiguration leere MediaRecorder-Blöcke.
        b=api.chromium.launch(channel="chrome",args=["--disable-gpu"] if os.getenv("FELINE_SOFTWARE") else [])
        print("Chrome",b.version)
        p=launch(b,base)
        appearance(p)
        transport(p)
        lift(p)
        p.close()
        p=launch(b,base)
        editor(p)
        saves(p,b,tmp)
        p.close()
        for w,h in [(1366,768),(360,800),(390,844),(844,390)]:
            mode=w!=1366
            p=launch(b,base,w,h,mode)
            if mode:mobile(p)
            curves(p,mode)
            levels(p,mode)
            perf(p)
            p.close()
        b.close()
    server.shutdown()
    assert not PROBLEMS,PROBLEMS
    print("Browserprüfungen bestanden")
