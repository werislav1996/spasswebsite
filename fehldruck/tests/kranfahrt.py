"""Spielweg vom Zoll zur Abrechnung. Am Pult läuft die echte Eingabeschleife.

Der Test ersetzt nur den automatischen Bildtakt und die Eingaben ausserhalb der
Kranfahrt. Chrome simuliert Touch und ein Standardgamepad. Keine Spielstände.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import tempfile
from threading import Thread

from playwright.sync_api import sync_playwright
from browser import Handler, GAME
from bedienung7 import PAD

CHECK = """
 window.kai={
  state:()=>[s.mode,s.kranZeit,s.kranTreffer,s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch,s.stats.shots,s.stage],
  frame:()=>{
   const now=performance.now()+20
   last=now-dt*1000-.01;lag=0
   animate(now)
   return kai.state()
  },
  route:async inputs=>{
   for(const i of inputs){
    previous=eyes(s.p);step(s,i,dt,emit)
    if(s.mode==='dead')throw Error('Im Hafen gefallen')
   }
   lag=dt;render(.016);await strip.ready
   return kai.state()
  }
 }
"""


class Site(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        src=(GAME/'main.js').read_text('utf-8')
        body=src.replace('requestAnimationFrame(animate)','void 0').replace('resize();menu()',CHECK+'\n resize();menu()').encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def play(browser, url, tape, device):
    touch=device=='Touch'
    pad=device=='Pad'
    page=browser.new_page(is_mobile=touch,has_touch=touch,viewport=dict(width=844,height=390))
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if pad:
        page.add_init_script(PAD)
    page.goto(url)
    click=page.tap if touch else page.click
    click('#sonder');click('#special')
    click('#port');click('#ausgabeplan .red')
    page.wait_for_selector('#game:visible')
    def frame():
        return page.evaluate('kai.frame()')
    def ride(inputs):
        return page.evaluate('a=>kai.route(a)',inputs)
    def key(n,on):
        page.evaluate('([n,on])=>Object.assign(virtualPad.buttons[n],{pressed:on,value:+on})',[n,on])
    start=next(j for j,i in enumerate(tape) if i.get('aktion')=='crane')
    before=ride(tape[:start])
    assert before[0]=='play' and before[-1]==3,before
    if pad:
        page.evaluate('void virtualPad')
        key(0,True)
    elif touch:
        page.tap('[data-key="use"]')
    else:
        page.keyboard.down('f')
    pressed=frame()
    assert pressed[:3]==['crane',0,0],(device,pressed,errors)
    if pad:
        key(0,False)
    elif not touch:
        page.keyboard.up('f')
    # Simuliere die Takte zwischen zwei gerenderten Bildern wie im Spiel.
    hold=ride([{}]*60)
    if not touch:
        page.evaluate("dispatchEvent(new Event('blur'))")
        assert frame()[:2]==['paused',hold[1]]
        click('#resume')
        assert page.evaluate('kai.state()')[:2]==hold[:2]
    if pad:
        frame()
        key(1,True)
    elif touch:
        click('#skip')
    else:
        page.keyboard.press('f')
        page.mouse.move(123,178)
        assert frame()[0]=='crane'
        ride([{}]*214)
    after=frame()
    assert after[:3]==['play',None,2] and after[3:-1]==before[3:-1] and after[-1]==4,(device,before,after,errors)
    if pad:
        key(1,False)
    # Das erste freie Bild bleibt am Pult. Der restliche Weg führt bis
    # ans Boot. Kein zweites F vor dem tatsächlichen Ablegen.
    assert not any(i.get('use') for i in tape[start+1:start+277])
    rest=tape[start+277:]
    assert rest[0].get('use') is None
    assert ride(rest)[0]=='finale'
    assert ride([{}]*722)[0]=='report'
    assert not errors,errors
    print(device,'– ein Druck, zwei Treffer, Boot und Bilanz',flush=True)
    page.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        file=Path(tmp)/'hafen.json'
        subprocess.run(['node',str(GAME/'tests/sondereinsaetze.mjs'),'port','--out',str(file)],check=True)
        tape=json.loads(file.read_text('utf-8'))['frames']
        server=ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=str(GAME.parent)))
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        try:
            for device in ('F','Touch','Pad'):
                play(browser,f'http://127.0.0.1:{server.server_port}/fehldruck/',tape,device)
        finally:
            browser.close()
            server.shutdown()
