"""Isolated WebGL smoke checks. Run with Chrome and Python Playwright."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import json
import subprocess

ROOT = Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=ROOT,**kwargs)
    def log_message(self,*args): pass
    def handle(self):
        try: super().handle()
        except ConnectionError: pass

errors=[]
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'

def watch(page):
    page.set_default_timeout(35000)
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda m:errors.append(m.text[:350]) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)

def button(p,name):
    return p.locator(f'[data-do="{name}"]:visible').first

def check_faces(p, offline=False):
    p.wait_for_selector('#boot',state='hidden')
    result=p.evaluate("""offline => {
      const stage=MT.runtime.stage, names=['Martin','Ted','Diana','Lara']
      const heads=names.map(name=>stage.scene.getObjectByName('Portrait '+name))
      if(heads.some(o=>!o)) throw Error('missing garden face')
      for(const [i,o] of heads.entries()){
        const tex=o.material.map
        if(!MT.faces.owns(tex) || tex.name!==names[i] || !tex.image.naturalWidth ||
           tex.image.src.startsWith('data:')!==offline) throw Error('portrait source '+names[i])
        if(o.geometry.attributes.portraitWeights.count<1000) throw Error('missing sculpt')
      }
      const prev=stage.talk
      for(const speaker of [...names,null]){
        stage.talk=speaker
        stage.draw(1.1,0)
        const talking=heads.filter(o=>o.userData.expression.y>0).map(o=>o.material.map.name)
        if(talking.join()!==(speaker||'')) throw Error('speaker '+speaker+' '+talking)
      }
      stage.talk=prev
      return heads.map(o=>o.material.map.uuid)
    }""",offline)
    assert len(set(result))==4

def check_ted(p,touch=False):
    # Keep the head still during real pointer input, even with slow software WebGL.
    xy=p.evaluate("""() => {
      const s=MT.runtime.stage, actor=s.tedActor
      const face=actor.head.getObjectByName('Portrait Ted').userData
      actor.animate(1)
      const daylight=face.mood.w
      actor.animate(1,{alert:true})
      if(!(face.mood.w>daylight && face.mood.w<=1)) throw Error('alert pupils')
      for(const pack of [true,false]){
        for(const idle of [0,7.2,17]){
          actor.animate(1,{idle},pack)
          if(!actor.tail.geometry.attributes.position.array.every(Number.isFinite)) throw Error('tail')
          if((face.expression.x>.95)!==(idle>0)) throw Error('idle eyes')
        }
      }
      s.draw=()=>Object.getPrototypeOf(s).draw.call(s,1,0)
      s.draw()
      const pt=s.tedHit.center.clone().project(s.camera)
      return [(1+pt.x)*innerWidth/2,(1-pt.y)*innerHeight/2]
    }""")
    def reaction():
        assert p.evaluate("""() => {
          const s=MT.runtime.stage, heart=s.scene.getObjectByName('Kraulherz')
          const draw=Object.getPrototypeOf(s).draw.bind(s)
          draw(1,.46)
          const loved=heart.visible && s.scene.getObjectByName('Portrait Ted').userData.expression.x>.95
          draw(1,2)
          return loved && !heart.visible && MT.runtime.mode==='menu' && !MT.runtime.slots.some(Boolean)
        }""")
    try:
        if touch: p.touchscreen.tap(*xy)
        else:
            p.mouse.move(110,90)
            assert p.evaluate("""() => {
              const s=MT.runtime.stage
              Object.getPrototypeOf(s).draw.call(s,1,.45)
              return s.scene.getObjectByName('Portrait Ted').userData.expression.z<-.25
            }""")
            p.mouse.click(*xy)
        reaction()
        if not touch:
            p.keyboard.press('k')
            reaction()
    finally:
        p.evaluate('delete MT.runtime.stage.draw')
    print('Ted idle, tail, greeting and petting OK',flush=True)

def check_hub_and_reentry(p):
    report=p.evaluate("""() => {
      const collect=()=>{
        const names=[]
        s.scene.traverse(o=>{if(o.userData.expression) names.push(o.material.map.name)})
        return names.sort().join()
      }
      const all='Diana,Lara,Martin,Ted'
      if(collect()!==all) throw Error('hub roles')
      for(const name of ['Lara','Diana']){
        s.talk=name
        s.draw(.53,0)
        for(const id of all.split(',')){
          const jaw=s.scene.getObjectByName('Portrait '+id).userData.expression.y
          if((jaw>0)!==(name===id)) throw Error('hub dialogue '+id)
        }
      }
      s.talk=null
      const maps=all.split(',').map(n=>s.scene.getObjectByName('Portrait '+n).material.map)
      const memory=[]
      for(let i=0;i<=10;i++){
        a.enter(1)
        if(collect()!=='Martin,Ted') throw Error('Bauer Rüedi or cat inherited a portrait')
        s.draw(1,0)
        a.enter(0)
        s.draw(1,0)
        if(collect()!==all || maps.some(tex=>s.scene.getObjectByName('Portrait '+tex.name).material.map!==tex))
          throw Error('changed portrait cache')
        const {textures,geometries}=s.renderer.info.memory
        memory.push([textures,geometries])
      }
      return memory
    }""")
    assert all(sample==report[0] for sample in report),report
    print('Garden, hub, speaker changes, 10 world round trips, textures and geometries',report[0],flush=True)

def start(p,touch=False):
    p.wait_for_selector('#boot',state='hidden')
    for cmd in ['new','slot0','read','skip']:
        if touch: button(p,cmd).tap()
        else: button(p,cmd).click()
        if cmd=='read':
            p.wait_for_function("document.getElementById('talkTed')?.dataset.drawn==='1'")
            assert p.evaluate("MT.runtime.stage.talk==='Ted'")
    p.wait_for_function("MT.runtime.mode==='play'")
    p.evaluate('window.a=MT.runtime.game;window.s=MT.runtime.stage')
    p.wait_for_function("document.getElementById('littleTed')?.dataset.drawn==='1'")
    assert p.evaluate("""() => {
      const face=s.scene.getObjectByName('Portrait Ted')
      s.sparkle('fish')
      s.draw(1,.01)
      const joy=face.userData.mood.x>.5 && face.userData.expression.y>0
      s.draw(1,.6)
      return joy && face.material===s.tedClose.head.getObjectByName('Portrait Ted').material
    }""")
    assert p.evaluate('a.id===0 && s.renderer.getContext() instanceof WebGL2RenderingContext')

def desktop(p):
    watch(p)
    p.goto(base + '#spiele')
    card=p.locator('.projects [data-category="abenteuer"][data-game="martin-und-ted"]')
    assert card.count()==1
    card.locator('a').click()
    check_faces(p)
    check_ted(p)
    start(p)
    check_hub_and_reentry(p)
    ev=p.evaluate
    key=p.keyboard.press
    p.keyboard.down('w')
    p.wait_for_function('a.p.z<13')
    p.keyboard.up('w')
    key('Space')
    p.wait_for_function('a.p.y>.1')
    p.wait_for_function('a.p.ground')
    p.mouse.wheel(0,330)
    p.wait_for_function('s.range>8')
    key('Tab')
    for i in range(8):
        button(p,'page'+str(i)).click()
        assert p.locator('.pages article').count()==2
    button(p,'page5').click()
    button(p,'quality').click()
    button(p,'music').click()
    button(p,'resume').click()
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='portal'&&q.n===1))")
    key('e')
    p.wait_for_function('a.id===1')
    key('Space')
    p.wait_for_function('a.p.y>.1')
    key('Space')
    assert ev('a.p.jumps===2')
    p.wait_for_function('a.p.ground')
    key('j')
    p.wait_for_function('!!a.flying')
    ev("Object.assign(a.p,a.map.items.find(q=>q.type==='relic'))")
    p.wait_for_function('a.record.relic0')
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='npc'))")
    key('e')
    p.wait_for_function("MT.runtime.mode==='talk'")
    assert ev("a.record.can0")
    key('Enter')
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='mini'))")
    key('e')
    p.wait_for_selector('#arcade')
    key('Escape')
    key('Escape')
    button(p,'home').click()
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    button(p,'continue').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("window.a=MT.runtime.game;window.s=MT.runtime.stage; a.record.can0 && a.record.relic0 && a.id===1")
    # Synthetic record for render/sizing coverage only. The simulation test earns every reward.
    stats=ev("""() => {
      const rows=[], pupils=[]
      for(let k=1;k<=8;k++){
        for(let j=0;j<10;j++)a.save.records[k]['can'+j]=true;
        a.enter(k);s.draw(1,.05);
        const cast=[]
        s.scene.traverse(o=>{if(o.userData.expression)cast.push(o.material.map.name)})
        if(cast.sort().join()!=='Martin,Ted') throw Error('cast in world '+k)
        pupils[k]=s.scene.getObjectByName('Portrait Ted').userData.mood.w
        const info=s.renderer.info;
        rows.push([k,info.render.calls,info.render.triangles,info.memory.textures,info.memory.geometries]);
      }
      const daylight=Math.max(...[1,2,3,4,6,7].map(i=>pupils[i]))
      if(!(Math.min(pupils[5],pupils[8])>daylight)) throw Error('night pupils '+pupils)
      a.enter(7);s.draw(1,.05)
      if(!(s.scene.getObjectByName('Portrait Ted').userData.mood.w<=daylight)) throw Error('return to daylight')
      return rows
    }""")
    print('World, calls, triangles, textures, geometries',stats,flush=True)
    assert max(x[3] for x in stats)<55
    assert max(x[4] for x in stats)<30
    # The first action must already be on disk when the next page opens.
    ev("""() => {
      delete a.record.can2;
      a.enter(7);
      window.station=n=>a.map.spots.find(q=>q.type==='switch'&&q.n===n);
      Object.assign(a.p,MT.point(station(1).x,station(1).z))
    }""")
    key('t')
    key('t')
    key('e')
    assert ev("""() => {
      const r=JSON.parse(localStorage.getItem('tedland.v1.slot0')).records[7]
      return r.shiftMartin && !r.shiftTed && !r.can2
    }""")
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    button(p,'continue').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("""() => {
      window.a=MT.runtime.game; window.s=MT.runtime.stage;
      window.station=n=>a.map.spots.find(q=>q.type==='switch'&&q.n===n);
      return a.id===7 && a.switches===1 && MT.lightOn(a,1) && !MT.lightOn(a,0)
    }""")
    key('Tab')
    button(p,'page7').click()
    entry=p.locator('.entry').first.inner_text()
    assert '✓ Martins Hebel' in entry and '○ Teds Scanner' in entry,entry
    button(p,'resume').click()
    key('t')
    ev("Object.assign(a.p,MT.point(station(0).x,station(0).z))")
    key('e')
    assert ev("a.record.shiftTed && !a.record.can2 && a.switches===2")
    ev("Object.assign(a.p,MT.point(station(2).x,station(2).z))")
    key('e')
    assert ev("a.follow && !a.record.can2")
    p.wait_for_function("MT.distance(a.martin,station(2))<2",timeout=25000)
    before=ev("MT.total(a.save,'can')")
    key('e')
    p.wait_for_function("a.record.can2 && !a.ted")
    key('e')
    assert ev("MT.total(a.save,'can')")==before+1
    assert ev("JSON.parse(localStorage.getItem('tedland.v1.slot0')).records[7].shiftMeet===2")
    print('Factory shift, first task on disk, album, reunion and one reward OK',flush=True)
    ev("""() => {
      for(let i=1;i<=8;i++){
        a.enter(i,'house');s.draw(1,.05)
        a.enter(i,'vault');s.draw(1,.05)
        if(!(s.scene.getObjectByName('Portrait Ted').userData.mood.w>0.5)) throw Error('vault pupils '+i)
        a.enter(i,'arena');a.boss=MT.startBoss(a)
        for(let j=0;j<80;j++)a.tick(.01)
        s.draw(1,.05)
      }
      a.enter(2)
    }""")
    for i in [2,4]:
        ev(f"a.enter({i});Object.assign(a.p,a.map.spots.find(q=>q.type==='inside'))")
        key('e')
        p.wait_for_function("!!a.map.room && a.map.rings.length===3")
        if i==2:
            p.keyboard.down('Space')
            p.wait_for_function('a.p.y>3')
            p.keyboard.up('Space')
        ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='outside'))")
        key('e')
        p.wait_for_function('!a.map.room')
    # Interact at the real wall with a held E. Banter must not take focus.
    ev("a.enter(3);Object.assign(a.p,MT.point(a.map.stops[3].x,a.map.stops[3].z))")
    p.keyboard.down('e')
    p.wait_for_function("a.p.y>=5.9 && a.record.can8")
    p.keyboard.up('e')
    ev("a.enter(3); Object.assign(a.p,a.map.spots.find(q=>q.type==='ride'))")
    key('e')
    p.wait_for_function("!!a.ride && a.p.y>3")
    key('e')
    assert ev("!a.ride")
    ev("a.enter(1);Object.assign(a.p,a.map.spots.find(q=>q.type==='photo'))")
    key('e')
    p.wait_for_function("a.record.photo?.startsWith('data:image/')")
    assert ev("a.record.photo.length>1500")
    ev("""a.enter(7); window.pad={axes:[1,0,1,0],buttons:Array.from({length:16},()=>({pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})""")
    p.wait_for_function('a.p.x>.3 && Math.abs(s.yaw)>.05')
    ev("pad.axes.fill(0);pad.buttons[0].pressed=true")
    p.wait_for_function("a.p.y>.16")
    ev("pad.buttons[0].pressed=false")
    p.wait_for_function("a.p.ground")
    ev("pad.buttons[6].pressed=true")
    p.wait_for_function("a.p.duck")
    ev("window.pad=null")
    p.wait_for_function("!a.p.duck")
    key('t')
    assert ev("!!a.p.cat")
    assert ev("""() => {
      const martin=s.live.children.find(o=>o.userData.cast==='Martin')
      const point=()=>[a.p.x,a.p.y,a.p.z].join()
      const prev=point()
      s.draw(1,.25)
      return prev===point() && martin.position.distanceTo(s.tedActor.root.position)>.8
    }""")
    key('g')
    p.wait_for_function('!a.ted')
    ev("Object.assign(a.p,a.map.water[0])")
    p.wait_for_function('a.p.swim')
    key('Escape')
    button(p,'hub').click()
    ev("Object.assign(a.p,a.map.spots.find(q=>q.type==='diana'))")
    key('e')
    button(p,'skip').click()
    assert ev('a.save.ending')
    button(p,'home').click()
    button(p,'saves').click()
    button(p,'delete0').click()
    button(p,'saves').click()
    assert ev('!!MT.runtime.slots[0]')
    button(p,'delete0').click()
    button(p,'remove0').click()
    assert ev('!MT.runtime.slots[0]')
    # Load a genuinely completed record from the movement/physics run and
    # check the real storage key and catalogue of arcade games after reload.
    route=subprocess.check_output(['node','tests/martin-und-ted.test.cjs','--save'],cwd=ROOT,encoding='utf8')
    completed=json.loads(route.splitlines()[-1])
    ev("s=>localStorage.setItem('tedland.v1.slot0',JSON.stringify(s))",completed)
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    button(p,'continue').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("window.a=MT.runtime.game; MT.percent(a.save)===100 && MT.total(a.save,'fish')===800")
    key('Tab')
    button(p,'page6').click()
    assert p.locator('canvas[data-actor]').count()==24
    button(p,'page7').click()
    assert p.locator('.entry').count()==8
    button(p,'page4').click()
    for i in range(12):
        button(p,'mini'+str(i)).click()
        p.wait_for_function("document.getElementById('timer').textContent.length>0")
        assert ev("MT.runtime.mode==='mini' && MT.runtime.mini.id==="+str(i))
        key('Escape')
    assert ev("MT.runtime.mode==='album' && MT.total(a.save,'can')===104")
    print('Desktop, dialogs, saves, worlds, team, water, finale OK',flush=True)
    # Store a v1-shaped copy, a malformed slot and the completed v2 record together.
    ev("""s=>{
      s.version=1;s.world=1;
      for(const r of s.records)for(const k of ['can10','can11','can12','portrait0','portrait1','portrait2','heart0','pack0','post0','secret2','seal'])delete r[k]
      localStorage.setItem('tedland.v1.slot1',JSON.stringify(s))
      localStorage.setItem('tedland.v1.slot2','invalid json')
    }""",completed)
    p.reload()
    p.wait_for_selector('#boot',state='hidden')
    assert ev("MT.found(MT.runtime.slots[1])===960 && MT.runtime.slots[2]===null")
    assert ev("JSON.parse(localStorage.getItem('tedland.v1.slot1.before2')).version===1")
    assert ev("localStorage.getItem('tedland.v1.slot2.before2')==='invalid json'")
    button(p,'saves').click()
    button(p,'slot1').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("JSON.parse(localStorage.getItem('tedland.v1.slot1')).version===2")
    key('Tab')
    button(p,'home').click()
    button(p,'new').click()
    button(p,'slot2').click()
    button(p,'skip').click()
    p.wait_for_function("MT.runtime.mode==='play'")
    assert ev("MT.runtime.slots.map(s=>MT.found(s)).join(',')==='1032,960,0'")
    ev("""Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw new Error('quota')}})""")
    ev("MT.runtime.game.enter(1)")
    assert p.locator('#storage').is_visible()
    print('All slots, v1 backup, invalid JSON and write failure OK',flush=True)

def mobile(p):
    watch(p)
    p.goto(base+'martin-und-ted/index.html')
    check_faces(p)
    check_ted(p,True)
    start(p,True)
    p.locator('[data-key="jump"]').tap()
    p.wait_for_function('a.p.y>.1')
    p.wait_for_function('a.p.ground')
    cdp=p.context.new_cdp_session(p)
    def touch(event,points):
        cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    r=p.locator('#stick').bounding_box()
    x,y=r['x']+r['width']/2,r['y']+r['height']/2
    touch('touchStart',[(x,y),(205,400)])
    touch('touchMove',[(x,y-42),(284,408)])
    p.wait_for_function('a.p.z<14 && Math.abs(s.yaw)>.2')
    touch('touchEnd',[])
    p.locator('[data-key="next"]').tap()
    assert p.evaluate('a.special===4')
    p.locator('[data-key="ted"]').tap()
    assert p.evaluate('a.radar>0')
    p.evaluate("Object.assign(a.p,a.map.spots.find(q=>q.type==='portal' && q.n===1))")
    p.locator('[data-key="use"]').tap()
    p.wait_for_function("a.id===1")
    p.locator('[data-key="attack"]').tap()
    p.wait_for_function("a.p.spin>0")
    button(p,'map').tap()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.set_viewport_size(dict(width=844,height=390))
    button(p,'resume').tap()
    button(p,'pause').tap()
    assert p.evaluate("MT.runtime.mode==='album' && document.documentElement.scrollWidth<=innerWidth")
    print('Phone portrait, multitouch, landscape OK',flush=True)

def compare_ted(p, viewer):
    watch(p)
    p.goto(viewer.as_uri()+'#ted')
    p.wait_for_selector('[data-pose=pet]:enabled')
    assert p.locator('#name').inner_text()=='Ted'
    for pose in ['pet','food','wash','sleep']:
        item=p.locator('[data-pose='+pose+']')
        item.click()
        assert item.get_attribute('aria-pressed')=='true'
        assert p.locator('[data-pose][aria-pressed=true]').count()==1
    p.locator('#prior').click()
    assert p.locator('#tedActions').is_hidden()
    p.locator('#now').click()
    assert p.locator('#tedActions').is_visible()
    assert p.locator('#warning').is_hidden()
    p.locator('nav button').first.click()
    assert p.locator('#tedActions').is_hidden()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Ted viewer, poses and model switch OK',flush=True)

try:
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport=dict(width=1100,height=650))
        desktop(page)
        page.close()
        phone=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
        mobile(phone)
        phone.close()
        file_page=browser.new_page(viewport=dict(width=940,height=600))
        watch(file_page)
        file_page.goto((ROOT/'martin-und-ted/index.html').as_uri())
        check_faces(file_page,True)
        print('Offline portraits OK',flush=True)
        file_page.close()
        viewer = ROOT/'planung/martin-und-ted/index.html'
        if viewer.is_file():
            compare_ted(browser.new_page(viewport=dict(width=390,height=844)), viewer)
        else:
            print('Optional local model viewer absent, comparison skipped.', flush=True)
        browser.close()
    assert not errors,errors
finally:
    server.shutdown()
    if errors: print(errors[:6])
