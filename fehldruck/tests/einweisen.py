"""Rufknopf und Beute in Chrome mit echter Tastatur und Touch prüfen.

Für wiederholbare Ansichten setzt die Probe die Standplätze vor dem Tor
und taktet die Simulation selbst. Alle Aktionen laufen durch controls.sample.
Mit --shots ORDNER werden die geprüften Blickwinkel zusätzlich abgelegt.
"""
import argparse
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME


PROBE = """
 const events=[],trusted=[]
 document.addEventListener('keydown',e=>{
   if(e.isTrusted&&e.code==='KeyF')trusted.push('F')
 },true)
 document.addEventListener('pointerdown',e=>{
   if(e.isTrusted&&e.pointerType==='touch'&&e.target.closest('[data-key=use]'))trusted.push('Touch')
 },true)
 const aim=q=>{
   s.p.yaw=face(s.p,q)
   s.p.pitch=Math.atan2(q.y-eyes(s.p).y,dist(s.p,q))
 }
 function start(){
   begin(fresh())
   events.length=trusted.length=0
 }
 function run(n){
   for(let i=0;i<n;i++){
     step(s,controls.sample(Infinity),dt,emit)
     // Die Lebensdauer von Leuchtspuren und Splittern folgt den Bildschritten.
     if(i%6===5&&n-i>6)fx.update(s,.05,options)
     if(s.mode!=='play')throw Error('Modus '+s.mode)
   }
 }
 async function draw(){
   previous=null;lag=dt
   audio.update(s,.04);render(.04);await strip.ready
   return window.yard.status()
 }
 window.yard={
   status(){
     const {x,z,speed}=truck(s),g=s.enemies[0].drop?.gun
     return {x,z,speed,t:s.t,at:s.vanAt,call:!!s.flags.call,brake:!!s.flags.brake,
       focus:focus(s)?.key||null,shots:s.stats.shots,events,trusted,mobile:controls.mobile(),
       prompt:$('prompt').hidden?'':$('prompt').textContent,answer:$('bubble').textContent,
       gun:s.w.slots[s.w.slot].id,reserve:s.w.slots[0].reserve,rest:g?g.mag+g.reserve:0,
       ammo:$('salvage').hidden?'':$('salvage').textContent}
   },
   setup({x,z,t}){
     start()
     run(240)
     if(!stand(s,x,0,z))throw Error('Nicht begehbarer Standplatz')
     Object.assign(s.p,{x,z})
     const button=point(spots.call)
     aim(button)
     if(!visible(s,eyes(s.p),button,.03))throw Error('Vorderseite des Knopfs verdeckt')
     run(Math.round((t-2)*120))
     return draw()
   },
   next(n){run(n);return draw()},
   track(n){
     run(n)
     const v=truck(s)
     aim({x:v.x,y:1.5,z:v.z})
     return draw()
   },
   async hall([name,damaged]){
     start()
     s.t=s.uiTime=14; s.stage=name==='screen'?3:2
     s.flags.call=s.flags.shot=s.flags.entry=s.flags.card=true
     s.vanAt=0
     const ink=name==='ink',b=ink?inkCans[0]:screens[0]
     const observer={x:b.x,y:ink?0:5,z:b.z+(ink?3.26:-2.29)}
     Object.assign(s.p,observer)
     if(!stand(s,s.p.x,s.p.y,s.p.z))throw Error('Kein Standplatz '+name)
     aim(b)
     if(damaged){
       damageShot(s,{id:'pistol',origin:eyes(s.p),pellets:1,yaw:s.p.yaw,pitch:s.p.pitch,spread:0,damage:37,range:30,seed:12},emit)
       if(!s.damage[b.damageId])throw Error('Treffer fehlt '+name)
       s.t=s.uiTime=ink?17:14.35
       if(ink){
         s.p.yaw=-Math.PI/2;s.p.z=b.z+.86
         for(let i=0;i<6;i++){s.p.x=b.x-.05-i*.423;trackInk(s)}
         Object.assign(s.p,observer)
       }
     }
     if(ink)aim({x:b.x-.41,y:.41,z:b.z+.33})
     await draw()
     const sole=scene.getObjectByName('Druckfarbe · Sohlenprofil')
     return [s.damage[b.damageId]?.level||0,sole.parent.visible?sole.count:0]
   },
   ammo(auto){
     start()
     options.autoAmmo=auto
     run(365)
     s.w.slots[1]=s.items.mp;s.items.mp=null;s.w.slot=1
     s.w.slots[0].reserve=55
     const gun=makeGun('pistol')
     gun.mag=7;gun.reserve=4
     const e=s.enemies[0]
     e.disarmed=true;e.disarmedAt=0
     e.drop={x:s.p.x+.21,y:.12,z:s.p.z-1.12,gun}
     aim(e.drop)
     run(2)
     return draw()
   }
 }
 resize();menu()
"""


