"""Repeatable Chrome playthroughs. The RAF driver and replay menu are staged.
Movement, fire, interaction and comparison go through the original DOM handlers.
The separate wall_barrels probe samples the WebGL rig and shots between frames.
Run from the website root with PAIN_SHOTS pointing outside the checkout.
"""
import os
import json
from math import pi
import runpy
import sys
from pathlib import Path
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

common = runpy.run_path(str(Path(__file__).with_name('max-pain.browser.py')))
root, key, errors = (common[k] for k in ('ROOT', 'KEY', 'ERRORS'))
capture = common['capture']
ThreadingHTTPServer.request_queue_size = 64
server = ThreadingHTTPServer(('127.0.0.1', 0), common['Site'])
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/spasswebsite/max-pain/index.html'
driver = """
window.advanceFrames=seconds=>{
  while(seconds>1e-7){
    let dt=Math.min(.10,seconds);
    loop(tick+dt*1000);seconds-=dt;
  }
};
window.state=()=>[mode,game.phase,game.p.x,game.p.z,game.p.hp,game.p.pose,game.p.yaw,game.p.pitch,game.nearest?.clue,game.p.energy,game.sim];
window.routeTo=([item,x,z])=>{
 const m=game.map, p=game.p, field=Pain.navigation(m,p);
 // Probe interactions on a separate object. Neither the player nor objectives are moved.
 const probe=Object.create(game);probe.p={...p};
 let best=Infinity,finish=-1;
 for(let id=0;id<field.next.length;id++){
   if(field.next[id]<0)continue;
   const q=field.point(id);
   if(item!=null){
     if(Pain.dist(q,m.items[item])>5)continue;
     Object.assign(probe.p,q,{y:m.height(q.z)});
     if(probe.nearest!==m.items[item])continue;
   }
   const d=Pain.dist(item!=null?p:{x,z},q);
   if(d<best){best=d;finish=id}
 }
 if(finish<0||item==null&&best>.1) throw Error('No route '+[item,x,z]+' '+state());
 const path=[];
 while(field.next[finish]!==finish){path.unshift(field.point(finish));finish=field.next[finish]}
 path.unshift(field.point(finish));
 return path.filter((q,i)=>i===0||i===path.length-1||
   path[i-1].x!==path[i+1].x&&path[i-1].z!==path[i+1].z);
};
window.run=game;window.view=view;
"""


def boot(browser, chapter, *, touch=False, tempo=None):
    global page, kb, js
    page = browser.new_page(viewport={'width':1120,'height':630}, has_touch=touch, is_mobile=touch)
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    source = (root/'max-pain/main.js').read_text(encoding='utf8')
    if tempo:
        # Replay only a save reached by the real controls. The other variant
        # changes the two dive factors in this browser context alone.
        source = source.replace('    game = g;', '''    game = g;
        window.replaySave=s=>launch(new Pain.Game(s.index,s.difficulty,event,{},s));
        ''')
        code = (root/'max-pain/game.js').read_text(encoding='utf8')
        assert 'dive: [0.16, 0.52, 0]' in code
        if tempo == 'A':
            code = code.replace('dive: [0.16, 0.52, 0]', 'dive: [0.235, 0.62, 0]')
        page.route('**/max-pain/game.js', lambda r:r.fulfill(content_type='application/javascript',body=code))
        page.add_init_script('''window.seedRun=s=>Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
                                seedRun(742);''')
    source = source.replace('requestAnimationFrame(loop);','').replace('    game = g;', '    game = g;'+driver)
    page.route('**/max-pain/main.js',lambda route:route.fulfill(content_type='application/javascript',body=source))
    page.add_init_script("localStorage.setItem('"+key+"',JSON.stringify({slots:[],unlocked:11,options:{quality:.65}}))")
    page.goto(url)
    js, kb = page.evaluate, page.keyboard
    page.locator('#menu button').nth(2).click()
    page.locator('button.file').nth(chapter-1).click()
    page.locator('#replay button').first.click()
    if tempo:js('seedRun(742);void 0')
    page.locator('#content button').first.click()
    page.locator('.controls button').nth(2).click()
    step(.3)
    assert js('run.phase===0 && run.stats.kills===0 && run.enemies.every(e=>e.hp===e.max)')


