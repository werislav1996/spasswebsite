"""Lokale Galerie vollständig mit Chrome auf Desktop und bei 390 px Breite durchgehen."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from functools import partial
import mimetypes
mimetypes.add_type('text/javascript','.js')
class Site(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=Path(__file__).resolve().parents[2])) as srv,sync_playwright() as pw:
 Thread(target=srv.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1260,'height':900})
 errs=[]
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.on('response',lambda r:errs.append(str((r.status,r.url))) if r.status>=400 else None)
 base='http://127.0.0.1:'+str(srv.server_port)+'/fehldruck/previews/grundrisse/'
 p.goto(base+'#port')
 p.wait_for_selector('#plaene canvas',timeout=10000)
 ids=p.locator('#ort option').evaluate_all('els=>els.map(e=>[e.value,e.textContent.split(" / ")[1]])')
 assert len(ids)==12
 p.locator('#wache').check()
 for mobil in (False,True):
  if mobil:
   p.set_viewport_size({'width':390,'height':844})
   p.locator('[data-profil=quer]').click()
  nz=0
  for id,name in ids:
   p.locator('#ort').select_option(id)
   p.wait_for_function('name=>document.title.startsWith(name)',arg=name)
   p.wait_for_function("w=>document.images.length===4&&Array.from(document.images).every(i=>i.complete&&i.naturalWidth===w)",arg=844 if mobil else 1366)
   assert p.locator('#plaene canvas').count()==2 and p.locator('tbody tr').count()==4,id
   assert p.evaluate('document.body.scrollWidth<=innerWidth')
   for j in range(p.locator('#stock button').count()):
    p.locator('#stock button').nth(j).click()
    p.wait_for_function("j=>document.querySelectorAll('#stock button')[j].getAttribute('aria-pressed')==='true'",arg=j)
    if p.locator('#betriebswege input').count():
     p.locator('#betriebswege input').nth(1).check()
    p.locator('#plaene canvas').last.hover()
    assert p.locator('output').last.text_content().startswith('x '),id
    nz+=1
  print(mobil,'Werkpläne',len(ids),'Etagen',nz,'Fehler',errs)
 assert not errs,errs
 b.close();srv.shutdown()
