"""Isolierte Eingabeproben in Chrome über serve.py. Touch und Gamepad sind emuliert."""
from pathlib import Path
from runpy import run_path
from argparse import ArgumentParser

from playwright.sync_api import sync_playwright
from bedienung7 import PAD

vorbereiten = run_path(str(Path(__file__).with_name('kloten-bilder.py')))['vorbereiten']

PROBE = """
window.klotenBedienung=async fall=>{
 const {focus}=await import('./mission.js')
 const {karte}=await import('./swiss-karte.js')
 const {injure}=await import('./combat.js')
 const {stand,eyes,face,angle,dist}=await import('./space.js')
 clear()
 // Gleiche Sitzung und Mausbindung wie nach der Kapitelwahl. Jede Probe
 // erhält ihre eigene Aufstellung, keine Vorgabe für die zu prüfende Aktion.
 Object.assign(s,newGame(false,'swiss02'))
 s.t=16
 options.mobile=controls.mobile()
 options.autoAmmo=false
 options.autoCare=false
 for(const e of s.enemies)e.stun=100
 const p=s.p,m=karte(s.op)
 const t=m.doors.find(d=>d.from==='Abgang'&&d.to==='Zwischenlager')
 const phase={treppe:2,tuer:3,tausch:5,wagen:5}[fall]
 const hinweise=[]
 const meldung=e=>{
  if(e.kloten)hinweise.push([e.kloten,e.text,s.t])
  emit(e)
 }
 s.stage=s.sw.phase=phase
 if(fall==='treppe'){
  const {x,y,z}=m.nodes['Antritt Nord']
  Object.assign(p,{x,y,z,yaw:Math.PI/2,pitch:0})
 }else if(fall==='tuer'){
  Object.assign(p,{x:t.x,y:0,z:t.z-1.24,yaw:Math.PI,pitch:0})
 }else if(fall==='tausch'){
  const e=s.enemies[30]
  injure(s,e,300,eyes(e),'rifle',()=>{})
  Object.assign(p,{x:e.x,y:e.y,z:e.z})
  p.yaw=face(p,e.drop)
  p.pitch=-.86
 }else if(fall==='wagen'){
  // Isolierte Ausgangsposition am Eingang. Erst der Blick zur Stellwand,
  // dann die Bewegung über das echte Eingabegerät in die Fahrzeughalle.
  Object.assign(p,{x:207.8,y:0,z:234,pitch:0})
  p.yaw=face(p,m.studiowand)
  step(s,{},dt,meldung)
  step(s,{dx:angle(face(p,m.nodes.Fahrzeughalle)-p.yaw)},dt,meldung)
 }
 if(!stand(s,p.x,p.y,p.z))throw Error('Standplatz '+fall)
 const status=()=>{
  const f=focus(s)
  return {x:p.x,y:p.y,z:p.z,yaw:p.yaw,t:s.t,mode:s.mode,grund:p.ground,
   ziel:f?.key,text:f?.text,tuer:s.sw.doors[t.id].open,
   waffen:s.w.slots.map(g=>g.id),tausch:s.enemies[30].drop?.exchanged,
   hinweise,fluchtweg:s.sw.fluchtweg,uebernommen:s.sw.connected,geraet:eingabeart}
 }
 window.klotenTakte=(zahl,bis)=>{
  for(let j=0;j<zahl&&s.mode==='play';j++){
   const now=performance.now()+30
   pad.poll(now)
   const i=pad.merge(controls.sample(now),s,dt)
   step(s,i,dt,meldung)
   controls.applied(s,i)
   if(bis==='oben'&&p.x>=-120.18||bis==='unten'&&p.x<=-134.1)break
   if(bis==='wagen'&&dist(p,m.nodes.Fahrzeughalle)<2.68)break
   if(bis==='griff'&&focus(s)?.key==='sendung')break
  }
  previous=null
  if(s.mode==='play')render(0)
  return status()
 }
 pad.poll(performance.now())
 render(0)
 return status()
}
"""