def step(t):
    js('advanceFrames', t)


def shoot():
    # With pointer lock, click(x,y) would first move the crosshair.
    page.mouse.down()
    page.mouse.up()


def hold(k,t):
    kb.down(k)
    step(t)
    kb.up(k)


def aim(yaw=0,pitch=-.105):
    _,_,_,_,_,_,a,b,*_ = js('state()')
    for d,plus,minus,rate in [(yaw-a,'ArrowRight','ArrowLeft',1.86),(pitch-b,'ArrowUp','ArrowDown',1.32)]:
        if abs(d)>.002:
            hold(plus if d>0 else minus,abs(d)/rate)


def axis(i,goal):
    for _ in range(3):
        st=js('state()')
        d=goal-st[i]
        if abs(d)<.118:return
        k=('d' if d>0 else 'a') if i==2 else ('s' if d>0 else 'w')
        fast=abs(d)>2
        if fast:kb.down('Shift')
        rate=(7 if fast else 4.35)*(.72 if js('run.timeSwitch') else 1)
        hold(k,(abs(d)+(.32 if fast else .11))/rate)
        if fast:kb.up('Shift')
        step(.15)
    assert abs(js('state()')[i]-goal)<.26, (i,goal,js('state()'))


def go(x=None,z=None,item=None):
    aim()
    for q in js('routeTo',[item,x,z]):
        axis(2,q['x'])
        axis(3,q['z'])
    if item is not None:
        if js('run.nearest?.clue')!=item:
            dx,dz=js('i=>[run.map.items[i].x-run.p.x,run.map.items[i].z-run.p.z]',item)
            hold(('d' if dx>0 else 'a') if abs(dx)>abs(dz) else ('s' if dz>0 else 'w'), .088)
            step(.13)
        assert js('run.nearest?.clue')==item, (item,js('state()'))
        kb.press('e')
        step(.1)


def link(a,b):
    kb.press('Tab')
    cards=page.locator('#overlay .pin')
    cards.nth(a).click()
    cards.nth(b).click()
    assert js('run.linked')
    kb.press('Tab')
    step(.1)


def finish(title):
    assert js('run.ending>0 && run.p.hp>0 && run.stats.kills===0'), js('state()')
    print(title,js('[run.elapsed,run.p.hp,run.stats.kills,run.stats.shots,run.active.length,run.enemies.filter(e=>e.hp>0).length]'),flush=True)
    page.close()


def timing(browser):
    """An entire keypress can occur between two successive frames."""
    boot(browser, 1)
    start = js('[run.p.x,run.p.z,run.p.pose,run.stats.dives]')
    before = js('run.sim')
    kb.down('t')
    kb.down('t')  # Auto-repeat
    kb.up('t')
    step(2)
    assert js('[run.p.x,run.p.z,run.p.pose,run.stats.dives]') == start
    elapsed = js('run.sim') - before
    energy = js('run.p.energy')
    assert abs(elapsed - .6) < 1e-8 and abs(energy - 56) < 1e-8
    kb.press('t')
    step(.1)
    assert js('run.scale===1')
    page.close()

    boot(browser, 1)
    kb.down('d')
    step(.08)
    kb.press('t')
    shoot()
    step(.32)
    kb.up('d')
    kb.press('r')
    step(.1)
    assert js('run.p.reload>0 && run.stats.shots===1 && run.timeSwitch')
    step(1.45)
    assert js('run.p.ammo[0][0]===13')
    z, reserve = js('[run.p.z, run.p.energy]')
    kb.down('d')
    kb.press('Space')
    kb.up('d')
    page.mouse.down()
    aim(pi / 2)
    assert js("run.p.pose==='fly' && run.stats.air>0 && run.timeSwitch")
    assert js('run.p.energy') == reserve
    assert abs(js('run.p.z') - z) < .001 and js('run.p.x>3')
    capture(page, 'drehung')
    kb.press('t')
    step(.1)
    assert js("!run.timeSwitch && run.clock==='dive'")
    step(1.1)
    page.mouse.up()
    assert js("run.p.pose==='prone' && run.stats.shots>run.stats.air+1 && run.scale===1")
    kb.press('Space')
    step(.5)
    assert js("run.p.pose==='walk'")
    print('Timing, world seconds and energy', elapsed, energy, 'run, fire, reload, 90°, prone, rise')
    page.close()


