r"""Unreal Tedament mit Chrome und parallelen CDP-Touchkontakten prüfen.

python tests/miaulennium-touch.py
python tests/miaulennium-touch.py --offline
python tests/miaulennium-touch.py --output "C:\Pfad\zur\Pruefung"

Playwright für Python und Chrome müssen installiert sein. Kein echter
Android-Hardwaretest. Pro Grösse wird ein neues Browserprofil verwendet.
Ein lokaler HTTP-Server öffnet nur auf 127.0.0.1 und schliesst am Ende.
"""

import argparse
import functools
import http.server
import json
import math
import threading
from contextlib import nullcontext
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
STATE = """() => {
  const s=MIA.session(), a=s.game.player, p=s.input;
  return {x:a.x, y:a.y, z:a.z, vy:a.vy, speed:Math.hypot(a.vx,a.vz),
    yaw:a.yaw, pitch:a.pitch, gun:a.weapon, ammo:a.ammo[2], jumping:!a.grounded, time:s.game.time,
    dead:a.dead, delay:s.delay, dodge:a.dodgeDelay, secondary:a.secondary, paused:s.paused,
    pointers:[...p.pointers.values()].map(m=>m.id).sort(), keys:[...p.keys], stick:[p.ax,p.ay],
    wheel:!document.querySelector('#radial').hidden, table:!document.querySelector('#board').hidden};
}"""


class LocalServer(http.server.ThreadingHTTPServer):
    request_queue_size = 64


class Quiet(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):
        pass


def point(page, selector, fx=.5, fy=.5):
    box = page.locator(selector).bounding_box()
    assert box, selector
    x = round(box["x"] + box["width"] * fx)
    y = round(box["y"] + box["height"] * fy)
    found = page.evaluate("""([x,y,target]) => !!document.elementFromPoint(x,y)?.closest(target)""",
                          [x, y, selector])
    assert found, (selector, x, y, page.evaluate("([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,160)", [x, y]))
    return x, y


