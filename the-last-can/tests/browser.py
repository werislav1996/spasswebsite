"""Echte Browserprüfung unter /spasswebsite/. Ausgabe optional in TLC_SHOTS."""
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json, os, sys
sys.stdout.reconfigure(encoding='utf-8')
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(os.environ.get("TLC_SHOTS", str(Path.cwd() / "pruefung")))
OUT.mkdir(exist_ok=True, parents=True)
PORTS = [(667,375),(844,390),(915,412),(1024,768),(1366,768),(1920,1080),(390,844)]
class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=ROOT,**kwargs)
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path=self.path.removeprefix('/spasswebsite')
        super().do_GET()
    def log_message(self,*args):
        pass
    def copyfile(self,*args):
        try: super().copyfile(*args)
        except (ConnectionError,BrokenPipeError): pass

@contextmanager
def web():
    srv=ThreadingHTTPServer(('127.0.0.1',0),Site)
    Thread(target=srv.serve_forever,daemon=True).start()
    try: yield f'http://127.0.0.1:{srv.server_port}/spasswebsite/'
    finally: srv.shutdown();srv.server_close()

def check(page,base,browser):
    errors=[]
    page.set_default_timeout(10000)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    url=base+'the-last-can/index.html'
    def act(k): page.locator('[data-do="'+k+'"]').first.click()
    def goto(debug=False):
        page.goto(url+('?debug=1' if debug else ''))
        page.wait_for_selector('[data-do="crew"]')
        if debug:
            page.wait_for_function('!!window.lab')
            page.add_style_tag(content='#dev{display:none}')
        page.evaluate('document.fonts.ready')
    def screen(name):
        page.wait_for_timeout(290)
        assert not errors, errors
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=OUT/(name+'.jpg'),quality=91,animations='disabled')
    def vp(w,h):page.set_viewport_size(dict(width=w,height=h))
    def current(k):page.wait_for_selector(f'body[data-page="{k}"]',state='attached')
    def start():
        act('crew');act('maps');act('launch');current('game')
    def status():return page.evaluate('document.body.dataset.page')
    def drag(x,y,x2,y2):
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x2,y2,steps=5);page.mouse.up()

    vp(1366,768);goto()
    assert not page.evaluate('!!window.lab')
    screen('01-start')
    if browser=='chrome':
        page.wait_for_selector('.cover.live')
        page.wait_for_timeout(1350)
        screen('01b-wache')
    act('home');screen('02-zentrale')
    for key,name in [('research','03-forschung'),('weapons','04-waffenkammer'),('enemies','05-lexikon'),('buildings','06-gebaeude'),('badges','07-erfolge'),('settings','08-optionen')]:
        act(key);screen(name);act('back')
    act('crew');screen('09-team')
    act('maps');screen('10-karten');act('launch');current('game')
    page.keyboard.down('KeyD');page.wait_for_timeout(420);page.keyboard.up('KeyD')
    page.keyboard.press('Escape');current('pause')
    key='nassfutter.the-last-can.v2'
    def saved():return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
    before=saved()
    assert before['run']['hero']['x']>109, before['run']['hero']
    page.wait_for_timeout(280)
    assert before==saved()
    page.reload();act('continue');current('game')
    page.keyboard.press('b');current('build')
    act('type:2');screen('11-bau');act('place')
    assert len(saved()['run']['buildings'])==1
    screen('12-ausbau');act('done')
    if page.locator('#advance:visible').count():act('advance')
    page.keyboard.press('e');page.keyboard.press('Space')
    page.evaluate("window.dispatchEvent(new Event('blur'))");current('pause')
    restored=saved()['run']
    assert restored['hero']['cool']>0 and restored['hero']['dodge']>0
    page.wait_for_timeout(180);assert status()=='pause'
    act('resume');page.keyboard.press('Escape');act('leave')
    regular=saved()
    print(browser,'Speichern, Eingabe, Bau und Pause OK',flush=True)
    goto(True)
    page.evaluate('()=>{const s=lab.load({begin:false});s.scrap=5000;s.countdown=20}')
    act('pace')
    assert page.evaluate('lab.view.pace')==2
    act('pace')
    assert page.evaluate('lab.view.pace')==1
    act('build');act('type:2');act('place')
    act('improve');act('improve');act('improve')
    assert page.evaluate('lab.get().buildings[0].level')==4
    screen('12b-ausgebaut')
    act('done')
    for i in range(4):
        page.evaluate('(i)=>{lab.load({char:i});lab.show("crew")}',i)
        screen('figur-'+str(i))
    for i in range(6):
        page.evaluate('(map)=>{lab.load({map,wave:4});lab.group(18)}',i)
        screen('karte-'+str(i+1))
    for w in [1,5,10,20,30,40,50]:
        page.evaluate("""w=>{const s=lab.load({wave:w,fort:true});lab.group(Math.min(62,w+4))
          if(w%10===0)lab.spawn(s,0,298,48,false,s.director.boss)
        }""",w)
        screen('welle-'+str(w))
    page.evaluate('()=>{lab.load({wave:12});lab.command("level")}')
    current('choice');screen('13-upgrade')
    act('roll');act('ban');act('pick:1');act('skip')
    page.evaluate('()=>{lab.load({wave:20});lab.preview(10)}')
    current('choice');screen('14-evolution')
    act('pick:0')
    assert page.evaluate('lab.get().weapons[0].evolved')
    page.evaluate("""()=>{const s=lab.load({wave:50,fort:true});s.director.remaining=0;s.enemies=[];lab.tick(s);lab.sync()}""")
    current('result');screen('15-sieg');act('endless')
    assert page.evaluate('lab.get().wave')==51
    page.evaluate("""()=>{const s=lab.load({wave:25,fort:true,god:false});s.hero.hp=1;s.auto=false;s.hero.x=400;s.hero.y=0;const e=lab.spawn(s,0,406,0);e.cd=0;e.hp=e.max=1500}""")
    current('result');screen('16-niederlage')
    assert saved()==regular
    print(browser,'Figuren, Karten, Fortschritt, Upgrade, Sieg, Endlos und Niederlage OK',flush=True)
    for w,h in PORTS:
        vp(w,h)
        page.evaluate('()=>{lab.load({wave:1});lab.show("crew")}')
        screen(f'{w}-team');act('maps');screen(f'{w}-karte')
        act('launch');screen(f'{w}-spiel')
        page.keyboard.press('b');act('type:2');screen(f'{w}-bau')
        act('place');act('done')
        page.evaluate('()=>{lab.command("level")}')
        screen(f'{w}-wahl')
        act('pick:0')
        assert status()=='game'
    vp(844,390);page.wait_for_timeout(250)
    page.evaluate('()=>{lab.load({wave:10})}')
    if browser=='chrome':
        cdp=page.context.new_cdp_session(page)
        def touch(kind,points):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in points]})
        first=(1,104,251);moving=(1,154,238)
        touch('touchStart',[first]);touch('touchMove',[moving]);page.wait_for_timeout(280)
        target=page.locator('[data-do="skill"]').bounding_box()
        right=(2,target['x']+target['width']/2,target['y']+target['height']/2)
        touch('touchStart',[moving,right]);page.wait_for_timeout(120)
        screen('17-mehrfinger')
        touch('touchEnd',[]);page.wait_for_timeout(140)
        hero=page.evaluate('lab.get().hero')
        assert hero['x']>115 and hero['cool']>0,hero
        page.wait_for_timeout(320)
        assert not page.evaluate('lab.get().hero.moving')
        page.locator('[data-do="build"]').tap()
        current('build')
        page.wait_for_timeout(180)
        assert page.evaluate('lab.view.type===null'), 'Bau öffnete ungewollt einen Bauplan'
        act('done')
        touch('touchStart',[first]);touch('touchMove',[moving])
        target=page.locator('[data-do="build"]').bounding_box()
        right=(2,target['x']+target['width']/2,target['y']+target['height']/2)
        touch('touchStart',[moving,right]);touch('touchEnd',[])
        current('build')
        assert page.evaluate('lab.view.type===null')
        act('done')
    print(browser,'Alle Formate, Drehung und Eingaben OK',flush=True)
    if browser=='chrome':
        vp(1366,768)
        bench=page.evaluate("""async()=>{const rows=[]
        for(const n of [100,250,500,1000]){
          const s=lab.load({wave:49,fort:true});s.director.remaining=0
          s.director.boss=null;s.weapons=[1,2,5,7,10,18].map(type=>({type,level:8,evolved:true,cd:0}));lab.group(n)
          const frames=[]
          let steps=0,peak=0
          for(let i=0;i<76;i++){
            if(s.enemies.length<n)lab.group(n-s.enemies.length)
            frames.push(await new Promise(requestAnimationFrame))
            if(i===15)steps=s.time
            peak=Math.max(peak,s.enemies.length)
          }
          const ms=frames.slice(16).map((t,i)=>t-frames[i+15]).sort((a,b)=>a-b)
          rows.push({n,peak,steps:Math.round((s.time-steps)*30),frames:ms.length,fps:+(60000/(frames[75]-frames[15])).toFixed(2),p95ms:+ms[56].toFixed(2),phase:s.phase})
        }return rows}""")
        print('Render',bench,flush=True)
        assert all(row['phase']=='fight' and row['steps']>0 for row in bench)
        (OUT/'render.json').write_text(json.dumps(bench,indent=2))
    assert saved()==regular
    assert not errors,errors

if __name__=='__main__':
    browser=sys.argv[1] if len(sys.argv)>1 else 'chrome'
    with web() as base, sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome') if browser=='chrome' else getattr(pw,browser).launch()
        page=b.new_page(has_touch=True,device_scale_factor=1)
        try:check(page,base,browser)
        except Exception:
            page.screenshot(path=OUT/'fehler.png')
            print(page.locator('body').inner_text()[:1400])
            raise
        finally:b.close()