"""Bildfolge beim Gehen. Identische Augenpunkte danach rückwärts zeichnen."""
import argparse
import base64
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import runpy
from threading import Thread

import browser
from playwright.sync_api import sync_playwright

GEHEN = """async n=>{
 const {newGame,step}=await import('./mission.js'),{karte,untergrund}=await import('./swiss-karte.js')
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op),p=s.p
 for(const e of s.enemies)e.drillAbsent=true
 for(const d of s.sw.doors)d.ziel=d.open=1
 const {a,b}=m.ways.find(e=>e.kind==='stairs'&&(n===5?e.a.name==='Treppenfuss':
   n===7?e.a.name==='Bergungsbucht':e.b.name===(n===8?'Abgang':'Seitensteg')))
 const L=Math.hypot(b.x-a.x,b.z-a.z),X=(b.x-a.x)/L,Z=(b.z-a.z)/L,u=.55
 const x=a.x+X*u*L,z=a.z+Z*u*L,y=untergrund(m,x,z,a.y+(b.y-a.y)*u)
 Object.assign(p,{x,y,z,yaw:Math.atan2(X,-Z),ground:true,vy:0})
 const weg=()=>((p.x-a.x)*X+(p.z-a.z)*Z)/L
 const bilder=[]
 for(let i=0;i<=18;i++){
  const soll=u+i*(.99-u)/18
  for(let j=0;weg()<soll-.001&&j<30;j++)step(s,{z:1},1/60)
  if(weg()+.002<soll||s.mode!=='play'||!p.ground)throw Error('Lauf unterbrochen '+n+' bei '+weg())
  const auge=[p.x,p.y+1.58,p.z],ziel=[p.x+X*3,p.y+.42,p.z+Z*3]
  bilder.push({auge,ziel,anteil:weg()})
 }
 return {von:a.name,bis:b.name,bilder}
}"""


def main(out):
    aufbau=runpy.run_path(str(Path(__file__).with_name('level-blick.py')))['AUFBAU']
    out.mkdir(parents=True,exist_ok=True)
    daten={}
    with ThreadingHTTPServer(('127.0.0.1',0),partial(browser.Handler,directory=str(browser.GAME.parent))) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        br=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--mute-audio'])
        for n in [5,7,8,12]:
            p=br.new_page()
            fehler=[]
            p.on('pageerror',lambda e:fehler.append(str(e)))
            p.route('**/blick.html',lambda r:r.fulfill(content_type='text/html',body='<script src="../assets/cast/three.min.js"></script>'))
            p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/blick.html')
            p.evaluate(aufbau,[n,None,True,None])
            lauf=p.evaluate(GEHEN,n)
            daten[n]=lauf
            for reihe in (lauf['bilder'],reversed(lauf['bilder'])):
                for i,q in enumerate(reihe):
                    bild=p.evaluate('q=>foto(q,false)',q)
                    jpg=base64.b64decode(bild['bild'])
                    if 'datei' in q:
                        q['gleich']=jpg==(out/q['datei']).read_bytes()
                    else:
                        q['datei']=f'{n:02}-{i:02}.jpg'
                        (out/q['datei']).write_bytes(jpg)
            p.close()
            assert not fehler,fehler
            print(n,lauf['von'],lauf['bis'],sum(q['gleich'] for q in lauf['bilder']),flush=True)
        br.close()
        srv.shutdown()
    (out/'Bewegung.json').write_text(json.dumps(daten,ensure_ascii=False,indent=1)+'\n','utf-8')
    seite="""<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vier Treppenaustritte</title><style>body{margin:3vw auto;max-width:920px;background:#10191d;color:#efefe9;font:16px system-ui}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:1rem}img,input{width:100%;accent-color:#eeb36d}h2{font-size:1rem}</style>
<h1>Die letzten Stufen</h1><p>Schiebe den Regler oder nutze die Pfeiltasten. Die Augenpositionen folgen den Schritten im Spiel.</p>
<input type=range min=0 max=18 value=0 aria-label="Schritt"><main></main>
<script>const daten=DATEN,wahl=document.querySelector('input')
for(const q of Object.values(daten)){
const e=document.createElement('section'),h=document.createElement('h2')
h.textContent=(q.von||'Oberes Podest')+' → '+q.bis
const bild=new Image();bild.alt=h.textContent;e.append(h,bild);document.querySelector('main').append(e);q.zeige=()=>bild.src=q.bilder[wahl.value].datei
}wahl.oninput=()=>Object.values(daten).forEach(q=>q.zeige());wahl.oninput()</script></html>"""
    (out/'index.html').write_text(seite.replace('DATEN',json.dumps(daten,ensure_ascii=False).replace('<',r'\u003c')),'utf-8')
    assert all(q['gleich'] for lauf in daten.values() for q in lauf['bilder'])


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('out',type=Path)
    main(cli.parse_args().out)
