"""Alle Schlitten im echten U-Menü und mit Schuss, leerem Magazin und Nachladen.
python -B -X utf8 tests/werkstatt-schlitten.py [--bilder <Ordner>]
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from importlib import util
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME

spec = util.spec_from_file_location('unterlauf', Path(__file__).with_name('unterlauf-bild.py'))
test = util.module_from_spec(spec)
spec.loader.exec_module(test)
test.PROBE = test.PROBE.replace(' window.koffer=', """
 window.hub=()=>['R','L'].slice(0,gun().akimbo?2:1).map(h=>{
   const b=arms.scene.getObjectByName(gun().id+'-'+h),v=[]
   b.traverseVisible(o=>{if(o.name)v.push(o.name)})
   return {z:b.getObjectByName('slide').position.z,laser:v.filter(n=>n==='Laser').length,
    schlitten:v.filter(n=>n.startsWith('Schlitten · '))}
 })
 window.koffer=""")
cli = ArgumentParser(description=__doc__)
cli.add_argument('--bilder', type=Path)
args=cli.parse_args()
if args.bilder:
    args.bilder.mkdir(parents=True, exist_ok=True)

def pruefen(p,url):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(60000)
    p.goto(url)
    p.click('#practice')
    p.wait_for_selector('#goal:visible')
    p.keyboard.press('Escape')
    p.click('#rangeMode')
    p.wait_for_selector('#goal:visible')
    p.evaluate('werkprobe()')
    def bild(name):
        if args.bilder:
            p.screenshot(path=args.bilder/(name+'.jpg'),quality=90)
        assert not errors,errors
    def tick(n,**i):
        return p.evaluate('o=>takte(...o)',[n,i])
    def click(field,value):
        p.locator(f'#montage [data-{field}="{value}"]').evaluate('el=>el.click()')
        p.evaluate('zeichnen()')
    def start(id,**q):
        p.evaluate('o=>traeger(...o)',[id,q])
        tick(22)
    for id,teil,mode in [('g18','extended','auto'),('b93','light','burst'),('eagle','heavy','single'),
                        ('pistol','match','single'),('compact','stainless','single'),('shield','tactical','single')]:
        paar=id=='g18'
        c=dict(barrel='long',muzzle='brake',slide=teil,fireMode=mode,akimbo=paar)
        if paar:
            c.update(schaft='light',laser='on')
        if id=='eagle':
            c.update(schaft='heavy')
        start(id,**c)
        bild(id+'-ruhe')
        seiten=p.evaluate('hub()')
        assert len(seiten)==1+int(paar) and all(q['schlitten']==['Schlitten · '+teil] for q in seiten),seiten
        if paar:
            assert all(q['laser']==1 for q in seiten),seiten
        r=tick(3,pressed=True,fire=True)
        hub=p.evaluate('hub()')
        assert r['serial']>0 and hub[0]['z']>0,(id,hub,r['serial'])
        if paar:
            assert hub[1]['z']==0,hub
        bild(id+'-schuss')
        r=tick(26,fire=paar)
        if paar or mode=='burst':
            assert r['serial']>=3,(id,r)
        start(id,**c,mag=1)
        tick(1,pressed=True,fire=True)
        r=tick(13,fire=paar)
        bild(id+'-leer')
        r=tick(56)
        if r['phase'] is None:
            r=tick(1,reload=True)
        assert r['dauer']>0,(id,r)
        r=tick(max(1,int((.6-r['phase'])*120*r['dauer'])))
        bild(id+'-laden')
        r=tick(int(r['dauer']*120)+20)
        assert r['mag']>0 and r['phase'] is None,(id,r)
        start(id,**c)
        p.evaluate('koffer()')
        p.wait_for_timeout(290)
        p.evaluate('zeichnen()')
        if id=='shield':
            click('part','ansicht')
            click('value','pistol')
        click('part','slide')
        auswahl=p.locator('#montage [data-value]').evaluate_all('es=>es.map(e=>e.dataset.value)')
        assert 'standard' in auswahl and teil in auswahl,(id,auswahl)
        for wert in auswahl:
            click('value',wert)
            if wert!='standard':
                for klasse in ['vorteil','nachteil']:
                    assert p.locator('#montage .'+klasse).count()>=1,(id,wert,klasse)
            p.wait_for_timeout(110)
            p.evaluate('zeichnen()')
            bild(id+'-werkstatt-'+wert)
        print(id,mode,auswahl,flush=True)
    assert not errors,errors

with ThreadingHTTPServer(('127.0.0.1',0),partial(test.Site,directory=GAME.parent)) as srv,sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
    try:
        pruefen(browser.new_page(viewport={'width':1280,'height':720}),f'http://127.0.0.1:{srv.server_port}/fehldruck/')
    finally:
        browser.close()
        srv.shutdown()
