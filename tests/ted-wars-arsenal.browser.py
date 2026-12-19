"""python tests/ted-wars-arsenal.browser.py — Playwright mit lokalem Chrome."""
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'ted-wars.html').as_uri()
SIZES = [(390, 844), (360, 800), (430, 932), (844, 390), (932, 430), (768, 1024)]
SAFE_AREAS = {(360, 800): dict(top=36, bottom=24), (844, 390): dict(left=46, right=46, bottom=20)}
CONTEXTS = ['grenade', 'duck', 'shotgun', 'rope', 'jetpack', 'teleport', 'pointer']

# Gültige Editor-Karte im isolierten Profil. Ein Fels über dem Chalet dient als Seilanker.
SETUP = """() => {
    const map = {version:1, theme:'classic', seed:23, water:826, name:'Seiltest',
        strokes:[{x:282, y:230, r:36, m:6}], spawns:[{x:282, y:470}], objects:[]};
    localStorage.setItem('ted-wars-maps-v1', JSON.stringify([map]));
    localStorage.setItem('ted-wars-island-v1', JSON.stringify({slot:0,theme:'classic',seed:23}));
    localStorage.setItem('ted-wars-settings-v1', JSON.stringify({sound:false,effects:false}));
}"""

# Nur beobachten. Vom Start über das Ausrüsten bis zur Aktion kommt jede Eingabe vom Touchscreen.
OBSERVE = """() => {
    const render = WarRenderer.prototype.render;
    WarRenderer.prototype.render = function(g, ...rest) {
        if (g.mode === 'training') {window.roundUnderTest = g; window.viewUnderTest = this;}
        return render.call(this, g, ...rest);
    };
}"""


def check_layout(page):
    """Die ganze Trefferfläche muss ins Fenster passen, die Mitte muss erreichbar sein."""
    problems = page.evaluate("""() => {
        const safe = getComputedStyle(document.querySelector('#safeInsets'));
        const selectors = !document.querySelector('#arsenalModal').hidden
            ? '#weaponGrid, #weaponDetail, #equipButton, #closeArsenal'
            : '#topbar button, #cameraTools button, #controls button, #shotPower, ' +
            '#gameHud, #turnBanner, #toast.visible, #targetHint, #powerLabel, #powerValue, #powerHint, ' +
            '#moveCaption, #aimCaption, #activeName, #activeTeam, #activeWeapon';
        const boxes = [], errors = [];
        for (const el of document.querySelectorAll(selectors)) {
            const r=el.getBoundingClientRect();
            if (!r.width || !r.height || getComputedStyle(el).visibility !== 'visible') continue;
            if (r.left < parseFloat(safe.paddingLeft)-1 || r.top < parseFloat(safe.paddingTop)-1 ||
                r.right > innerWidth-parseFloat(safe.paddingRight)+1 ||
                r.bottom > innerHeight-parseFloat(safe.paddingBottom)+1)
                errors.push([el.id,'ausserhalb',r.toJSON()]);
            if (el.matches('button:enabled,input:enabled')) {
                const top=document.elementFromPoint(r.x+r.width/2, r.y+r.height/2);
                if (!el.contains(top)) errors.push([el.id,'verdeckt',top?.id]);
            }
            for (const [name,b] of boxes) {
                const w=Math.min(r.right,b.right)-Math.max(r.left,b.left);
                const h=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
                if (w>1 && h>1) errors.push([el.id,name,w,h]);
            }
            boxes.push([el.id,r]);
        }
        if (visualViewport.scale !== 1) errors.push(['Browser-Zoom', visualViewport.scale]);
        return errors;
    }""")
    assert not problems, problems


def tap_world(page, x, y):
    pos = page.evaluate("""([x,y]) => {
        const r=viewUnderTest, box=r.canvas.getBoundingClientRect();
        const px=box.left+r.ox+x*r.camera.scale, py=box.top+r.oy+y*r.camera.scale;
        if (document.elementFromPoint(px,py)!==r.canvas) throw Error('Zielfeld verdeckt');
        return [px,py];
    }""", [x, y])
    page.touchscreen.tap(*pos)


def finger(page, selector, number=1):
    r = page.locator(selector).bounding_box()
    return dict(id=number, x=r['x'] + r['width']/2, y=r['y'] + r['height']/2)


def touch(cdp, event, *points):
    cdp.send('Input.dispatchTouchEvent', {'type': event, 'touchPoints': list(points)})


