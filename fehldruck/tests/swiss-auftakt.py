"""Nur im lokalen Testserver die Simulation anhalten und Eingaben einzeln auswerten."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME
from bedienung7 import PAD

# WebAudio zeichnet nur die Laufzeiten auf. Kein Mikrofon oder Loopback.
TON = """
window.toene=[]
const starten=AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start=function(...args){
 const b=this.buffer
 if(b&&(b.length===65964&&b.sampleRate===16000||b.length===28800&&b.sampleRate===32000))
  toene.push([b.length,args[0],args[1],args[2]])
 return starten.apply(this,args)
}
"""
PROBE = """
window.startprobe=async fall=>{
 const {focus}=await import('./mission.js'),{aufgabe}=await import('./swiss-einsatz.js')
 const {face,dist}=await import('./space.js'),{koffer}=await import('./swiss-auftakt.js')
 clear()
 s=fresh('swiss01');s.difficulty='normal'
 resetFocus(s);selectMap();resetTrigger(s.w);previous=null
 $('menu').hidden=true;$('game').hidden=false;options.mobile=controls.mobile()
 if(fall==='stumm')audio.set({...options,master:0,dialog:0})
 await audio.unlock()
 audio.update(s,0)
 window.tonprobe=()=>{audio.update(s,0);return toene}
 const p=s.p
 function bild(){
  previous=null;render(0)
  return {a:s.sw.auftakt,ton:toene,frage:focus(s)?.key,ziel:aufgabe(s)[0],
   ruf:$('bubble').hidden?'':$('bubble').querySelector('span').innerText,
   waffe:getComputedStyle($('armament')).display,schuss:s.stats.shots,alarm:s.stats.alarms}
 }
 window.ablauf=(t,zimmer=false)=>{
  if(zimmer){
   Object.assign(p,{x:12.91,y:12,z:2.88})
   p.yaw=face(p,koffer);p.pitch=Math.atan2(koffer.y-eyes(p).y,dist(p,koffer))
  }
  while(s.t<t)step(s,{},1/120,emit)
  audio.update(s,0)
  return bild()
 }
 window.bedienen=(knopf=-1)=>{
  const now=performance.now()+30
  if(window.virtualPad){
   virtualPad.buttons[0].pressed=knopf===0;virtualPad.buttons[0].value=knopf===0?1:0
   pad.poll(now)
  }
  const i=pad.merge(controls.sample(now),s,1/120)
  step(s,i,1/120,emit);controls.applied(s,i)
  return {...bild(),benutzt:i.use}
 }
 return bild()
}
"""

def pruefen(browser, url, fall):
    mobil = fall == "stumm"
    page = browser.new_page(viewport={"width": 844 if mobil else 1152, "height": 390 if mobil else 648},
                            is_mobile=mobil, has_touch=mobil)
    fehler = []
    page.on("pageerror", lambda e: fehler.append(str(e)))
    page.on("response", lambda r: fehler.append(r.url) if r.status >= 400 and
            not (fall == "fehlt" and r.url.endswith("swiss-nei.wav")) else None)
    page.add_init_script(TON)
    if fall == "fehlt":
        page.route("**/swiss-nei.wav", lambda route: route.fulfill(status=404, body=""))
        page.add_init_script(PAD)
    if fall == "abgelehnt":
        page.add_init_script("AudioContext.prototype.resume=async()=>{throw new DOMException('abgelehnt')}")
    src = (GAME / "main.js").read_text("utf8")
    src = src.replace("function animate(now){", "function animate(now){if(s.sw)return;")
    src = src.replace("resize();menu()", PROBE + "\nresize();menu()")
    page.route("**/fehldruck/main.js", lambda r: r.fulfill(content_type="text/javascript", body=src))
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_selector("#swissman:visible", timeout=90000)
    def foto(name):
        if fall in ["Desktop","stumm"]:
            page.screenshot(path=ZIEL / f'{"Touch" if mobil else "Desktop"}-{name}.jpg', quality=91)
    def druck():
        if mobil:
            page.tap('[data-key="use"]')
        elif fall == "fehlt":
            page.evaluate("bedienen()")
            return page.evaluate("bedienen(0)")
        else:
            page.keyboard.press("f")
        return page.evaluate("bedienen()")
    vor = page.evaluate("f=>startprobe(f)", fall)
    assert vor['waffe'] == 'none' and not any(vor['a'].values()), vor
    if fall in ["Desktop","stumm"]:
        page.wait_for_function("tonprobe().length===2", timeout=15000)
    if fall == "fehlt":
        page.wait_for_function("tonprobe().length===1", timeout=15000)
    foto("TV")
    if mobil:
        assert not page.locator('[data-key="fire"]').is_visible()
    ruf = page.evaluate("ablauf(4.45)")
    assert ruf['ruf'] == 'NEI!' and ruf['a']['tv'] and not ruf['a']['nei'], ruf
    foto("NEI")
    koffer = page.evaluate("ablauf(5.31,true)")
    assert koffer['frage']=='waffenkoffer' and koffer['ziel']=='Waffen aus dem Schlafzimmer holen', koffer
    foto("nehmen")
    nach = druck()
    assert nach['a']['ausgeruestet'] and nach['waffe']!='none' and not nach['alarm'], nach
    if mobil:
        assert page.locator('[data-key="fire"]').is_visible()
    fertig = page.evaluate("ablauf(6.33)")
    foto("bereit")
    toene = fertig['ton']
    if fall == "fehlt":
        assert len(toene)==1 and toene[0][0]==65964, toene
    elif fall == "abgelehnt":
        assert len(toene)==0, toene
    else:
        assert [q[0] for q in toene]==[65964,28800], toene
        assert abs(toene[0][1]+toene[0][3]-toene[1][1])<.00001, toene
    assert not fehler, fehler
    print(fall, nach['benutzt'], nach['a'], toene, flush=True)
    page.close()

def echtstart(b, url):
    # Der reguläre Animationsrahmen läuft weiter. Keine Positionsvorgabe,
    # kein Eingriff in main.js und keine vorbereiteten lokalen Spielstände.
    p=b.new_page(viewport={"width":1280,"height":720})
    err=[]
    p.on('pageerror',lambda e:err.append(str(e)))
    p.on('response',lambda r:err.append(r.url)if r.status>=400 and 'favicon' not in r.url else None)
    p.add_init_script(TON)
    p.goto(url)
    p.click('#swissman',timeout=90000)
    p.click('#alpenrot .swStart button')
    p.click('#ausgabeplan .red')
    p.wait_for_selector('#game.ohneWaffen:visible',timeout=90000)
    for key in ['u','3','g','z','q']: p.keyboard.press(key)
    p.wait_for_function("document.getElementById('auftrag').innerText.toLowerCase().includes('waffen aus dem schlafzimmer')",timeout=90000)
    info=p.evaluate("""()=>{const s=JSON.parse(localStorage.getItem('nassfutter.fehldruck.swissman.v1.aktuell'));return [s.sw.auftakt,s.stats.shots,s.w.grenades,s.stats.alarms,toene]}""")
    print('Echtstart',info,err,flush=True)
    assert info[:4]==[dict(tv=True,nei=True,ausgeruestet=False),0,2,0] and len(info[4])==2 and not err
    p.reload()
    p.click('#swissman',timeout=90000)
    p.click('#alpenrot button.red')
    p.wait_for_selector('#game.ohneWaffen:visible',timeout=90000)
    p.wait_for_function("document.getElementById('auftrag').innerText.toLowerCase().includes('waffen aus dem schlafzimmer')",timeout=90000)
    p.wait_for_timeout(2500)
    print('Fortsetzen',p.locator('#goal').inner_text(),p.evaluate('toene'),err)
    assert not p.evaluate('toene') and not err
    p.close()

if __name__ == "__main__":
    import sys
    ZIEL = Path(sys.argv[1]) if len(sys.argv)>1 else GAME / 'previews/zuerich-2212/auftakt'
    ZIEL.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=GAME.parent)) as site,sync_playwright() as pw:
        Thread(target=site.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--autoplay-policy=no-user-gesture-required'])
        try:
            echtstart(b,f'http://127.0.0.1:{site.server_port}/fehldruck/')
            for fall in ["Desktop","stumm","fehlt","abgelehnt"]:
                pruefen(b,f'http://127.0.0.1:{site.server_port}/fehldruck/',fall)
        finally:
            b.close()
            site.shutdown()
