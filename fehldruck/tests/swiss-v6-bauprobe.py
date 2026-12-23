"""Architekturbilder aus beiden Richtungen mit der echten Three-Welt, isoliert von Gegnern und HUD."""
import argparse, base64, functools, http.server, json, statistics
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
import browser

BRUECKE = r"""
async ([n,plan,raster])=>{
 const [a,b,c,d]=await Promise.all(['swiss-karte','swiss-welt','mission','swiss-reihenfolge'].map(k=>import('./'+k+'.js')))
 const s=c.newGame(false,d.kennung(n)),m=a.karte(s.op),T=THREE,scene=new T.Scene()
 const camera=new T.PerspectiveCamera(75,16/9,.04,500)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(512,288)
 const welt=b.buildSwiss(scene,m,{},camera)
 for(const q of s.sw.doors)q.open=q.ziel=1
 if(n===13)s.sw.adlerauge.zug.galerie=1
 const liste=[]
 for(const q of m.doors){
  const a={x:q.x,y:q.y-q.h/2,z:q.z},b={...a},k=q.w>q.d?'z':'x'
  a[k]-=1.35;b[k]+=1.35
  liste.push(['T'+q.id,q.name,a,b])
 }
 const p=([x,y,z])=>({x,y,z})
 const treppen=plan.filter(q=>q.art==='Treppe')
 for(const [i,w] of m.ways.entries())if(w.kind==='stairs'&&w.a.y!==w.b.y){
  const q=treppen.shift()
  liste.push(['S'+i,w.a.name+' – '+w.b.name,q?p(q.a):w.a,q?p(q.b):w.b])
 }
 for(const [i,q] of plan.filter(q=>q.art==='Portal').entries()){
  const a=p(q.a),b=p(q.b),k=a.x===b.x?'z':'x'
  a[k]-=1.32;b[k]+=1.32
  liste.push(['P'+i,q.ort,a,b])
 }
 if(raster)liste.length=0
 if(n===11)liste.push(['Ecke','Vorführpanzer',{x:53.975,y:6,z:31.38},{x:53.975,y:6,z:34.62}])
 for(const [i,b] of m.props.entries())if(b.type==='kiosk'){
  const p={x:b.x,y:b.y-b.h/2,z:b.z},q=t=>({...p,x:p.x+t*Math.sin(b.angle),z:p.z+t*Math.cos(b.angle)})
  liste.push(['M'+i,b.room,q(2.2),q(-2.2)])
 }
 const gl=renderer.getContext(),punkte=new Uint8Array(4)
 if(m.scheiben?.length){
  const {glasbruch}=await import('./swiss-glas.js')
  const gruppe=welt.root.getObjectByName('Fensterfelder').children[0]
  const matrix=gruppe.instanceMatrix.array
  if(gruppe.count!==m.scheiben.length)throw Error('Feldzahl')
  const vor=matrix.slice(),body=m.scheiben[0]
  welt.update(s,0,{},camera.position)
  if(!glasbruch(s,{body,at:body},()=>{}))throw Error('Bruch')
  welt.update(s,0,{},camera.position)
  if(matrix.some((a,i)=>i<12?a!==0:a!==vor[i]))throw Error('Nachbarfeld')
  s.damage=structuredClone(s.damage)
  welt.update(s,0,{},camera.position)
  if(matrix[0]!==0)throw Error('Nach dem Laden wieder da')
  s.damage={}
  welt.update(s,0,{},camera.position)
  if(matrix.some((a,i)=>a!==vor[i]))throw Error('Fehlendes Feld nach Neustart')
 }
 window.foto=(i,um,low)=>{
  const [id,ort,start,ziel]=liste[i],A=um?ziel:start,B=um?start:ziel
  camera.position.set(A.x,A.y+1.57,A.z)
  camera.lookAt(B.x,B.y+(['T','M','P'].includes(id[0])?1.27:.67),B.z)
  Object.assign(s.p,{x:A.x,y:A.y,z:A.z})
  welt.update(s,0,{low,mobile:low},camera.position)
  const messen=()=>{
   const vor=performance.now()
   renderer.render(scene,camera)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,punkte)
   return performance.now()-vor
  }
  const ms=messen()
  return {id,ort,um,low,ms,auge:camera.position.toArray(),ziel:[B.x,B.y,B.z],calls:renderer.info.render.calls,
   bild:renderer.domElement.toDataURL('image/jpeg',.87).split(',')[1]}
 }
 return liste.length
}
"""


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('out',type=Path)
    parser.add_argument('--root',type=Path,default=browser.GAME)
    parser.add_argument('--kapitel',default='1,2,3,4,5,6,7,13,8,9,10,11,12')
    parser.add_argument('--plan',type=Path)
    parser.add_argument('--raster',action='store_true')
    args=parser.parse_args()
    plan=json.loads(args.plan.read_text(encoding='utf-8')) if args.plan else []
    browser.GAME=args.root.resolve()
    args.out.mkdir(parents=True,exist_ok=True)
    handler=functools.partial(browser.Handler,directory=str(browser.GAME.parent))
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        br=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
        browser.graphics(br)
        for n in map(int,args.kapitel.split(',')):
            page=br.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            page.route('**/bauprobe.html*',lambda r:r.fulfill(content_type='text/html',body='<script src="../assets/cast/three.min.js"></script>'))
            query='?pruefung=staende' if args.raster else ''
            page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/bauprobe.html{query}')
            count=page.evaluate(BRUECKE,[n,[q for q in plan if q['n']==n],args.raster])
            if not count:
                page.close()
                continue
            page.evaluate('foto(0,false,false)')
            daten=[]
            for i in range(count):
                for back in [False,True]:
                    row=page.evaluate('([i,b])=>foto(i,b,b)',[i,back])
                    name=f'{n:02}-{row["id"]}-{"zurueck" if back else "hin"}.jpg'
                    (args.out/name).write_bytes(base64.b64decode(row.pop('bild')))
                    daten.append(dict(row,datei=name))
            (args.out/f'{n:02}.json').write_text(json.dumps(daten,ensure_ascii=False,indent=1),encoding='utf-8')
            print(n,len(daten),'Bilder, Median',round(statistics.median(r['ms'] for r in daten),1),'ms',flush=True)
            page.close()
            if errors:
                raise RuntimeError(str(errors)[:600])
        br.close()
    srv.shutdown()


if __name__=='__main__':
    main()
