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

# Drive the real requestAnimationFrame callback at 10 fps. No writes to game
# state, no calls to the physics solver, no synthetic goal or pickup events.
CLOCK = """
let frames = [], now = 1000;
window.requestAnimationFrame = callback => frames.push(callback);
window.advanceFrame = ms => {
  now += ms;
  const callbacks = frames;
  frames = [];
  for (const callback of callbacks) callback(now);
};
"""

PLAY = r"""
({ routes, campaign, pointer }) => {
  const app = window.cutBurger, el = id => document.getElementById(id);
  const canvas = el('game');
  function check(ok, message) {
    if (!ok) throw Error(app.engine.level.id + ' / ' + app.engine.layout + ' / ' + message);
  }
  function dispatch(p, type) {
    const xy = app.renderer.worldToScreen(p.x, p.y);
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + xy.x, y = rect.top + xy.y;
    check(document.elementFromPoint(x, y) === canvas, 'covered target');
    canvas.dispatchEvent(new PointerEvent(type, {
      bubbles:true, cancelable:true, clientX:x, clientY:y, pointerType:pointer, pointerId:1, button:0
    }));
  }
  advanceFrame(0);
  el('btn-levels').click();
  check(document.querySelectorAll('[data-pick]').length === 40, 'picker');
  check(document.querySelectorAll('[data-course]').length === 7, 'worlds');
  el('btn-levels-close').click();
  el('btn-start').click();
  el('btn-pause').click();
  el('btn-pause-levels').click();
  el('btn-levels-close').click();
  el('btn-resume').click();
  const expected = innerWidth > innerHeight ? 'landscape' : 'portrait';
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
    const [portrait, landscape=portrait] = i===10 && campaign
      ? ['a .7b','a 1.5b'] : routes[level.id];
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
      dispatch(target, 'pointerdown');
      dispatch(target, 'pointerup');
      check(e.cutCount + e.activationCount === before+1 && e.actions.includes(id), 'input '+id);
    }
    while (elapsed < 20000 && e.phase === 'playing') {
      advanceFrame(100);
      elapsed += 100;
    }
    check(e.phase === 'won' && e.collected === 3, 'failed or stuck');
    for (let n=0; n<15; n++) advanceFrame(100);
    check(app.successReady && !el('success-panel').hidden, 'success receipt');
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
  return expected;
}
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel=args.channel, headless=True)
        for width, height, campaign in [
            (320, 568, False), (667, 320, False), (1366, 768, False),
            (390, 844, True), (844, 390, True),
        ]:
            touch = width < 1000
            page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.add_init_script(CLOCK)
            page.goto(URL)
            page.wait_for_function("window.cutBurger", polling=50, timeout=5000)
            layout = page.evaluate(PLAY, {
                "routes": ROUTES, "campaign": campaign, "pointer": "touch" if touch else "mouse"
            })
            if errors:
                raise RuntimeError(errors)
            print(width, height, layout, "campaign" if campaign else "picker", "40/40 · 120/120")
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
