"""Measure sustained fire with the unmodified game loop and a real browser clock."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from rex_browser import REPORTS, game_url, launch, monitor

name = os.getenv("REX_BROWSER", "chrome")
seconds = int(os.getenv("REX_SECONDS", "60"))
cycles = int(os.getenv("REX_CYCLES", "2"))
if seconds < 3 or cycles < 1:
    raise ValueError("Need at least three seconds per weapon and one cycle")
errors = []
with game_url() as url, sync_playwright() as pw:
    browser = launch(pw, name)
    page = browser.new_page(viewport={"width": 960, "height": 540})
    monitor(page, errors)
    page.add_init_script("""localStorage.setItem('rex-1957.v1',JSON.stringify({
        touchOpt:true, mute:false, reduce:false, music:35, effects:75, voices:60
    }))""")
    page.goto(url)
    page.click("#start")
    page.wait_for_function("rexGame.state==='play' && rexGame.match.time>.5")
    result = page.evaluate("""() => {
      const {match:m, world:w}=rexGame, gl=w.renderer.getContext();
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      Object.assign(m,{countdown:0,round:50,remaining:16,nextSpawn:1e6});
      for(let i=0;i<16;i++){
        if(!m.spawn())throw Error('spawn '+i);
        Object.assign(m.enemies.at(-1),{inside:true,stage:'walk',speed:0,rest:1e6,type:i%3,
          crawl:false,boss:false,x:m.player.x+(i%4-1.5)*1.22,z:m.player.z-4-Math.floor(i/4)*1.48,
          hp:1e8,max:1e8});
      }
      m.player.yaw=Math.atan(.61/4);m.player.pitch=-.067;
      return {gpu:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
        width:innerWidth,height:innerHeight,enemies:m.enemies.length,level:3};
    }""")
    result.update(browser=name, version=browser.version, secondsPerBlock=seconds, cycles=cycles, blocks=[])
    block = Path(__file__).with_name("arsenal.soak.js").read_text(encoding="utf8")
    for cycle in range(cycles):
        for weapon in (43, 10, 4):
            stats = page.evaluate(block, [weapon, seconds])
            print(cycle+1, stats, flush=True)
            assert not errors, errors
            assert stats["shots"] and stats["hits"] and stats["maxFx"] and stats["gameFrames"] > 0
            assert stats["gameSeconds"] > 0 and stats["audioSeconds"] > 0
            if seconds >= 30:
                assert stats["reloads"] > 0
            result["blocks"].append(stats)
    page.keyboard.press("p")
    assert page.evaluate("rexGame.state==='paused'")
    page.click("#resume")
    page.wait_for_function("rexGame.state==='play'")
    assert not errors, errors
    browser.close()
    if seconds == 60 and cycles == 2:
        REPORTS.mkdir(exist_ok=True)
        (REPORTS / f"dauerlast-{name}.json").write_text(
            json.dumps(dict(result, errors=errors),ensure_ascii=False,indent=2)+"\n",encoding="utf8")
