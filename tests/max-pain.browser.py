"""Chrome integration checks. No debug hooks in the shipped game."""
import os
from pathlib import Path
from threading import Thread
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = os.getenv('PAIN_SHOTS')
ERRORS = []
KEY = 'nassfutter.maxpain.v1'


class Site(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path = self.path.removeprefix('/spasswebsite')
        return super().do_GET()

    def log_message(self, *args):
        pass


def capture(page, name):
    if SHOTS:
        page.screenshot(path=Path(SHOTS) / f'mp-{name}.jpg', quality=88)


def open_game(browser, mobile=False):
    page = browser.new_page(viewport={'width': 844 if mobile else 1120, 'height': 390 if mobile else 630},
                            has_touch=mobile, is_mobile=mobile)
    page.set_default_timeout(15000)
    page.on('pageerror', lambda e: ERRORS.append(str(e)))
    page.on('response', lambda r: ERRORS.append(r.url) if r.status >= 400 else None)
    page.on('console', lambda m: ERRORS.append(m.text) if m.type == 'error' else None)
    # Observe real game and renderer, without changing their movement or input.
    def observe(route):
        route.fulfill(content_type='application/javascript', body="""
        window.draws=0;
        const original=Pain.View.prototype.draw;
        Pain.View.prototype.draw=function(g,dt){
          window.run=g;window.view=this;window.draws++;
          return original.call(this,g,dt);
        };
        """ + (ROOT / 'max-pain/main.js').read_text(encoding='utf8'))
    page.route('**/max-pain/main.js', observe)
    page.goto(base)
    assert page.locator('#menu button').count() == 9
    return page


def ultra_profile(browser):
    for touch in [False, True]:
        page = open_game(browser, mobile=touch)
        page.evaluate("""key=>localStorage.setItem(key, JSON.stringify({
            options:{quality:.65, cinema:true}, slots:[]
        }))""", KEY)
        for expected in [False, True, False]:
            page.reload()
            page.locator('#menu button').filter(has_text='Optionen').click()
            control = page.locator('.setting').filter(has_text='Ultra').locator('input')
            assert control.is_checked() == expected
            control.click()
            opts = page.evaluate("k=>JSON.parse(localStorage.getItem(k)).options", KEY)
            assert opts['ultra'] != expected and opts['cinema'] and opts['quality'] == .65
        page.close()
    print('Ultra survives reload, independent resolution and final camera on desktop and touch')


def new_game(page):
    page.locator('#menu button').first.click()
    page.locator('.list button').first.click()
    page.wait_for_function("document.querySelector('.panel.active .pic')")
    page.wait_for_timeout(610)
    capture(page, 'graphic')
    page.locator('.controls button').last.click()
    assert 'Kühlschrank' in page.locator('.caption').inner_text()
    page.keyboard.press('ArrowRight')
    page.keyboard.press('ArrowRight')
    page.locator('.triptych .active img').wait_for()
    page.wait_for_timeout(410)
    capture(page,'rain')
    page.keyboard.press('ArrowLeft')
    page.keyboard.press('ArrowLeft')
    page.keyboard.press('ArrowLeft')
    assert 'Reg' in page.locator('.caption').inner_text() or 'Montag' in page.locator('.caption').inner_text()
    page.locator('.controls button').nth(2).click()
    page.wait_for_function("window.draws>=3 && !document.getElementById('hud').hidden")


def desktop(browser):
    page = open_game(browser)
    capture(page, 'start')
    new_game(page)
    assert not page.locator('#touch').is_visible()
    page.keyboard.press('t')
    page.wait_for_function("run.timeSwitch && run.clock==='manual' && run.p.pose==='walk'")
    page.mouse.down(button='right')
    page.keyboard.press('t')
    page.wait_for_function("!run.timeSwitch && run.clock==='manual'")
    page.mouse.up(button='right')
    page.wait_for_function('run.scale===1')
    page.mouse.down(button='right')
    page.wait_for_function('run.scale<1 && run.p.energy<100')
    page.mouse.up(button='right')
    page.wait_for_function('run.scale===1')
    page.keyboard.down('d')
    page.keyboard.press('Space')
    page.keyboard.up('d')
    page.mouse.down()
    page.wait_for_function('run.stats.air>0')
    page.wait_for_function("run.p.pose==='fly' && run.p.poseTime>.27")
    capture(page, 'dive')
    page.mouse.up()
    page.wait_for_function("run.p.pose==='walk'")
    page.keyboard.press('r')
    page.wait_for_function('run.p.ammo[0][0]===13')
    page.keyboard.press('Tab')
    page.locator('#overlay h2').wait_for()
    assert page.locator('.plan').is_visible()
    capture(page, 'case')
    assert page.locator('#overlay h2').inner_text().lower() == 'fallakte'
    page.keyboard.press('Tab')
    page.keyboard.press('Escape')
    page.locator('#overlay .list button').nth(2).click()
    page.locator('.slot').nth(1).locator('button').first.click()
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')).slots[1].state.stats.air>0")
    page.reload()
    page.locator('#menu button').nth(3).click()
    page.locator('.slot').nth(1).locator('button').last.click()
    page.wait_for_function('draws>2 && run.stats.air>0')
    assert page.evaluate('run.p.x>3')
    page.keyboard.press('g')
    page.wait_for_function("run.p.pose==='jump' && run.p.y>.45")
    page.wait_for_function("run.p.pose==='walk'")
    page.keyboard.press('z')
    page.wait_for_function("run.p.pose==='roll' && document.querySelector('#watch').dataset.mode==='Schutz'")
    page.wait_for_function("run.p.safe===0 && document.querySelector('#watch').dataset.mode==='Erholung'")
    page.wait_for_function("run.p.pose==='walk'")
    page.keyboard.press('t')
    page.keyboard.press('Tab')
    page.keyboard.press('Tab')
    page.wait_for_function('!run.timeSwitch && run.scale===1')
    page.keyboard.press('Escape')
    page.locator('#overlay .list button').last.click()
    # Unlock replay cards in this isolated context only. Enter each via the actual menus.
    page.evaluate("""key=>{let x=JSON.parse(localStorage.getItem(key));
      x.unlocked=11;x.options.quality=.65;localStorage.setItem(key,JSON.stringify(x))}""", KEY)
    page.reload()
    costs = []
    for i in range(12):
        page.locator('#menu button').nth(2).click()
        page.locator('button.file').nth(i).click()
        page.locator('#replay button').first.click()
        page.locator('#content button').first.click()
        page.locator('.controls button').nth(2).click()
        page.wait_for_function(f'window.run && run.index==={i} && run.elapsed>0.18')
        assert page.evaluate("view.renderer.info.render.triangles>100 && !view.renderer.getContext().isContextLost()")
        if i == 1:
            # Look down the actual axle and verify the clue can be taken.
            page.evaluate('''()=>{
              const t=run.map.items[0], car=run.map.blocks[t.mount];
              Object.assign(run.p,{x:car.x-.91,z:t.z+1.28,yaw:.025,pitch:-.42});
              if(run.nearest!==t) throw Error('tyre evidence');
            }''')
            page.wait_for_timeout(430)
            capture(page,'tread')
            page.keyboard.press('e')
            page.wait_for_function('run.map.doors[0].aperture===1')
            page.mouse.wheel(0, 120)
            page.wait_for_function('run.p.gun===12')
        if i == 4:
            page.evaluate('''()=>{
              run.phase=2;run.openDoor(0);run.openDoor(1);
              for(const e of run.enemies)e.hp=0;
              Object.assign(run.p,{x:-3,z:-43,y:run.map.rise,yaw:0,pitch:-.12});
            }''')
            page.wait_for_timeout(440)
            capture(page,'terrace')
        if i == 3:
            page.evaluate("Object.assign(run.p,{x:-2,z:-4.9})")
            page.keyboard.press("e")
            page.wait_for_function('run.arriving')
            page.wait_for_function('run.map.doors[0].gone')
            page.evaluate("Object.assign(run.p,{x:0,z:-16.1,pitch:0})")
            page.wait_for_timeout(410)
            capture(page,'train')
            page.evaluate("""Object.assign(run.p,{x:1.1,z:-17,shoulder:1,yaw:Math.PI*1.75,pitch:.9})""")
            page.wait_for_timeout(230)
            assert page.evaluate("""()=>{
              const c=view.camera.position;
              return !Pain.trace(run.map.blocks,c,{x:0,y:0,z:0},.02).target && c.y>.23 && c.y<2.93;
            }""")
        if i in (0, 4, 5, 7, 8, 10, 11):
            capture(page, 'chapter-' + str(i+1))
        if i == 8:
            fps = page.evaluate("""async()=>{let start=performance.now(),d=draws;
              await new Promise(resolve=>setTimeout(resolve,2500));
              return [(draws-d)*1000/(performance.now()-start),view.renderer.domElement.width,view.renderer.domElement.height]}""")
            print('Warehouse FPS, drawing buffer:', fps)
        if i == 11:
            stress = page.evaluate("""async()=>{
              run.phase=2;run.openDoor(0);run.openDoor(1);
              Object.assign(run.p,{x:1,z:-26,energy:100});
              const t=performance.now(),d=draws;
              let frames=0;
              while(performance.now()-t<2000) {
                run.burst({x:0,y:1.5,z:-28},'glass',16);
                if(!(frames++%5)) run.burst({x:0,y:1,z:-26},'smoke',8);
                await new Promise(requestAnimationFrame);
              }
              return [(draws-d)*1000/(performance.now()-t),run.effects.length,run.enemies.length,run.p.hp];
            }""")
            print('HQ stress FPS, active effects, opponents, remaining health:',stress)
            assert stress[0]>0 and 0<stress[1]<=128 and stress[3]>0
        costs.append(page.evaluate('view.renderer.info.render.calls'))
        if i < 11:
            page.keyboard.press('Escape')
            page.locator('#overlay .list button').last.click()
    print('Rendered all chapters. Draw calls:', costs)
    # Jump to the last interaction to check the full nine-frame ending and its return path.
    page.evaluate("""()=>{run.phase=2;run.shots=[];for(const e of run.enemies)e.hp=0;
      Object.assign(run.p,{x:0,z:run.map.items[2].z+1.3});run.use()}""")
    page.locator('#comic .caption').wait_for()
    assert 'Wo ist er?' in page.locator('#comic .caption').inner_text()
    for _ in range(8):
        page.keyboard.press('ArrowRight')
    assert 'Pommes' in page.locator('#comic .caption').inner_text()
    capture(page, 'ending')
    page.keyboard.press('ArrowRight')
    page.locator('#credits button').click()
    page.locator('#menu button').nth(5).click()
    page.locator('button.file').nth(12).click()
    page.locator('.controls button').nth(1).click()
    page.wait_for_function("document.querySelector('.caption')?.innerText.includes('Was?')")
    page.keyboard.press('Escape')
    assert page.locator('button.file').count() == 13
    page.keyboard.press('Escape')
    page.locator('#menu button').first.click()
    page.locator('.tools button').click()
    assert 'ZEITMODUS' in page.locator('.top h2').inner_text().upper()
    page.close()


def cases_and_weapons(browser):
    page = open_game(browser)
    page.locator('#menu button').nth(6).click()
    page.locator('input[type=checkbox]').last.check()
    page.keyboard.press('Escape')
    new_game(page)
    assert page.evaluate('run.cameraEnabled')
    page.evaluate('''()=>{run.phase=2;run.openDoor(0);run.openDoor(1);
      Object.assign(run.p,{x:0,z:-12});for(const [n,e] of run.enemies.entries()){
        e.x=0;e.z=-16-n;run.damage(e,800,e);
      }}''')
    page.wait_for_function("run.footage && run.scale<.2")
    page.keyboard.down('a')
    page.wait_for_function("!run.footage")
    page.keyboard.up('a')
    page.keyboard.press('Escape')
    page.locator('#overlay .list button').last.click()
    new_game(page)
    # Stage local interactions, then use only the game's real keys and buttons.
    for x, z, card in [(-1,-4.4,0), (3.65,-2.3,4), (-5.8,-2.8,5)]:
        page.evaluate("args=>Object.assign(run.p,args)",dict(x=x,z=z))
        page.keyboard.press('e')
        page.wait_for_function(f'run.has({card})')
    page.keyboard.press('Tab')
    cards = page.locator('.pin')
    assert cards.count() == 3
    cards.first.click()
    cards.nth(1).click()
    assert 'Keine Verbindung' in page.locator('.deduction').inner_text()
    cards.nth(1).click()
    cards.nth(2).click()
    assert page.evaluate('run.linked')
    assert page.locator('.linked').count() == 2
    capture(page, 'board')
    page.get_by_text('Ermittlungsarchiv',exact=True).click()
    assert page.locator('.linked').count() == 2
    page.keyboard.press('Escape')
    page.keyboard.press('Tab')
    page.evaluate("Object.assign(run.p,{x:4,z:-19.5})")
    page.keyboard.press('e')
    page.wait_for_function('run.phase===2')
    assert 'Diana' in page.locator('#line').inner_text()
    assert page.evaluate('Object.keys(Pain.messages).length===5')
    page.keyboard.press('Escape')
    page.locator('#overlay .list button').last.click()
    page.locator('#menu button').nth(7).click()
    page.locator('#content button:enabled').first.click()
    page.locator('.list button').first.click()
    page.locator('.controls button').nth(2).click()
    page.wait_for_function("run.challenge==='twins'")
    assert page.evaluate("run.p.owned.join(',')==='0,1'")
    # Render and fire each model, including locked variants, in an isolated profile.
    page.evaluate("run.p.owned=Pain.guns.map(w=>w.id)")
    page.keyboard.press('b')
    assert page.locator('.arsenal button').count()==26
    capture(page,'weapons')
    page.locator('.arsenal button').nth(17).click()
    page.keyboard.press('x')
    page.wait_for_function("run.p.focus && view.camera.fov<39")
    capture(page,'prism')
    page.keyboard.press('x')
    page.evaluate("""async()=>{
      for(const w of Pain.guns) {
        run.equip(w.id);
        Object.assign(run.p,{swap:0,cool:0,reload:0});
        run.fire();
        await new Promise(requestAnimationFrame);
        if(run.p.gun!==w.id || !Number.isFinite(view.camera.fov)) throw Error('weapon '+w.id);
      }
    }""")
    page.close()
    print('Board, wrong/right comparison, replay archive, recording, challenge, optics, 26 model and audio events')


def transitions(browser):
    # Isolate the UI hand-off at every real chapter exit. The full routes and
    # combat are driven independently in max-pain.test.cjs.
    page=open_game(browser)
    new_game(page)
    for i in range(12):
        page.wait_for_function(f"window.run?.index==={i} && run.elapsed>0")
        assert page.evaluate("run.stats.notes.length") == i
        page.evaluate("""()=>{
          const g=run,t=g.map.items[2];
          g.phase=2;g.openDoor(0);g.openDoor(1);
          g.progress.chased=true;g.progress.trainAt=-20;
          for(const e of g.enemies) e.hp=0;
          Object.assign(g.p,{x:t.x,y:t.y,z:t.z+1.2});
          g.use();
          if(g.progress.waiting) for(let j=0;j<13;j++) g.step(.25);
          if(!g.ending) throw Error('exit '+g.index);
          g.ending=3.48;
        }""")
        page.locator('#comic .caption').wait_for()
        page.locator('.controls button').nth(2).click()
    page.locator('#credits button').wait_for()
    assert page.evaluate("key=>JSON.parse(localStorage.getItem(key)).finished",KEY)
    page.close()
    print('Eleven chapter hand-offs and epilogue with run, notes and unlocks preserved')


def storage(browser):
    page=open_game(browser)
    page.evaluate("""key=>localStorage.setItem(key,JSON.stringify({options:{music:false},slots:[{version:1,index:99}]}))""", KEY)
    page.reload()
    assert page.locator('#menu button').nth(1).is_disabled()
    page.locator('#menu button').nth(3).click()
    assert 'Nicht lesbar' in page.locator('.slot').first.inner_text()
    page.keyboard.press('Escape')
    page.evaluate("""()=>{Storage.prototype.setItem=function(){throw Error('QuotaExceededError')}}""")
    new_game(page)
    assert 'Speicher blockiert' in page.locator('#notice').text_content()
    page.keyboard.press('Escape')
    page.locator('#overlay .list button').nth(2).click()
    for slot in [1,2,3]:
        page.locator('.slot').nth(slot).locator('button').first.click()
        assert page.locator('.slot').nth(slot).locator('button').last.is_enabled()
    page.locator('.slot').nth(3).locator('button').last.click()
    page.locator('#hud').wait_for()
    page.close()
    print('Invalid slot and quota failure, all three manual slots in session')


def touch(browser):
    page = open_game(browser, True)
    page.set_viewport_size({'width': 390, 'height': 844})
    capture(page, 'touch-menu')
    new_game(page)
    assert page.locator('#touch').is_visible()
    capture(page, 'portrait')
    page.locator('[data-act=slow]').tap()
    page.wait_for_function("run.clock==='manual' && run.timeSwitch")
    page.locator('[data-act=slow]').tap()
    page.wait_for_function("run.scale===1")
    page.set_viewport_size({'width': 844, 'height': 390})
    page.wait_for_timeout(400)
    capture(page, 'landscape')
    client = page.context.new_cdp_session(page)

    def send(kind, points):
        client.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
            dict(x=x, y=y, id=i) for i, (x, y) in enumerate(points)]))

    def center(selector):
        r = page.locator(selector).bounding_box()
        return (round(r['x']+r['width']/2), round(r['y']+r['height']/2))

    x, y = center('#pad')
    send('Start', [(x, y)])
    send('Move', [(x, y-33)])
    page.wait_for_function('run.p.z < -3.7')
    send('End', [])
    page.locator('[data-act=use]').tap()
    page.wait_for_function('run.phase===1')
    send('Start', [(420, 175)])
    send('Move', [(485, 178)])
    send('End', [])
    page.wait_for_function('run.p.yaw>.15')
    fire, slow = center('[data-act=fire]'), center('[data-act=slow]')
    send('Start', [fire, slow])
    page.wait_for_function('run.scale<1 && run.stats.shots>0')
    send('End', [])
    page.locator('[data-act=dive]').tap()
    page.wait_for_function('run.stats.dives>0')
    page.locator('[data-act=reload]').tap()
    page.wait_for_function('run.p.reload>0 || run.p.ammo[0][0]===13')
    page.locator('[data-act=pause]').tap()
    assert page.locator('#overlay').is_visible()
    page.close()
    print('Portrait, landscape, stick, free look, two-finger fire/slow motion, dive, interact, reload, pause')


