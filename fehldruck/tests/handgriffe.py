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
   if(s.mode!=='play'||s.t)begin(fresh(null,true))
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
  bestaetigen(){
   montage.command('ok',true)
   if(!s.w.install)throw Error('Griff fehlt')
  },
  bild(opts,n=6){
   const start=performance.now(),{id,dx=0,dy=0,tap,...input}=opts
   const slot=id?uebung.indexOf(id):undefined
   if(slot===-1)throw Error('Unbekannte Waffe')
   const tell=e=>{
    if(['kill','shot','explosion','impact','mechanic','case'].includes(e.type))this.log.push([e.type,e.id,e.action,e.hand,+s.t.toFixed(3)])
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
    shots:s.stats.shots,spent:g.spent,flight:s.projectiles.map(p=>p.item),loading:!!s.w.reload,
    sec:s.t,hp:s.enemies[0].hp,ko:s.stats.ko,kills:s.stats.kills}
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
        if k=='wechsel':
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
            konfig(optic='holo',silencer=True,laser='on',fireMode='single')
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
            bild(11)
            assert last['ko']==1 and not last['kills'],last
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
        if k=='paar':assert [v[3] for v in log][-5:]==['R','L','R','L','R'],log
        costs=sorted(p.evaluate('satzprobe.cost').copy()[3:])
        ms=[round(costs[int((len(costs)-1)*q)],2) for q in (.5,.95)]
        print(k,frames/20,'s',len(log),'Schüsse',flight,'CPU ms Median/P95',ms,last,flush=True)
    encoder=None
    try:
        for key in args.nur:run(key)
    finally:
        if encoder:
            encoder.stdin.close()
            encoder.wait()

if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--film',type=Path)
    cli.add_argument('--ordner',type=Path,default=GAME/'previews/umbau/technik')
    cli.add_argument('--nur',nargs='+',default=['wechsel','paar','signal','werfer','gewehre'])
    cli.add_argument('--format',choices=['desktop','hoch','quer'],default='desktop')
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            width,height={'desktop':(928,522),'hoch':(390,844),'quer':(844,390)}[args.format]
            p=b.new_page(viewport=dict(width=width,height=height),has_touch=args.format!='desktop',is_mobile=args.format!='desktop')
            p.set_default_timeout(30000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/')
            p.click('#practice');p.wait_for_selector('#game:visible')
            clips(p,args)
            assert not errors,errors
        finally:
            b.close()
            server.shutdown()