def pose_controls(browser, touch=False):
    """Steer a right dive backwards while dragging aim and firing into the room."""
    boot(browser, 1, touch=touch)
    if touch:
        page.set_viewport_size(dict(width=844, height=390))
        cdp = page.context.new_cdp_session(page)

        def center(selector):
            r = page.locator(selector).bounding_box()
            return round(r['x'] + r['width']/2), round(r['y'] + r['height']/2)

        def send(kind, *points):
            cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
                dict(id=i, x=x, y=y) for i, (x, y) in enumerate(points)]))

        x, y = center('#pad')
        u, v = center('[data-act=fire]')
        send('Start', (x, y))
        send('Move', (x+48, y))
        send('Start', (x+48, y), center('[data-act=dive]'))
        send('End')
    else:
        kb.down('d')
        kb.press('Space')
        kb.up('d')
        page.mouse.move(560, 315)
    step(.2)
    z, yaw = js('[run.p.z,run.p.yaw]')
    assert js("run.p.pose==='fly' && run.p.vx>8 && !run.timeSwitch")
    if touch:
        send('Start', (x, y), (u, v))
        send('Move', (x, y+42), (u-48, v-8))
    else:
        kb.down('s')
        page.mouse.down()
        page.mouse.move(460, 299, steps=4)
    step(.55)
    steer, pan, air = js('[run.p.z,run.p.yaw,run.stats.air]')
    assert steer > z+.2 and pan < yaw-.15 and air > 0, (js('state()'), air)
    assert js("run.p.pose==='fly' && run.p.vx>7 && run.p.steerAngle>.1")
    capture(page, 'lenken-'+('touch' if touch else 'maus'))
    step(1.22)
    assert js("run.p.pose==='prone' && run.stats.shots>run.stats.air && run.scale===1"), js('state()')
    assert js("view.renderer.info.render.triangles>100 && !view.renderer.getContext().isContextLost()")
    if touch:
        send('Cancel')
        assert js("!document.querySelector('#touch .down')")
    else:
        kb.up('s')
        page.mouse.up()
    shots = js('run.stats.shots')
    step(.4)
    assert js('run.stats.shots') == shots
    if touch:
        page.locator('[data-act=dive]').tap()
    else:
        kb.press('Space')
    step(.45)
    assert js("run.p.pose==='walk' && run.stats.dives===1")
    print('Stick + Feuerzug' if touch else 'Tastatur + Maus', 'Δz, Δyaw, Flugschüsse, total',
          steer-z, pan-yaw, air, shots, flush=True)
    page.close()


