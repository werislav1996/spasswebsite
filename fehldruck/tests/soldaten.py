"""Vergleich gleicher Kameras im Spiel. Der Testserver allein setzt die Kamera
für die Ansichten um die Figuren. --vorher liest einen zweiten Spielordner.
--dauer misst drei Minuten in normalen requestAnimationFrame-Aufrufen.
"""
from argparse import ArgumentParser
from base64 import b64decode
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import browser

PROBE = """
window.inspektion={
 start(hof){
  begin(hof?fresh(null,'combat'):fresh())
  s.t=2
  if(!hof){s.stage=5;s.flags.swap=true;s.bossAt=1}
  options.gore='off';options.strip='full';options.low=false
  render(0)
 },
 position([index,angle,distance,height,fov,pose]){
  const e=s.enemies[index],r=actors.rigs[index]
  if(pose==='duck')Object.assign(e,{x:15,y:0,z:41.82,yaw:Math.PI})
  const dir=e.yaw+angle,sc=e.kind==='boss'?1.145:1
  if(pose==='combat'||pose==='duck'||pose==='hit')e.state='combat'
  e.duck=pose==='duck'?.23:0
  if(pose==='blitz')e.flashUntil=s.t+.52
  if(pose==='hit'){
   probeInjure(s,e,33,{x:e.x+.24*Math.cos(e.yaw),y:e.y+1.39,z:e.z+.24*Math.sin(e.yaw)},'pistol',emit,{direct:true})
   s.t+=.072
  }
  if(pose==='helmflug'){
   // Die Nahaufnahme soll den Hals auch nach der Reaktion im Bild behalten.
   e.hp=140
   probeInjure(s,e,42,{x:e.x,y:e.y+1.69,z:e.z},'m82',emit,{owner:'player',direct:true})
   Object.assign(s.p,{x:e.x,z:e.z+2})
   for(let i=0;i<22;i++){s.t+=dt;probeWeaponStep(s,e,dt,emit)}
  }
  if(pose==='ohneHelm')for(let i=0;i<276;i++){s.t+=dt;probeWeaponStep(s,e,dt,emit)}
  options.low=pose==='low'
  camera.position.set(e.x+Math.sin(dir)*distance,e.y+height*sc+.062,e.z-Math.cos(dir)*distance)
  camera.lookAt(e.x,e.y+height*sc,e.z)
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  actors.update(s,0,{...options,camera,viewHeight:renderer.domElement.height})
  if(pose==='helmflug'){
   const h=r.extras.get('Lose Teile · helmet')
   if(!e.helmetOff||r.helm.visible||!h.visible||h.position.length()<.2||
    h.getWorldPosition(new THREE.Vector3()).distanceTo(e.parts.helmet)>.001)throw Error('Helm bleibt auf dem Kopf')
  }
  if(pose==='ohneHelm'&&(r.helm.visible||!r.mimic.face.visible))throw Error('Falscher Restzustand')
  renderer.render(scene,camera)
  if(!r.root.visible)throw Error('Verdecktes Rig '+index)
  return {frame:renderer.domElement.toDataURL('image/jpeg',.92),profile:r.profile,lod:r.lod,role:r.root.name}
 },
 versand(){
  begin(fresh())
  Object.assign(s,{stage:4,checkpoint:4,t:23,vanAt:0,entryAt:10,blindAt:15,salvo:3,plateStep:5,stopAt:17,proofAt:10,plateAt:12,mask:1})
  Object.assign(s.flags,{entry:true,call:true,shot:true,blind:true,warning:true,stopped:true,plate:true,side:true,proof:true})
  Object.assign(s.p,{x:50.94,y:0,z:35.4,yaw:Math.PI,pitch:0})
  s.pose={id:'plate',start:s.t-2.648,duration:2.65}
  for(let i=0;i<370;i++)step(s,{},dt,emit)
  if(!s.flags.swap||s.enemies.at(-1).z<=38)throw Error('Tor oder Korrektor')
  render(0)
 },
 scope(){
  this.start(true)
  const e=s.enemies[1]
  Object.assign(s.p,{x:e.x+.39,z:e.z+7.7,pitch:.006,yaw:-.05})
  s.w.slots[1]=probeGun('fern');s.w.slot=1
  Object.assign(s.w,{ready:0,draw:0,aim:1,optic:1})
  s.w.slots[1].zoom=1
  options.low=true;render(0)
  return [probeZoom(s.w),actors.rigs[1].lod]
 },
 async streifen(){
  this.start(true)
  const e=s.enemies[1],r=actors.rigs[1]
  Object.assign(s.p,{x:e.x,z:e.z+5,pitch:-.05,yaw:0})
  e.state='combat'
  render(0);s.t+=.11
  const profile=r.profile,gun=r.equipped||r.job.id
  probeInjure(s,e,160,{x:e.x,y:e.y+1.68,z:e.z},'rifle',emit,{owner:'player',direct:true})
  for(const delta of [0,.13,.15]){
   s.t+=delta;render(delta);await strip.ready
   if(r.profile!==profile||gun!==(r.equipped||r.job.id))throw Error('Identität verändert')
  }
  return document.querySelectorAll('#strip canvas').length
 }
}
"""

