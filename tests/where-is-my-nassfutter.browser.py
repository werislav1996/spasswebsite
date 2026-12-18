from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).resolve().parents[1] / 'where-is-my-nassfutter.html').as_uri()
with sync_playwright() as api:
    browser=api.chromium.launch(channel='chrome')
    for w,h in [(1280,720),(390,844),(844,390)]:
        errors=[]
        p=browser.new_page(viewport=dict(width=w,height=h),has_touch=w<1000,is_mobile=w<1000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        p.evaluate('''()=>localStorage.setItem('nassfutter.progress.v1',
            JSON.stringify({completed:Object.fromEntries(Array.from({length:37},(_,i)=>[i+1,1]))}))''')
        p.reload()
        p.locator('#btn-play').click()
        p.locator('#btn-speed').click()
        p.wait_for_function('nassfutter.engine.level.id===38 && nassfutter.renderer.bounds')
        session = p.context.new_cdp_session(p)
        for path in p.evaluate('''() => {
          const r=nassfutter.renderer, rect=r.canvas.getBoundingClientRect();
          return NF.routes[37][0].map(a=>a.path.map(([x,y])=>[rect.left+r.offsetX+x*r.scale,rect.top+r.offsetY+y*r.scale]))
        }'''):
            for i,(x,y) in enumerate(path):
                if w<1000:
                    session.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',touchPoints=[dict(x=x,y=y)]))
                else:
                    p.mouse.move(x,y)
                    if not i: p.mouse.down()
            if w<1000: session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            else: p.mouse.up()
        p.wait_for_function("nassfutter.engine.status!=='playing'",timeout=25000)
        assert p.evaluate("nassfutter.engine.status==='won' && nassfutter.engine.fish.every(f=>f.got)")
        p.reload()
        p.wait_for_function('window.nassfutter?.progress.completed[38]===3')
        assert not errors,errors
        print(w,h,'3 Fischmarken gespeichert')
        p.close()
    browser.close()
