"""Lokale Wiederholung der aufgezeichneten Eingaben mit 120 Hz Simulation.
Nur --kamera verwendet eine zusätzliche Diagnoseansicht nach dem Spielbild.
--versuch erzeugt statt der Spur ab --von die angegebenen Testeingaben.
"""
import argparse
import base64
import gzip
import importlib
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

film=importlib.import_module('swiss-luftfilm')

MESSUNG="""
 const {bugAchse:achseVorn}=await import('./swiss-pave-waffen.js')
 const protokoll=[],belege=[],T3=globalThis.THREE
 let startprobe=0,grenze=0,spitze='',ordner=[],szenen=[],ausserhalb
 const pose=new T3.Vector3()
 const geprueft=()=>{
  if(!ordner.length){
   for(const name of [' links',' rechts']){
    const mg=scene.getObjectByName('Bug-MG'+name),pod=scene.getObjectByName('Behälter'+name)
    ordner.push({mg,pod,rohr:mg.getObjectByName('Sechs Läufe'),licht:mg.getObjectByName('Mündungsfeuer'),
     koepfe:pod.children.filter(q=>q.name.startsWith('Ladung ')),blitz:pod.getObjectByName('Mündungsfeuer')})
   }
   scene.traverse(o=>{if(o.name?.startsWith('Pave · '))szenen.push(o)})
  }
  return ordner
 }
 function bestand(){
  const {active,loops,miniguns,raketen,ready,state,dropped,highWater}=audio.stats()
  return {draw:renderer.info.render.calls,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,
   heap:performance.memory?.usedJSHeapSize,fx:fx.statistics(),audio:{active,loops,miniguns,raketen,ready,state,dropped,highWater},
   bild:Object.fromEntries(szenen.map(o=>[o.name.slice(7),o.count]))}
 }
 function eingabe(art,k){
  if(!art)return spur[index]
  const v=fahrzeug(s),b=v.pave.bug
  const a=art==='dauer'?0:60,n=k-a,feuer=n>=0
  const hoch=art==='fern',wasser=art==='last'||hoch
  const wechsel=art==='anlauf'
  const alt=wasser?[48,180]:wechsel?[87,224]:[]
  const h=alt.some(t=>n>=t&&n<t+85)
  const soll=hoch?.115:art==='last'?-.052:-.315
  return {dx:Math.max(-.018,Math.min(.018,(wasser?.185:.07)-b.yaw)),
   dy:Math.max(-.015,Math.min(.015,soll-b.pitch)),fire:feuer&&(wechsel?n<90||n>=120&&n<1150:n<720),
   alt:alt.includes(n),altHeld:h}
 }
 function ereignisProbe(e){
  if(e.pave||e.type==='boom'||e.type==='impact')
   protokoll.push([index,e.type,e.pave,e.schuss,e.seite,e.kammer,e.pos||e.origin,e.wasser,e.mat,e.fahrzeug,e.teil,e.ziel])
  ereignis(e)
 }
 function datum(v){
  const a=v.pave,fl=s.sw.ride.flug
  const mg=a.miniguns?.map(({spin,winkel,heat,blitz,hot})=>[spin,winkel,heat,blitz,hot])
  const modell=geprueft().map(({mg,rohr,licht,koepfe,blitz},i)=>{
   const n=i?1:-1
   const abstand=(obj,achse)=>obj.getWorldPosition(pose).distanceTo(achse.start)
   const fehler=abstand(licht,achseVorn(s,v,n))
   let max=0
   if(a.waffenVersion===4)for(let j=0;j<4;j++)
     max=Math.max(max,abstand(koepfe[j],achseVorn(s,v,n,true,j)))
   return [rohr?.rotation.z??null,licht.visible,+fehler.toFixed(9),+max.toFixed(9),
    koepfe.filter(o=>o.visible).length,blitz.visible,blitz.visible&&a.zuendung?
    abstand(blitz,achseVorn(s,v,n,true,a.zuendung.kammer)):null]
  })
  return {index,t:a.zeit,mg,modell,blick:[s.p.yaw,s.p.pitch],kammern:a.raketen.slice(),reserve:a.reserve,
    laden:a.laden?.rest,lock:a.lock?.id,modus:a.modus,schuss:s.sw.ride.schuss,aktiv:fl.length,...bestand(),
    raketen:fl.filter(x=>x.pave==='rakete').map(x=>[x.nr,x.x,x.y,x.z,x.ziel,x.bahn?.length]),
    spuren:window.fahnen?.()}
 }
 function aussenbild(v,kamera){
  const q=new T3.Quaternion().setFromEuler(new T3.Euler(v.lafette.nicken,-v.yaw,v.bank,'YXZ'))
  const welt=x=>new T3.Vector3(...x).applyQuaternion(q).add(new T3.Vector3(v.x,v.y,v.z))
  ausserhalb??=camera.clone()
  const a=ausserhalb
  a.position.copy(welt(kamera[0]));a.lookAt(welt(kamera[1]));a.fov=kamera[2]
  a.updateProjectionMatrix();a.updateMatrixWorld()
  renderer.render(scene,a)
  ctx.drawImage(renderer.domElement,0,0,ziel.width,ziel.height)
  return ziel.toDataURL('image/jpeg',.91).split(',')[1]
 }
 window.bugprobe=([bis,video,aktion,kamera,lesen,anfang])=>{
  let vor=s.t
  const zeit=performance.now()
  while(index<bis&&index<spur.length&&s.mode==='play'){
   const i=eingabe(aktion,index-startprobe)
   index++
   step(s,i,dt,ereignisProbe)
   if(lesen&&s.sw.ride.flug.length>grenze){
    grenze=s.sw.ride.flug.length
    spitze=JSON.stringify(s)
   }
   if(anfang&&index%120===0&&index<bis){audio.update(s,.1);render(.1);vor=s.t}
  }
  const dd=Math.min(.1,s.t-vor)
  audio.update(s,dd);render(dd)
  if(lesen)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  const end=performance.now(),v=fahrzeug(s)
  if(anfang){startprobe=index;protokoll.length=0}
  const mess=datum(v)
  mess.ms=end-zeit
  belege.push(mess)
  return {frame:video?(kamera?aussenbild(v,kamera):bild()):null,mess}
 }
 window.auswertung=()=>({protokoll,belege})
 window.neueProbe=()=>{belege.length=protokoll.length=ordner.length=szenen.length=0;grenze=0;spitze=''}
 window.punkte=()=>spitze
 window.nullen=()=>{step(s,{},dt,ereignis);render(dt)}
 window.messStart=async (ton)=>{
  if(ton)await audio.unlock()
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return {browser:navigator.userAgent,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    breite:gl.drawingBufferWidth,hoehe:gl.drawingBufferHeight}
 }
 window.echtzeit=async()=>{
  const n=spur.length,werte=[],ab=240
  const alt=controls.sample
  // Der reguläre animate-Takt und die automatische Auflösung bleiben
  // unberührt. Nur die abgefragten Eingaben kommen aus dem Testlauf.
  geprueft()
  for(let j=0;j<20;j++){
   await new Promise(resolve=>requestAnimationFrame(resolve))
   render(0)
  }
  controls.sample=()=>{const i=index++-ab;return i>=0&&i<n?spur[i]:{}}
  let zeit=performance.now()
  last=zeit
  await new Promise((resolve,reject)=>{
   function protokollieren(t){
    if(s.mode!=='play')return reject(Error('Wiedergabe beendet '+s.mode))
    const i=index-ab
    werte.push({i,ms:t-zeit,...bestand(),aktiv:s.sw.ride.flug.length,schuss:s.sw.ride.schuss,
      gesamt:s.sw.bildzeit,breite:gl.drawingBufferWidth,hoehe:gl.drawingBufferHeight})
    zeit=t
    if(i>=n+1080)return resolve()
    requestAnimationFrame(protokollieren)
   }
   requestAnimationFrame(animate)
   requestAnimationFrame(protokollieren)
  })
  controls.sample=alt
  return {vorlauf:ab,dauer:n,werte}
 }
 window.neuLaden=dauer=>{
  const stand=standLesen(spitze)
  if(!stand)throw Error('Gesicherter Höchststand ungültig')
  begin(stand);previous=null
  const nr=s.sw.ride.schuss
  render(0)
  const sofort={...bestand(),flug:s.sw.ride.flug.length,nr,schweife:window.fahnen?.().length}
  for(let j=0;j<dauer*120;j++){
   step(s,{},dt,ereignis)
   if(j%6===5){audio.update(s,.05);render(.05)}
  }
  return {sofort,danach:{...bestand(),flug:s.sw.ride.flug.length,nr:s.sw.ride.schuss,schweife:window.fahnen?.().length}}
 }
"""

