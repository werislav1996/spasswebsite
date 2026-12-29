"""Drehbare Seitenansichten, getrennte Schildteile und echte Schiessstandbilder."""
import argparse
import base64
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME


class Probe(Handler):
    """Nur der Testserver gibt Modellwahl und den gerade gezeichneten Frame frei."""

    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        src = (GAME/'main.js').read_text('utf8')
        src = "import {uebung as liste47} from './trageplan.js';import {sperre as halte47} from './montage.js';" + src
        src = src.replace("resize();menu()", """window.bank47={
          wahl(id){if(!s.practice || s.mode!=='play')throw Error(s.mode)
            step(s,{slot:liste47.indexOf(id)},dt,emit)},
          get ok(){return !halte47(s)},get aim(){return s.w.aim},
          get g(){return s.w.slots[s.w.slot]},
          zumBoden(){s.p.pitch=-.66},
          get frei(){return s.harpunen?.length??0},
          get eingeholt(){return s.w.einholZeit!=null},
          bilder:{},
          foto(){
            const r=s.w.reload,fort=r?(s.t-r.start)/r.duration:0
            const name=this.aim>.25&&this.aim<.95?'Anschlag':
              this.aim>.995?'Zielbild':fort>.3&&fort<.8?'Nachladen':''
            if(name&&!this.bilder[name])this.bilder[name]=renderer.domElement.toDataURL('image/png')
          }
        };resize();menu()""")
        src = src.replace("hud.draw(s,options,controls.mobile())",
                          "hud.draw(s,options,controls.mobile());if(bank47.aufnahme)bank47.foto()")
        payload = src.encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


def durchblick(p, bilder, ident, winkel):
    # Prüffelder bei 140 % Zoom, jeweils als Anteil des Canvas.
    if ident == 'aug':
        # Zwischen den beiden Endringen der integrierten Optik.
        felder = [(.53 if winkel > 0 else .42, .12, .05, .11)]
    else:
        # Die FAMAS hat einen offenen Tragebügel mit Diopter. Der gerade
        # obere Steg wird in der Schrägansicht kürzer. Darunter muss neben
        # dem Spannhebel das Papier sichtbar bleiben.
        x, breite = (.225, .33) if abs(winkel) == 90 else (.25, .27)
        felder = [(x, .26, breite, .05), (.30, .337, .05, .017)]
        if winkel < 0:
            felder = [(1-x-b, y, b, h) for x, y, b, h in felder]
    return p.evaluate("""async ([bilder,felder])=>{
      const proben=await Promise.all(bilder.map(async data=>{
        const img=new Image()
        img.src='data:image/png;base64,'+data
        await img.decode()
        const c=document.createElement('canvas'),ctx=c.getContext('2d')
        const w=c.width=img.width,h=c.height=img.height
        ctx.drawImage(img,0,0)
        return felder.map(([x,y,b,t])=>ctx.getImageData(w*x,h*y,w*b,h*t).data)
      }))
      return proben[0].map((feld,j)=>[
        feld.filter((v,i)=>i%4===0&&Math.abs(v-proben[1][j][i])>80).length,feld.length/4
      ])
    }""", [bilder, felder])