def wall_barrels(browser):
    """Check the actual muzzle and flash with the two barrels straddling the corner."""
    boot(browser, 1)
    kb.down('d')
    kb.press('Space')
    kb.up('d')
    step(220/120)
    hold('ArrowRight', .36)
    # Give Martin the pair only in this isolated profile. Shoot once per side
    # between frames, before the first projectile step can discard the hit.
    samples = js("""()=>{
      const p=run.p, rig=view.rigs[0], vec=()=>new THREE.Vector3();
      const wall=run.map.blocks.find(b=>b.kind==='wall' && Math.abs(b.x-b.w/2-5.82)<.001
        && Math.abs(p.z-b.z)<b.d/2);
      const near=wall.x-wall.w/2;
      if(p.pose!=='prone') throw Error('Expected prone');
      p.gun=1;
      p.ammo[1]=[Pain.guns[1].mag,0];
      return [-1,1].map(side=>{
        const tip=run.muzzle(side);
        run.fire();
        const shot=run.shots.at(-1);
        view.draw(run,0);
        const arm=rig.arms.find(a=>a.s===side), flash=arm.flash.getWorldPosition(vec());
        const gun=arm.muzzle.localToWorld(vec().set(0,0,-.5));
        // The sphere has local radius .5. Its transformed X extent includes
        // the full oblique flare, even when recoil has pulled the hand back.
        const m=arm.flash.matrixWorld.elements, edge=flash.x+.5*Math.hypot(m[0],m[4],m[8]);
        if(p.hand!==side || !arm.flash.visible || !arm.weapon.visible || !(edge<near)
            || gun.x>=near || flash.distanceTo(shot)>1e-6 || flash.distanceTo(tip)>1e-6)
          throw Error('Misaligned barrel '+JSON.stringify({side,near,gun,shot,flash,edge,tip}));
        const result={side,blocked:!!tip.blocked,tip:tip.x,flash:flash.x,edge,gun:gun.x};
        run.bullets(1/120);
        if(tip.blocked && (run.shots.includes(shot) || Math.abs(shot.x-near)>1e-6))
          throw Error('Missing near impact');
        if(tip.blocked) result.impact=shot.x;
        if(!tip.blocked && !run.shots.includes(shot)) throw Error('Free shot lost');
        run.step(.13);
        return result;
      });
    }""")
    assert [s['blocked'] for s in samples] == [False, True], samples
    print('Doppelpistolen an der Wand', samples, flush=True)
    page.close()


def bell(browser):
    # Use the normal keyboard handlers and wait for the runner across a closed door.
    boot(browser,3)
    capture(page,'eingang')
    go(item=0)
    go(-1,-6)
    assert js("run.nearest?.kind === 'serviceBell'"), js('state()')
    aim(-.5, -.14)
    capture(page,'glocke')
    kb.press('e')
    step(3.1)
    assert js('run.enemies[1].flanked && run.enemies[1].x < -1.9 && run.stats.shots===0')
    assert js('!run.map.doors[0].gone && run.p.hp===100 && run.progress.bellAt>=0')
    go(item=4)
    go(3,-12)
    step(.35)
    capture(page,'ablenkung')
    assert js('run.map.doors[0].gone && run.active.length===2')
    print('Glocke, Bon und Pendeltür mit beiden Gegnern',js('state()'),flush=True)
    page.close()


def diner(browser,cold):
    boot(browser,3)
    go(item=0)
    go(item=4)
    go(3,-12)
    step(.4)
    capture(page,'tuer')
    if cold:
        go(6,-17)
        aim(-.01,-.13)
        shoot()
        step(.45)
        if not js('run.map.flankPane.gone'):
            shoot()
            step(.45)
        assert js('run.map.flankPane.gone')
        capture(page,'glasweg')
        go(7,-22)
        go(3,-24)
    else:
        kb.press('t')
        step(.05)
        capture(page,'zeit')
        assert js('run.active.length===2 && !run.map.decoy.gone && run.timeSwitch')
        kb.press('1')
        go(3,-16)
        go(-5,-16)
        assert js('run.map.decoy.gone')
        assert js('run.timeSwitch')
        kb.down('d')
        kb.press('Space')
        kb.up('d')
        x=js('run.p.x')
        step(.23)
        capture(page,'quer')
        # Correct the crosshair using the actual shoulder ray, also in motion.
        for _ in range(3):
            a,b=js("""()=>{let p=run.p, e=view.eyeFor(run,p.yaw,p.pitch),t=run.map.tableFour;
              return [Math.atan2(t.x-e.x,e.z-t.z),Math.atan2(.795-e.y,Math.hypot(e.x-t.x,e.z-t.z))]}""")
            aim(a,b)
        assert js("run.p.pose==='fly'"), js('state()')
        capture(page,'flugziel')
        shoot()
        # With the slower world, let the actual projectile reach the plate.
        for _ in range(27):
            step(1/60)
            if js('run.map.tableFour.tip>0'):break
        capture(page, 'kippen')
        assert js('run.map.tableFour.tip>0 && run.stats.air>0')
        while js("run.p.pose==='fly'"):step(1/120)
        flight=js('run.p.x')-x
        while js("run.p.pose==='slide'"):step(1/120)
        distance=js('run.p.x')-x
        print('Crossing, flight and slide',flight,distance-flight,'total',distance)
        assert 6.5<distance<7.1 and js('run.timeSwitch')
        aim(.38,-.04)
        shoot()
        step(.15)
        capture(page,'deckung')
        assert js("run.p.pose==='prone' && run.stats.shots>=2")
        kb.press('Space')
        step(.65)
        assert js("run.p.pose==='walk' && run.clock==='manual'")
        capture(page, 'aufstehen')
        kb.press('t')
        step(.1)
        assert js('run.scale===1')
    go(item=1)
    link(1,2)
    go(item=2)
    finish('Imbiss '+('Kühlraum' if cold else 'Tisch'))


