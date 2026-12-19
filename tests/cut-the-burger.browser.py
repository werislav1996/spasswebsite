"""Optional integration run with Python Playwright and a local Chrome installation.

Run python tests/cut-the-burger.browser.py from the repository root.
Pass --channel chromium for Playwright's bundled Chromium instead.
No server, network access or persistent user profile is needed.
"""

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
URL = (HERE.parent / "cut-the-burger.html").as_uri()
ROUTES = json.loads((HERE / "cut-the-burger.routes.json").read_text(encoding="utf8"))

# A shared monotonic clock for real page handlers and RAF, including coalesced
# samples. Only the browser clock is controlled, never the solver or its state.
CLOCK = r"""
let frames = [];
window.now = 1000;
performance.now = () => now;
window.requestAnimationFrame = callback => frames.push(callback);
window.advanceFrame = ms => {
  now += ms;
  const callbacks = frames;
  frames = [];
  for (const callback of callbacks) callback(now);
};
window.point = (type, p, pointer='touch', id=1, samples=[]) => {
  const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
  function make(sample) {
    const pos = cutBurger.renderer.worldToScreen(sample.x, sample.y);
    const event = new PointerEvent(type, {
      bubbles:true, cancelable:true, clientX:rect.left+pos.x, clientY:rect.top+pos.y,
      pointerType:pointer, pointerId:id, button:0
    });
    Object.defineProperty(event, 'timeStamp', {value:sample.at ?? now});
    return event;
  }
  const event = make(p);
  if (document.elementFromPoint(event.clientX,event.clientY) !== canvas)
    throw Error('covered target '+type);
  if (samples.length)
    Object.defineProperty(event, 'getCoalescedEvents', {value:() => samples.map(make)});
  canvas.dispatchEvent(event);
};
"""

PLAY = r"""
({ routes, campaign, pointer }) => {
  const app = window.cutBurger, el = id => document.getElementById(id);
  function check(ok, message) {
    if (!ok) throw Error(app.engine.level.id + ' / ' + app.engine.layout + ' / ' + message);
  }
  advanceFrame(0);
  el('btn-levels').click();
  check(document.querySelectorAll('[data-pick]').length === 40, 'picker');
  check(document.querySelectorAll('[data-course]').length === 7, 'worlds');
  check(document.querySelectorAll('.route-marks:not([hidden])').length === 0, 'premature routes');
  el('btn-levels-close').click();
  el('btn-start').click();
  el('btn-pause').click();
  el('btn-pause-levels').click();
  el('btn-levels-close').click();
  el('btn-resume').click();
  const expected = innerWidth > innerHeight ? 'landscape' : 'portrait';
  const alternate = {10:['a .7b','a 1.5b'], 36:['a 1return']};
  function serve(route) {
    const e = app.engine, [portrait, landscape=portrait] = route;
    let elapsed = 0;
    for (const token of (expected === 'portrait' ? portrait : landscape).split(' ')) {
      const [, seconds, id] = token.match(/^([\d.]*)([a-z]+)$/);
      const end = Math.round(Number(seconds)*1000);
      while (elapsed < end) {
        const delta = Math.min(100, end-elapsed);
        advanceFrame(delta);
        elapsed += delta;
      }
      const rope = e.ropes.find(r => r.id === id);
      const target = rope ? e.getRopePoints(rope)[3] :
        [...e.blowers, ...e.bubbles, ...e.controls].find(v => v.id === id);
      check(target, 'missing target '+id);
      const before = e.cutCount + e.activationCount;
      point('pointerdown', target, pointer);
      point('pointerup', target, pointer);
      check(e.cutCount + e.activationCount === before+1 && e.actions.includes(id), 'input '+id);
    }
    while (elapsed < 20000 && e.phase === 'playing') {
      advanceFrame(100);
      elapsed += 100;
    }
    check(e.phase === 'won' && e.collected === 3, 'failed or stuck');
    for (let n=0; n<15; n++) advanceFrame(100);
    check(app.successReady && !el('success-panel').hidden, 'success receipt');
  }
  for (const [i, level] of CB.LEVELS.entries()) {
    if (!campaign) {
      app.openLevels();
      const pick = document.querySelector('[data-pick="'+i+'"]');
      pick.closest('details').open = true;
      pick.click();
    }
    el('btn-retry').click();
    advanceFrame(0);
    const e = app.engine;
    check(e.levelIndex === i && e.layout === expected && !app.paused, 'wrong puzzle');
    check(e.collected === 0 && e.cutCount === 0 && e.activationCount === 0, 'restart');
    for (let stage=1; stage<=3; stage++) {
      el('btn-hint').click();
      const note = el('hint-text');
      check(!note.hidden && note.textContent && e.hintStage === stage, 'hint stage');
      check(note.scrollHeight <= note.clientHeight+1, 'hint clipped');
    }
    el('btn-hint').click();
    serve((campaign && alternate[i]) || routes[level.id]);
    const retry = el('btn-route-retry');
    check(retry.hidden === !alternate[i], 'route button');
    if (alternate[i]) {
      const pair = i === 10 ? ['bubble','swing'] : ['right','left'];
      check(app.progress.routes[level.id].join() === pair[Number(campaign)], 'wrong stamp');
      check(el('route-result').innerText && retry.scrollWidth <= retry.clientWidth+1, 'receipt');
      if (!campaign) {
        retry.click();
        advanceFrame(0);
        const fresh = app.engine;
        check(fresh !== e && fresh.levelIndex === i && fresh.time === 0, 'route retry');
        check(!fresh.burger.spin && !fresh.burger.vx && !fresh.burger.vy && !fresh.cutCount, 'momentum');
        serve(alternate[i]);
        check(app.progress.routes[level.id].length === 2, 'second stamp');
      }
    }
    el('btn-next').click();
    if (app.mode === 'result' && campaign) {
      check(app.progress.bestCourses[app.round.courseId], 'missing course record');
      if (i < CB.LEVELS.length-1) el('btn-next-course').click();
    }
  }
  check(el('result-title').textContent === 'Goldene Schürze!', 'award');
  const saved = JSON.parse(localStorage.getItem('cutBurger.progress.v3'));
  check(saved.best.reduce((x,y) => x+y,0) === 120 && saved.done.every(Boolean), 'save');
  if (campaign) check(Object.keys(saved.bestCourses).length === 7, 'course records');
  app.openLevels();
  check(document.querySelectorAll('.route-marks span').length === 4, 'visible routes');
  check(document.querySelectorAll('[data-earned=true]').length === (campaign ? 2 : 4), 'stamp count');
  return expected;
}
"""


