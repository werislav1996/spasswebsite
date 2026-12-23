"""WebGL-Vergleich ab einem unveränderten Worktree, identische Augenpunkte für beide Fassungen."""
import argparse, base64, functools, http.server, json, statistics, time
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import browser

AUFBAU = r"""
async ([n,vor,klein,zusatz])=>{
 const [a,b,c,d,raum]=await Promise.all(['swiss-karte','swiss-welt','mission','swiss-reihenfolge','space'].map(k=>import('./'+k+'.js')))
 const anfang=performance.now(),s=c.newGame(false,d.kennung(n)),m=a.karte(s.op),T=THREE,scene=new T.Scene()
 const camera=new T.PerspectiveCamera(76,16/9,.04,500)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(klein?384:640,klein?216:360)
 const welt=b.buildSwiss(scene,m,{},camera)
 for(const q of s.sw.doors)q.open=q.ziel=1
 if(n===13)s.sw.adlerauge.zug.galerie=1
 let anzahl=0,gruppen=0
 welt.root.traverse(o=>{if(o.isMesh){gruppen++;anzahl+=o.isInstancedMesh?o.count:1}})
 const bau=performance.now()-anfang,liste=[],ids=new Set()
 function bild(ort,typ,x,y,z,tx,ty,tz){
  const id=[x,y,z,Math.atan2(tx-x,tz-z),Math.atan2(ty-y,Math.hypot(tx-x,tz-z))].map(t=>t.toFixed(2)).join('/')
  if(ids.has(id)||![x,y,z,tx,ty,tz].every(Number.isFinite))return
  ids.add(id);liste.push({ort,typ,auge:[x,y,z],ziel:[tx,ty,tz]})
 }
 const thema={
  1:[[0,18,5,0,30],[-57,127,1.6,-57,168],[177,260,5.5,196,279]],
  2:[[-169,-39,7.6,-122,-39],[232,182,2,230,156]],
  3:[[2893,16.5,1.6,2926,17],[2932,86,2,2980,62]],
  4:[[-27,62,1.6,-26,41],[-52,-6,5.6,-38,-15]],
  5:[[-210,-109,4.4,-177,-109],[-136,-61,5.6,-101,-91],[-48,-72,5.6,-7,-65]],
  6:[[2879,84,1.7,3011,84],[3026,58,38,3015,31,0]],
  7:[[-135,-66,13.6,-129,-81,16],[-122,-87,16.6,-131,-79],[-125,-84,8,-130,-78,14]],
  13:[[-52,108,11.6,-52,85],[14,0,37.6,-16,50,12],[5,98,70,-35,55,14]],
  8:[[-211,-69,11.6,-183,-88],[-36,-23,11.6,-11,-23],[39,6,4.4,45,10,1]],
  9:[[-161,1,1.6,-110,14],[-85,13,1.6,-43,13],[408,-32,139,441,-26]],
  10:[[-72,55,2,-22,54],[132,-40,23,132,-17,0]],
  11:[[359,-50,9,510,-185],[373,191,9,187,30],[1240,43,8,1310,41]],
  12:[[68,50,13.6,133,50],[34,6,13.6,36,10,16],[167,14,25.6,127,56,11]]
 }
 for(const [x,z,y,tx,tz,ty] of thema[n])bild(m.zone,'Ortsbild',x,y,z,tx,ty??y-.6,tz)
 for(const e of m.ways)if(e.kind==='stairs'||e.kind==='bridge'&&e.a.y!==e.b.y){
  for(const [p,q] of [[e.a,e.b],[e.b,e.a]]){
   bild((p.name||'Podest')+' → '+(q.name||'Podest'),'Treppe',p.x,p.y+1.56,p.z,q.x,q.y+.55,q.z)
  }
 }
 for(const g of m.guides)for(let i=0;i<g.length;i++){
  const p=g[i],q=g[i+1]||g[i-1]
  if(!p||!q||!p.name||m.links[p.i]?.length<3&&i&&i!==g.length-1)continue
  const w=Math.atan2(q.x-p.x,q.z-p.z)
  for(const [t,d] of [['Vor',0],['Links',Math.PI/2],['Rechts',-Math.PI/2],['Zurück',Math.PI]])
   bild(p.name,t,p.x,p.y+1.6,p.z,p.x+7*Math.sin(w+d),p.y+1.36,p.z+7*Math.cos(w+d))
 }
 let glas=0
 for(const b of m.solids)if(b.kind==='sglass'&&b.h>.55){
  glas++
  const k=b.w>b.d?'z':'x',l=k==='x'?'z':'x'
  suche:for(const r of m.rooms.filter(r=>r.y<b.y&&r.y+r.h>b.y-.15&&Math.abs(b.x-r.x)<r.w/2+1&&Math.abs(b.z-r.z)<r.d/2+1)){
   for(const ab of [0,-.29,.29])for(const t of [.9,1.8]){
    const richtung=Math.sign(b[k]-r[k])||1,q={x:b.x,y:r.y,z:b.z}
    q[k]-=richtung*t;q[l]+=ab*(k==='x'?b.d:b.w)
    if(!raum.stand(s,q.x,q.y,q.z,.32,1.7)||Math.abs(a.untergrund(m,q.x,q.z,q.y)-q.y)>.2)continue
    const au={...q};au[k]+=richtung*6
    bild(r.name,'Fenster',q.x,q.y+1.58,q.z,au.x,q.y+1.33,au.z)
    break suche
   }
  }
 }
 if(zusatz){
  // Zusätzliche Standorte aus dem Endstand. Nur beim ersten Durchlauf
  // bestimmen, im zweiten die Kameraliste unverändert wiederverwenden.
  const neu={
   1:[[-2,31,1.6,-15,58],[200.5,272,5.55,200.5,279],[-30,114,1.45,6,114]],
   2:[[-173,-48,7.6,-122,-39],[-163,-40,7.58,-135,-40],[-135,-41,7.61,-136,-54],[-156,-28,7.56,-156,-41]],
   3:[[2928,18,1.58,2928,46],[2979,79,2.2,2938,88]],
   4:[[-28,53,3.57,-25,44,5],[-26,47,5.55,-29,61,1]],
   5:[[-121,-48,5.6,-121,-63],[-33,-66,5.62,-33,-47]],
   6:[[-90,-44,7.58,-51,-44],[-29,-22,2.12,-29,-44,7],[3005,77,1.68,3044,87]],
   7:[[-128.5,-81.5,16.57,-111,-96],[-141,-83,10,-126,-78,15]],
   8:[[-36,-29,11.6,-11,-23],[-32,-44,11.59,4,-44],[-181,-95,11.6,-160,-95],[-13,-28,11.6,-13,-15]],
   9:[[-126,48,1.58,-108,65],[436,-11,137.6,436,-26],[544,-51,142,548,-13,143]],
   10:[[-206,-66,1.56,-206,-57,1.08],[139,-24,1.56,124,-40,2.7]],
   11:[[374,-116,8.57,392,-156,9],[265,122,8.57,269,163,8],[1308,10,7.56,1296,17,8]],
   12:[[34,9,13.6,36,10,16],[138,50,13.57,138,74],[166,83,13.6,167,61,17],[-150,142,13.57,-160,133]],
   13:[[-52,96,11.61,-45,64,16],[-6,4,37.6,10,-56,18]]
  }
  for(const [x,z,y,tx,tz,ty] of neu[n])bild(m.zone,'Ortsbild',x,y,z,tx,ty??y-.55,tz)
  for(const p of m.points){
   if(!p.name||new Set(m.links[p.i].map(([j])=>j)).size<3||Math.abs(a.untergrund(m,p.x,p.z,p.y)-p.y)>.23||!raum.stand(s,p.x,p.y,p.z,.32,1.7))continue
   if(liste.some(q=>q.ort===p.name&&q.typ==='Zurück'))continue
   for(const [typ,dx,dz] of [['Vor',0,8],['Links',8,0],['Rechts',-8,0],['Zurück',0,-8]])
    bild(p.name,typ,p.x,p.y+1.58,p.z,p.x+dx,p.y+1.38,p.z+dz)
  }
  for(const b of m.solids)if(b.kind==='sglass'&&b.h>.55&&!m.rooms.some(r=>r.y<b.y&&r.y+r.h>b.y-.15&&Math.abs(b.x-r.x)<r.w/2+1&&Math.abs(b.z-r.z)<r.d/2+1)){
   const dx=b.w>b.d?0:1,dz=1-dx
   for(const sgn of [1,-1]){
    const x=b.x+sgn*dx,z=b.z+sgn*dz,y=a.untergrund(m,x,z,b.y)
    if(y<-10||b.y-y>3.4||!raum.stand(s,x,y,z,.32,1.7))continue
    bild(b.id||m.zone,'Fenster',x,y+1.58,z,b.x-6*sgn*dx,y+1.32,b.z-6*sgn*dz)
    break
   }
  }
  const signatur=q=>[...q.auge,...q.ziel].map(v=>v.toFixed(3)).join('/')
  const alt=new Set(zusatz.map(signatur))
  for(let j=liste.length-1;j>=0;j--)if(alt.has(signatur(liste[j])))liste.splice(j,1)
 }
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 window.foto=(q,low)=>{
  camera.position.fromArray(q.auge);camera.lookAt(...q.ziel)
  Object.assign(s.p,{x:q.auge[0],y:q.auge[1]-1.58,z:q.auge[2]})
  welt.update(s,0,{low,mobile:low},camera.position)
  const start=performance.now()
  renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  if(gl.isContextLost())throw Error('WebGL-Kontext verloren')
  return {ms:+(performance.now()-start).toFixed(2),calls:renderer.info.render.calls,tri:renderer.info.render.triangles,
   bild:renderer.domElement.toDataURL('image/jpeg',.83).split(',')[1]}
 }
 return {liste:vor||liste,bau,anzahl,gruppen,glas,zimmer:m.rooms.length}
}
"""

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('out',type=Path)
    cli.add_argument('--root',type=Path,default=browser.GAME)
    cli.add_argument('--vor',type=Path)
    cli.add_argument('--zusatz',type=Path,help='Bereits erfasste Positionen ausnehmen')
    cli.add_argument('--klein',action='store_true')
    cli.add_argument('--kapitel',default='1,8,12,5,7,6,2,3,4,13,9,10,11')
    args=cli.parse_args()
    browser.GAME=args.root.resolve()
    args.out.mkdir(parents=True,exist_ok=True)
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(browser.Handler,directory=str(browser.GAME.parent))) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        br=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--mute-audio'])
        print(br.version,flush=True)
        for n in map(int,args.kapitel.split(',')):
            p=br.new_page()
            fehler=[]
            p.on('pageerror',lambda e:fehler.append(str(e)))
            p.on('console',lambda m:fehler.append(m.text) if m.type=='error' else None)
            p.on('response',lambda r:fehler.append(r.url) if r.status>=400 else None)
            p.route('**/blick.html',lambda r:r.fulfill(content_type='text/html',body='<script src="../assets/cast/three.min.js"></script>'))
            p.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/blick.html')
            name=f'{n:02}.json'
            vor=json.loads((args.vor/name).read_text('utf-8'))['liste'] if args.vor else None
            zusatz=json.loads((args.zusatz/name).read_text('utf-8'))['liste'] if args.zusatz else None
            daten=p.evaluate(AUFBAU,[n,vor,args.klein,zusatz])
            p.evaluate('q=>foto(q,false)',daten['liste'][0])
            bilder=[]
            for i,q in enumerate(daten['liste']):
                row=p.evaluate('([q,m])=>foto(q,m)',[q,q['typ']=='Zurück'])
                datei=f'{n:02}-{i:04}.jpg'
                (args.out/datei).write_bytes(base64.b64decode(row.pop('bild')))
                bilder.append(dict(row,datei=datei))
            daten.update(bilder=bilder,fehler=fehler,browser=br.version)
            (args.out/name).write_text(json.dumps(daten,ensure_ascii=False),'utf-8')
            print(n,len(bilder),'Bilder',daten['anzahl'],'Objekte',round(statistics.median(r['ms'] for r in bilder),1),'ms',len(fehler),'Fehler',flush=True)
            p.close()
            assert not fehler,fehler[:3]
        br.close()
        srv.shutdown()

if __name__=='__main__':
    main()
