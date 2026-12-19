"""Local Chrome checks. Optional --shots DIR writes two three-frame comparisons."""
import argparse
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Control just the production animation clock, without adding a game debug API.
HARNESS = """(motion) => {
  const saved = JSON.parse(localStorage.getItem('tedple-run.save.v2'));
  if (saved.motion !== motion) throw Error('unexpected camera state');
  const raf = window.requestAnimationFrame.bind(window);
  let now = 0, frame;
  performance.now = () => now;
  window.requestAnimationFrame = callback => {
    if (callback.name !== 'loop') return raf(callback);
    frame = callback;
    return -1;
  };
  window.advance = ticks => {
    while (ticks > 0) {
      const step = Math.min(4, ticks);
      now += step * 1000 / 120;
      frame(now);
      ticks -= step;
    }
  };
  window.TedRunModel = class extends TedRunModel {
    constructor(_, levels) {
      super(42, levels);
      window.run = this;
      this.log = [];
    }
    input(action) {
      const ok = super.input(action);
      this.log.push([this._ticks, action, ok]);
      return ok;
    }
  };
  window.TedWorld = class extends TedWorld {
    constructor(el) { super(el); window.world = this; }
    render(m, dt, pose) {
      const contacts = super.render(m, dt, pose);
      if ((m.jump || m.slide) && contacts) throw Error('footfall in flight or slide');
      return contacts;
    }
  };
  window.snapshot = () => [run._ticks, run.distance, run.lane, run.combo, run.danger,
    run.over, run.jump, run.slide, run.tuck, run.fish];
  window.saved = () => JSON.parse(localStorage.getItem('tedple-run.save.v2'));
  window.seek = (windowJump) => {
    // Simulate the intervening metres normally, without drawing every frame.
    const plan = new Map([[48,'right'],[367,'left'],[720,'right'],[1150,'right'],[1497,'up']]);
    while (!run.over) {
      if (!windowJump && run._ticks === 1716) break;
      if (windowJump && run.section.scene === 'escape' && run.sceneTime >= 2.04) break;
      if (run._ticks > 21000) throw Error('missing window');
      if (plan.has(run._ticks)) run.input(plan.get(run._ticks));
      if (windowJump && run._ticks >= 1850) {
        // Decline upgrades to exercise the manual jump through the window.
        for (const power of run.powers) power.taken = true;
        const p = run.prompt;
        if (p?.active && run.section.scene !== 'escape') run.input(p.action);
      }
      run.step(1/120);
      if (run.danger || run.over) throw Error('unexpected hit at ' + run._ticks);
      run.drainEvents();
    }
  };
}"""


def page_for(browser, url, w, h, motion, mobile=False):
    errors = []
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=mobile,
                            is_mobile=mobile, reduced_motion='no-preference' if motion else 'reduce')
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.set_default_timeout(20000)
    page.goto(url)
    page.evaluate(HARNESS, motion)
    return page, errors


def capture(browser, url, motion):
    page, errors = page_for(browser, url + '?clearance=1', 880, 520, motion)
    page.locator('#start').click()
    if motion:
        page.keyboard.press('ArrowLeft')  # skip the one-time intro
    states, shots = [], []
    page.evaluate('seek(false)')
    page.evaluate('advance(13)')
    assert page.evaluate('run._ticks === 1729 && run.prompt?.active && document.querySelector("#cue.now") !== null')
    assert page.locator('#clearance').is_visible()

    def grab():
        states.append(page.evaluate('snapshot()'))
        shots.append(page.screenshot(type='jpeg', quality=90))

    grab()
    page.keyboard.press('ArrowDown')
    page.evaluate('advance(55)')
    assert page.evaluate('run.tuck === 1 && !run.danger')
    grab()
    page.evaluate('advance(37)')
    assert page.evaluate('!run.slide && !run.danger')
    grab()
    page.keyboard.press('o')
    assert page.locator('#clearance').is_hidden()
    page.evaluate('advance(29); seek(true); advance(8)')
    grab()
    page.evaluate('advance(24)')
    assert page.evaluate('run.prompt?.active && !run.effects.ghost')
    page.keyboard.press('ArrowUp')
    page.evaluate('advance(41)')
    assert page.evaluate('run.throughWindow && run.y > 1.25')
    grab()
    page.evaluate('advance(47)')
    assert page.evaluate('!run.jump && !run.danger && !run.over')
    grab()
    log = page.evaluate('run.log')
    print('Camera', motion, 'ticks / metres / lane / combo / danger', [s[:5] for s in states])
    assert not errors, errors
    page.close()
    return states, shots, log


def sheet(browser, dest, rows, labels):
    # Keep all three unmodified browser frames on a common time axis.
    page = browser.new_page(viewport=dict(width=2640, height=1128))
    html = '<style>body{margin:0;background:#102337;color:white;font:24px/44px system-ui}section{display:flex}div{width:880px;text-indent:18px}img{display:block}</style>'
    for state, row in zip(['An', 'Aus'], rows):
        html += '<section>'
        for title, frame in zip(labels, row):
            uri = base64.b64encode(frame).decode('ascii')
            html += f'<div>Kamera {state} · {title}<img src="data:image/jpeg;base64,{uri}"></div>'
        html += '</section>'
    page.set_content(html)
    page.screenshot(path=str(dest), type='jpeg', quality=90)
    page.close()