def hurdle(browser, touch=False):
    """Reach B2 from spawn and dive across the low rail in full view of the guards."""
    boot(browser, 2, touch=touch)
    if touch:
        page.set_viewport_size(dict(width=844,height=390))
    go(item=4)
    go(item=0)
    link(0,1)
    go(-5,-10)
    go(-7,-16)
    go(-9,-16)
    # Look across the lane, then dive left. Aiming stays independent of travel.
    aim(pi/2, -.39)
    start=js('state()')
    rear=js('run.map.blocks.find(b=>b.vault && b.support)')
    distance=start[3]-rear['z']
    assert 2 <= distance <= 2.6 and js('run.active.length>0 && run.stats.kills===0'), start
    if touch:
        pad=page.locator('#pad').bounding_box()
        button=page.locator('[data-act=dive]').bounding_box()
        cdp=page.context.new_cdp_session(page)
        def point(bounds, i, offset=0):
            return dict(id=i,x=bounds['x']+bounds['width']/2+offset,y=bounds['y']+bounds['height']/2)
        def send(kind,*points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=list(points)))
        send('Start',point(pad,1))
        send('Move',point(pad,1,-55))
        send('Start',point(pad,1,-55),point(button,2))
        send('End')
    else:
        kb.down('a')
        kb.press('Space')
        kb.up('a')
    assert js('run.p.vault?.id')==rear['id'],js('state()')
    if touch:
        send('Start', dict(id=1,x=401,y=140))
        send('Move', dict(id=1,x=256,y=140))
        send('End')
        step(.39)
    else:
        hold('ArrowLeft',.39)
    assert js('run.p.yaw<1.05 && run.p.vz<0'),js('state()')
    assert js("run.p.pose==='fly' && run.clock==='dive' && !run.timeSwitch")
    if not touch:
        capture(page,'hecht-absprung')
    # Fire on the approach through the game's normal input handlers.
    if touch:
        page.locator('[data-act=fire]').tap()
    else:
        shoot()
    crossing=distance/js('run.p.vault.speed')/.52
    step(crossing-.39)
    assert js("run.p.vault?.crossed && run.p.vault.amount>.95 && run.stats.air>0"),js('state()')
    assert abs(js('run.p.z')-rear['z'])<.12 and js('run.p.y')>rear['y']+rear['h']
    capture(page,'hecht-touch' if touch else 'hecht-kante')
    for _ in range(90):
        if not js("run.p.pose==='fly'"):
            break
        step(1/60)
    assert js("run.p.pose==='slide' && !run.p.vault && !run.p.steerBlocked"),js('state()')
    step(.088)
    if not touch:
        capture(page,'hecht-landung')
    step(.32)
    assert js("run.p.pose==='prone' && run.p.hp>0 && run.stats.kills===0")
    assert js('run.p.z')<rear['z']-2.5 and abs(js('run.p.x')-start[2])<.1
    print('B2-Hecht', 'Touch' if touch else 'Maus', 'Absprung, Auslauf (m)',distance,rear['z']-js('run.p.z'),flush=True)
    page.close()


