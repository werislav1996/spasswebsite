"""Die sechs Duelle über die Laufbahn öffnen und bis zur Wertung spielen."""
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
from playwright.sync_api import sync_playwright
from browser import GAME, Handler

PROBE = r"""
 window.duelRun=async (shoot)=>{
  if(!s.duel)throw Error('Duellstart fehlt')
  const leader=s.enemies[s.duelId],energy=s.energy
  const {focusLeft}=await import('./fokus.js')
  const {face,dist}=await import('./space.js')
  for(let n=0;n<(shoot?1450:516);n++){
   const i={slowPress:n===0}
   if(shoot&&leader.hp>0){
    s.p.yaw=face(s.p,leader)
    s.p.pitch=Math.atan2(leader.y+1.66-s.p.y-s.p.eye,dist(s.p,leader))
    Object.assign(i,{aim:true,fire:n%45<24,pressed:n%45===0,reload:s.w.slots[1].mag===0})
   }
   step(s,i,dt,emit)
   if(focusLeft(s)||s.energy!==energy)throw Error('Fokus im Duell aktiv')
   if(n%5===4)fx.update(s,dt*5,options)
   if(logbook.finished(s)){
    trialReport()
    return {won:s.duelWon,seconds:s.duelEnd,shots:s.stats.shots}
   }
  }
  render(1/60)
  return {command:s.command?.kind,live:s.command?.live,mode:s.mode}
 }
 resize();menu()
"""


class Site(Handler):
    def do_GET(self):
        if self.path.split('?')[0] != '/fehldruck/main.js':
            return super().do_GET()
        src = (GAME/'main.js').read_text('utf-8')
        assert src.count('resize();menu()') == 1
        data = src.replace('requestAnimationFrame(animate)', 'void 0').replace('resize();menu()', PROBE).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'text/javascript')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--shots', type=Path)
    cfg = args.parse_args()
    if cfg.shots:
        cfg.shots.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Site, directory=GAME.parent)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
            page = browser.new_page(viewport={'width':1120, 'height':630})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda e: errors.append(e.text) if e.type == 'error' else None)
            page.set_default_timeout(28000)
            page.goto(f'http://127.0.0.1:{host.server_port}/fehldruck/')
            page.wait_for_selector('#swissman:visible,#fail:visible')
            assert page.is_visible('#swissman') and not errors, errors
            page.click('#careerOpen')
            page.click('[data-page="duell"]')
            for op in ('story','tower','depot','port','tunnel','vault'):
                page.click('#duell-'+op)
                state = page.evaluate('window.duelRun(false)')
                assert state['command'] == op and state['live'], state
                if cfg.shots:
                    page.screenshot(path=cfg.shots/(op+'.jpg'), quality=89)
                result = page.evaluate('window.duelRun(true)')
                assert result.get('won') and result['shots'] > 2, result
                assert 'besiegt' in page.text_content('#trialTitle').casefold()
                print(op, result)
                page.click('#trialSelect')
                assert page.locator('#duell-'+op).is_visible()
                assert not errors, errors
            browser.close()
        finally:
            host.shutdown()
