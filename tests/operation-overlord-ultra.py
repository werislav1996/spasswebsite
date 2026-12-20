"""Probe the shipped effect pools, persistence and density control from the HTTP module."""
from pathlib import Path
from runpy import run_path
from threading import Thread

from playwright.sync_api import sync_playwright

base = run_path(str(Path(__file__).with_name('operation-overlord.browser.py')))
game = base['ROOT'] / 'operation-overlord'
effects = (game / 'effects.js').read_text(encoding='utf8').replace(
    'return { line, crater, burst, impact, tick, reset, smoke };',
    """return { line, crater, burst, impact, tick, reset, smoke,
        report:()=>({limit, active:sprites.filter(b=>b.life>0).length,
          columns:columns.filter(c=>c.visible).length}) };""")
renderer = (game / 'renderer.js').read_text(encoding='utf8').replace(
    'return { draw, clear, resize,', 'return { adapt, draw, clear, resize,')

with base['GameServer'](('127.0.0.1', 0), base['Files']) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    try:
        for touch in [False, True]:
            page = browser.new_page(viewport=dict(width=844, height=390), has_touch=touch)
            page.route('**/effects.js', lambda r: r.fulfill(body=effects, content_type='application/javascript'))
            page.route('**/renderer.js', lambda r: r.fulfill(body=renderer, content_type='application/javascript'))
            page.goto(f'http://127.0.0.1:{server.server_port}/operation-overlord/?test')
            page.wait_for_function('!!window.overlord')
            page.click('#config')
            assert page.input_value('#quality') == ('0' if touch else '1')
            for value in ['3', '0', '3']:
                page.select_option('#quality', value)
                assert page.evaluate("JSON.parse(localStorage.getItem('overlord.opts')).quality") == int(value)
            page.reload()
            page.wait_for_function('!!window.overlord')
            reports = page.evaluate("""() => {
              const g = window.overlord;
              g.frozen = true;
              g.start(0, 1);
              if(g.s.movie) g.input.action('Enter');
              g.advance(.65);
              g.draw(1/60);
              const states = [];
              for(const hz of [60, 30, 20, 60]){
                g.frozen = false;
                for(let i=0;i<6*hz;i++) g.renderer.adapt(1/hz);
                g.frozen = true;
                g.draw(1/hz);
                states.push({...g.fx.report(), hz, q:g.opts.quality, buffer:g.renderer.r.domElement.width,
                  shadow:g.renderer.scene.children.find(m=>m.isDirectionalLight).shadow.mapSize.x});
              }
              g.start(4,0);
              g.input.action('KeyE');
              g.advance(1.03);
              g.checkpoint=JSON.stringify(g.s);
              for(const calm of [true,false]){
                g.opts.calm=calm;
                g.retry();
                g.draw(1/30);
                if(g.opts.quality!==3 || g.fx.report().limit!==180 || g.s.mount!=='nest') throw Error('MG');
              }
              return states;
            }""")
            print(touch, reports, flush=True)
            for state in reports:
                assert state['q'] == 3 and state['limit'] == 180 and state['shadow'] == 2048
                assert 0 < state['active'] <= 180 and state['columns'] == 90
            page.close()
    finally:
        browser.close()
        server.shutdown()
