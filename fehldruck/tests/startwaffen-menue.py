"""Startauswahl in getrennten Browserprofilen. Den Zielstand erzeugt startwaffen-zuerich.mjs."""
import argparse
import json
from pathlib import Path
from importlib import import_module

from playwright.sync_api import sync_playwright

SWISS='nassfutter.fehldruck.swissman.v1.'
BUCH='nassfutter.fehldruck.laufbahn.v1'
WAHL='#ausgabeplan[open]'
FELDER=WAHL+' select'


def lesen(p,key):
    return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)


def auswahl(p,frei):
    p.wait_for_selector(WAHL)
    werte=p.locator(FELDER).evaluate_all('list=>list.map(e=>Array.from(e.options,o=>o.value))')
    assert len(werte)==3
    alle=set().union(*werte)
    if frei:
        assert list(map(len,werte))==[40,40,14] and len(alle)==47,werte
        assert 'Alle Waffen freigeschaltet' in p.text_content(WAHL+' header small')
        assert all(p.locator(FELDER).nth(i).is_enabled() for i in range(3))
    else:
        assert len(alle)==16 and 'rocket' not in alle and 'taser' not in alle
    assert p.locator(WAHL).evaluate('e=>e.scrollWidth<=e.clientWidth+1')


def probe(br,url,stand,out):
    fehler=[]

    def seite(touch=False):
        p=br.new_page(viewport={'width':844 if touch else 1366,'height':390 if touch else 768},
                      has_touch=touch,is_mobile=touch)
        p.set_default_timeout(80000)
        p.on('pageerror',lambda e:fehler.append(str(e)))
        p.on('response',lambda r:fehler.append(r.url) if r.status>=400 else None)
        p.goto(url)
        p.wait_for_selector('#swissman:visible')
        return p

    p=seite()
    p.click('#swissman')
    p.click('#alpenrot .swStart button')
    auswahl(p,False)
    p.keyboard.press('Escape')
    assert not lesen(p,SWISS+'aktuell')
    print('Neues Profil und Abbruch ohne Freigabe',flush=True)
    p.evaluate('([k,v])=>localStorage.setItem(k,v)',[SWISS+'aktuell',stand])
    p.reload()
    p.click('#swissman')
    p.click('#alpenrot button.red')
    p.wait_for_selector('#game:visible')
    p.keyboard.down('w')
    try:
        p.wait_for_selector('#alpenrot:visible button.red')
    finally:
        p.keyboard.up('w')
    assert 'Alle Startwaffen freigeschaltet' in p.inner_text('#alpenrot')
    assert lesen(p,BUCH)['startwaffen'] is True
    assert lesen(p,SWISS+'freigabe.v2')['rang']==2
    p.screenshot(path=out/'Bericht.jpg')
    p.click('#alpenrot button.red')
    auswahl(p,True)
    for j,id in enumerate(['rocket','gatling','taser']):
        p.locator(FELDER).nth(j).select_option(id)
    assert p.locator(FELDER).evaluate_all('l=>l.map(e=>e.value)')==['rocket','gatling','taser']
    assert p.locator(FELDER).nth(1).locator('option[value=rocket]').evaluate("e=>e.disabled&&e.matches(':disabled')")
    p.screenshot(path=out/'Wahl.jpg')
    p.click(WAHL+' .red')
    p.wait_for_selector('#game:visible')
    def pruefen():
        s=lesen(p,SWISS+'aktuell')
        assert s['op']=='swiss02' and [g['id'] for g in s['w']['slots']]==['taser','rocket','gatling']
    pruefen()
    p.reload()
    p.click('#swissman')
    p.click('#alpenrot button.red')
    p.wait_for_selector('#game:visible')
    assert not p.is_visible(WAHL)
    pruefen()
    p.reload()
    p.click('#swissman')
    p.locator('.swListe button').first.click()
    auswahl(p,True)
    p.keyboard.press('Escape')
    pruefen()
    p.close()
    print('Zieleinlauf, Weiter, Sonderwaffen, Laden und Wiederholung OK',flush=True)

    p=seite(True)
    p.evaluate('k=>localStorage.setItem(k,JSON.stringify({version:2,rang:8,ende:false}))',SWISS+'freigabe.v2')
    p.reload()
    p.tap('#swissman')
    p.locator('.swListe button').nth(7).tap()
    auswahl(p,True)
    assert p.locator(FELDER).evaluate_all('l=>l.map(e=>e.value)')[:2]==['sg550','m82']
    p.locator(FELDER).nth(1).select_option('bow')
    p.screenshot(path=out/'Adlerauge-Touch.jpg')
    p.tap(WAHL+' [data-back]')
    assert lesen(p,BUCH)['startwaffen'] and not lesen(p,SWISS+'aktuell')
    p.reload()
    p.tap('#sonder');p.tap('#special')
    p.locator('#missions .missionRow button').first.tap()
    auswahl(p,True)
    p.close()
    print('Bestehende Freigabe, Adlerauge und Sondereinsatz mit Touch OK',flush=True)
    assert not fehler,fehler


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('stand',type=Path)
    cli.add_argument('bilder',type=Path)
    cli.add_argument('--url')
    args=cli.parse_args()
    args.bilder.mkdir(exist_ok=True,parents=True)
    web=None if args.url else import_module('swiss-luftfilm').server()
    try:
        with sync_playwright() as pw:
            br=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11','--mute-audio'])
            try:
                url=args.url or f'http://127.0.0.1:{web.server_port}/fehldruck/'
                probe(br,url,args.stand.read_text('utf-8'),args.bilder)
            finally:
                br.close()
    finally:
        if web:
            web.shutdown()
            web.server_close()
