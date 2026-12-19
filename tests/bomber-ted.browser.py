from pathlib import Path
from playwright.sync_api import Error, sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from tempfile import gettempdir
from functools import partial
import json
import os

root = Path(__file__).resolve().parents[1]
shots = os.getenv('BOMBER_TED_SHOTS')


def launch(pw):
    for channel in ('chrome', None, 'msedge'):
        try:
            browser = pw.chromium.launch(channel=channel, headless=True)
            print(channel or 'chromium', browser.version)
            return browser
        except Error:
            if channel == 'msedge':
                raise


# Drive the game's real frame callback, including input(), HUD and rendering.
# Leave the browser's other animation frames (layout, Playwright) running.
clock = """(() => {
    const raf = requestAnimationFrame.bind(window);
    let frame, now = 1000;
    performance.now = () => now;
    window.requestAnimationFrame = fn => {
        if (fn.name !== 'frame') return raf(fn);
        frame = fn;
        return 0;
    };
    window.subframe = draw => {
        now += 1000/120;
        if (draw) frame(now);
    };
    window.advance = ticks => {
        if (!ticks) frame(now);
        for (let i = 0; i < ticks; i++) frame(now += 1000 / 60);
    };
})();"""


def drills(page, trigger, width):
    page.evaluate("""() => {
        const render = BomberRenderer.prototype.render, event = BomberAudio.prototype.event;
        window.sounds = [];
        BomberRenderer.prototype.render = function(game, ...args) {
            window.observed = game;
            window.view = this;
            return render.call(this, game, ...args);
        };
        BomberAudio.prototype.event = function(e) {
            window.engine = this;
            sounds.push(e.type);
            return event.call(this, e);
        };
        advance(0);
        window.snapshot = () => [observed.time, view.time,
            observed.units.map(u => [u.x, u.y, u.walkPhase, u.alive]),
            observed.bombs.map(b => [b.c, b.r, b.remaining]),
            observed.flames.map(f => [f.c, f.r, f.remaining]),
            ...[view.bombMotions, view.ghosts, view.particles, [...view.motions.values()]]
                .map(effects => effects.map(e => e.life))];
    }""")

    def step(ticks, key=None, shot=None):
        if key:
            page.keyboard.down(key)
        page.evaluate('n => advance(n)', ticks)
        if key:
            page.keyboard.up(key)
        if shot and shots:
            page.screenshot(path=str(Path(shots) / f'{width}-{shot}.png'))

    def start(name, character='ted'):
        page.select_option('#trainingDrill', name)
        step(0)
        if shots and name == 'chain':
            page.screenshot(path=str(Path(shots) / f'{width}-menu.png'))
        trigger('#startButton')
        step(0)
        assert page.evaluate('[observed.character, observed.seed, observed.arenaName, observed.drill.status]') == [
            character, 0, 'Klassik', 'active']

    def menu():
        trigger('#pauseButton')
        trigger('#pauseMenuButton')

    def freeze(button, close):
        trigger(button)
        before = page.evaluate('snapshot()')
        assert not page.evaluate('engine.playing || engine._voices.size')
        step(30)
        assert page.evaluate('snapshot()') == before
        count = page.evaluate('sounds.length')
        trigger(close)
        assert page.evaluate('engine.playing && sounds.length') == count
        assert page.evaluate('snapshot()') == before

    trigger('#soundButton')
    assert page.locator('#trainingDrill option').count() == 4
    start('corner')
    page.wait_for_function("engine.context?.state === 'running'")
    assert page.evaluate('engine.enabled && engine.unlocked')
    page.keyboard.press('Space')
    step(18, 'ArrowRight', 'corner-1')
    step(7, 'ArrowDown', 'corner-2')
    step(13, 'ArrowDown', 'corner-3')
    assert page.evaluate('Math.abs(observed.player.x - 3.5) < 1e-6 && observed.player.y > 2.5')
    step(112, shot='corner-4')
    assert page.evaluate("observed.flames.length > 0 && observed.player.alive && observed.drill.status === 'active'")
    step(28)
    assert page.evaluate("observed.drill.status === 'won'")
    trigger('#retryDrill')
    assert page.evaluate("observed.drill.status === 'active' && !observed.time && !observed.bombs.length && !observed.flames.length && observed.player.x === 1.5")
    menu()

    start('chain')
    page.keyboard.press('Space')
    step(25, 'd')
    page.keyboard.press('Space')
    step(25, 's')
    step(13, 'a')
    step(86, shot='chain-1')
    assert page.evaluate('observed.bombs.length === 2 && !observed.flames.length')
    step(1, shot='chain-2')
    assert page.evaluate('!observed.bombs.length && observed.flames.length && observed.player.alive')
    step(12, shot='chain-3')
    step(16, shot='chain-4')
    assert page.evaluate("observed.drill.status === 'won'")
    menu()

    start('exit', 'martin')
    for wait in (134, 0):
        step(13, 'ArrowLeft')
        page.keyboard.press('Space')
        step(13, 'ArrowRight')
        step(1, 'ArrowLeft')
        step(wait, shot='kick-1' if wait else None)
        assert page.evaluate('observed.bombs[0].c === 10')
        page.keyboard.press('e')
        step(0, shot='kick-2' if wait else None)
        assert page.evaluate('observed.bombs[0].c === 9 && view.bombMotions.length === 1')
        if wait:
            assert page.evaluate('view.bombMotions[0].life <= observed.bombs[0].remaining + 1e-6')
            freeze('#pauseButton', '#resumeButton')
            step(1, shot='kick-3')
            assert page.evaluate('observed.bombs[0].remaining > 0 && observed.bombs[0].remaining < .017')
            step(1, shot='kick-4')
            assert page.evaluate("""!view.bombMotions.length && !observed.bombs.length &&
                observed.flames.some(f => f.c === 9 && f.r === 1) && view.ghosts.length > 0""")
            freeze('#helpButton', '#closeHelp')
            step(100)
            assert page.evaluate("observed.drill.status === 'lost'")
            trigger('#retryDrill')
        else:
            step(26, 'ArrowDown')
            step(140)
            assert page.evaluate("observed.drill.status === 'won'")
    page.keyboard.press('r')
    assert page.evaluate("observed.drill.status === 'active' && !observed.time")
    # Distinct IDs may occupy the same target cell across a collapse or retry.
    page.evaluate("""() => {
        const kick = {type:'ability', character:'martin', from:{c:10,r:1}, to:{c:9,r:1}};
        view.event({...kick, bombId:'instant', remaining:0});
        if (view.bombMotions.length) throw Error('trail for an already burning bomb');
        view.event({...kick, bombId:'first', remaining:1/60});
        view.event({...kick, bombId:'second', remaining:1});
        view.event({type:'collapse', cells:[kick.to], bombIds:['first']});
        if (view.bombMotions.length!==1 || view.bombMotions[0].bombId!=='second')
            throw Error('wrong bomb removed on collapse');
    }""")
    trigger('#retryDrill')
    assert page.evaluate('!view.bombMotions.length')
    menu()
    page.select_option('#trainingDrill', '')
    assert page.input_value('#trainingArena') == '3'
    assert page.get_attribute('[data-character=diana]', 'aria-pressed') == 'true'


