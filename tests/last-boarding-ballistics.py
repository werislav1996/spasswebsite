"""Exercise live workshop, training, check-in cover, supply and reload with a fixed test seed."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import runpy
import sys
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve()
BASE = runpy.run_path(str(HERE.with_name('last-boarding-arsenal.py')))
OUT = BASE['OUT']


def inject(route):
    game = (BASE['ROOT'] / 'last-boarding/mission.js').read_text(encoding='utf8')
    game = game.replace('requestAnimationFrame(draw);', '')
    tools = HERE.with_name('last-boarding-arsenal.js').read_text(encoding='utf8')
    checks = HERE.with_suffix('.js').read_text(encoding='utf8')
    game = game.replace('reset();resize();\n})();', 'reset();resize();\n' + tools + '\n' + checks + '\n})();')
    route.fulfill(body=game, content_type='text/javascript')


def controls(page, device):
    def frames(n):
        return page.evaluate('n=>inputRun.frames(n)', n)

    def pad(*buttons, y=0):
        page.evaluate('p=>inputRun.poll(p)', dict(buttons=list(buttons), y=y))

    for early in (True, False):
        page.evaluate('inputRun.begin()')
        if device == 'keyboard':
            page.keyboard.down('ShiftLeft')
            page.keyboard.down('KeyW')
        elif device == 'touch':
            page.evaluate('inputRun.joystick(true)')
        else:
            pad(y=-1)
        running = frames(33)
        assert running['sprint'] > .5 and running['recover'] > 0, (device, running)
        if device == 'keyboard':
            page.keyboard.up('KeyW')
            page.keyboard.up('ShiftLeft')
            page.mouse.click(550, 325, button='right')
        elif device == 'touch':
            page.evaluate('inputRun.joystick(false)')
            page.locator('#aim').tap()
        else:
            pad(6)
        focused = frames(3 if early else 46)
        if not early:
            assert focused['aimMix'] == 1, (device, focused)
        if device == 'keyboard':
            page.mouse.click(550, 325)
        elif device == 'touch':
            page.locator('#fire').tap()
        else:
            pad(6, 7)
            pad(6)
        if not early:
            assert frames(2)['shots'] == 1, device
        if device == 'keyboard':
            page.keyboard.press('KeyQ')
        elif device == 'touch':
            page.locator('#switch').tap()
        else:
            pad(6, 3)
            pad()
        started = frames(16)
        assert started['swap'] > 0 and started['shots'] == 1, (device, early, started)
        end = frames(75)
        assert end['id'] == 1 and end['shots'] == 1 and end['clips'] == [29, 12], end
        assert end['jump'] < .13, (device, end)
        print(device, 'sprint' if early else 'aimed', 'max step', round(end['jump'], 4), flush=True)


def run(browser, url):
    page_for = BASE['page_for']
    page_for.__globals__['inject'] = inject
    page, errors = page_for(browser, url)
    page.evaluate('armTest.menu()')
    page.locator('[data-page="stats"]').click()
    for w, h in [(844, 390), (360, 640), (1100, 650)]:
        page.set_viewport_size(dict(width=w, height=h))
        for distance in (3, 6, 12):
            page.locator(f'[data-metres="{distance}"]').click()
            cells = page.locator('.gear-metrics>div:first-child')
            assert float(cells.locator('b').inner_text().replace(',', '.')) == (
                page.evaluate('d=>Number(boardingBallistics.damage(boardingKit.spec(0),d).toFixed(2))', distance))
        assert page.evaluate("""()=>{
          const area=document.querySelector('.gear-compare');
          return area.scrollWidth<=area.clientWidth+2 &&
            area.querySelector('.gear-metrics').getBoundingClientRect().top>=
            area.querySelector('.gear-distance').getBoundingClientRect().bottom;
        }"""), (w,h)
        page.screenshot(path=OUT / f'ballistics-{w}.jpg', quality=90)
    page.evaluate("document.querySelector('#gearClose').click();armTest.start();armTest.load(9);armTest.pose('aim')")
    page.evaluate('rangePicture()')
    page.screenshot(path=OUT / 'ballistics-range.jpg', quality=94)
    controls(page, 'keyboard')
    controls(page, 'gamepad')
    page.evaluate("armTest.load(0);armTest.advance(1.2)")
    result = page.evaluate("""()=>{
      const random=Math.random;
      let seed=141;
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
      try{return volleyTest();}finally{Math.random=random;}
    }""")
    assert not errors, errors
    print(result, flush=True)
    page.close()
    page, errors = page_for(browser, url, True)
    page.evaluate('armTest.start()')
    controls(page, 'touch')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), BASE['Files']) as server, sync_playwright() as pw:
        browser = (pw.firefox.launch(firefox_user_prefs={'webgl.force-enabled': True})
                   if '--firefox' in sys.argv else
                   pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader']))
        print(browser.browser_type.name, browser.version, flush=True)
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            run(browser, f'http://127.0.0.1:{server.server_port}/last-boarding/')
        finally:
            browser.close()
            server.shutdown()
