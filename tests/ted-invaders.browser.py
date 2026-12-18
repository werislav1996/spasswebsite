from pathlib import Path
from playwright.sync_api import sync_playwright

tests = Path(__file__).resolve().parent
source = (tests / 'ted-invaders.test.cjs').read_text(encoding='utf8')
pilot = source[source.index('function route(g)'):source.index('function run(key')]
with sync_playwright() as api:
    browser = api.chromium.launch(channel='chrome')
    for w,h in [(1280,720),(360,800),(844,390)]:
        errors = []
        mobile = w<1000
        p = browser.new_page(viewport=dict(width=w,height=h),has_touch=mobile,is_mobile=mobile)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto((tests.parent/'ted-invaders'/'index.html').as_uri())
        p.evaluate("localStorage.setItem(storageKey,JSON.stringify({best:105,sound:false,mono:true}))")
        p.reload()
        def press(key):
            el = p.locator('#'+key)
            el.tap() if mobile else el.click()
        assert p.evaluate('!g.arcade&&g.fleet.length===34&&record===105&&mono')
        press('arcade')
        press('play')
        if mobile: press('shoot')
        else: p.keyboard.press('Space')
        assert p.evaluate('!!g.shot||g.score>0')
        press('pause')
        assert p.evaluate("g.state==='paused' && g.arcade && g.wave===0")
        press('play')
        for wave in range(3):
            if wave: press('play')
            assert p.evaluate('g.wave')==wave
            state = p.evaluate('''() => {
              const shoot=g=>fire(g,signal);
              '''+pilot+'''
              let axis=0;
              for(let i=0;i<24000&&g.state==='playing';i++){
                if(i%5===0)axis=route(g);
                step(g,STEP,axis,signal);
              }
              return g.state;
            }''')
            assert state==('won' if wave==2 else 'between'),(w,wave,state)
        best = p.evaluate('g.score')
        assert best>105 and p.evaluate('record===105')
        press('classic')
        p.reload()
        assert p.evaluate('arcadeBest')==best and p.evaluate('record===105 && !g.arcade')
        assert not errors, errors
        print(w,h,'Klassik',105,'Arcade',best)
        p.close()
    browser.close()
