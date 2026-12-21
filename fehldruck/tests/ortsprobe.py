"""Feste Kamerastandorte im Spiel. Zwei Vergleichsbilder pro Karte und Profil.
python -B tests/ortsprobe.py --root <Referenzbaum> --name vorher --gpu
python -B tests/ortsprobe.py --name nachher --gpu
"""
import argparse,json,math,mimetypes,statistics
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

GAME=Path(__file__).resolve().parents[1]
ORTE={"druck":[[9.9,0,57.9,-0.83,-0.25],[64.17,5,17.8,1.56,-0.04]],
      "tower":[[29,0,45,0,0.03],[32.4,5,35.4,-2.51,-0.1]],
      "depot":[[4.4,0,78.5,0.5,-0.04],[47.5,5,42.7,-0.55,-0.12]],
      "port":[[18,0,78,0.55,-0.09],[55,0,75,1.16,0.09]],
      "tunnel":[[16,0,71,0.81,0.01],[56,5,31.5,1.04,-0.13]],
      "vault":[[30,0,77.5,-0.78,-0.08],[70.8,0,64.4,2.35,0.065]],
      "bahnhof":[[27,0,72,-0.9,0],[16.8,5,26.8,1.1,-0.07]],
      "hotel":[[18,0,43,-0.64,0],[5.4,5,20,0.38,-0.07]],
      "server":[[8,0,59,0.26,0.12],[29,0,58,0.39,0.08]],
      "zug":[[6,0,87,-0.41,0.12],[6,0,64,0.08,0.02]],
      "sturm":[[8,0,68,0.54,0.02],[55,5,54,3.1,0.02]],
      "villa":[[32,0,60,-0.47,0.05],[14,0,16,-0.57,-0.03]]}
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root',type=Path,default=GAME.parent)
parser.add_argument('--name',choices=['vorher','nachher'],required=True)
parser.add_argument('--ordner',type=Path,default=GAME/'previews/wachdienst')
parser.add_argument('--bilder',type=int,default=32)
parser.add_argument('--gpu',action='store_true')
parser.add_argument('--nur',nargs='+',choices=ORTE)
parser.add_argument('--profil',choices=['desktop','quer','beide'],default='beide')
parser.add_argument('--ohne-foto',action='store_true')
args=parser.parse_args()
args.ordner.mkdir(parents=True,exist_ok=True)
mimetypes.add_type('text/javascript','.js')
ThreadingHTTPServer.request_queue_size=128
CHECK="""
window.zaehler={pfade:0,knoten:0}
window.ortsprobe=async({id,ort,platz,mobil,anzahl})=>{
 const {notice}=await import('./combat.js'),{stand}=await import('./space.js')
 const [x,y,z,yaw,pitch]=ort,op=id==='druck'?null:id
 const q=newGame(false,op)
 q.t=q.uiTime=12
 if(platz===1){
  q.stage=q.checkpoint=({druck:2,tower:2,depot:2,port:2,tunnel:2,vault:4,bahnhof:2,hotel:2,server:2,zug:2,sturm:3,villa:2})[id]
  if(id==='druck'){q.flags.entry=q.flags.call=true;q.vanAt=1}
 }
 Object.assign(q.p,{x,y,z,yaw,pitch})
 begin(q,false);controls.unlock()
 options.mobile=mobil;options.low=mobil;scale=mobil?.65:1;resize()
 const offen=stand(s,x,y,z,.32,1.76)
 const raf=()=>new Promise(r=>requestAnimationFrame(r))
 const info=renderer.info,auto=info.autoReset
 info.autoReset=false
 const draw=d=>{info.reset();render(d)}
 for(let k=0;k<6;k++){draw(0);await raf()}
 if(platz===1)notice(s,s.p,30)
 const times=[],calls=[],ms=[],w=window.zaehler
 w.pfade=w.knoten=0
 const start=s.t
 let last=performance.now()
 for(let i=0;i<anzahl;i++){
  const t=s.t,begin=performance.now()
  for(let j=0;j<4;j++)step(s,platz===2?{z:-.4}:{},dt,emit)
  ms.push(performance.now()-begin)
  draw(s.t-t);calls.push(info.render.calls)
  await raf()
  const now=performance.now();times.push(now-last);last=now
 }
 info.autoReset=auto
 return {offen,ms,times,calls,geometrien:info.memory.geometries,texturen:info.memory.textures,
  heapMB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576),pfade:w.pfade,knoten:w.knoten,
  pixel:[renderer.domElement.width,renderer.domElement.height],versatz:[s.p.x-x,s.p.y-y,s.p.z-z],dauer:s.t-start,
  wach:s.enemies.filter(e=>e.state!=='patrol').length,lp:s.p.hp,mode:s.mode}
}
"""
class Site(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        if self.path not in ('/fehldruck/main.js','/fehldruck/space.js'):return super().do_GET()
        src=(args.root/self.path[1:]).read_text(encoding='utf8')
        if self.path.endswith('main.js'):
            src=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()')
        else:
            marker='while(open.length&&budget-->0){'
            assert marker in src
            src=src.replace(marker,'if(window.zaehler)window.zaehler.pfade++\n '+marker+'if(window.zaehler)window.zaehler.knoten++')
        data=src.encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def run(browser,src,width,height,mobil):
    profil='quer' if mobil else 'desktop'
    ctx=browser.new_context(viewport=dict(width=width,height=height),has_touch=mobil,is_mobile=mobil)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(src)
    page.wait_for_selector('#new:visible',timeout=90000)
    gl=page.evaluate("""()=>{const g=document.getElementById('view').getContext('webgl2')
      return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}""")
    print(browser.version,profil,gl,flush=True)
    out=args.ordner/(args.name+'-'+profil+'.json')
    data=json.loads(out.read_text(encoding='utf8')) if args.nur and out.exists() else {}
    data.update(browser=browser.version,gpu=gl,bilder=args.bilder,fenster=[width,height])
    for id,orte in ORTE.items():
        if args.nur and id not in args.nur:continue
        rows=[]
        for index,ort in enumerate(orte+([orte[0]] if id in ('druck','tower') else [])):
            r=page.evaluate('a=>ortsprobe(a)',dict(id=id,ort=ort,platz=index,mobil=mobil,anzahl=args.bilder))
            for key in ('times','calls','ms'):
                values=sorted(r.pop(key))
                r[key]=[round(statistics.median(values),2),round(values[math.ceil(.95*len(values))-1],2),round(values[-1],2)]
            r['kamera']=ort
            r['dauer']=round(r['dauer'],4)
            r['versatz']=[round(v,3) for v in r['versatz']]
            print(id,index,r['offen'],r['times'],r['calls'][0],r['knoten'],r['wach'],r['versatz'],flush=True)
            assert not errors and r['mode']=='play', (errors,r)
            if not args.ohne_foto and index<2:
                page.screenshot(path=args.ordner/f'{id}-{index}-{profil}-{args.name}.jpg',quality=83)
            rows.append(r)
        data[id]=rows
        out.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8',newline='\n')
    ctx.close()
with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=args.root)) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    src='http://127.0.0.1:'+str(server.server_port)+'/fehldruck/'
    browser=pw.chromium.launch(channel='chrome',args=['--enable-precise-memory-info']+(['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']))
    try:
        if args.profil!='quer':run(browser,src,1366,768,False)
        if args.profil!='desktop':run(browser,src,844,390,True)
    finally:
        browser.close()
        server.shutdown()
