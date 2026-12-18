"""Verlieren, wiederholen, Kontrollpunkt, Fokus und Regie im echten Browser."""
from functools import partial
from http.server import ThreadingHTTPServer
import threading
import json
from playwright.sync_api import sync_playwright
import browser as run

def exercise(p):
    ev=p.evaluate
    go=lambda name:run.button(p,name)
    go('gentle')
    assert ev('qa.data.settings.reduced && qa.data.settings.black')
    go('mode')
    go('map')
    p.locator('[data-opt=difficulty]').select_option('3')
    go('start')
    go('play')
    p.keyboard.down('w')
    p.mouse.click(600,300)
    p.wait_for_timeout(220)
    ev("window.dispatchEvent(new Event('blur'))")
    assert ev("qa.screen==='pause' && qa.input.down.size===0")
    p.keyboard.up('w')
    p.wait_for_function("qa.sound.ctx.state==='suspended'")
    go('settings')
    ev("""()=>{const f=document.querySelector('[data-opt=music]');f.value=0;f.dispatchEvent(new Event('input',{bubbles:true}))}""")
    go('pause')
    go('play')
    p.wait_for_function("qa.sound.ctx.state==='running' && qa.sound.bus.music.gain.value<.001")
    go('pause')
    go('restart')
    go('play')
    assert ev('qa.game.time<2 && qa.game.score===0')
    lose="""()=>{qa.input.clear();for(let i=0;i<1800&&qa.screen==='play';i++)qa.tick(.096);
        return [qa.screen,qa.game.phase,qa.game.time,qa.data.completed.length]}"""
    first=ev(lose)
    assert first[:2]==['result','loss'] and first[3]==0 and p.locator('[data-go=resume]').count()==0,first
    go('restart')
    go('play')
    ev("""()=>{qa.input.down.set('test','light');for(let i=0;i<800&&qa.game.unlocked===0&&qa.screen==='play';i++)qa.tick(.096);qa.input.clear()}""")
    cp=ev("qa.data.checkpoints[0]")
    assert cp>=1
    second=ev(lose)
    assert second[:2]==['result','loss'] and second[3]==0,second
    go('resume')
    assert ev('qa.game.score===qa.game.plan.thresholds[qa.game.unlocked-1]')
    p.reload()
    p.wait_for_function('!!window.qa')
    go('mode')
    go('map')
    go('resume')
    assert ev('qa.game.unlocked===qa.data.checkpoints[0] && qa.game.score===qa.game.plan.thresholds[qa.game.unlocked-1]')
    go('play')
    go('pause')
    go('home')
    # Prüft, dass der Renderer die alten Geometrien beim wiederholten Wechsel freigibt.
    counts=[]
    for i in range(5):
        ev("qa.start({mode:'arena',level:6});qa.play()")
        p.wait_for_timeout(200)
        go('pause')
        go('home')
        p.wait_for_timeout(170)
        counts.append(ev("({...qa.view.gl.info.memory})"))
    assert counts[-1]['geometries']<=counts[1]['geometries']+1,counts
    assert counts[-1]['textures']<=counts[1]['textures']+1,counts
    return dict(first=first,second=second,checkpoint=cp,menu=counts,errors=run.errors)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            p=b.new_page(viewport=dict(width=1366,height=768))
            run.check(p)
            result=exercise(p)
            b.close()
            print(result)
            (run.out/'wechsel.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    finally:
        server.shutdown()
    assert not run.errors,run.errors
