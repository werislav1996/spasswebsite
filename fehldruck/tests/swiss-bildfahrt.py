"""B1 · Zusammenhängende 30-Hz-Abschnitte aus der echten 120-Hz-Eingabespur.
Bei --quelle wird die unveränderte Vergleichsversion separat ausgeliefert.
"""
import argparse
import base64
import importlib
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

film=importlib.import_module('swiss-luftfilm')
bereiche=[('hafen',59,64),('wechsel-hin',79,85),('kai',98,103),('kap',130,135),
          ('werft',164,181),('wechsel-zurueck',182,188),('seite',193,198),
          ('faehre',218,223),('landung',248,257),('fuss',257,356)]

def aufnehmen(pg,url,opt):
    flug=film.laden(pg,url,opt.spur)
    if opt.spur.name=='kampf':assert flug==1200
    opt.ziel.mkdir(exist_ok=True,parents=True)
    daten=[]
    folge=[('kampf',0,10)] if opt.spur.name=='kampf' else bereiche
    if opt.spur.name=='anflug':folge=[('werft',0,8)]
    if opt.spur.name=='unten':folge=[('unterfuehrung',0,39)]
    if opt.spur.name=='blick':
        folge=[('wasserlinie',0,5)]
        pg.evaluate('rueckblick()')
    for ort,von,bis in folge:
        if opt.orte and ort not in opt.orte:
            continue
        print(ort,von,bis,flush=True)
        if von>0:
            pg.evaluate('i=>spurBild([i,false,true])',von*120-1)
        video=film.encoder(opt.ziel/(ort+'.webm'),30)
        try:
            for i in range(von*120,bis*120,4):
                q=pg.evaluate('i=>spurBild([i,true,false])',i)
                if q.get('ende') or q['index']<i:
                    break
                buf=base64.b64decode(q.pop('ausgabe'))
                assert i==q['index'] and q['mode']=='play',(i,q)
                video.stdin.write(buf)
                if i%120==0:
                    (opt.ziel/('%03d.jpg'%(i//120))).write_bytes(buf)
                q['ort']=ort
                daten.append(q)
        finally:
            video.stdin.close()
            assert video.wait()==0
            (opt.ziel/'bilder.json').write_text(json.dumps(daten),encoding='utf8')
    print('Ende',daten[-1]['index']/120,daten[-1]['position'],len(daten),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spur',type=Path)
    p.add_argument('ziel',type=Path)
    p.add_argument('--quelle',type=Path)
    p.add_argument('--orte',nargs='+')
    opt=p.parse_args()
    if opt.quelle:
        film.GAME=film.browser.GAME=opt.quelle.resolve()
    if opt.spur.name=='blick':
        # Die zweite Kamera schwenkt ausschliesslich per normalem Mausdelta.
        film.BRIDGE+="\nwindow.rueckblick=()=>{for(let j=0;j<600;j++)spur[j]={dx:j<166?.017:0,dy:j<62?-.002:0}}\n"
    httpd=film.server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
            pg=chrome.new_page(viewport={'width':1152,'height':648},device_scale_factor=1)
            aufnehmen(pg,'http://127.0.0.1:%d/fehldruck/'%httpd.server_port,opt)
            chrome.close()
    finally:
        httpd.shutdown()
