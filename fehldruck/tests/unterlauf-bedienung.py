"""SG 550 im laufenden Spiel. Die Probe wählt einmal den Übungsplatz-Slot,
anschliessend werden nur Tastatur, Maus und Touch am normalen Spiel benutzt."""
from argparse import ArgumentParser
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import umbau
from umbau import Site, GAME, INIT

umbau.PROBE+="""
window.ausgabeSG=async()=>{
 const {uebung}=await import('./trageplan.js')
 step(s,{slot:uebung.indexOf('sg550')},1/120,emit)
}
window.laufTest=()=>({switch:!!s.w.switchUnder,stock:s.w.underStock,queued:s.w.queuedReload,
 pump:s.w.slots[s.w.slot].under?.pump,energy:s.energy,mag:document.querySelector('#ammo').innerText})
"""
def probe(browser,url,width,height,folder):
    mobile=width!=1366
    p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=mobile,has_touch=mobile)
    p.add_init_script(INIT)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:700]))
    p.set_default_timeout(18000)
    p.goto(url)
    p.wait_for_selector('#swissman:visible',timeout=55000)
    click=p.tap if mobile else p.click
    click('#practice')
    p.wait_for_selector('#goal:visible')
    def wait(expr):
        p.wait_for_function("()=>{const v=readTest(),a=laufTest(),g=v.gun,u=g.under;return "+expr+"}")
    def ready():
        wait("v.mode==='play'&&v.ready&&!a.switch&&!a.queued&&a.pump==null")
    def gun():
        return p.evaluate('readTest().gun')
    def shot(label):
        if folder:
            folder.mkdir(parents=True,exist_ok=True)
            p.screenshot(path=folder/f'{width}-{label}.jpg',quality=92)
        assert not errors,errors
    def bounds():
        p.wait_for_selector('#montage.bereit')
        blocked=p.eval_on_selector_all('#montage button',"""bs=>bs.flatMap(b=>{
          const r=b.getBoundingClientRect(),a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(a)?[b.textContent]:[]
        })""")
        assert not blocked,(width,height,blocked)
        if mobile:assert not p.locator('#montage footer kbd:visible').count()
    def part(key,value):
        click('#montage [data-part='+key+']');bounds()
        click('#montage [data-value="'+value+'"]');bounds()
    def werk():
        ready()
        if mobile:
            cdp=p.context.new_cdp_session(p)
            r=p.locator('#touch [data-key=swap]').bounding_box()
            pt=dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=1)
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[pt]))
            p.wait_for_selector('#weaponWheel:visible')
            cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            click('#umbauen')
        else:p.keyboard.press('u')
        bounds()
    def ok():
        click('#montage [data-action=ok]');ready()
    def start():
        if mobile:click('#touch [data-key=alt]')
        else:
            p.keyboard.down('t');wait('u.active');p.wait_for_timeout(330);p.keyboard.up('t')
        wait('u.active');ready();assert gun()['under']['active']
    def reload():
        if mobile:click('#touch [data-key=reload]')
        else:p.keyboard.press('r')
        wait('v.reload');ready()
    try:
        ready();p.evaluate('ausgabeSG()');wait("g.id==='sg550'");ready()
        before=gun()
        werk();part('support','automatik');part('underLoad','dragon');part('magazine','drum')
        click('#montage [data-action=back]');ready()
        assert gun()==before
        werk()
        for key,value in [('optic','holo'),('fireMode','burst'),('laser','on'),('muzzle','suppressor'),
                          ('magazine','long')]:part(key,value)
        ok()
        timing=[p.evaluate('framesTest()')]
        werk();part('magazine','drum');shot('magazin')
        part('support','werfer');shot('unterlauf')
        part('underLoad','fire');shot('munition');ok()
        timing.append(p.evaluate('framesTest()'))
        g=gun()
        assert g['mag']==20 and g['magazine']=='drum' and g['under']['rounds']==['normal'] and not g['under']['active']
        start()
        reload()
        wait("a.mag.includes('1 / 2')")
        shot('brand')
        if mobile:
            click('#touch [data-key=fire]');wait('v.shots===1')
            click('#touch [data-key=fire]');p.wait_for_timeout(420)
            wait("a.mag.toLowerCase().includes('leer')");shot('leer')
            assert gun()['mag']==20 and gun()['under']['active']
            if width==844:
                reload()
                click('#touch [data-key=alt]');wait('!u.active');ready()
                cdp=p.context.new_cdp_session(p)
                for support,n in [('repetier',1),('automatik',4)]:
                    werk();part('support',support);part('underLoad','explosive');ok()
                    start();reload()
                    count=p.evaluate('readTest().shots')
                    r=p.locator('#touch [data-key=fire]').bounding_box()
                    pt=dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=2)
                    cdp.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[pt]))
                    wait('v.shots==='+str(count+n));p.wait_for_timeout(810)
                    cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
                    assert p.evaluate('readTest().shots')==count+n
                    assert gun()['mag']==20 and gun()['under']['active']
                    shot(support)
        else:
            p.mouse.move(640,350)
            p.mouse.down();wait("v.shots===1");p.mouse.up()
            wait("a.mag.toLowerCase().includes('leer')");shot('leer')
            p.mouse.click(670,352);p.wait_for_timeout(420)
            assert p.evaluate('readTest().shots')==1
            reload();assert gun()['under']['rounds']==['fire']
            p.keyboard.press('b');p.wait_for_selector('#unterwahl[open]')
            click('#unterwahl [data-sorte=gas]');click('#unterwahl [data-back]');ready()
            assert gun()['under']['selected']=='fire'
            p.keyboard.press('b');click('#unterwahl [data-sorte=gas]');click('#unterwahl .red');ready()
            assert gun()['under']['rounds']==['fire'] and gun()['under']['selected']=='gas'
            p.keyboard.press('t');wait('!u.active');ready()
            assert gun()['fireMode']=='burst' and gun()['mag']==20 and gun()['silencer'] and gun()['laser']=='on'
            shot('gewehr')
            for support,n in [('repetier',1),('automatik',4)]:
                werk();part('support',support);part('underLoad','explosive');ok()
                start();reload()
                count=p.evaluate('readTest().shots')
                if support=='automatik':
                    p.keyboard.press('z');wait('a.energy<200')
                p.mouse.down()
                wait('v.shots==='+str(count+n));p.wait_for_timeout(660);p.mouse.up()
                assert p.evaluate('readTest().shots')==count+n
                assert gun()['mag']==20 and gun()['under']['active']
                shot(support)
        print(width,height,'OK Lang / Trommel (Median, P95 ms)',timing,flush=True)
    except Exception:
        shot('fehler')
        print(p.evaluate('laufTest()'),errors,flush=True)
        raise
    finally:
        p.close()
if __name__=='__main__':
    ap=ArgumentParser()
    ap.add_argument('--shots',type=Path)
    ap.add_argument('--sizes',default='1366x768,640x360,844x390,932x430,390x844')
    args=ap.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'])
        try:
            for size in args.sizes.split(','):
                w,h=map(int,size.split('x'))
                probe(b,f'http://127.0.0.1:{server.server_port}/fehldruck/',w,h,args.shots)
        finally:
            b.close();server.shutdown()