SWIPE = r"""
([hz, fps]) => {
  const app = cutBurger, seen = [];
  app.replayLevel(10);
  advanceFrame(0);
  const e = app.engine, renderer = app.renderer, onEvent = renderer.onEvent;
  if (renderer.scale !== .6) throw Error('unexpected scale '+renderer.scale);
  renderer.onEvent = function(event) {
    seen.push(event);
    onEvent.call(this, event);
  };
  const start = now, at = t => start + 1000*t/120;
  const pos = t => ({x:140+205*t/32, y:129});
  point('pointerdown', pos(0));
  for (let t=1; t<=32; t++) {
    now = at(t);
    if (t%(120/fps) === 0) advanceFrame(0);
    if (t%(120/hz) === 0) point('pointermove', pos(t));
  }
  const beforeUp = e.cutCount;
  point('pointerup', pos(32));
  function advanceTo(t) {
    while (now+1e-6 < at(t) && e.phase === 'playing')
      advanceFrame(Math.min(100, at(t)-now));
  }
  for (const [t, target] of [[420, e.blowers[0]], [720, e.bubbles[0]]]) {
    advanceTo(t);
    if (e.phase !== 'playing') break;
    point('pointerdown', target);
    point('pointerup', target);
  }
  advanceTo(2400);
  renderer.onEvent = onEvent;
  const events = type => seen.filter(ev => ev.type === type);
  return {
    cuts:events('cut').map(ev => [ev.ropeId, Math.round(ev.time*120)]), beforeUp,
    fries:new Set(events('fry').map(ev => ev.id)).size, pickups:events('fry').length,
    catches:events('catch').length, losses:events('lost').length, phase:e.phase
  };
}
"""