def check_cancelled_fire(page, cdp):
    # Start auf dem Auslöser. Keiner der drei Abbrüche darf einen Schuss verursachen.
    fire = finger(page, '#fireButton')
    touch(cdp, 'touchStart', fire)
    touch(cdp, 'touchCancel')
    assert not page.evaluate('roundUnderTest.lastShot')
    touch(cdp, 'touchStart', fire)
    touch(cdp, 'touchMove', dict(fire, y=fire['y']-150))
    touch(cdp, 'touchEnd')
    assert not page.evaluate('roundUnderTest.lastShot')
    page.locator('#fireButton').evaluate("""el => {
        el.addEventListener('pointerdown', e=>window.firePointerId=e.pointerId, {once:true});
        el.addEventListener('lostpointercapture', ()=>window.lostFire=true, {once:true});
    }""")
    touch(cdp, 'touchStart', fire)
    touch(cdp, 'touchMove', dict(fire, x=fire['x']-12))
    page.locator('#fireButton').evaluate('el=>el.releasePointerCapture(firePointerId)')
    touch(cdp, 'touchMove', fire)
    touch(cdp, 'touchEnd')
    assert page.evaluate('window.lostFire && !roundUnderTest.lastShot')


def hold(page, cdp, controls, until, *, cancel=False):
    """Echte gleichzeitige Kontakte im Browser, einschliesslich Pointer-Capture."""
    touch(cdp, 'touchStart', *(finger(page, sel, i+1) for i, sel in enumerate(controls)))
    try:
        page.wait_for_function(f'() => {{const u=roundUnderTest.active; return {until};}}', timeout=2200)
    finally:
        touch(cdp, 'touchCancel' if cancel else 'touchEnd')
    assert not page.locator('#controls .pressed').count()


def fly(page, cdp, weapon):
    check_layout(page)
    assert page.get_attribute('#controls', 'data-mode') == weapon
    assert not page.is_visible('#jumpButton')
    assert not page.is_visible('#shotPower')
    u = page.evaluate('roundUnderTest.active')
    rope = weapon == 'rope'
    up = f"u.rope.length < {u['rope']['length']-12}" if rope else 'u.vy < -100'
    hold(page, cdp, ['#rightButton', '#aimUpButton'], f"u.x > {u['x']+4} && {up}", cancel=True)
    top = page.evaluate('roundUnderTest.active')
    assert top['y'] < u['y']
    down = f"u.rope.length > {top['rope']['length']+8}" if rope else 'u.vy > 0'
    hold(page, cdp, ['#leftButton', '#aimDownButton'], f"u.vx < {top['vx']-20} && {down}")
    page.tap('#fireButton')
    assert page.evaluate('roundUnderTest.canAct && !roundUnderTest.active.rope && !roundUnderTest.active.jetpack')


def exercise(page, cdp, w):
    weapon = w['id']
    page.tap('#arsenalButton')
    tile = page.locator(f'#weaponGrid [data-weapon="{weapon}"]')
    tile.tap()
    assert tile.get_attribute('aria-pressed') == 'true'
    assert page.text_content('#detailDescription') == w['description']
    check_layout(page)
    page.tap('#equipButton')
    assert page.evaluate('roundUnderTest.selectedWeapon.id') == weapon
    assert page.is_visible('#fireButton') and page.is_enabled('#fireButton')
    assert page.text_content('#ammoLabel') == '∞'
    assert page.is_visible('#shotPower') == w['charge']
    fused = w.get('fuse', False) or weapon == 'duck'
    assert page.is_visible('#fuseButton') == fused
    check_layout(page)
    if w['targeted']:
        assert page.get_attribute('#controls', 'data-mode') == 'target'
        assert page.is_visible('#targetHint') and not page.is_visible('#aimUpButton')
        if weapon == 'pointer':
            tap_world(page, 790, 350)
            assert not page.evaluate('roundUnderTest.targetValid')
            page.tap('#fireButton')
            assert page.evaluate('roundUnderTest.canAct && !roundUnderTest.lastShot')
            check_layout(page)
            x, y = page.evaluate("""() => {
                const v=roundUnderTest.units.find(u=>u.character==='diana'); return [v.x-40,v.y-65];
            }""")
        else:
            x, y = 805, 540
        tap_world(page, x, y)
        target = page.evaluate('roundUnderTest.target')
        assert abs(target['x']-x) < 6 and abs(target['y']-y) < 6, target
        assert page.evaluate('roundUnderTest.targetValid && !roundUnderTest.lastShot')
    elif weapon == 'rope':
        tap_world(page, 282, 275)
    elif w['charge'] or weapon in ('shotgun', 'torch', 'laser', 'smg', 'pistol', 'scrap'):
        tap_world(page, 780, 350)
        assert 0 < page.evaluate('roundUnderTest.active.angle') < 20
    if w['charge']:
        box = page.locator('#shotPower').bounding_box()
        page.touchscreen.tap(box['x']+box['width']*.34, box['y']+box['height']/2)
        power = page.evaluate('roundUnderTest.active.power')
        assert .25 < power < .55, power
    if fused:
        page.tap('#fuseButton')
        assert '4 s' in page.inner_text('#fuseButton') and page.evaluate('roundUnderTest.fuse') == 4
    if weapon == 'bazooka':
        check_cancelled_fire(page, cdp)
    if weapon == 'shotgun':
        assert '2' in page.inner_text('#powerValue')
    page.tap('#fireButton')
    if weapon in ('jetpack', 'rope'):
        fly(page, cdp, weapon)
        return
    shot = page.evaluate('roundUnderTest.lastShot')
    assert shot and shot['weapon'] == weapon, page.evaluate('roundUnderTest.message')
    if w['charge']:
        assert shot['power'] == power
    if fused:
        assert page.evaluate('roundUnderTest.projectiles.some(p=>Math.abs(p.age+p.life-4)<.01)')
    if weapon == 'shotgun':
        assert page.evaluate('roundUnderTest.canAct && roundUnderTest.remainingShots===1')
        assert '1' in page.inner_text('#powerValue')
        check_layout(page)
        tap_world(page, 620, 390)
        # Ein Finger hält die Winkelkorrektur, mit dem zweiten feuern.
        touch(cdp, 'touchStart', finger(page, '#aimDownButton'), finger(page, '#fireButton', 2))
        page.wait_for_function('roundUnderTest.active.angle < 7')
        touch(cdp, 'touchEnd')
        assert page.evaluate('roundUnderTest.lastShot.angle') != shot['angle']
        assert page.evaluate('roundUnderTest.remainingShots===0 && roundUnderTest.stats.shots[0]===1')
    if weapon == 'teleport':
        assert abs(page.evaluate('roundUnderTest.active.x')-x) < 78
    if weapon == 'chute':
        assert page.evaluate('roundUnderTest.active.chute')
        page.tap('#jumpButton')
        page.wait_for_function('roundUnderTest.active.floating')
        page.wait_for_function('!roundUnderTest.active.chute && roundUnderTest.active.grounded')
    assert page.evaluate('roundUnderTest.canAct') != w['endsTurn']


