"""Isolated WebGL smoke checks. Run with Chrome and Python Playwright."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=ROOT,**kwargs)
    def log_message(self,*args): pass
    def handle(self):
        try: super().handle()
        except ConnectionError: pass

errors=[]
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'

def watch(page):
    page.set_default_timeout(35000)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:errors.append(m.text[:350]) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)

def button(p,name):
    return p.locator(f'[data-do="{name}"]:visible').first

def start(p,touch=False):
    p.wait_for_selector('#boot',state='hidden')
    for cmd in ['new','slot0','skip']:
        if touch: button(p,cmd).tap()
        else: button(p,cmd).click()
    p.wait_for_function("MT.runtime.mode==='play'")
    p.evaluate('window.a=MT.runtime.game;window.s=MT.runtime.stage')
    assert p.evaluate('a.id===0 && s.renderer.getContext() instanceof WebGL2RenderingContext')

def desktop(p):
    watch(p)
    p.goto(base)
    card=p.locator('[data-category="abenteuer"] [data-game="martin-und-ted"]')
    assert card.count()==1
    card.locator('a').click()
    start(p)
    ev=p.evaluate
    key=p.keyboard.press
    p.keyboard.down('w')
    p.wait_for_function('a.p.z<13')
    p.keyboard.up('w')
    key('Space')
    p.wait_for_function('a.p.y>.1')
    p.wait_for_function('a.p.ground')
    p.mouse.wheel(0,330)
    p.wait_for_function('s.range>8')
    key('Tab')
    for i in range(6):
        button(p,'page'+str(i)).click()
        assert p.locator('.pages article').count()==2
    button(p,'quality').click()
    button(p,'music').click()
    button(p,'resume').click()
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='portal'&&q.n===1))")
    key('e')
    p.wait_for_function('a.id===1')
    key('Space')
    p.wait_for_function('a.p.y>.1')
    key('Space')
    assert ev('a.p.jumps===2')
    p.wait_for_function('a.p.ground')
    ev("Object.assign(a.p,a.map.items.find(q=>q.type==='relic'))")
    p.wait_for_function('a.record.relic0')
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='npc'))")
    key('e')
    p.wait_for_function("MT.runtime.mode==='talk'")
    assert ev("a.record.can0")
    key('Enter')
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='mini'))")
    key('e')
    p.wait_for_selector('#arcade')
    key('Escape')
    key('Escape')
    button(p,'home').click()
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    button(p,'continue').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("window.a=MT.runtime.game;window.s=MT.runtime.stage; a.record.can0 && a.record.relic0 && a.id===1")
    # Synthetic record for render/sizing coverage only. The simulation test earns every reward.
    stats=ev("""() => {
      const rows=[];
      for(let k=1;k<=8;k++){
        for(let j=0;j<10;j++)a.save.records[k]['can'+j]=true;
        a.enter(k);s.draw(1,.05);
        const info=s.renderer.info;
        rows.push([k,info.render.calls,info.render.triangles,info.memory.textures,info.memory.geometries]);
      }
      a.enter(7);s.draw(1,.05);return rows
    }""")
    print('World, calls, triangles, textures, geometries',stats,flush=True)
    assert max(x[3] for x in stats)<55
    assert max(x[4] for x in stats)<30
    for i in [2,4]:
        ev(f"a.enter({i});Object.assign(a.p,a.map.spots.find(q=>q.type==='inside'))")
        key('e')
        p.wait_for_function("!!a.map.room && a.map.rings.length===3")
        if i==2:
            p.keyboard.down('Space')
            p.wait_for_function('a.p.y>3')
            p.keyboard.up('Space')
        ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='outside'))")
        key('e')
        p.wait_for_function('!a.map.room')
    # Interact at the real wall with a held E. Banter must not take focus.
    ev("a.enter(3);Object.assign(a.p,MT.point(a.map.stops[3].x,a.map.stops[3].z))")
    p.keyboard.down('e')
    p.wait_for_function("a.p.y>=5.9 && a.record.can8")
    p.keyboard.up('e')
    ev("a.enter(3); Object.assign(a.p,a.map.spots.find(q=>q.type==='ride'))")
    key('e')
    p.wait_for_function("!!a.ride && a.p.y>3")
    key('e')
    assert ev("!a.ride")
    ev("a.enter(1);Object.assign(a.p,a.map.spots.find(q=>q.type==='photo'))")
    key('e')
    p.wait_for_function("a.record.photo?.startsWith('data:image/')")
    ev("""a.enter(7); window.pad={axes:[1,0,1,0],buttons:Array.from({length:16},()=>({pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})""")
    p.wait_for_function('a.p.x>.3 && Math.abs(s.yaw)>.05')
    ev("pad.axes.fill(0);pad.buttons[0].pressed=true")
    p.wait_for_function("a.p.y>.16")
    ev("pad.buttons[0].pressed=false")
    p.wait_for_function("a.p.ground")
    key('t')
    assert ev("!!a.p.cat")
    key('g')
    p.wait_for_function('!a.ted')
    ev("Object.assign(a.p,a.map.water[0])")
    p.wait_for_function('a.p.swim')
    key('Escape')
    button(p,'hub').click()
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='diana'))")
    key('e')
    button(p,'skip').click()
    assert ev('a.save.ending')
    button(p,'home').click()
    button(p,'saves').click()
    button(p,'delete0').click()
    button(p,'saves').click()
    assert ev('!!MT.runtime.slots[0]')
    button(p,'delete0').click()
    button(p,'remove0').click()
    assert ev('!MT.runtime.slots[0]')
    # Load a genuinely completed record from the movement/physics run and
    # check the real storage key and catalogue of arcade games after reload.
    route=subprocess.check_output(['node','tests/martin-und-ted.test.cjs','--save'],cwd=ROOT,encoding='utf8')
    completed=json.loads(route.splitlines()[-1])
    ev("s=>localStorage.setItem('tedland.v1.slot0',JSON.stringify(s))",completed)
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    button(p,'continue').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("window.a=MT.runtime.game; MT.percent(a.save)===100 && MT.total(a.save,'fish')===800")
    key('Tab')
    button(p,'page4').click()
    for i in range(12):
        button(p,'mini'+str(i)).click()
        p.wait_for_function("document.getElementById('timer').textContent.length>0")
        assert ev("MT.runtime.mode==='mini' && MT.runtime.mini.id==="+str(i))
        key('Escape')
    assert ev("MT.runtime.mode==='album' && MT.total(a.save,'can')===80")
    print('Desktop, dialogs, saves, worlds, team, water, finale OK',flush=True)

def mobile(p):
    watch(p)
    p.goto(base+'martin-und-ted/index.html')
    start(p,True)
    p.locator('[data-key="jump"]').tap()
    p.wait_for_function('a.p.y>.1')
    p.wait_for_function('a.p.ground')
    cdp=p.context.new_cdp_session(p)
    def touch(event,points):
        cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    r=p.locator('#stick').bounding_box()
    x,y=r['x']+r['width']/2,r['y']+r['height']/2
    touch('touchStart',[(x,y),(205,400)])
    touch('touchMove',[(x,y-42),(284,408)])
    p.wait_for_function('a.p.z<14 && Math.abs(s.yaw)>.2')
    touch('touchEnd',[])
    p.locator('[data-key="next"]').tap()
    assert p.evaluate('a.special===4')
    p.locator('[data-key="ted"]').tap()
    assert p.evaluate('a.radar>0')
    p.evaluate("Object.assign(a.p,a.map.spots.find(q=>q.type==='portal' && q.n===1))")
    p.locator('[data-key="use"]').tap()
    p.wait_for_function("a.id===1")
    p.locator('[data-key="attack"]').tap()
    p.wait_for_function("a.p.spin>0")
    button(p,'map').tap()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.set_viewport_size(dict(width=844,height=390))
    button(p,'resume').tap()
    button(p,'pause').tap()
    assert p.evaluate("MT.runtime.mode==='album' && document.documentElement.scrollWidth<=innerWidth")
    print('Phone portrait, multitouch, landscape OK',flush=True)

try:
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport=dict(width=1100,height=650))
        desktop(page)
        page.close()
        phone=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
        mobile(phone)
        browser.close()
    assert not errors,errors
finally:
    server.shutdown()
    if errors: print(errors[:6])