GESTURES = r"""
() => {
  const app = cutBurger, start = {x:130,y:150}, end = {x:353,y:150};
  function fresh() {app.retry(); advanceFrame(0);}
  function check(ok, why) {if (!ok) throw Error(why);}
  for (const reason of ['pointercancel','lostpointercapture','blur','pause','retry','multi']) {
    fresh();
    point('pointerdown', start);
    now += 3;
    point('pointermove', {x:215,y:150});  // crosses A, still pending before the tick
    if (reason === 'pause') {app.pause(true); app.pause(false);}
    else if (reason === 'retry') fresh();
    else if (reason === 'blur') window.dispatchEvent(new Event('blur'));
    else if (reason === 'multi') {
      point('pointerdown', end, 'touch', 2);
      point('pointerup', end, 'touch', 2);
    } else point(reason, start);
    now += 30;
    point('pointermove', end);
    point('pointerup', end);
    advanceFrame(100);
    check(!app.engine.cutCount && !app.pointer && !app.multi && !app.stroke.length, reason);
  }
  // Only the intermediate sample reaches A. The parent repeats the last sample.
  fresh();
  point('pointerdown', start);
  now += 1000/30;
  point('pointermove', start, 'touch', 1, [{x:215,y:150,at:now-1000/60},start]);
  check(app.engine.actions.join('') === 'a', 'coalesced turn');
  point('pointerup', start);
  fresh();
  point('pointerdown', end);
  now += 1000/30;
  point('pointerup', start);
  check(app.engine.actions.join('') === 'ba', 'final up segment');
  fresh();
  const a = app.engine.getRopePoints('a')[3], still = {x:280,y:222};
  point('pointerdown', a);
  point('pointerup', a);
  point('pointerdown', still);
  for (let i=0; i<8; i++) advanceFrame(100);
  check(app.engine.time > .7, 'finger froze time');
  point('pointerup', still);
  check(app.engine.actions.join('') === 'a', 'stationary pointer cut the swinging B');
  fresh();
  const label = app.renderer.actionLabelTargets.find(t => t.id === 'air');
  check(label && !app.engine.getActionAt(label.x,label.y,20), 'isolated label');
  point('pointerdown', label);
  point('pointerup', label);
  check(app.engine.activationCount === 1 && !app.engine.actions.includes('air'), 'blower label tap');
  fresh();
  point('pointerdown', start);
  return app.round.attempts;
}
"""


def open_game(browser, width, height, *, controlled=True, motion="no-preference"):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 1000,
                            reduced_motion=motion)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append(req.url))
    if controlled:
        page.add_init_script(CLOCK)
    page.goto(URL)
    page.wait_for_function("window.cutBurger", polling=50, timeout=5000)
    return page, errors


def check_swipes(browser, motion):
    page, errors = open_game(browser, 400, 844, motion=motion)
    assert page.evaluate("cutBurger.reduceMotion") == (motion == "reduce")
    for hz, fps in [(30, 30), (60, 60), (120, 120), (30, 120), (60, 30), (120, 60)]:
        result = page.evaluate(SWIPE, [hz, fps])
        assert result == dict(cuts=[["a", 2], ["b", 19]], beforeUp=2, fries=3,
                              pickups=3, catches=1, losses=0, phase="won"), (motion, hz, fps, result)
    attempts = page.evaluate(GESTURES)
    page.set_viewport_size({"width": 844, "height": 400})
    page.wait_for_function("cutBurger.paused && cutBurger.engine.layout === 'landscape'", polling=50)
    assert page.evaluate("cutBurger.round.attempts") == attempts
    page.evaluate("""() => {
      cutBurger.pause(false);
      point('pointerup', {x:550,y:95});
      advanceFrame(100);
    }""")
    assert page.evaluate("cutBurger.engine.cutCount === 0 && !cutBurger.pointer")
    assert not errors, errors
    page.close()
    print(motion, "6 swipe timings, cancellation, rotation, stationary finger and labels OK")


def check_devices(browser):
    # Playwright's browser input and the normal wall clock, independent of the scripted matrix.
    for width, height in [(1366, 768), (390, 844), (844, 390)]:
        touch = width < 1000
        page, errors = open_game(browser, width, height, controlled=False)
        page.locator("#btn-start").click()
        x, y = page.evaluate("""() => {
          const p = cutBurger.engine.getRopePoints('a')[3];
          const xy = cutBurger.renderer.worldToScreen(p.x,p.y);
          const rect = document.getElementById('game').getBoundingClientRect();
          return [rect.left+xy.x, rect.top+xy.y];
        }""")
        if touch:
            session = page.context.new_cdp_session(page)
            for dx in [-40, -20, 0, 20, 40]:
                session.send("Input.dispatchTouchEvent", {
                    "type": "touchStart" if dx == -40 else "touchMove",
                    "touchPoints": [{"x": x+dx, "y": y}],
                })
            session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            page.mouse.move(x-40, y)
            page.mouse.down()
            page.mouse.move(x+40, y, steps=6)
            page.mouse.up()
        page.wait_for_function("cutBurger.engine.phase === 'won'", timeout=5000)
        assert page.evaluate("cutBurger.engine.collected === 3 && cutBurger.engine.cutCount === 1")
        page.keyboard.press("r")
        page.keyboard.press("Space")
        page.keyboard.press("1")
        assert page.evaluate("cutBurger.paused && !cutBurger.engine.cutCount")
        page.keyboard.press("Escape")
        page.keyboard.press("1")
        page.wait_for_function("cutBurger.engine.phase === 'won'", timeout=5000)
        assert not errors, errors
        page.close()
        print(width, height, "emulated swipe" if touch else "mouse swipe", "and keyboard OK")


