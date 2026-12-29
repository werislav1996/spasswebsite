"""Best of 12 in der laufenden 3D-Waffenbank, mit Maus und Touch."""
from functools import partial
from http.server import ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

IDS = 'cop357 martini tkb059 lemat gyrojet gm94 fg42 ash12 piat calico f2000 neostead'.split()

def check(browser, url, touch):
    w,h = (390,844) if touch else (1280,820)
    ctx = browser.new_context(viewport={'width':w,'height':h}, is_mobile=touch, has_touch=touch)
    page = ctx.new_page()
    page.set_default_timeout(180000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    click=page.tap if touch else page.click
    try:
        page.goto(url,wait_until="domcontentloaded")
        click('#archiveButton')
        click('#benchOpen')
        page.fill('#benchSearch','3.3')
        assert sorted(page.locator('#benchGun option').evaluate_all('os=>os.map(o=>o.value)'))==sorted(IDS)
        page.fill('#benchSearch','Best of 12')
        assert sorted(page.locator('#benchGun option').evaluate_all('os=>os.map(o=>o.value)'))==sorted(IDS)
        for nr,key in enumerate(IDS,101):
            print(w,key,flush=True)
            page.select_option('#benchGun',key)
            assert str(nr) in page.inner_text('#benchNumber'),(key,page.inner_text('#benchNumber'))
            assert page.locator('#benchLoad option').count()>=3,key
            def part(name):
                return page.locator(f'#benchParts [data-part="{name}"]')
            assert part('gehaeuse').locator('option').count()>=4,key
            assert part('barrel').locator('option').count()>=3,key
            assert part('laser').locator('option[value="combo"]').count()==1,key
            assert page.is_visible('#benchMap'),key
            assert page.is_visible('#benchModern') and page.is_visible('#benchFrei'),key
            assert not errors,errors
        print(w,'Filter, Nummern, Fundorte und Teile geprüft',flush=True)
        key='lemat' if touch else 'f2000'
        page.select_option('#benchGun',key)
        click('#benchFrei')
        click('#benchUebernehmen')
        assert 'frei112'==part('gehaeuse').input_value()
        assert part('schaft' if touch else 'magazine').input_value()==('draht' if touch else 'twin')
        assert page.evaluate('bench.scrollWidth<=bench.clientWidth'), page.evaluate('''()=>
            Array.from(bench.querySelectorAll('*')).filter(el=>el.getBoundingClientRect().right>bench.getBoundingClientRect().right)
              .map(el=>el.id||el.className||el.tagName).slice(0,10)''')
        for art in ['inspect','reload','shot']:
            click(f'#benchClips [data-clip="{art}"]')
            page.wait_for_function('key=>benchCanvas.dataset.clip===key',arg=art)
            page.eval_on_selector('#benchTime','u=>{u.value=Math.min(.51,u.max/2);u.dispatchEvent(new Event("input"))}')
            assert not errors,errors
        click('#benchTry')
        page.wait_for_function("key=>ammo.textContent.includes(key)",arg='LeMat' if touch else 'F2000')
        if touch:
            assert 'SCHROTLAUF' in page.inner_text('#ammo').upper()
        assert not errors,errors
        print(w,'Übernahme, Schuss, Nachladen, Inspektion und Schiessstand geprüft',flush=True)
    except Exception:
        print(page.locator("body").inner_text()[:310], flush=True)
        raise
    finally:
        if errors:
            print(errors[:4], flush=True)
        ctx.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for touch in (False,True):
                check(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',touch)
        finally:
            browser.close()
