from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import gettempdir
from functools import partial
import json

root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/bomber-ted.html'%server.server_port
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        for width,height in [(1366,768),(360,800),(844,390)]:
            mobile=width<1000
            page=browser.new_page(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(url)
            page.wait_for_selector('#app[data-screen=menu]',state='attached')
            page.evaluate("""() => {
                const orig=BomberGame.prototype.start;
                BomberGame.prototype.start=function(o){window.observed=this;return orig.call(this,o)};
            }""")
            def trigger(sel):
                el=page.locator(sel)
                if mobile:el.tap()
                else:el.click()
            trigger('#soundButton')
            trigger('[data-character=diana]')
            trigger('[data-mode=training]')
            assert page.locator('#trainingArena option').count()==6
            page.select_option('#trainingArena','3')
            trigger('#startButton')
            page.wait_for_function("window.observed?.arenaName==='Inseln' && observed.mode==='training'")
            trigger('#bombButton')
            page.wait_for_function("observed.bombs.length===1")
            if mobile:
                pad=page.locator('#leftButton').bounding_box()
                cdp=page.context.new_cdp_session(page)
                cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pad['x']+22,'y':pad['y']+22}]})
                page.wait_for_function('observed.player.x<11')
                cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                page.keyboard.down("ArrowLeft")
                page.wait_for_function('observed.player.x<11')
                page.keyboard.up("ArrowLeft")
            page.wait_for_timeout(850)
            page.screenshot(path=str(Path(gettempdir())/f'bomber-qa-{width}.png'))
            for selector in ['#scene','#playerInfo','#pauseButton','#bombButton','#specialButton','#scoreCards']+(['#dpad'] if mobile else []):
                box=page.locator(selector).bounding_box()
                assert box and box['x']>=0 and box['x']+box['width']<=width and box['y']>=0 and box['y']+box['height']<=height, (selector,box)
            trigger('#pauseButton')
            t=page.evaluate('observed.time')
            page.wait_for_timeout(100)
            assert t==page.evaluate('observed.time')
            trigger('#resumeButton')
            page.wait_for_function('t=>observed.time>t',arg=t)
            page.reload()
            page.wait_for_selector('#trainingArena')
            assert page.input_value('#trainingArena')=='3'
            assert not json.loads(page.evaluate("localStorage.getItem('bomber-ted-v1')"))['sound']
            trigger('[data-mode=arcade]')
            trigger('#startButton')
            page.wait_for_function("document.querySelector('#announcementText').textContent.startsWith('RUNDE 1')")
            print(width,height,page.locator('#announcementText').inner_text())
            page.screenshot(path=str(Path(gettempdir())/f'bomber-arcade-{width}.png'))
            assert not errors,errors
            page.context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
