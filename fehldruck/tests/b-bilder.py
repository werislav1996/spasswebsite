"""B01, B04, B07–B12, B15. Lokaler Prüfstand, fester Takt und eigener Browserkontext.
python -B -X utf8 tests/b-bilder.py --bilder <freier Ausgabeordner>
"""
import argparse
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from importlib import util
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

spec = util.spec_from_file_location('unterlauf', Path(__file__).with_name('unterlauf-bild.py'))
probe = util.module_from_spec(spec)
spec.loader.exec_module(probe)
probe.PROBE = probe.PROBE.replace('window.umruesten=', """
 window.profil=async typ=>{
   const T=THREE,scene=new T.Scene()
   const gl=window.profilGL??=new T.WebGLRenderer({antialias:true})
   gl.setSize(800,450)
   gl.setClearColor(0xadb6b5)
   let camera
   if(typ==='gl'){
     // Momentane lokale Pose aus der echten Animation, einschliesslich Scharnier.
     const b=arms.scene.getObjectByName('gl-R').clone()
     b.position.set(0,0,0);b.rotation.set(0,0,0);b.scale.setScalar(1)
     scene.add(b)
     camera=new T.OrthographicCamera(-440,440,247.5,-247.5,1,4000)
     camera.position.set(-1000,56,-60);camera.lookAt(0,-74,-60)
   }else{
     const {newGame}=await import('./mission.js'),{pressKit}=await import('./world-ink.js')
     const {modell}=await import('./swiss-cockpit-modelle.js'),{karte}=await import('./swiss-karte.js')
     const {einschlagWagen}=await import('./swiss-konvoi.js')
     const q=newGame(false,'swiss11'),v=q.sw.konvoi.find(a=>a.kind==='tank')
     const kit=pressKit(scene),bild=modell(kit,v,karte(q.op))
     kit.finish()
     Object.assign(q.p,{x:v.x+10,y:v.y,z:v.z})
     if(typ>0)einschlagWagen(q,v.id,999,()=>{},'rocket')
     q.t+=typ;bild.update(v,q)
     camera=new T.PerspectiveCamera(39,16/9,.05,150)
     camera.position.set(v.x+9,v.y+5,v.z+11);camera.lookAt(v.x,v.y+2.2,v.z)
   }
   gl.render(scene,camera)
   return gl.domElement.toDataURL('image/jpeg',.92).split(',')[1]
 }
 window.daempfer=()=>commitConfig(s.w,{...config(gun()),muzzle:'suppressor'},s.t,emit)
 window.umruesten=""")
cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument('--bilder',type=Path)
cli.add_argument('--regression',action='store_true')
args = cli.parse_args()
if args.bilder:
    args.bilder.mkdir(parents=True,exist_ok=True)

def lauf(browser,url,touch):
    errors=[]
    page=browser.new_page(viewport={'width':844,'height':390} if touch else {'width':960,'height':540},
                          has_touch=touch,is_mobile=touch)
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('response',lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on('requestfailed',lambda r: errors.append((r.failure,r.url)))
    page.set_default_timeout(60000)
    page.goto(url)
    choose=page.tap if touch else page.click
    choose('#practice')
    page.wait_for_selector('#goal:visible')
    if touch: choose('#pause')
    else: page.keyboard.press('Escape')
    choose('#rangeMode')
    page.wait_for_selector('#goal:visible')
    page.evaluate('werkprobe()')
    def start(id,**opts):
        page.evaluate('o=>traeger(...o)',[id,opts])
    def tick(n=1,**keys):
        return page.evaluate('o=>takte(...o)',[n,keys])
    def profil(name,typ):
        if args.bilder:
            data=page.evaluate('k=>profil(k)',typ)
            (args.bilder/(name+'.jpg')).write_bytes(b64decode(data))
    def bild(label):
        if args.bilder:
            page.screenshot(path=args.bilder/(label+'.jpg'), quality=87)
        assert not errors,errors
    if touch:
        start('flamer')
        tick(15,fire=True,pressed=True)
        bild('touch-buendel')
        tick(80)
        tick(1,alt=True)
        bild('touch-faecher')
        start('eagle',muzzle='suppressor',akimbo=True,laser='on')
        tick(18,aim=True)
        bild('touch-akimbo')
    else:
        start('eagle',laser='on')
        tick(30)
        assert page.evaluate('daempfer()')
        tick(38)
        bild('eagle-montage')
        assert 'Schalldämpfer' in tick(206)['visible']
        tick(52,aim=True)
        bild('eagle-offen')
        start('eagle',laser='on',optic='dot',muzzle='suppressor')
        tick(52,aim=True)
        bild('eagle-visier')
        tick(4,pressed=True,fire=True,aim=True)
        bild('eagle-schuss')
        start('eagle',akimbo=True,muzzle='suppressor')
        tick(24)
        bild('eagle-paar')
        page.evaluate('koffer()')
        page.wait_for_timeout(340)
        page.evaluate('zeichnen()')
        bild('eagle-seite')
        for id,phasen in [('gl',[0,.15,.215,.30,.55,.78,1]),('akm',[.29,.53,.72]),
                         ('sg550',[.29,.53,.72]),('mp5',[.17,.82]),('uzi',[.17,.82]),
                         ('rotation',[.32,.7])]:
            if id=='gl':
                start(id)
                assert tick(1,fire=True,pressed=True)['serial']==1
                tick(88)
            else:
                start(id,mag=0,reserve=120,magazine='drum' if id=='akm' else 'standard')
            v=tick(1,reload=True)
            for _ in range(180):
                if v.get('dauer'): break
                v=tick()
            assert v.get('dauer'),v
            total=v['dauer']*120
            index=0
            for u in phasen:
                n=round(total*u)
                status=tick(n-index)
                if u<.99: assert abs(status['phase']-u)<.012
                bild(f'{id}-{round(1000*u):04d}')
                if id=='gl': profil(f'gl-seite-{round(1000*u):04d}',id)
                index=n
            if id=='gl':
                tick(60)
                tick(54,inspect=True)
                bild('gl-inspektion')
        for sek in [0,1,31,56]: profil('panzer-'+str(sek),sek)
        start('m82',muzzle='suppressor')
        tick(48)
        for j,n in enumerate([1,10,19]):
            v=tick(n,fire=j==0,pressed=j==0)
            assert v['serial']==1
            bild(f'm82-{j}')
    assert not errors,errors
    print('Touch' if touch else 'Desktop',page.viewport_size,'Konsole und Netz fehlerfrei',flush=True)
    page.close()

with ThreadingHTTPServer(('127.0.0.1',0),partial(probe.Site,directory=probe.GAME.parent)) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
    print('Chromium',browser.version,flush=True)
    url=f'http://127.0.0.1:{server.server_port}/fehldruck/'
    try:
        for touch in [False,True]: lauf(browser,url,touch)
        if args.regression: probe.check(browser,url,None)
    finally:
        browser.close()
        server.shutdown()