def check(browser, url, profile, label, output):
    context = browser.new_context(**profile)
    if url.startswith('file:'):
        context.set_offline(True)
    page = context.new_page()
    page.set_default_timeout(18000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append([msg.text,msg.location.get("url","")[:160]]) if msg.type == "error" else None)
    page.on("response", lambda res: errors.append(str(res.status)+" "+res.url[:90]) if res.status>=400 else None)
    cdp = context.new_cdp_session(page)

    def send(kind, *points):
        cdp.send("Input.dispatchTouchEvent", {
            "type": "touch" + kind,
            "touchPoints": [{"id": i+1, "x": x, "y": y, "radiusX": 3, "radiusY": 3}
                            for i, (x, y) in enumerate(points)]
        })

    def wait(expr, timeout=18000):
        page.wait_for_function("()=>{const s=MIA.session(),a=s.game?.player;return "+expr+"}", timeout=timeout)

    def action(key):
        page.locator('[data-page="' + key + '"]:visible').tap()

    def setting(key, where):
        el = page.locator('[data-pref="' + key + '"]:visible')
        el.scroll_into_view_if_needed()
        box = el.bounding_box()
        el.tap(position={"x": round(box["width"]*where), "y": round(box["height"]/2)})

    def face_gate():
        # Die Startplätze werden zufällig gewählt. Vor dem Sprung mit einer
        # echten Wischbewegung in Richtung des freien Basisausgangs schauen.
        delta = page.evaluate("""()=>{
          const {game:g,settings:k}=MIA.session(), a=g.player, base=g.map.bases[a.team];
          const exit=base.x+(a.team===0?4.8:-4.8);
          return (Math.atan2(exit-a.x,a.z-base.z)-a.yaw)/(.0042*k.touchSensitivity)-43;
        }""")
        if abs(delta)>2:
            start = point(page, "#aim", .53, .33)
            send("Start",start)
            send("Move",(round(start[0]+delta),start[1]))
            send("End")
            wait("!s.input.pointers.size")

    def look_down_route():
        # Für den Screenshot nach dem Sprung eine freie Blickachse suchen.
        # Ausschliesslich die physische Wischgeste ändert die Blickrichtung.
        dx, dy = page.evaluate("""()=>{
          const {game:g,settings:k}=MIA.session(), a=g.player;
          const origin={x:a.x,y:a.y+1.6,z:a.z};
          const ray=angle=>g.trace(origin,{x:Math.sin(angle),y:0,z:-Math.cos(angle)},60)?.distance??60;
          let best=-1, delta=0;
          for(let i=-32;i<=32;i++) {
            const d=i*Math.PI/32, y=a.yaw+d;
            const score=ray(y)+.7*(ray(y-.135)+ray(y+.135))+.5*(ray(y-.37)+ray(y+.37))-.9*Math.abs(d);
            if(score>best){best=score;delta=d}
          }
          return [delta/(.0042*k.touchSensitivity),(a.pitch+.044)/(.0042*k.touchSensitivity)];
        }""")
        w=page.viewport_size["width"]
        n=max(1,math.ceil(abs(dx)/(.39*w)))
        for _ in range(n):
            start=point(page,"#aim",.50,.34)
            send("Start",start)
            send("Move",(round(start[0]+dx/n),round(start[1]+dy/n)))
            send("End")
        wait("!s.input.pointers.size")

    def large_roster(mode):
        page.reload()
        page.wait_for_function("()=>!!window.MIA?.session")
        action("quick")
        if mode=="lms":
            page.locator('[data-field="mode"]').select_option("lms")
        page.locator('[data-field="count"]').select_option("16")
        action("begin")
        wait("s.playing && !s.paused")
        send("Start",point(page,"#ranking"))
        wait("!document.querySelector('#board').hidden && document.querySelectorAll('#board tbody tr').length===16")
        bounds = page.locator("#board .table").evaluate(
            "t=>[t.scrollHeight-t.clientHeight,t.scrollWidth-t.clientWidth]")
        assert max(bounds)<=1, (label,mode,bounds)
        send("Cancel")
        if mode=="lms":
            send("Start",point(page,"#wheel"))
            wait("!document.querySelector('#radial').hidden")
            slots=page.locator("#radial span").evaluate_all("""nodes=>nodes.map(el=>{
              const r=el.getBoundingClientRect();
              const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
              return target.closest('span')===el&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1
            })""")
            assert len(slots)==12 and all(slots), slots
            send("Cancel")

    try:
        page.goto(url)
        page.wait_for_function("()=>!!window.MIA?.session")
        wait("s.input.touch && s.screen==='home'")
        assert page.evaluate("()=>localStorage.getItem('nassfutter.miaulennium.v1')===null")
        action("settings")
        setting("buttons", .62)
        setting("touchSensitivity", .56)
        page.locator('[data-pref="assist"]').tap()
        prefs = page.evaluate("MIA.session().settings")
        assert prefs["buttons"] > 100 and prefs["touchSensitivity"] > 1 and not prefs["assist"], prefs
        page.reload()
        page.wait_for_function("()=>!!window.MIA?.session")
        assert prefs == page.evaluate("MIA.session().settings")
        action("quick")
        # Die Prüfung der Pistole mit vollem 48er-Magazin bleibt auf Orbital Divide.
        page.locator('[data-pick="0"]').tap()
        page.locator('[data-field="count"]').select_option("4")
        page.locator('[data-field="skill"]').select_option("0")
        action("begin")
        # Der Countdown hält die Physik noch an. Auch Eingaben, die vor dem
        # ersten Tick abgebrochen werden, dürfen später nicht zurückkehren.
        wait("s.playing && !s.paused && s.delay>0")
        contacts=page.evaluate("""()=>['fire','alt','jump','dodge','last'].map(id=>{
          const r=document.getElementById(id).getBoundingClientRect();
          return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]
        })""")
        send("Start",*contacts)
        send("Cancel")
        aborted=page.evaluate("""()=>{const {input:i,delay}=MIA.session();
           return [delay,[...i.pending],i.jump,i.jumpHeld,i.dodge,i.weapon??null,i.pointers.size]}""")
        assert aborted[0]>0 and aborted[1:]==[[],False,False,False,None,0],aborted
        wait("s.playing && !s.paused && s.delay===0 && s.game.time>0", 90000)
        assert not page.locator("#touch").is_hidden()
        for key in ["stick","jump","alt","dodge","fire","last","wheel","hold","ranking"]:
            point(page, "#"+key)
        face_gate()
        a = page.evaluate(STATE)
        assert a["gun"] == 2 and a["ammo"]==48 and not a["dead"] and not a["jumping"], a
        stick = point(page, "#stick", .5, .23)
        aim = point(page, "#aim", .54, .34)
        fire = point(page, "#fire")
        jump = point(page, "#jump")
        send("Start", stick, aim, fire, jump)
        send("Move", stick, (aim[0]+43,aim[1]-13), fire, jump)
        wait("s.input.pointers.size===4 && s.input.jumpHeld && a.ammo[2]<"+str(a["ammo"])+" && !a.grounded && a.y>"+str(a["y"]+.08))
        b = page.evaluate(STATE)
        assert b["pointers"] == ["aim","fire","jump","stick"] and "fire" in b["keys"], b
        assert b["speed"]>.1 and math.hypot(b["x"]-a["x"],b["z"]-a["z"])>.001, (a,b)
        assert b["yaw"]>a["yaw"]+.04 and b["pitch"]>a["pitch"]+.02, (a,b)
        if output and label == "844x390":
            page.screenshot(path=output/"Touch-Querformat.png")
        send("Cancel")
        wait("s.input.pointers.size===0 && !s.input.keys.size && !s.input.ax && !s.input.ay")
        page.wait_for_function("()=>!document.querySelector('#touch .held')")
        wait("a.grounded && a.cool<=0")
        a2 = page.evaluate(STATE)
        send("Start", point(page, "#alt"))
        wait("a.secondary && a.ammo[2]<"+str(a2["ammo"]))
        send("End")
        wait("!a.secondary")
        if output and label=="390x844":
            look_down_route()
        # Ein abgebrochener Wechsel darf keine Waffe übernehmen.
        wheel = point(page, "#wheel")
        for release in ["Cancel","End"]:
            send("Start", wheel)
            page.locator('#radial [data-weapon="0"]').wait_for(state="visible")
            target = point(page, '#radial [data-weapon="0"]')
            send("Move", target)
            wait("s.input.choice===0")
            if release == "End" and output and label == "390x844":
                page.screenshot(path=output/"Touch-Waffenrad.png")
            send(release)
            wait("s.input.pointers.size===0 && document.querySelector('#radial').hidden")
            wait("a.weapon==="+("0" if release=="End" else "2"))
        send("Start", point(page, "#last"))
        send("End")
        wait("a.weapon===2")
        send("Start", point(page, "#ranking"))
        wait("!document.querySelector('#board').hidden && document.querySelectorAll('#board tbody tr').length===4")
        send("Cancel")
        wait("document.querySelector('#board').hidden")
        wait("a.grounded && a.dodgeDelay<=0")
        send("Start", point(page,"#dodge"))
        wait("a.dodgeDelay>0 && !a.grounded")
        send("End")
        send("Start", point(page,"#hold"))
        send("End")
        wait("s.paused")
        before = page.evaluate(STATE)
        action("options")
        page.locator('#overlay [data-pref="assist"]').tap()
        assert page.evaluate("MIA.session().settings.assist")
        assert page.evaluate(STATE)["time"] == before["time"]
        action("resume")
        wait("!s.paused && s.game.time>"+str(before["time"]))
        assert not page.evaluate(STATE)["pointers"]
        large_roster("ctc")
        large_roster("lms")
        assert not errors, errors
        print(label, json.dumps({"buttons":prefs["buttons"],"sensitivity":prefs["touchSensitivity"],
             "scoreboards16":["ctc","lms"],"contacts":b["pointers"],"ammo":b["ammo"],"dy":round(b["y"]-a["y"],3),
             "speed":round(b["speed"],2),"yawDelta":round(b["yaw"]-a["yaw"],3),
             "pitchDelta":round(b["pitch"]-a["pitch"],3)}), flush=True)
    except Exception:
        print(label, errors, flush=True)
        if page.evaluate("!!window.MIA?.session?.().game"):
            print(page.evaluate(STATE), flush=True)
        raise
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, help="Optionaler Ordner für zwei Bildschirmfotos")
    parser.add_argument("--offline", action="store_true", help="Einzeldatei ohne Netz prüfen")
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True,exist_ok=True)
    handler = functools.partial(Quiet, directory=str(ROOT))
    site = nullcontext() if args.offline else LocalServer(("127.0.0.1", 0), handler)
    with site as server, sync_playwright() as api:
        if args.offline:
            url = (ROOT / "miaulennium" / "MIAULENNIUM.html").as_uri()
        else:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            url = f"http://127.0.0.1:{server.server_port}/miaulennium/"
        browser = api.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
        print("Chrome",browser.version,flush=True)
        try:
            for w,h in [(844,390),(390,844)]:
                profile = dict(has_touch=True,is_mobile=True,viewport={"width":w,"height":h})
                check(browser,url,profile,f"{w}x{h}",args.output)
            android = dict(api.devices["Pixel 7 landscape"])
            android.pop("default_browser_type",None)
            check(browser,url,android,"Pixel 7 "+str(android["viewport"]),args.output)
        finally:
            browser.close()
            if server:
                server.shutdown()


if __name__ == "__main__":
    main()
