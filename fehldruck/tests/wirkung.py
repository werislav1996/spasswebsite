"""Abnahme in Chrome mit Maus und Tastatur, Touch-Emulation und virtuellem Pad.

Der Test steuert Simulationsschritte, Blickrichtung und Anschlag. Auf Touch
erfolgt die Waffenwahl über das Rad, am virtuellen Pad und für drei Waffen
am Desktop über die Platznummer im Spielschritt. Die Menüauswahl am Pad
startet per Mausklick. Schüsse, Fokus, Ausweichen, Montage und Feuerart
verwenden die Eingabeereignisse des jeweiligen Geräts.

Alle vier Durchläufe mit --eingaben desktop touch-hoch touch-quer pad.
"""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler, graphics
from bedienung7 import PAD


PROBE = """
window.probeShot=(()=>{
 const log=[]
 const listen=e=>{
  if(['shot','boom','hostile','kill','gas','embers'].includes(e.type))
   log.push({type:e.type,id:e.id,load:e.load,head:e.head,pellets:e.pellets,pos:e.pos})
  emit(e)
 }
 function frame(n=0,opts={}){
  const before=s.t
  options.low=true
  for(let j=0;j<n;j++){
   previous=eyes(s.p)
   const i=pad.merge(controls.sample(performance.now()+30),s,dt)
   if(i.umbau){if(!montage.open())throw Error('Umbau gesperrt '+s.t);break}
   if(!j&&opts.slot)i.slot=uebung.indexOf(opts.slot)
   if(opts.aim!=null)i.aim=opts.aim
   if(opts.at){
    const [x,y,z]=opts.at
    i.dx=Math.atan2(x-s.p.x,s.p.z-z)-s.p.yaw
    i.dy=Math.atan2(y-eyes(s.p).y,Math.hypot(x-s.p.x,z-s.p.z))-s.p.pitch
   }
   step(s,i,dt,listen)
   if(opts.wait&&s.projectiles.some(q=>q.owner==='guard'))break
   if(s.mode!=='play')throw Error('Unterbrechung '+s.mode)
   if(n>6&&j%4===3)fx.update(s,4*dt,options)
  }
  lag=dt;render(Math.min(.026,s.t-before))
  const g=s.w.slots[s.w.slot]
  return {t:s.t,mode:s.mode,ignite:Number.isFinite(s.w.ignite),paper:!!s.papier,x:s.p.x,z:s.p.z,id:g.id,alt:g.alt,mag:g.mag,loading:!!s.w.reload,load:g.rounds?.[0]||'normal',silent:g.silencer,
   bolts:s.bolts.length,armor:s.p.armor,energy:s.energy,shots:s.stats.shots,guards:s.enemies.map(e=>[e.x,e.z,e.hp,e.state,e.evidence]),
   waves:s.fireWaves?.length||0,zones:s.fireZones?.length||0,incoming:s.projectiles.some(q=>q.owner==='guard'),log}
 }
 // Gemischte Belastung mit den echten Ladungen. Drei Phasen pro Minute
 // und ein freier Schusswinkel auf das Brett an der langen Bahn.
 async function stress(){
  s.trainingDamage=false
  const active=()=>fx.stand()
  const sample=async()=>{
   const times=[]
   for(let j=0;j<42;j++){
    times.push(await new Promise(requestAnimationFrame))
    render(0)
   }
   const data=times.slice(6).map((v,i)=>v-times[i+5]).sort((a,b)=>a-b)
   return [data[17],data[34]].map(n=>+n.toFixed(2))
  }
  const peaks=[],counts=[],before=await sample(),start=s.t
  const effect=e=>fx.event(s,e,options,effect)
  let hot=0,gas=0,front=0
  const event=e=>{
   if(e.type==='shot'){
    if(e.load==='dragon')hot++
    if(e.load==='gas')gas++
    if(e.id==='flamer')front++
   }
   effect(e)
  }
  for(let m=0;m<3;m++){
   const peak=[0,0,0,0],count=[0,0,0,0,0,0]
   for(const [id,load] of [['rotation','dragon'],['gl','gas'],['flamer',null]]){
    for(let i=0;i<2400;i++){
     const g=s.w.slots[s.w.slot]
     if(i===150&&load&&!commitConfig(s.w,config(g),s.t,event,load))throw Error('Ladung '+id)
     const can=i>600&&!s.w.reload&&!s.w.install
     const fire=can&&g.mag>0
     const dx=Math.atan2(15.65-s.p.x,s.p.z-64)-s.p.yaw
     step(s,{slot:i?undefined:uebung.indexOf(id),dx,dy:-.062-s.p.pitch,fire,pressed:fire&&!s.w.held,reload:can&&!g.mag},dt,event)
     if(i%4===3){
      fx.update(s,4*dt,options)
      const parts=active()
      parts.forEach((n,k)=>count[k]=Math.max(count[k],n))
      const v=[s.projectiles.length,s.fireZones?.length||0,s.fireWaves?.length||0,parts.reduce((a,b)=>a+b,0)]
      v.forEach((n,k)=>peak[k]=Math.max(peak[k],n))
     }
    }
   }
   peaks.push(peak);counts.push(count)
  }
  const after=await sample()
  const result={seconds:Math.round(s.t-start),peaks,counts,before,after,hot,gas,front}
  for(let i=0;i<7*120;i++){
   step(s,{},dt,event)
   if(i%4===3)fx.update(s,4*dt,options)
  }
  result.rest=[s.fireZones?.length||0,s.fireWaves?.length||0]
  fx.reset()
  result.reset=active()
  return result
 }
 return {frame,stress,poll:()=>pad.poll(performance.now()),reset:()=>{begin(fresh(null,'combat'));log.length=0;options.low=true}}
})()
resize();menu()
"""


