"""Echte Hauptmenüauswahl, Spielstart, Pause und Rückkehr. Getrennte Freischaltfixture für Bildproben."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import umbau
from umbau import Site, GAME, INIT
umbau.PROBE += """
window.swissTest=()=>({id:s.op,phase:s.stage,hp:s.p.hp,seat:s.sw?.seat,level:s.sw?.n,state:s.mode})
"""
def test(browser,ids,mobile,dest):
 p=browser.new_page(viewport={'width':740 if mobile else 1366,'height':360 if mobile else 768},is_mobile=mobile,has_touch=mobile)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:880],flush=True)))
 p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.add_init_script(INIT)
 if ids!=[1]:
  p.add_init_script("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','12')")
 p.goto(url)
 p.wait_for_selector('#new:visible',timeout=50000)
 click=p.tap if mobile else p.click
 werte=[]
 for n in ids:
  click('#swissman')
  if ids==[1]:click('#alpenrot .swStart button')
  else:click(f'.swListe button:nth-child({n})')
  p.wait_for_function(f'()=>swissTest().level==={n}&&readTest().t>.35',timeout=12000)
  p.wait_for_timeout(300)
  assert not errors,errors
  if mobile:
   conflicts=p.evaluate("""()=>{
    const ids=['goal','health','hint','reserve','ammo','alarm','pause']
    const boxes=ids.map(id=>[id,document.getElementById(id).getBoundingClientRect()]).filter(([,r])=>r.width*r.height)
    const pairs=[]
    for(const [i,[a,r]] of boxes.entries())for(const [b,q] of boxes.slice(i+1)){
     if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)pairs.push([a,b])
    }
    return pairs
   }""")
   assert not conflicts,(n,conflicts)
  if dest:
   dest.mkdir(parents=True,exist_ok=True)
   p.screenshot(path=dest/f'swiss{n:02}-{p.viewport_size["width"]}.jpg',quality=88)
  kennzahlen=p.evaluate('readTest().resources')
  werte.append(kennzahlen)
  print(n,p.viewport_size,kennzahlen,p.evaluate('framesTest()'),p.evaluate('swissTest()'),flush=True)
  if mobile: click('#pause')
  else:p.keyboard.press('Escape')
  p.wait_for_selector('#escape:visible',timeout=6000)
  click('#home')
  p.wait_for_selector('#swissman:visible',timeout=6000)
  assert not errors,errors
 if len(ids)>=12 and ids[:4]==ids[4:8]==ids[8:12]:
  for j in range(4):
   alt,neu=werte[4+j],werte[8+j]
   assert neu[0]==alt[0] and neu[1]==alt[1] and neu[2]<=alt[2]+12 and neu[3]<=alt[3]+1,(j,alt,neu)
 if ids==[1]:
  click('#swissman')
  click('#alpenrot button.red')
  p.wait_for_function('()=>swissTest().level===1&&readTest().t>.2',timeout=9000)
 assert not errors,errors
 p.close()
if __name__=='__main__':
 ap=ArgumentParser()
 ap.add_argument('--ids',default='1')
 ap.add_argument('--shots',type=Path)
 a=ap.parse_args()
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_port}/fehldruck/'
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
  try:
   for mobile in (False,True):test(b,list(map(int,a.ids.split(','))),mobile,a.shots)
  finally:b.close();server.shutdown()
