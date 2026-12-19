"""Browseransichten unter einem verschachtelten URL-Pfad wie bei GitHub Pages."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import atexit

class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=Path(__file__).resolve().parents[2],**kwargs)

    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path=self.path.removeprefix('/spasswebsite')
        return super().do_GET()

    def log_message(self,*args):
        pass

    def copyfile(self, source, dest):
        try:
            return super().copyfile(source,dest)
        except (ConnectionResetError,ConnectionAbortedError,BrokenPipeError):
            pass

class Server(ThreadingHTTPServer):
    request_queue_size=128

URL=os.getenv('DUELS_URL')
if not URL:
    server=Server(('127.0.0.1',0), Site)
    Thread(target=server.serve_forever,daemon=True).start()
    atexit.register(server.shutdown)
    URL=f'http://127.0.0.1:{server.server_port}/spasswebsite/nassfutter-duels/'
OUT=Path(os.getenv('DUELS_OUT', Path(__file__).resolve().parents[1]/'previews'))
OUT.mkdir(exist_ok=True)

def capture(page,name):
    page.screenshot(path=OUT/(name+'.jpg'),quality=92)

def start(page,game,level=0):
    page.locator('[data-game="'+game+'"]').click()
    if level:
        page.select_option('#place',str(level))
    page.locator('.primary').click()
    page.wait_for_function("window.matchGame?.game?.t > .03")

def leave(page):
    page.locator('.pause').last.click()
    page.locator('.buttons button').last.click()
    page.wait_for_selector('#cards')

def setup(browser,w=390,h=844):
    errors=[]
    page=browser.new_page(viewport={'width':w,'height':h},has_touch=True, reduced_motion="reduce")
    page.add_init_script("""{
      const schedule=requestAnimationFrame.bind(window)
      window.pendingGameFrames=0
      window.requestAnimationFrame=cb=>{
        if(cb.name!=='frame')return schedule(cb)
        pendingGameFrames++
        return schedule(time=>{pendingGameFrames--;cb(time)})
      }
    }""")
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(12000)
    # Make the actual instance observable only in the intercepted test response.
    def intercept(route):
        res=route.fetch()
        route.fulfill(response=res,body=res.text()+'\nwindow.matchGame=engine;window.chooseGame=start;window.duelsGames=games;window.duelsData=data;window.exitGame=home;')
    page.route('**/nassfutter-duels/main.js',intercept)
    page.goto(URL)
    page.wait_for_selector('.card')
    page.evaluate('document.fonts.ready')
    return page,errors

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome')
        page,errors=setup(browser)
        capture(page,'arena')
        page.locator('.who').first.click()
        page.wait_for_timeout(180)
        capture(page,'wahl')
        page.locator('.buttons button').last.click()
        page.locator('#settings').click()
        capture(page,'ton')
        page.locator('.primary').click()
        for i,(game,n) in enumerate(page.evaluate('duelsGames.map(g=>[g.id,g.levels.length])')):
            if os.environ.get('ONLY') and game not in os.environ['ONLY'].split(','):
                continue
            for level in range(n):
                page.evaluate('(i)=>{duelsData.chars=[i%4,(i+3)%4]}',i+level)
                start(page,game,level)
                page.wait_for_timeout(220)
                capture(page,game+str(level))
                assert not errors,errors
                leave(page)
        page.goto(URL+'characters/')
        page.wait_for_timeout(400)
        capture(page,'figuren')
        assert not errors,errors
        browser.close()
        print('Alle gewählten Szenen erfasst.')
