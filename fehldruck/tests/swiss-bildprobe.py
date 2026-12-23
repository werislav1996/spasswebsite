"""B2 und B5. Aus der Spielkamera abgeleitete Diagnoseansichten.
Die Bewegungsfolge selbst wird in swiss-bildfahrt.py ohne Diagnosepass geprüft.
"""
import argparse, base64, importlib, json
from pathlib import Path
from playwright.sync_api import sync_playwright
film=importlib.import_module('swiss-luftfilm')
JS=r"""
 const testart={value:0}
 function einfaerben(){
  const materialien=new Set()
  edition.root.traverse(o=>{
   const m=o.material
   if(!m?.fragmentShader||materialien.has(m)||m.userData.bildprobe)return
   const wasser=o.name==='Vierwaldstättersee'
   const tinte=m.fragmentShader.includes('varying vec4 dye')
   const kai=o.name==='Hafendecke'
   if(!wasser&&!tinte&&!kai)return
   const farbe=wasser?'vec3(1.,0.,1.)':kai?'kaiID':'dye.rgb'
   m.userData.bildprobe=true;m.uniforms.pruefkanal=testart
   m.fragmentShader='uniform float pruefkanal;\n'+m.fragmentShader.replace(/}\s*$/,[
     'if(pruefkanal==1.)gl_FragColor=vec4('+farbe+',1.);',
     'if(pruefkanal==2.){float z=1./gl_FragCoord.w;gl_FragColor=vec4(fract(z*.05),fract(z*.5),clamp(z*.002,0.,1.),1.);}',
     'if(pruefkanal==3.)gl_FragColor=vec4('+(wasser?'1.,0.,1.':'0.,0.,0.')+',1.);','}'].join('\n'))
   m.needsUpdate=true;materialien.add(m)
  })
  return materialien.size
 }
 const glInfo=()=>{
  const g=gl.getExtension('WEBGL_debug_renderer_info')
  return {bits:gl.getParameter(gl.DEPTH_BITS),alpha:gl.getContextAttributes().alpha,aa:gl.getContextAttributes().antialias,
    gpu:g?gl.getParameter(g.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),w:gl.drawingBufferWidth,h:gl.drawingBufferHeight,
    ziel:renderer.getRenderTarget()?.texture?.name||'Bildschirm'}
 }
 window.inspektion=([lage,zoom,low])=>{
  options.low=low;options.quality=low?'low':'ultra'
  render(0)
  const aktiv=[camera.near,camera.far,camera.fov,...camera.position.toArray(),...camera.quaternion.toArray()]
  const p=camera.position.clone()
  if(lage==='see')camera.lookAt(p.x+130,0,p.z)
  else if(lage)camera.lookAt(...lage)
  if(zoom)camera.fov=zoom
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const n=camera.near,tick=edition.kit.uniforms.tick
  const original=tick.value,bilder={},zeit=s.sw.active-startzeit
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const mats=einfaerben()
  function bild(art,near,weg=0,t=0,sichern=''){
   const a=new Uint8Array(w*h*4)
   camera.position.x=p.x+weg;camera.near=near;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   testart.value=art;tick.value=original+t
   renderer.render(scene,camera)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
   if(sichern)bilder[sichern]=renderer.domElement.toDataURL('image/png').split(',')[1]
   return a
  }
  function diff(a,b,maske){
   let pixel=0,klar=0,extrem=0,summe=0,anzahl=0
   for(let i=0;i<a.length;i+=4){
    if(maske&&!(maske[i]===255&&maske[i+1]===0&&maske[i+2]===255))continue
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    anzahl++;pixel+=+(d>0);klar+=+(d>=8);extrem+=+(d>=40);summe+=d
   }
   return {anzahl,pixel,klar,extrem,mittel:summe/Math.max(1,anzahl)}
  }
  const ids=bild(1,n,0,0,'material'),tief=bild(2,n,0,0,'tiefe'),wasser=bild(3,n)
  const normal=bild(0,n,0,0,'spiel')
  const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray()
  bild(0,n,.025,0,'versatz')
  bild(1,n,.025,0,'versatzID')
  const vp2=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray()
  const konfig=glInfo()
  const ergebnis={zeit,aktiv,lage,zoom,low,details:edition.kit.uniforms.details.value,vp,vp2,mats,konfig,position:p.toArray(),richtung:camera.quaternion.toArray(),
    wiederholt:diff(normal,bild(0,n)),wiederholtID:diff(ids,bild(1,n)),
    zeitWasser:diff(normal,bild(0,n,0,1/30),wasser),bewegung:diff(normal,bild(0,n,.025)),
    bewegtID:diff(ids,bild(1,n,.025)),bewegtTiefe:diff(tief,bild(2,n,.025)),grenzen:[]}
  for(const a of new Set([.048,n,.48])){
    const b=a*(.04825/.048)
    ergebnis.grenzen.push({near:a,normal:diff(bild(0,a),bild(0,b)),id:diff(bild(1,a),bild(1,b)),tiefe:diff(bild(2,a),bild(2,b))})
  }
  // Vergleich benachbarter Wasserpixel quer zum Vorzeichenwechsel der
  // z-Komponente des Blickstrahls. Nur Paare auf der sichtbaren Wasserfläche.
  const zAchse=new T.Vector3(0,0,1).applyQuaternion(camera.quaternion.clone().invert())
  const tan=Math.tan(camera.fov*Math.PI/360)
  let werte=[]
  for(let j=1;j<h-1;j++){
   const u=(zAchse.z-(2*(j+.5)/h-1)*tan*zAchse.y)/(zAchse.x*tan*camera.aspect)
   const x=Math.round((u+1)*w*.5)
   if(!Number.isFinite(x)||x<5||x>=w-5)continue
   const i=(j*w+x)*4
   if(![-4,-1,0,3].every(k=>wasser[i+4*k]===255&&wasser[i+4*k+1]===0&&wasser[i+4*k+2]===255))continue
   const sprung=k=>Math.max(...[0,1,2].map(l=>Math.abs(normal[i+4*k+l]-normal[i+4*(k-1)+l])))
   werte.push([sprung(0),(sprung(-3)+sprung(3))/2,x,j])
  }
  ergebnis.kante={zeilen:werte.length,sprung:werte.reduce((s,x)=>s+x[0],0)/Math.max(1,werte.length),
    daneben:werte.reduce((s,x)=>s+x[1],0)/Math.max(1,werte.length),max:Math.max(0,...werte.map(a=>a[0]))}
  camera.position.copy(p);camera.near=n;tick.value=original;testart.value=0
  return {ergebnis,bilder}
 }
 window.bildtempo=async(low)=>{
   options.low=low;options.quality=low?'low':'ultra'
   const werte=[],cpu=[]
   let vorher
   for(let j=0;j<56;j++){
    const t=await new Promise(requestAnimationFrame)
    const t0=performance.now()
    render(0)
    if(j>=12){werte.push(t-vorher);cpu.push(performance.now()-t0)}
    vorher=t
   }
   const t=a=>{const b=a.slice().sort((x,y)=>x-y);return [b[21],b[39],b[41]]}
   return {low,frame:t(werte),cpu:t(cpu),werte,calls:renderer.info.render.calls}
 }
"""
def speichern(ziel,name,out):
    for art,d in out['bilder'].items():
        (ziel/(name+'-'+art+'.png')).write_bytes(base64.b64decode(d))
    return out['ergebnis']

