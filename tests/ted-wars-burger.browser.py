"""python tests/ted-wars-burger.browser.py — Playwright, lokales Chrome und echte Touch-Events."""
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'ted-wars.html').as_uri()
SIZES = [(360, 800), (390, 844), (430, 932), (844, 390), (932, 430), (768, 1024)]
# Editor-Karte mit freiem Himmel, Start im Tal. Die Uhr steuert nur den Browser.
# Die Spielschleife berechnet Flug, Rückzug und Kollisionen unverändert.
SETUP = """() => {
    const map={version:1, theme:'classic', name:'Probeflug', seed:7, water:826,
      strokes:[], objects:[], spawns:[{x:800,y:658}]};
    localStorage.setItem('ted-wars-maps-v1',JSON.stringify([map]));
    localStorage.setItem('ted-wars-island-v1',JSON.stringify({theme:'classic',seed:7,slot:0}));
    localStorage.setItem('ted-wars-settings-v1',JSON.stringify({sound:false,effects:false}));
}"""
OBSERVE = """() => {
    const render=WarRenderer.prototype.render;
    WarRenderer.prototype.render=function(g,...args){
      if(g.mode==='training'){window.match=g;window.view=this;}
      return render.call(this,g,...args);
    };
    window.contacts=[];
    for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
      document.addEventListener(name,e=>{
        if(e.target.id==='burgerStick'&&e.isTrusted&&e.pointerType==='touch')
          contacts.push([e.type,e.pointerId]);
      },true);
    }
}"""


def place(page, selector, x=0, y=0):
    box = page.locator(selector).bounding_box()
    assert box, selector
    return (box['x'] + box['width'] * (.5 + .37*x), box['y'] + box['height'] * (.5 + .37*y))


def tick(page, frames):
    for _ in range(frames):
        page.clock.fast_forward(80)


def setup(browser, size, touch=True):
    page = browser.new_page(viewport=dict(zip(('width', 'height'), size)), has_touch=touch, is_mobile=touch)
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    safe = {(360,800): dict(top=36,bottom=24), (844,390): dict(left=46,right=46,bottom=20)}
    if size in safe:
        session = page.context.new_cdp_session(page)
        session.send('Emulation.setSafeAreaInsetsOverride', {'insets': safe[size]})
    page.add_init_script(f'({SETUP})()')
    page.clock.install()
    page.goto(GAME)
    page.wait_for_selector('#startButton:enabled')
    page.evaluate(OBSERVE)
    press = page.tap if touch else page.click
    press('[data-mode=training]')
    press('#startButton')
    press('#arsenalButton')
    press('#weaponGrid [data-weapon=burger]')
    press('#equipButton')
    if not touch:
        press('#overviewButton')
    page.wait_for_function("window.match?.selectedWeapon.id==='burger' && view.camera.scale===view._overviewScale")
    x, y = page.evaluate("""() => {
        const b=view.canvas.getBoundingClientRect();
        return [b.left+view.ox+match.active.x*view.camera.scale,b.top+view.oy+225*view.camera.scale];
    }""")
    (page.touchscreen.tap if touch else page.mouse.click)(x, y)
    assert abs(page.evaluate('match.active.angle')-90) < 2
    page.clock.pause_at(datetime.fromtimestamp((page.evaluate('Date.now()')+300)/1000, timezone.utc))
    if touch:
        page.touchscreen.tap(*place(page, '#fireButton'))
    else:
        page.keyboard.down('Space')
        tick(page, 10)
        page.keyboard.up('Space')
    assert page.get_attribute('#controls', 'data-mode') == 'burger'
    assert page.is_visible('#burgerStick') == touch
    assert ('Burger mit dem Stick lenken' if touch else 'Pfeiltasten') in page.inner_text('#flightHint')
    assert page.evaluate('!!match.burgerFlight && !match.canAct && !match.canMove')
    assert not any(page.is_visible(i) for i in ['#fireButton', '#arsenalButton', '#jumpButton', '#cameraTools'])
    assert page.evaluate('flightProgress.max===4 && flightProgress.value>3.9')
    page.evaluate('window.launched=match.burgerFlight')
    return page, errors


def sample(page):
    result = page.evaluate("""() => {
      const g=match, p=g.burgerFlight, c=view.camera;
      if(!p)return {phase:g.phase,time:g.time};
      const px=view.ox+p.x*c.scale,py=view.oy+p.y*c.scale;
      return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,age:p.age,left:p.life,retreat:g.retreatTime,
        ux:g.active.x,uy:g.active.y,manual:view.manual,visible:px>8&&px<view.width-8&&py>8&&py<view.height-8,
        timeLeft:flightProgress.value,zoom:visualViewport.scale,look:c.x-p.x};
    }""")
    assert result.get('visible') and not result['manual'], result
    assert result['zoom'] == 1 and abs(result['left']-result['timeLeft']) < .02, result
    return result


