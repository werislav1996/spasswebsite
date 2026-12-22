"""Frischer Speicher vom Hauptmenü bis Bern. Keine Freischaltfixture.
Playwright steuert das Menü. In den Kapiteln verwendet der lokale Testserver
denselben Eingabespieler wie der Node-Test mit 120 Simulationsschritten/s.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from umbau import Site, GAME, INIT, PROBE

TEST = """
window.folge = async () => {
 const {spielen}=await import('./tests/swiss-weg.mjs')
 render(0)
 const cps=[]
 const daten=spielen(s,0,e=>{
  if(e.type==='swissSave'||e.type==='sitzwechsel')emit(e)
  if(e.type==='swissSave'){cps.push(s.stage);render(0)}
 })
 if(s.mode!=='report')throw Error(s.op+' ohne Bericht')
 report()
 return {...daten,cps,speicher:readTest().resources}
}
"""
class Folge(Site):
 def do_GET(self):
  if self.path=='/fehldruck/main.js':
   src=(GAME/'main.js').read_text('utf8')
   src=src.replace('resize();menu()',PROBE+TEST+'\nresize();menu()')
   # Keine zusätzlichen Animationsticks parallel zum Eingabespieler.
   src=src.replace('function animate(now){',"function animate(now){if(s.sw){requestAnimationFrame(animate);return}")
  elif self.path in ['/fehldruck/tests/swiss-weg.mjs','/fehldruck/tests/swiss-fahrer.mjs']:
   src=(GAME/'tests'/Path(self.path).name).read_text('utf8')
   src=src.replace("import assert from 'node:assert/strict'", """
const process={env:{},argv:[]}
function assert(ok,msg){if(!ok)throw Error(msg)}
assert.equal=(a,b)=>assert(a===b,a+' != '+b)
""")
  else:return super().do_GET()
  data=src.encode('utf8')
  self.send_response(200)
  self.send_header('Content-Type','text/javascript; charset=utf-8')
  self.send_header('Content-Length',str(len(data)))
  self.end_headers();self.wfile.write(data)

def test(p,url):
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.add_init_script(INIT)
 p.goto(url)
 p.click('#swissman')
 assert p.locator('.swListe button:enabled').count()==1
 before=p.evaluate("Object.keys(localStorage).filter(k=>!k.includes('.swissman.')).map(k=>[k,localStorage[k]])")
 p.click('#alpenrot .swStart button')
 for n in range(1,13):
  if n>1:p.click('#alpenrot button.red')
  result=p.evaluate('folge()')
  assert result['id']==f'swiss{n:02}',result
  assert not errors,errors
  print(n,result,flush=True)
  p.wait_for_selector('#alpenrot:visible')
  if n<12:
   assert 'weiter' in p.inner_text('#alpenrot button.red').lower()
   assert p.evaluate("JSON.parse(localStorage['nassfutter.fehldruck.swissman.v1.aktuell']).sw.n")==n+1
 assert p.evaluate("localStorage['nassfutter.fehldruck.swissman.v1.ende']")=='1'
 p.get_by_role('button',name='Kapitelwahl',exact=True).click()
 assert p.locator('.swListe button:enabled').count()==12
 assert 'Fortsetzen' not in p.locator('#alpenrot').text_content()
 p.get_by_role('button',name='Lokale Laufzeiten',exact=True).click()
 assert p.locator('#alpenrot details').count()==12
 p.locator('#alpenrot summary').last.click()
 assert p.locator('#alpenrot details').last.locator('div:visible').count()==6
 assert p.evaluate("Object.keys(localStorage).filter(k=>!k.includes('.swissman.')).map(k=>[k,localStorage[k]])")==before
 assert not errors,errors

if __name__=='__main__':
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Folge,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
  try:test(b.new_page(viewport={'width':1366,'height':768}),f'http://127.0.0.1:{server.server_port}/fehldruck/')
  finally:b.close();server.shutdown()
