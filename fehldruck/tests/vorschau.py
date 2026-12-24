"""Spiel und beide Ortsberichte unter einem Unterpfad mit Chrome öffnen."""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import mimetypes
mimetypes.add_type('text/javascript','.js')
ThreadingHTTPServer.request_queue_size=128
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def handle(self):
  try:super().handle()
  except (ConnectionResetError,ConnectionAbortedError):pass
 def do_GET(self):
  if self.path.startswith('/spasswebsite/'):self.path=self.path.removeprefix('/spasswebsite')
  elif not self.path.startswith('/favicon'):return self.send_error(404)
  return super().do_GET()
def laufen(p,base):
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 and '/favicon' not in r.url else None)
 p.goto(base)
 p.wait_for_selector('#swissman:visible',timeout=60000)
 assert p.evaluate("typeof window.mausbericht")== 'undefined'
 p.locator('#sonder').click();p.locator('#special').click()
 p.locator('#port').click();p.locator('#ausgabeplan .red').click()
 p.wait_for_selector('#game:visible')
 p.wait_for_timeout(850)
 assert p.is_visible('#view')
 print(base,p.title(),'Hafen läuft')
 for w,h in ((1366,768),(390,844)):
  p.set_viewport_size({'width':w,'height':h})
  p.goto(base+'previews/kran/')
  def bilder(n):
   p.evaluate("Array.from(document.images).forEach(i=>i.loading='eager')")
   p.wait_for_function("n=>document.images.length===n&&Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)",arg=n,timeout=10000)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(p.url,w,p.evaluate("document.documentElement.scrollWidth"))
  bilder(13)
  for t in ['24.56','48.85','27','22','0']:
   p.locator(f'button[data-t="{t}"]').click()
   p.wait_for_function("""t=>{
    const v=document.querySelector('video')
    return !v.paused && v.currentTime>t+.12 && v.currentTime<t+2 && !v.seeking && v.videoWidth>0
   }""",arg=float(t),timeout=12000)
  print(w,'Video',p.evaluate("()=>{let v=document.querySelector('video');return [v.duration,v.videoWidth,v.videoHeight]}"))
  p.locator('a[href*="hotel-wege"]').click()
  p.wait_for_selector('#ost')
  bilder(11)
  for a in ['west','zimmer','ost']:p.locator(f'a[href="#{a}"]').click()
  p.locator('header a').click()
  p.wait_for_selector('#plaene canvas')
  assert p.locator('#ort').input_value()=='hotel'
  print(w,'Kran, 24 Bilder und Hotelplan',p.url)
 assert not errors,errors
with ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=Path(__file__).resolve().parents[2])) as srv,sync_playwright() as pw:
 Thread(target=srv.serve_forever,daemon=True).start()
 b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
 try:
  laufen(b.new_page(viewport=dict(width=1366,height=768)),'http://127.0.0.1:'+str(srv.server_port)+'/spasswebsite/fehldruck/')
 finally:b.close();srv.shutdown()