MEASURE = """
let trial
window.startProbe=seconds=>{
 s.trainingDamage=false
 // Automatischer Übungsbetrieb vor der ersten Kiste. Der normale
 // Welt- und Audiotakt läuft während der gesamten Messung weiter.
 const g=renderer.getContext(),dbg=g.getExtension('WEBGL_debug_renderer_info')
 renderer.info.autoReset=false
 trial={start:s.t,until:performance.now()+seconds*1000,started:performance.now(),
  frames:[],mins:[],driver:dbg&&g.getParameter(dbg.UNMASKED_RENDERER_WEBGL),round:-1}
}
function probeInput(i){
 if(!trial||trial.done)return
 const t=s.t-trial.start,round=Math.floor(t/15),g=s.w.slots[s.w.slot]
 const fan=round%2===1
 if(trial.round!==round){
  if(!round)i.slot=probeRack.indexOf('flamer')
  trial.round=round
 }
 const can=g.id==='flamer'&&t%15>1&&!s.w.reload&&s.t>=s.w.ready
 if(can&&!!g.alt!==fan)i.alt=true
 else if(can){
  i.fire=g.mag>=(fan?2:1)&&t%4.1<3.55
  i.reload=g.mag<(fan?2:1)
  i.pressed=i.fire&&!s.w.held
 }
 i.dx=.72*Math.sin(t*1.5)-s.p.yaw
 i.dy=-.194+.13*Math.cos(t*1.1)-s.p.pitch
}
function measureFrame(ms){
 if(!trial||trial.done)return
 const now=performance.now(),m=Math.floor((Math.min(now,trial.until-.01)-trial.started)/60000)
 const stat=trial.mins[m]??={frames:0,front:0,spots:0,voices:0,geometries:0,textures:0,triangles:0,calls:0,beam:0,fan:0}
 const a=renderer.info,r=a.render,g=s.w.slots[s.w.slot]
 stat.frames++;trial.frames.push(ms)
 stat.front=Math.max(stat.front,s.fireWaves?.length||0)
 stat.spots=Math.max(stat.spots,s.fireZones?.length||0)
 stat.geometries=Math.max(stat.geometries,a.memory.geometries)
 stat.textures=Math.max(stat.textures,a.memory.textures)
 stat.triangles=Math.max(stat.triangles,r.triangles)
 stat.calls=Math.max(stat.calls,r.calls)
 if(s.fireWaves?.length)stat[g.alt?'fan':'beam']++
 if(stat.frames%24===1)stat.voices=Math.max(stat.voices,audio.stats().active)
 a.reset()
 if(now>=trial.until){
  const sorted=trial.frames.sort((a,b)=>a-b),n=sorted.length
  const ms=[.5,.95,.99,1].map(q=>+sorted[Math.ceil(q*n)-1].toFixed(2))
  window.bilanz={driver:trial.driver,n,ms,mins:trial.mins,shots:s.stats.shots,
   world:+(s.t-trial.start).toFixed(2),real:+((now-trial.started)/1000).toFixed(2),mode:s.mode}
  trial.done=true
 }
}
"""

