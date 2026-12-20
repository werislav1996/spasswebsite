"""Chrome QA via Playwright. Run from any directory with --output outside the site."""
import argparse, json, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer as _HTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
SIZES=[(375,667),(390,844),(430,932),(667,375),(844,390),(932,430),(1024,768),(1920,1080)]

class ThreadingHTTPServer(_HTTPServer):
    # Python 3.10 defaults to five pending connections. Chrome can open six
    # at once while resolving the ES module tree and priming the audio bank.
    request_queue_size = 128


class Server(SimpleHTTPRequestHandler):
    # SimpleHTTPRequestHandler supplies Content-Length for static files.
    # Reuse the loopback connections across parallel bursts of asset requests.
    protocol_version = 'HTTP/1.1'
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):return self.send_error(404)
        self.path=self.path.removeprefix('/spasswebsite')
        super().do_GET()
    def log_message(self,*a):pass

def observe_page(page, errors):
    """Record all failed requests, including those without an HTTP response."""
    network = dict(protocol=Server.protocol_version, backlog=ThreadingHTTPServer.request_queue_size,
                   requests=0, completed=0, failed=0, responses={})

    def count(key):
        network[key] += 1

    def failure(req):
        count('failed')
        errors.append(dict(event='requestfailed', method=req.method, url=req.url, reason=req.failure))

    def response(res):
        network['responses'].setdefault(res.url, []).append(res.status)
        if res.status >= 400:
            errors.append(dict(event='http', status=res.status, url=res.url))

    def console(msg):
        if msg.type == 'error':
            errors.append(dict(event='console', message=msg.text, location=msg.location))

    page.on('pageerror', lambda err: errors.append(dict(event='pageerror', message=str(err))))
    page.on('console', console)
    page.on('request', lambda req: count('requests'))
    page.on('requestfinished', lambda req: count('completed'))
    page.on('requestfailed', failure)
    page.on('response', response)
    return network


def restore_profile(page, base, errors):
    """Spielstand und echtes Albumfoto über die Oberfläche in ein leeres Profil übernehmen."""
    page.locator('#sheet [data-do=close]').click()
    page.locator('#home [data-value=settings]').click()
    page.locator('input[data-volume=master]').press('Home')
    with page.expect_download() as download:
        page.locator('#panel [data-do=export]').click()
    file=download.value.path()
    backup=json.loads(file.read_text(encoding='utf-8'))
    assert backup['state']['settings']['volumes']['master']==0
    assert len(backup['album'])==1 and backup['album'][0]['title']=='Fensterplatz'
    assert backup['album'][0]['favorite']
    with page.context.browser.new_context(viewport=dict(width=390,height=844)) as clean:
        other=clean.new_page()
        observe_page(other,errors)
        other.goto(base)
        other.wait_for_selector('#wake')
        assert other.evaluate('async()=>!localStorage.length && !(await indexedDB.databases()).length')
        other.locator('#wake').click()
        other.locator('#home [data-value=settings]').click()
        other.locator('#panel [data-value=load]').click()
        with other.expect_file_chooser() as chooser:
            other.locator('#panel [data-do=load]').click()
        with other.expect_navigation(wait_until='load'):
            chooser.value.set_files(file)
        other.locator('#wake').click()
        assert other.evaluate("JSON.parse(localStorage.getItem('nintenteds.save.v2')).settings.volumes.master")==0
        other.locator('#home [data-value=album]').click()
        other.wait_for_selector('#panel .card img')
        assert other.locator('#panel [data-title]').input_value()=='Fensterplatz'
        assert other.locator('#panel .selected').count()==1
        with other.expect_download() as png:
            other.locator('#panel .card a[download]').click()
        from base64 import b64decode
        image=png.value.path().read_bytes()
        assert image==b64decode(backup['album'][0]['data'].split(',',1)[1])
        return dict(pngBytes=len(image),title='Fensterplatz',favorite=True,master=0)


