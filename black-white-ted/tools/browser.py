"""Lokaler Abnahmelauf. Aufruf unter Windows mit Python, Playwright und installiertem Chrome."""
from pathlib import Path
import json
import sys
import threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

# Bei kaltem Modulcache fordert Chrome viele lokale Dateien gleichzeitig an.
# Der kleine Standard-Rückstau des Testservers verweigert sonst Verbindungen.
ThreadingHTTPServer.request_queue_size=128
root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent / 'Black-White-Ted-Pruefung'
out.mkdir(parents=True, exist_ok=True)
errors=[]
report={}

class Static(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path=self.path.removeprefix('/spasswebsite')
        return super().do_GET()

    def log_message(self, *args):
        pass

def check(page):
    page.on('requestfailed',lambda r: errors.append(r.url+' · '+str(r.failure)) if r.failure and r.failure!='net::ERR_ABORTED' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:800]) if m.type=='error' else None)
    page.on('response', lambda r: errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(15000)
    page.goto(url+'black-white-ted/index.html?qa')
    page.wait_for_function('!!window.qa',timeout=30000)
    page.evaluate("document.fonts.ready")

def snap(p,name):
    p.wait_for_timeout(290)
    p.screenshot(path=str(out/(name+'.png')))
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), name

def button(p,k,i=None):
    p.locator('[data-go="'+k+'"]'+('' if i is None else '[data-i="'+str(i)+'"]')).first.click()

def mobile(browser):
    p=browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
    check(p)
    click=lambda k: button(p,k)
    ev=p.evaluate
    click('accept')
    for w,h in [(667,375),(844,390),(915,412)]:
        p.set_viewport_size(dict(width=w,height=h))
        snap(p,'menu-'+str(w))
        click('mode')
        snap(p,'auswahl-'+str(w))
        click('map')
        snap(p,'karte-'+str(w))
        click('start')
        click('play')
        snap(p,'touch-'+str(w))
        assert ev("qa.screen==='play'")
        session=p.context.new_cdp_session(p)
        pos=ev("()=>{const r=document.querySelector('[data-key=light]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id:2}}")
        def touch(t,ps):
            session.send("Input.dispatchTouchEvent",dict(type=t,touchPoints=ps))
        start=ev("[qa.game.player.x,qa.game.player.z]")
        touch('touchStart',[dict(x=94,y=h-75,id=1),pos])
        touch('touchMove',[dict(x=94,y=h-134,id=1),pos])
        p.wait_for_timeout(720)
        touch('touchEnd',[])
        assert ev("qa.game.player.state!=='idle'||qa.game.score>0")
        assert ev("[qa.game.player.x,qa.game.player.z]")!=start
        p.locator('[data-go=pause]').tap()
        now=ev("qa.game.time")
        p.wait_for_timeout(230)
        assert ev("qa.screen==='pause' && qa.game.time")==now
        click('settings')
        p.locator('[data-opt=lefty]').check()
        click('pause')
        click('play')
        assert ev("document.querySelector('#controls').getBoundingClientRect().x<60")
        p.set_viewport_size(dict(width=h,height=w))
        p.wait_for_timeout(250)
        p.set_viewport_size(dict(width=w,height=h))
        click('pause')
        click('settings')
        p.locator('[data-opt=lefty]').uncheck()
        click('pause')
        click('home')
        print('Multi-Touch, Pause, Linkshänder, Rotation',w,h,flush=True)
    p.close()