def seiten(p, out):
    for ident in ('aug', 'famas'):
        p.select_option('#benchGun', ident)
        assert p.input_value('#benchParts [data-part=optic]') == 'carry', ident
        p.locator('#benchCanvas').scroll_into_view_if_needed()
        for name, winkel in [('L', 90), ('R', -90), ('SL', 55), ('SR', -55)]:
            p.click('#benchHome')
            x, y, dx = p.evaluate("""winkel=>{
              const r=benchCanvas.getBoundingClientRect()
              benchZoom.value=140;benchZoom.dispatchEvent(new Event('input'))
              return [r.x+r.width*.5,r.y+r.height*.5,(winkel*Math.PI/180-1.31)/.012]
            }""", winkel)
            p.mouse.move(x, y)
            p.mouse.down()
            p.mouse.move(x+dx, y-15, steps=4)
            p.mouse.up()
            p.wait_for_function('w=>benchAngle.textContent.startsWith(w+"°")&&benchAngle.textContent.endsWith("140 %")',
                                arg=winkel % 360)
            bilder = []
            for ton, farbe in [('hell', '#ebe7cf'), ('dunkel', '#152120')]:
                p.evaluate("c=>document.querySelector('.benchStage').style.background=c", farbe)
                bild = p.locator('#benchCanvas').screenshot(path=out/f'{ident}-{name}-{ton}.png')
                bilder.append(base64.b64encode(bild).decode())
            felder = durchblick(p, bilder, ident, winkel)
            sichtbar, gesamt = felder[0]
            assert gesamt > 0 and sichtbar == 0, (ident, name, sichtbar, 'Hintergrundpixel im Gehäuse')
            if ident == 'famas':
                offen, gesamt = felder[1]
                assert offen == gesamt > 0, (ident, name, offen, gesamt, 'Durchgriff verdeckt')
        print(ident, 'beide Seiten und Schrägansichten', flush=True)
    p.evaluate("document.querySelector('.benchStage').style.removeProperty('background')")
    p.select_option('#benchGun', 'aug')
    for wert in ('iron', 'dot', 'holo', 'carry'):
        p.select_option('#benchParts [data-part=optic]', wert)
        p.locator('#benchCanvas').screenshot(path=out/f'aug-{wert}.png')


def varianten(p):
    # Das Archiv liest die globale Vorgabe neu, wenn das Modell gewechselt
    # wird. Nur in diesem frischen Browserprofil die Sonderwaffen freigeben.
    def globalwahl(variant):
        p.evaluate("""async v=>{
          const {book}=await import('./bilanz.js'),{prefer}=await import('./progress.js')
          if(v)book.found[v]=true
          prefer('normal',v)
        }""", variant)

    def teil(key):
        return p.locator('#benchParts [data-part='+key+']')

    for ident, variant, text in (
        ('pistol', 'match', 'Kompensator integriert'),
        ('mp', 'kurier', 'Schalldämpfer integriert'),
        ('mp', 'kurz', ''),
        ('carbine', 'sturm', 'Mündungsbremse integriert')
    ):
        globalwahl(variant)
        p.select_option('#benchGun', ident)
        if p.locator('#benchReset').is_enabled():
            p.click('#benchReset')
        if text:
            assert not teil('muzzle').count() and text in p.locator('#benchAction').text_content()
        if ident == 'mp':
            assert not teil('barrel').count()
        teil('laser').select_option('on')
        assert p.locator('#benchSaved').text_content() == 'Gespeichert'
        globalwahl(None)
        p.select_option('#benchGun', ident)
        assert teil('muzzle').input_value() == teil('barrel').input_value() == 'standard'
        teil('muzzle').select_option('suppressor')
        teil('barrel').select_option('long')
        assert p.locator('#benchVariant [value='+variant+']').evaluate("o=>o.disabled")
        assert p.locator('#benchVariantNote').text_content()
        globalwahl(variant)
        p.select_option('#benchGun', ident)
        teil('laser').select_option('none')
        globalwahl(None)
        p.select_option('#benchGun', ident)
        assert teil('muzzle').input_value() == 'suppressor' and teil('barrel').input_value() == 'long'
        p.click('#benchReset')
        p.select_option('#benchVariant', variant)
        teil('laser').select_option('on')
        p.select_option('#benchVariant', '')
        assert teil('muzzle').input_value() == teil('barrel').input_value() == 'standard'
        p.click('#benchReset')
    globalwahl('prisma')
    p.select_option('#benchGun', 'rifle')
    teil('optic').select_option('scope')
    teil('extra').select_option('fine')
    assert p.locator('#benchVariant').input_value() == 'prisma'
    assert p.locator('#benchSaved').text_content() == 'Gespeichert'
    p.click('#benchReset')
    globalwahl(None)
    print('Geerbte und explizite Umbauten mitsamt freien Teilen geprüft', flush=True)