def garage(browser,tech):
    boot(browser,2)
    go(item=4)
    go(item=0)
    link(0,1)
    go(-5,-10)
    if tech:
        go(-7,-16)
        go(-9,-16)
        kb.down('w')
        step(.155)
        kb.press('g')
        step(.4)
        capture(page,'sperre')
        step(.44)
        kb.up('w')
        step(.2)
        assert js("run.p.z < -19 && run.p.pose==='walk'"),js('state()')
        go(-8,-23)
    else:
        kb.press('Space')
        step(.64)
        capture(page,'verkehr')
        step(.9)
        kb.press('Space')
        step(.5)
        assert js('run.p.z < -14'),js('state()')
    go(item=1)
    go(6,-32)
    capture(page,'rampe')
    go(item=2)
    finish('Garage '+('Technik' if tech else 'Fahrbahn'))


def metro(browser,express):
    boot(browser,4)
    if express:go(item=4)
    go(item=0)
    if express:link(0,1)
    assert js('run.arriving && !run.map.doors[0].gone')
    step(2.7)
    go(0,-16)
    assert js('!!run.map.carriage.early.gone')==express
    if express:
        aim(1.09)
        capture(page,'express')
        go(4,-16)
        assert not js('run.progress.chased')
        go(4,-21)
        assert js('run.progress.platform && run.progress.chased')
        capture(page,'perron')
    else:
        go(0,-19)
        go(0,-26)
        assert js('run.progress.chased && !run.progress.platform')
        capture(page,'wagen')
    go(item=1)
    go(item=2)
    finish('U-Bahn '+('Perron' if express else 'Wagen'))


def roof(browser,service):
    boot(browser,11)
    go(item=0)
    go(0,-13)
    go(8,-13)
    go(item=4)
    link(0,1)
    go(item=1)
    go(0,-36)
    if service:
        go(-8,-37)
        capture(page,'wartung')
        go(-8,-53)
        go(-2,-54)
    else:
        go(0,-38)
        capture(page,'steg')
        go(0,-50)
        go(2,-54)
    go(item=2)
    assert js('run.progress.waiting>0 && run.progress.waiting<1')
    step(1.05)
    finish('Turm '+('Wartung' if service else 'Steg'))


