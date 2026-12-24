"""Frischer Speicher vom Hauptmenü bis Bern. Keine Freischaltfixture.
Playwright steuert das Menü. In den Kapiteln verwendet der lokale Testserver
denselben Eingabespieler wie der Node-Test mit 120 Simulationsschritten/s.
"""
from pathlib import Path
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from umbau import Site, GAME, INIT, PROBE

TEST = """
window.folge = async limit => {
 const {spielen}=await import('./tests/swiss-weg.mjs')
 render(0)
 const cps=[],bilder=new Map(),frist=performance.now()+limit*1000
 const merke=(key,q)=>{if(!bilder.has(key))bilder.set(key,structuredClone(q))}
 let tuer=null
 const nachTakt=(q,i,t)=>{
  if(limit&&t%120===0&&performance.now()>frist)throw Error(q.op+' · Zeitlimit bei '+q.t+' s')
  if(!window.belege||q.mode!=='play')return
  const sw=q.sw
  if(t%60===0&&sw.active-sw.rows[q.stage-1].from>1.2)merke('Abschnitt-'+q.stage,q)
  if(q.alert&&i.fire&&t%5===0&&!sw.seat)merke('Kontakt',q)
  if(sw.seat&&t%480===0)merke('Fahrt-'+sw.seat,q)
  if(!tuer&&sw.doors.some(d=>d.open>.04&&d.open<.26&&d.ziel===1))tuer=q.t
  if(tuer)for(const [j,d] of [0,.31,.75,1.25].entries())if(q.t>=tuer+d)merke('Tuer-'+j,q)
  if(sw.abfahrt!=null)for(const d of [0,1,2,3])if(q.t>=sw.abfahrt+d)merke('Abfahrt-'+d,q)
  if(sw.connected&&sw.signal>0&&sw.signal<1&&t%240===0)merke('Sender',q)
  if(t%180===0)bilder.set('Ausgang',structuredClone(q))
 }
 const daten=spielen(s,0,e=>{
  if(e.type==='swissSave'||e.type==='sitzwechsel')emit(e)
  if(e.type==='swissSave'){cps.push(s.stage);render(0)}
 },{nachTakt})
 if(s.mode!=='report')throw Error(s.op+' ohne Bericht')
 // Erst nach dem unveränderten Durchlauf die protokollierten Takte im
 // normalen Renderer ansehen. Der Abschlussstand bleibt davon getrennt.
 window.anschauen=k=>{
  const fertig=s
  try{s=bilder.get(k);render(0);return [s.t,s.p.x,s.p.y,s.p.z,s.p.yaw,s.sw.seat]}
  finally{s=fertig}
 }
 window.weiterlesen=()=>{bilder.clear();render(0);report()}
 return {...daten,cps,bilder:[...bilder.keys()],speicher:readTest().resources}
}
"""
class Folge(Site):
 def do_GET(self):
  if self.path=='/fehldruck/main.js':
   src=(GAME/'main.js').read_text('utf8')
   src=src.replace('resize();menu()',PROBE+TEST+'\nresize();menu()')
   # Keine zusätzlichen Animationsticks parallel zum Eingabespieler.
   src=src.replace('function animate(now){',"function animate(now){if(s.sw){requestAnimationFrame(animate);return}")
  elif self.path in ['/fehldruck/tests/swiss-weg.mjs','/fehldruck/tests/swiss-fahrer.mjs','/fehldruck/tests/swiss-adlerauge-lauf.mjs']:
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

