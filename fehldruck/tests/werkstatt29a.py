"""Alle 184 Vorschläge aus 2.9a bis 2.9c sowie Bearbeitung, Rückkehr vom Schiessstand und Übernahme."""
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
    p.set_default_timeout(180000)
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
        p.fill('#benchSearch','2.9a')
        assert p.locator("#benchGun option").count()==28
        vorher=stand()
        if not mobil:
            # Im selben DOM-Durchlauf jeden Vorschlag mit dem Profil vergleichen.
            # Pro Klick zeichnet die Werkstatt das Modell beim nächsten Frame.
            assert p.evaluate("""async()=>{
              const {entwurf}=await import('./werkstatt-vorschlag.js')
              let n=0
              for(const [runde,soll] of [['29a',28],['29b',42],['29c',22]]){
                benchSearch.value=runde
                benchSearch.dispatchEvent(new Event('input'))
                if(benchGun.options.length!==soll)throw Error(runde)
                for(const {value:id} of Array.from(benchGun.options)){
                  benchGun.value=id
                  benchGun.dispatchEvent(new Event("change"))
                  for(const [button,form] of [[benchModern,true],[benchFrei,'frei']]){
                    if(button.hidden)throw Error(id+' Auswahl fehlt')
                    button.click()
                    const vorlage=entwurf(id,null,form)
                    for(const el of benchParts.querySelectorAll('select[data-part]')){
                      const feld=el.dataset.part
                      const soll=feld==='underLoad'?(vorlage.underLoad??'normal'):vorlage.config[feld]
                      if(el.value!==String(soll))throw Error(id+' '+feld+' '+el.value)
                    }
                    if(vorlage.load&&benchLoad.value!==vorlage.load)throw Error(id+' Ladung')
                    if(benchMuster.hidden!==(vorlage.config.grip!=='struktur'))throw Error(id+' Griffmuster')
                    if(benchUebernehmen.hidden||bench.scrollWidth>bench.clientWidth)throw Error(id+' Vorschau')
                    benchVorschau.click()
                    n++
                  }
                }
              }
              return n
            }""")==184
        for runde,modell,form in [('29b','lewis','Frei'),('29c','ksg','Modern'),('29c','shield','Frei')]:
            p.fill('#benchSearch',runde)
            p.select_option("#benchGun",modell)
            klick("#bench"+form)
            if modell=="shield":
                klick("#benchViews [data-view=shield]")
            assert p.input_value("#benchParts [data-part=gehaeuse]")==form.lower()+runde
            bild(modell)
            klick("#benchVorschau")
        p.fill('#benchSearch','2.9a')
        assert stand()==vorher
        p.select_option("#benchGun","ppsh")
        bild("Klassisch")
        klick("#benchModern")
        assert p.input_value("#benchParts [data-part=gehaeuse]")=="modern29"
        assert p.input_value("#benchLoad")=="tracer"
        bild("Modern")
        klick("#benchVorschau")
        klick("#benchFrei")
        assert p.input_value("#benchParts [data-part=muzzle]")=="suppressor"
        assert p.input_value("#benchParts [data-part=gehaeuse]")=="frei29"
        bild("Frei")
        p.select_option("#benchParts [data-part=laser]","light")
        assert stand()==vorher
        klick("#benchTry")
        p.wait_for_function("()=>ammo.textContent.includes('PPSh-41')&&ammo.textContent.includes('Leuchtspur')")
        p.keyboard.press("p")
        klick("#backToBench")
        assert p.input_value("#benchGun")=="ppsh"
        assert p.input_value("#benchParts [data-part=gehaeuse]")=="frei29"
        assert p.input_value("#benchParts [data-part=laser]")=="light"
        assert p.is_visible("#benchUebernehmen") and stand()==vorher
        klick("#benchUebernehmen")
        assert stand()!=vorher and p.text_content("#benchSaved")=="Gespeichert"
        klick("#benchClose")
        klick("#benchOpen")
        assert p.input_value("#benchParts [data-part=laser]")=="light"
        assert not fehler,fehler
        print(breite, "Vorschau, Teilewechsel, Probelauf, Rückkehr und Speichern geprüft", flush=True)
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
