"""Modernisierungskits auf Desktop und Touch im Spiel testen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from browser import GAME, Handler


def pruefen(browser, url, mobil, pfad):
    breite, hoehe = (390, 844) if mobil else (1360, 960)
    ctx = browser.new_context(viewport={"width":min(breite,870),"height":min(hoehe,540)},is_mobile=mobil,has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(45000)
    fehler = []
    p.on("console",lambda e:fehler.append(e.text) if e.type=="error" and "Shader Error" in e.text else None)
    p.on("pageerror", lambda e:fehler.append(str(e)))
    p.on("response", lambda r:fehler.append(f"{r.status} {r.url}") if r.status>=400 else None)
    klick = p.tap if mobil else p.click
    def stand():
        return p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkstatt.v1')")
    def bild(name):
        p.evaluate("bench.scrollTop=0")
        p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
        assert p.evaluate("bench.scrollWidth<=bench.clientWidth")
        assert not fehler,fehler
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=pfad/f"{name}-{breite}.png")
    try:
        p.goto(url,wait_until="domcontentloaded")
        klick("#archiveButton")
        klick("#benchOpen")
        p.set_viewport_size({"width":breite,"height":hoehe})
        klick("[data-katalog='29d']")
        assert p.locator("#benchGun option").count()==35
        vorher=stand()
        if not mobil:
            assert p.evaluate("""async()=>{
              const {entwurf}=await import('./werkstatt-vorschlag.js')
              let n=0
              for(const {value:id} of Array.from(benchGun.options)){
                benchGun.value=id
                benchGun.dispatchEvent(new Event("change"))
                for(const b of benchKit.querySelectorAll('button')){
                  b.click()
                  const c=entwurf(id,null,b.dataset.kit).config
                  for(const el of benchParts.querySelectorAll('select[data-part]')){
                    const feld=el.dataset.part
                    const wert=feld==='underLoad'?'normal':c[feld]
                    if(el.value!==String(wert))throw Error(id+' '+feld+' '+el.value+' statt '+wert)
                  }
                  if(benchUebernehmen.hidden||bench.scrollWidth>bench.clientWidth)throw Error(id+' Vorschau')
                  n++
                }
                benchVorschau.click()
              }
              return n
            }""")==105
        def teil(k):
            return "#benchParts [data-part="+k+"]"
        p.select_option('#benchGun','stgw57')
        klick('[data-kit=serie]')
        assert not p.locator(teil('laser')).count()
        klick('[data-kit=kitmodern]')
        assert p.input_value(teil('laser'))=='on'
        assert p.locator(teil('support')+" option[value=werfer]").count()==0
        klick('[data-kit=kittaktik]')
        assert p.input_value(teil('support'))=='automatik'
        bild('Saentis')
        for clip in ['install','under','inspect','shot','reload']:
            klick('[data-clip='+clip+']')
            p.wait_for_function("()=>benchTime.valueAsNumber>0")
            klick('#benchDetail')
            p.evaluate("()=>{benchTime.value=benchTime.max*.6;benchTime.dispatchEvent(new Event('input'))}")
            p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
            assert not fehler,fehler
            klick('[data-clip=model]')
        for modul in ('werfer','repetier','flamme','automatik'):
            p.select_option(teil('support'),modul)
            assert p.input_value(teil('support'))==modul
            klick('[data-clip=under]')
            p.wait_for_function("()=>benchTime.valueAsNumber>0")
            klick('[data-clip=model]')
        p.select_option(teil('underLoad'),'slug')
        assert stand()==vorher
        klick("#benchTry")
        p.wait_for_function("()=>ammo.textContent.includes('Stgw 57')")
        p.keyboard.press("p")
        klick("#backToBench")
        assert p.input_value(teil('underLoad'))=='slug'
        assert p.is_visible("#benchUebernehmen") and stand()==vorher
        klick("#benchUebernehmen")
        assert stand()!=vorher and p.text_content("#benchSaved")=="Gespeichert"
        klick("#benchClose")
        klick("#benchOpen")
        assert p.input_value(teil('gehaeuse'))=='kittaktik'
        assert p.input_value(teil('underLoad'))=='slug'
        p.select_option(teil('gehaeuse'),'none')
        assert not p.locator(teil('underLoad')).count() and not p.locator(teil('laser')).count()
        p.select_option('#benchGun','w1887')
        klick('[data-kit=kittaktik]')
        assert p.input_value(teil('akimbo'))=='true'
        bild('Hebelpaar')
        klick("#benchVorschau")
        assert not fehler,fehler
        print(breite, "Kits, Zeitlupe, vier Module, Testlauf, Speicherung und Rückbau geprüft", flush=True)
    except Exception:
        print(fehler, p.locator("#ammo").text_content(),flush=True)
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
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