def check(browser, size, all_weapons):
    page = browser.new_page(viewport=dict(zip(('width', 'height'), size)), has_touch=True, is_mobile=True)
    page.set_default_timeout(7000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    cdp = page.context.new_cdp_session(page)
    if size in SAFE_AREAS:
        cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': SAFE_AREAS[size]})
    page.add_init_script(f'({SETUP})()')
    page.goto(GAME)
    page.wait_for_selector('#startButton:enabled')
    page.evaluate(OBSERVE)
    for edge, inset in SAFE_AREAS.get(size, {}).items():
        actual = page.locator('#safeInsets').evaluate("(el, edge) => getComputedStyle(el)['padding-'+edge]", edge)
        assert actual == f'{inset}px'
    page.tap('[data-mode=training]')
    page.tap('#startButton')
    weapons = page.evaluate('WAR_WEAPONS')
    assert len({w['id'] for w in weapons}) == len(weapons) == 52
    cases = [w for w in weapons if all_weapons or w['id'] in CONTEXTS]
    for i, w in enumerate(cases):
        try:
            if i:
                page.tap('#pauseButton')
                page.tap('#restartButton')
            page.wait_for_function('window.roundUnderTest?.time > 0 && !roundUnderTest.lastShot && roundUnderTest.canAct')
            exercise(page, cdp, w)
            assert not errors, errors
        except Exception as error:
            raise AssertionError((size, w['id'], errors)) from error
    page.close()
    print(f'OK {size[0]} x {size[1]} mit {len(cases)} Touch-Aktivierungen', flush=True)


def desktop_layout(browser):
    page = browser.new_page(viewport={'width': 1366, 'height': 768})
    page.set_default_timeout(7000)
    page.add_init_script(f'({SETUP})()')
    page.goto(GAME)
    page.wait_for_selector('#startButton:enabled')
    page.click('[data-mode=training]')
    page.click('#startButton')
    assert page.get_attribute('#app', 'data-layout') == 'desktop'
    for weapon in CONTEXTS:
        page.click('#arsenalButton')
        page.click(f'#weaponGrid [data-weapon="{weapon}"]')
        page.click('#equipButton')
        assert not page.is_visible('#shotPower')
        check_layout(page)
    page.close()
    print('OK 1366 x 768 mit Maus und sieben Ausrüstungen', flush=True)


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome')
        print('Chrome', browser.version, flush=True)
        for i, size in enumerate(SIZES):
            check(browser, size, all_weapons=i == 0)
        desktop_layout(browser)
        browser.close()
