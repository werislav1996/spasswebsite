"""Vollständige Kampagnenläufe mit Maus und emuliertem Touch in lokalem Chrome.

Aufruf mit python tests/ted-defense-play.browser.py (Python Playwright und Chrome).
Nur die Bildzeit ist gesteuert. Die Eingaben gehen durch die normale Oberfläche.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / "ted-defense.html").as_uri()
MICE = [("mouse", r, 0) for r in range(3)]
OPENINGS = {
    2: [("twin", 1, 1), ("mouse", 0, 0), ("mouse", 2, 0)],
    5: [("yarn", 0, 1), *MICE, ("laser", 1, 1)],
    22: [("yarn", 1, 1), *MICE, ("laser", 0, 1), ("mouse", 2, 1)],
    # Die Mitte bleibt bis zur ersten Sternrettung frei.
    32: [("laser", 0, 0), ("laser", 2, 0), ("ice", 0, 1), ("ice", 2, 1)],
    33: [("laser", r, 0) for r in range(3)] + [("twin", 0, 3), ("ice", 1, 1), ("ice", 2, 1)],
}

CLOCK = """(() => {
  let ms = 0;
  const queue = [];
  window.requestAnimationFrame = callback => queue.push(callback);
  window.tick = frames => {
    for (let i = 0; i < frames; i++) {
      ms += 100;
      for (const callback of queue.splice(0)) callback(ms);
    }
  };
  window.state = () => TedDefenseGame.getState();
})()"""


def play(browser, touch):
    mode = "Touch-Emulation" if touch else "Maus"
    context = browser.new_context(
        viewport=dict(width=390, height=844) if touch else dict(width=1366, height=768),
        has_touch=touch, is_mobile=touch, reduced_motion="reduce" if touch else "no-preference",
    )
    page = context.new_page()
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("requestfailed", lambda request: errors.append(request.url))
    page.add_init_script(CLOCK)
    page.goto(GAME)
    page.wait_for_function("window.TedDefenseGame?.getState().ready", polling=50)
    ev = page.evaluate
    ev("tick(2)")
    assert ev("matchMedia('(prefers-reduced-motion: reduce)').matches") == touch

    def click(selector):
        button = page.locator(selector)
        if touch:
            button.tap()
        else:
            button.click()

    def place(kind, row, col):
        click(f'[data-unit="{kind}"]')
        assert ev("state().selectedUnit") == kind
        canvas = page.locator("#gameCanvas")
        # Dieselbe Spielfeldgeometrie wie in der App, auch im Hochformat.
        pos = canvas.evaluate("""(canvas, [row, col]) => {
          const {width, height} = canvas.getBoundingClientRect();
          const board = Object.create(TedDefenseRenderer.prototype);
          board.canvas = {};
          board.resize(width, height);
          return board.cellCenter(row, col);
        }""", [row, col])
        if touch:
            canvas.tap(position=pos)
        else:
            canvas.click(position=pos)
        assert ev("""([kind, row, col]) => state().model.units.some(u =>
            u.type === kind && u.row === row && u.col === col)""", [kind, row, col]), (kind, row, col)

    click("#soundBtn")
    assert page.locator("#soundBtn").get_attribute("aria-pressed") == "true"
    assert ev("localStorage.getItem('tedDefense.muted')") == "true"
    for mission, opening in OPENINGS.items():
        area = ev("id => Math.floor((TedDefenseModel.LEVELS[id].number-1)/5)", mission)
        click("#levelsBtn")
        click(f'[data-area="{area}"]')
        click(f'[data-level="{mission}"]')
        required = {unit for unit, _, _ in opening}
        selected = ev("""Array.from(document.querySelectorAll('[data-pick][aria-pressed=true]'),
                                  card => card.dataset.pick)""")
        for kind in sorted(required.difference(selected)):
            discard = next(t for t in selected if t not in required)
            click(f'[data-pick="{discard}"]')
            selected.remove(discard)
            click(f'[data-pick="{kind}"]')
        click("#beginBtn")
        assert ev("state().model.level") == mission

        if mission == 2:
            place("twin", 1, 1)
            click("#startWaveBtn")
            ev("tick(2)")
            click("#pauseBtn")
            before = ev("state().model")
            assert len(before["projectiles"]) == 1
            ev("tick(15)")
            assert ev("state().model") == before
            click("#pauseRestartBtn")
            ev("tick(5)")
            fresh = ev("state().model")
            assert fresh["phase"] == "prep" and fresh["combatTime"] == 0
            assert not fresh["units"] and not fresh["projectiles"]

        for unit in opening:
            place(*unit)
        click("#startWaveBtn")
        if mission == 2:
            ev("tick(2)")
            click("#pauseBtn")
            assert page.locator("#pauseSoundBtn").get_attribute("aria-pressed") == "true"
            ev("tick(15)")
            assert len(ev("state().model.projectiles")) == 1
            click("#resumeBtn")
            ev("tick(2)")
            assert len(ev("state().model.projectiles")) == 2
        elif mission == 5:
            ev("tick(2)")
            assert ev("""() => {
                const ball = state().model.projectiles.find(p => p.type === 'yarn');
                const pos = TedDefenseModel.projectilePosition(ball);
                return ball.startRow === 0 && ball.row === 1 && pos.row > 0 && pos.row < .5;
            }""")
        elif mission == 22:
            ev("tick(1)")
            assert ev("state().model.enemies.map(e=>e.row)") == [0]
            assert ev("state().model.weather") == "rain"
            ev("tick(62)")
            assert ev("state().model.weather") == "wind"
            assert ev("state().model.enemies.some(e=>e.row===2)")
        elif mission == 32:
            ev("tick(195)")
            assert ev("state().model.guards") == [True, False, True]
            place("laser", 1, 0)
            place("ice", 1, 1)
        elif mission == 33:
            ev("tick(82)")
            assert ev("state().model.units.find(u=>u.type==='twin').col") == 4
            ev("for(let i=0;i<500 && state().model.phase==='wave';i++) tick(1)")
            assert ev("state().model.phase") == "intermission"
            click("#openWavePlanBtn")
            preview = page.locator(".plan-arrival").all_inner_texts()
            click("#resumeWavePlanBtn")
            click("#startWaveBtn")
            click("#openWavePlanBtn")
            assert preview == page.locator(".plan-arrival").all_inner_texts()
            assert "Etikettenschwindel" in page.locator("#wavePlanTitle").inner_text()
            assert page.locator(".plan-lane").count() == 3
            # Die Vorschau nach dem Frühstart muss den realen Tausch einrahmen.
            shift = ev("state().model.nextShift - state().model.combatTime")
            plan = ev("""Array.from(document.querySelectorAll('.plan-lane [data-times]'), el => ({
                row: +el.closest('.plan-lane').dataset.row,
                kind: el.closest('[data-kind]').dataset.kind,
                at: JSON.parse(el.dataset.times)[0],
            }))""")
            arrivals = {(e["row"], e["kind"]): e["at"] for e in plan}
            for row in (0, 2):
                assert arrivals[row, "cart"] < shift < arrivals[row, "industrial"]
            click("#resumeWavePlanBtn")
            seen = ev("""() => {
                const start = state().model.time, first = {};
                for (let i = 0; i < 120; i++) {
                    tick(1);
                    for (const e of state().model.enemies)
                        first[e.row + ':' + e.type] ??= e.spawnedAt - start;
                }
                return first;
            }""")
            for row in (0, 2):
                for kind in ("cart", "industrial"):
                    assert abs(seen[f"{row}:{kind}"] - arrivals[row, kind]) <= 1/60 + 1e-8

        ev("for(let i=0;i<1700 && state().screen==='play';i++) tick(1)")
        result = ev("state()")
        model = result["model"]
        assert result["screen"] == "result" and model["phase"] == "won", (mission, model["phase"])
        assert model["completedWaves"] == model["totalWaves"]
        assert model["kills"] + model["leaks"] == model["spawned"]
        assert result["progress"][mission]["cleared"]
        assert not errors, errors[:3]
        print(mode, model["levelName"], model["completedWaves"], "Wellen,", model["stars"], "Sterne", flush=True)
        click("#resultMenuBtn")
    assert ev("JSON.parse(localStorage.getItem('tedDefense.profile.v4')).won") == len(OPENINGS)
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        print("Chrome", browser.version, flush=True)
        for touch in (False, True):
            play(browser, touch)
        browser.close()