def lauf(pg,url,opt):
    film.laden(pg,url,opt.spur)
    staende={101:'kai',135:'see',157:'kurs',166:'drehung',173:'anflug',178:'werft',198:'tuer',257:'steg',301:'gang',342:'hof'}
    ziel=opt.ziel
    ziel.mkdir(exist_ok=True,parents=True)
    daten={}
    ka=[1160,0,223]
    we=[2175,0,347]
    for t,p in [(63,ka),(101,ka),(135,"see"),(157,"see"),(166,we),(173,we),(178,we),(198,we),(245,None),(257,None),(301,None),(342,None)]:
        if opt.zeiten and t not in opt.zeiten:continue
        if opt.staende and t in staende:
            pfad=opt.staende/staende[t]
            pg.evaluate('s=>spurStart(s)',Path(str(pfad)+'-start.json').read_text(encoding='utf8'))
            q=pg.evaluate('spurBild([0,false,true])')
        elif opt.staende:
            continue
        else:q=pg.evaluate('t=>spurBild([t*120,false,true])',t)
        if q.get('ende'):break
        if t in [101,157,178,257] and not opt.kurz and not opt.staende:
            for low in [False,True]:
                daten[str(t)+'-tempo-'+str(low)]=pg.evaluate('low=>bildtempo(low)',low)
        for zoom,low in ([(64,False),(35,False),(64,True),(35,True)] if t in [101,178] and not opt.kurz else [(64 if p else 0,False)]):
            name=f'{t}-{zoom}-'+('tief' if low else 'hoch')
            q=pg.evaluate('arg=>inspektion(arg)',[p,zoom,low])
            e=daten[name]=speichern(ziel,name,q)
            e['sekunde']=t
            print(name,e['aktiv'][:3],e['kante'],[(n['near'],n['id']['pixel'],n['normal']['klar']) for n in e['grenzen']],flush=True)
            (ziel/'messung.json').write_text(json.dumps(daten,indent=1),encoding='utf8')

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('spur',type=Path)
    cli.add_argument('ziel',type=Path)
    cli.add_argument('--quelle',type=Path)
    cli.add_argument('--kurz',action='store_true')
    cli.add_argument('--staende',type=Path)
    cli.add_argument('--zeiten',nargs='+',type=int)
    opt=cli.parse_args()
    if opt.quelle:film.GAME=film.browser.GAME=opt.quelle.resolve()
    film.BRIDGE+=JS
    httpd=film.server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
            pg=chrome.new_page(viewport={'width':1152,'height':648},device_scale_factor=1)
            lauf(pg,'http://127.0.0.1:%d/fehldruck/'%httpd.server_port,opt)
            chrome.close()
    finally:httpd.shutdown()