def pruefen(browser, url, geraet):
    mobil = geraet == 'touch'
    page = browser.new_page(viewport={'width': 844, 'height': 390},
                            is_mobile=mobil, has_touch=mobil)
    if geraet == 'pad':
        page.add_init_script(PAD)
    fehler = vorbereiten(page, url, PROBE)
    cdp = page.context.new_cdp_session(page)

    def takte(anzahl=1, bis=None):
        return page.evaluate('q=>klotenTakte(...q)', [anzahl, bis])

    def pad(buttons=(), axes=(0, 0, 0, 0)):
        # poll() erfolgt im nächsten kontrollierten 120-Hz-Schritt.
        page.evaluate('q=>samplePad(q)', dict(buttons=buttons, axes=axes, frames=0))

    def beruehren(art, x=0, y=0):
        cdp.send('Input.dispatchTouchEvent', {'type': art, 'touchPoints':
                 [] if art == 'touchEnd' else [dict(x=x, y=y, id=1)]})

    def laufen(vor, wagen=False):
        taste = 'w' if vor else 's'
        achse = -1 if vor else 1
        if mobil:
            beruehren('touchStart', 136, 251)
            beruehren('touchMove', 136, 251+63*achse)
        elif geraet == 'pad':
            pad(axes=(0, achse, 0, 0))
        else:
            page.keyboard.down(taste)
        takte(1200 if wagen else 660, 'wagen' if wagen else ('oben' if vor else 'unten'))
        if mobil:
            beruehren('touchEnd')
        elif geraet == 'pad':
            pad()
        else:
            page.keyboard.up(taste)
        return takte(6)

    def aktion():
        if mobil:
            page.tap('#touch button[data-key="use"]', timeout=4500)
        elif geraet == 'pad':
            pad(buttons=(0,))
        else:
            page.keyboard.press('f')
        nach = takte()
        if geraet == 'pad':
            pad()
            takte()
        return nach

    if mobil:
        # Die gemeinsame Kapitelwahl erfolgt mit click. Eine Berührung
        # der freien Spielfläche aktiviert danach den normalen Touch-Modus.
        page.touchscreen.tap(440, 164)
    for fall, ziel in [('treppe', None), ('tuer', 'tuer'), ('tausch', 'loot'), ('wagen', 'sendung')]:
        vor = page.evaluate('q=>klotenBedienung(q)', fall)
        if fall == 'treppe':
            oben, unten = laufen(True), laufen(False)
            assert oben['y'] == 9.62 and oben['grund'], oben
            assert unten['y'] == 6 and unten['grund'], unten
            if mobil:
                beruehren('touchStart', 440, 168)
                beruehren('touchMove', 472, 168)
                beruehren('touchEnd')
            elif geraet == 'pad':
                pad(axes=(0, 0, .64, 0))
            else:
                if not page.evaluate('!!document.pointerLockElement'):
                    page.click('#dragMouse', timeout=4500)
                page.mouse.move(424, 180)
                page.mouse.down(button='middle')
                page.mouse.move(462, 180, steps=3)
                page.mouse.up(button='middle')
            nach = takte(10)
            if geraet == 'pad':
                pad()
                takte()
            assert abs(nach['yaw']-unten['yaw']) > .01, (unten, nach)
        else:
            if fall == 'wagen':
                assert not vor['uebernommen'] and vor.get('ziel') != ziel, vor
                assert [h[0] for h in vor['hinweise']] == ['kulisse'], vor
                assert vor['hinweise'][0][1].startswith('Die Kulisse aus der Sendung') and 'Produktionsleiter' in vor['hinweise'][0][1], vor
                vor = laufen(True, wagen=True)
                assert [h[0] for h in vor['hinweise']] == ['kulisse', 'abfahrt'], vor
                assert vor['hinweise'][1][2] - vor['hinweise'][0][2] >= 2.45, vor
                # Der voll ausgelenkte Touch-Stick erreicht die Tür im Sprint.
                # Ein verfrühter Griff darf den abfahrenden Wagen nicht überspringen.
                if vor['fluchtweg'] < .15:
                    if mobil:
                        assert page.locator('#touch button[data-key="use"]').is_hidden(), vor
                    else:
                        frueh = aktion()
                        assert not frueh['uebernommen'] and frueh['mode'] == 'play', frueh
                    vor = takte(120, 'griff')
                assert vor['fluchtweg'] >= .15, vor
            assert vor['ziel'] == ziel, vor
            nach = aktion()
            if fall == 'tuer':
                nach = takte(110)
                assert nach['tuer'] == 1, nach
            elif fall == 'tausch':
                assert nach['tausch'] and 'pump' in nach['waffen'] and 'pump' not in vor['waffen'], nach
            else:
                assert 'Geländewagen übernehmen' in vor['text'], vor
                assert nach['uebernommen'] and nach['mode'] == 'report', nach
        assert nach['geraet'] == geraet, nach
        assert not fehler, fehler
        print(geraet, fall, vor.get('text', ''), nach['mode'], flush=True)
    page.close()


if __name__ == '__main__':
    ap = ArgumentParser()
    ap.add_argument('--url', default='http://127.0.0.1:8218/fehldruck/')
    ap.add_argument('--geraet', choices=['tastatur', 'touch', 'pad'])
    args = ap.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--enable-gpu', '--use-angle=d3d11', '--mute-audio'])
        try:
            for geraet in ([args.geraet] if args.geraet else ['tastatur', 'touch', 'pad']):
                pruefen(browser, args.url, geraet)
        finally:
            browser.close()