def test(p,url,shots=None,limit=0):
 errors=[]
 p.on('pageerror',lambda e:errors.append(e.stack))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.add_init_script(INIT)
 p.goto(url)
 if shots:
  shots.mkdir(parents=True,exist_ok=True)
  p.evaluate('window.belege=true')
 p.wait_for_selector('#swissman:visible',timeout=90000)
 p.click('#swissman')
 folge,titel=p.evaluate('''async()=>{
  const {folge,kapitel}=await import('./swiss-reihenfolge.js')
  const {atlas}=await import('./swiss-atlas.js')
  return [folge,folge.map(n=>kapitel(atlas[n-1]))]
 }''')
 assert folge==[1,2,3,4,5,6,7,13,8,9,10,11,12]
 assert p.locator('.swListe button').all_text_contents()==titel
 assert p.locator('.swListe button:enabled').count()==1
 # Der erste Abschluss schaltet die Startwaffen profilweit frei. Der
 # übrige Laufbahnbestand und sämtliche fremden Schlüssel bleiben gleich.
 def andere_staende():
  return p.evaluate("""()=>Object.fromEntries(Object.entries(localStorage)
   .filter(([key])=>!key.startsWith('nassfutter.fehldruck.swissman.v1.')))""")
 vorher=andere_staende()
 buch='nassfutter.fehldruck.laufbahn.v1'
 assert buch not in vorher
 erwartet=p.evaluate("""async()=>{
  const {book}=await import('./bilanz.js')
  if(book.startwaffen!==false)throw Error('Startwaffen vor dem ersten Abschluss freigegeben')
  return JSON.stringify({...book,startwaffen:true})
 }""")
 nachher={**vorher,buch:erwartet}
 p.click('#alpenrot .swStart button')
 for i,n in enumerate(folge):
  if i:p.click('#alpenrot button.red')
  p.click('#ausgabeplan .red')
  print('Kapitel',titel[i],flush=True)
  result=p.evaluate('(limit)=>folge(limit)',limit)
  assert result['id']==f'swiss{n:02}',result
  assert not errors,errors
  for key in result['bilder']:
   pose=p.evaluate('(k)=>anschauen(k)',key)
   p.screenshot(path=shots/f'{i+1:02}-{key}.jpg',quality=87)
   print(n,key,pose,flush=True)
  assert andere_staende()==(vorher if i==0 else nachher),('Vor dem Bericht',n)
  p.evaluate('weiterlesen()')
  assert andere_staende()==nachher,('Nach dem Bericht',n)
  print(n,result,flush=True)
  p.wait_for_selector('#alpenrot:visible')
  assert p.text_content('#alpenrot h2')==titel[i]
  assert p.locator('#alpenrot details summary').text_content().startswith(titel[i]+' · ')
  stand=p.evaluate("JSON.parse(localStorage['nassfutter.fehldruck.swissman.v1.freigabe.v2'])")
  assert stand=={'version':2,'rang':min(i+2,len(folge)),'ende':i==len(folge)-1},stand
  bericht=p.evaluate("n=>JSON.parse(localStorage['nassfutter.fehldruck.swissman.v1.bericht.'+n])",n)
  assert len(bericht['rows'])==6 and abs(bericht['meters']-result['meter'])<=.051
  if i+1<len(folge):
   weiter=p.text_content('#alpenrot button.red')
   assert 'weiter' in weiter.lower() and weiter.endswith(titel[i+1]),weiter
   assert p.evaluate("JSON.parse(localStorage['nassfutter.fehldruck.swissman.v1.aktuell']).sw.n")==folge[i+1]
  else:
   assert not p.locator('#alpenrot button.red').count()
 assert p.evaluate("localStorage['nassfutter.fehldruck.swissman.v1.ende']")=='1'
 p.get_by_role('button',name='Kapitelwahl',exact=True).click()
 assert p.locator('.swListe button:enabled').count()==len(folge)
 assert 'Fortsetzen' not in p.locator('#alpenrot').text_content()
 p.get_by_role('button',name='Lokale Laufzeiten',exact=True).click()
 assert p.locator('#alpenrot details').count()==len(folge)
 assert [t.split(' · ')[0] for t in p.locator('#alpenrot summary').all_text_contents()]==titel
 p.locator('#alpenrot summary').last.click()
 assert p.locator('#alpenrot details').last.locator('div:visible').count()==6
 assert andere_staende()==nachher
 assert not errors,errors

if __name__=='__main__':
 parser=ArgumentParser()
 parser.add_argument('--shots',type=Path,help='Eingabetakte nach abgeschlossenem Kapitel mit HUD ansehen')
 parser.add_argument('--limit',type=int,default=0,help='Maximale Echtzeit je Kapitel in Sekunden')
 opt=parser.parse_args()
 with ThreadingHTTPServer(('127.0.0.1',0),partial(Folge,directory=GAME.parent)) as server,sync_playwright() as pw:
  Thread(target=server.serve_forever,daemon=True).start()
  b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
  try:test(b.new_page(viewport={'width':1366,'height':768}),f'http://127.0.0.1:{server.server_port}/fehldruck/',opt.shots,opt.limit)
  finally:b.close();server.shutdown()
