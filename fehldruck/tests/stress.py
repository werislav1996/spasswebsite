"""Synthetische WebGL-Lastprobe in der Rotation. Keine Schnittstelle im Spiel."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import statistics, sys

ThreadingHTTPServer.request_queue_size=128
GAME=Path(__file__).resolve().parents[1]
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 and not sys.argv[1].startswith('--') else GAME.parent
hardware='--gpu' in sys.argv
# Stets dieselbe Nahszene, damit die drei Durchgänge vergleichbar sind.
STRESS="""
window.measure=async()=>{
 const {pickup}=await import('./weapons.js')
 const samples=[],states=[]
 for(let run=0;run<3;run++){
  begin(newGame(),false)
  s.t=31;s.stage=2
  Object.assign(s.flags,{entry:true,call:true,card:true,shot:true,intro:true,debt:true})
  s.vanAt=3
  Object.assign(s.p,{x:22,y:0,z:29.4,yaw:0,pitch:-.04})
  pickup(s.w,'pump',s.t-1)
  s.enemies[3].x=22;s.enemies[3].z=26
  let last=performance.now(),panels=0
  for(let j=0;j<28;j++){
   for(let k=0;k<4;k++)step(s,{pressed:j===6&&k===0,fire:j===6},dt,emit)
   audio.update(s,1/30);render(1/30)
   panels=Math.max(panels,document.querySelectorAll('#strip canvas').length)
   await new Promise(resolve=>requestAnimationFrame(resolve))
   const now=performance.now()
   if(j>=6)samples.push(now-last)
   last=now
  }
  states.push({...renderer.info.memory,panels,shots:s.stats.shots,kills:s.stats.kills,loops:audio.stats().loops,voices:audio.stats().active,heap:performance.memory?.usedJSHeapSize})
 }
 return {samples,states}
}
"""
class Site(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        base,name=(GAME,path[11:]) if path.startswith('/fehldruck/') else (ROOT,path.lstrip('/'))
        q=(base/name).resolve()
        return str(q if q.is_relative_to(base) else base/'missing')
    def do_GET(self):
        if self.path!='/fehldruck/main.js':return super().do_GET()
        content=(GAME/'main.js').read_text('utf-8')
        content=content.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',STRESS+'\n resize();menu()').encode()
        self.send_response(200);self.send_header('Content-Type','text/javascript');self.send_header('Content-Length',str(len(content)))
        self.end_headers();self.wfile.write(content)
    def log_message(self,*args):pass

with ThreadingHTTPServer(('127.0.0.1',0),Site) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        b=pw.chromium.launch(channel='chrome',args=['--enable-precise-memory-info']+(['--enable-gpu','--use-angle=d3d11'] if hardware else ['--enable-unsafe-swiftshader','--use-angle=swiftshader']))
        for w,h,m in [(1366,768,False),(844,390,True)]:
            p=b.new_page(viewport={'width':w,'height':h},has_touch=m,is_mobile=m)
            p.on('pageerror',lambda e:print('Fehler',e))
            p.goto('http://127.0.0.1:'+str(host.server_port)+'/fehldruck/')
            p.wait_for_selector('#menu:visible,#fail:visible')
            if p.locator('#fail').is_visible():
                raise RuntimeError('WebGL 2 für diesen Grafiktreiber nicht verfügbar')
            gpu=p.evaluate("""()=>{const g=document.querySelector('#view').getContext('webgl2'), k=g.getExtension('WEBGL_debug_renderer_info');return k?g.getParameter(k.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}""")
            for key in ['#sonder','#erst','#new']:
                p.locator(key).tap() if m else p.locator(key).click()
            p.wait_for_timeout(500)
            out=p.evaluate('measure()')
            a=out['samples'];states=out['states']
            print('Chrome',b.version,w,h,gpu,len(a),'Bilder, Median %.1f ms, P95 %.1f ms'%(statistics.median(a),sorted(a)[int(.95*len(a))]),states,flush=True)
            assert all(s['shots']==1 and s['kills']>=1 and s['panels']>=1 and s['loops']<=6 for s in states)
            assert states[-1]['geometries']<=states[0]['geometries']+3
            p.close()
        b.close()
    finally:host.shutdown()
