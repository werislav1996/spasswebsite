"""Messung der echten Animationsintervalle im Überlebensmodus, ohne Framerate-Vorgabe."""
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("L4_SHOTS", Path(tempfile.gettempdir()) / "left-4-ted"))
OUT.mkdir(exist_ok=True, parents=True)

def measure(browser, mobile):
    size = (844, 390) if mobile else (1366, 768)
    page = browser.new_page(viewport=dict(width=size[0], height=size[1]), has_touch=mobile, is_mobile=mobile)
    page.goto((ROOT / "left-4-ted/index.html").as_uri())
    page.evaluate("""()=>{
      const game=L4.game,display=L4.display;
      L4.game=o=>window.g=game({...o,seed:7342});
      L4.display=o=>window.v=display(o);
    }""")
    page.click('#survival')
    page.click('[data-campaign="1"]')
    page.select_option('#chapter','3')
    page.click('#start')
    page.wait_for_function("g.state.wave>=3", timeout=100000)
    result = page.evaluate("""()=>new Promise(resolve=>{
      const frames=[],gl=v.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
      let start,last,enemies=0,boss=false;
      function frame(t){
        if(start===undefined)start=t;
        if(last!==undefined)frames.push(t-last);
        last=t;boss ||= g.state.boss;
        enemies=Math.max(enemies,g.state.enemies.filter(e=>!e.dead).length);
        if(t-start<11000 && g.state.status==='playing')return requestAnimationFrame(frame);
        frames.sort((a,b)=>a-b);
        resolve({renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
          ms:t-start,frames:frames.length,fps:frames.length*1000/(t-start),p95:frames[Math.floor(frames.length*.95)],
          buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],enemies,boss,wave:g.state.wave,status:g.state.status});
      }
      requestAnimationFrame(frame);
    })""")
    result.update(chrome=browser.version, viewport=size, touch=mobile)
    print(json.dumps(result), flush=True)
    assert result['enemies'] and result['frames']>1 and result['ms']>=11000
    page.screenshot(path=OUT / ('Last-Touch.jpg' if mobile else 'Last-Desktop.jpg'), quality=91)
    page.close()
    return result

with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    try:
        results = [measure(browser,m) for m in (False,True)]
        (OUT/'Last.json').write_text(json.dumps(results, indent=2), encoding='utf8')
    finally:
        browser.close()
