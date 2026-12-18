"""Run with Python Playwright and Chrome. Only the RAF clock is controlled."""
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).resolve().parents[1] / "tedoodle-jump" / "index.html").as_uri()
CLOCK = """
const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=fn=>fn.name==='loop'?(window.tickJump=fn,0):raf(fn);
"""
HOOK = """
stars => {
  const drain=JumpGame.Game.prototype.drain;
  JumpGame.Game.prototype.drain=function(){window.run=this;return drain.call(this)};
  window.rows=[];
  window.steer=()=>{
    const {center,dx,gravity}=JumpGame;
    const apex=run.from+run.force**2/(2*gravity);
    const target=run.pads.filter(p=>p.y>run.from&&p.y<=apex+.001&&
      (!p.fork?!p.bonus:p.bonus===stars)).at(-1);
    const delta=dx(center(target,run.time+.1),run.x);
    return Math.abs(delta)<12?0:Math.sign(delta);
  };
  window.advance=()=>{
    window.jumpClock=(window.jumpClock||performance.now())+1000/20;
    tickJump(jumpClock);
    if(run.trail && rows.at(-1)?.[0]!==run.trail.pad)
      rows.push([run.trail.pad, document.querySelector('#hint').textContent]);
    return run.gone||run.highestPad>=19;
  };
}
"""


def pilot(browser, width, height, touch, stars):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch, is_mobile=touch)
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.set_default_timeout(5000)
    page.add_init_script(CLOCK)
    page.goto(PAGE)
    ev = page.evaluate
    ev(HOOK, stars)
    click = page.tap if touch else page.click
    click("[data-do=daily]")
    assert ev("""() => ['canvas','stop','meow','knots','balance'].every(id=>{
      const b=document.getElementById(id).getBoundingClientRect();
      return b.width && b.height && b.x>=-1 && b.y>=-1 && b.right<=innerWidth+1 && b.bottom<=innerHeight+1;
    })""")
    click("#meow")
    assert ev("run.meowWait>0")
    cdp = page.context.new_cdp_session(page)
    points = {}
    for side in [-1, 1]:
        b = page.locator(f'[data-move="{side}"]').bounding_box()
        points[side] = dict(x=b["x"]+b["width"]/2, y=b["y"]+b["height"]/2)

    def press(side, held):
        if touch:
            cdp.send("Input.dispatchTouchEvent", dict(type="touchStart" if held else "touchEnd",
                                                     touchPoints=[points[side]] if held else []))
        else:
            key = "ArrowLeft" if side < 0 else "ArrowRight"
            (page.keyboard.down if held else page.keyboard.up)(key)

    held = 0
    for _ in range(420):
        direction = ev("steer()")
        if held != direction:
            if held:
                press(held, False)
            if direction:
                press(direction, True)
            held = direction
        if ev("advance()"):
            break
    if held:
        press(held, False)
    assert ev("!run.gone && run.highestPad===19 && !run.trail"), ev("[rows,run.height,run.highestPad]")
    assert ev("run.trailsFinished") == int(stars)
    log = ev("rows")
    assert [row[0] for row in log] == ([-16, -17, -18] if stars else [16, 17, 18]), log
    assert all(("★" if stars else "Herzweg") in row[1] for row in log), log
    if stars:
        assert ev("document.querySelector('#toast').textContent.includes('Sternweg geschafft')")
    before = ev("[run.height,run.fish]")
    click("#stop")
    click("#panel [data-do=help]")
    assert page.locator("#content").inner_text().count("Sternweg") >= 1
    click("#closeBtn")
    click("[data-do=resume]")
    assert ev("[run.height,run.fish]") == before
    click("#stop")
    click("[data-do=home]")
    page.reload()
    save = ev("JSON.parse(localStorage.getItem('tedoodle-jump.save.v1'))")
    assert save["runs"] == 1 and save["daily"] == before[0] and save["bank"] >= before[1]
    assert not errors, errors[:2]
    print(width, height, "Touch" if touch else "Keyboard", log, before)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        pilot(browser, 1280, 800, False, False)
        pilot(browser, 390, 844, True, True)
        pilot(browser, 844, 390, True, True)
        browser.close()
