from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'paws-please.html').as_uri()
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for w, h in [(1280, 720), (360, 800), (844, 390)]:
        errors = []
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=w<1000, is_mobile=w<1000,
                             reduced_motion='reduce')
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto(url)
        def click(key):
            element = p.locator('#'+key)
            element.tap() if w < 1000 else element.click()
        def readable(keys):
            for key in keys:
                element = p.locator('#'+key)
                element.scroll_into_view_if_needed()
                assert element.is_visible() and element.evaluate('''el=>{
                    const r=el.getBoundingClientRect();
                    return r.left>=-1 && r.right<=innerWidth+1 && r.top>=-1 && r.bottom<=innerHeight+1 &&
                        el.scrollWidth<=el.clientWidth+2;
                }'''), (w,key,element.bounding_box(),element.inner_text())
        click('btn-relaxed')
        for i in range(12):
            if i%4==0: click('btn-begin')
            click('tab-passport')
            readable(['passport-name','passport-valid','passport-seal','passport-declared','passport-catpass'])
            if i>=4:
                click('tab-bag')
                click('btn-search')
                readable(['bag-burgers','bag-animals'])
            readable(['btn-allow','btn-deny'])
            click('btn-allow' if p.evaluate('PP.evaluate(pawsPlease.engine.current).allow') else 'btn-deny')
            click('btn-next')
        assert p.evaluate('pawsPlease.engine.correct===12') and not errors, errors
        assert p.locator('#results').is_visible()
        print(w,h,'12/12')
        p.close()
    browser.close()
