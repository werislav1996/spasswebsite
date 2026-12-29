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
        p.wait_for_selector('#menu:not([hidden]), #fail:not([hidden])', timeout=300000)
        assert not p.is_visible('#fail'), p.inner_text('#fail')
        klick("#archiveButton")
        klick("#benchOpen")
        p.set_viewport_size({"width":breite,"height":hoehe})
        p.fill('#benchSearch','2.9d')
        assert p.locator("#benchGun option").count()==35
        vorher=stand()
        def vorlagen(anzahl):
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
                  if(benchUebernehmen.hidden)throw Error(id+' Vorschau')
                  if(bench.scrollWidth>bench.clientWidth)throw Error(id+' Breite '+bench.scrollWidth+' > '+bench.clientWidth)
                  n++
                }
                benchVorschau.click()
              }
              return n
            }""")==3*anzahl
        if not mobil:
            vorlagen(35)
        def teil(k):
            return "#benchParts [data-part="+k+"]"
        for code,anzahl in [('29f',16),('29g',18),('29h',13)]:
            p.fill('#benchSearch',code)
            assert p.locator("#benchGun option").count()==anzahl
            if not mobil:
                vorlagen(anzahl)
            if code=='29h':
                p.select_option('#benchGun','shield')
                klick('[data-kit=kittaktik]')
                assert 'Sichtschutz' in p.text_content('#benchKitName')
                bild('Sichtschutz')
                klick('#benchVorschau')
            if code=='29f':
                p.select_option('#benchGun','svd')
                klick('[data-kit=kittaktik]')
                assert p.input_value('#benchLoad')=='match'
                bild('Birkensteg')
                klick('#benchVorschau')
        p.fill('#benchSearch','2.9e')
        assert p.locator("#benchGun option").count()==18
        if not mobil:
            vorlagen(18)
        for id,sorte in [('vss','subsonic'),('m82','match')]:
            p.select_option('#benchGun',id)
            klick('[data-kit=kittaktik]')
            assert p.input_value('#benchLoad')==sorte
            assert 'Modernisierungskit' in p.text_content('#benchKitName')
            klick('#benchVorschau')
        p.select_option('#benchGun','aug')
        klick('[data-kit=kitmodern]')
        assert p.input_value(teil('support'))=='fold'
        assert not p.locator(teil('support')+' option[value=werfer]').count()
        klick('[data-kit=kittaktik]')
        assert p.input_value(teil('support'))=='werfer'
        bild('Alpenbogen')
        klick('[data-clip=under]')
        p.wait_for_function("()=>benchTime.valueAsNumber>0")
        klick('[data-clip=model]')
        klick('#benchTry')
        p.wait_for_function("()=>ammo.textContent.includes('AUG')")
        p.keyboard.press("p")
        klick("#backToBench")
        assert p.input_value(teil('support'))=='werfer' and stand()==vorher
        klick('#benchVorschau')
        p.fill('#benchSearch','2.9d')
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

def unterlauf_layout(browser,url):
    """Einen Gruppenwechsel vor dem nächsten 3D-Bild auf verdeckte Tasten prüfen."""
    p=browser.new_page(is_mobile=True,has_touch=True)
    p.route("**/main.js",lambda r:r.fulfill(content_type="text/javascript",body=""))
    p.goto(url)
    p.evaluate("""async()=>{
      const {materialausgabe}=await import('./montage.js')
      const {createWeapons,makeGun}=await import('./weapons.js')
      const {kitTraeger,kitIds}=await import('./werkstatt-kits.js')
      const {modul33}=await import('./werkstatt-33.js')
      const s={w:createWeapons(),t:5,mode:'play',p:{hp:100,ground:true}}
      const m=materialausgabe(()=>s,{flush(){},unlock(){},lock(){}},()=>{},()=>{})
      document.getElementById('loading').hidden=true
      const root=document.querySelector('#montage')
      const klick=sel=>root.querySelector(sel).click()
      const pruefe=()=>[...root.querySelectorAll('button')].filter(b=>{
        const r=b.getBoundingClientRect(),a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(a)
      }).map(b=>b.dataset.part||b.dataset.value||b.dataset.action)
      window.probeKits=()=>{
        const fehler=[]
        for(const id of kitIds.filter(kitTraeger)){
          s.w.slots[1]=makeGun(id);s.w.slot=1
          if(!m.open('gehaeuse'))throw new Error(id)
          m.view(false,true);m.lines({})
          klick('[data-value=kittaktik]');m.lines({})
          klick('[data-part=support]')
          // Vier spätere Kit-Träger haben je nur ein passendes Modul.
          const module=modul33[id]?[modul33[id]]:['werfer','automatik','repetier','flamme']
          for(const option of [null,...module]){
            if(option)klick('[data-value='+option+']')
            const verdeckt=pruefe()
            if(verdeckt.length)fehler.push([id,option,verdeckt])
          }
          m.command('back')
        }
        return fehler
      }
    }""")
    p.evaluate('document.fonts.ready')
    for w,h in [(390,844),(360,740),(360,640),(320,568),(640,360),(844,390),(932,430),(1366,768),(1024,768),(768,1024)]:
        p.set_viewport_size(dict(width=w,height=h))
        fehler=p.evaluate('probeKits()')
        assert not fehler,(w,h,fehler)
    print("Unterlauf bei allen Kit-Trägern in zehn Fenstergrössen geprüft",flush=True)
    p.close()

if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--bilder',type=Path)
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as host,sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            unterlauf_layout(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/')
            for mobil in (False,True):
                pruefen(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',mobil,args.bilder)
        finally:
            browser.close()
            host.shutdown()