def capture(browser):
    p=browser.new_page(viewport=dict(width=1366,height=768))
    check(p)
    click=lambda k,i=None:button(p,k,i)
    ev=p.evaluate
    snap(p,'hinweis')
    click('accept')
    snap(p,'hauptmenue')
    click('mode')
    for i,name in enumerate(['martin','diana','lara','ted']):
        click('hero',i)
        snap(p,'figur-'+name)
    click('map')
    snap(p,'bezirke')
    click('level',7)
    assert p.locator('[data-go=start]').is_disabled()
    click('level',0)
    click('start')
    snap(p,'vorspann')
    click('play')
    p.keyboard.press('e')
    p.keyboard.down('j')
    p.wait_for_timeout(1250)
    snap(p,'kampf')
    p.keyboard.up('j')
    assert ev('qa.game.stats.pickups===1')
    p.keyboard.press("Escape")
    click('home')
    for k in ['help','trials','gallery','badges','stats','settings']:
        click(k)
        snap(p,k)
        click('home')
    ev("qa.data.settings.narration=false")
    for w,h in [(1920,1080),(1024,768),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        snap(p,'titel-'+str(w))
        click('mode','sandbox')
        click('map')
        p.locator('[data-opt=enemy]').select_option('14')
        p.locator('[data-opt=weapon]').select_option('23')
        p.locator('[data-opt=prop]').select_option('49')
        click('start')
        click('play')
        snap(p,'training-'+str(w))
        assert ev("qa.game.player.weapon===23&&qa.game.enemies[0].type===14")
        click('pause')
        click('home')
    p.set_viewport_size(dict(width=1024,height=576))
    for k in range(8):
        ev("i=>{qa.start({level:i,mode:'arena',hero:i%4});qa.play()}",k)
        snap(p,'arena-0'+str(k+1))
        ev("i=>{qa.start({level:i,mode:'story',hero:i%4,checkpoint:5});qa.play();qa.input.tap.add('boss');qa.tick(.02)}",k)
        snap(p,'intro-boss-0'+str(k+1))
        ev("qa.play()")
        snap(p,'boss-0'+str(k+1))
        for trial in [0,1]:
            ev("a=>{qa.start({level:a[0],mode:'challenge',hero:a[0]%4,challenge:a[1]});qa.play()}",[k,trial])
            snap(p,'aufgabe-%02d'%(2*k+trial+1))
            assert ev("qa.screen==='play'&&!!qa.game.challenge")
        print('Bezirk',k+1,'OK',flush=True)
    for k in range(4):
        ev("i=>{qa.start({level:0,mode:'sandbox',hero:i});qa.play();qa.input.tap.add('special')}",k)
        p.wait_for_function("qa.game.player.state==='special'")
        snap(p,'spezial-'+str(k+1))
        if k==0:
            for j in range(5):
                p.screenshot(path=str(out/('folge-'+str(j)+'.png')))
    # Reale Bildabstände ohne manuelles Steppen, mit laufender Kampfsimulation.
    for w,h in [(844,390),(1366,768)]:
        p.set_viewport_size(dict(width=w,height=h))
        ev("qa.start({mode:'arena',level:0,hero:0,difficulty:3});qa.play()")
        p.keyboard.down('j')
        p.wait_for_timeout(1300)
        report[str(w)]=ev("""async()=>{const ts=[];let prev=performance.now(),start=prev;
         while(prev-start<5500){await new Promise(r=>requestAnimationFrame(r));const now=performance.now();ts.push(now-prev);prev=now}
         const gl=qa.view.gl,ctx=gl.getContext(),info=ctx.getExtension('WEBGL_debug_renderer_info');ts.sort((a,b)=>a-b);
         return {fps:1000*ts.length/(prev-start),p95:ts[Math.floor(.95*ts.length)],frames:ts.length,
          internal:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],calls:gl.info.render.calls,triangles:gl.info.render.triangles,
          renderer:info?ctx.getParameter(info.UNMASKED_RENDERER_WEBGL):'unbekannt'}}""")
        p.keyboard.up('j')
        print(report[str(w)],flush=True)
    p.close()

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            report['chrome']=b.version
            if 'desktop' not in sys.argv: mobile(b)
            if 'mobile' not in sys.argv: capture(b)
            b.close()
    finally:
        server.shutdown()
        report['errors']=errors
        (out/'browser.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
    assert not errors, errors
