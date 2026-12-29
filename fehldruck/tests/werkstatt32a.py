"""Freie Klassiker und Kit-II-Details auf Desktop und Touch im Spiel testen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from argparse import ArgumentParser
from playwright.sync_api import sync_playwright
from base64 import b64decode
from browser import GAME, Handler


def pruefen(browser, url, mobil, pfad):
    breite, hoehe = (390, 844) if mobil else (1360, 960)
    ctx = browser.new_context(viewport={"width":min(breite,870),"height":min(hoehe,540)},is_mobile=mobil,has_touch=mobil)
    p = ctx.new_page()
    p.set_default_timeout(150000)
    fehler = []
    p.on("console",lambda e:fehler.append(e.text) if e.type=="error" and "Shader Error" in e.text else None)
    p.on("pageerror", lambda e:fehler.append(str(e)))
    p.on("response", lambda r:fehler.append(f"{r.status} {r.url}") if r.status>=400 else None)
    klick = p.tap if mobil else p.click
    def stand():
        return p.evaluate("localStorage.getItem('nassfutter.fehldruck.werkstatt.v1')")
    try:
        p.goto(url,wait_until="domcontentloaded")
        klick("#archiveButton")
        klick("#benchOpen")
        p.set_viewport_size({"width":breite,"height":hoehe})
        assert p.evaluate(r"""()=>{
          const buttons=Array.from(document.querySelectorAll('.benchSearch [data-katalog]'))
          const alle=[]
          for(const b of buttons){
            if(/\d/.test(b.textContent))throw Error(b.textContent)
            if(['alle','akimbo'].includes(b.dataset.katalog))continue
            b.click()
            if(b.scrollWidth>b.clientWidth+1)throw Error(b.textContent+' abgeschnitten')
            alle.push(...Array.from(benchGun.options,o=>o.value))
          }
          buttons[0].click()
          return alle.length===120&&new Set(alle).size===120&&benchGun.options.length===120
        }""")
        klick('[data-katalog=mp]')
        p.fill('#benchSearch','MP 40')
        assert p.locator('#benchGun option').count()==1 and p.input_value('#benchGun')=='mp40'
        p.fill('#benchSearch','')
        klick('[data-katalog=alle]')
        vorher=stand()
        def modell(id):
            p.select_option("#benchGun",id)
        def teil(k):
            return "#benchParts [data-part="+k+"]"
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
        # In jedem Kurzfilm an dieselbe Stelle springen, auch bei stummem Ton.
        p.evaluate("""async()=>{
          const {frei32}=await import('./werkstatt-32a.js')
          window.aufnahmen=async id=>{
            benchGun.value=id
            benchGun.dispatchEvent(new Event("change"))
            const frei=!!frei32[id]
            if(frei)benchFrei.click()
            else document.querySelector('[data-kit=kittaktik]').click()
            if(benchProben.hidden||benchUebernehmen.hidden)throw Error(id+' Vorlage')
            if(bench.scrollWidth>bench.clientWidth)throw Error(id+' Breite')
            const bilder=[]
            // Sechs taktische Vorlagen zeigen zusätzlich die drei SD-Hörproben.
            const vergleiche=[...benchProben.children].filter(b=>b.textContent.startsWith('Knall ·')).length
            if(vergleiche!==0&&vergleiche!==3)throw Error(id+' Klangvergleich')
            for(const b of benchProben.children){
              b.click()
              if(benchTransport.hidden||b.getAttribute('aria-pressed')!=='true')throw Error(id+' Transport')
              const t=({cop357:.95,martini:.81,tkb059:.237,lemat:.49,gyrojet:.159,gm94:.65,
                fg42:.55,ash12:.95,piat:.91,calico:.38,f2000:.254,neostead:1.11,
                pistol:.17,compact:.33,eagle:.20,g18:.57,b93:.70,c96:.88,p08:.18,vp9:.55,
                m92:.19,p210:.17,revolver:.44,sw500:1.08,saa:.9,rhino:1.08,
                mp:.9,mp5:1.42,uzi:.17,p90:.42,vector:.225,mp7:1.12,bizon:1.3,
                fmg9:.91,mp9:.9,ppsh:.55,thompson:.17,mac10:.2,vz61:.22,
                akm:.17,lever:.43,aug:.62,famas:.99,g36c:1.08,stgw57:1.10,g11:.17,fal:2.18,
                an94:.225,g3:2.46,sg553:1.08,sks:.90,svd:1.11,m14ebr:1.13,sg550sn:1.14,
                rifle:.69,fern:.81,m82:.22,vss:1.19,s18:2.14,k31:.55,wa2000:1.19,mosin:.68,m95:1.50})[id]??(benchCanvas.dataset.clip==='shot'?
                ({garand:.24,w1887:.35,harpoon:.25,quad:.28,rivet:.27,mg34:.28,gatling:.64})[id]:null)
              benchTime.value=t??benchTime.max*.37
              benchTime.dispatchEvent(new Event('input'))
              await new Promise(resolve=>requestAnimationFrame(()=>{
                bilder.push(benchCanvas.toDataURL('image/png').split(',')[1])
                resolve()
              }))
              if(bench.scrollWidth>bench.clientWidth)throw Error(id+' Film')
            }
            document.querySelector('[data-clip=model]').click()
            if(benchCanvas.dataset.licht!=='tag')throw Error(id+' Licht')
            if(id==='shield')document.querySelector('[data-view=shield]').click()
            const part=()=>benchParts.querySelector('[data-part=detail]')
            if(!frei){
              if(part()?.value!=='plus')throw Error(id+' Einbau')
              for(const o of Array.from(part().options)){
                part().value=o.value
                part().dispatchEvent(new Event('change'))
                if(part()?.value!==o.value)throw Error(id+' '+o.value)
              }
              if(id==='shield'){
                document.querySelector('[data-view=pistol]').click()
                if(part())throw Error('Rahmen an der Pistole')
                document.querySelector('[data-view=all]').click()
              }
            }
            benchVorschau.click()
            return {bilder,vergleiche}
          }
        }""")
        ids=p.evaluate("""async()=>[...(await import('./werkstatt-32a.js')).ids32a,
          ...(await import('./werkstatt-32b.js')).ids32b,...(await import('./werkstatt-32c.js')).ids32c,
          ...(await import('./werkstatt-32d.js')).ids32d,...(await import('./arsenal120.js')).neu120]""")
        anzahl=vergleiche=0
        for id in ids:
            test=p.evaluate('id=>aufnahmen(id)',id)
            assert len(test['bilder'])>test['vergleiche'],id
            vergleiche+=test['vergleiche']
            for j,data in enumerate(test['bilder']):
                assert len(data)>2200,(id,j)
                anzahl+=1
                if pfad:
                    (pfad/f"{id}-{j}-{breite}.png").write_bytes(b64decode(data))
            assert stand()==vorher and not fehler,(id,fehler)
        assert (anzahl-vergleiche,vergleiche)==(103,18),(anzahl,vergleiche)
        print(breite, "103 Sonderproben, 18 Klangvergleiche und alle Beschläge geprüft",flush=True)
        # Die Suche führt direkt zur Vorführung. Beim Teilewechsel gibt
        # der Hinweis an, wie man den Film wieder einblendet.
        p.fill('#benchSearch','3.2d')
        assert p.locator('#benchGun option').count()==24
        p.fill('#benchSearch','Sonderprobe Drehkammer')
        assert p.locator('#benchGun option').count()==1 and p.input_value('#benchGun')=='g11'
        klick('[data-kit=kittaktik]')
        p.select_option(teil('fireMode'),'single')
        p.select_option(teil('detail'),'standard')
        assert p.is_hidden('#benchProben') and 'Drehkammer' in p.text_content('#benchKitInfo')
        p.select_option(teil('detail'),'plus')
        klick('#benchProben button')
        assert p.get_attribute('#benchExtraLangsam','aria-pressed')=='true'
        assert p.text_content('#benchMarken').count('Schuss')==3
        klick('[data-clip=model]')
        assert p.input_value(teil('fireMode'))=='single'
        klick('#benchVorschau')
        assert stand()==vorher
        p.fill('#benchSearch','3.2c')
        assert p.locator('#benchGun option').count()==27
        p.fill('#benchSearch','Sonderprobe Kniegelenk')
        assert p.locator('#benchGun option').count()==1 and p.input_value('#benchGun')=='p08'
        klick('[data-kit=kittaktik]')
        assert 'Kniegelenk' in p.text_content('#benchProben')
        p.select_option(teil('detail'),'standard')
        assert p.is_hidden('#benchProben') and 'Gelenkbänder' in p.text_content('#benchKitInfo')
        p.select_option(teil('detail'),'plus')
        klick('#benchProben button')
        assert p.get_attribute('#benchExtraLangsam','aria-pressed')=='true'
        klick('[data-clip=model]')
        klick('#benchVorschau')
        p.fill('#benchSearch','')
        assert stand()==vorher
        modell('tkb059')
        klick('[data-kit=kitmodern]')
        klick('#benchProben button')
        assert p.get_attribute('#benchExtraLangsam','aria-pressed')=='true'
        klick('[data-clip=model]')
        klick('[data-clip=inspect]')
        assert p.get_attribute('#benchExtraLangsam','aria-pressed')=='false'
        klick('[data-clip=model]')
        klick('#benchVorschau')
        modell('garand')
        klick('#benchFrei')
        klick('#benchProben button:first-child')
        assert 'Laderahmen' in p.text_content('#benchMarken')
        klick('#benchProben button:last-child')
        assert 'Laderahmen' not in p.text_content('#benchMarken')
        klick('[data-clip=model]')
        klick('#benchVorschau')
        klick('[data-katalog=gewehre]')
        modell('carbine')
        klick('[data-kit=kittaktik]')
        p.select_option(teil('support'),'werfer')
        p.select_option(teil('detail'),'standard')
        assert p.input_value(teil('support'))=='werfer'
        p.select_option(teil('detail'),'plus')
        if pfad:
            p.evaluate('bench.scrollTop=0')
            p.screenshot(path=pfad/f'Werkstatt-{breite}.png')
        klick('#benchTry')
        p.wait_for_function("()=>ammo.textContent.includes('M4A1')")
        p.keyboard.press("p")
        klick("#backToBench")
        assert stand()==vorher and p.input_value(teil('detail'))=='plus'
        klick('#benchUebernehmen')
        assert stand()!=vorher
        klick('#benchClose')
        klick('#benchOpen')
        klick('[data-katalog=gewehre]')
        modell('carbine')
        assert p.input_value(teil('detail'))=='plus' and p.input_value(teil('support'))=='werfer'
        p.select_option(teil('gehaeuse'),'kitmodern')
        assert not p.locator(teil('detail')).count()
        assert not fehler,fehler
        print(breite, "Schiessstand, Übernahme und Rückbau geprüft",flush=True)
    except Exception:
        print(fehler, p.locator("#ammo").text_content(),flush=True)
        if pfad:
            pfad.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=pfad/f'fehler-{breite}.png')
        raise
    finally:
        ctx.close()

def detail_layout(browser,url):
    """Einen Gruppenwechsel vor dem nächsten 3D-Bild auf verdeckte Tasten prüfen."""
    p=browser.new_page(is_mobile=True,has_touch=True)
    p.route("**/main.js",lambda r:r.fulfill(content_type="text/javascript",body=""))
    p.goto(url)
    p.evaluate("""async()=>{
      const {materialausgabe}=await import('./montage.js')
      const {createWeapons,makeGun}=await import('./weapons.js')
      const {kitDetails:details32}=await import('./werkstatt-kits.js')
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
        for(const id of Object.keys(details32)){
          s.w.slots[1]=makeGun(id);s.w.slot=1
          if(!m.open('gehaeuse'))throw new Error(id)
          m.view(false,true);m.lines({})
          if(id==='shield')klick('[data-value=shield]')
          klick('[data-part=gehaeuse]')
          klick('[data-value=kittaktik]');m.lines({})
          klick('[data-part=detail]')
          for(const {value:option} of details32[id].options){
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
    print("Zusatzteile aller 87 Modelle in zehn Fenstergrössen geprüft",flush=True)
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
            detail_layout(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/')
            for mobil in (False,True):
                pruefen(browser,f'http://127.0.0.1:{host.server_port}/fehldruck/',mobil,args.bilder)
        finally:
            browser.close()
            host.shutdown()