def teile(p, out):
    def feld(key):
        return p.locator('#benchParts [data-part='+key+']')

    def ansicht(key):
        p.click('#benchViews [data-view='+key+']')
        assert feld('slide').count() == (key == 'pistol')
        assert feld('carrier').count() == (key == 'shield')
        assert feld('extra').count() == (key == 'shield')
        assert p.locator('#benchLoad').is_visible() == (key == 'pistol')

    p.select_option('#benchGun', 'pistol')
    assert feld('slide').locator('[value=extended]').evaluate("o=>o.disabled&&o.matches(':disabled')")
    assert 'verlängerten Lauf' in p.locator('#benchParts .teilSperre').text_content()
    feld('barrel').select_option('long')
    feld('slide').select_option('extended')
    assert feld('barrel').locator('[value=standard]').evaluate("o=>o.disabled&&o.matches(':disabled')")
    assert 'Extended' in p.locator('#benchParts .teilSperre').text_content()
    for ident in ('pistol', 'compact', 'g18', 'b93', 'eagle', 'shield'):
        p.select_option('#benchGun', ident)
        if ident == 'shield':
            ansicht('pistol')
        feld('barrel').select_option('long')
        for slide in feld('slide').locator('option').evaluate_all('opts=>opts.map(o=>o.value)'):
            feld('slide').select_option(slide)
            if slide == 'standard':
                assert not p.locator('#bench .vergleich').count()
                continue
            for art in ('vorteil', 'nachteil'):
                zeile = p.locator('#bench .vergleich .'+art).text_content()
                assert '→' in zeile and any(unit in zeile for unit in ('°', ' m', ' ms'))
            if slide == 'extended':
                p.locator('#bench .vergleich').screenshot(path=out/f'{ident}-Extended.png')
        print(ident, 'Schlittenvergleich', flush=True)
    feld('muzzle').select_option('suppressor')
    for carrier in ('factory', 'strap'):
        ansicht('shield')
        feld('carrier').select_option(carrier)
        feld('extra').select_option('window')
        for schaft in ('none', 'light'):
            ansicht('pistol')
            feld('schaft').select_option(schaft)
            ansicht('shield')
            assert feld('carrier').input_value() == carrier and feld('extra').input_value() == 'window'
            ansicht('all')
            ansicht('pistol')
            assert feld('schaft').input_value() == schaft and feld('muzzle').input_value() == 'suppressor'
    for w, h in ((1366, 768), (844, 390), (390, 844)):
        p.set_viewport_size(dict(width=w, height=h))
        for view in ('all', 'pistol', 'shield'):
            ansicht(view)
            p.locator('#benchCanvas').scroll_into_view_if_needed()
            assert p.evaluate("bench.scrollWidth<=bench.clientWidth")
            p.locator('#benchCanvas').screenshot(path=out/f'Schild-{view}-{w}.png')
    print('Schild, alle vier Kombinationen und neun Ansichten', flush=True)


