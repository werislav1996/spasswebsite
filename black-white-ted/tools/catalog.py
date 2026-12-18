"""Prüft die echte Website-Karte, das Herz, die Rückkehr und den Verlauf."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import threading
from playwright.sync_api import sync_playwright
import browser as run

class Catalogue(run.Static):
    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source,outputfile)
        except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):
            pass

def test(page, width):
    page.on('pageerror',lambda e: run.errors.append(str(e)))
    page.on('response',lambda r: run.errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(12000)
    page.goto(url+'?kategorie=action&suche=Black+White+Ted')
    card=page.locator('[data-category=action] .projects [data-game=black-white-ted]')
    card.wait_for(state='visible')
    card.scroll_into_view_if_needed()
    card.locator('img').evaluate('el=>el.decode()')
    assert card.locator('.project-title').inner_text().strip()=='BLACK, WHITE & TED'
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    toggle=card.locator('.save')
    toggle.tap() if width<1000 else toggle.click()
    page.reload()
    assert toggle.get_attribute('aria-pressed')=='true'
    page.goto(url+'#favoriten')
    card.wait_for(state='visible')
    card.scroll_into_view_if_needed()
    card.locator('img').evaluate('el=>el.decode()')
    card.screenshot(path=str(screens/f'karte-{width}.png'))
    link=card.locator('a.project')
    link.tap() if width<1000 else link.click()
    page.wait_for_url(url+'black-white-ted/index.html')
    page.locator('[data-go=accept]').wait_for()
    page.locator('#panel a.back').click()
    page.wait_for_url(url+'index.html')
    recent=page.locator('.recent-grid [data-game=black-white-ted]')
    recent.wait_for(state='visible')
    assert recent.locator('.project-title').inner_text()=='BLACK, WHITE & TED'
    assert recent.locator('.save').get_attribute('aria-pressed')=='true'
    recent.locator('.save').click()
    assert card.locator('.save').get_attribute('aria-pressed')=='false'

if __name__=='__main__':
    screens=run.out/'katalog'
    screens.mkdir(exist_ok=True)
    ThreadingHTTPServer.request_queue_size=128
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Catalogue,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            for width,height in [(1366,768),(390,844),(844,390)]:
                page=b.new_page(viewport=dict(width=width,height=height),has_touch=width<1000,reduced_motion='reduce')
                test(page,width)
                page.close()
                print(width,'OK',flush=True)
            b.close()
    finally:
        server.shutdown()
    assert not run.errors,run.errors
    (run.out/'katalog.json').write_text(json.dumps({'widths':[1366,390,844],'errors':run.errors}))