def controls(browser, url, w, h):
    mobile = w < 1000
    p, errors = page_for(browser, url, w, h, False, mobile)
    p.locator('[data-open=options]').click()
    for setting in ['buttons', 'music', 'effects']:
        p.locator(f'[data-toggle={setting}]').click()
    p.locator('[data-act=back]').click()
    p.locator('#start').click()
    assert p.evaluate('saved().buttons && !saved().effects && !saved().music')
    if mobile:
        session = p.context.new_cdp_session(p)

        def swipe(sign):
            for event, delta in [('touchStart', 0), ('touchMove', 56), ('touchMove', 72), ('touchEnd', None)]:
                points = [] if delta is None else [dict(x=w // 2, y=h // 2 + sign * delta)]
                session.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))

        swipe(-1)
        p.evaluate('advance(81)')
        swipe(1)
    else:
        p.keyboard.down('ArrowUp')
        p.evaluate('advance(81)')
        p.keyboard.down('ArrowUp')
        p.keyboard.up('ArrowUp')
        p.keyboard.down('ArrowDown')
        p.keyboard.down('ArrowDown')
        p.keyboard.up('ArrowDown')
    assert p.evaluate("run.log.length === 2 && run._followUp === 'down'"), p.evaluate('run.log')
    p.evaluate('advance(2)')
    assert p.evaluate('run.slide && !run.jump')
    p.locator('#stop').click()
    assert p.evaluate('run.slide && document.querySelector("#panel").open')
    p.locator('[data-act=resume]').click()
    p.evaluate('advance(76)')
    button = p.locator('[data-move=up]')
    if mobile:
        button.tap()
    else:
        button.click()
    assert p.evaluate("run._followUp === 'up' && run.log.length === 4"), p.evaluate('run.log')
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    assert p.evaluate('!run._followUp')
    p.locator('[data-act=resume]').click()
    p.evaluate('advance(3)')
    assert p.evaluate('!run.jump && !run.slide')
    first_fish = p.evaluate('run.fish')
    p.keyboard.press('p')
    p.locator('[data-act=again]').click()
    assert p.evaluate('saved().runs === 1 && !run.time && !run._followUp')
    assert p.evaluate('saved().bank') == first_fish
    p.evaluate('advance(60)')
    p.keyboard.press('Escape')
    p.locator('[data-act=home]').click()
    assert p.evaluate('saved().runs === 2') and p.evaluate('saved().bank') == first_fish + 1
    p.locator('#start').click()
    assert p.evaluate('saved().runs === 2')
    p.evaluate('run.step(12); advance(4)')
    assert p.evaluate('run.over && saved().runs === 3 && saved().best === Math.floor(run.distance)')
    assert p.evaluate('saved().bank - run.fish') == first_fish + 1
    end_bank = p.evaluate('saved().bank')
    p.evaluate('advance(96)')
    assert p.locator('[data-act=again]').is_visible()
    p.locator('[data-act=again]').click()
    assert p.evaluate('saved().runs === 3 && !run.time && !run._followUp && !run.danger')
    assert p.evaluate('saved().bank') == end_bank
    assert not errors, errors
    print(w, h, 'controls, focus, pause and settlement OK')
    p.close()


def migration(browser, url):
    p = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.add_init_script("""(() => {
      if (!localStorage.getItem('tedple-run.save.v1')) localStorage.setItem('tedple-run.save.v1',
        JSON.stringify({best: 1234, bank: 725, runs: 9, owned: [0, 2], collar: 2, effects: false,
                        music: false, motion: false, hints: false, buttons: true}));
    })()""")
    p.goto(url)
    p.locator('[data-open=records]').tap()
    assert '1234 m' in p.locator('#contents').inner_text()
    p.locator('[data-act=back]').tap()
    p.locator('[data-open=shop]').tap()
    assert p.locator('[data-buy="2"]').get_attribute('aria-pressed') == 'true'
    p.locator('[data-buy="1"]').tap()
    p.locator('[data-act=back]').tap()
    p.locator('[data-open=powers]').tap()
    for kind in ['boost', 'boost', 'ghost', 'magnet', 'can']:
        p.locator(f'[data-upgrade={kind}]').tap()
    p.locator('[data-act=back]').tap()
    p.locator('[data-open=help]').tap()
    assert 'vormerken' in p.locator('#contents').inner_text()
    p.locator('[data-act=back]').tap()
    p.reload()
    data = p.evaluate("JSON.parse(localStorage.getItem('tedple-run.save.v2'))")
    assert (data['bank'], data['best'], data['classic'], data['runs']) == (50, 0, 1234, 9)
    assert data['owned'] == [0, 1, 2] and data['collar'] == 1
    assert data['levels'] == dict(boost=2, ghost=1, magnet=1, can=1)
    assert data['buttons'] and not any(data[k] for k in ['effects', 'music', 'motion', 'hints'])
    assert p.evaluate("JSON.parse(localStorage.getItem('tedple-run.save.v1')).bank") == 725
    assert not errors, errors
    print('v1 to v2, purchases, settings, records and reload OK')
    p.close()


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--shots', type=Path)
    options = args.parse_args()
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/tedple-run/index.html'
    try:
        with sync_playwright() as api:
            browser = api.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
            print('Chrome', browser.version)
            full, a, inputs = capture(browser, url, True)
            reduced, b, other = capture(browser, url, False)
            assert inputs == other and full == reduced
            if options.shots:
                options.shots.mkdir(parents=True, exist_ok=True)
                sheet(browser, options.shots / 'rolltor.jpg', [a[:3], b[:3]], ['Vor dem Tor', 'Unter der Kante', 'Rücken frei'])
                sheet(browser, options.shots / 'fenster.jpg', [a[3:], b[3:]], ['Anlauf', 'Fenstersprung', 'Landung'])
            for size in [(1280, 720), (390, 844), (844, 390)]:
                controls(browser, url, *size)
            migration(browser, url)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