def compare(browser, tempo, touch):
    """Reach the same diner location with active enemies. Vary the instant of the shot."""
    boot(browser, 3, touch=touch, tempo=tempo)
    if touch:
        page.set_viewport_size(dict(width=844,height=390))
    go(item=0)
    go(item=4)
    go(3,-12)
    step(.4)
    kb.press('t')
    step(.05)
    kb.press('1')
    go(3,-16)
    go(-5,-16)
    assert js('run.map.decoy.gone && run.active.length===2 && run.stats.kills===0')
    save=js('run.snapshot()')
    cdp=page.context.new_cdp_session(page)
    def send(kind,*points):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
    def center(selector):
        r=page.locator(selector).bounding_box()
        return (round(r['x']+r['width']/2),round(r['y']+r['height']/2))

    results=[]
    for i,delay in enumerate([.64,.78,.92,1.07,1.22]):
        if not touch:
            u,v=390,225
            page.mouse.move(u,v)
        js('s=>replaySave(s)',save)
        if touch:
            page.locator('[data-act=slow]').tap()
            x,y=center('#pad')
            send('Start',(x,y))
            send('Move',(x+55,y))
            send('Start',(x+55,y),center('[data-act=dive]'))
            send('End')
        else:
            kb.press('t')
            kb.down('d')
            kb.press('Space')
            kb.up('d')
        assert js("run.timeSwitch && run.p.pose==='fly' && run.p.vx>8"),js('state()')
        step(.21)
        if touch:
            send('Start',(x,y))
            send('Move',(x,y-55))
        else:
            kb.down('w')
        step(.4)
        if touch:send('End')
        else:kb.up('w')
        step(delay-.61)
        # Predict the sight line without moving the camera in the game.
        # Two deliberate drags avoid sub-pixel corrections below touch slop.
        da,db=js("""()=>{const p=run.p,t=run.map.tableFour;
          let a=p.yaw,b=p.pitch;
          for(let k=0;k<18;k++){
            const e=view.eyeFor(run,a,b);
            a=Math.atan2(t.x-e.x,e.z-t.z);
            b=Math.atan2(.795-e.y,Math.hypot(e.x-t.x,e.z-t.z));
          }
          return [a-p.yaw,p.pitch-b]}""")
        if touch:
            # A full right turn starting on the fire button would go off-screen.
            x,y=350+da/.005-20,155+db/.005
            assert 0<x<844 and 0<y<390
            send('Start',(350,155))
            send('Move',(x,y))
            send('End')
            u,v=center('[data-act=fire]')
            send('Start',(u,v))
            send('Move',(u+20,v))
            send('End')
        else:
            page.mouse.down()
            page.mouse.move(u+round(da/.0024),v+round(db/.0024))
            page.mouse.up()
        assert js("""()=>{const p=run.p,t=run.map.tableFour,e=view.eyeFor(run,p.yaw,p.pitch);
            return Math.abs(Math.atan2(t.x-e.x,e.z-t.z)-p.yaw)<.01 &&
              Math.abs(Math.atan2(.795-e.y,Math.hypot(e.x-t.x,e.z-t.z))-p.pitch)<.01}"""),js('state()')
        step(1.98-delay)
        result=js("""()=>{const p=run.p,t=run.map.tableFour;
          return {x:p.x,z:p.z,hp:p.hp,prone:p.pose==='prone',air:run.stats.air,tip:t.tip>0,
            behind:t.tip>0 && Math.abs(p.x-t.x)<t.w/2 && p.z>t.z && p.z-t.z<4}}""")
        result['delay']=delay
        result['damage']=save['state']['p']['hp']-result['hp']
        assert result['prone'] and result['hp']>0 and result['z']<save['state']['p']['z']-.2, result
        results.append(result)
        if i==2:capture(page, 'vergleich-'+tempo+('-touch' if touch else '-maus'))
    print('A/B',tempo,'Touch' if touch else 'Maus',json.dumps(results),flush=True)
    assert sum(bool(r['air']) for r in results)>=4
    assert sum(r['behind'] for r in results)>=4
    # A second, deliberately late departure. No T, no cover and no fire.
    js('s=>replaySave(s)',save)
    step(1.8)
    before=js('run.p.hp')
    kb.down('d')
    kb.press('Space')
    kb.up('d')
    step(2.4)
    print('Exposed',tempo,touch,save['state']['p']['hp'],before,js('run.p.hp'),flush=True)
    assert js('run.p.hp')<save['state']['p']['hp']
    page.close()


if __name__=='__main__':
    with sync_playwright() as api:
        browser=api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        try:
            if 'vergleich' in sys.argv:
                for tempo in ('A','B'):
                    for touch in (False,True):
                        compare(browser,tempo,touch)
            if len(sys.argv) == 1 or '1' in sys.argv[1:]:
                timing(browser)
            if len(sys.argv) == 1 or 'pose' in sys.argv[1:]:
                for touch in (False,True):
                    pose_controls(browser,touch)
                wall_barrels(browser)
            if len(sys.argv) == 1 or 'glocke' in sys.argv[1:]:
                bell(browser)
            if len(sys.argv) == 1 or 'hecht' in sys.argv[1:]:
                for touch in (False,True):
                    hurdle(browser,touch)
            for i,fn in [(3,diner),(2,garage),(4,metro),(11,roof)]:
                if len(sys.argv)>1 and str(i) not in sys.argv[1:]:continue
                for alt in ([True] if os.getenv('PAIN_ALT') else [False,True]):
                    fn(browser,alt)
        except Exception:
            if 'page' in globals() and not page.is_closed():
                capture(page,'problem')
                print(js('window.state?.()'),errors)
            raise
        finally:
            browser.close()
            server.shutdown()
    assert not errors, errors
