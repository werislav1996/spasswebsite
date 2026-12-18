"""Sichtprobe mit vorab freigeschalteten Sammlerstücken im isolierten Testprofil."""
from functools import partial
from http.server import ThreadingHTTPServer
import threading
from playwright.sync_api import sync_playwright
import browser as run

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            p=b.new_page(viewport=dict(width=1366,height=768))
            run.check(p)
            run.button(p,'accept')
            run.button(p,'gallery')
            assert not p.locator('[data-go=page]').count()
            p.evaluate('qa.data.secrets=Array.from({length:16},(_,i)=>i)')
            run.button(p,'archive','pages')
            assert p.locator('[data-go=page]').count()==16
            run.snap(p,'comic-archiv')
            run.button(p,'page',0)
            for i in range(16):
                if i==8:p.set_viewport_size(dict(width=667,height=375))
                p.wait_for_timeout(540)
                run.snap(p,'comic-blatt-'+str(i+1))
                assert p.locator('.vignette').count()==2
                assert p.evaluate("Array.from(document.querySelectorAll('.vignette p')).every(el=>el.scrollWidth<=el.clientWidth+1)")
                run.button(p,'page',(i+1)%16)
            p.keyboard.press('Escape')
            assert p.evaluate("qa.screen==='gallery'")
            b.close()
    finally:
        server.shutdown()
    assert not run.errors,run.errors
    print('16 Blätter, Rückweg und Umbruch bestanden.')
