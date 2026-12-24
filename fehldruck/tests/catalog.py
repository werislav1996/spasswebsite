"""Prüft die integrierte Karte unter einem URL-Unterpfad und die bisherigen lokalen Spielziele."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote,urlsplit
from playwright.sync_api import sync_playwright

BASE=Path(__file__).resolve().parents[2]
ThreadingHTTPServer.request_queue_size=128
class Site(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        part=unquote(urlsplit(path).path)
        if not part.startswith('/spiele/'):return str(BASE/'missing')
        q=(BASE/part.removeprefix('/spiele/')).resolve()
        return str(q if q.is_relative_to(BASE) else BASE/'missing')
    def log_message(self,*args):pass
    def copyfile(self,source,outputfile):
        try:super().copyfile(source,outputfile)
        except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError):pass

with ThreadingHTTPServer(('127.0.0.1',0),Site) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        site='http://127.0.0.1:'+str(host.server_port)+'/spiele/'
        p=b.new_page(viewport={'width':1366,'height':768})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        p.goto(site+'index.html#spiele')
        p.wait_for_selector('.projects li[data-game="fehldruck"]')
        cards=p.locator('.projects li').evaluate_all("""li=>li.map(e=>({id:e.dataset.game,release:+e.dataset.release,
             url:e.querySelector('a').href,genre:e.dataset.category,series:e.dataset.series}))""")
        assert len(set(c['id'] for c in cards))==len(cards)==len(set(c['release'] for c in cards))
        entry=next(c for c in cards if c['id']=='fehldruck')
        assert entry['genre']=='action' and not entry.get('series'),entry
        assert cards[0]==max(cards,key=lambda c:c['release'])
        for c in cards:
            if c['url'].startswith(site):
                result=p.request.head(c['url'])
                assert result.ok,(c,result.status)
        for size,path in [([1600,900],''),([720,405],'720/')]:
            actual=p.evaluate("""async u=>{const i=new Image();i.src=u;await i.decode();return [i.naturalWidth,i.naturalHeight]}""",site+'assets/thumbnails/'+path+'fehldruck.webp')
            assert actual==size
        p.locator('#search-input').fill('fehldruck')
        card=p.locator('.projects li:visible')
        assert card.count()==1 and card.get_attribute('data-game')=='fehldruck'
        card.locator('a').click()
        p.wait_for_selector('#swissman')
        assert p.url==site+'fehldruck/index.html'
        p.locator('#menu a').click()
        p.wait_for_selector('.projects li[data-game="fehldruck"]')
        assert p.url==site+'index.html#spiele'
        assert not errors,errors
        print(len(cards),'eindeutige Karten und Release-Werte. Lokale Ziele, beide Bildgrössen, Suche, Spielstart und Rücklink bestanden.')
        b.close()
    finally:host.shutdown()
