"""Reproducible scene comparisons. Serve either the checkout or the recorded baseline."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import argparse
import base64
import io
import json
import os
import subprocess
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
BASE = '622096960ac50ae974e45dcbc06a750421ea7f59'
OUT = Path(os.getenv('BOARDING_SHOTS', tempfile.gettempdir())) / 'boarding-scenes'

def sources(old):
    if old:
        data = subprocess.check_output(['git', 'archive', '--format=tar', BASE,
            'last-boarding/*.js', 'last-boarding/*.css', 'last-boarding/index.html'], cwd=ROOT)
        with tarfile.open(fileobj=io.BytesIO(data)) as source:
            return {'/'+f.name: source.extractfile(f).read() for f in source if f.isfile()}
    return {'/last-boarding/'+f.name:f.read_bytes() for f in (ROOT/'last-boarding').iterdir()
            if f.suffix in ('.js','.css','.html')}

class Files(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self,*args):
        pass
    def copyfile(self,src,dst):
        try: super().copyfile(src,dst)
        except (ConnectionResetError,ConnectionAbortedError,BrokenPipeError): pass
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/last-boarding/': path += 'index.html'
        data = self.server.source.get(path)
        if data is None: return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type', self.guess_type(path)+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.copyfile(io.BytesIO(data), self.wfile)

def test(args):
    source = sources(args.baseline)
    mission = '/last-boarding/mission.js'
    text = source[mission].decode().replace('\r\n','\n').replace('requestAnimationFrame(draw);','')
    hook = Path(__file__).with_suffix('.js').read_text(encoding='utf8')
    if args.routes:
        hook = (ROOT/'tests/last-boarding-browser.js').read_text(encoding='utf8')
    assert 'reset();resize();\n})();' in text
    source[mission] = text.replace('reset();resize();\n})();','reset();resize();\n'+hook+'\n})();').encode()
    label = ('vorher' if args.baseline else 'nachher') + ('-firefox' if args.firefox else '')
    dest = OUT / (label+'-'+str(args.quality))
    dest.mkdir(exist_ok=True, parents=True)
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Files) as server, sync_playwright() as pw:
        server.source = source
        Thread(target=server.serve_forever,daemon=True).start()
        browser=(pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled':True,'webgl.disabled':False})
            if args.firefox else pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader']))
        page=browser.new_page(viewport={'width':960,'height':540},has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.add_init_script(f"""localStorage.setItem('ted.boarding.quality','{args.quality}');
            Object.defineProperty(navigator,'maxTouchPoints',{{value:0}});
            HTMLElement.prototype.requestPointerLock=()=>Promise.resolve();""")
        page.goto(f'http://127.0.0.1:{server.server_port}/last-boarding/',timeout=100000)
        assert not errors,errors
        results={'browser':browser.browser_type.name,'version':browser.version,'basis':BASE if args.baseline else 'working tree'}
        try:
            if args.routes:
                results['routes']=[]
                for params in [(0,False,False),(9,True,False),(0,True,True)]:
                    result=page.evaluate('p=>boardingTest.evacuate(...p)',params)
                    results['routes'].append(result)
                    print('completed',params,result,flush=True)
            else:
                results['device']=page.evaluate('shots.start()')
            if args.bench:
                for combat in (False,True):
                    data=page.evaluate('b=>shots.measure(b)',combat)
                    results['combat' if combat else 'idle']=data
                    print('measurement',combat,data,flush=True)
            if args.gallery:
                for name in page.evaluate('Object.keys(shots.places)'):
                    page.evaluate('name=>shots.take(name)',name)
                    page.screenshot(path=dest/(name+'.jpg'),quality=87)
                    print('captured',name,flush=True)
            if args.walk:
                results['walk']=[]
                for upper in (False,True):
                    for ceiling in (False,True):
                        row=page.evaluate('a=>shots.walk(...a)',[upper,ceiling])
                        (dest/f'walk-{int(upper)}-{int(ceiling)}.jpg').write_bytes(base64.b64decode(row.pop('overview')))
                        results['walk'].append(row)
                        print('walk',row,flush=True)
                        if not args.baseline:
                            assert 0 < row['p95'] < 15 and row['spikes'] < .01*row['samples'],row
            if args.backlight:
                for alarm in (False,True):
                    data=page.evaluate('alarm=>shots.backlight(alarm)',alarm)
                    name='alarm' if alarm else 'normal'
                    (dest/('fenster-'+name+'.jpg')).write_bytes(base64.b64decode(data))
                    print('backlight',name,flush=True)
            if args.reverse:
                for name in page.evaluate('Object.keys(shots.reverse)'):
                    page.evaluate('name=>shots.back(name)',name)
                    page.screenshot(path=dest/('zurueck-'+name+'.jpg'),quality=87)
                    print('captured',name,flush=True)
            if args.check:
                results['check']=page.evaluate('shots.check()')
                print('checks',results['check'],flush=True)
            assert not errors,errors
            outfile=dest/('metrics.json' if args.bench else 'routes.json' if args.routes else 'checks.json' if args.check else 'walk.json' if args.walk else 'gallery.json')
            outfile.write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf8')
            print(dest,flush=True)
        finally:
            if errors: print(errors[:2],flush=True)
            browser.close()
            server.shutdown()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    for flag in ('baseline','bench','gallery','reverse','backlight','walk','check','firefox','routes'):
        parser.add_argument('--'+flag,action='store_true')
    parser.add_argument('--quality',type=int,default=2,choices=range(4))
    args=parser.parse_args()
    if args.routes and (args.bench or args.check or args.gallery or args.reverse or args.backlight or args.walk):
        parser.error('--routes runs in a separate campaign session')
    if not (args.gallery or args.reverse or args.backlight or args.walk or args.bench or args.check or args.routes):args.gallery=True
    test(args)
