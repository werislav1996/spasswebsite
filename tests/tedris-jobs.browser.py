from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
class Site(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(Path(__file__).resolve().parents[1]),**kwargs)
    def log_message(self,*a):pass
ThreadingHTTPServer.request_queue_size=64
with ThreadingHTTPServer(('127.0.0.1',0), Site) as server, sync_playwright() as api:
    Thread(target=server.serve_forever,daemon=True).start()
    base='http://127.0.0.1:'+str(server.server_port)+'/'
    b=api.chromium.launch(channel='chrome')
    for w,h in [(1366,768),(390,844),(844,390)]:
        p=b.new_page(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000)
        p.set_default_timeout(14000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        def click(sel):
            loc=p.locator(sel).first
            if w<1000:loc.tap()
            else:loc.click()
        p.goto(base+'tedris.html')
        touch=p.context.new_cdp_session(p)
        def cmd(label,key=None,n=1):
            if w==844 and key in ['ArrowLeft','ArrowRight','Space','ArrowUp']:
                p.wait_for_function("document.getElementById('live').textContent.includes('Runde läuft')")
                area=p.locator('#game').bounding_box()
                x,y=area['x']+area['width']/2,area['y']+area['height']*.4
                step=area['width']*56/1280
                for i in range(n if key=='ArrowUp' else 1):
                    def gesture(phase,dx=0,dy=0):
                        pts=[] if phase=='touchEnd' else [dict(x=x+dx*step,y=y+dy*step)]
                        touch.send('Input.dispatchTouchEvent',dict(type=phase,touchPoints=pts))
                    gesture('touchStart')
                    if key!='ArrowUp':gesture('touchMove',-n if key=='ArrowLeft' else n if key=='ArrowRight' else 0,3 if key=='Space' else 0)
                    gesture('touchEnd')
                return
            for _ in range(n):
                if key and w>1000:p.keyboard.press(key)
                else:click('button[aria-label="'+label+'"]')
        p.wait_for_selector('button[aria-label="Auftragsmodus"]')
        cmd("Auftragsmodus")
        cmd("Spielen")
        cmd("Links","ArrowLeft",3)
        cmd("Sofort ablegen","Space")
        cmd("Rechts","ArrowRight",2)
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(415)
        cmd("Sofort ablegen","Space")
        p.wait_for_function("document.getElementById('live').textContent.includes('Auftrag erfüllt')")
        record=p.evaluate("localStorage.getItem('tedris.high2.0')")
        assert int(record)>0
        p.reload()
        p.wait_for_selector('button[aria-label="Nächster Auftrag"]')
        cmd("Nächster Auftrag")
        cmd("Spielen")
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(430)
        cmd("Links","ArrowLeft",3)
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(410)
        cmd("Rechts drehen","ArrowUp")
        cmd("Rechts","ArrowRight",3)
        cmd("Sofort ablegen","Space")
        p.wait_for_function("document.getElementById('live').textContent.includes('Auftrag erfüllt')")
        cmd('Hauptmenü')
        cmd("Nächster Auftrag")
        cmd("Spielen")
        cmd("Ted tauschen","c")
        cmd("Rechts drehen","ArrowUp",2)
        cmd("Links","ArrowLeft")
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(450)
        cmd("Ted tauschen","c")
        cmd("Rechts drehen","ArrowUp",2)
        cmd("Rechts","ArrowRight",2)
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(430)
        cmd("Ted tauschen","c")
        cmd("Links","ArrowLeft",2)
        cmd("Sofort ablegen","Space")
        p.wait_for_timeout(460)
        cmd("Rechts","ArrowRight")
        cmd("Sofort ablegen","Space")
        p.wait_for_function("document.getElementById('live').textContent.includes('Auftrag erfüllt')")
        assert p.evaluate("[0,1,2].every(i=>Number(localStorage.getItem('tedris.high2.'+i))>0)")
        assert not errors,errors
        print(w,h,'ok')
        p.close()
    b.close()
    server.shutdown()