def touch_direction(page, cdp, kind, x=0, y=0, extra=False):
    points = []
    if kind in ('touchStart', 'touchMove'):
        px, py = place(page, '#burgerStick', x, y)
        points.append(dict(id=1, x=px, y=py))
        if extra:
            sx, sy = place(page, '#scene')
            points.extend([dict(id=2, x=sx, y=sy), dict(id=3, x=sx+55, y=sy-20)])
    # Chrome stellt zusammengefasste Bewegungen erst im nächsten Compositor-Bild zu.
    # Erst danach darf die kontrollierte Spieluhr weiterlaufen.
    count = page.evaluate('contacts.length')
    cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})
    if kind == 'touchMove':
        page.wait_for_function("n => contacts.slice(n).some(([t])=>t==='pointermove'||t==='lostpointercapture')", arg=count, polling=10)


def layout(page):
    assert page.evaluate("""() => {
      const items=['#burgerStick','#flightHint','#flightTime','#flightProgress','.flight-heading span',
        '#burgerIcon','#scene','#gameHud','#pauseButton'].map(s=>document.querySelector(s));
      const boxes=items.map(e=>e.getBoundingClientRect());
      const safe=getComputedStyle(safeInsets);
      return boxes.every((b,i)=>b.width && b.height && b.left>=parseFloat(safe.paddingLeft) &&
        b.top>=parseFloat(safe.paddingTop) && b.bottom<=innerHeight-parseFloat(safe.paddingBottom) &&
        b.right<=innerWidth-parseFloat(safe.paddingRight) && !boxes.slice(i+1).some(r=>
          Math.min(b.right,r.right)-Math.max(b.left,r.left)>1 && Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1)) &&
        document.elementFromPoint(boxes[0].x+boxes[0].width/2,boxes[0].y+boxes[0].height/2)===burgerStick;
    }""")


def directions(browser, size):
    page, errors = setup(browser, size)
    cdp = page.context.new_cdp_session(page)
    layout(page)
    tick(page, 15)
    # Bereits im Rückzug nach oben lenken, damit für den späten Test Zeit in der Luft bleibt.
    before = sample(page)
    touch_direction(page, cdp, 'touchStart', 0, -1)
    tick(page, 6)
    assert sample(page)['vy'] < before['vy']-130
    touch_direction(page, cdp, 'touchEnd')
    tick(page, 6)
    a = sample(page)
    assert a['age'] > 2 and a['retreat'] == 0 and a['timeLeft'] < 2, a
    assert '1,' in page.inner_text('#flightTime')
    touch_direction(page, cdp, 'touchStart', 1, 0, extra=True)
    tick(page, 2)
    b = sample(page)
    assert b['vx'] > a['vx']+120 and b['x'] > a['x'] and b['look'] > 0, (a, b)
    touch_direction(page, cdp, 'touchEnd')
    touch_direction(page, cdp, 'touchStart', -1, 0)
    tick(page, 5)
    c = sample(page)
    assert c['vx'] < -100 and c['x'] < b['x'], (b, c)
    touch_direction(page, cdp, 'touchMove', 0, -1)
    tick(page, 5)
    d = sample(page)
    assert d['vy'] < c['vy']-200 and d['vy'] < 0, (c, d)
    touch_direction(page, cdp, 'touchMove', 0, 1)
    tick(page, 4)
    e = sample(page)
    assert e['vy'] > d['vy']+250 and e['y'] > d['y'], (d, e)
    touch_direction(page, cdp, 'touchMove', 1, -1)
    tick(page, 2)
    f = sample(page)
    assert f['vx'] > e['vx']+75 and f['vy'] < e['vy']-30, (e, f)
    assert all((v['ux'],v['uy']) == (before['ux'],before['uy']) for v in (a,b,c,d,e,f))
    touch_direction(page, cdp, 'touchCancel')
    assert page.evaluate("contacts.some(([t])=>t==='pointercancel') && !stickKnob.style.transform")
    tick(page, 1)
    assert abs(sample(page)['vx']-f['vx']) < 3
    touch_direction(page, cdp, 'touchStart', 0, -1)
    tick(page, 6)
    assert page.evaluate('launched.dead && Math.abs(launched.age-4)<.001 && !match.burgerFlight && !stickKnob.style.transform')
    assert not page.is_visible('#flightPanel')
    touch_direction(page, cdp, 'touchEnd')
    assert not errors, errors
    page.close()
    print('OK', size, 'vier Richtungen nach Rückzug, Diagonale, Multitouch, Abbruch', flush=True)


