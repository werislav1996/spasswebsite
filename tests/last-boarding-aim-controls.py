"""Real Chrome input and fixed-step campaign poses. Only the test response gets hooks."""
import json
import os
import runpy
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

HERE = Path(__file__)
ROOT = HERE.resolve().parents[1]
FILES = runpy.run_path(str(HERE.with_name('last-boarding-browser.py')))['Files']
OUT = Path(os.environ['BOARDING_SHOTS']) if os.getenv('BOARDING_SHOTS') else None


def inject(route):
    game = (ROOT / 'last-boarding/mission.js').read_text(encoding='utf8')
    harness = HERE.with_name('last-boarding-browser.js').read_text(encoding='utf8')
    checks = HERE.with_suffix('.js').read_text(encoding='utf8')
    marker = 'window.boardingTest='
    end = 'reset();resize();requestAnimationFrame(draw);\n})();'
    assert marker in harness and end in game
    source = game.replace(end, 'reset();resize();\n'+harness.replace(marker, checks+'\n'+marker)+'\n})();')
    route.fulfill(body=source.replace('requestAnimationFrame(draw);', ''), content_type='text/javascript')


def run(browser, url, width, height, rate, quality, reduced):
    mobile = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=mobile,
                            reduced_motion='reduce' if reduced else 'no-preference')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)+str(e.stack)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.route('**/mission.js*', inject)
    page.add_init_script(f"""HTMLElement.prototype.requestPointerLock=undefined;
      localStorage.setItem('ted.boarding.quality','{quality}');""")
    session = page.context.new_cdp_session(page)
    active = {}

    def touch(kind, button=None):
        if kind == 'touchStart':
            p = page.locator('#'+button).bounding_box()
            active[button] = dict(id=len(active)+1, x=p['x']+p['width']/2, y=p['y']+p['height']/2)
        elif kind == 'touchMove':
            active[button]['y'] -= 48
        if kind == 'touchEnd':
            points = [active.pop(button)]
        else:
            if kind == 'touchCancel':
                active.clear()
            points = list(active.values())
        session.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=points))

    def tap(button, key):
        if mobile:
            page.tap('#'+button, timeout=2000)
        else:
            page.keyboard.press(key)

    def fire(down):
        if mobile:
            touch('touchStart' if down else 'touchEnd', 'fire')
        elif down:
            page.mouse.down()
        else:
            page.mouse.up()

    def follow_up(lock):
        before = page.evaluate('key=>inputs.beforeRelease(key)', lock)
        fire(True)
        after = page.evaluate('key=>inputs.firstShot(key)', lock)
        fire(False)
        assert after['shots'] == before['shots']+1 and after['ammo'] == before['ammo']-1
        assert after['weapon'] == weapon and tick(1)['shots'] == after['shots']
        return dict(before, firstShotFrameLagMs=round(max(0, after['lag'])*1000, 4))

    def move():
        if mobile:
            touch('touchStart', 'pad')
            touch('touchMove', 'pad')
        else:
            page.keyboard.down('Shift')
            page.keyboard.down('w')

    def walk_aim():
        if mobile:
            touch('touchStart', 'aim')
        else:
            page.mouse.click(width/2, height/2, button='right')

    def tick(seconds=0, photo=''):
        state = page.evaluate('a=>inputs.tick(...a)', [round(seconds*rate), bool(photo and OUT)])
        if photo and OUT:
            page.screenshot(path=OUT/f'{width}-{refresh}-{weapon:02}-{photo}.jpg', quality=90)
        return state

    try:
        page.goto(url, wait_until='load', timeout=90000)
        assert not errors, errors
        setup = page.evaluate('f=>inputs.start(f)', rate)
        refresh = rate
        rate = 60 if mobile and refresh == 120 else refresh
        assert setup == [mobile, quality, reduced, rate], setup
        rows = []
        for weapon in [0, 6, 2, 5]:
            page.evaluate('id=>inputs.equip(id)', weapon)
            move()
            assert tick(.39, 'sprint')['sprint'] > .5
            walk_aim()
            fire(True)
            moving = tick(.44, 'aim')
            assert moving['moving'] and moving['aimMix'] == 1 and moving['shots'] >= 1, moving
            assert moving['scope'] == (weapon == 2) and moving['firing'], moving
            if mobile:
                touch('touchEnd', 'aim')
                assert tick()['firing'] and tick()['stick'] < -.9
                touch('touchEnd', 'pad')
                assert tick()['firing'] and tick()['stick'] == 0
                touch('touchCancel')
            else:
                page.keyboard.up('w')
                page.keyboard.up('Shift')
                fire(False)
            assert not tick()['held']
            page.evaluate("inputs.layout()")
            tap('load', 'r')
            reload = follow_up('reload')
            assert reload['shots'] == moving['shots']
            tap('switch', 'q')
            assert tick(.9)['weapon'] == 1
            tap('switch', 'q')
            swap = follow_up('swap')
            assert swap['ammo'] == reload['ammo']-1
            tap('inspectGear', 'i')
            assert tick(.5, 'inspect')['inspect'] > 0
            tap('aim', 'c')
            assert tick(.38)['aimMix'] == 1
            tap('aim', 'c')
            assert tick(.05)['aimMix'] < 1
            tap('aim', 'c')
            assert tick(.3)['aimMix'] == 1
            page.evaluate("inputs.place('wall')")
            wall = tick(.45, 'wall')
            assert wall['muzzle'] and (reduced or wall['muzzle'][0] < 0), wall
            page.evaluate("inputs.place('rail')")
            tap('aim', 'c')
            tick(.36)
            tap('jump', 'Space')
            hand = tick(.25, 'vault')
            assert not hand['aim'] and hand['crossing'], hand
            assert hand['brace'] != reduced and hand['grip'] == reduced, hand
            landed = tick(.52)
            assert not landed['crossing'] and not landed['brace'] and landed['grip'] and abs(landed['z']-12.54) < .002, landed
            move()
            walk_aim()
            fire(True)
            tick(.12)
            if mobile:
                touch('touchStart', 'pause')
                touch('touchCancel')
            else:
                page.keyboard.press('Escape')
                fire(False)
                page.keyboard.up('w')
                page.keyboard.up('Shift')
            paused = tick()
            assert paused['mode'] == 'pause' and not paused['held'] and tick(.2) == paused, paused
            page.locator('#go').click()
            resumed = tick(.5)
            assert resumed['mode'] == 'play' and not resumed['held'] and resumed['shots'] == paused['shots']
            assert not errors, errors
            rows.append(dict(width=width, height=height, refresh=refresh, fps=rate, quality=quality, reduced=reduced,
                             weapon=weapon, shots=moving['shots'], reload=reload, swap=swap,
                             wall=wall['muzzle'],
                             landing=landed['z'], resumedShots=resumed['shots']))
            print(width, refresh, rate, weapon, 'OK', reload['firstShotFrameLagMs'], swap['firstShotFrameLagMs'], flush=True)
        return rows
    finally:
        page.close()


if __name__ == '__main__':
    if OUT:
        OUT.mkdir(parents=True, exist_ok=True)
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), FILES) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        try:
            rows = []
            for config in [(390, 844, 30, 0, True), (844, 390, 30, 0, True),
                           (390, 844, 60, 1, False), (844, 390, 60, 1, False),
                           (390, 844, 120, 1, False), (844, 390, 120, 2, False),
                           (1366, 768, 30, 0, False), (1366, 768, 60, 2, False), (1366, 768, 120, 2, False)]:
                rows.extend(run(browser, f'http://127.0.0.1:{server.server_port}/last-boarding/', *config))
            if OUT:
                (OUT/'input.json').write_text(json.dumps(dict(chrome=browser.version, cases=rows), indent=2))
            print(browser.version, len(rows), 'campaign input sequences passed')
        finally:
            browser.close()
            server.shutdown()
