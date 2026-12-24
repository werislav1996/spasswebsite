"""Fernsatz, Hitzesatz und die tatsächlichen Ladungen in der Spielszenenansicht."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from handgriffe import GAME, Site


def probe(page, url, bilder):
    page.goto(url)
    page.click('#practice')
    page.wait_for_selector('#game:visible')

    def bild(n, **eingabe):
        return page.evaluate('([opts,n])=>satzprobe.bild(opts,n)', [eingabe,n])

    def holen(waffe):
        page.evaluate('satzprobe.neu()')
        bild(285)
        assert bild(139, id=waffe, dx=-.122, dy=-.021)['id']==waffe

    def speichern(name):
        if bilder:
            bilder.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=bilder/(name+'.jpg'),type='jpeg',quality=92)

    def wahl(**teile):
        page.evaluate('satzprobe.oeffnen()')
        for k,v in teile.items():
            page.evaluate('a=>satzprobe.teil(a)',[k,v])
        page.wait_for_timeout(310)
        page.evaluate('satzprobe.ansehen()')
        page.wait_for_timeout(250)
        assert page.locator('#montage [data-action=ok]').is_enabled()

    def ok():
        page.evaluate('satzprobe.uebernehmen()')
        assert not page.locator('#montage').is_visible()

    holen('fern')
    wahl(muzzle='suppressor',support='bipod',zoom='1',load='hard')
    assert page.evaluate("satzprobe.zustand().gun.selected")=='normal'
    speichern('fernsatz')
    ok()
    bild(460)
    gun=page.evaluate("satzprobe.zustand().gun")
    assert gun['silencer'] and gun['rounds']==['hard']*5 and gun['zoom']==1,gun
    bild(1,inspect=True)
    bild(151)
    speichern('inspektion')
    bild(239)
    bild(143,aim=True)
    page.evaluate('satzprobe.zentrieren()')
    optik=page.evaluate('satzprobe.optisch(67)')
    assert optik['maske'] and optik['absehen']==6,optik
    speichern('zehnfach')
    assert bild(1,tap=True,aim=True)['loaded']==4
    bild(72,aim=True)
    assert not page.evaluate('satzprobe.optisch(67).maske')
    speichern('verschluss')
    bild(132,aim=True)
    assert page.evaluate('satzprobe.optisch(67).maske')
    holen('flamer')
    wahl(magazine='long',support='vertical')
    speichern('hitzesatz')
    ok()
    assert bild(164)['loaded']==80
    assert bild(178,reload=True)['loading']
    speichern('tankwechsel')
    assert bild(274)['loaded']==120
    bild(39,alt=True)
    loss=bild(89,fire=True,tap=True,dx=.22,dy=-.157)
    assert loss['loaded']==120-7*2,loss
    speichern('faecher')
    assert bild(45)['loaded']==loss['loaded']
    holen('rotation')
    wahl(magazine='long',muzzle='suppressor',load='dragon')
    speichern('munition')
    ok()
    bild(520)
    gun=page.evaluate("satzprobe.zustand().gun")
    assert gun['silencer'] and gun['rounds']==['dragon']*gun['mag'],gun
    assert bild(6,tap=True,fire=True)['loaded']==gun['mag']-1
    speichern('funken')
    for id in ('fern','flamer'):
        holen(id)
        bild(1,inspect=True)
        bild(151)
        if id=='flamer':
            speichern('tankpruefung')
        bild(239)
        bild(42,dx=-1.4488)
        bild(525,z=1)
        vorher=bild(96,aim=True)
        wand=page.evaluate('satzprobe.optisch(67)')
        assert wand['wand']>.7 and not wand['maske'] and wand['aim']<.05, (id,wand)
        speichern('wand-'+id)
        nachher=bild(48,fire=True,tap=True)
        if id=='flamer':
            assert nachher['loaded']==vorher['loaded']
        elif nachher['loaded']!=vorher['loaded']:
            assert page.evaluate("satzprobe.log.some(([typ])=>typ==='impact')")
        bild(192,z=-1)
        assert page.evaluate('satzprobe.optisch(67).wand')<.05
    print('Fernsatz, Hitzesatz, Wandkontakt, Rotationsdruck und Dragon’s Breath bestanden.')


if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('--gpu',action='store_true')
    cli.add_argument('--bilder',type=Path)
    args=cli.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent))) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if args.gpu else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        try:
            page=browser.new_page(viewport=dict(width=1280,height=720))
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            probe(page,f'http://127.0.0.1:{srv.server_port}/fehldruck/',args.bilder)
            assert not errors,errors
        finally:
            browser.close()
            srv.shutdown()
