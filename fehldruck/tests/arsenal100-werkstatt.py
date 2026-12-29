"""Die fünf Akimbo-Flinten in der echten WebGL-Werkstatt und am Schiessstand."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

def pruefen(browser, url, mobil, pfad):
    breite,hoehe = (390,844) if mobil else (1280,720)
    ctx = browser.new_context(viewport={"width":breite,"height":hoehe}, is_mobile=mobil,has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(120000)
    fehler=[]
    p.on("pageerror",lambda e:fehler.append(str(e)))
    p.on("response",lambda r:fehler.append(f"{r.status} {r.url}") if r.status>=400 else None)
    klick=p.tap if mobil else p.click
    def bild(name):
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=pfad/f"{name}-{breite}.png")
        assert not fehler,fehler
    try:
        p.goto(url,wait_until="domcontentloaded")
        # Vor dem ersten Klick werden die 3D-Modelle und Shader geladen.
        p.locator('#menu').wait_for(state='visible',timeout=300000)
        klick('#careerOpen')
        klick('#careerNav [data-page="meister"]')
        karten=p.locator('#careerSheet article')
        namen=karten.locator('strong').all_text_contents()
        assert len(namen)==len(set(namen))==142
        p226=karten.filter(has_text='SIG Sauer P226')
        assert p226.count()==1 and p226.locator('progress').count()==2
        assert 'Akimbo' in p226.inner_text()
        klick('#careerClose')
        klick('#archiveButton')
        klick('#benchOpen')
        p.fill('#benchSearch','Neuzugang')
        assert p.locator('#benchGun option').count()==37
        p.fill('#benchSearch','')
        klick('[data-katalog="akimbo"]')
        paare=p.evaluate('''async()=>{
          const {canPair}=await import('./ausruestung.js')
          return (await import('./tests/arsenal142-liste.mjs')).alle142.filter(canPair)
        }''')
        assert len(paare)==43 and sorted(p.locator('#benchGun option').evaluate_all('os=>os.map(o=>o.value)'))==sorted(paare)
        p.fill('#benchSearch','Akimbo Pistolen')
        assert p.locator('#benchGun option').count()==17
        p.fill('#benchSearch','Flinten')
        assert p.locator('#benchGun option').evaluate_all('os=>os.map(o=>o.value)')==['double','w1887','hs10','shockwave','axe']
        kurz='shockwave' if mobil else 'double'
        p.select_option('#benchGun',kurz)
        def teil(key):
            return p.locator(f'#benchParts [data-part="{key}"]')
        if mobil:
            teil('schaft').select_option('draht')
            teil('zubehoer').select_option('schaft')
        else:
            teil('barrel').select_option('long')
        teil('akimbo').select_option('true')
        assert teil('schaft').input_value()=='none'
        assert teil('zubehoer').input_value()=='none' if mobil else teil('barrel').input_value()=='short'
        assert p.locator('#benchUebernehmen').is_visible()
        klick('#benchVorschau')
        assert teil('akimbo').input_value()=='false'
        assert teil('schaft').input_value()=='draht' if mobil else teil('barrel').input_value()=='long'
        teil('akimbo').select_option('true')
        klick('#benchUebernehmen')
        assert p.locator('#benchSaved').text_content()=='Gespeichert'
        bild(kurz)
        ident='hs10' if mobil else 'w1887'
        p.select_option('#benchGun',ident)
        p.select_option('#benchParts [data-part="gehaeuse"]','langrahmen')
        p.select_option('#benchParts [data-part="akimbo"]','true')
        assert p.locator('#benchSaved').text_content()=='Gespeichert'
        p.evaluate("document.querySelector('#bench').scrollTop=0")
        assert p.evaluate("bench.scrollWidth<=bench.clientWidth")
        bild(ident)
        for art in ('inspect','reload','shot'):
            klick(f'#benchClips [data-clip="{art}"]')
            p.wait_for_function("key=>benchCanvas.dataset.clip===key",arg=art)
            p.eval_on_selector('#benchTime',"""(u)=>{u.value=Math.min(.51,u.max/2);u.dispatchEvent(new Event("input"))}""")
            bild(ident+'-'+art)
        klick('#benchTry')
        p.wait_for_function("name=>document.querySelector('#ammo small')?.textContent.includes(name)",arg="High Standard" if mobil else "Winchester")
        p.wait_for_function("()=>document.querySelector('#ammo').textContent.includes('Akimbo')")
        # Erst nach der Montage der zweiten Waffe sind beide Magazine geladen.
        p.wait_for_function("n=>ammo.textContent.includes('L '+n+' | R '+n)",arg=4 if mobil else 5)
        p.wait_for_timeout(1150)
        bild(ident+'-stand')
        print(ident,'Werkstatt, Handkamera und Schiessstand bestanden',flush=True)
    except Exception:
        print(fehler,p.locator('#ammo').text_content(),flush=True)
        if pfad:
            p.screenshot(path=pfad/f'fehler-{breite}.png')
        raise
    finally:
        ctx.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--bilder',type=Path)
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            for mobil in (False,True):
                pruefen(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',mobil,args.bilder)
        finally:
            browser.close()
            host.shutdown()