def mobile_actions(browser):
    for w,h in [(390,844),(844,390)]:
        page=open_game(browser,True)
        page.set_viewport_size(dict(width=w,height=h))
        new_game(page)
        cdp=page.context.new_cdp_session(page)
        def send(kind,*points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
                dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
        def center(selector):
            r=page.locator(selector).bounding_box()
            return (round(r['x']+r['width']/2),round(r['y']+r['height']/2))
        def tap(name):
            page.locator('[data-act='+name+']').tap()
        tap('slow')
        x,y=center('#pad')
        u,v=center('[data-act=fire]')
        send('Start',(x,y),(u,v))
        send('Move',(x+26,y),(u-42,v-8))
        page.wait_for_function("run.timeSwitch && run.stats.shots && run.p.x>.15 && run.p.yaw<-.1")
        capture(page,'drag-'+str(w))
        send('Cancel')
        page.wait_for_timeout(180)
        shots=page.evaluate('run.stats.shots')
        page.wait_for_timeout(290)
        assert page.evaluate('run.stats.shots')==shots
        assert page.evaluate("run.timeSwitch && document.querySelectorAll('#touch .down').length===0")
        tap('slow')
        for action,pose in [('jump','jump'),('roll','roll'),('dive','fly')]:
            tap(action)
            page.wait_for_function(f"run.p.pose==='{pose}'")
            page.wait_for_function("run.p.pose==='walk'")
        page.close()
    print('Both touch sizes: latched slow, stick + fire drag, cancel, jump, roll, dive')


def controls(browser):
    page=open_game(browser)
    page.emulate_media(reduced_motion='reduce')
    page.reload()
    page.locator('#sound').click()
    page.locator('#menu button').nth(6).click()
    page.get_by_text('Zeitlupe halten',exact=False).locator('input').check()
    page.get_by_text('G und Leertaste tauschen').locator('input').check()
    assert page.locator('input[type=checkbox]').last.is_disabled()
    page.keyboard.press('Escape')
    page.reload()
    new_game(page)
    assert page.evaluate("k=>JSON.parse(localStorage.getItem(k)).options.volume===0",KEY)
    page.keyboard.down('t')
    page.keyboard.down('t')
    page.wait_for_function("run.reduce && !run.timeSwitch && run.clock==='manual'")
    page.keyboard.up('t')
    page.wait_for_function("run.scale===1")
    page.keyboard.press('Space')
    page.wait_for_function("run.p.pose==='jump'")
    page.wait_for_function("run.p.pose==='walk'")
    page.keyboard.press('c')
    page.keyboard.press('g')
    page.wait_for_function("run.p.pose==='roll'")
    page.wait_for_function("run.p.pose==='walk'")
    page.keyboard.press('y')
    page.wait_for_function("run.stats.rolls===2")
    page.wait_for_function("run.p.pose==='walk'")
    # Both rolls have crossed the carpet. A forward dive now hits the kitchen
    # wall immediately, so dive back across the room for a sustained camera sample.
    page.keyboard.down('s')
    page.keyboard.press('g')
    page.keyboard.up('s')
    page.wait_for_function("run.p.pose==='fly' && run.p.poseTime>.15 && !view.camera.rotation.z")
    page.keyboard.down('t')
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.keyboard.up('t')
    assert page.locator('#overlay').is_visible()
    assert page.evaluate("!run.manual && !run.timeSwitch && !run.shotBuffer")
    page.close()
    print('Hold, remapping, C + G, Y, reduced motion, mute, reload, blur')


def roll_samples(browser):
    from base64 import b64decode
    page=open_game(browser)
    new_game(page)
    samples=page.evaluate("""()=>{
      const rig=view.rigs[0],cam=view.camera,out=[];
      for (let j=0;j<=100;j++) {
        const p={...run.p,pose:'roll',poseTime:Pain.motion.roll*j/100,diveYaw:0};
        rig.pose(p);
        rig.root.updateMatrixWorld(true);
        const head=rig.head.getWorldPosition(new THREE.Vector3()).y;
        const barrel=rig.arms[1].muzzle.localToWorld(new THREE.Vector3(0,0,-.5)).y;
        if(head<.20 || barrel<.025)throw Error('Bodenkontakt '+[j,head,barrel]);
        if(j%25)continue;
        cam.position.set(3.2,1,p.z);
        cam.lookAt(0,.92,p.z);
        view.kit.flush();
        view.renderer.render(view.scene,cam);
        out.push([j,head,barrel,view.renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]]);
      }
      return out;
    }""")
    print('Side roll % / head centre / muzzle (m)',[a[:3] for a in samples])
    if SHOTS:
        for j,_,_,data in samples:
            (Path(SHOTS)/f'rolle-{j}.jpg').write_bytes(b64decode(data))
    page.close()


def offline(browser):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.on('pageerror', lambda e: ERRORS.append(str(e)))
    page.on('console', lambda m: ERRORS.append(m.text) if m.type == 'error' else None)
    page.goto((ROOT / 'max-pain/index.html').as_uri())
    page.locator('#menu button').first.click()
    page.locator('.list button').nth(1).click()
    page.locator('.controls button').nth(2).click()
    page.locator('#hud').wait_for()
    page.wait_for_timeout(600)
    assert page.evaluate("Object.keys(window.painOffline).length===6")
    page.mouse.click(600, 350)
    page.wait_for_function("document.querySelector('#ammo strong').textContent==='12'")
    page.keyboard.down('v')
    page.wait_for_timeout(840)
    capture(page, 'portrait-martin')
    page.close()
    print('Local file startup, single shot and portrait')


if __name__ == '__main__':
    ThreadingHTTPServer.request_queue_size = 64
    server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/spasswebsite/max-pain/index.html'
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
            ultra_profile(browser)
            desktop(browser)
            transitions(browser)
            cases_and_weapons(browser)
            storage(browser)
            touch(browser)
            mobile_actions(browser)
            controls(browser)
            roll_samples(browser)
            offline(browser)
            browser.close()
    finally:
        server.shutdown()
        print('Page, network and console errors:', ERRORS)
    assert not ERRORS
