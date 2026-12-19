"""Run with python tests/flappy-ted-browser.py, Playwright and local Chrome."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
KEY = 'nassfutter.flappy-ted.v1'
HIGH_ROUTE = [0,22,38,54,78,94,110,119,134,151,160,178,202,220,239,255,273,
              282,291,300,315,339,356,365,380,400,428,447,456,470,494,509,526]


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


def check_replays(page, act, stat):
    # Keep the game's actual frame, input, sound and persistence handlers. Only
    # drive the animation clock ourselves until the next reload.
    page.evaluate("""() => new Promise(resolve => {
        let next, now;
        requestAnimationFrame(t => { now=t; resolve() });
        window.requestAnimationFrame=callback=>{ next=callback };
        window.render=ms=>next(now+=ms);
        const make=Flight.make, game=Scene.game, draw=Ted.draw, play=Sound.play;
        window.cues=[];
        Flight.make=(...args)=>window.run=make(...args);
        Scene.game=(f,t,s,fx)=>{ window.fx=fx; game(f,t,s,fx) };
        Ted.draw=(c,x,y,w,t,o)=>{
            window.pose={x,y,w,...o};
            return draw(c,x,y,w,t,o);
        };
        Sound.play=(event,...args)=>{ cues.push(event); play(event,...args) };
        window.sources=0;
        const start=AudioScheduledSourceNode.prototype.start;
        AudioScheduledSourceNode.prototype.start=function(...args){
            sources++;
            return start.apply(this,args);
        };
    })""")
    page.set_viewport_size(dict(width=1366,height=768))
    act('classic')
    page.evaluate('render(0); window.idle=fx.pose.wing')
    page.mouse.click(360,370)
    assert page.evaluate("run.flaps===1 && run.vy===-360")
    page.evaluate("render(0)")
    assert page.evaluate("fx.pose.wing>idle && !fx.pose.paw && !fx.pose.ear")
    page.evaluate("render(70)")
    assert page.evaluate('fx.pose.wing > .98')
    page.evaluate("render(50); window.previous=fx.pose")
    page.keyboard.press('Space')
    assert page.evaluate("""() => {
        render(0);
        const {wing,paw,ear}=fx.pose;
        return run.flaps===2 && run.vy===-360 && wing>previous.wing &&
            wing-previous.wing<.18 && ear===previous.ear && paw===previous.paw;
    }""")
    page.evaluate("for(let n=0;n<15 && run.state==='flying';n++) render(100)")
    assert page.evaluate("run.state==='crash' && fx.dead===0")
    page.evaluate("render(250); render(250); render(189)")
    assert page.evaluate("!fx.landed && !cues.includes('land') && Math.abs(pose.angle)<.001")
    page.evaluate("render(2)")
    assert page.evaluate("""fx.landed && pose.land>0 && Math.abs(pose.angle)<1e-6 &&
        cues.filter(e=>e==='land').length===1""")
    page.keyboard.press('Space')
    assert page.evaluate("run.state==='crash'")
    page.evaluate("render(120)")
    page.keyboard.press('Space')
    page.evaluate("render(1)")
    assert page.evaluate("""run.state==='flying' && run.flaps===1 && !run.impact &&
        !fx.landed && !fx.dead && !pose.land && !fx.rescue && !fx.breeze && fx.feathers.length<=1""")
    act('pause')
    act('menu')
    act('settings')
    act('motion')
    assert not stat()['motion']
    act('close')
    act('classic')
    page.keyboard.press('Space')
    page.evaluate("for(let n=0;n<15 && run.state==='flying';n++) render(100)")
    assert page.evaluate("""() => {
        const {x,w}=pose;
        for(let n=0;n<14;n++) {
            render(50);
            if(pose.w!==w || pose.x!==x || Math.abs(pose.angle)>.8) return false;
        }
        return fx.landed && !fx.feathers.length && cues.filter(e=>e==='land').length===2;
    }""")
    page.evaluate("render(250); render(250); render(179)")
    assert not page.locator('#panel').is_visible()
    page.evaluate("render(2)")
    act('menu')

    def fly(offset=29, taps=None):
        before = stat()
        # The retry button already delivers the first flap. Never double it.
        page.evaluate("""([offset,taps]) => {
            cues.length=0;
            const press=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));
            if(run.state==='ready') press();
            for(let i=0;i<750 && run.state==='flying';i++){
                const g=run.gates.find(g=>g.x>=-60)||run.gates.at(-1);
                if(taps ? i>0 && taps.includes(i) : run.y>=g.y+offset && run.vy>=-35) press();
                render(1000/30);
            }
            for(let n=0;n<4;n++) render(250);
        }""", [offset, taps])
        assert page.evaluate("run.state==='won'")
        assert page.evaluate("""cues.filter(e=>e==='near').length===run.close &&
            cues.filter(e=>e==='point').length===run.passed-run.close""")
        after = stat()
        assert after['gates']-before['gates']==page.evaluate('run.passed')
        assert after['close']-before['close']==page.evaluate('run.close')
        return page.locator('#content').inner_text()

    page.set_viewport_size(dict(width=844,height=390))
    act('campaign')
    act('level25')
    assert 'Oben durch' not in page.locator('#hint').inner_text()
    first = fly()
    assert '12 Punkte' in first and 'Oben durch' in first and 'Obere Route' not in first
    act('retry')
    assert page.evaluate("run.flaps===1 && !run.upperRoute")
    result = fly(taps=HIGH_ROUTE)
    assert '21 Punkte' in result and 'Obere Route 3/3' in result
    assert 'Oben durch geschafft!' in result
    act('campaign')
    act('level25')
    assert 'Oben durch' in page.locator('#hint').inner_text()
    mixed = HIGH_ROUTE[:23]+[383,401,410,426,446,455,468,487,509,525]
    result = fly(taps=mixed)
    assert '18 Punkte' in result and 'Obere Route 2/3' in result
    assert 'Oben durch geschafft!' not in result
    page.set_viewport_size(dict(width=390,height=844))
    act('campaign')
    act('level31')
    assert 'Haarscharf' not in page.locator('#hint').inner_text()
    assert 'Haarscharf' in fly()
    act('campaign')
    act('level31')
    assert 'Haarscharf' in page.locator('#hint').inner_text()
    result = fly(offset=0)
    assert page.evaluate('run.close===5')
    assert 'Haarscharf geschafft!' in result
    assert result.index('Tor 16') < result.index('2,26') < result.index('Tor 13') < result.index('4,49')
    act('retry')
    assert page.evaluate('run.flaps===1 && !run.close && !run.tightest.length')
    result = fly(offset=9)
    assert page.evaluate('run.close===1')
    assert 'Haarscharf geschafft!' not in result and '2,26' not in result
    act('retry')
    assert 'Haarscharf geschafft!' in fly(offset=4)
    assert page.evaluate('run.close===2')
    assert stat()['done']==[0,25,31] and stat()['best']['campaign']==21
    assert page.evaluate('sources===0')
    act('menu')
    act('sound')
    assert page.evaluate('sources>0')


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
    page.set_viewport_size(dict(width=844,height=390))
    page.touchscreen.tap(310,200)
    assert flaps()==10
    # Headless Chrome keeps all tabs visible. Emulate the visibility event.
    page.evaluate("""() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    assert page.locator('#panel[open] [data-action=resume]').is_visible()
    paused = page.evaluate('run.t')
    page.wait_for_timeout(120)
    assert page.evaluate('run.t') == paused
    act('resume')
    page.wait_for_function('t=>run.t>t', arg=paused)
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
    check_replays(page, act, stat)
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
    page.evaluate('''taps => {
        for(let i=0;i<315;i++){
            if(taps.includes(i))Flight.flap(run);
            Flight.advance(run,1/30);
        }
    }''', HIGH_ROUTE)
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
            print('Chrome', browser.version, 'Touch und Tabwechsel emuliert')
            page=browser.new_page(has_touch=True)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
            check(page,f'http://127.0.0.1:{server.server_port}/')
            assert not errors,errors
            browser.close()
        print('Bedienung, Kampagnenflug, Neustart, Accessoires und Speicher geprüft.')
    finally:
        server.shutdown()