def measure(p,seconds):
    p.wait_for_timeout(1200)
    p.evaluate('n=>startProbe(n)',seconds)
    p.wait_for_function('window.bilanz',timeout=(seconds+30)*1000)
    result=p.evaluate('bilanz')
    print(result,flush=True)
    assert result['mode']=='play' and result['n']>seconds and result['real']>=seconds
    assert all(m['front']<=7 and m['spots']<=10 for m in result['mins'])
    assert seconds<3 or result['shots']>0
    if seconds>=60:
        assert result['shots']>seconds
        for m in result['mins'][:seconds//60]:
            assert m['beam'] and m['fan'],m

class Site(browser.Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(browser.GAME/'main.js').read_text('utf8')
        assert src.count('resize();menu()')==1
        if self.server.measure:
            assert src.count('step(s,input,dt,emit)')==1
            src=src.replace('step(s,input,dt,emit)','probeInput(input);step(s,input,dt,emit)')
            src=src.replace('audio.update(s,delta);render(Math.max(0,s.t-worldBefore))','audio.update(s,delta);render(Math.max(0,s.t-worldBefore));measureFrame(elapsedMs)')
            src=src.replace('resize();menu()',MEASURE+'\n resize();menu()')
        else:
            src=src.replace('requestAnimationFrame(animate)','void 0')
            src=src.replace('resize();menu()',PROBE+'\n resize();menu()')
        src="import {weaponStep as probeWeaponStep} from './dienst-sturz.js'\nimport {injure as probeInjure} from './combat.js'\nimport {makeGun as probeGun,zoom as probeZoom} from './weapons.js'\nimport {uebung as probeRack} from './trageplan.js'\n"+src
        data=src.encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)

def ansichten(p,path,before):
    def bild(name,*camera):
        data=p.evaluate('c=>inspektion.position(c)',camera)
        frame=data.pop('frame')
        if path:
            (path/(name+'.jpg')).write_bytes(b64decode(frame.split(',')[1]))
        print(name,data,flush=True)
        return data
    p.evaluate('inspektion.start(true)')
    bild('vorher' if before else 'streife',1,.24,1.42,1.57,29,'combat')
    if not before:
        bild('nachtwache',0,-.24,1.43,1.57,29,'combat')
        bild('sicherung',2,.27,1.43,1.57,29,'combat')
        bild('profil',1,1.48,1.45,1.50,36,'combat')
        bild('ruecken',2,2.9,2.18,1.26,42,'combat')
        bild('deckung',0,.14,4.12,1.394,15,'duck')
        bild('treffer',2,-.93,2.23,1.18,47,'hit')
        bild('blendung',1,-.32,1.43,1.61,27,'blitz')
        p.evaluate('inspektion.start(true)')
        bild('helmflug',1,1.17,2.27,1.72,43,'helmflug')
        bild('ohne-helm',1,-.36,1.58,1.62,30,'ohneHelm')
        p.evaluate('inspektion.start(false)')
        for name,i,a,d,y,f in [('funk',1,.38,1.61,1.46,36),('glas',7,-.42,1.74,1.39,39),
                ('elite',8,-.43,1.84,1.36,41),('schild',17,.57,3.21,1,45),
                ('fuehrung',16,.45,1.95,1.32,45),('jaeger',9,-.52,1.65,1.52,34),
                ('stempler',13,.79,2.58,1.15,47),('brecher',12,.67,2.12,1.23,45),
                ('grenadier',19,-.56,2.1,1.29,44),('setzer',3,.43,2.13,1.33,46)]:
            bild(name,i,a,d,y,f,'combat')
        p.evaluate('inspektion.versand()')
        bild('versand',24,-.94,3.77,1.12,43,'combat')
        bild('kommandant',24,-1.33,1.73,1.59,27,'combat')
    zoom,lod=p.evaluate('inspektion.scope()')
    assert zoom==10 and (before or lod==2),(zoom,lod)
    if path:p.screenshot(path=path/('glas-vorher.jpg' if before else 'zehnfach.jpg'),quality=93)
    if not before:
        count=p.evaluate('inspektion.streifen()')
        assert count==3,count
        if path:p.locator('#strip').screenshot(path=path/'streifen.png')

if __name__=='__main__':
    cli=ArgumentParser()
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--shots',type=Path)
    cli.add_argument('--vorher',type=Path)
    cli.add_argument('--dauer',type=int,nargs='?',const=180)
    args=cli.parse_args()
    if args.vorher:browser.GAME=args.vorher.resolve()
    if args.shots:args.shots.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(browser.GAME.parent))) as server,sync_playwright() as pw:
        server.measure=args.dauer
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            p=b.new_page(viewport=dict(width=1152,height=648))
            errors=[]
            p.set_default_timeout(45000)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(f'http://127.0.0.1:{server.server_port}/fehldruck/')
            p.click('#practice')
            p.wait_for_selector('#game:visible')
            if args.dauer:
                measure(p,args.dauer)
            else:
                ansichten(p,args.shots,bool(args.vorher))
            assert not errors,errors
        finally:
            if errors:print(errors[:3])
            b.close()
            server.shutdown()
