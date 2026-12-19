from itertools import product
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'ted-shooter.html').as_uri()


def controlled_flight(page, press):
    # Nur die Zeitstempel vorgeben. Der echte Spiel-Loop führt Simulation und Rendering aus.
    page.add_init_script("""{
        const queue = [];
        let now = 100000;
        window.requestAnimationFrame = fn => queue.push(fn);
        window.advance = (count, hz=60) => {
            for (let i=0; i<count; i++) {
                now += 1000/hz;
                queue.splice(0).forEach(fn => fn(now));
            }
        };
        window.positionOfTed = () => [flight.player.x, flight.player.y];
        window.actions = [];
    }""")
    page.reload()
    page.wait_for_selector('#startMission:enabled')
    page.evaluate("""() => {
        const render = TedRenderer.prototype.render, event = TedAudio.prototype.event;
        TedRenderer.prototype.render = function(game, ...args) {
            window.flight = game;
            window.view = this;
            return render.call(this, game, ...args);
        };
        TedAudio.prototype.event = function(e) { window.mixer = this; return event.call(this, e); };
        for (const name of ['dash', 'cycleWeapon', 'activateSpecial']) {
            const action = TedGame.prototype[name];
            TedGame.prototype[name] = function(...args) { actions.push(name); return action.apply(this, args); };
        }
    }""")
    press('soundBtn')
    press('startMission')
    page.evaluate('advance(1)')
    assert page.evaluate('flight.time === 0 && !mixer.enabled')


def restart(page, press):
    press('pauseBtn')
    press('pauseRestartBtn')
    assert page.evaluate('flight.time === 0 && !flight.player.dashCd && flight.player.energy === 100')
    page.evaluate('actions.length = 0')


def check_keyboard(page, press):
    for hz in (30, 60, 120):
        # Den Rückstoss für diese halbe Sekunde aus dem Vergleich heraushalten.
        page.evaluate('flight._weaponCooldowns[flight.player.weapon] = 1')
        page.keyboard.down('ArrowRight')
        t, x, body = page.evaluate("""hz => {
            advance(hz/2, hz);
            return [flight.time, flight.player.x, view.currentPose.bodyX];
        }""", hz)
        assert abs(t-.5) < 1e-8 and abs(x-397) < .001 and abs(body-5.975) <= .05, (hz, t, x, body)
        print(hz, 'Hz, 30 Schritte, x und bodyX', round(x, 1), round(body, 3))
        page.keyboard.press('Escape')
        page.evaluate('advance(6)')
        assert page.evaluate('[flight.time, view.currentPose.bodyX]') == [t, body]
        press('resumeBtn')
        page.evaluate('advance(3)')
        assert page.evaluate('flight.player.x') == x
        page.keyboard.up('ArrowRight')
        restart(page, press)
    start = page.evaluate('positionOfTed()')
    page.keyboard.down('ArrowUp')
    for key in ('Shift', 'q', 'Space'):
        page.keyboard.press(key)
    page.keyboard.up('ArrowUp')
    assert page.evaluate('actions') == ['dash', 'cycleWeapon', 'activateSpecial']
    x, y = page.evaluate('advance(1); positionOfTed()')
    assert x == start[0] and y < start[1]

    restart(page, press)
    page.keyboard.down('Control')
    page.keyboard.down('ArrowDown')
    y = page.evaluate('flight.player.y')
    page.evaluate('advance(6)')
    assert abs(page.evaluate('flight.player.y')-y-20.5) < 1e-6
    page.keyboard.up('ArrowDown')
    page.keyboard.up('Control')
    restart(page, press)
    # Bei ausgeschaltetem Ton bleiben die Signale auch in der Trefferpause unterscheidbar.
    page.evaluate('''() => {
        const p=flight.player;
        p.shield=0;
        flight._fan(p.x,p.y+52+31,Math.PI,1,0,240,'#ff936b');
        advance(1);
    }''')
    assert page.evaluate('view.graze>0 && !view.hurt && flight.player.rage===4 && view.hitAngle>0')
    page.evaluate('''() => {
        const p=flight.player;
        flight._fan(p.x-8,p.y+52,Math.PI,1,0,240,'#ff936b');
        advance(1);
    }''')
    assert page.evaluate('!view.graze && view.hurt>0 && Math.cos(view.hitAngle)<0 && !mixer._voices.size')
    freeze = page.evaluate('[flight.time,view.currentPose.bodyX,view.hurt]')
    assert page.evaluate('advance(2,120); [flight.time,view.currentPose.bodyX,view.hurt]') == freeze
    page.evaluate('advance(6)')
    assert page.evaluate('flight.time') > freeze[0]


