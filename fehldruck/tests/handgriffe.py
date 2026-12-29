"""Kurze, stumme Spielszenen im Schiessstand aus regulären Weltschritten.

Ohne --film werden die Eingaben durchgespielt und die mechanischen Ereignisse
sowie die Munitionsübergaben geprüft. --film erwartet den Pfad zu ffmpeg.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from subprocess import Popen, PIPE
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import Handler,GAME

START="""
 window.satzprobe={
  neu(){
   begin(fresh(null,true))
   this.log=[];this.cost=[]
  },
  oeffnen(){
   if(!montage.open())throw Error('Gesperrt '+s.mode+' '+s.t)
   render(0)
  },
  teil([key,val]){
   document.querySelector('#montage [data-part="'+key+'"]').click()
   const el=document.querySelector('#montage [data-value="'+val+'"]')
   if(!el||el.disabled)throw Error('Kein Beschlag '+key)
   el.click();render(0)
  },
  ansehen(){render(0)},
  uebernehmen(){montage.command('ok',true)},
  zustand(){return {gun:s.w.slots[s.w.slot],aim:s.w.aim,mode:s.mode,variant:s.w.variant}},
  async variante(k){return (await import('./weapons.js')).fitVariant(s.w,k,s)},
  zentrieren(){
   const ziel=s.enemies[0],p=camera.position
   const dx=Math.atan2(ziel.x-p.x,p.z-ziel.z)+camera.rotation.y
   const dy=Math.atan2(1.29-p.y,Math.hypot(ziel.x-p.x,p.z-ziel.z))-camera.rotation.x
   return this.bild({dx,dy,aim:true},1)
  },
  optisch(fov){
   options.fov=fov
   const gl=renderer.getContext(),measure=()=>{
    const row=new Uint8Array(4*4)
    gl.readPixels(Math.floor(gl.drawingBufferWidth/2)-1,Math.floor(gl.drawingBufferHeight/2),2,2,gl.RGBA,gl.UNSIGNED_BYTE,row)
    return [...row]
   }
   const original=arms.render
   let welt
   arms.render=(...args)=>{welt=measure();return original(...args)}
   try{render(0)}finally{arms.render=original}
   const farbe=measure()
   const g=s.w.slots[s.w.slot],body=arms.scene.getObjectByName(g.id+'-R')
   const ort=k=>{
    const o=body.getObjectByName(k)
    if(!o)return null
    for(let p=o;p;p=p.parent)if(!p.visible)return null
    const v=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld).project(arms.camera)
    return [v.x,v.y]
   }
   const ziel=s.enemies[0],p=new THREE.Vector3(ziel.x,1.29,ziel.z).project(camera)
   const visible=[]
   body.traverseVisible(o=>{if(['Visierglas','Fernrohr','Klapprahmen'].includes(o.name))visible.push(o.name)})
   const okular=arms.scene.getObjectByName('Okular')
   return {kimme:ort('Kimme'),korn:ort('Korn'),maske:okular.visible,absehen:okular.material.uniforms.kind.value,frei:welt.every((v,i)=>v===farbe[i]),
    optic:g.optic,visible,aim:s.w.aim,ziel:[p.x,p.y],wand:s.w.near,fov:camera.fov}
  },
  bestaetigen(){
   montage.command('ok',true)
   if(!s.w.install)throw Error('Griff fehlt')
  },
  bild(opts,n=6){
   const start=performance.now(),{id,dx=0,dy=0,tap,...input}=opts
   const slot=id?uebung.indexOf(id):undefined
   if(slot===-1)throw Error('Unbekannte Waffe')
   const tell=e=>{
    if(['kill','shot','explosion','impact','mechanic','case','signalHit'].includes(e.type))this.log.push([e.type,e.id,e.action,e.hand,+s.t.toFixed(3)])
    emit(e)
   }
   for(let j=0;j<n;j++){
    previous=eyes(s.p)
    step(s,{...input,slot:j?undefined:slot,dx:dx/n,dy:dy/n,pressed:!!tap&&!j,reload:!!input.reload&&!j,alt:!!input.alt&&!j},dt,tell)
    if(s.mode!=='play')throw Error('Abbruch '+s.mode)
   }
   lag=dt;render(n*dt)
   const g=s.w.slots[s.w.slot]
   this.cost.push(performance.now()-start)
   return {id:g.id,loaded:g.mag,left:g.left,pair:g.akimbo,tool:g.optic,silent:g.silencer,
    shots:s.stats.shots,spent:g.spent,magazine:g.magazine,support:g.support,grip:g.grip,chambers:g.chambers,
    tubes:g.tubes,spin:g.spin,hot:g.hot,temp:g.temp,seek:g.seek,chamber:g.chamber,zoom:g.zoom,flight:s.projectiles.map(p=>p.item),loading:!!s.w.reload,
    sec:s.t,hp:s.enemies[0].hp,ko:s.stats.ko,kills:s.stats.kills,kontakte:(s.draht53??[]).map(q=>q.id)}
  }
 }