def schiessstand(p, out):
    p.set_viewport_size(dict(width=1366, height=768))
    p.click('#benchClose')
    p.click('#archiveClose')
    p.click('#practice')
    p.wait_for_function('bank47.ok')

    def wahl(ident):
        p.evaluate('id=>bank47.wahl(id)', ident)
        p.wait_for_function('id=>bank47.ok&&bank47.g.id===id', arg=ident)

    for ident, optik in [('aug', 'carry'), ('aug', 'iron'), ('aug', 'dot'), ('aug', 'holo'), ('famas', 'carry')]:
        if p.evaluate('bank47.g.id') != ident:
            wahl(ident)
        if p.evaluate('bank47.g.optic') != optik:
            p.keyboard.press('u')
            p.wait_for_selector('#montage.bereit:visible')
            p.click('#montage [data-part=optic]')
            p.click('#montage [data-value='+optik+']')
            p.click('#montage [data-action=ok]')
            p.wait_for_function('optik=>bank47.ok&&bank47.g.optic===optik', arg=optik)
        # Nach einem langen Ladebild oder der Montage kann die Maussperre
        # fehlen. Dann dient der erste Klick nur der Rückkehr ins Spiel.
        gesperrt = "document.pointerLockElement===document.querySelector('#view')"
        if not p.evaluate(gesperrt):
            p.mouse.click(650, 330, button='middle')
            p.wait_for_function(gesperrt)
        p.evaluate('bank47.bilder={};bank47.aufnahme=true')
        p.mouse.down(button='right')
        p.wait_for_function('bank47.bilder.Zielbild')
        p.mouse.up(button='right')
        p.wait_for_function('bank47.aim<.01')
        if optik == 'carry':
            p.mouse.click(650, 330)
            p.wait_for_function('bank47.ok&&bank47.g.mag<25+(bank47.g.id==="aug"?5:0)')
            p.keyboard.press('r')
            p.wait_for_function('bank47.bilder.Nachladen&&bank47.ok')
        p.evaluate('bank47.aufnahme=false')
        bilder = p.evaluate('bank47.bilder')
        assert 'Anschlag' in bilder and 'Zielbild' in bilder, list(bilder)
        for name, daten in bilder.items():
            (out/f'{ident}-{optik}-{name}.png').write_bytes(base64.b64decode(daten.split(',')[1]))
        print(ident, optik, list(bilder), flush=True)

    wahl('shield')
    assert p.evaluate("bank47.g.carrier==='strap'&&bank47.g.schaft==='light'&&bank47.g.barrel==='long'")
    for stellung in (True, False):
        if p.evaluate('bank47.g.alt') != stellung:
            p.keyboard.press('b')
            p.wait_for_function('a=>bank47.ok&&bank47.g.alt===a', arg=stellung)
        p.screenshot(path=out/('Schild-oben.png' if stellung else 'Schild-unten.png'))
    p.mouse.click(650, 330)
    p.wait_for_function('bank47.ok&&bank47.g.mag<10')
    p.evaluate('bank47.bilder={};bank47.aufnahme=true')
    p.keyboard.press('r')
    p.wait_for_function('bank47.bilder.Nachladen&&bank47.ok')
    bild = p.evaluate('bank47.bilder.Nachladen')
    (out/'Schild-Nachladen.png').write_bytes(base64.b64decode(bild.split(',')[1]))
    wahl('aug')
    print('Schild heben, senken, feuern, nachladen, wechseln', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('shots', type=Path)
    parser.add_argument('--teil', choices=['seiten', 'teile', 'spiel'])
    args = parser.parse_args()
    args.shots.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Probe, directory=str(GAME.parent))) as srv, sync_playwright() as pw:
        Thread(target=srv.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--mute-audio', '--enable-gpu', '--use-angle=d3d11'])
        try:
            page = browser.new_page(viewport=dict(width=1440, height=960))
            page.set_default_timeout(25000)
            fehler = []
            page.on('pageerror', lambda e: fehler.append(str(e)))
            page.goto(f'http://127.0.0.1:{srv.server_port}/fehldruck/index.html', wait_until='domcontentloaded')
            page.click('#archiveButton')
            page.click('#benchOpen')
            if args.teil in (None, 'seiten'):
                seiten(page, args.shots)
            if args.teil in (None, 'teile', 'spiel'):
                varianten(page)
                teile(page, args.shots)
            if args.teil in (None, 'spiel'):
                schiessstand(page, args.shots)
            assert not fehler, fehler[:3]
        except Exception:
            page.screenshot(path=args.shots/'Fehler.png')
            print(fehler[:3], flush=True)
            raise
        finally:
            browser.close()
            srv.shutdown()