def check_multitouch(page, press):
    cdp = page.context.new_cdp_session(page)

    def centre(name, pointer=1):
        b = page.locator('#'+name).bounding_box()
        return dict(id=pointer, x=b['x']+b['width']/2, y=b['y']+b['height']/2)

    def touch(kind, *points):
        cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=list(points)))

    page.evaluate("""() => {
        window.moves = 0;
        document.addEventListener('pointermove', e => { window.moving = e.pointerId; moves++; });
        document.addEventListener('lostpointercapture', e => { window.lost = e.pointerId; });
        document.addEventListener('pointercancel', e => { window.cancelled = e.pointerId; });
    }""")

    def move(dx, dy):
        count = page.evaluate('moves')
        finger['x'] += dx
        finger['y'] += dy
        touch('Move', finger)
        page.wait_for_function('n => moves > n', arg=count, polling=10)

    def after(ticks, hz):
        return page.evaluate('''([n,hz]) => {
            advance(n*hz/60, hz);
            return positionOfTed();
        }''', [ticks, hz])

    for hz, element in product((30, 60, 120), ('arena', 'movePad')):
        start = page.evaluate('positionOfTed()')
        weapon = page.evaluate('flight.player.weaponIndex')
        finger = centre(element)
        touch('Start', finger)
        move(0 if element == 'arena' else 27, -27)
        for name in ('dashBtn', 'weaponBtn', 'novaBtn'):
            button = centre(name, 2)
            touch('Start', finger, button)
            touch('End', button)  # Bewegungsfinger bleibt auf dem Display.
        assert page.evaluate('actions') == ['dash', 'cycleWeapon', 'activateSpecial']
        assert page.evaluate('flight.player.weaponIndex') == (weapon+1) % 8
        assert page.evaluate('!flight.time && !flight.player.energy && !mixer._voices.size')
        x, y = after(2, hz)
        assert abs(page.evaluate('flight.time')-2/60) < 1e-8 and y < start[1]
        if element == 'arena':
            assert x == start[0]
            end = after(10, hz)
            assert after(24, hz) == end
            move(0, 4)
            assert after(2, hz)[1] > end[1]
            page.evaluate("document.querySelector('#arena').releasePointerCapture(moving)")
            move(0, 40)
            assert page.evaluate('lost === moving')
        else:
            assert x > start[0]
            end = after(10, hz)
            assert after(4, hz)[0] > end[0]
            touch('Cancel')
            assert page.evaluate('cancelled === moving')
        still = page.evaluate('positionOfTed()')
        assert after(4, hz) == still
        if element == 'arena':
            touch('End')
        restart(page, press)

    # Der zweite Daumen kann auch pausieren. Dabei darf der Stick nicht gedrückt bleiben.
    finger = centre('movePad')
    touch('Start', finger)
    move(27, -27)
    after(2, 60)
    button = centre('pauseBtn', 2)
    touch('Start', finger, button)
    assert page.locator('#pauseScreen').is_visible()
    touch('End', button)
    touch('End')
    still = page.evaluate('positionOfTed()')
    page.keyboard.press('Escape')
    assert after(4, 60) == still

    # Drehen mit gehaltenem Stick muss pausieren und den Finger freigeben.
    finger = centre('movePad')
    touch('Start', finger)
    move(27, -27)
    size = page.viewport_size
    page.set_viewport_size(dict(width=size['height'], height=size['width']))
    page.wait_for_function("() => { advance(1); return document.querySelector('#app').dataset.screen === 'paused'; }", polling=20)
    still = page.evaluate('positionOfTed()')
    page.keyboard.press('Escape')
    assert page.evaluate('advance(4); positionOfTed()') == still
    touch('End')
    cdp.detach()


with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    print('Chrome', browser.version)
    for w,h in [(1280,720),(390,844),(844,390)]:
        errors=[]
        p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000,is_mobile=w<1000,reduced_motion="no-preference")
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        p.wait_for_selector('#startMission:enabled')
        p.evaluate('''()=>{const fn=TedGame.prototype.update;
            TedGame.prototype.update=function(...args){window.flight=this;return fn.apply(this,args)}
        }''')
        def press(key):
            el=p.locator('#'+key)
            el.tap() if w<1000 else el.click()
        press('startEndless')
        p.wait_for_function('window.flight?.time>.8')
        assert p.evaluate("flight.mode==='endless'&&flight.enemies.some(e=>e.path==='wide')")
        for i in range(1,8):
            if w<1000: press('weaponBtn')
            else: p.keyboard.press(str(i+1))
            p.wait_for_function('flight.player.weaponIndex==='+str(i))
        press('pauseBtn')
        p.wait_for_selector('#resumeBtn')
        t=p.evaluate('flight.time')
        p.wait_for_timeout(120)
        assert p.evaluate('flight.time')==t
        press('resumeBtn')
        p.wait_for_function('flight.time>'+str(t))
        p.reload()
        press('startMission')
        p.wait_for_function("document.querySelector('#weaponName').textContent==='Schnurrkanone'")
        controlled_flight(p, press)
        if w < 1000:
            check_multitouch(p, press)
        else:
            check_keyboard(p, press)
        assert not errors,errors
        print(w,h,'Endlos, alle Waffen, Pause, Neustart, Laden und stumme Eingabe', 'Touch emuliert' if w < 1000 else 'Tastatur')
        p.close()
    browser.close()
