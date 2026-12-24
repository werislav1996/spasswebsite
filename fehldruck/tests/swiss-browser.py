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
window.swissLeistung=()=>({heap:readTest().heap,ton:audio.stats().active,schleifen:audio.stats().loops,
   aufrufe:window.weltAufrufe,gpu:renderer.getContext().getParameter(renderer.getContext().RENDERER)})
// Reine Warteprobe ohne Richtungswechsel. Festes dt wie im Kampagnenlauf.
window.beobachten=ziel=>{
 while(s.mode==='play'&&s.t+1/240<ziel){
  step(s,{},1/120,emit)
  // Auch zwischen den Prüfbildern altern die Effekte der vorherigen Schüsse.
  if(Math.round(s.t*120)%6===0)fx.update(s,.05,options,null,0)
 }
 render(0)
 return [s.mode,s.t,s.sw.rollweg,s.stats.detections,s.p.hp]
}
window.swissTest=()=>({id:s.op,phase:s.stage,hp:s.p.hp,seat:s.sw?.seat,level:s.sw?.n,state:s.mode})
"""
class Messung(Site):
 def do_GET(self):
  if self.path!='/fehldruck/main.js':return super().do_GET()
  # Das Overlay und die Waffe rendern weitere Szenen mit eigenen Zählern.
  src=(GAME/'main.js').read_text('utf8').replace('renderer.render(scene,camera)','renderer.render(scene,camera);window.weltAufrufe=renderer.info.render.calls')
  src=src.replace('function animate(now){','function animate(now){if(window.neutral&&s.sw&&s.mode==="play"){requestAnimationFrame(animate);return}')
  data=src.replace('resize();menu()',umbau.PROBE+'\nresize();menu()').encode('utf8')
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers();self.wfile.write(data)

def test(browser,ids,mobile,dest,beobachten=False):
 p=browser.new_page(viewport={'width':740 if mobile else 1366,'height':360 if mobile else 768},is_mobile=mobile,has_touch=mobile)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:880],flush=True)))
 p.on('response',lambda r: errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.add_init_script(INIT)
 # Der alte Stand 12 entspricht dem freigeschalteten Finale und wird migriert.
 if ids!=[1]:
  p.add_init_script("localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','12')")
 if beobachten:p.add_init_script('window.neutral=true')
 p.goto(url,timeout=90000)
 p.wait_for_selector('#swissman:visible',timeout=50000)
 click=p.tap if mobile else p.click
 folge=p.evaluate("async()=>[...(await import('./swiss-reihenfolge.js')).folge]")
 assert folge==[1,2,3,4,5,6,7,13,8,9,10,11,12]
 werte=[]
 for n in ids:
  rang=folge.index(n)+1
  click('#swissman')
  if ids==[1]:click('#alpenrot .swStart button')
  else:
   assert p.locator('.swListe button:enabled').count()==len(folge)
   kapitel=p.locator('.swListe button').nth(rang-1)
   assert kapitel.text_content().startswith(f'{rang:02} ')
   click(f'.swListe button:nth-child({rang})')
  click('#ausgabeplan .red')
  if beobachten:
   p.wait_for_function(f'()=>swissTest().level==={n}')
   for zeit in [0,1,2,3,5,8,15,30,60]:
    ergebnis=p.evaluate('t=>beobachten(t)',zeit)
    print('Beobachtung',n,zeit,ergebnis,flush=True)
    if dest:
     dest.mkdir(parents=True,exist_ok=True)
     p.screenshot(path=dest/f'{n:02}-{p.viewport_size["width"]}-{zeit:02}.jpg',quality=87)
    assert not errors,errors
    if ergebnis[0]!='play':break
   if ergebnis[0]!='play':break
   if mobile:click('#pause')
   else:p.keyboard.press('Escape')
   p.wait_for_selector('#escape:visible')
   click('#home')
   p.wait_for_selector('#swissman:visible')
   continue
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
  print(n,p.viewport_size,kennzahlen,p.evaluate('framesTest()'),p.evaluate('swissTest()'),p.evaluate('swissLeistung()'),flush=True)
  if mobile: click('#pause')
  else:p.keyboard.press('Escape')
  p.wait_for_selector('#escape:visible',timeout=6000)
  click('#home')
  p.wait_for_selector('#swissman:visible',timeout=6000)
  assert not errors,errors
 if beobachten:
  assert not errors,errors
  p.close();return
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
 ap.add_argument('--beobachten',action='store_true',help='Startblick mit neutraler Eingabe bis 60 s statt Bildzeitmessung')
 a=ap.parse_args()
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Messung,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_port}/fehldruck/'
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--enable-precise-memory-info'])
  try:
   for mobile in (False,True):test(b,list(map(int,a.ids.split(','))),mobile,a.shots,a.beobachten)
  finally:b.close();server.shutdown()