class Site(Handler):
    def do_GET(self):
        if self.path not in ('/fehldruck/main.js','/fehldruck/fx.js'):
            return super().do_GET()
        text=(GAME/self.path.rsplit('/',1)[1]).read_text('utf8')
        if self.path.endswith('/main.js'):
            text=("import {uebung} from './trageplan.js'\nimport {commitConfig} from './weapons.js'\n"
                  "import {config} from './ausruestung.js'\n"+
                  text.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',PROBE))
        else:
            text=text.replace('return {event,update,reset,prepare,statistics};',"""
                const stand=()=>[particles,inkDrops,decals,casings,magazines,traces].map(a=>a.filter(q=>q.life>0).length)
                return {event,update,reset,prepare,stand};""")
        data=text.encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def run(p,url,args,device='desktop'):
    mobile=device.startswith('touch')
    controller=device=='pad'
    if controller:
        p.add_init_script(PAD)
    pick=p.tap if mobile else p.click
    if mobile:
        cdp=p.context.new_cdp_session(p)

    def pad(*buttons,x=0):
        p.evaluate('async o=>{await samplePad(o);probeShot.poll()}',dict(buttons=buttons,frames=0,axes=[x,0,0,0]))

    def edge(button):
        pad(button)
        pad()

    def touch(kind,x=None,y=None):
        points=[] if x is None else [dict(x=x,y=y,id=1)]
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=points))

    def hold(key):
        r=p.locator('[data-key='+key+']').bounding_box()
        assert r,key
        touch('Start',r['x']+r['width']/2,r['y']+r['height']/2)

    def wheel():
        hold('swap')
        p.wait_for_selector('#weaponWheel:visible',timeout=1500)
        touch('End')

    def weapon(name,n,key=None):
        if mobile:
            wheel()
            target=p.locator('[data-weapon='+name+'] text').first
            for _ in range(6):
                if target.count():
                    break
                p.tap('[data-page="1"]')
            r=target.bounding_box()
            assert r,name
            p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
            v=frame(n)
        elif controller or not key:
            v=frame(n,slot=name)
        else:
            p.keyboard.press(key)
            v=frame(n)
        assert v['id']==name,(name,v)
        return v

    def frame(n=0,**opt):
        return p.evaluate('([n,o])=>probeShot.frame(n,o)',[n,opt])

    def picture(name):
        if args.shots:
            args.shots.mkdir(exist_ok=True,parents=True)
            suffix='' if device=='desktop' else '-'+device
            p.screenshot(path=args.shots/f'wirkung-{name}{suffix}.jpg',quality=90)

    def select(**params):
        if mobile:
            wheel()
            p.tap('#umbauen')
        elif controller:
            pad(12)
            p.wait_for_timeout(400)
            pad(12)
            pad()
        else:
            p.keyboard.press('u')
        assert frame(1)['mode']=='montage'
        p.wait_for_timeout(270)
        frame()
        p.wait_for_selector('#montage.bereit',timeout=3500)
        for part,value in params.items():
            group=f'#montage [data-part="{part}"]'
            choice=f'#montage [data-value="{value}"]'
            if controller:
                for selector,button in [(group,12),(choice,15)]:
                    for _ in range(14):
                        if p.locator(selector+'[aria-pressed=true]').count():
                            break
                        edge(button)
                    else:
                        raise AssertionError(selector)
            else:
                pick(group)
                pick(choice)
            frame()
        if controller:
            edge(0)
        else:
            pick('#montage [data-action="ok"]')
        p.wait_for_timeout(110)

    def trigger(n=1,**opt):
        if mobile:
            hold('fire')
        elif controller:
            pad(7)
        else:
            p.mouse.down()
        try:
            return frame(n,**opt)
        finally:
            if mobile:
                touch('End')
            elif controller:
                pad()
            else:
                p.mouse.up()

    p.goto(url)
    pick('#practice')
    if controller:
        pad()
    p.wait_for_timeout(240)
    p.wait_for_selector('#game:visible')
    start=weapon('bow',450,'3')
    assert start['id']=='bow' and all(q[3]=='patrol' for q in start['guards']),start
    frame(61,at=[15.65,1.42,64],aim=True)
    trigger(1,aim=True)
    normal=frame(240)
    assert normal['bolts']==1 and normal['shots']==1,normal
    select(load='explosive')
    assert frame(310)['load']=='explosive'
    frame(61,at=[20.8,.99,60],aim=True)
    trigger(1,aim=True)
    impact=frame(53)
    assert any(q[4]=='sound' for q in impact['guards']),impact
    assert sum(e['type']=='boom' for e in impact['log'])==1
    picture('bolzen')
    weapon('fern',155,'Shift+Digit5')
    select(muzzle='suppressor')
    assert frame(160)['silent']
    if mobile:
        p.tap('#reserve')
    elif controller:
        edge(15)
    else:
        p.keyboard.press('z')
    incoming=frame(190,wait=True,aim=True)
    assert incoming['incoming'] and incoming['energy']==100,incoming
    if mobile:
        x,y,r=p.evaluate('()=>[innerWidth*.16,innerHeight*.63,document.getElementById("stick").offsetWidth*.34]')
        touch('Start',x,y)
        touch('Move',x+1.1*r,y)
        frame(45)
        touch('End')
    elif controller:
        pad(x=1)
        frame(45)
        pad()
    else:
        p.keyboard.down('d')
        frame(45)
        p.keyboard.up('d')
    ready=frame(72,aim=True)
    assert (ready['x']-incoming['x'])**2+(ready['z']-incoming['z'])**2>.09,(incoming,ready)
    x,z=ready['guards'][0][:2]
    frame(1,aim=True,at=[x-.18,1.7,z])
    trigger(1,aim=True)
    hit=frame(40,aim=True)
    assert hit['armor']==30 and hit['energy']==150,hit
    assert any(e['type']=='kill' and e['head'] and e['id']=='fern' for e in hit['log'])
    picture('fokus')
    print('Gefecht, Holzbolzen, Sprengkontakt, Gehör, gedämpfter Fernsatz, Ausweichen und +50 geprüft.',flush=True)
    target=[15.65,1.36,64]
    weapon('rotation',600)
    for load,pellets in [('normal',9),('slug',1),('dragon',9)]:
        if load!='normal':
            select(load=load)
            assert frame(540)['load']==load
        frame(40,at=target)
        shot=trigger(1)
        actual=[q for q in shot['log'] if q['type']=='shot'][-1]
        assert actual['load']==load and actual['pellets']==pellets,actual
        frame(5)
        if load=='dragon':
            picture('funken')
        frame(80)
    p.evaluate('probeShot.reset()')
    weapon('gl',241)
    select(load='gas')
    frame(420)
    frame(40,at=[15.65,1.95,64])
    trigger()
    gas=frame(120)
    assert gas['zones']==1,gas
    picture('gas')
    flamer=weapon('flamer',610,'Shift+Digit9')
    if mobile:
        p.tap('[data-key=alt]')
    elif controller:
        edge(5)
    else:
        p.keyboard.press('b')
    frame(58,at=target)
    fan=trigger(98)
    assert fan['alt'] and fan['ignite'] and fan['waves']>=3,fan
    assert fan['mag']==flamer['mag']-8*2,fan
    picture('faecher')
    release=frame(3)
    assert not release['ignite'] and 0<release['waves']<=7,release
    assert frame(78)['waves']==0
    if device=='desktop':
        p.keyboard.press('z')
        assert frame(8)['energy']==100
        focused=trigger(90)
        assert focused['waves'] and focused['mag']==release['mag']-6,focused
        p.keyboard.press('o')
        sheet=frame(4)
        assert sheet['paper'] and not sheet['ignite'] and not sheet['waves'],sheet
        p.keyboard.press('o')
        leave=frame(20)
        assert not leave['paper'] and not leave['ignite'] and not leave['waves'],leave
    print('Schrot, Slug und Dragon’s Breath am selben Ziel, Gaszone und Flammenfächer geprüft.',flush=True)
    if args.dauer and device=='desktop':
        p.evaluate('probeShot.reset()')
        frame(310)
        result=p.evaluate('probeShot.stress()')
        print('Gemischtes Gefecht, niedrige Effekte, Median und P95 in ms',result,flush=True)
        assert result['seconds']==180 and min(result[k] for k in ['hot','gas','front'])>0
        assert not any(result['rest']+result['reset'])
        assert all(v[1]<=14 and v[2]<=7 and v[3]<=481 for v in result['peaks'])


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--shots',type=Path)
    parser.add_argument('--dauer',action='store_true')
    parser.add_argument('--eingaben',nargs='+',choices=['desktop','touch-hoch','touch-quer','pad'],default=['desktop'])
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        graphics(browser)
        try:
            for device in args.eingaben:
                print('Prüfe',device,flush=True)
                mobile=device.startswith('touch')
                w,h={'touch-hoch':(390,844),'touch-quer':(844,390)}.get(device,(1280,720))
                p=browser.new_page(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile)
                errors=[]
                p.on('pageerror',lambda error:errors.append(str(error)))
                p.set_default_timeout(9000)
                try:
                    run(p,f'http://127.0.0.1:{host.server_port}/fehldruck/',args,device)
                    assert not errors,errors
                finally:
                    if errors:
                        print(errors)
                    p.close()
        finally:
            browser.close()
            host.shutdown()
