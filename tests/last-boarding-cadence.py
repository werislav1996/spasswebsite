"""Replay the training room at fixed frame intervals, with real game modules."""
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import runpy
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve()
arsenal = runpy.run_path(str(HERE.with_name('last-boarding-arsenal.py')))


def inject(route):
    source = (arsenal['ROOT'] / 'last-boarding/mission.js').read_text(encoding='utf8')
    source = source.replace('requestAnimationFrame(draw);', '')
    # Instrument the real pooled effects before the foreground view is constructed.
    counters = """
    window.effects={flashes:0,cases:0};
    for(const [factory,method,field] of [['boardingPlume','shot','flashes'],['boardingSpent','eject','cases']]){
      const make=window[factory];
      window[factory]=(...args)=>{
        const fx=make(...args),run=fx[method];
        fx[method]=(...values)=>{effects[field]++;return run(...values);};
        return fx;
      };
    }
    """
    checks = HERE.with_suffix('.js').read_text(encoding='utf8')
    setup = HERE.with_name('last-boarding-arsenal.js').read_text(encoding='utf8')
    marker = 'reset();resize();\n})();'
    assert marker in source
    source = counters + source.replace(marker, 'reset();resize();\n' + setup + checks + '\n})();')
    route.fulfill(body=source, content_type='text/javascript')


if __name__ == '__main__':
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(('127.0.0.1', 0), arsenal['Files']) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
        page_for = arsenal['page_for']
        page_for.__globals__['inject'] = inject
        page, errors = page_for(browser, f'http://127.0.0.1:{server.server_port}/last-boarding/', True)
        print(browser.version, page.evaluate('cadence.setup()'), flush=True)
        totals = []
        for fps in [30, 60, 120]:
            rows = [page.evaluate('args=>cadence.run(...args)', [i, fps, quiet, ads])
                    for quiet in (False, True) for ads in (False, True) for i in range(29)]
            totals.append([(r['count'], round(r['duration'], 6)) for r in rows])
            print(fps, 'FPS', len(rows), 'magazines', sum(r['count'] for r in rows),
                  'shots / audio / animation / ejections, max timing error in ms',
                  round(max(r['error'] for r in rows)*1000, 7), 'max simulation step lag in ms',
                  round(max(r['displayLag'] for r in rows)*1000, 3), flush=True)
        assert totals[0] == totals[1] == totals[2]
        print(page.evaluate('cadence.edges()'), flush=True)
        assert not errors, errors
        browser.close()
        server.shutdown()
