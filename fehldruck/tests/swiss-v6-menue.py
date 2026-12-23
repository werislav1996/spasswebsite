"""Produktive Menüs in Chrome. Separater Testkontext, keine persönlichen Spielstände."""
from pathlib import Path
from sys import argv
from importlib import import_module
from playwright.sync_api import sync_playwright

film=import_module('swiss-luftfilm')
ordner=Path(argv[1])
ordner.mkdir(exist_ok=True,parents=True)

def probe(b,url,w,h,touch):
    p=b.new_page(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch)
    p.set_default_timeout(80000)
    fehler=[]
    p.on('pageerror',lambda e:fehler.append(str(e)))
    p.on('response',lambda r:fehler.append(r.url) if r.status>=400 and 'favicon' not in r.url else None)
    p.on('console',lambda m:print(m.text[:280],flush=True) if m.type=='error' else None)
    click=p.tap if touch else p.click
    def bild(name):
        p.screenshot(path=ordner/f'{name}-{w}.jpg',quality=91)
    def sicher():
        return p.evaluate("JSON.parse(localStorage.getItem('nassfutter.fehldruck.swissman.v1.aktuell'))")
    p.goto(url)
    click('#swissman')
    click('#alpenrot .swStart button')
    assert p.locator('#ausgabeplan:visible select').count()==3
    bild('Ausgabe')
    if touch: click('#ausgabeplan [data-back]')
    else: p.keyboard.press('Escape')
    assert sicher() is None and p.is_visible('#alpenrot')
    click('#alpenrot .swStart button')
    a=p.locator('#ausgabeplan select')
    a.nth(0).select_option('akm')
    a.nth(1).select_option('pump')
    a.nth(2).select_option('compact')
    click('#ausgabeplan .ausgabeZeile:nth-child(3) input')
    if touch:click('#ausgabeplan .red')
    else:
        p.focus('#ausgabeplan .red')
        p.keyboard.press('Enter')
    p.wait_for_selector('#game.ohneWaffen:visible')
    p.wait_for_function("document.querySelector('#auftrag').dataset.id==='swiss01/koffer' && +document.querySelector('#auftrag').style.opacity>.8")
    bild('Auftrag')
    s=sicher()
    assert [q['id'] for q in s['w']['slots']]==['compact','akm','pump']
    assert s['w']['slots'][0]['akimbo'] and not s['sw']['auftakt']['ausgeruestet']
    if touch:click('#pause')
    else:p.keyboard.press('Escape')
    p.wait_for_selector('#escape:visible')
    assert p.inner_text('#pausedGoal').lower()=='waffen aus dem schlafzimmer holen'
    click('#resume')
    if touch:click('#goal')
    else:p.keyboard.press('h')
    p.wait_for_function("!document.querySelector('#auftrag').hidden")
    p.reload()
    click('#swissman')
    click('#alpenrot button.red')
    p.wait_for_selector('#game.ohneWaffen:visible')
    assert not p.is_visible('#ausgabeplan') and sicher()['w']['slots']==s['w']['slots']
    assert not fehler,fehler
    print(w,h,'Wahl, Abbruch, Bestätigung, Koffer, Pause, Hilfe, Laden OK',flush=True)
    p.close()

if __name__=='__main__':
    with film.server() as web,sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio','--autoplay-policy=no-user-gesture-required'])
        try:
            for w,h,t in [(1366,768,False),(844,390,True),(390,844,True)]:
                probe(b,f'http://127.0.0.1:{web.server_port}/fehldruck/',w,h,t)
        finally:
            b.close()
            web.shutdown()