def check_bites(browser):
    # Use the decoded local clips. Observe the real Web Audio start calls
    # on the same controlled 60 Hz frames as the first visible jaw closure.
    page, errors = open_game(browser, 390, 844)
    page.evaluate("cutBurger.replayLevel(10)")
    page.wait_for_function("""cutBurger.audio.ctx?.state === 'running' &&
        cutBurger.audio._bites.size === 4""", polling=50, timeout=5000)
    page.evaluate("""() => {
      const app = cutBurger, audio = app.audio, r = app.renderer;
      const original = AudioBufferSourceNode.prototype.start, starts = [];
      AudioBufferSourceNode.prototype.start = function(when, offset, ...args) {
        for (const [name, clip] of audio._bites) if (this.buffer === clip.buffer)
          starts.push({name, offset, at:r.clock, wait:when-audio.ctx.currentTime});
        return original.call(this, when, offset, ...args);
      };
      const frame = () => advanceFrame(1000/60);
      function check(ok, why) {if (!ok) throw Error(why);}
      for (const mode of ['two','three','muted','retry']) {
        app.retry();
        if (audio.muted !== (mode === 'muted')) document.getElementById('btn-sound').click();
        starts.length = 0;
        const e = app.engine, two = mode === 'two';
        for (const id of ['a','b']) {
          const p = e.getRopePoints(id)[3];
          point('pointerdown',p);
          point('pointerup',p);
          if (id === 'a') for (let i=0; i<(two?54:42); i++) frame();
        }
        for (let i=0; i<120 && e.phase === 'playing'; i++) advanceFrame(100);
        check(e.phase === 'won' && e.collected === (two?2:3), 'delivery '+mode);
        for (let i=0; i<30 && r.mouthOpen === 1; i++) frame();
        check(r.mouthOpen < .7 && r.catchEvent.bites === 1, 'visible bite');
        if (mode !== 'muted') {
          check(starts.length === 1 && starts[0].at === r.clock, 'first bite frame');
          check(Math.abs(starts[0].wait) <= 1/60, 'first bite delay');
          check(starts[0].offset === audio._bites.get(starts[0].name).offset, 'clip offset');
        }
        if (mode === 'retry') {
          app.retry();
          check(!audio._chews.size && !r.catchEvent, 'stale chew');
        }
        for (let i=0; i<40; i++) frame();
        if (mode === 'muted') check(starts.length === 0, 'audible while muted');
        else if (mode === 'retry') check(starts.length === 1, 'late chew');
        else check(starts.length === 2 && starts[1].name === (two?'bite2':'crunch'), 'second bite');
      }
    }""")
    assert not errors, errors
    page.close()
    print("2/3 fries, both bite frames, muted and restart OK")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        print("Chrome", browser.version)
        check_devices(browser)
        check_bites(browser)
        for motion in ("no-preference", "reduce"):
            check_swipes(browser, motion)
        for width, height, campaign in [
            (320, 568, False), (667, 320, False), (1366, 768, False),
            (390, 844, True), (844, 390, True),
        ]:
            touch = width < 1000
            page, errors = open_game(browser, width, height)
            layout = page.evaluate(PLAY, {
                "routes": ROUTES, "campaign": campaign, "pointer": "touch" if touch else "mouse"
            })
            page.reload()
            page.wait_for_function("window.cutBurger", polling=50, timeout=5000)
            earned = page.evaluate("Object.values(cutBurger.progress.routes).flat().length")
            assert earned == (2 if campaign else 4)
            if errors:
                raise RuntimeError(errors)
            print(width, height, layout, "campaign" if campaign else "picker", "40/40 · 120/120")
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
