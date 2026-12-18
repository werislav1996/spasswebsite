"""Run with python tests/flappy-ted-browser.py, Playwright and local Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'nassfutter.flappy-ted.v1'


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


def check(page, base):
    page.set_default_timeout(4500)
    page.goto(base + 'flappy-ted/index.html')
    page.evaluate("Ted.ready")
    page.evaluate("document.fonts.ready")
    page.evaluate("""() => {
        // Observe the model without exposing a game debug API.
        const make=Flight.make;
        Flight.make=(...args)=>window.run=make(...args);
    }""")

    def act(name):
        scope = '#panel ' if page.locator('#panel[open]').count() else ''
        page.locator(scope+'[data-action="'+name+'"]:visible').first.click()

    def stat():
        return page.evaluate('key=>JSON.parse(localStorage.getItem(key))', KEY)

    def flaps():
        return page.evaluate('run.flaps')

    for w, h in [(1366,768), (844,390), (390,844), (360,640), (768,1024)]:
        page.set_viewport_size(dict(width=w, height=h))
        assert page.evaluate("""() => {
            const rect = s=>document.querySelector(s).getBoundingClientRect();
            const logo=rect('h1'), buttons=rect('.modes');
            return [...document.querySelectorAll('#menu button, #menu a')].every(el=>{
              const r=el.getBoundingClientRect();
              return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight;
            }) && logo.bottom<buttons.top && (innerWidth>innerHeight || buttons.top-logo.bottom>95);
        }""")
    page.set_viewport_size(dict(width=390,height=844))
    act("training")
    act("guide")
    assert not stat()['guide']
    assert flaps() == 0
    page.touchscreen.tap(165, 374)
    assert flaps() == 1
    page.keyboard.down('Space')
    for _ in range(4):
        page.keyboard.down('Space')
    page.keyboard.up('Space')
    assert flaps() == 2
    for _ in range(6):
        page.keyboard.press('Space')
    assert flaps() == 8
    page.mouse.click(140,376)
    assert flaps() == 9
    page.wait_for_function("run.fails>0 && run.state==='flying'")
    act('pause')
    t=page.evaluate('run.t')
    page.wait_for_timeout(140)
    assert page.evaluate('run.t') == t
    assert stat()['flaps'] == 9 and stat()['fails'] >= 1 and stat()['meters'] > 0
    act('guide')
    act('resume')
    page.keyboard.press('p')
    act('menu')
    act('classic')
    page.keyboard.press('Space')
    page.wait_for_selector('#panel[open] [data-action=retry]', timeout=6000)
    assert page.evaluate('run.state') == 'crash'
    page.keyboard.press('Space')
    assert flaps()==1 and page.evaluate('run.state')=='flying'
    act('pause')
    act('menu')
    act('campaign')
    assert page.locator('.route button').count()==32
    act('level0')
    # Drive one complete level from key events at the browser's animation rate.
    page.evaluate("""() => {
        const press=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
        const loop=()=>{
            if(run.state!=='flying')return;
            const g=run.gates.find(g=>g.x>=-55)||run.gates.at(-1);
            if(run.y>=g.y+29 && run.vy>=-35)press();
            requestAnimationFrame(loop);
        };
        press();loop();
    }""")
    page.wait_for_function("run.state==='won'", timeout=20000)
    page.wait_for_selector('#panel[open] [data-action=level1]')
    assert stat()['done']==[0] and stat()['best']['campaign']==6
    act('level1')
    assert page.evaluate("run.level===1 && run.state==='ready'")
    act('pause')
    act('menu')
    act('sound')
    assert not stat()['sound']
    page.reload()
    page.evaluate("Ted.ready")
    assert page.locator('[data-action=sound]').get_attribute('aria-label')=='Ton einschalten'
    act('records')
    assert '1 von 32' in page.locator('#content').inner_text()
    act('gear')
    act('wear0')
    assert stat()['gear']==0
    act('close')
    # Exercise each visible attachment on the same unlocked profile.
    page.add_init_script("""if (!sessionStorage.seeded) {
      sessionStorage.seeded='yes';
      localStorage.setItem('nassfutter.flappy-ted.v1',JSON.stringify({
      done:Array.from({length:32},(_,i)=>i),flaps:100,items:8,meters:1500,
      best:{classic:19},fails:12,sound:false
    }))}""")
    page.reload()
    page.evaluate("Ted.ready")
    act('gear')
    for i in range(10):
        act('wear'+str(i))
        assert stat()['gear']==i
        page.evaluate("new Promise(requestAnimationFrame)")
    act('close')
    page.set_viewport_size(dict(width=1280,height=720))
    act('campaign')
    page.evaluate('''() => {
        const make=Flight.make;
        Flight.make=(...args)=>window.run=make(...args);
    }''')
    act('level25')
    page.evaluate('''() => {
        const taps=[0,22,38,54,78,94,110,119,134,151,160,178,202,220,239,255,273,282,291,300,315,339,356,365,380,400,428,447,456,470,494,509,526];
        for(let i=0;i<315;i++){
            if(taps.includes(i))Flight.flap(run);
            Flight.advance(run,1/30);
        }
    }''')
    page.evaluate('new Promise(requestAnimationFrame)')
    assert page.evaluate("run.gates.some(g=>g.orbit && Math.abs(g.x)<430) && run.state==='flying'")
    act('pause')
    act('menu')
    act('chaos')
    page.keyboard.press('Space')
    page.wait_for_function("document.querySelector('#effects').textContent.length>0")
    act('pause')
    assert page.locator('.stat').count()==6
    act('menu')
    act('training')
    page.mouse.click(250,365)
    performance=page.evaluate("""() => new Promise(resolve=>{
      const frames=[];
      let last=performance.now();
      function sample(now) {
        if(now>last)frames.push(now-last);
        last=now;
        if(frames.length<90)return requestAnimationFrame(sample);
        const fps=1000*frames.length/frames.reduce((a,b)=>a+b,0);
        resolve([Math.round(fps),Math.round(frames.sort((a,b)=>a-b)[85])]);
      }
      requestAnimationFrame(sample);
    })""")
    print('Chrome im Training bei 1280 x 720, FPS und p95 in ms',performance)
    page.add_init_script("""Object.defineProperty(window,"localStorage",{get(){throw Error("blocked")}})""")
    page.reload()
    page.evaluate("Ted.ready")
    assert page.locator('#storage').is_visible()
    act('classic')
    page.touchscreen.tap(281,313)
    assert not page.locator('#hint').is_visible()


if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),Site)
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        errors=[]
        with sync_playwright() as api:
            browser=api.chromium.launch(channel="chrome")
            page=browser.new_page(has_touch=True)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            check(page,f'http://127.0.0.1:{server.server_port}/')
            assert not errors,errors
            browser.close()
        print('Bedienung, Kampagnenflug, Neustart, Accessoires und Speicher geprüft.')
    finally:
        server.shutdown()
