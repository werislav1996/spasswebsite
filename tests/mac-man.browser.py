"""Lokale Kartenwahl mit isoliertem Speicher in Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome')
    for w,h in [(1366,768),(360,800),(844,390)]:
        p = browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000)
        p.set_default_timeout(5000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto((Path(__file__).resolve().parents[1]/'mac-man/index.html').as_uri())
        act = p.tap if w<1000 else p.click
        for name in ['Drive-in','Klassik']:
            if name == 'Drive-in':
                act('#mapButton')
            assert name in p.inner_text('#mapButton')
            assert p.inner_text('#timer')=='60'
            assert p.evaluate("""() => {
              const b=boardWrap.getBoundingClientRect();
              return ['mapButton','startButton'].every(id=>{
                const r=document.getElementById(id).getBoundingClientRect();
                return r.top>=b.top && r.bottom<=b.bottom+1 && r.width>0;
              });
            }"""), (w,h, p.locator('#overlay').evaluate('e=>[e.clientHeight,e.scrollHeight]'))
            act('#startButton')
            p.wait_for_function("document.querySelector('#timer').textContent==='59'")
            act('#pauseButton')
            act('#swapMaze')
            p.wait_for_function("document.querySelector('#timer').textContent==='60'")
        assert not errors, errors
        print(w,h,'OK')
        p.close()
    browser.close()