def lifecycle(browser):
    page, errors = setup(browser, SIZES[1])
    cdp = page.context.new_cdp_session(page)
    tick(page, 3)
    touch_direction(page, cdp, 'touchStart', 1, 0)
    tick(page, 2)
    # Eine Bewegung übernimmt das zunächst vorgemerkte Capture.
    touch_direction(page, cdp, 'touchMove', 1, -.4)
    page.evaluate("burgerStick.releasePointerCapture(contacts.at(-1)[1])")
    touch_direction(page, cdp, 'touchMove', 0, 1)
    assert page.evaluate("contacts.some(([t])=>t==='lostpointercapture') && !stickKnob.style.transform")
    touch_direction(page, cdp, 'touchEnd')
    touch_direction(page, cdp, 'touchStart', -1, 0)
    tick(page, 2)
    page.keyboard.press('p')
    paused = page.evaluate('match.time')
    tick(page, 3)
    assert page.evaluate('match.time') == paused and not page.is_visible('#burgerStick')
    touch_direction(page, cdp, 'touchEnd')
    page.touchscreen.tap(*place(page, '#resumeButton'))
    assert page.is_visible('#burgerStick') and page.evaluate('!stickKnob.style.transform')
    vx = sample(page)['vx']
    tick(page, 2)
    assert abs(sample(page)['vx']-vx) < 3
    # Halten bis zum frühen Einschlag darf die Figur danach nicht bewegen.
    touch_direction(page, cdp, 'touchStart', 0, 1)
    for _ in range(18):
        tick(page, 1)
        if not page.evaluate('!!match.burgerFlight'):
            break
    assert not page.is_visible('#burgerStick') and page.evaluate('!stickKnob.style.transform')
    assert page.evaluate('launched.dead && launched.age<2 && match.canMove')
    touch_direction(page, cdp, 'touchEnd')
    tick(page, 52)
    assert page.evaluate('match.turnNumber===2 && match.canAct && match.active.vx===0')
    page.touchscreen.tap(*place(page, '#pauseButton'))
    page.touchscreen.tap(*place(page, '#restartButton'))
    tick(page, 2)
    assert page.evaluate('match.turnNumber===1 && !match.burgerFlight && !match.lastShot')
    assert not errors, errors
    page.close()
    print('OK Capture-Verlust, Pause, Fortsetzen, Einschlag, Zugwechsel und Neustart', flush=True)


def replay_isolation(browser):
    page = browser.new_page(viewport={'width':390, 'height':844}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    settings = SETUP.replace('effects:false', 'effects:true')
    page.add_init_script(f'({settings})()')
    page.goto(GAME)
    page.wait_for_selector('#startButton:enabled')
    page.evaluate(OBSERVE)
    for selector in ['[data-mode=training]', '#startButton', '#arsenalButton', '[data-weapon=board]', '#equipButton', '#fireButton']:
        page.tap(selector)
    page.wait_for_selector('#replaySkip:visible', timeout=8000)
    assert not any(page.is_visible(sel) for sel in ('#burgerStick', '#fireButton', '#jumpButton', '#cameraTools'))
    before = page.evaluate('[match.time,match.turnNumber,match.active.x,match.active.y,match.stats.shots]')
    page.keyboard.down('ArrowRight')
    page.touchscreen.tap(*place(page, '#scene'))
    page.wait_for_timeout(120)
    assert before == page.evaluate('[match.time,match.turnNumber,match.active.x,match.active.y,match.stats.shots]')
    page.tap('#replaySkip')
    page.wait_for_function('match.turnNumber===2')
    page.wait_for_timeout(140)
    assert page.evaluate('match.canMove && !match.active.vx && !match.burgerFlight')
    page.keyboard.up('ArrowRight')
    assert not errors, errors
    page.close()
    print('OK Wiederholung ohne Übernahme der Eingabe', flush=True)


def desktop(browser):
    page, errors = setup(browser, (1366, 768), False)
    tick(page, 4)
    a = sample(page)
    page.keyboard.down('ArrowRight')
    page.keyboard.down('ArrowDown')
    page.keyboard.press('Enter')
    page.keyboard.press('m')
    page.keyboard.press('c')
    page.mouse.wheel(0, 360)
    tick(page, 3)
    b = sample(page)
    assert b['vx'] > a['vx']+170 and b['vy'] > a['vy']+240
    assert b['ux']==a['ux'] and b['uy']==a['uy']
    assert page.evaluate("overviewButton.getAttribute('aria-pressed')==='false' && cameraButton.getAttribute('aria-pressed')==='false'")
    page.keyboard.up('ArrowRight')
    page.keyboard.up('ArrowDown')
    page.keyboard.press('p')
    page.mouse.click(*place(page, '#restartButton'))
    tick(page, 2)
    assert page.evaluate('!match.burgerFlight && !match.lastShot && match.canAct && !match.active.vx')
    assert not errors, errors
    page.close()
    print('OK Desktop, Pfeiltasten, Kamerasperre und Neustart im Flug', flush=True)


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome')
        print('Chrome', browser.version, flush=True)
        for size in SIZES:
            directions(browser, size)
        lifecycle(browser)
        desktop(browser)
        replay_isolation(browser)
        browser.close()