def check_render_rates(page):
    # The 25th tick falls between 30 Hz frames. Send DOM events at their
    # original timestamps, so a late frame must not apply them retroactively.
    runs = page.evaluate("""() => [30,60,120].map(hz => {
        const g=observed, trace=[], original=g.onEvent;
        g.onEvent=e=>{
            if (e.type==='explode') trace.push([e.type,e.time,e.cells]);
            if (e.type==='ko') trace.push([e.type,e.character]);
            if (e.type==='roundEnd') trace.push([e.type,e.result.winner]);
            original(e);
        };
        g.start({seed:0, character:'ted'});
        g.phase='playing';
        Object.assign(g.player,{speed:4.8,range:3,bombMax:2});
        for (const u of g.units) u._ai.nextThink=Infinity;
        [[1.5,3.5],[3.5,3.5],[3.5,1.5]].forEach(([x,y],i)=>Object.assign(g.units[i+1],{x,y}));
        const input=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
        const place=()=>{input('Space'); input('Space',false);};
        place(); input('ArrowRight');
        for (let t=1;t<=300;t++) {
            subframe(t%(120/hz)===0);
            if (t===50) {input('ArrowRight',false); place(); input('ArrowDown');}
            if (t===100) {input('ArrowDown',false); input('ArrowLeft');}
            if (t===126) input('ArrowLeft',false);
            if (t%4===0) trace.push([t,g.player.x,g.player.y]);
        }
        g.onEvent=original;
        return trace;
    })""")
    assert runs[0] == runs[1] == runs[2]
    assert ['roundEnd', 'ted'] in runs[0]
    assert sum(row[0]=='ko' for row in runs[0]) == 3
    assert sum(row[0]=='explode' for row in runs[0]) == 2


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/bomber-ted.html'%server.server_port
try:
    with sync_playwright() as pw:
        browser=launch(pw)
        for width,height in [(1366,768),(360,800),(844,390)]:
            mobile=width<1000
            page=browser.new_page(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.goto(url)
            page.wait_for_selector('#app[data-screen=menu]',state='attached')
            page.evaluate("""() => {
                const orig=BomberGame.prototype.start;
                BomberGame.prototype.start=function(o){window.observed=this;return orig.call(this,o)};
            }""")
            def trigger(sel):
                el=page.locator(sel)
                if mobile:el.tap()
                else:el.click()
            trigger('#soundButton')
            trigger('[data-character=diana]')
            trigger('[data-mode=training]')
            assert page.locator('#trainingArena option').count()==6
            page.select_option('#trainingArena','3')
            trigger('#startButton')
            page.wait_for_function("window.observed?.arenaName==='Inseln' && observed.mode==='training'")
            if mobile:
                cdp=page.context.new_cdp_session(page)
                def point(selector, finger):
                    box=page.locator(selector).bounding_box()
                    return {'id':finger,'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
                pad, action=point('#leftButton',1),point('#bombButton',2)
                cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pad]})
                cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[pad,action]})
                assert page.evaluate("document.querySelectorAll('#controls .pressed').length===2")
                page.wait_for_function('observed.player.x<11')
                cdp.send('Input.dispatchTouchEvent',{'type':'touchCancel' if width==360 else 'touchEnd','touchPoints':[]})
            else:
                page.keyboard.down("ArrowLeft")
                page.keyboard.press("Space")
                page.wait_for_function('observed.player.x<11')
                page.keyboard.up("ArrowLeft")
            assert page.evaluate("observed.bombs.length===1 && !document.querySelector('#controls .pressed')")
            stopped=page.evaluate('observed.player.x')
            page.wait_for_timeout(850)
            assert page.evaluate('observed.player.x')==stopped
            page.screenshot(path=str(Path(gettempdir())/f'bomber-qa-{width}.png'))
            for selector in ['#scene','#playerInfo','#pauseButton','#bombButton','#specialButton','#scoreCards']+(['#dpad'] if mobile else []):
                box=page.locator(selector).bounding_box()
                assert box and box['x']>=0 and box['x']+box['width']<=width and box['y']>=0 and box['y']+box['height']<=height, (selector,box)
            trigger('#pauseButton')
            t=page.evaluate('observed.time')
            page.wait_for_timeout(100)
            assert t==page.evaluate('observed.time')
            trigger('#resumeButton')
            page.wait_for_function('t=>observed.time>t',arg=t)
            page.add_init_script(clock)
            page.reload()
            page.wait_for_selector('#trainingArena')
            assert page.input_value('#trainingArena')=='3'
            assert not json.loads(page.evaluate("localStorage.getItem('bomber-ted-v1')"))['sound']
            drills(page,trigger,width)
            trigger('[data-mode=arcade]')
            trigger('[data-character=ted]')
            trigger('#startButton')
            page.evaluate('advance(1)')
            page.wait_for_function("document.querySelector('#announcementText').textContent.startsWith('RUNDE 1')")
            print(width,height,page.locator('#announcementText').inner_text())
            page.screenshot(path=str(Path(gettempdir())/f'bomber-arcade-{width}.png'))
            if not mobile:
                check_render_rates(page)
            assert not errors,errors
            page.context.close()
        browser.close()
finally:
    server.shutdown()
    server.server_close()
