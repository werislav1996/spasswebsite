"""Frische Browserprofile, echte Bildabstände, automatische Auflösung und laufender Ton."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import threading
from playwright.sync_api import sync_playwright
import browser as run

def measure(browser,width,height,level,mode):
    touch=width<1000
    page=browser.new_page(viewport=dict(width=width,height=height),has_touch=touch,is_mobile=touch)
    run.check(page)
    run.button(page,'accept')
    page.evaluate("""o=>{
      qa.start({...o,hero:0,difficulty:2});qa.play();
      if(o.mode==='story'){qa.input.tap.add('boss');qa.tick(.02);qa.play()}
    }""",dict(mode=mode,level=level,checkpoint=5 if mode=='story' else 0))
    page.keyboard.down('j')
    page.wait_for_timeout(2200)
    result=page.evaluate("""async()=>{
        const gl=qa.view.gl,ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info');
        const start=performance.now(),frames=[];
        let prev=start,lowest=1,maxCalls=0,maxTris=0;
        while(prev-start<8000){
            await new Promise(requestAnimationFrame);
            const now=performance.now();
            frames.push(now-prev);prev=now;
            lowest=Math.min(lowest,qa.view.scale);
            maxCalls=Math.max(maxCalls,gl.info.render.calls);
            maxTris=Math.max(maxTris,gl.info.render.triangles);
        }
        frames.sort((a,b)=>a-b);
        return {fps:1000*frames.length/(prev-start),p95:frames[Math.floor(.95*frames.length)],
            frames:frames.length,elapsedMs:prev-start,lowestScale:lowest,
            internal:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],maxCalls,maxTris,
            renderer:ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unbekannt',
            screen:qa.screen,mode:qa.game.mode,level:qa.game.level,score:qa.game.score,
            touch:document.body.classList.contains('touch'),audio:qa.sound.ctx.state};
    }""")
    assert result['screen']=='play' and result['touch']==touch and result['audio']=='running',result
    page.close()
    return result

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(run.Static,directory=str(run.root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    run.url=f'http://127.0.0.1:{server.server_port}/spasswebsite/'
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
            report={'chrome':b.version}
            for w,h,l,m in [(844,390,0,'arena'),(1366,768,0,'arena'),(1366,768,7,'story')]:
                key=f'{w}x{h}-{m}'
                report[key]=measure(b,w,h,l,m)
                print(key,report[key],flush=True)
            b.close()
    finally:
        server.shutdown()
    assert not run.errors,run.errors
    report['errors']=run.errors
    (run.out/'zeitmessung.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