AUSSEN={
    'vorne':[[0,.91,-8.96],[0,1.19,-3.31],31],
    'links':[[-3.28,1.67,-5.88],[-1.25,1.15,-3.82],19],
    'rechts':[[3.25,1.84,-5.67],[1.25,1.15,-3.81],20],
    'pod':[[4.19,1.54,-5.63],[2.22,1.17,-2.06],22],
    'salve':[[4.55,2.92,-7.94],[0,1.17,-3.79],45],
}

def lauf(pg,url,opt):
    if url and not opt.spiel:
        def spurprobe(r):
            # Nur lesen. Keine zusätzlichen Objekte oder Diagnosevariablen im Spiel.
            js=(film.GAME/'swiss-pave-bild.js').read_text(encoding='utf8')
            marker=' return {event,update(s,options){'
            assert js.count(marker)==1
            js=js.replace(marker,""" window.fahnen=()=>[...bahnen].map(([nr,b])=>[nr,b.punkte[0].toArray(),
               b.punkte[b.n-1].toArray(),b.t])
"""+marker)
            r.fulfill(content_type='text/javascript',body=js)
        pg.route('**/swiss-pave-bild.js',spurprobe)
    if url:flugdauer=film.laden(pg,url,opt.spur)
    else:
        pg.evaluate('neueProbe()')
        pg.evaluate('s=>spurStart(s)',Path(str(opt.spur)+'-start.json').read_text(encoding='utf8'))
        with gzip.open(str(opt.spur)+'.json.gz','rt',encoding='utf8') as f:teil=json.load(f)
        pg.evaluate('t=>spurMehr(t)',teil)
        flugdauer=len(teil)
    ordner=opt.ziel
    ordner.mkdir(parents=True,exist_ok=True)
    fps=opt.fps
    assert 120%fps==0
    raster=120//fps
    a,b=round(opt.von*120),round(opt.bis*120)
    assert b<=flugdauer and a<b,(a,b,flugdauer)
    kamera=AUSSEN.get(opt.kamera)
    basis=pg.evaluate('n=>messStart(n)',opt.messung or opt.echtzeit)
    if opt.echtzeit:
        ergebnis=dict(pg.evaluate('echtzeit()'),basis=basis)
        (ordner/'echtzeit.json').write_text(json.dumps(ergebnis),encoding='utf8')
        assert ergebnis['werte'][-1]['schuss']>ergebnis['werte'][0]['schuss']
        print('Echtzeit',basis,len(ergebnis['werte']),flush=True)
        return
    basis.update(fps=fps,kamera=opt.kamera or 'Spielkamera',versuch=opt.versuch or 'Spur')
    # Einen echten neutralen Eingabetakt nach begin zulassen. Beim Laden
    # bereits gehaltene Abzüge sind bis zur ersten Freigabe absichtlich gesperrt.
    if opt.neutral or opt.versuch=='dauer':pg.evaluate('nullen()')
    start=pg.evaluate('q=>bugprobe(q)',[a,False,None,None,False,True])
    print('Ansatz',start['mess']['t'],start['mess']['blick'],basis,flush=True)
    video=None if opt.messung else film.encoder(ordner/'Ablauf.webm',fps)
    try:
        for j,i in enumerate(range(a+raster,b+1,raster)):
            q=pg.evaluate('q=>bugprobe(q)',[i,not opt.messung,opt.versuch,kamera,opt.messung,False])
            m=q['mess']
            assert m['index']==i,(m['index'],i)
            if video:
                data=base64.b64decode(q['frame'])
                video.stdin.write(data)
                if j%max(1,fps//4)==0:(ordner/('%07.2f.jpg'%(i/120))).write_bytes(data)
            if j%fps==0:print(i/120,m['aktiv'],m['schuss'],m['kammern'],flush=True)
    finally:
        if video:
            video.stdin.close()
            assert video.wait()==0
        ergebnis=dict(pg.evaluate('auswertung()'),basis=basis)
        (ordner/'messung.json').write_text(json.dumps(ergebnis),encoding='utf8')
    if opt.messung:
        (ordner/'maximum.json').write_text(pg.evaluate('punkte()'),encoding='utf8')
        if opt.neustarts:
            cdp=pg.context.new_cdp_session(pg)
            neu=[]
            for _ in range(opt.neustarts):
                cdp.send('HeapProfiler.collectGarbage')
                neu.append(pg.evaluate('neuLaden(8)'))
                vor,nach=neu[-1]['sofort'],neu[-1]['danach']
                assert vor['nr']==nach['nr'] and not nach['flug'] and not nach['schweife']
                assert not any(nach['bild'].values()) and not nach['audio']['miniguns'] and not nach['audio']['raketen']
                cdp.send('HeapProfiler.collectGarbage')
                neu[-1]['speicher']=cdp.send('Runtime.getHeapUsage')
                (ordner/'neustart.json').write_text(json.dumps(neu),encoding='utf8')
    for m in ergebnis['belege']:
        if not m.get('mg'):continue
        for j,modell in enumerate(m['modell']):
            winkel,licht,abweichung,pod,ladung,blitz,start=modell
            assert winkel==m['mg'][j][1] and licht==(m['mg'][j][3]>0)
            assert max(abweichung,pod,start or 0)<1e-6,(m['t'],j,modell)
            assert ladung==m['kammern'][j]
        for nr,x,y,z,*_ in m['raketen']:
            spur=next((q for q in m['spuren'] if q[0]==nr),None)
            if spur:assert spur[1]==[x,y,z]
        if m['spuren']:
            assert len({sp[0] for sp in m['spuren']})==len(m['spuren'])
    marken=Path(str(opt.spur)+'-marken.json')
    if marken.exists() and not opt.versuch and not a and b==flugdauer:
        soll=json.loads(marken.read_text(encoding='utf8'))
        if 'starts' in soll:
            schuesse=[e for e in ergebnis['protokoll'] if e[2]=='rakete']
            assert [[e[0]-1,e[3],e[4],e[11]] for e in schuesse if e[1]=='shot']==soll['starts']
            assert [[e[0]-1,e[3],bool(e[7])] for e in schuesse if e[1]=='boom']==[
                [j,nr,wasser] for j,nr,ziel,wasser,*_ in soll['treffer']]
        elif soll and all(n.isdigit() for n in soll):
            mg=[e for e in ergebnis['protokoll'] if e[2]=='bugmg']
            assert len(mg)==2*len(soll)
            for i,art,_,nr,seite,_,punkt,wasser,*_ in mg:
                q=soll[str(nr)]
                assert seite==q['seite'] and i-1==q['bei' if art=='shot' else 'treffer']
                if art=='impact':assert wasser==q['wasser']
                wahr=q['ursprung' if art=='shot' else 'pos']
                assert max(abs(punkt[k]-wahr[k]) for k in 'xyz')<1e-5
    if opt.versuch=='dauer' and b-a>=720:
        for seite,erster in [(-1,21),(1,24)]:
            schuss=[e[0]-a for e in ergebnis['protokoll'] if e[1]=='shot' and e[2]=='bugmg' and e[4]==seite]
            assert schuss[0]==erster and sum(k<=360 for k in schuss)==57
            assert sum(k<=720 for k in schuss)==107,(seite,schuss)
            assert all(j-i==6 for i,j in zip(schuss,schuss[1:]))
    if opt.versuch=='anlauf':
        schuesse=[e for e in ergebnis['protokoll'] if e[1]=='shot' and e[2]=='bugmg']
        assert all(e[0]!=f[0] for e,f in zip(schuesse,schuesse[1:])), 'Beide Seiten haben gleichzeitig gefeuert'
    print('Geprüft',len(ergebnis['belege']),'Bilder',flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('spur',type=Path)
    p.add_argument('ziel',type=Path)
    p.add_argument('--spiel',type=Path)
    p.add_argument('--serie',type=Path,help='Liste lokaler Ausschnitte für denselben Spielstandtyp')
    p.add_argument('--fps',type=int,default=60)
    p.add_argument('--von',type=float,default=120)
    p.add_argument('--bis',type=float,default=125)
    p.add_argument('--kamera',choices=AUSSEN)
    p.add_argument('--versuch',choices=['dauer','anlauf','last','fern'])
    p.add_argument('--messung',action='store_true')
    p.add_argument('--neutral',action='store_true')
    p.add_argument('--echtzeit',action='store_true')
    p.add_argument('--neustarts',type=int,default=0)
    opt=p.parse_args()
    if opt.spiel:film.GAME=film.browser.GAME=opt.spiel.resolve()
    film.BRIDGE+='\n'+MESSUNG
    httpd=film.server()
    try:
        with sync_playwright() as pw:
            chrome=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11',
                  '--enable-precise-memory-info','--autoplay-policy=no-user-gesture-required'])
            pg=chrome.new_page(viewport={'width':1152,'height':648},device_scale_factor=1)
            url='http://127.0.0.1:%d/fehldruck/'%httpd.server_port
            if opt.serie:
                for fall in json.loads(opt.serie.read_text(encoding='utf8')):
                    q=argparse.Namespace(**vars(opt))
                    name=fall.pop('name')
                    q.ziel=opt.ziel/name
                    q.spur=opt.spur/fall.pop('spur')
                    vars(q).update(fall)
                    print(name,flush=True)
                    lauf(pg,url,q)
                    url=None
            else:lauf(pg,url,opt)
            chrome.close()
    finally:
        httpd.shutdown()