def check(page,base,out,errors):
    page.set_default_timeout(16000)
    network = observe_page(page, errors)
    def shot(name,ms=150):
        page.wait_for_timeout(ms)
        page.screenshot(path=str(out/(name+'.jpg')),quality=90,animations='disabled')
    def click(selector):
        page.locator(selector).first.click()
    def bounds():
        return page.evaluate("""()=>[...document.querySelectorAll('button:not(dialog *), .studio')].filter(el=>{
          const r=el.getBoundingClientRect();
          return r.height&&r.width&&(r.x<-.6||r.y<-.6||r.right>innerWidth+.6||r.bottom>innerHeight+.6)
        }).map(e=>e.textContent)""")
    def show(layout):
        for w,h in SIZES:
            page.set_viewport_size({'width':w,'height':h})
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(150)
            invalid=bounds()
            if invalid:errors.append([layout,w,h,invalid])
            shot(f'{layout}-{w}x{h}',240)
    page.goto(base);page.wait_for_selector('#wake');show('start')
    click('#wake');show('menu');click('[data-do=visit]');show('besuch')
    page.set_viewport_size({'width':844,'height':390})
    for val in ['play','food','care','camera','rooms']:
        click('#dock [data-value='+val+']')
        shot('menue-'+val)
        click('#sheet [data-do=close]')
    for val in ['flat','training','settings','collection','help','status']:
        click('#top [data-value=menu]')
        click('#panel [data-value='+val+']')
        shot('menue-'+val)
        click('#sheet [data-do=close]')
    click('#top [data-do=photo]');click('#photoBar [data-do=pause]');shot('fotomodus')
    click('#photoBar [data-do=shot]');page.wait_for_function("document.querySelector('#toast').textContent.includes('gespeichert')")
    click('#photoBar [data-do=leavePhoto]');click('#top [data-value=menu]');click('#panel [data-value=album]')
    page.wait_for_selector('#panel .card img');click('#panel [data-do=favorite]')
    page.wait_for_selector('#panel .selected');page.locator('#panel [data-title]').fill('Fensterplatz');page.locator('#panel [data-title]').blur()
    shot('menue-album')
    click('#sheet [data-do=close]')
    click('#dock [data-value=food]');click('#panel [data-do=feed][data-value="3"]');shot('fuettern',560)
    page.reload();click('#wake');click('#home [data-value=album]')
    page.wait_for_selector('#panel .card img')
    assert page.locator('#panel [data-title]').input_value()=='Fensterplatz'
    assert page.locator('#panel .selected').count()==1
    restored=restore_profile(page,base,errors)
    page.goto(base+'?dev')
    page.wait_for_function('!!window.game')
    page.evaluate('()=>{game.visit();game.dev.hour=13;game.dev.snap=true;game.actor.act("sit",3600);game.state.settings.quality="high";game.view.resize();}')
    page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(1250)
    point=page.evaluate("""()=>{let v=game.ted.head.localToWorld(new THREE.Vector3(0,.045,.13)).project(game.view.camera);
        return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]}""")
    x,y=point
    # Trusted browser input, real mesh intersection and visible reaction.
    page.mouse.move(x,y);page.mouse.down()
    for i in range(8):
        page.mouse.move(x+8*(i%2),y+3);page.wait_for_timeout(120)
    record=page.evaluate('[game.lastZone,game.actor.purr,game.ted.open]')
    shot('streicheln',10);page.mouse.up()
    if not(record[0] and record[1]>.25 and record[2]<.51):errors.append(['streicheln',record])
    page.evaluate('game.dev.snap=false')
    before=page.evaluate('game.view.angle')
    page.mouse.move(23,344);page.mouse.down();page.mouse.move(105,370,steps=6);page.mouse.up()
    assert abs(page.evaluate('game.view.angle')-before)>.12
    cdp=page.context.new_cdp_session(page)
    def touch(event,pts):cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(pts)]})
    z=page.evaluate('game.view.zoom')
    touch('touchStart',[(60,450),(285,450)]);touch('touchMove',[(30,470),(329,470)]);touch('touchEnd',[])
    if abs(page.evaluate('game.view.zoom')-z)<.05:errors.append('pinch')
    page.wait_for_timeout(1100)
    page.evaluate("game.view.set('follow')")
    results=[]
    for w,h in [(390,844),(1024,768),(1920,1080)]:
        page.set_viewport_size({'width':w,'height':h})
        page.evaluate("game.state.settings.quality='auto';game.view.resize()")
        page.wait_for_timeout(3300)
        perf=page.evaluate("""async()=>{const {renderer:r}=game.view,gl=r.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
          const samples=[];let end=performance.now()+3400;
          do{await new Promise(requestAnimationFrame);samples.push(performance.now());}while(performance.now()<end);
          return {size:[innerWidth,innerHeight],fps:(samples.length-1)*1000/(samples.at(-1)-samples[0]),
           rendering:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
           quality:game.view.quality,buffer:[r.domElement.width,r.domElement.height],draws:r.info.render.calls,triangles:r.info.render.triangles,
           memory:r.info.memory,gesture:true};}""")
        results.append(perf)
    return dict(browser=page.context.browser.version,viewports=SIZES,restored=restored,pet=record,performance=results,network=network,errors=errors)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path,required=True)
    out=parser.parse_args().output.resolve();out.mkdir(parents=True,exist_ok=True)
    errors=[]
    with ThreadingHTTPServer(('127.0.0.1',0),Server) as server,sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        b=p.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            result=check(b.new_page(has_touch=True),f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/index.html',out,errors)
            (out/'browser.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf-8')
            print(json.dumps(result,ensure_ascii=True));assert not errors,errors
        finally:
            print('Browser errors:',errors)
            b.close();server.shutdown()