class Site(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        assert src.count('requestAnimationFrame(animate)')==2
        assert src.count('resize();menu()')==1 and src.count('function emit(e){')==1
        src="""import {truck,face,dist,point,stand,clear as visible} from './space.js'
import {spots,screens,inkCans} from './layout.js'
import {trackInk} from './druckspur.js'
import {shot as damageShot} from './combat.js'
import {focus} from './mission.js'
import {makeGun} from './weapons.js'
"""+src
        src=src.replace('requestAnimationFrame(animate)','void 0')
        src=src.replace('function emit(e){',"""function emit(e){
          if(e.type==='sound')events.push(e.name)
          if(e.type==='say')events.push(e.key)
          if(e.type==='salvage')events.push('+'+e.amount)
        """)
        raw=src.replace('resize();menu()',PROBE).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


def check(page,url,mobile,shots):
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.set_default_timeout(90000)
    page.goto(url)
    page.wait_for_selector('#swissman:visible,#fail:visible')
    assert not errors and page.locator('#swissman').is_visible(),(errors,page.locator('body').inner_text())
    control='Touch' if mobile else 'F'
    button=page.locator('[data-key=use]')
    if mobile:
        page.tap('#sonder');page.tap('#erst');page.tap('#new')
    else:
        page.click('#sonder');page.click('#erst');page.click('#new')
    page.wait_for_selector('#game:visible')

    def action():
        if mobile:
            assert button.is_visible()
            button.tap()
        else:
            page.keyboard.press('f')
        return page.evaluate('yard.next(1)')

    def picture(key):
        if shots:
            page.screenshot(path=shots/(control+'-'+key+'.jpg'),quality=94)

    for name,x,z,t in [('frontal',15,68.58,2.35),('links',13.45,67.5,6.85),('rechts',16.9,67.57,4.45)]:
        ready=page.evaluate('data=>yard.setup(data)',dict(x=x,z=z,t=t))
        assert ready['mobile']==mobile and ready['focus']=='call' and not ready['call'],ready
        assert ready['events'].count('readyVan')==int(t>3.95),ready
        assert ready['x']==22.9 and ready['z']==71.8 and ready['speed']==0,ready
        assert 'Diana' in ready['prompt'] and button.is_visible()==mobile,ready
        picture(name+'-knopf')
        target=button.bounding_box() if mobile else None
        called=action()
        assert called['call'] and called['focus']!='call' and not button.is_visible(),called
        assert called['trusted']==[control] and called['events'].count('van')==1,called
        assert 'Verstanden' in called['answer'],called
        if mobile:
            # Ein zweites Tippen an derselben Stelle darf keinen weiteren Ruf senden.
            page.touchscreen.tap(target['x']+target['width']/2,target['y']+target['height']/2)
        else:
            page.keyboard.press('f')
        receipt=page.evaluate('yard.next(18)')
        assert receipt['at']==called['at'] and receipt['events'].count('callSwitch')==1,receipt
        if name=='frontal':
            picture('bestaetigt')
        moving=page.evaluate('yard.track(216)')
        assert moving['speed']<0 and 46<moving['z']<71.8 and not moving['brake'],moving
        if name=='frontal':
            picture('einfahrt')
        dock=page.evaluate('yard.track(390)')
        assert dock['brake'] and dock['x']==25 and dock['z']==46 and dock['speed']==0,dock
        assert dock['at']==called['at'] and dock['shots']==0,dock
        for cue in ['van','callSwitch']:
            assert dock['events'].count(cue)==1,dock
        assert dock['events'].count('readyVan')==int(t>3.95),dock
        assert not errors,errors
        print(control,name,'Einweisen bei',t,'s, eine Anfahrt bis zur Rampe',flush=True)

    for auto in [False,True]:
        state=page.evaluate('auto=>yard.ammo(auto)',auto)
        if not auto:
            assert state['focus']=='loot' and '+5' in state['prompt'] and state['reserve']==55,state
            picture('munition')
            state=action()
        assert state['gun']=='mp' and state['reserve']==60 and state['rest']==6,state
        assert state['events'].count('lootAmmo')==1 and state['events'].count('+5')==1,state
        assert '+5' in state['ammo'],state
        if not auto:
            picture('uebernommen')
        assert state['trusted']==([] if auto else [control]),state
        more=page.evaluate('yard.next(60)')
        assert more['events'].count('lootAmmo')==1 and more['rest']==6 and more['shots']==0,more
        assert not errors,errors
    for obj in ['screen','ink']:
        for damaged in [False,True]:
            state=page.evaluate('data=>yard.hall(data)',[obj,damaged])
            assert state==[int(damaged),30 if damaged and obj=='ink' else 0],state
            picture(obj+('-danach' if damaged else '-vorher'))
            assert not errors,errors
    print(control,'Teilübernahme bis zur vollen Reserve, automatisch und manuell, MP behalten',flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gpu',action='store_true')
    parser.add_argument('--shots',type=Path)
    args=parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True,exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        try:
            flags=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
            browser=pw.chromium.launch(channel='chrome',args=flags)
            for mobile in [False,True]:
                size=dict(width=844,height=390) if mobile else dict(width=1366,height=768)
                context=browser.new_context(viewport=size,has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
                try:
                    check(context.new_page(),f'http://127.0.0.1:{host.server_port}/fehldruck/',mobile,args.shots)
                finally:
                    context.close()
            browser.close()
        finally:
            host.shutdown()
