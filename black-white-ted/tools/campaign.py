"""Run a story on the regular map with a deterministic input driver in a fresh Chrome profile."""
from pathlib import Path
import threading,sys,json
from functools import partial
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from browser import Static,root,out

# The driver supplies movement and actions, never points, unlocks, actor positions or damage.
drive="""()=>{
 const q=window.qa,g=q.game,p=g.player;
 if(q.screen==='intro')q.play();
 for(let j=0;j<58&&q.screen==='play';j++){
   const e=g.target||g.enemies.find(o=>o.hp>0),d=e?Math.hypot(e.x-p.x,e.z-p.z):0;
   const r=e?Math.atan2(e.x-p.x,e.z-p.z)-q.view.rig.yaw:0;
   const danger=g.enemies.some(o=>o.state==='windup'&&o.t+.14>=o.duration&&Math.hypot(o.x-p.x,o.z-p.z)<=o.reach+.4);
   q.input.down.clear();
   const k=d>1.74?1:0;q.input.x=Math.sin(r)*k;q.input.z=Math.cos(r)*k;
   if(danger)q.input.tap.add('dodge');
   else if(p.energy===100&&d<4.5)q.input.tap.add('special');
   else q.input.down.set('bot',j%20<3?'heavy':'light');
   if(g.bossReady)q.input.tap.add('boss');
   q.tick(.099);
 }
 return {screen:q.screen,level:g.level,phase:g.phase,score:g.score,health:p.hp,seconds:g.time,combo:g.stats.bestCombo,boss:g.boss?.phase,completed:q.data.completed.length}
}"""
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/spasswebsite/black-white-ted/index.html?qa'
errors=[]
results=[]
try:
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        p=b.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        p.set_default_timeout(15000)
        ev=p.evaluate
        def click(key):
            p.locator('[data-go="'+key+'"]').first.click()
        def shot(key):
            p.wait_for_timeout(270)
            p.screenshot(path=str(out/(key+'.png')))
        p.goto(url)
        click('accept')
        click('mode')
        click('map')
        p.locator('[data-opt=difficulty]').select_option('0')
        click('start')
        for i in range(8):
            for step in range(68):
                state=ev(drive)
                if i==0 and step==2:shot('grosse-kombo')
                if state['phase'] in ['win','loss']:break
                if i==7 and state['screen']=='intro':
                    shot('finale-phase-'+str(state.get('boss')))
            print(state,flush=True)
            assert state['phase']=='win' and state['level']==i and state['completed']==i+1,state
            results.append(state)
            shot('ergebnis-'+str(i+1))
            if i<7:click('next')
        click('home')
        p.reload()
        p.wait_for_function("qa.data.completed.length===8")
        click('cast')
        p.locator('[data-go=outfit][data-i="-1"]').click()
        assert ev("qa.data.costumes[0]===4")
        shot('garderobe')
        click('home')
        click('trials')
        assert p.locator('[data-go=trial]:enabled').count()==16
        click('home')
        click('settings')
        with p.expect_download() as download:click('export')
        exported=download.value
        saved=exported.path()
        p.on('dialog',lambda d:d.accept())
        click('reset')
        p.wait_for_selector('[data-go=accept]')
        click('accept')
        click('settings')
        p.locator('#file').set_input_files(dict(name='profil.json',mimeType='application/json',buffer=saved.read_bytes()))
        p.wait_for_function("qa.screen==='home' && qa.data.completed.length===8")
        p.locator('[data-go=mode][data-i=rush]').click()
        click('map')
        click('start')
        click('play')
        assert ev("qa.game.boss && qa.game.mode==='rush'")
        click('pause')
        click('home')
        print('Neuladen, Kostüm 5, 16 Aufgaben, Export, bestätigter Reset, Import und Boss Rush bestanden.',flush=True)
        b.close()
finally:
    (out/'kampagne.json').write_text(json.dumps({'results':results,'errors':errors},indent=2),encoding='utf-8')
    server.shutdown()
assert not errors,errors