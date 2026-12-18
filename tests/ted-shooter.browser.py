from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).resolve().parents[1] / 'ted-shooter.html').as_uri()
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    for w,h in [(1280,720),(390,844),(844,390)]:
        errors=[]
        p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000,is_mobile=w<1000)
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        p.wait_for_selector('#startMission:enabled')
        p.evaluate('''()=>{const fn=TedGame.prototype.update;
            TedGame.prototype.update=function(...args){window.flight=this;return fn.apply(this,args)}
        }''')
        def press(key):
            el=p.locator('#'+key)
            el.tap() if w<1000 else el.click()
        press('startEndless')
        p.wait_for_function('window.flight?.time>.8')
        assert p.evaluate("flight.mode==='endless'&&flight.enemies.some(e=>e.path==='wide')")
        for i in range(1,8):
            if w<1000: press('weaponBtn')
            else: p.keyboard.press(str(i+1))
            p.wait_for_function('flight.player.weaponIndex==='+str(i))
        press('pauseBtn')
        p.wait_for_selector('#resumeBtn')
        t=p.evaluate('flight.time')
        p.wait_for_timeout(120)
        assert p.evaluate('flight.time')==t
        press('resumeBtn')
        p.wait_for_function('flight.time>'+str(t))
        p.reload()
        press('startMission')
        p.wait_for_function("document.querySelector('#weaponName').textContent==='Schnurrkanone'")
        assert not errors,errors
        print(w,h,'Endlos, alle Waffen, Pause und Laden')
        p.close()
    browser.close()
