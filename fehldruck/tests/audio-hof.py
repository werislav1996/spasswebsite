"""Deckungsdialog mit echten Spielstimmen und dem Lautsprecherschalter in Chrome."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import sys

from playwright.sync_api import sync_playwright
from browser import Handler, GAME


PROBE = """
 const positions=[]
 const voice=audio.voice
 audio.voice=(role,pos,text)=>{
   const seconds=voice(role,pos,text)
   positions.push({role,x:pos?.x,y:pos?.y,text,seconds})
   return seconds
 }
 window.pair={
   track:()=>({positions,visible:!$('bubble').hidden,text:$('bubble').querySelector('span').textContent,
     speaking:audio.speaking(),voiceCount:audio.stats().voiceCount,mix:audio.stats().phoneMix,ready:audio.stats().ready}),
   start(){
     hud.reset();audio.endSpeech();positions.length=0
     s.uiTime=s.t=10;s.vanAt=0
     Object.assign(s.p,{x:17,y:0,z:63,yaw:0})
     Object.assign(s.flags,{intro:true,shot:true,call:true,debt:true})
     for(const enemy of s.enemies)enemy.hp=0
     const actor=s.enemies[0],partner=s.enemies[2]
     Object.assign(actor,{x:16,y:0,z:62,hp:24,coverAt:-5,withdrawUntil:13,state:'combat',barkAt:-5})
     Object.assign(partner,{x:18,y:0,z:62,hp:60,group:actor.group,visible:true,goal:{...s.p},
       stun:0,ammo:8,withdrawUntil:0,reload:0,state:'combat'})
     delete partner.support
     audio.update(s,.016)
     requestCover(s,actor,emit)
     hud.draw(s,options,controls.mobile())
     const first=structuredClone(this.track())
     // Die Spieluhr überholt die noch laufende Frage im selben JS-Aufruf.
     s.uiTime=s.t=12.62
     hud.draw(s,options,controls.mobile())
     return {first,early:this.track()}
   },
   reply(alive){
     const partner=s.enemies[2]
     partner.x=18.42
     if(!alive)partner.hp=0
     s.uiTime=s.t=12.62
     audio.update(s,.016)
     render(.016)
     return this.track()
   }
 }
 resize();menu()
"""


class Site(Handler):
    def do_GET(self):
        if self.path != '/fehldruck/main.js':
            return super().do_GET()
        script = (GAME/'main.js').read_text('utf8')
        script = "import {cover as requestCover} from './dienst-taktik.js'\n"+script
        assert script.count('resize();menu()') == 1
        script = script.replace('requestAnimationFrame(animate)', 'void 0')
        raw = script.replace('resize();menu()',PROBE).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


def run(p,url,mobile):
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.set_default_timeout(60000)
    click=p.tap if mobile else p.click
    def loaded():
        p.wait_for_selector('#swissman:visible,#fail:visible')
        assert not errors and p.locator('#swissman').is_visible(),(errors,p.locator('body').inner_text())
    p.goto(url)
    loaded()
    click('#options')
    assert p.is_checked('#phoneMix')==mobile
    click('#phoneMix')
    assert p.is_checked('#phoneMix')!=mobile
    click('#close')
    p.reload()
    loaded()
    click('#options')
    assert p.is_checked('#phoneMix')!=mobile
    click('#phoneMix')
    click('#close')
    click('#sonder');click('#erst');click('#new')
    p.wait_for_selector('#game:visible')
    p.wait_for_function('pair.track().ready')
    for alive in (True,False):
        start=p.evaluate('pair.start()')
        first,early=start['first'],start['early']
        assert first['speaking'] and early==first,start
        assert first['visible'] and len(first['positions'])==1,first
        assert first['mix']==mobile
        asker=first['positions'][0]
        assert asker['x']==16 and asker['y']>1 and asker['seconds']>.4,first
        assert first['text']==asker['text'],first
        p.wait_for_function('!pair.track().speaking',timeout=15000)
        after=p.evaluate('alive=>pair.reply(alive)',alive)
        assert after['voiceCount']==first['voiceCount']+int(alive),after
        assert len(after['positions'])==1+int(alive) and after['visible']==alive,after
        if alive:
            answer=after['positions'][1]
            assert answer['x']==18.42 and answer['role']!=asker['role'] and answer['seconds']>.4,after
            assert after['text']==answer['text']
        assert not errors,errors
    print('Touch' if mobile else 'Maus','Telefonprofil gespeichert, Frage und Antwort aus zwei Richtungen, gefallener Partner stumm.',flush=True)


with ThreadingHTTPServer(('127.0.0.1',0),partial(Site,directory=GAME.parent)) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        flags=['--enable-gpu','--use-angle=d3d11'] if '--gpu' in sys.argv else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
        browser=pw.chromium.launch(channel='chrome',args=flags)
        for mobile in (False,True):
            size=dict(width=844,height=390) if mobile else dict(width=1366,height=768)
            ctx=browser.new_context(viewport=size,has_touch=mobile,is_mobile=mobile)
            try:
                run(ctx.new_page(),f'http://127.0.0.1:{host.server_port}/fehldruck/',mobile)
            finally:
                ctx.close()
        browser.close()
    finally:
        host.shutdown()
