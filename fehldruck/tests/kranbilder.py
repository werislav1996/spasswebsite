"""Reguläre Fahrt durch den Hafen als WebGL-Bildfolge. Aus fehldruck ausführen.

python -B tests/kranbilder.py [--ruhig]
"""
import argparse
import json
import subprocess
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright
from kranfahrt import Site, GAME
import kranfahrt

# Dieselbe Eingabefolge und derselbe Renderer wie bei der Geräteprobe. Zwischen
# den Aufnahmen läuft die Simulation mit 120 Hz und regelmässigen Weiterschaltungen
# der Effekte. Kameraposition, Blick und Wachen kommen vollständig aus dem Spiel.
kranfahrt.CHECK += """
window.bilder = async ({inputs,ruhig})=>{
 options.motion=options.flash=ruhig
 options.fov=ruhig?54:67
 let delta=0
 for(const i of inputs){
  previous=eyes(s.p);step(s,i,dt,emit);delta+=dt
  if(delta>.09){lag=dt;render(delta);delta=0}
  if(s.mode==='dead')throw Error('Spieler am Kai gefallen')
 }
 lag=dt;render(delta);await strip.ready
 await new Promise(r=>requestAnimationFrame(r))
 return kai.state()
}
"""

def aufnahme(browser, url, tape, out, ruhig):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url)
    page.click('#sonder');page.click('#special')
    page.click('#port');page.click('#ausgabeplan .red')
    page.wait_for_selector('#game:visible')
    start=next(i for i,f in enumerate(tape) if f.get('aktion')=='crane')
    stop=len(tape)
    bilder=[
        ('01-kanzel',start), ('02-knopf',start+15), ('03-ausklinken',start+36),
        ('04-fall',start+160), ('05-kontakt',start+180), ('06-aufschlag',start+205),
        ('07-beiboot',start+251), ('08-rueckkehr',start+277),
        ('09-rampe',start+1100), ('10-steg',start+1590), ('11-deck',stop-708),
        ('12-diana',stop+81), ('13-kai',stop+702)
    ]
    cursor=0
    for name,ende in bilder:
        assert ende>cursor,(name,cursor,ende)
        part=tape[cursor:ende]+[{}]*max(0,ende-max(stop,cursor))
        q=page.evaluate('a=>bilder(a)',dict(inputs=part,ruhig=ruhig))
        cursor=ende
        assert not errors, errors
        print(name,q[:3],flush=True)
        if name=='01-kanzel':
            assert q[0]=='play' and q[-1]==3
            before=q[3:-1]
        elif name=='08-rueckkehr':
            assert q[:3]==['play',None,2] and q[3:-1]==before
        elif ende>=stop:
            assert q[0]=='finale'
        elif ende<start+277:
            assert q[0]=='crane'
        if not ruhig or name[:2] in ('01','04','06','07'):
            page.screenshot(path=out/(('ruhig-' if ruhig else '')+name+'.jpg'),quality=84)
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ruhig',action='store_true')
    parser.add_argument('--ordner',type=Path,default=GAME/'previews/kran')
    args=parser.parse_args()
    args.ordner.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        file=Path(tmp)/'hafen.json'
        subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),'port','--out',str(file)],check=True)
        tape=json.loads(file.read_text(encoding='utf-8'))['frames']
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
            try:
                aufnahme(browser,f'http://127.0.0.1:{server.server_port}/fehldruck/',tape,args.ordner,args.ruhig)
            finally:
                browser.close()
                server.shutdown()
