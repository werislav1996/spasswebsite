"""Chrome mit Playwright. Die Testuhr existiert nur in der ausgelieferten Testantwort."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, sys

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(os.environ.get("SPORTS_SHOTS", ROOT.parent / "Nassfutter-Sports-Pruefung-20261218"))
OUT.mkdir(exist_ok=True, parents=True)
ThreadingHTTPServer.request_queue_size = 128

class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith("/spasswebsite/"):
            return self.send_error(404)
        self.path = self.path.removeprefix("/spasswebsite")
        return super().do_GET()

    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(("127.0.0.1",0), Site)
Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/spasswebsite/"
errors = []
pw = sync_playwright().start()
engine = os.environ.get("SPORTS_BROWSER", "chrome")
browser = (pw.firefox.launch() if engine == "firefox"
           else pw.chromium.launch(channel=engine if engine!="chromium" else None,
                                   args=["--enable-unsafe-swiftshader"]))
page = browser.new_page(viewport={"width":844,"height":390}, has_touch=True, reduced_motion="reduce")
page.set_default_timeout(15000)
page.on("pageerror",lambda err:errors.append(str(err)))
page.on("response",lambda r:errors.append(r.url) if r.status>=400 else None)
page.on("console",lambda m:errors.append(m.text[:500]) if m.type=="error" else None)
cdp=page.context.new_cdp_session(page) if engine != 'firefox' else None
# Exercise the actual match loop, gesture handlers and transitions with rendering
# decoupled for long sequences. No score, turn, position or result is injected.
hook = """
window.qa={
 get game(){return game}, get cameraHeight(){return w.cam.position.y},
 get audio(){return audio}, get state(){return screen}, get pairs(){return pairs},get sport(){return sport?.key},
 get players(){return active.length},get memory(){return {...w.renderer.info.memory}},
 get points(){return cup?.points},get stats(){return stats},
 freeze(){window.requestAnimationFrame=()=>0;clock=.32},
 ticks(n){
   for(let i=0;i<n&&screen==='play';i++){
      game.step(1/120)
      if(callTime>0&&(callTime-=1/120)<=0)$('call').textContent=''
   }
 },
 step(seconds,render=true){
   this.ticks(Math.ceil(seconds*120))
   if(screen==='play')game.draw?.(seconds)
   if(render){display?.(clock);w.draw(.8,clock)}
 },
 stroke(i=0,x=0,y=.38,back=.12,v=.4){
   const g={id:i,u:i%2?.75:.25,v:i>1?.7:v,age:.19,dx:x,dy:y,back,dist:Math.hypot(x,y)+back*2,path:[[0,0,0],[0,-back,.07],[x,y,.19]]}
   game.input('down',g);game.input('up',g)
 }
}
"""
def instrument(route):
    response=route.fetch()
    route.fulfill(response=response,body=response.text()+"\n"+hook)

page.route("**/nassfutter-sports/main.js",instrument)
page.goto(base+"nassfutter-sports/index.html")
page.wait_for_selector(".hero")
def run(js):
    return page.evaluate(js)
def size(w,h):
    page.set_viewport_size({"width":w,"height":h})
    page.wait_for_timeout(130)
def click(*actions):
    for action in actions:
        page.locator(f'[data-do="{action}"]').first.evaluate("el=>el.click()")
def wait(state):
    page.wait_for_function("s=>window.qa?.state===s",arg=state,polling=30)
def shot(name):
    page.screenshot(path=OUT/(name+".jpg"),quality=92)
def select(n=2,mode="play"):
    if mode=="training":
        click("training")
    elif mode=="cup":
        click("cup","count"+str(n),"begin")
    else:
        click("sport0","count"+str(n),"back")
def start(i):
    click("sport"+str(i),"begin","start")
    wait("play")
def step(seconds):
    run(f"qa.step({seconds})")
def multi(n):
    if not cdp:
        # Firefox unterstützt kein CDP. Gleichzeitige Gesten über den Spieladapter.
        page.evaluate("""n=>{
          const strokes=Array.from({length:n},(_,i)=>({id:i, u:i%2?.75:.25, v:i<2?.37:.77,
            back:0,dx:0,dy:0,dist:0,age:0,path:[[0,0,0]]}))
          strokes.forEach(g=>qa.game.input("down",g))
          strokes.forEach(g=>qa.game.input("up",Object.assign(g,{dy:.2,dist:.2,age:.2,path:[[0,0,0],[0,.2,.2]]})))
        }""",n)
        return
    points=[{"x":int((.22 if i%2==0 else .77)*page.viewport_size["width"]),
             "y":int((.37 if i<2 else .77)*page.viewport_size["height"]),"id":i+1} for i in range(n)]
    for kind in ["touchStart","touchMove","touchEnd"]:
        if kind=="touchMove":
            for a in points:a["y"]-=70
        cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":points if kind!="touchEnd" else []})
def complete(i):
    # Regular, deterministic gestures, including deliberate misses and gutters.
    page.evaluate("""i=>{
      const n=qa.players;
      for(let k=0;k<260 && qa.state==='play';k++){
        if(i===0){qa.stroke(0,k%3===0?.33:.002);qa.step(7,false)}
        if(i===1){for(let j=0;j<n;j++)qa.stroke(j);qa.step(5,false)}
        if(i===2){qa.stroke(0,0,.19,.07);qa.step(18,false)}
        if(i===3){qa.stroke();qa.step(3.8,false)}
        if(i===4){qa.stroke(0,0,.25);qa.step(.46,false)}
      }
      qa.step(0)
    }""",i)
    assert run("qa.state")!="play",(i,run("document.getElementById('hud').innerText"),errors)

def cpu_matches():
    # Only seat 0 receives input. All five regular games must end without player 2.
    run("qa.freeze()")
    click("home")
    before = run("JSON.stringify(qa.stats)")
    for i in range(5):
        click("sport"+str(i), "cpu", "quick")
        wait("play")
        page.evaluate("""i=>{
          for(let k=0;k<1200 && qa.state==='play';k++){
            if(i===0){qa.stroke(0,0);qa.step(7,false)}
            if(i===1){qa.stroke(0);qa.step(.25,false)}
            if(i===2){qa.stroke(0,0,.19,.07);qa.step(18,false)}
            if(i===3){qa.stroke();qa.step(3.8,false)}
            if(i===4){qa.stroke(0,0,.25);qa.step(.46,false)}
          }
        }""",i)
        assert run("qa.state")=="result", (i,errors)
        assert run("JSON.stringify(qa.stats)")==before
        assert run("JSON.parse(localStorage['nfs.1.cpu'])[qa.sport]") in [1,2]
        click("home")

def contacts():
    # Freeze only the rendering clock. Deliver browser keyboard and pointer events
    # between the regular 120 Hz simulation steps for repeatable contact windows.
    run("qa.freeze()")
    click("home")
    select()
    start(1)
    run("qa.stroke(0);qa.step(1.32)")
    shot("aufschlag")
    for i in range(7):
        receiver = 1 - i % 2
        # Der Ball muss die Seite wechseln und den nächsten Spieler erreichen.
        run('''()=>{for(let k=0;k<90&&!document.querySelector("#hint").textContent.includes("jetzt wischen");k++)qa.step(.025,false)}''')
        assert ("Diana" if receiver else "Martin") in page.locator("#hint").inner_text()
        if i == 6:
            break
        run(f"qa.stroke({receiver});qa.step(.31)")
        if i == 0:
            shot("return")
    assert "0 : 0" in page.locator("#score").inner_text()
    assert not page.locator("#call").text_content()
    click("pause","switch")
    start(3)
    run("qa.stroke(0);qa.step(1);qa.stroke(1,0,.54);qa.step(1.02)")
    shot("abschlag")
    assert "Ball im Spiel" in page.locator("#hint").inner_text()
    step(1.32)
    assert "Wiederholung" in page.locator("#hint").inner_text()
    if "Wiederholung" in page.locator("#hint").inner_text():
        run("qa.stroke(1);qa.step(.01)")
    assert page.locator("#call").text_content()=="Home Run",page.locator("#hud").text_content()
    click("pause","switch")
    start(4)
    page.keyboard.down("j")
    step(.28)
    page.keyboard.press("d")
    step(.21)
    assert page.locator("#call").text_content()=="Block"
    page.keyboard.up("j")
    step(.4)
    page.mouse.click(113,155)
    step(.18)
    assert page.locator("#call").text_content()=="Kopftreffer"
    shot("boxkontakt")
    step(.5)
    page.keyboard.press("h")
    page.keyboard.press("d")
    step(.17)
    assert "Daneben" in page.locator("#call").text_content() or "2 P" in page.locator("#score").inner_text()
    page.keyboard.press("Escape");wait("paused")
    click("switch")
    start(0)
    page.mouse.move(397,227);page.mouse.down();page.mouse.move(398,272);page.mouse.move(398,119);page.mouse.up()
    step(.41);assert "km/h" in page.locator("#score").inner_text()
    step(1.36);shot("pins")
    step(3.5)
    click("pause","switch");start(2)
    assert page.locator("meter").is_visible()
    page.mouse.move(358,197);page.mouse.down();page.mouse.move(358,302)
    assert float(page.locator("meter").get_attribute("value"))>.5
    page.mouse.move(358,99);page.mouse.up();step(.95);shot("flug")
    click("pause","home")
    select(1,"training")
    click("sport2","opt1","begin","start");wait("play")
    run("qa.stroke(0,0,.17,.09);qa.step(2.45)")
    assert page.locator("#call").text_content()=="Eingelocht!",page.locator("#hud").text_content()
    click("pause","home")
    size(667,375);click("settings");shot("optionen");click("keys");shot("tastatur");click("settings","back")
    click("stats");shot("statistik")
    print("Ballwechsel, Home Run, Boxkontakte, Maus und Tastatur OK")

def previews():
    size(1280,720);run("qa.freeze()");step(0)
    directory=ROOT/"nassfutter-sports"/"previews"
    directory.mkdir(exist_ok=True)
    def capture(name):
        step(0)
        page.screenshot(path=directory/(name+".jpg"),quality=89)
    click("home");capture("menue")
    click("sport1","count4");capture("figuren")
    click("seat0");capture("auswahl");click("cast0","back")
    for i in range(5):
        start(i);step(1.45)
        if i==0:
            run("qa.stroke(0,0,.37,.12);qa.step(1.8)")
        if i==1:run("qa.stroke(0);qa.step(.87)")
        if i==4:run("qa.stroke(0,0,.2);qa.step(.09)")
        capture(run("qa.sport"))
        click("pause","switch")
    assert not errors,errors

def long_matches():
    run("qa.freeze()");click("home")
    select()
    for i,choice in enumerate([1,2,1,1,0]):
        click("sport"+str(i),"opt"+str(choice),"begin","start");wait("play")
        if i==4:
            run("qa.stroke(0,0,.1);qa.step(62.2)")
            assert "Runde 2" in page.locator("#score").inner_text()
            run("qa.step(125)")
        else:
            complete(i)
        wait("result")
        print("Langfassung",i,page.locator(".rows").inner_text().replace("\n"," "),flush=True)
        click("switch")
    click("back")
    wait("home");select(2,"cup")
    for i in range(5):
        click("start");wait("play")
        if i==4:
            page.evaluate("""()=>{
              for(let j=0;j<63&&qa.state==='play';j++){qa.stroke(1,0,.25);qa.step(.47,false)}
            }""")
        else:complete(i)
        wait("standing");click("advance")
    wait("intro")
    assert "Stechen" in page.locator("#menu h2").text_content()
    click("start");wait("play")
    run("qa.stroke(0,.35);qa.step(7);qa.stroke(0,.35);qa.step(7)")
    wait("tie");click("begin","start");wait("play")
    run("qa.stroke(0,.35);qa.step(7);qa.stroke(0,0);qa.step(7)")
    wait("result");step(0);shot("stechen")
    assert run("qa.stats[1].cups===1")
    print("Gleichstand und wiederholtes Stechen OK")

def competition():
    run("qa.freeze()");click("home");select(2,"cup")
    for i in range(5):
        click("start");wait("play")
        if i == 2:
            assert "Seeblick · Bahn 1" in page.locator("#score").inner_text()
            assert run("localStorage.getItem('nfs.1.cup')") is None
        complete(i)
        print("Disziplin",i,run("qa.state"),run("qa.points"),flush=True)
        assert run("qa.state")== "standing"
        click("advance")
    if run("qa.state")=="intro":
        click("start");wait("play");complete(0)
    wait("result");step(0);shot("meisterschaft")
    assert run("JSON.parse(localStorage['nfs.1.cup']).nextGolf") == 1
    click("again");wait("intro")
    for i in range(2):
        click("start");wait("play");complete(i);click("advance")
    assert "Apfelhain" in page.locator("#menu h2").text_content()
    click("start");wait("play")
    assert "Apfelhain · Bahn 2" in page.locator("#score").inner_text()
    run("qa.stroke(0,0,.19,.07);qa.step(18,false)")
    assert "Diana" in page.locator("#score").inner_text()
    assert "Apfelhain · Bahn 2" in page.locator("#score").inner_text()
    click("pause","home")
    # Ein abgebrochener Cup verbraucht die Bahn auch nach Neuladen nicht.
    page.reload(wait_until="domcontentloaded", timeout=60000)
    page.wait_for_selector(".hero", timeout=60000)
    run("qa.freeze()");click("home","cup")
    assert "Apfelhain" in page.locator(".choices").inner_text()
    click("back")
    for i in range(5):
        select();click("sport"+str(i),"opt0","begin","start");wait("play")
        complete(i);wait("result");step(.1);shot("ergebnis-"+str(i))
        click("again");wait("intro");click("start");wait("play");click("pause","home")
        print("Revanche",i,run("qa.memory"),flush=True)
    assert run("JSON.parse(localStorage['nfs.1.cup']).nextGolf") == 1
    click("stats");assert run("qa.stats[0].played>=10")
    click("confirm","stats");assert run("qa.stats[0].played>=10")
    click("confirm","clear");assert run("Object.keys(qa.stats).length===0")
def league():
    run("qa.freeze()");click("home")
    for n in [3,4]:
        select(n,"cup")
        for i in range(5):
            games=0
            while run("qa.state") in ("between","intro"):
                if run("qa.state")=="between":click("next")
                click("start");wait("play");complete(i);games+=1
            wait("standing")
            assert games==({1:3,3:3,4:3} if n==3 else {1:6,3:6,4:4}).get(i,1)
            assert abs(sum(run("qa.points"))-(i+1)*(10 if n==3 else 11))<.001
            print("Turnier",n,i,games,run("qa.points"),flush=True)
            if i==4:
                step(0);shot("rangliste-"+str(n))
            click("advance")
        if run("qa.state")=="intro":
            click("start");wait("play");complete(0)
        wait("result");step(0);shot("meisterschaft-"+str(n));click("home")
    select(4);click("sport1","double","begin","start");wait("play")
    complete(1);wait("result");click("home")
    for i in range(5):
        select(1,"training");click("sport"+str(i))
        if i!=1:click("opt1")
        click("begin","start");wait("play")
        run("qa.stroke(0,0,.21,.06); qa.step(5)")
        shot("training-"+str(i));click("pause","home")
    print("Turniere, Doppel und Übungen OK")

def layout():
    for w,h in [(667,375),(844,390),(915,412),(1024,768),(1920,1080),(390,844)]:
        size(w,h)
        shot(f"titel-{w}")
    size(844,390);page.locator(".hero button").tap();shot("hauptmenue")
    click("sport1","count4");shot("figuren")
    click("seat1","cast0")
    assert "Diana" in page.locator("[data-do=seat0]").inner_text()
    assert "Martin" in page.locator("[data-do=seat1]").inner_text()
    click("seat1","cast1");shot("auswahl");click("back")
    for n in [4,3,2]:
        if n!=4:select(n)
        for i in range(5):
            start(i)
            if i==2:
                assert page.locator('[aria-label="Schläger"]').is_visible()
                assert page.locator('#tools canvas').is_visible()
            if n==4:
                for w,h in [(667,375),(844,390),(915,412),(1024,768),(1920,1080)]:
                    size(w,h)
                    assert run("[...document.querySelectorAll('#hud button, #hud select, nav button')].filter(e=>e.offsetWidth).every(e=>e.getBoundingClientRect().right<=innerWidth+1&&e.getBoundingClientRect().bottom<=innerHeight+1)")
                    if w in [667,1024]:shot(f"{run('qa.sport')}-{w}")
                size(844,390)
            multi(4 if n==4 and i==1 else 2)
            page.mouse.move(185,246);page.mouse.down();page.mouse.move(185,290);page.mouse.move(184,105,steps=3);page.mouse.up()
            if i==0 and n==4:
                size(390,844);wait("paused");shot("drehen")
                size(844,390);click("resume")
            click("pause","switch");wait("sports")
            assert not errors,errors
        click("back")
        wait("home")
        print("Eingaben",n,flush=True)
    for i in range(5):
        select(1,"training");start(i);multi(1);click("pause","home")
    click("settings","quality","music","fx","back")
    assert run("JSON.parse(localStorage.getItem('nfs.1.options')).q===2")
    page.reload();page.wait_for_selector(".hero")
    assert run("JSON.parse(localStorage.getItem('nfs.1.options')).music===false")
if __name__=="__main__":
    try:
        if "long" in sys.argv: long_matches()
        elif "previews" in sys.argv: previews()
        elif "cpu" in sys.argv: cpu_matches()
        elif "contacts" in sys.argv: contacts()
        elif "league" in sys.argv: league()
        elif "cup" in sys.argv: competition()
        else: layout()
        assert not errors,errors
        print(engine,"OK",browser.version,OUT)
    finally:
        if errors:print(errors)
        browser.close()
        pw.stop()
        server.shutdown()
