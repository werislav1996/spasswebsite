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
    assert page.locator('#menu button').count() == 8
    return page


def new_game(page):
    page.locator('#menu button').first.click()
    page.locator('.list button').first.click()
    page.wait_for_function("document.querySelector('.panel.active .pic')")
    page.wait_for_timeout(610)
    capture(page, 'graphic')
    page.locator('.controls button').last.click()
    assert 'Kühlschrank' in page.locator('.caption').inner_text()
    page.keyboard.press('ArrowLeft')
    assert 'Reg' in page.locator('.caption').inner_text() or 'Montag' in page.locator('.caption').inner_text()
    page.locator('.controls button').nth(2).click()
    page.wait_for_function('window.draws>=3')


def desktop(browser):
    page = open_game(browser)
    capture(page, 'start')
    new_game(page)
    assert not page.locator('#touch').is_visible()
    page.mouse.down(button='right')
    page.wait_for_function('run.scale<1 && run.p.energy<100')
    page.mouse.up(button='right')
    page.wait_for_function('run.scale===1')
    page.keyboard.down('d')
    page.keyboard.press('Space')
    page.keyboard.up('d')
    page.mouse.down()
    page.wait_for_function('run.stats.air>0')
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
            page.mouse.wheel(0, 120)
            page.wait_for_function('run.p.gun===0')
        if i in (0, 4, 5, 7, 8, 10, 11):
            capture(page, 'chapter-' + str(i+1))
        if i == 8:
            fps = page.evaluate("""async()=>{let start=performance.now(),d=draws;
              await new Promise(resolve=>setTimeout(resolve,2500));
              return [(draws-d)*1000/(performance.now()-start),view.renderer.domElement.width,view.renderer.domElement.height]}""")
            print('Warehouse FPS, drawing buffer:', fps)
        costs.append(page.evaluate('view.renderer.info.render.calls'))
        if i < 11:
            page.keyboard.press('Escape')
            page.locator('#overlay .list button').last.click()
    print('Rendered all chapters. Draw calls:', costs)
    # Jump to the last interaction to check the full nine-frame ending and its return path.
    page.evaluate("""()=>{run.phase=2;for(const e of run.enemies)e.hp=0;
      Object.assign(run.p,{x:0,z:-50.7});run.use()}""")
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


def touch(browser):
    page = open_game(browser, True)
    page.set_viewport_size({'width': 390, 'height': 844})
    capture(page, 'touch-menu')
    new_game(page)
    assert page.locator('#touch').is_visible()
    capture(page, 'portrait')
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
    server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/max-pain/index.html'
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
            desktop(browser)
            touch(browser)
            offline(browser)
            browser.close()
    finally:
        server.shutdown()
        print('Page, network and console errors:', ERRORS)
    assert not ERRORS
