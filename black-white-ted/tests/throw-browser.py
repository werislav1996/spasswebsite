"""E, Touch-C und RB im laufenden Spiel. Aufruf aus black-white-ted mit Ausgabeordner."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright


class Local(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/spasswebsite/'):
            return self.send_error(404)
        self.path = self.path.removeprefix('/spasswebsite')
        super().do_GET()

    def log_message(self, *args):
        pass


def check(browser, device, base, out):
    touch = device == 'touch'
    viewport = dict(width=844, height=390) if touch else dict(width=1366, height=768)
    page = browser.new_page(viewport=viewport, has_touch=touch, is_mobile=touch)
    errors, assets = [], set()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('requestfailed', lambda r: errors.append([r.url, r.failure]))
    page.on('response', lambda r: assets.add(r.url.removeprefix(base)) if r.ok and r.url.startswith(base)
            else errors.append([r.status, r.url]))
    # Nur der gemessene 60-Hz-Takt darf laufen, auch zwischen zwei Bildschirmfotos.
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto(base + 'black-white-ted/index.html?qa')
    page.wait_for_function('!!window.qa', polling=50)
    ev = page.evaluate
    ev("""async device=>{
      window.preview=(await import('./combat/throws.js')).preview;
      window.step=(n=1)=>{for(let i=0;i<n;i++)qa.tick(1/60)};
      if(device==='pad'){
        window.pad={buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0,0,0]};
        Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
      }
      qa.route(device==='pad'?'gentle':'accept');
      const hero={keyboard:0,touch:1,pad:2,press:3}[device];
      qa.start({mode:'arena',hero,level:device==='press'?1:0,autoAim:true});
      qa.play();
      const g=qa.game,e=g.enemies[0],emit=g.emit;
      window.hits=[];
      window.lost=0;
      document.addEventListener('lostpointercapture',()=>lost++);
      g.emit=(type,data)=>{
        if(type==='roomHit'||type==='trap')hits.push([data.id,data.mountName||data.name]);
        emit(type,data);
      };
      // Tatsächliche Klangauslösung beobachten. Die separate Schadensmeldung
      // desselben Geräts darf keinen zweiten Klang in den Mischer schicken.
      const sound=qa.sound,cue=sound.cue.bind(sound),note=sound.note.bind(sound);
      window.cues=[];
      let current=null;
      sound.cue=(event,data)=>{current=event;cue(event,data);current=null};
      sound.note=(...args)=>{
        if(['grab','throw','trap','hit'].includes(current)&&args[0]==='fight')cues.push(current);
        note(...args);
      };
      g.enemies=[e];Object.assign(e,{x:g.player.x,y:g.player.y,z:g.player.z-1,inv:0});
      // Gleiche Wache mit mehr LP, um auch den Halt vor dem Ausstoss zu sehen.
      if(device==='pad'||device==='press')e.hp=e.maxHp=200;
      window.pose=()=>{
        const world=bone=>bone.getWorldPosition(new THREE.Vector3());
        const guard=qa.view.actors.get(e).rig,hero=qa.view.actors.get(g.player).rig;
        const hip=world(guard.hips),torso=new THREE.Line3(hip,world(guard.head));
        return {hip:hip.toArray(),hands:hero.limbs.map(l=>{
          const hand=world(l.palm);
          return hand.distanceTo(torso.closestPointToPoint(hand,true,new THREE.Vector3()));
        })};
      };
      await document.fonts.ready;
    }""", device)

    def snap(phase):
        page.screenshot(path=out / f'{device}-{phase}.png')

    def step(n=1):
        ev('n=>step(n)', n)

    def key_pos(key):
        return ev("""key=>{
          const b=document.querySelector('[data-key='+key+']'),r=b.getBoundingClientRect();
          if(!r.width||!r.height)throw Error(key+' nicht sichtbar');
          return {x:r.x+r.width/2,y:r.y+r.height/2,id:2};
        }""", key)

    def fingers(event, *points):
        session.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=list(points)))

    def press(target=False):
        if touch:
            pos = key_pos('target' if target else 'grab')
            page.touchscreen.tap(pos['x'], pos['y'])
        elif device == 'pad':
            ev('i=>pad.buttons[i].pressed=true', 4 if target else 5)
        else:
            page.keyboard.press('Tab' if target else 'e')
        step()
        if device == 'pad':
            ev('i=>pad.buttons[i].pressed=false', 4 if target else 5)

    press()
    step(12)
    assert ev("qa.game.held===qa.game.enemies[0]&&qa.game.player.state==='carry'")
    # Zielwechsel und Schwenk bei neutralem Stick. Die bewusste Wahl überlebt die Pause.
    press(target=True)
    lock = ev("qa.game.throwLock?.id")
    assert lock is not None
    yaw = ev("qa.view.rig.yaw")
    if touch:
        session = page.context.new_cdp_session(page)
        fingers('touchStart', dict(x=539, y=201, id=1))
        fingers('touchMove', dict(x=461, y=201, id=1))
        fingers('touchCancel')
        assert ev('!qa.input.orbit')
    elif device == 'pad':
        ev('pad.axes[2]=1')
        step(5)
        ev('pad.axes[2]=0')
    else:
        page.mouse.move(585, 365)
        page.mouse.move(538 if device == 'press' else 662, 365)
    step()
    assert ev("qa.view.rig.yaw") != yaw
    assert ev("preview(qa.game).target?.id") == lock
    page.keyboard.press('Escape')
    paused = ev("[qa.game.time,qa.game.held.x,qa.game.held.z]")
    step(10)
    assert ev("qa.screen==='pause' && [qa.game.time,qa.game.held.x,qa.game.held.z]") == paused
    page.keyboard.press('Escape')
    step()
    assert ev("qa.game.held && qa.game.throwLock?.id") == lock
    if touch:
        fingers('touchStart', dict(x=105, y=278, id=1))
        fingers('touchMove', dict(x=140, y=238, id=1))
        assert ev('qa.input.pad&&qa.input.x>0')
        captures = ev('lost')
        fingers('touchCancel')
        step()
        assert ev('lost') > captures
        assert ev("!qa.input.pad&&!qa.input.x&&!qa.input.z&&!qa.game.previous.grab&&!!qa.game.held")

    # Mit derselben Taste das gewünschte Gerät auswählen, dann beim Lenken abwerfen.
    goal = {'keyboard':'Vorplatzlüftung', 'press':'Einzugspresse'}.get(device, 'Gepäcksortierung')
    for _ in range(40):
        if ev('qa.game.throwLock?.mountName') == goal:
            break
        press(target=True)
        step()
    assert ev('qa.game.throwLock?.mountName') == goal
    if touch:
        stick = dict(x=67, y=240, id=1)
        fingers('touchStart', dict(x=105, y=278, id=1))
        fingers('touchMove', stick)
    elif device == 'pad':
        ev("pad.axes[0]=pad.axes[1]=-.17")
    else:
        page.keyboard.down('w')
        page.keyboard.down('d')
    step(5)
    before = ev("""()=>{
      const g=qa.game,e=g.held,v=preview(g),f=qa.view.effects;
      return {id:v.target?.id,speed:v.flight.speed,x:e.x,z:e.z,context:g.context,pose:pose(),
        mark:document.querySelector('#mark').textContent,
        arc:f.arc.visible&&f.reticle.visible&&f.arc.count>0&&
          Math.abs(f.arc.instanceMatrix.array[13]-v.points[0].y-.38)<1e-5&&
          Math.hypot(f.reticle.position.x-v.target.x,f.reticle.position.z-v.target.z)<1e-5,
        ready:g.player.speed>0&&g.throwAim===v.target&&v.target===g.throwLock};
    }""")
    assert before['ready'] and before['arc'] and goal in before['mark'] and before['context'] == goal, before
    hint = ev("document.querySelector('#context').textContent")
    button = {'touch':'C', 'pad':'RB'}.get(device, 'E')
    assert hint.startswith(button + ' · Wurf'), hint
    snap('1-griff')
    if touch:
        fingers('touchStart', stick, key_pos('grab'))
        step()
        fingers('touchEnd')
    else:
        press()
        if device == 'pad':
            ev('pad.axes[0]=pad.axes[1]=0')
        else:
            page.keyboard.up('w')
            page.keyboard.up('d')
    after = ev("""before=>{
      const g=qa.game,e=g.enemies[0],i=g.previous;
      const rendered=pose(),a=before.pose.hip,b=rendered.hip;
      return {id:e.trapTarget?.id,pose:rendered,forward:(b[0]-a[0])*(e.x-before.x)+(b[2]-a[2])*(e.z-before.z)>0,
        released:!g.held&&e.state==='thrown'&&g.stats.throws===1,
        steer:i.grab&&Math.hypot(i.x,i.z),speed:60*Math.hypot(e.x-before.x,e.z-before.z)};
    }""", before)
    assert after['released'] and after['steer'] > .2 and after['id'] == before['id'], after
    snap('2-frei')
    assert abs(after['speed'] - before['speed']) < .001, (before, after)
    # Handgelenke nahe der Rumpfachse, sichtbares Becken fliegt in Wurfrichtung.
    assert max(before['pose']['hands']) < .5 and after['forward'], (before, after)
    step(5)
    assert not ev("hits.length")
    snap('2b-flug')
    ev('()=>{for(let i=0;i<65&&!hits.length;i++)step()}')
    assert ev('hits[0]') == [before['id'], goal], ev('hits')
    assert ev('qa.game.stats.aimedTrapHits===1&&qa.game.stats.throwHits===1')
    if device in ('pad', 'press'):
        assert ev('!!qa.game.enemies[0].caught')
    if touch:
        assert ev('!!qa.game.enemies[0].machine')
    snap('3-kontakt')
    step(14 if device == 'press' else 8)
    snap('4-ausstoss' if device == 'keyboard' else '4-presse')
    assert ev('cues') == ['grab','throw','trap'], ev('cues')
    assert ev("qa.sound.ctx.state==='running'")
    assert not errors, errors
    assert {'assets/cast/three.min.js','assets/audio/clips.js','assets/audio/scene.js',
            'assets/fonts/bangers.ttf','black-white-ted/main.js'} <= assets, sorted(assets)
    report = dict(viewport=viewport,device=device,hero=ev('qa.game.hero'),assets=len(assets),before=before,after=after,hit=ev('hits[0]'),audio=ev('cues'))
    page.close()
    return report


if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    root = Path(__file__).resolve().parents[2]
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Local, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f'http://127.0.0.1:{server.server_port}/spasswebsite/'
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
                results = {'chrome':browser.version,'checks':[]}
                for device in ['keyboard','touch','pad','press']:
                    result = check(browser, device, base, out)
                    results['checks'].append(result)
                    print(device, result['hit'], result['assets'], 'lokale Dateien', flush=True)
                browser.close()
                (out / 'throws.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf8')
        finally:
            server.shutdown()