"""

class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        js=(GAME/'main.js').read_text('utf-8')
        assert js.count('resize();menu()')==1
        js=js.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',START+'\n resize();menu()')
        data=("import {uebung} from './trageplan.js'\n"+js).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def clips(p,args):
    destination=args.ordner
    def run(k):
        nonlocal encoder
        p.evaluate('satzprobe.neu()')
        assert p.evaluate("satzprobe.bild({},300).id")=='pistol'
        if args.film:
            destination.mkdir(parents=True,exist_ok=True)
            encoder=Popen([str(args.film),'-hide_banner','-loglevel','error','-f','image2pipe',
                '-framerate','20','-c:v','mjpeg','-i','pipe:0','-c:v','libvpx','-threads','3',
                '-b:v','1090k','-y',str(destination/f'{k}.webm')],stdin=PIPE)
        frames=0
        last=None
        flight=set()
        def bild(count=1,**input):
            nonlocal frames,last
            for frame in range(count):
                last=p.evaluate('o=>satzprobe.bild(o)',input)
                flight.update(last['flight'])
                if encoder:encoder.stdin.write(p.screenshot(type='jpeg',quality=89))
                if frame==0:
                    for key in ['tap','id','reload','alt']:input.pop(key,None)
                frames+=1
            return last
        def kopf():
            target=destination/f'{k}.jpg'
            if args.film:p.screenshot(path=target,type='jpeg',quality=92)
        def konfig(**params):
            nonlocal frames
            def stand(n):
                nonlocal frames
                for _ in range(n if encoder else 1):
                    p.evaluate('satzprobe.ansehen()')
                    if encoder:
                        encoder.stdin.write(p.screenshot(type='jpeg',quality=89))
                        frames+=1
            p.evaluate('satzprobe.oeffnen()')
            stand(7)
            for key,val in params.items():
                p.evaluate('a=>satzprobe.teil(a)',[key,val])
                stand(8)
            p.evaluate('satzprobe.bestaetigen()')

        # Der erste Posten im Schiessstand steht zehn Meter vor dem Tor.
        # Die Drehung richtet den Blick aus der Startposition auf den Posten.
        bild(8,dx=-.03643,dy=-.0062)
        if k=='magazin':
            bild(15,id='mp5')
            bild(20,tap=True,fire=True)
            assert bild(7)['loaded']==17,last
            konfig(magazine='long',support='vertical',grip='rush')
            bild(21)
            assert last['support']=='vertical' and last['magazine']=='long' and last['loaded']==17,last
            bild(14,reload=True)
            kopf()
            assert bild(23)['loaded']==40,last
            bild(14,tap=True,fire=True)
            bild(9)
            assert 30<=last['loaded']<40,last
        elif k=='eagle':
            bild(16,id='eagle')
            konfig(magazine='long',grip='rubber',akimbo=True)
            bild(20)
            assert last['loaded']==7 and last['left']==9 and last['pair'],last
            bild(9,tap=True)
            bild(3,tap=True)
            kopf()
            bild(6)
            for _ in range(4):bild(7,tap=True)
            assert last['loaded']==4 and last['left']==6,last
            bild(64,reload=True)
            assert last['loaded']==last['left']==9 and not last['loading'],last
            bild(9)
        elif k=='sechser':
            bild(18,id='sechser')
            for j in range(4):
                bild(17,tap=True,dx=.006 if j==2 else 0)
                assert last['loaded']==5-j,last
            assert last['chambers'].count('spent')==4
            bild(18,reload=True)
            assert last['loaded']==3,last
            bild(7)
            kopf()
            bild(6)
            assert last['loaded']==4,last
            bild(36)
            assert last['loaded']==6 and last['chambers']==['live']*6 and not last['loading'],last
        elif k=='rotation':
            bild(17,id='rotation')
            konfig(fireMode='auto',magazine='long',support='angled')
            bild(22)
            assert last['loaded']==12 and last['magazine']=='long',last
            bild(20,reload=True)
            kopf()
            bild(37)
            assert last['loaded']==20 and not last['loading'],last
            bild(22,tap=True,fire=True)
            bild(11)
            konfig(magazine='box')
            bild(25)
            assert last['magazine']=='box' and last['loaded']==8,last
            bild(31,fire=True,tap=True)
            assert last['loaded']==0,last
            bild(56,reload=True)
            assert last['loaded']==8 and not last['loading'],last
        elif k=='offen':
            bild(18,id='m82')
            bild(21,aim=True)
            konfig(optic='iron')
            bild(14)
            assert last['tool']=='iron'
            bild(20,aim=True)
            kopf()
            bild(10,aim=True,tap=True)
            bild(12)
            bild(54,reload=True)
            assert not last['loading'] and last['tool']=='iron' and last['loaded']==5,last
            bild(17,aim=True)
        elif k=='wechsel':
            bild(13,id='mp5')
            bild(4,tap=True,fire=True)
            assert 0<bild(6)['loaded']<30
            bild(10,reload=True)
            kopf()
            assert bild(21)['loaded']==30
            bild(48,tap=True,fire=True)
            assert last['loaded']==0,last
            bild(43,reload=True)
            assert last['loaded']==30 and not last['loading'],last
        elif k=='paar':
            bild(14,id='mp5')
            konfig(optic='holo',muzzle='suppressor',laser='on',fireMode='single')
            bild(14)
            bild(13,aim=True)
            assert last['tool']=='holo' and last['silent']
            bild(10,aim=True,tap=True)
            bild(9)
            konfig(akimbo=True)
            bild(11)
            assert last['left']==0
            bild(9)
            assert last['left']==30 and last['pair']
            kopf()
            for _ in range(5):bild(5,tap=True)
            assert last['left']==28 and last['loaded']==26,last
            bild(55,reload=True)
            assert last['left']==last['loaded']==30,last
            konfig(akimbo=False)
            bild(18)
            assert last['left']==30 and not last['pair']
            bild(15,aim=True)
        elif k=='signal':
            bild(13,id='taser')
            bild(6,aim=True)
            bild(3,aim=True,tap=True)
            kopf()
            # Die Kartusche stellt Kontakt her. Erst der Folgeimpuls (B)
            # setzt den ersten Posten ausser Gefecht.
            bild(8)
            assert last['kontakte']==[0] and not last['ko'] and not last['kills'],last
            bild(3,alt=True)
            assert last['ko']==1 and not last['kills'],last
            assert not last['kontakte'] and last['shots']==1,last
            bild(26,reload=True)
            bild(15,id='flare',dx=.014)
            bild(5,alt=True)
            bild(20,tap=True)
            bild(36,reload=True)
            assert {'taser','flare'}<=flight,flight
        elif k=='werfer':
            bild(15,id='gl')
            bild(5,aim=True)
            bild(4,tap=True,aim=True)
            kopf()
            bild(20)
            bild(44,reload=True)
            bild(17,id='rocket',dx=.021)
            bild(8,aim=True)
            bild(4,tap=True,aim=True)
            bild(17)
            bild(61,reload=True)
            assert {'gl','rocket'}<=flight,flight
        elif k=='schwer':
            bild(22,id='quad')
            for count in range(3,0,-1):
                bild(7,tap=True)
                assert last['loaded']==count and sum(last['tubes'])==count,last
            bild(68,reload=True)
            assert last['loaded']==4 and all(last['tubes']) and not last['loading'],last
            bild(5,alt=True)
            assert last['seek'],last
            bild(22,id='gatling')
            bild(13,alt=True)
            assert last['loaded']==120 and last['spin']==1,last
            bild(20,fire=True)
            assert last['loaded']==100 and last['temp']>.31,last
            bild(6,alt=True)
            assert last['loaded']==100 and last['spin']<1,last
            bild(86,reload=True)
            assert not last['loading'] and last['loaded']==120,last
        elif k=='gewehre':
            for id in ['uzi','sg550','akm','m82']:
                bild(14,id=id)
                if id=='m82':kopf()
                bild(12,aim=True)
                bild(4,aim=True,tap=True,fire=id!='m82')
                bild(12)
                bild(56 if id=='m82' else 38,reload=True)
                assert not last['loading'] and last['id']==id,last
        if encoder:
            encoder.stdin.close()
            assert encoder.wait()==0
            encoder=None
        log=p.evaluate("satzprobe.log.filter(r=>r[0]==='shot')")
        if k=='eagle':assert [v[3] for v in log]==['R','L','R','L','R','L'],log
        if k=='paar':assert [v[3] for v in log][-5:]==['R','L','R','L','R'],log
        costs=sorted(p.evaluate('satzprobe.cost').copy()[3:])
        ms=[round(costs[int((len(costs)-1)*q)],2) for q in (.5,.95)]
        print(k,frames/20,'s',len(log),'Schüsse',flight,'CPU ms Median/P95',ms,last,flush=True)
    encoder=None
    try:
        regular=['wechsel','paar','signal','werfer','gewehre','schwer']
        neu=['magazin','eagle','sechser','rotation','offen']
        for key in args.nur or (neu if args.arsenal else regular):
            assert key in regular+neu,key
            run(key)
    finally:
        if encoder:
            encoder.stdin.close()
            encoder.wait()

if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--film',type=Path)
    cli.add_argument('--arsenal',action='store_true',help='Neue Magazine, Auflagen, Trommeln und offene M82')
    cli.add_argument('--ordner',type=Path)
    cli.add_argument('--nur',nargs='+')
    cli.add_argument('--format',choices=['desktop','hoch','quer'],default='desktop')
    args=cli.parse_args()
    if args.ordner is None:args.ordner=GAME/'previews'/('arsenal' if args.arsenal else 'umbau')/'technik'
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            width,height={'desktop':(928,522),'hoch':(390,844),'quer':(844,390)}[args.format]
            p=b.new_page(viewport=dict(width=width,height=height),has_touch=args.format!='desktop',is_mobile=args.format!='desktop')
            p.set_default_timeout(30000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            p.on('requestfailed',lambda q:errors.append((q.url,q.failure)))
            p.add_init_script("window.addEventListener('error',e=>window.startFehler=e.message)")
            p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/')
            p.wait_for_function("document.querySelector('#practice')?.offsetWidth || !document.querySelector('#fail').hidden || window.startFehler")
            assert not errors,errors
            p.click('#practice');p.wait_for_selector('#game:visible')
            clips(p,args)
            assert not errors,errors
        finally:
            b.close()
            server.shutdown()
