"""Acceptance C. Normal difficulty, one continuous life from the ramp to relief."""
from pathlib import Path
from runpy import run_path
from threading import Thread
from playwright.sync_api import sync_playwright
import json

base = run_path(str(Path(__file__).with_name("operation-overlord.browser.py")))
pilot = """async seed => {
    const g = window.overlord;
    const { landingPilot } = await import('/tests/operation-overlord-landing.js');
    g.frozen = true;
    g.start(1,1);
    const result = await landingPilot(g,seed,{east:seed%2===0,rescue:seed%2===0});
    const {beach,log,...data} = result;
    return {...data, entered:log.map(([ch,step,hp,t])=>[ch,step,hp,t]),
      protected:beach.firstCoverReached, medic:beach.miller, radio:beach.signal,
      breach:beach.cut, held:!!beach.counterattackRepelled, rescued:!!g.s.rescued.baker};
}"""

if __name__ == '__main__':
    with base['GameServer'](('127.0.0.1',0),base['Files']) as server, sync_playwright() as pl:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            browser=pl.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
        except Exception:
            browser=pl.chromium.launch(args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(f'http://127.0.0.1:{server.server_port}/operation-overlord/?test')
        page.wait_for_function('!!window.overlord')
        runs=[]
        for seed in range(1,9):
            r=page.evaluate(pilot,seed)
            print(json.dumps(r,ensure_ascii=False),flush=True)
            runs.append(r)
        successful=[r for r in runs if r['held'] and not r['failure']]
        assert not errors,errors
        assert len(successful)>=7,successful
        for east in (False,True):
            assert any(r['east']==east and r['rescued']==east and r['radio']=='cole' and
                       r['medic']=='evans' and r['breach'] and r['protected'] for r in successful)
        browser.close()
        server.shutdown()
