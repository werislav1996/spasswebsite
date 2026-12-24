"""Echte F-Eingabe, Tabwechsel, weiterlaufende Untertitel und lokaler Testbericht."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
import sys
from playwright.sync_api import sync_playwright
from browser import Handler, GAME

probe="""
window.prepare=key=>{
 const [x,z,yaw]=({lock:[87.7,13.45,0],table:[85,24.2,Math.PI],nachtrag:[77.25,18.9,Math.PI]})[key]
 Object.assign(s.p,{x,z,y:5,yaw,pitch:-.34})
 s.t=36;s.stage=key==='lock'?4:3
 Object.assign(s.flags,{intro:true,entry:true,shot:true,debt:true,call:true,card:true,grenades:true,proof:key==='lock',plate:key==='lock'})
 for(const e of s.enemies)e.hp=0
 s.w.grenades=2;s.w.slots[0].mag=5
}
window.statusNow=()=>({mode:s.mode,frozen:s.t,ui:s.uiTime,count:s.projectiles.length,
 shots:s.stats.shots,throwing:s.pose?.id==='throw',reload:s.w.reload?.at,reading:audio.stats().reading,
 text:document.querySelector('#bubble span').textContent,voice:audio.stats().voiceCount})
resize();menu()
"""


class Reading(Handler):
    def do_GET(self):
        if self.path!='/fehldruck/main.js':
            return super().do_GET()
        script=(GAME/'main.js').read_text('utf-8').replace('resize();menu()',probe).encode()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript')
        self.send_header('Content-Length',str(len(script)))
        self.end_headers()
        self.wfile.write(script)


with ThreadingHTTPServer(('127.0.0.1',0),partial(Reading,directory=GAME.parent)) as host,sync_playwright() as pw:
    Thread(target=host.serve_forever,daemon=True).start()
    try:
        browser=pw.chromium.launch(channel='chrome',args=['--enable-gpu','--use-angle=d3d11'] if '--gpu' in sys.argv else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for key in ['lock','table','nachtrag']:
            errors=[]
            context=browser.new_context()
            p=context.new_page()
            p.on('pageerror',lambda err:errors.append(str(err)))
            p.on('console',lambda m:print(m.text,flush=True) if m.type=='error' else None)
            p.goto('http://127.0.0.1:'+str(host.server_port)+'/fehldruck/?spieltest=1')
            p.wait_for_selector('#swissman:visible,#fail:visible')
            assert not errors and p.locator('#swissman').is_visible(),(errors,p.locator('body').inner_text())
            p.locator('#sonder').click();p.locator('#erst').click();p.locator('#new').click()
            p.evaluate('prepare',key)
            p.keyboard.press('g')
            # Beim Software-Rendering kann ein Bild länger als die restliche Wurfpose dauern.
            p.wait_for_function('statusNow().count===1 && !statusNow().throwing')
            p.keyboard.press('r')
            p.wait_for_function('statusNow().reload!==undefined')
            p.wait_for_selector('#prompt:visible',timeout=4000)
            p.keyboard.press('f')
            p.wait_for_selector('#puzzle:visible',timeout=6000)
            p.wait_for_function('statusNow().reading===true')
            start=p.evaluate('statusNow()')
            assert start['count']==1 and start['mode']==('lock' if key=='lock' else 'table'),start
            p.keyboard.down('i')
            p.mouse.down()
            p.wait_for_function('ui=>statusNow().ui>=ui+1.2',arg=start['ui'])
            after=p.evaluate('statusNow()')
            assert after['frozen']==start['frozen'] and after['ui']>start['ui']+1
            assert after['count']==1 and after['reload']==start['reload']
            cdp=p.context.new_cdp_session(p)
            cdp.send("Emulation.setFocusEmulationEnabled",{"enabled":False})
            other=p.context.new_page()
            other.bring_to_front()
            p.wait_for_function("statusNow().mode==='paused'")
            paused=p.evaluate('statusNow()')
            p.wait_for_timeout(300)
            assert p.evaluate('statusNow().ui')==paused['ui']
            p.bring_to_front()
            other.close()
            p.mouse.up()
            p.keyboard.up('i')
            if key=='table':
                with p.expect_download() as result:
                    p.locator('#escape').get_by_text('Testbericht lokal speichern').click()
                report=result.value.path().read_text('utf-8')
                assert 'Fotolabor' in report and 'Redaktionsschluss' in report and 'Tode 0' in report
            p.locator('#resume').click()
            p.wait_for_selector('#puzzle')
            p.keyboard.press('Escape')
            p.wait_for_function("statusNow().mode==='play'")
            back=p.evaluate('statusNow()')
            assert back['count']==1 and back['shots']==0,back
            p.wait_for_function("statusNow().count===0 && statusNow().reload===undefined")
            assert p.evaluate('statusNow().shots')==0 and not errors,errors
            print(key,'Lesen mit Wurf und Magazin, Tabwechsel, Abbruch und Rückkehr bestanden.',flush=True)
            context.close()
        browser.close()
    finally:
        host.shutdown()
