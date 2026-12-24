"""Echte Werkstatteingaben im Schiessstand. Der Testserver wählt Modell und Blick auf den Boden für den Leinentest."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from sys import argv
from playwright.sync_api import sync_playwright
from browser import GAME
from werkstatt_sicht import Probe
from bedienung7 import PAD

out=Path(argv[1])
out.mkdir(parents=True,exist_ok=True)

def probe(b,url,w,h):
    touch=w<=900
    p=b.new_page(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch)
    if not touch:p.add_init_script(PAD)
    p.set_default_timeout(30000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    p.on('console',lambda m:print('Chrome',m.text[:200],flush=True) if m.type=='error' else None)
    click=p.tap if touch else p.click
    if touch: cdp=p.context.new_cdp_session(p)
    def rad():
        el=p.locator('#touch [data-key=swap]')
        box=el.bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        p.wait_for_selector('#weaponWheel:visible')
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        click('#umbauen')
    def capture(tag):p.screenshot(path=out/f'{tag}-{w}.jpg',quality=90)
    try:
        p.goto(url,timeout=75000)
        click('#practice')
        p.wait_for_function("bank47.ok")
        pruefungen=[
          ('revolver',[('muzzle','suppressor'),('akimbo','true')]),
          ('double',[('grip','leather'),('muzzle','suppressor')]),
          ('m60',[('muzzle','suppressor')]),
          ('mg42',[('muzzle','suppressor')]),
          ('lmg',[('muzzle','suppressor')]),
          ('lever',[('grip','wood'),('muzzle','suppressor')]),
          ('shield',[('barrel','long'),('muzzle','suppressor'),('schaft','light'),('slide','tactical')]),
          ('m82',[('muzzle','suppressor')]),
          ('mp5',[('schaft','telescopic'),('geklappt','true'),('optic','hybrid'),('support','vertical')]),
          ('g18',[('akimbo','true'),('magazine','extra'),('fireMode','auto')]),
          ('spas',[('fireMode','single')]),
          ('nail',[('magazine','long'),('support','guard'),('load','marker')]),
          ('rivet',[('magazine','extra'),('load','heavy')]),
          ('quad',[('grip','carry'),('optic','frame'),('load','smoke')]),
          ('gatling',[('optic','reflex')]),
          ('flamer',[('optic','screen')]),
          ('carbine',[('support','flamme')]),
          ('g36c',[('magazine','coupled'),('optic','hybrid')]),
          ('harpoon',[('grip','wet'),('support','reel'),('optic','ring'),('load','reel')])]
        if trommeln:
            pruefungen=[]
            for ident in ('g18','b93','mp7','scar','aug','famas','g36c','vss','shield','rifle','fern','m82','lmg','m60','mg42'):
                wahl=[('magazine','drum')]
                if ident in ('g18','b93','mp7'):wahl.append(('akimbo','true'))
                pruefungen.append((ident,wahl))
        for ident,wahl in pruefungen:
            if modelle and ident not in modelle:continue
            p.evaluate('id=>bank47.wahl(id)',ident)
            p.wait_for_function('id=>bank47.ok && bank47.g.id===id',arg=ident)
            if touch: rad()
            else:p.keyboard.press('u')
            p.wait_for_selector('#montage.bereit:visible')
            assert not p.locator('#montage [data-part=daempfer]').count()
            if ident=='shield':
                assert not p.locator('#montage [data-part=slide]').count()
                click('#montage [data-value=pistol]')
            for key,value in wahl:
                click('#montage [data-part="'+key+'"]')
                click('#montage [data-value="'+value+'"]')
                if key=='support' and value=='flamme':
                    click('#montage [data-part="magazine"]')
                    assert p.locator('#montage [data-value=drum]').is_disabled()
                    click('#montage [data-part="support"]')
                problem=p.evaluate("""()=>{
                 const all=[...document.querySelectorAll('#montage .teile button,#montage .optionen button,#montage footer button')]
                 return all.filter(b=>{
                  const r=b.getBoundingClientRect(),el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
                  return r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||!b.contains(el)
                 }).map(b=>b.dataset.part||b.dataset.value||b.dataset.action)
                }""")
                assert not problem,('Layout',w,ident,key,problem)
            p.wait_for_timeout(220)
            capture(ident)
            if ident=='shield':
                click('#montage [data-part=ansicht]')
                click('#montage [data-value=shield]')
                assert not p.locator('#montage [data-part=slide]').count()
                click('#montage [data-part=carrier]')
                click('#montage [data-value=strap]')
                p.wait_for_timeout(180)
                capture('Schild')
                click('#montage [data-part=ansicht]')
                click('#montage [data-value=all]')
                p.wait_for_timeout(180)
                capture('Gesamtansicht')
            click('#montage [data-action=ok]')
            p.wait_for_function('()=>bank47.ok')
            g=p.evaluate('bank47.g')
            if ident=='shield':assert g['carrier']=='strap'
            for key,value in wahl:
                assert str(g['selected' if key=='load' else key]).lower()==value,(ident,key,value,g)
            if trommeln:
                assert g.get('zweitMag') is None
                capture('Hand-'+ident)
            if ident in ('g36c','mp5') and not touch and not trommeln:
                p.keyboard.press('m');p.wait_for_function('bank47.g.zoom===1 && bank47.ok')
            if ident=='g36c' and not touch and not trommeln:
                p.keyboard.press('k');p.wait_for_function('bank47.g.zweitAktiv && bank47.ok')
                p.evaluate('samplePad({buttons:[12,5]})');p.evaluate('samplePad({})')
                p.wait_for_function('bank47.g.zoom===0 && bank47.ok')
                p.evaluate('samplePad({buttons:[12,2]})');p.evaluate('samplePad({})')
                p.wait_for_function('!bank47.g.zweitAktiv && bank47.ok')
                assert p.evaluate('bank47.g.fireMode')==g['fireMode']
            if not trommeln and ident in ('carbine','g18','quad','gatling','flamer'):capture('Hand-'+ident)
            if ident=='gatling' and not touch:
                # Die normale Anzeige am Waffenmodell bleibt beim Schiessen sichtbar.
                p.evaluate("""()=>{
                  const c=document.querySelector('#overlay').getContext('2d'),text=c.fillText
                  window.felder=[]
                  c.fillText=function(t,...args){
                    if(['KÜHLPAUSE','BEREIT','ANTRIEB','MOTOR AUS'].includes(t))felder.push(t)
                    return text.call(this,t,...args)
                  }
                }""")
                p.mouse.down()
                try:p.wait_for_function('bank47.g.temp>.55')
                finally:p.mouse.up()
                capture('Heiss-'+ident)
                assert not p.evaluate('felder'),p.evaluate('felder')
            if not touch and ident in ('quad','gatling','flamer','double','m60','mg42','m82','revolver') and not g.get('akimbo'):
                p.mouse.down(button='right')
                p.wait_for_function('bank47.aim>.99')
                capture('Visier-'+ident)
                p.mouse.up(button='right')
                p.wait_for_function('bank47.aim<.01')
            if ident=='harpoon' and not touch:
                p.evaluate('bank47.zumBoden()')
                p.mouse.click(w/2,h/2)
                p.wait_for_function('bank47.frei===1 && bank47.ok && bank47.g.mag===0')
                capture('Leine')
                p.keyboard.press('b')
                p.wait_for_function('bank47.eingeholt && !bank47.frei && bank47.ok')
            print(w,ident,'OK',flush=True)
            assert not errors,errors[:3]
    except Exception:
        print('Fehler',errors[:4],p.locator('body').inner_text()[:380],flush=True)
        capture('Fehler')
        raise
    finally:p.close()

trommeln='--trommeln' in argv
modelle={k for k in argv[2:] if not k.isnumeric() and k!='--trommeln'}
breiten={k for k in argv[2:] if k.isnumeric()}
with ThreadingHTTPServer(('127.0.0.1',0),partial(Probe,directory=str(GAME.parent))) as http,sync_playwright() as pw:
    Thread(target=http.serve_forever,daemon=True).start()
    b=pw.chromium.launch(channel='chrome',args=['--mute-audio','--enable-gpu','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required'])
    try:
        for w,h in [(1366,768),(844,390),(390,844)]:
            if not breiten or str(w) in breiten:probe(b,f'http://127.0.0.1:{http.server_port}/fehldruck/',w,h)
    finally:
        b.close();http.shutdown()
